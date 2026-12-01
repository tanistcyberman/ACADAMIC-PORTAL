import { Injectable } from '@nestjs/common';
import { CourseRepositoryPort } from '../../../application/ports/out/CourseRepositoryPort';
import { Course } from '../../../domain/entities/Course';
import { DatabaseService } from './DatabaseService';

@Injectable()
export class PostgresCourseRepo implements CourseRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Course | null> {
    const res = await this.db.query('SELECT * FROM courses WHERE id = $1', [id]);
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByGrade(gradeLevel: number): Promise<Course[]> {
    const res = await this.db.query(
      'SELECT * FROM courses WHERE grade_level = $1 ORDER BY code ASC',
      [gradeLevel]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findByTeacherId(teacherId: string): Promise<Course[]> {
    const res = await this.db.query(
      'SELECT * FROM courses WHERE teacher_id = $1 ORDER BY grade_level ASC, code ASC',
      [teacherId]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findAll(): Promise<Course[]> {
    const res = await this.db.query('SELECT * FROM courses ORDER BY grade_level ASC, code ASC');
    return res.rows.map(r => this.mapRow(r));
  }

  public async assignTeacherToCourse(courseId: string, teacherId: string | null): Promise<void> {
    await this.db.query(
      'UPDATE courses SET teacher_id = $1 WHERE id = $2',
      [teacherId, courseId]
    );
  }

  public async save(course: Course): Promise<Course> {
    const query = `
      INSERT INTO courses (id, code, name, name_amharic, grade_level, description, description_amharic, teacher_id, created_at, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        name_amharic = EXCLUDED.name_amharic,
        description = EXCLUDED.description,
        description_amharic = EXCLUDED.description_amharic,
        teacher_id = EXCLUDED.teacher_id,
        duration = EXCLUDED.duration,
        start_date_ethiopic = EXCLUDED.start_date_ethiopic,
        mid_exam_date_ethiopic = EXCLUDED.mid_exam_date_ethiopic,
        final_exam_date_ethiopic = EXCLUDED.final_exam_date_ethiopic;
    `;
    await this.db.query(query, [
      course.id,
      course.code,
      course.name,
      course.nameAmharic,
      course.gradeLevel,
      course.description,
      course.descriptionAmharic,
      course.assignedTeacherId,
      course.createdAt,
      course.duration,
      course.startDateEthiopic,
      course.midExamDateEthiopic,
      course.finalExamDateEthiopic
    ]);

    return course;
  }

  private mapRow(row: any): Course {
    return new Course(
      row.id,
      row.code,
      row.name,
      row.name_amharic || row.nameAmharic,
      parseInt(row.grade_level || row.gradeLevel, 10),
      row.description || '',
      row.description_amharic || row.descriptionAmharic || '',
      row.teacher_id || row.assigned_teacher_id || row.assignedTeacherId || null,
      new Date(row.created_at || row.createdAt || Date.now()),
      row.duration || '3 ወር',
      row.start_date_ethiopic || row.startDateEthiopic || '',
      row.mid_exam_date_ethiopic || row.midExamDateEthiopic || '',
      row.final_exam_date_ethiopic || row.finalExamDateEthiopic || ''
    );
  }
}
