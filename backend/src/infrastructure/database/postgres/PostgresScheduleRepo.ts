import { Injectable } from '@nestjs/common';
import { ScheduleRepositoryPort } from '../../../application/ports/out/ScheduleRepositoryPort';
import { Schedule } from '../../../domain/entities/Schedule';
import { DatabaseService } from './DatabaseService';

@Injectable()
export class PostgresScheduleRepo implements ScheduleRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Schedule | null> {
    const res = await this.db.query(
      `SELECT s.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM schedules s
       LEFT JOIN courses c ON s.course_id = c.id
       WHERE s.id = $1`,
      [id]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByGrade(gradeLevel: number): Promise<Schedule[]> {
    const res = await this.db.query(
      `SELECT s.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM schedules s
       LEFT JOIN courses c ON s.course_id = c.id
       WHERE s.grade_level = $1
       ORDER BY s.start_date ASC`,
      [gradeLevel]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findByCourse(courseId: string): Promise<Schedule | null> {
    const res = await this.db.query(
      `SELECT s.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM schedules s
       LEFT JOIN courses c ON s.course_id = c.id
       WHERE s.course_id = $1`,
      [courseId]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findAll(): Promise<Schedule[]> {
    const res = await this.db.query(
      `SELECT s.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM schedules s
       LEFT JOIN courses c ON s.course_id = c.id
       ORDER BY s.grade_level ASC, s.start_date ASC`
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async save(schedule: Schedule): Promise<Schedule> {
    const query = `
      INSERT INTO schedules (id, course_id, grade_level, academic_year, semester, start_date, mid_exam_date, final_exam_date, created_at, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (id) DO UPDATE SET
        course_id = EXCLUDED.course_id,
        grade_level = EXCLUDED.grade_level,
        academic_year = EXCLUDED.academic_year,
        semester = EXCLUDED.semester,
        start_date = EXCLUDED.start_date,
        mid_exam_date = EXCLUDED.mid_exam_date,
        final_exam_date = EXCLUDED.final_exam_date,
        duration = EXCLUDED.duration,
        start_date_ethiopic = EXCLUDED.start_date_ethiopic,
        mid_exam_date_ethiopic = EXCLUDED.mid_exam_date_ethiopic,
        final_exam_date_ethiopic = EXCLUDED.final_exam_date_ethiopic;
    `;
    await this.db.query(query, [
      schedule.id,
      schedule.courseId,
      schedule.gradeLevel,
      schedule.academicYear,
      schedule.semester,
      schedule.startDate,
      schedule.midExamDate,
      schedule.finalExamDate,
      schedule.createdAt,
      schedule.duration,
      schedule.startDateEthiopic,
      schedule.midExamDateEthiopic,
      schedule.finalExamDateEthiopic
    ]);

    return schedule;
  }

  private mapRow(row: any): Schedule {
    return new Schedule(
      row.id,
      row.course_id,
      parseInt(row.grade_level, 10),
      row.academic_year,
      row.semester,
      new Date(row.start_date),
      new Date(row.mid_exam_date),
      new Date(row.final_exam_date),
      row.course_name,
      row.course_name_amharic,
      new Date(row.created_at),
      row.duration,
      row.start_date_ethiopic || row.startDateEthiopic,
      row.mid_exam_date_ethiopic || row.midExamDateEthiopic,
      row.final_exam_date_ethiopic || row.finalExamDateEthiopic
    );
  }
}
