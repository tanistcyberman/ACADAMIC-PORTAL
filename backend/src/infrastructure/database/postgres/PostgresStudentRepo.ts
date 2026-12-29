import { Injectable } from '@nestjs/common';
import { StudentRepositoryPort } from '../../../application/ports/out/StudentRepositoryPort';
import { Student, StudentStatus } from '../../../domain/entities/Student';
import { DatabaseService } from './DatabaseService';
import { normalizeEthiopianPhone } from '../../../domain/utils/phone';
import { normalizeStudentSection } from '../../../domain/utils/section';

@Injectable()
export class PostgresStudentRepo implements StudentRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Student | null> {
    const res = await this.db.query('SELECT * FROM students WHERE id = $1', [id]);
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByCode(code: string): Promise<Student | null> {
    const res = await this.db.query('SELECT * FROM students WHERE student_code = $1', [code]);
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByPhone(phone: string): Promise<Student | null> {
    if (!phone) return null;
    const clean = phone.trim();
    const normalized = normalizeEthiopianPhone(clean);
    const res = await this.db.query(
      `SELECT * FROM students 
       WHERE phone_number = $1 OR phone_number = $2 OR phone_number = $3 
       LIMIT 1`,
      [clean, normalized, normalized.replace(/^0/, '+251')]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByGrade(gradeLevel: number): Promise<Student[]> {
    const res = await this.db.query(
      'SELECT * FROM students WHERE grade_level = $1 ORDER BY student_code ASC',
      [gradeLevel]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findAll(): Promise<Student[]> {
    const res = await this.db.query('SELECT * FROM students ORDER BY grade_level ASC, student_code ASC');
    return res.rows.map(r => this.mapRow(r));
  }

  public async save(student: Student): Promise<Student> {
    const query = `
      INSERT INTO students (id, student_code, full_name, full_name_amharic, grade_level, gender, phone_number, section, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        full_name_amharic = EXCLUDED.full_name_amharic,
        grade_level = EXCLUDED.grade_level,
        gender = EXCLUDED.gender,
        phone_number = EXCLUDED.phone_number,
        section = EXCLUDED.section,
        status = EXCLUDED.status;
    `;
    await this.db.query(query, [
      student.id,
      student.studentCode,
      student.fullName,
      student.fullNameAmharic,
      student.gradeLevel,
      student.gender,
      student.phoneNumber || null,
      normalizeStudentSection(student.gradeLevel, student.section),
      student.status,
      student.createdAt
    ]);

    return student;
  }

  public async saveMany(students: Student[]): Promise<Student[]> {
    for (const student of students) {
      await this.save(student);
    }
    return students;
  }

  public async updateGradeAndStatus(id: string, gradeLevel: number, status: string): Promise<void> {
    await this.db.query(
      `UPDATE students
       SET grade_level = $1,
           status = $2,
           section = CASE WHEN $1 = 9 THEN section ELSE NULL END
       WHERE id = $3`,
      [gradeLevel, status, id]
    );
  }

  private mapRow(row: any): Student {
    const gradeLevel = parseInt(row.grade_level || row.gradeLevel, 10);
    return new Student(
      row.id,
      row.student_code || row.studentCode,
      row.full_name || row.fullName,
      row.full_name_amharic || row.fullNameAmharic,
      gradeLevel,
      row.gender,
      normalizeStudentSection(gradeLevel, row.section),
      (row.status as StudentStatus) || 'ACTIVE',
      new Date(row.created_at || row.createdAt || Date.now()),
      row.phone_number || row.phoneNumber || ''
    );
  }
}
