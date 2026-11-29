import { Injectable } from '@nestjs/common';
import { ComplaintRepositoryPort } from '../../../application/ports/out/ComplaintRepositoryPort';
import { Complaint, ComplaintStatus } from '../../../domain/entities/Complaint';
import { DatabaseService } from './DatabaseService';

@Injectable()
export class PostgresComplaintRepo implements ComplaintRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Complaint | null> {
    if (!this.db.getIsConnected()) {
      const mem = this.db.getMemoryStore().complaints.find(c => c.id === id);
      return mem ? this.mapRow(mem) : null;
    }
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
    if (!this.db.getIsConnected()) {
      return this.db.getMemoryStore().complaints
        .filter(c => c.student_id === studentId)
        .map(c => this.mapRow(c))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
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
    if (res.rows.length === 0 && !this.db.getIsConnected()) {
      return this.db.getMemoryStore().complaints
        .filter(c => c.student_id === studentId)
        .map(c => this.mapRow(c));
    }
    return res.rows.map(r => this.mapRow(r));
  }

  public async findAll(): Promise<Complaint[]> {
    if (!this.db.getIsConnected()) {
      return this.db.getMemoryStore().complaints
        .map(c => this.mapRow(c))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    const res = await this.db.query(
      `SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       ORDER BY c.created_at DESC`
    );
    if (res.rows.length === 0 && !this.db.getIsConnected()) {
      return this.db.getMemoryStore().complaints.map(c => this.mapRow(c));
    }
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

    // Memory update
    const memList = this.db.getMemoryStore().complaints;
    const idx = memList.findIndex(c => c.id === complaint.id);

    // Look up student details from memory for clean joined display
    const stu = this.db.getMemoryStore().students.find(s => s.id === complaint.studentId);
    const crs = complaint.courseId ? this.db.getMemoryStore().courses.find(c => c.id === complaint.courseId) : null;

    const row = {
      id: complaint.id,
      student_id: complaint.studentId,
      course_id: complaint.courseId,
      subject: complaint.subject,
      message: complaint.message,
      reply: complaint.reply,
      status: complaint.status,
      replied_by: complaint.repliedBy,
      replied_at: complaint.repliedAt,
      created_at: complaint.createdAt,
      student_code: stu?.student_code || complaint.studentCode || '',
      student_name: stu?.full_name || complaint.studentName || '',
      student_name_amharic: stu?.full_name_amharic || complaint.studentNameAmharic || '',
      course_name: crs?.name || complaint.courseName || '',
      course_name_amharic: crs?.name_amharic || complaint.courseNameAmharic || ''
    };

    if (idx >= 0) {
      memList[idx] = row;
    } else {
      memList.unshift(row);
    }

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
