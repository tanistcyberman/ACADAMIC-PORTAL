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
exports.PostgresStudentRepo = void 0;
const common_1 = require("@nestjs/common");
const Student_1 = require("../../../domain/entities/Student");
const DatabaseService_1 = require("./DatabaseService");
const phone_1 = require("../../../domain/utils/phone");
const section_1 = require("../../../domain/utils/section");
let PostgresStudentRepo = class PostgresStudentRepo {
    constructor(db) {
        this.db = db;
    }
    async findById(id) {
        const res = await this.db.query('SELECT * FROM students WHERE id = $1', [id]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByCode(code) {
        const res = await this.db.query('SELECT * FROM students WHERE student_code = $1', [code]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByPhone(phone) {
        if (!phone)
            return null;
        const clean = phone.trim();
        const normalized = (0, phone_1.normalizeEthiopianPhone)(clean);
        const res = await this.db.query(`SELECT * FROM students 
       WHERE phone_number = $1 OR phone_number = $2 OR phone_number = $3 
       LIMIT 1`, [clean, normalized, normalized.replace(/^0/, '+251')]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByGrade(gradeLevel) {
        const res = await this.db.query('SELECT * FROM students WHERE grade_level = $1 ORDER BY student_code ASC', [gradeLevel]);
        return res.rows.map(r => this.mapRow(r));
    }
    async findAll() {
        const res = await this.db.query('SELECT * FROM students ORDER BY grade_level ASC, student_code ASC');
        return res.rows.map(r => this.mapRow(r));
    }
    async save(student) {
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
            (0, section_1.normalizeStudentSection)(student.gradeLevel, student.section),
            student.status,
            student.createdAt
        ]);
        return student;
    }
    async saveMany(students) {
        for (const student of students) {
            await this.save(student);
        }
        return students;
    }
    async updateGradeAndStatus(id, gradeLevel, status) {
        await this.db.query(`UPDATE students
       SET grade_level = $1,
           status = $2,
           section = CASE WHEN $1 = 9 THEN section ELSE NULL END
       WHERE id = $3`, [gradeLevel, status, id]);
    }
    mapRow(row) {
        const gradeLevel = parseInt(row.grade_level || row.gradeLevel, 10);
        return new Student_1.Student(row.id, row.student_code || row.studentCode, row.full_name || row.fullName, row.full_name_amharic || row.fullNameAmharic, gradeLevel, row.gender, (0, section_1.normalizeStudentSection)(gradeLevel, row.section), row.status || 'ACTIVE', new Date(row.created_at || row.createdAt || Date.now()), row.phone_number || row.phoneNumber || '');
    }
};
exports.PostgresStudentRepo = PostgresStudentRepo;
exports.PostgresStudentRepo = PostgresStudentRepo = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], PostgresStudentRepo);
//# sourceMappingURL=PostgresStudentRepo.js.map