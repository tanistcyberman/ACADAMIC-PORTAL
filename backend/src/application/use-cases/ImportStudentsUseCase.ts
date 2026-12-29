import { StudentRepositoryPort } from '../ports/out/StudentRepositoryPort';
import { UserRepositoryPort } from '../ports/out/UserRepositoryPort';
import { Student } from '../../domain/entities/Student';
import { User } from '../../domain/entities/User';
import { normalizeEthiopianPhone } from '../../domain/utils/phone';
import { generateSequentialStudentCode } from '../../domain/utils/studentCode';
import { validateAndNormalizeSection } from '../../domain/utils/section';
import * as bcrypt from 'bcryptjs';

export interface CSVStudentRow {
  fullName: string;
  fullNameAmharic: string;
  gradeLevel: number;
  gender: 'M' | 'F';
  section?: string | null;
  phoneNumber?: string;
}

export interface RowValidationResult {
  rowNumber: number;
  data: CSVStudentRow;
  isValid: boolean;
  errors: string[];
}

export interface CSVPreviewResult {
  totalRows: number;
  validRowsCount: number;
  invalidRowsCount: number;
  rows: RowValidationResult[];
}

export class DuplicatePhoneError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicatePhoneError';
  }
}

export interface RegisterSingleStudentDto {
  fullName: string;
  fullNameAmharic: string;
  gradeLevel: number;
  gender: 'M' | 'F';
  phoneNumber: string;
  section?: string | null;
}

export class ImportStudentsUseCase {
  constructor(
    private readonly studentRepo: StudentRepositoryPort,
    private readonly userRepo?: UserRepositoryPort
  ) {}

  public validateCsvRow(row: any, rowNumber: number): RowValidationResult {
    const errors: string[] = [];
    const fullName = (
      row.fullName ||
      row['Full Name'] ||
      row['Name (English)'] ||
      row['NAME (ENGLISH)'] ||
      row['ስም (እንግሊዝኛ)'] ||
      ''
    ).toString().trim();
    const fullNameAmharic = (
      row.fullNameAmharic ||
      row['Full Name Amharic'] ||
      row['Name (Amharic)'] ||
      row['NAME (AMHARIC)'] ||
      row['ሙሉ ስም'] ||
      fullName
    ).toString().trim();
    const gradeLevel = parseInt((row.gradeLevel || row['Grade'] || row['ክፍል'] || '').toString().trim(), 10);
    const rawGender = (row.gender || row['ጾታ'] || row['Gender'] || '').toString().trim().toUpperCase();
    const gender: 'M' | 'F' = (rawGender === 'F' || rawGender === 'ሴ' || rawGender === 'FEMALE') ? 'F' : 'M';
    const rawSection = (
      row.section ??
      row['Section'] ??
      row['SECTION'] ??
      row['ሴክሽን'] ??
      row['ክፍል ክፍል'] ??
      ''
    ).toString().trim();
    const rawPhoneNumber = (row.phoneNumber || row['ስልክ ቁጥር'] || row['Phone Number'] || row['phone'] || '').toString().trim();
    const normalizedPhone = normalizeEthiopianPhone(rawPhoneNumber) || rawPhoneNumber;

    if (!fullName && !fullNameAmharic) {
      errors.push('Student Name is required / የተማሪ ስም ያስፈልጋል');
    }

    if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
      errors.push('Grade level must be between 4 and 10 / ክፍል ከ 4 እስከ 10 መሆን አለበት');
    }

    const sectionResult = validateAndNormalizeSection(gradeLevel, rawSection);
    if (!isNaN(gradeLevel) && gradeLevel === 9 && sectionResult.error) {
      errors.push(sectionResult.error);
    }

