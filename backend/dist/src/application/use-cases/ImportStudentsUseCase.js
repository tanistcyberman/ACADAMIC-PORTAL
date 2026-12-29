"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportStudentsUseCase = exports.DuplicatePhoneError = void 0;
const Student_1 = require("../../domain/entities/Student");
const User_1 = require("../../domain/entities/User");
const phone_1 = require("../../domain/utils/phone");
const studentCode_1 = require("../../domain/utils/studentCode");
const section_1 = require("../../domain/utils/section");
const bcrypt = require("bcryptjs");
class DuplicatePhoneError extends Error {
    constructor(message) {
        super(message);
        this.name = 'DuplicatePhoneError';
    }
}
exports.DuplicatePhoneError = DuplicatePhoneError;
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
        const rawSection = (row.section ??
            row['Section'] ??
            row['SECTION'] ??
            row['ሴክሽን'] ??
            row['ክፍል ክፍል'] ??
            '').toString().trim();
        const rawPhoneNumber = (row.phoneNumber || row['ስልክ ቁጥር'] || row['Phone Number'] || row['phone'] || '').toString().trim();
        const normalizedPhone = (0, phone_1.normalizeEthiopianPhone)(rawPhoneNumber) || rawPhoneNumber;
        if (!fullName && !fullNameAmharic) {
            errors.push('Student Name is required / የተማሪ ስም ያስፈልጋል');
        }
        if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
            errors.push('Grade level must be between 4 and 10 / ክፍል ከ 4 እስከ 10 መሆን አለበት');
        }
        const sectionResult = (0, section_1.validateAndNormalizeSection)(gradeLevel, rawSection);
        if (!isNaN(gradeLevel) && gradeLevel === 9 && sectionResult.error) {
            errors.push(sectionResult.error);
        }
        const data = {
            fullName: fullName || fullNameAmharic,
            fullNameAmharic: fullNameAmharic || fullName,
            gradeLevel: isNaN(gradeLevel) ? 4 : gradeLevel,
            gender,
            section: sectionResult.section,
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
            const sectionResult = (0, section_1.validateAndNormalizeSection)(row.gradeLevel, row.section);
            if (sectionResult.error) {
                throw new Error(sectionResult.error);
            }
            return new Student_1.Student(id, studentCode, row.fullName, row.fullNameAmharic, row.gradeLevel, row.gender, sectionResult.section, 'ACTIVE', new Date(), normalizedPhone || undefined);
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
                    await this.createStudentUserAccount(student, phone);
                }
                catch (err) {
                    console.warn(`[ImportStudentsUseCase] Skipping user creation for phone ${phone}:`, err);
                }
            }
        }
        return savedStudents;
    }
    async registerSingleStudent(dto) {
        const normalizedPhone = (0, phone_1.normalizeEthiopianPhone)(dto.phoneNumber);
        if (!normalizedPhone || !/^0[79]\d{8}$/.test(normalizedPhone)) {
            throw new Error('ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344)');
        }
        if (this.userRepo) {
            const existingUser = await this.userRepo.findByUsername(normalizedPhone);
            if (existingUser) {
                throw new DuplicatePhoneError('በዚህ ስልክ ቁጥር የተመዘገበ ተጠቃሚ ቀድሞ አለ (A user with this phone number already exists)');
            }
        }
        const existingStudentByPhone = await this.studentRepo.findByPhone(normalizedPhone);
        if (existingStudentByPhone) {
            throw new DuplicatePhoneError('በዚህ ስልክ ቁጥር የተመዘገበ ተማሪ ቀድሞ አለ (A student with this phone number already exists)');
        }
        const existingStudents = await this.studentRepo.findAll();
        const existingCodes = new Set(existingStudents.map(student => student.studentCode));
        const studentCode = this.generateStudentCode(dto.gradeLevel, existingCodes);
        const id = `stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const sectionResult = (0, section_1.validateAndNormalizeSection)(dto.gradeLevel, dto.section);
        if (sectionResult.error) {
            throw new Error(sectionResult.error);
        }
        const student = new Student_1.Student(id, studentCode, dto.fullName.trim(), dto.fullNameAmharic.trim(), dto.gradeLevel, dto.gender, sectionResult.section, 'ACTIVE', new Date(), normalizedPhone);
        if (this.userRepo) {
            await this.createStudentUserAccount(student, normalizedPhone);
        }
        return await this.studentRepo.save(student);
    }
    async createStudentUserAccount(student, normalizedPhone) {
        if (!this.userRepo) {
            throw new Error('User repository is not configured');
        }
        const passwordHash = await bcrypt.hash(normalizedPhone, 10);
        const user = new User_1.User(`usr_stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`, normalizedPhone, '', passwordHash, 'STUDENT', student.fullName, student.fullNameAmharic || student.fullName, student.id, new Date(), normalizedPhone);
        return await this.userRepo.save(user);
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
        return (0, studentCode_1.generateSequentialStudentCode)(gradeLevel, existingCodes);
    }
}
exports.ImportStudentsUseCase = ImportStudentsUseCase;
//# sourceMappingURL=ImportStudentsUseCase.js.map