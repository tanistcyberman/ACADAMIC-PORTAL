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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const bcrypt = require("bcryptjs");
const JwtAuthGuard_1 = require("../../../infrastructure/security/JwtAuthGuard");
const RolesGuard_1 = require("../../../infrastructure/security/RolesGuard");
const RolesDecorator_1 = require("../../../infrastructure/security/RolesDecorator");
const MasterScheduleUseCase_1 = require("../../../application/use-cases/MasterScheduleUseCase");
const ImportStudentsUseCase_1 = require("../../../application/use-cases/ImportStudentsUseCase");
const ExportGradesUseCase_1 = require("../../../application/use-cases/ExportGradesUseCase");
const PromoteStudentsUseCase_1 = require("../../../application/use-cases/PromoteStudentsUseCase");
const PostgresCourseRepo_1 = require("../../../infrastructure/database/postgres/PostgresCourseRepo");
const PostgresStudentRepo_1 = require("../../../infrastructure/database/postgres/PostgresStudentRepo");
const PostgresUserRepo_1 = require("../../../infrastructure/database/postgres/PostgresUserRepo");
const PostgresComplaintRepo_1 = require("../../../infrastructure/database/postgres/PostgresComplaintRepo");
const User_1 = require("../../../domain/entities/User");
const Student_1 = require("../../../domain/entities/Student");
const phone_1 = require("../../../domain/utils/phone");
const section_1 = require("../../../domain/utils/section");
let AdminController = class AdminController {
    constructor(masterScheduleUseCase, importStudentsUseCase, exportGradesUseCase, promoteStudentsUseCase, courseRepo, studentRepo, userRepo, complaintRepo) {
        this.masterScheduleUseCase = masterScheduleUseCase;
        this.importStudentsUseCase = importStudentsUseCase;
        this.exportGradesUseCase = exportGradesUseCase;
        this.promoteStudentsUseCase = promoteStudentsUseCase;
        this.courseRepo = courseRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.complaintRepo = complaintRepo;
    }
    async getSchedule(grade) {
        if (grade) {
            return await this.masterScheduleUseCase.getSchedulesByGrade(parseInt(grade, 10));
        }
        return await this.masterScheduleUseCase.getAllSchedules();
    }
    async saveSchedule(dto) {
        return await this.masterScheduleUseCase.saveSchedule(dto);
    }
    async getCourses(grade) {
        if (grade) {
            return await this.courseRepo.findByGrade(parseInt(grade, 10));
        }
        return await this.courseRepo.findAll();
    }
    async getTeachers() {
        const teachers = await this.userRepo.findAllTeachers();
        return teachers.map(t => ({
            id: t.id,
            username: t.username,
            fullName: t.fullName,
            fullNameAmharic: t.fullNameAmharic,
            phoneNumber: t.phoneNumber || ''
        }));
    }
    async createTeacher(dto) {
        if (!dto.username || !dto.password || !dto.fullName || !dto.phoneNumber) {
            throw new common_1.BadRequestException('ሁሉም አስፈላጊ መረጃዎች (የተጠቃሚ ስም፣ የይለፍ ቃል፣ ሙሉ ስም፣ ስልክ ቁጥር) መሞላት አለባቸው (All fields are required)');
        }
        const cleanUsername = dto.username.trim();
        const cleanPhone = dto.phoneNumber.trim();
        const existing = await this.userRepo.findByUsername(cleanUsername);
        if (existing) {
            throw new common_1.BadRequestException('በዚህ የተጠቃሚ ስም የተመዘገበ መለያ ቀድሞ አለ (A user with this username already exists)');
        }
        const passwordHash = await bcrypt.hash(dto.password.trim(), 10);
        const teacherId = `usr_teacher_${Date.now()}`;
        const teacher = new User_1.User(teacherId, cleanUsername, '', passwordHash, 'TEACHER', dto.fullName.trim(), (dto.fullNameAmharic || dto.fullName).trim(), undefined, new Date(), cleanPhone);
        await this.userRepo.save(teacher);
        if (dto.courseIds && Array.isArray(dto.courseIds)) {
            for (const cId of dto.courseIds) {
                await this.courseRepo.assignTeacherToCourse(cId, teacherId);
            }
        }
        return {
            success: true,
            teacher: {
                id: teacher.id,
                username: teacher.username,
                fullName: teacher.fullName,
                fullNameAmharic: teacher.fullNameAmharic,
                phoneNumber: teacher.phoneNumber,
                role: teacher.role,
            },
            assignedCourseIds: dto.courseIds || []
        };
    }
    async assignTeacher(courseId, teacherId) {
        if (!courseId) {
            throw new common_1.BadRequestException('Course ID is required');
        }
        await this.courseRepo.assignTeacherToCourse(courseId, teacherId || null);
        const updated = await this.courseRepo.findById(courseId);
        return {
            success: true,
            courseId,
            assignedTeacherId: teacherId || null,
            course: updated
        };
    }
    async getStudents(grade) {
        if (grade) {
            return await this.studentRepo.findByGrade(parseInt(grade, 10));
        }
        return await this.studentRepo.findAll();
    }
    async createStudent(dto) {
        const rawFullNameEn = (dto?.fullNameEn ??
            dto?.full_name_en ??
            dto?.fullName ??
            dto?.full_name ??
            '').toString().trim();
        const rawFullNameAm = (dto?.fullNameAm ??
            dto?.full_name_am ??
            dto?.fullNameAmharic ??
            dto?.full_name_amharic ??
            '').toString().trim();
        const fullNameEn = rawFullNameEn || rawFullNameAm;
        const fullNameAm = rawFullNameAm || rawFullNameEn;
        if (!fullNameEn && !fullNameAm) {
            throw new common_1.BadRequestException('የተማሪው ሙሉ ስም ያስፈልጋል (Student full name is required)');
        }
        const gradeLevel = Number(dto?.gradeLevel ?? dto?.grade_level);
        if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
            throw new common_1.BadRequestException('ክፍል ከ 4 እስከ 10 መሆን አለበት (Grade level must be between 4 and 10)');
        }
        const rawGender = (dto?.gender ?? '').toString().trim().toUpperCase();
        const gender = rawGender === 'F' || rawGender === 'FEMALE' || rawGender === 'ሴ' || rawGender === 'ሴት'
            ? 'F'
            : 'M';
        const rawPhoneNumber = (dto?.phoneNumber ??
            dto?.phone_number ??
            dto?.phone ??
            '').toString().trim();
        if (!rawPhoneNumber) {
            throw new common_1.BadRequestException('የተማሪው ስልክ ቁጥር ያስፈልጋል (Student phone number is required)');
        }
        const sectionResult = (0, section_1.validateAndNormalizeSection)(gradeLevel, dto?.section);
        if (sectionResult.error) {
            throw new common_1.BadRequestException(sectionResult.error);
        }
        try {
            const student = await this.importStudentsUseCase.registerSingleStudent({
                fullName: fullNameEn,
                fullNameAmharic: fullNameAm,
                gradeLevel,
                gender,
                phoneNumber: rawPhoneNumber,
                section: sectionResult.section,
            });
            return {
                success: true,
                message: 'ተማሪው በተሳካ ሁኔታ ተመዝግቧል',
                student,
            };
        }
        catch (err) {
            if (err instanceof ImportStudentsUseCase_1.DuplicatePhoneError || err?.name === 'DuplicatePhoneError') {
                throw new common_1.ConflictException(err.message);
            }
            throw new common_1.BadRequestException(err?.message || 'ተማሪውን መመዝገብ አልተቻለም');
        }
    }
    async updateStudent(id, dto) {
        const existing = await this.studentRepo.findById(id);
        if (!existing) {
            throw new common_1.NotFoundException('ተማሪው አልተገኘም (Student not found)');
        }
        const rawFullNameEn = (dto?.fullNameEn ??
            dto?.full_name_en ??
            dto?.fullName ??
            dto?.full_name);
        const rawFullNameAm = (dto?.fullNameAm ??
            dto?.full_name_am ??
            dto?.fullNameAmharic ??
            dto?.full_name_amharic);
        const fullName = rawFullNameEn !== undefined ? String(rawFullNameEn).trim() : existing.fullName;
        const fullNameAmharic = rawFullNameAm !== undefined ? String(rawFullNameAm).trim() : existing.fullNameAmharic;
        if (!fullName && !fullNameAmharic) {
            throw new common_1.BadRequestException('የተማሪው ሙሉ ስም ያስፈልጋል (Student full name is required)');
        }
        const rawGrade = dto?.gradeLevel ?? dto?.grade_level;
        const gradeLevel = rawGrade !== undefined ? Number(rawGrade) : existing.gradeLevel;
        if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
            throw new common_1.BadRequestException('ክፍል ከ 4 እስከ 10 መሆን አለበት (Grade level must be between 4 and 10)');
        }
        let gender = existing.gender;
        if (dto?.gender !== undefined) {
            const rawGender = String(dto.gender).trim().toUpperCase();
            gender =
                rawGender === 'F' || rawGender === 'FEMALE' || rawGender === 'ሴ' || rawGender === 'ሴት'
                    ? 'F'
                    : 'M';
        }
        let phoneNumber = existing.phoneNumber;
        const rawPhone = dto?.phoneNumber ?? dto?.phone_number ?? dto?.phone;
        if (rawPhone !== undefined) {
            const cleanPhone = String(rawPhone).trim();
            if (cleanPhone) {
                const normalizedPhone = (0, phone_1.normalizeEthiopianPhone)(cleanPhone);
                if (!normalizedPhone || !/^0[79]\d{8}$/.test(normalizedPhone)) {
                    throw new common_1.BadRequestException('ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344)');
                }
                const byPhone = await this.studentRepo.findByPhone(normalizedPhone);
                if (byPhone && byPhone.id !== existing.id) {
                    throw new common_1.ConflictException('በዚህ ስልክ ቁጥር የተመዘገበ ተማሪ ቀድሞ አለ (A student with this phone number already exists)');
                }
                phoneNumber = normalizedPhone;
            }
            else {
                phoneNumber = undefined;
            }
        }
        const hasSectionField = Object.prototype.hasOwnProperty.call(dto || {}, 'section');
        const candidateSection = gradeLevel !== 9
            ? null
            : hasSectionField
                ? dto.section
                : existing.section;
        const sectionResult = (0, section_1.validateAndNormalizeSection)(gradeLevel, candidateSection);
        if (sectionResult.error) {
            throw new common_1.BadRequestException(sectionResult.error);
        }
        const allowedStatuses = ['ACTIVE', 'PROMOTED', 'RETAINED', 'GRADUATED'];
        const status = dto?.status && allowedStatuses.includes(dto.status)
            ? dto.status
            : existing.status;
        const updated = new Student_1.Student(existing.id, existing.studentCode, fullName || fullNameAmharic, fullNameAmharic || fullName, gradeLevel, gender, sectionResult.section, status, existing.createdAt, phoneNumber);
        const saved = await this.studentRepo.save(updated);
        return {
            success: true,
            message: 'የተማሪው መረጃ በተሳካ ሁኔታ ተሻሽሏል',
            student: saved,
        };
    }
    async previewCsv(file, csvText) {
        let content = csvText;
        if (file && file.buffer) {
            content = file.buffer.toString('utf-8');
        }
        if (!content) {
            throw new common_1.BadRequestException('Please provide a valid CSV file or content');
        }
        return await this.importStudentsUseCase.previewCsv(content);
    }
    async commitImport(rows) {
        if (!rows || !Array.isArray(rows) || rows.length === 0) {
            throw new common_1.BadRequestException('No valid rows provided to commit');
        }
        const saved = await this.importStudentsUseCase.commitImport(rows);
        return {
            success: true,
            importedCount: saved.length,
            students: saved
        };
    }
    async getConsolidatedGrades(grade, year) {
        const gradeLevel = grade ? parseInt(grade, 10) : undefined;
        return await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
    }
    async exportCsv(res, grade, year) {
        const gradeLevel = grade ? parseInt(grade, 10) : undefined;
        const data = await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
        const buffer = this.exportGradesUseCase.generateCsv(data);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="student_grades_${grade || 'all'}.csv"`);
        res.send(buffer);
    }
    async exportExcel(res, grade, year) {
        const gradeLevel = grade ? parseInt(grade, 10) : undefined;
        const data = await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
        const buffer = this.exportGradesUseCase.generateExcel(data);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="student_grades_${grade || 'all'}.xlsx"`);
        res.send(buffer);
    }
    async getPromotionCandidates(grade) {
        const gradeLevel = grade ? parseInt(grade, 10) : undefined;
        return await this.promoteStudentsUseCase.evaluatePromotionCandidates(gradeLevel);
    }
    async executePromotion(grade) {
        return await this.promoteStudentsUseCase.executeBulkPromotion(grade);
    }
    async getComplaints() {
        return await this.complaintRepo.findAll();
    }
    async replyComplaint(id, reply, req) {
        if (!reply || !reply.trim()) {
            throw new common_1.BadRequestException('የመልስ ጽሑፍ ማስገባት ያስፈልጋል (Reply text is required)');
        }
        const complaint = await this.complaintRepo.findById(id);
        if (!complaint) {
            throw new common_1.NotFoundException('ቅሬታው አልተገኘም (Complaint not found)');
        }
        const adminId = req.user?.sub || req.user?.id || 'admin';
        complaint.addReply(reply.trim(), adminId);
        await this.complaintRepo.save(complaint);
        return { success: true, complaint };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('schedule'),
    __param(0, (0, common_1.Query)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSchedule", null);
__decorate([
    (0, common_1.Post)('schedule'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "saveSchedule", null);
__decorate([
    (0, common_1.Get)('courses'),
    __param(0, (0, common_1.Query)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCourses", null);
__decorate([
    (0, common_1.Get)('teachers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getTeachers", null);
__decorate([
    (0, common_1.Post)('teachers'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createTeacher", null);
__decorate([
    (0, common_1.Patch)('courses/:courseId/assign-teacher'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)('teacherId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "assignTeacher", null);
__decorate([
    (0, common_1.Get)('students'),
    __param(0, (0, common_1.Query)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getStudents", null);
__decorate([
    (0, common_1.Post)('students'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStudent", null);
__decorate([
    (0, common_1.Patch)('students/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateStudent", null);
__decorate([
    (0, common_1.Post)('students/preview-csv'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)('csvText')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "previewCsv", null);
__decorate([
    (0, common_1.Post)('students/import'),
    __param(0, (0, common_1.Body)('rows')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "commitImport", null);
__decorate([
    (0, common_1.Get)('grades/consolidated'),
    __param(0, (0, common_1.Query)('grade')),
    __param(1, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getConsolidatedGrades", null);
__decorate([
    (0, common_1.Get)('grades/export/csv'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('grade')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportCsv", null);
__decorate([
    (0, common_1.Get)('grades/export/excel'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('grade')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportExcel", null);
__decorate([
    (0, common_1.Get)('promotion/candidates'),
    __param(0, (0, common_1.Query)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPromotionCandidates", null);
__decorate([
    (0, common_1.Post)('promotion/execute'),
    __param(0, (0, common_1.Body)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "executePromotion", null);
__decorate([
    (0, common_1.Get)('complaints'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getComplaints", null);
__decorate([
    (0, common_1.Patch)('complaints/:id/reply'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('reply')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "replyComplaint", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('api/admin'),
    (0, common_1.UseGuards)(JwtAuthGuard_1.JwtAuthGuard, RolesGuard_1.RolesGuard),
    (0, RolesDecorator_1.Roles)('ADMIN'),
    __metadata("design:paramtypes", [MasterScheduleUseCase_1.MasterScheduleUseCase,
        ImportStudentsUseCase_1.ImportStudentsUseCase,
        ExportGradesUseCase_1.ExportGradesUseCase,
        PromoteStudentsUseCase_1.PromoteStudentsUseCase,
        PostgresCourseRepo_1.PostgresCourseRepo,
        PostgresStudentRepo_1.PostgresStudentRepo,
        PostgresUserRepo_1.PostgresUserRepo,
        PostgresComplaintRepo_1.PostgresComplaintRepo])
], AdminController);
//# sourceMappingURL=AdminController.js.map