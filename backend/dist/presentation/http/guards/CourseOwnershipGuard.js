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
exports.CourseOwnershipGuard = void 0;
const common_1 = require("@nestjs/common");
const DatabaseService_1 = require("../../../infrastructure/database/postgres/DatabaseService");
let CourseOwnershipGuard = class CourseOwnershipGuard {
    constructor(db) {
        this.db = db;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('ማረጋገጫ አልተገኘም (Authentication required)');
        }
        if (user.role === 'ADMIN') {
            return true;
        }
        if (user.role !== 'TEACHER') {
            throw new common_1.ForbiddenException('ይህንን ክፍል የማግኘት ፈቃድ የለዎትም (Access denied)');
        }
        const courseId = request.params?.courseId ||
            request.params?.id ||
            request.body?.courseId ||
            request.query?.courseId;
        if (!courseId) {
            return true;
        }
        const teacherId = user.sub || user.id;
        const memCourse = this.db.getMemoryStore().courses.find(c => c.id === courseId);
        if (memCourse) {
            const assigned = memCourse.teacher_id || memCourse.assigned_teacher_id || memCourse.assignedTeacherId;
            if (assigned !== teacherId) {
                throw new common_1.ForbiddenException('ይህንን ትምህርት ለማስተካከል ወይም ነጥብ ለመመዝገብ ፈቃድ የለዎትም (You can only access courses assigned to you)');
            }
            return true;
        }
        const result = await this.db.query(`SELECT id, teacher_id FROM courses WHERE id = $1`, [courseId]);
        if (!result.rows || result.rows.length === 0) {
            throw new common_1.NotFoundException('ትምህርቱ አልተገኘም (Course not found)');
        }
        const course = result.rows[0];
        const assignedId = course.teacher_id || course.assigned_teacher_id || course.assignedTeacherId;
        if (assignedId !== teacherId) {
            throw new common_1.ForbiddenException('ይህንን ትምህርት ለማስተካከል ወይም ነጥብ ለመመዝገብ ፈቃድ የለዎትም (You can only access courses assigned to you)');
        }
        return true;
    }
};
exports.CourseOwnershipGuard = CourseOwnershipGuard;
exports.CourseOwnershipGuard = CourseOwnershipGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], CourseOwnershipGuard);
//# sourceMappingURL=CourseOwnershipGuard.js.map