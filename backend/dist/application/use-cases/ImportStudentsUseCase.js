"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportStudentsUseCase = void 0;
const Student_1 = require("../../domain/entities/Student");
class ImportStudentsUseCase {
    constructor(studentRepo) {
        this.studentRepo = studentRepo;
    }
    validateCsvRow(row, rowNumber) {
        const errors = [];
        const fullName = (row.fullName ||
            row['Full Name'] ||
            row['Name (English)'] ||
            row['NAME (ENGLISH)'] ||
            row['ስም (እንግሊዝኛ)'] ||
            '').toString().trim();
        const fullNameAmharic = (row.fullNameAmharic ||
            row['Full Name Amharic'] ||
            row['Name (Amharic)'] ||
            row['NAME (AMHARIC)'] ||
            row['ሙሉ ስም'] ||
            fullName).toString().trim();
        const gradeLevel = parseInt((row.gradeLevel || row['Grade'] || row['ክፍል'] || '').toString().trim(), 10);
        const rawGender = (row.gender || row['ጾታ'] || row['Gender'] || '').toString().trim().toUpperCase();
        const gender = (rawGender === 'F' || rawGender === 'ሴ' || rawGender === 'FEMALE') ? 'F' : 'M';
        const section = (row.section || row['Section'] || row['ክፍል ክፍል'] || '1').toString().trim();
        const phoneNumber = (row.phoneNumber || row['ስልክ ቁጥር'] || row['Phone Number'] || row['phone'] || '').toString().trim();
        if (!fullName && !fullNameAmharic) {
            errors.push('Student Name is required / የተማሪ ስም ያስፈልጋል');
        }
        if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
            errors.push('Grade level must be between 4 and 10 / ክፍል ከ 4 እስከ 10 መሆን አለበት');
        }
        const data = {
            fullName: fullName || fullNameAmharic,
            fullNameAmharic: fullNameAmharic || fullName,
            gradeLevel: isNaN(gradeLevel) ? 4 : gradeLevel,
            gender,
            section: section || '1',
            phoneNumber: phoneNumber || undefined
        };
        return {
            rowNumber,
            data,
            isValid: errors.length === 0,
            errors
        };
    }
    async previewCsv(csvContent) {
        const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
        if (lines.length < 2) {
            return { totalRows: 0, validRowsCount: 0, invalidRowsCount: 0, rows: [] };
        }
        const headers = this.parseCsvLine(lines[0]).map(h => h.trim().replace(/^\uFEFF/, '').replace(/^["']|["']$/g, ''));
        const rows = [];
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i];
            if (!line.trim())
                continue;
            const cleanValues = this.parseCsvLine(line).map(v => v.trim().replace(/^["']|["']$/g, ''));
            const rowObj = {};
            headers.forEach((h, idx) => {
                rowObj[h] = cleanValues[idx] || '';
            });
            const validation = this.validateCsvRow(rowObj, i);
            rows.push(validation);
        }
        const validRowsCount = rows.filter(r => r.isValid).length;
        const invalidRowsCount = rows.filter(r => !r.isValid).length;
        return {
            totalRows: rows.length,
            validRowsCount,
            invalidRowsCount,
            rows
        };
    }
    async commitImport(validRows) {
        const existingStudents = await this.studentRepo.findAll();
        const existingCodes = new Set(existingStudents.map(student => student.studentCode));
        const studentsToSave = validRows.map(row => {
            const id = `stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
            const studentCode = this.generateStudentCode(row.gradeLevel, existingCodes);
            return new Student_1.Student(id, studentCode, row.fullName, row.fullNameAmharic, row.gradeLevel, row.gender, row.section || '1', 'ACTIVE', new Date(), row.phoneNumber || undefined);
        });
        return await this.studentRepo.saveMany(studentsToSave);
    }
    parseCsvLine(line) {
        const values = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i++;
                }
                else {
                    inQuotes = !inQuotes;
                }
                continue;
            }
            if (char === ',' && !inQuotes) {
                values.push(current);
                current = '';
                continue;
            }
            current += char;
        }
        values.push(current);
        return values;
    }
    generateStudentCode(gradeLevel, existingCodes) {
        let candidate = '';
        do {
            const randomPart = Math.floor(1000 + Math.random() * 9000);
            candidate = `STU-${gradeLevel.toString().padStart(2, '0')}-${randomPart}`;
        } while (existingCodes.has(candidate));
        existingCodes.add(candidate);
        return candidate;
    }
}
exports.ImportStudentsUseCase = ImportStudentsUseCase;
//# sourceMappingURL=ImportStudentsUseCase.js.map