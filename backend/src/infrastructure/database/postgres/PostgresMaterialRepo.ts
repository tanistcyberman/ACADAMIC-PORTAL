import { Injectable } from '@nestjs/common';
import { MaterialRepositoryPort } from '../../../application/ports/out/MaterialRepositoryPort';
import { Material } from '../../../domain/entities/Material';
import { DatabaseService } from './DatabaseService';

@Injectable()
export class PostgresMaterialRepo implements MaterialRepositoryPort {
  constructor(private readonly db: DatabaseService) {}

  public async findById(id: string): Promise<Material | null> {
    const res = await this.db.query(
      `SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.id = $1`,
      [id]
    );
    return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
  }

  public async findByGrade(gradeLevel: number): Promise<Material[]> {
    const res = await this.db.query(
      `SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.grade_level = $1
       ORDER BY m.created_at DESC`,
      [gradeLevel]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findByCourse(courseId: string): Promise<Material[]> {
    const res = await this.db.query(
      `SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.course_id = $1
       ORDER BY m.created_at DESC`,
      [courseId]
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async findAll(): Promise<Material[]> {
    const res = await this.db.query(
      `SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       ORDER BY m.grade_level ASC, m.created_at DESC`
    );
    return res.rows.map(r => this.mapRow(r));
  }

  public async save(material: Material): Promise<Material> {
    const query = `
      INSERT INTO materials (id, course_id, grade_level, title, title_amharic, description, file_name, file_path, file_size, mime_type, uploaded_by_teacher_id, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        title_amharic = EXCLUDED.title_amharic,
        description = EXCLUDED.description;
    `;
    await this.db.query(query, [
      material.id,
      material.courseId,
      material.gradeLevel,
      material.title,
      material.titleAmharic,
      material.description,
      material.fileName,
      material.filePath,
      material.fileSize,
      material.mimeType,
      material.uploadedByTeacherId,
      material.createdAt
    ]);

    return material;
  }

  public async delete(id: string): Promise<void> {
    await this.db.query('DELETE FROM materials WHERE id = $1', [id]);
  }

  private mapRow(row: any): Material {
    return new Material(
      row.id,
      row.course_id,
      parseInt(row.grade_level, 10),
      row.title,
      row.title_amharic,
      row.description || '',
      row.file_name,
      row.file_path,
      parseInt(row.file_size, 10),
      row.mime_type,
      row.uploaded_by_teacher_id,
      row.course_name,
      row.course_name_amharic,
      new Date(row.created_at)
    );
  }
}
