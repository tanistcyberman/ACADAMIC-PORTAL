"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgresMaterialRepo = void 0;
const common_1 = require("@nestjs/common");
const Material_1 = require("../../../domain/entities/Material");
const DatabaseService_1 = require("./DatabaseService");
let PostgresMaterialRepo = class PostgresMaterialRepo {
    constructor(db) {
        this.db = db;
    }
    async findById(id) {
        const res = await this.db.query(`SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.id = $1`, [id]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByGrade(gradeLevel) {
        const res = await this.db.query(`SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.grade_level = $1
       ORDER BY m.created_at DESC`, [gradeLevel]);
        return res.rows.map(r => this.mapRow(r));
    }
    async findByCourse(courseId) {
        const res = await this.db.query(`SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       WHERE m.course_id = $1
       ORDER BY m.created_at DESC`, [courseId]);
        return res.rows.map(r => this.mapRow(r));
    }
    async findAll() {
        const res = await this.db.query(`SELECT m.*, c.name as course_name, c.name_amharic as course_name_amharic
       FROM materials m
       LEFT JOIN courses c ON m.course_id = c.id
       ORDER BY m.grade_level ASC, m.created_at DESC`);
        return res.rows.map(r => this.mapRow(r));
    }
    async save(material) {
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
    async delete(id) {
        await this.db.query('DELETE FROM materials WHERE id = $1', [id]);
    }
    mapRow(row) {
        return new Material_1.Material(row.id, row.course_id, parseInt(row.grade_level, 10), row.title, row.title_amharic, row.description || '', row.file_name, row.file_path, parseInt(row.file_size, 10), row.mime_type, row.uploaded_by_teacher_id, row.course_name, row.course_name_amharic, new Date(row.created_at));
    }
};
exports.PostgresMaterialRepo = PostgresMaterialRepo;
exports.PostgresMaterialRepo = PostgresMaterialRepo = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], PostgresMaterialRepo);
//# sourceMappingURL=PostgresMaterialRepo.js.map