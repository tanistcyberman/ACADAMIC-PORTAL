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
exports.PostgresCourseRepo = void 0;
const common_1 = require("@nestjs/common");
const Course_1 = require("../../../domain/entities/Course");
const DatabaseService_1 = require("./DatabaseService");
let PostgresCourseRepo = class PostgresCourseRepo {
    constructor(db) {
        this.db = db;
    }
    async findById(id) {
        const res = await this.db.query('SELECT * FROM courses WHERE id = $1', [id]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByGrade(gradeLevel) {
        const res = await this.db.query('SELECT * FROM courses WHERE grade_level = $1 ORDER BY code ASC', [gradeLevel]);
        return res.rows.map(r => this.mapRow(r));
    }
    async findByTeacherId(teacherId) {
        const res = await this.db.query('SELECT * FROM courses WHERE teacher_id = $1 ORDER BY grade_level ASC, code ASC', [teacherId]);
        return res.rows.map(r => this.mapRow(r));
    }
    async findAll() {
        const res = await this.db.query('SELECT * FROM courses ORDER BY grade_level ASC, code ASC');
        return res.rows.map(r => this.mapRow(r));
    }
    async assignTeacherToCourse(courseId, teacherId) {
        await this.db.query('UPDATE courses SET teacher_id = $1 WHERE id = $2', [teacherId, courseId]);
    }
    async save(course) {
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
    mapRow(row) {
        return new Course_1.Course(row.id, row.code, row.name, row.name_amharic || row.nameAmharic, parseInt(row.grade_level || row.gradeLevel, 10), row.description || '', row.description_amharic || row.descriptionAmharic || '', row.teacher_id || row.assigned_teacher_id || row.assignedTeacherId || null, new Date(row.created_at || row.createdAt || Date.now()), row.duration || '3 ወር', row.start_date_ethiopic || row.startDateEthiopic || '', row.mid_exam_date_ethiopic || row.midExamDateEthiopic || '', row.final_exam_date_ethiopic || row.finalExamDateEthiopic || '');
    }
};
exports.PostgresCourseRepo = PostgresCourseRepo;
exports.PostgresCourseRepo = PostgresCourseRepo = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], PostgresCourseRepo);
//# sourceMappingURL=PostgresCourseRepo.js.map