    const data: CSVStudentRow = {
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

  public async previewCsv(csvContent: string): Promise<CSVPreviewResult> {
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      return { totalRows: 0, validRowsCount: 0, invalidRowsCount: 0, rows: [] };
    }

    const headers = this.parseCsvLine(lines[0]).map(h => h.trim().replace(/^\uFEFF/, '').replace(/^["']|["']$/g, ''));

    const rows: RowValidationResult[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      const cleanValues = this.parseCsvLine(line).map(v => v.trim().replace(/^["']|["']$/g, ''));
      
      const rowObj: any = {};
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

  public async commitImport(validRows: CSVStudentRow[]): Promise<Student[]> {
    const existingStudents = await this.studentRepo.findAll();
    const existingCodes = new Set<string>(existingStudents.map(student => student.studentCode));

    const studentsToSave: Student[] = validRows.map(row => {
      const id = `stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const studentCode = this.generateStudentCode(row.gradeLevel, existingCodes);
      const normalizedPhone = normalizeEthiopianPhone(row.phoneNumber) || row.phoneNumber;

      const sectionResult = validateAndNormalizeSection(row.gradeLevel, row.section);
      if (sectionResult.error) {
        throw new Error(sectionResult.error);
      }

      return new Student(
        id,
        studentCode,
        row.fullName,
        row.fullNameAmharic,
        row.gradeLevel,
        row.gender,
        sectionResult.section,
        'ACTIVE',
        new Date(),
        normalizedPhone || undefined
      );
    });

    const savedStudents = await this.studentRepo.saveMany(studentsToSave);

    // Auto-create student login accounts if userRepo is provided
    if (this.userRepo) {
      const createdPhonesInBatch = new Set<string>();

      for (const student of savedStudents) {
        const phone = student.phoneNumber ? normalizeEthiopianPhone(student.phoneNumber) : '';
        if (!phone) continue;

        // Skip if already handled in this CSV batch
        if (createdPhonesInBatch.has(phone)) continue;
        createdPhonesInBatch.add(phone);

        try {
          // Skip duplicate phone numbers cleanly instead of failing
          const existingUser = await this.userRepo.findByUsername(phone);
          if (existingUser) {
            continue;
          }

          await this.createStudentUserAccount(student, phone);
        } catch (err) {
          console.warn(`[ImportStudentsUseCase] Skipping user creation for phone ${phone}:`, err);
        }
      }
    }

    return savedStudents;
  }

  public async registerSingleStudent(dto: RegisterSingleStudentDto): Promise<Student> {
    const normalizedPhone = normalizeEthiopianPhone(dto.phoneNumber);
    if (!normalizedPhone || !/^0[79]\d{8}$/.test(normalizedPhone)) {
      throw new Error('ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344)');
    }

    if (this.userRepo) {
      const existingUser = await this.userRepo.findByUsername(normalizedPhone);
      if (existingUser) {
        throw new DuplicatePhoneError(
          'በዚህ ስልክ ቁጥር የተመዘገበ ተጠቃሚ ቀድሞ አለ (A user with this phone number already exists)'
        );
      }
    }

    const existingStudentByPhone = await this.studentRepo.findByPhone(normalizedPhone);
    if (existingStudentByPhone) {
      throw new DuplicatePhoneError(
        'በዚህ ስልክ ቁጥር የተመዘገበ ተማሪ ቀድሞ አለ (A student with this phone number already exists)'
      );
    }

    const existingStudents = await this.studentRepo.findAll();
    const existingCodes = new Set<string>(existingStudents.map(student => student.studentCode));
    const studentCode = this.generateStudentCode(dto.gradeLevel, existingCodes);
    const id = `stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const sectionResult = validateAndNormalizeSection(dto.gradeLevel, dto.section);
    if (sectionResult.error) {
      throw new Error(sectionResult.error);
    }

    const student = new Student(
      id,
      studentCode,
      dto.fullName.trim(),
      dto.fullNameAmharic.trim(),
      dto.gradeLevel,
      dto.gender,
      sectionResult.section,
      'ACTIVE',
      new Date(),
      normalizedPhone
    );

    if (this.userRepo) {
      await this.createStudentUserAccount(student, normalizedPhone);
    }

    return await this.studentRepo.save(student);
  }

  private async createStudentUserAccount(student: Student, normalizedPhone: string): Promise<User> {
    if (!this.userRepo) {
      throw new Error('User repository is not configured');
    }

    // Initial password is the same normalized phone number
    const passwordHash = await bcrypt.hash(normalizedPhone, 10);
    const user = new User(
      `usr_stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      normalizedPhone,
      '',
      passwordHash,
      'STUDENT',
      student.fullName,
      student.fullNameAmharic || student.fullName,
      student.id,
      new Date(),
      normalizedPhone
    );

    return await this.userRepo.save(user);
  }

  private parseCsvLine(line: string): string[] {
    // Handles commas inside quoted text and escaped quotes.
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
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

  private generateStudentCode(gradeLevel: number, existingCodes: Set<string>): string {
    return generateSequentialStudentCode(gradeLevel, existingCodes);
  }
}
