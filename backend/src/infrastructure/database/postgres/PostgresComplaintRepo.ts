import { Injectable } from '@nestjs/common';
import { ComplaintRepositoryPort } from '../../../application/ports/out/ComplaintRepositoryPort';
import { Complaint, ComplaintStatus } from '../../../domain/entities/Complaint';
import { DatabaseService } from './DatabaseService';

@Injectable()
export class PostgresComplaintRepo implements ComplaintRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Complaint | null> {
    const res = await this.db.query(
      `SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       WHERE c.id = $1`,
      [id]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByStudentId(studentId: string): Promise<Complaint[]> {
    const res = await this.db.query(
      `SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       WHERE c.student_id = $1
       ORDER BY c.created_at DESC`,
      [studentId]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findAll(): Promise<Complaint[]> {
    const res = await this.db.query(
      `SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       ORDER BY c.created_at DESC`
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async save(complaint: Complaint): Promise<Complaint> {
    const query = `
      INSERT INTO complaints (id, student_id, course_id, subject, message, reply, status, replied_by, replied_at, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        reply = EXCLUDED.reply,
        status = EXCLUDED.status,
        replied_by = EXCLUDED.replied_by,
        replied_at = EXCLUDED.replied_at;
    `;
    await this.db.query(query, [
      complaint.id,
      complaint.studentId,
      complaint.courseId,
      complaint.subject,
      complaint.message,
      complaint.reply,
      complaint.status,
      complaint.repliedBy,
      complaint.repliedAt,
      complaint.createdAt
    ]);

    return complaint;
  }

  private mapRow(row: any): Complaint {
    return new Complaint(
      row.id,
      row.student_id || row.studentId,
      row.subject,
      row.message,
      row.course_id || row.courseId || null,
      row.reply || null,
      (row.status as ComplaintStatus) || 'PENDING',
      row.replied_by || row.repliedBy || null,
      row.replied_at ? new Date(row.replied_at) : (row.repliedAt ? new Date(row.repliedAt) : null),
      new Date(row.created_at || row.createdAt || Date.now()),
      row.student_name || row.studentName,
      row.student_name_amharic || row.studentNameAmharic,
      row.student_code || row.studentCode,
      row.course_name || row.courseName,
      row.course_name_amharic || row.courseNameAmharic
    );
  }
}
