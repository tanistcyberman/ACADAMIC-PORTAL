"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportStudentsUseCase = void 0;
const Student_1 = require("../../domain/entities/Student");
const User_1 = require("../../domain/entities/User");
const phone_1 = require("../../domain/utils/phone");
const bcrypt = require("bcryptjs");
class ImportStudentsUseCase {
    constructor(studentRepo, userRepo) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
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
        const rawPhoneNumber = (row.phoneNumber || row['ስልክ ቁጥር'] || row['Phone Number'] || row['phone'] || '').toString().trim();
        const normalizedPhone = (0, phone_1.normalizeEthiopianPhone)(rawPhoneNumber) || rawPhoneNumber;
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
            phoneNumber: normalizedPhone || undefined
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
            const normalizedPhone = (0, phone_1.normalizeEthiopianPhone)(row.phoneNumber) || row.phoneNumber;
            return new Student_1.Student(id, studentCode, row.fullName, row.fullNameAmharic, row.gradeLevel, row.gender, row.section || '1', 'ACTIVE', new Date(), normalizedPhone || undefined);
        });
        const savedStudents = await this.studentRepo.saveMany(studentsToSave);
        if (this.userRepo) {
            const createdPhonesInBatch = new Set();
            for (const student of savedStudents) {
                const phone = student.phoneNumber ? (0, phone_1.normalizeEthiopianPhone)(student.phoneNumber) : '';
                if (!phone)
                    continue;
                if (createdPhonesInBatch.has(phone))
                    continue;
                createdPhonesInBatch.add(phone);
                try {
                    const existingUser = await this.userRepo.findByUsername(phone);
                    if (existingUser) {
                        continue;
                    }
                    const passwordHash = await bcrypt.hash(phone, 10);
                    const user = new User_1.User(`usr_stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`, phone, '', passwordHash, 'STUDENT', student.fullName, student.fullNameAmharic || student.fullName, student.id, new Date(), phone);
                    await this.userRepo.save(user);
                }
                catch (err) {
                    console.warn(`[ImportStudentsUseCase] Skipping user creation for phone ${phone}:`, err);
                }
            }
        }
        return savedStudents;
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