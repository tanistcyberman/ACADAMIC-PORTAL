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
exports.PostgresComplaintRepo = void 0;
const common_1 = require("@nestjs/common");
const Complaint_1 = require("../../../domain/entities/Complaint");
const DatabaseService_1 = require("./DatabaseService");
let PostgresComplaintRepo = class PostgresComplaintRepo {
    constructor(db) {
        this.db = db;
    }
    async findById(id) {
        if (!this.db.getIsConnected()) {
            const mem = this.db.getMemoryStore().complaints.find(c => c.id === id);
            return mem ? this.mapRow(mem) : null;
        }
        const res = await this.db.query(`SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       WHERE c.id = $1`, [id]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByStudentId(studentId) {
        if (!this.db.getIsConnected()) {
            return this.db.getMemoryStore().complaints
                .filter(c => c.student_id === studentId)
                .map(c => this.mapRow(c))
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        }
        const res = await this.db.query(`SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       WHERE c.student_id = $1
       ORDER BY c.created_at DESC`, [studentId]);
        if (res.rows.length === 0 && !this.db.getIsConnected()) {
            return this.db.getMemoryStore().complaints
                .filter(c => c.student_id === studentId)
                .map(c => this.mapRow(c));
        }
        return res.rows.map(r => this.mapRow(r));
    }
    async findAll() {
        if (!this.db.getIsConnected()) {
            return this.db.getMemoryStore().complaints
                .map(c => this.mapRow(c))
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        }
        const res = await this.db.query(`SELECT c.*, s.student_code, s.full_name as student_name, s.full_name_amharic as student_name_amharic,
              co.name as course_name, co.name_amharic as course_name_amharic
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       LEFT JOIN courses co ON c.course_id = co.id
       ORDER BY c.created_at DESC`);
        if (res.rows.length === 0 && !this.db.getIsConnected()) {
            return this.db.getMemoryStore().complaints.map(c => this.mapRow(c));
        }
        return res.rows.map(r => this.mapRow(r));
    }
    async save(complaint) {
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
        const memList = this.db.getMemoryStore().complaints;
        const idx = memList.findIndex(c => c.id === complaint.id);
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
        }
        else {
            memList.unshift(row);
        }
        return complaint;
    }
    mapRow(row) {
        return new Complaint_1.Complaint(row.id, row.student_id || row.studentId, row.subject, row.message, row.course_id || row.courseId || null, row.reply || null, row.status || 'PENDING', row.replied_by || row.repliedBy || null, row.replied_at ? new Date(row.replied_at) : (row.repliedAt ? new Date(row.repliedAt) : null), new Date(row.created_at || row.createdAt || Date.now()), row.student_name || row.studentName, row.student_name_amharic || row.studentNameAmharic, row.student_code || row.studentCode, row.course_name || row.courseName, row.course_name_amharic || row.courseNameAmharic);
    }
};
exports.PostgresComplaintRepo = PostgresComplaintRepo;
exports.PostgresComplaintRepo = PostgresComplaintRepo = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], PostgresComplaintRepo);
//# sourceMappingURL=PostgresComplaintRepo.js.map