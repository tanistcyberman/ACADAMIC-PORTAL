import { StudentRepositoryPort } from '../ports/out/StudentRepositoryPort';
import { UserRepositoryPort } from '../ports/out/UserRepositoryPort';
import { Student } from '../../domain/entities/Student';
import { User } from '../../domain/entities/User';
import { normalizeEthiopianPhone } from '../../domain/utils/phone';
import * as bcrypt from 'bcryptjs';

export interface CSVStudentRow {
  fullName: string;
  fullNameAmharic: string;
  gradeLevel: number;
  gender: 'M' | 'F';
  section?: string;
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
    const section = (row.section || row['Section'] || row['ክፍል ክፍል'] || '1').toString().trim();
    const rawPhoneNumber = (row.phoneNumber || row['ስልክ ቁጥር'] || row['Phone Number'] || row['phone'] || '').toString().trim();
    const normalizedPhone = normalizeEthiopianPhone(rawPhoneNumber) || rawPhoneNumber;

    if (!fullName && !fullNameAmharic) {
      errors.push('Student Name is required / የተማሪ ስም ያስፈልጋል');
    }

    if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
      errors.push('Grade level must be between 4 and 10 / ክፍል ከ 4 እስከ 10 መሆን አለበት');
    }

    const data: CSVStudentRow = {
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

      return new Student(
        id,
        studentCode,
        row.fullName,
        row.fullNameAmharic,
        row.gradeLevel,
        row.gender,
        row.section || '1',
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

          // Initial password is the same normalized phone number
          const passwordHash = await bcrypt.hash(phone, 10);
          const user = new User(
            `usr_stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            phone, // Username is normalized phone
            '',
            passwordHash,
            'STUDENT',
            student.fullName,
            student.fullNameAmharic || student.fullName,
            student.id,
            new Date(),
            phone
          );

          await this.userRepo.save(user);
        } catch (err) {
          console.warn(`[ImportStudentsUseCase] Skipping user creation for phone ${phone}:`, err);
        }
      }
    }

    return savedStudents;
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
    let candidate = '';

    do {
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      candidate = `STU-${gradeLevel.toString().padStart(2, '0')}-${randomPart}`;
    } while (existingCodes.has(candidate));

    existingCodes.add(candidate);
    return candidate;
  }
}
