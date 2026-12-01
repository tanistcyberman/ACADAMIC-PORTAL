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
exports.PostgresUserRepo = void 0;
const common_1 = require("@nestjs/common");
const User_1 = require("../../../domain/entities/User");
const DatabaseService_1 = require("./DatabaseService");
const phone_1 = require("../../../domain/utils/phone");
let PostgresUserRepo = class PostgresUserRepo {
    constructor(db) {
        this.db = db;
    }
    async findById(id) {
        if (!id)
            return null;
        const res = await this.db.query('SELECT * FROM users WHERE id = $1', [id]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findByUsername(username) {
        if (!username)
            return null;
        const clean = username.trim().toLowerCase();
        const normalized = (0, phone_1.normalizeEthiopianPhone)(clean);
        const intlPlus = normalized.startsWith('0') ? '+251' + normalized.slice(1) : normalized;
        const intlNoPlus = normalized.startsWith('0') ? '251' + normalized.slice(1) : normalized;
        const res = await this.db.query(`SELECT * FROM users 
       WHERE LOWER(username) = LOWER($1) 
          OR phone_number = $1 
          OR ($2 <> '' AND (LOWER(username) = LOWER($2) OR phone_number IN ($2, $3, $4)))`, [clean, normalized, intlPlus, intlNoPlus]);
        return res.rows.length > 0 ? this.mapRow(res.rows[0]) : null;
    }
    async findAllTeachers() {
        const res = await this.db.query("SELECT * FROM users WHERE role = 'TEACHER' ORDER BY full_name ASC");
        return res.rows.map(r => this.mapRow(r));
    }
    async save(user) {
        const query = `
      INSERT INTO users (id, username, phone_number, password_hash, role, full_name, full_name_amharic, student_id, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        username = EXCLUDED.username,
        phone_number = EXCLUDED.phone_number,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        full_name = EXCLUDED.full_name,
        full_name_amharic = EXCLUDED.full_name_amharic,
        student_id = EXCLUDED.student_id;
    `;
        await this.db.query(query, [
            user.id,
            user.username,
            user.phoneNumber || null,
            user.passwordHash,
            user.role,
            user.fullName,
            user.fullNameAmharic,
            user.studentId || null,
            user.createdAt
        ]);
        return user;
    }
    mapRow(row) {
        return new User_1.User(row.id, row.username, '', row.password_hash || row.passwordHash || '', row.role, row.full_name || row.fullName || '', row.full_name_amharic || row.fullNameAmharic || '', row.student_id || row.studentId || null, new Date(row.created_at || row.createdAt || Date.now()), row.phone_number || row.phoneNumber || '');
    }
};
exports.PostgresUserRepo = PostgresUserRepo;
exports.PostgresUserRepo = PostgresUserRepo = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], PostgresUserRepo);
//# sourceMappingURL=PostgresUserRepo.js.map