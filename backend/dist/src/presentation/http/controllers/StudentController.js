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
exports.StudentController = void 0;
const common_1 = require("@nestjs/common");
const JwtAuthGuard_1 = require("../../../infrastructure/security/JwtAuthGuard");
const RolesGuard_1 = require("../../../infrastructure/security/RolesGuard");
const RolesDecorator_1 = require("../../../infrastructure/security/RolesDecorator");
const PostgresStudentRepo_1 = require("../../../infrastructure/database/postgres/PostgresStudentRepo");
const PostgresGradeRepo_1 = require("../../../infrastructure/database/postgres/PostgresGradeRepo");
const PostgresCourseRepo_1 = require("../../../infrastructure/database/postgres/PostgresCourseRepo");
const PostgresScheduleRepo_1 = require("../../../infrastructure/database/postgres/PostgresScheduleRepo");
const PostgresComplaintRepo_1 = require("../../../infrastructure/database/postgres/PostgresComplaintRepo");
const Complaint_1 = require("../../../domain/entities/Complaint");
const MaterialUseCase_1 = require("../../../application/use-cases/MaterialUseCase");
const fs = require("fs");
let StudentController = class StudentController {
    constructor(studentRepo, gradeRepo, courseRepo, scheduleRepo, materialUseCase, fileStorage, complaintRepo) {
        this.studentRepo = studentRepo;
        this.gradeRepo = gradeRepo;
        this.courseRepo = courseRepo;
        this.scheduleRepo = scheduleRepo;
        this.materialUseCase = materialUseCase;
        this.fileStorage = fileStorage;
        this.complaintRepo = complaintRepo;
    }
    async resolveStudent(req) {
        const rawId = req.query?.studentId || req.user?.studentId;
        if (rawId && String(rawId).trim() !== '' && String(rawId).trim() !== 'undefined') {
            const cleanId = String(rawId).trim();
            const byId = await this.studentRepo.findById(cleanId);
            if (byId)
                return byId;
            const byCode = await this.studentRepo.findByCode(cleanId);
            if (byCode)
                return byCode;
        }
        const phone = req.user?.phoneNumber || req.user?.username;
        if (phone) {
            const byPhone = await this.studentRepo.findByPhone(phone);
            if (byPhone)
                return byPhone;
        }
        if (req.user?.username) {
            const byCode = await this.studentRepo.findByCode(req.user.username);
            if (byCode)
                return byCode;
        }
        const all = await this.studentRepo.findAll();
        if (all.length > 0)
            return all[0];
        throw new common_1.NotFoundException('የተማሪ መረጃ አልተገኘም (Student record not found)');
    }
    async getDashboard(req) {
        const student = await this.resolveStudent(req);
        const courses = await this.courseRepo.findByGrade(student.gradeLevel);
        const schedules = await this.scheduleRepo.findByGrade(student.gradeLevel);
        const grades = await this.gradeRepo.findByStudentId(student.id);
        const materials = await this.materialUseCase.getMaterialsByGrade(student.gradeLevel);
        const now = new Date();
        let currentSchedule = schedules.find(s => s.startDate <= now && s.finalExamDate >= now);
        if (!currentSchedule) {
            currentSchedule = schedules.find(s => s.startDate > now);
        }
        if (!currentSchedule && schedules.length > 0) {
            currentSchedule = schedules[0];
        }
        let progressPercentage = 0;
        let startDate = new Date('2026-09-15');
        let midExamDate = new Date('2026-11-20');
        let finalExamDate = new Date('2027-01-15');
        let currentPhase = 'PRE_MID';
        if (currentSchedule) {
            startDate = currentSchedule.startDate;
            midExamDate = currentSchedule.midExamDate;
            finalExamDate = currentSchedule.finalExamDate;
            if (now < midExamDate) {
                currentPhase = 'PRE_MID';
                const preMidStart = startDate.getTime();
                const preMidEnd = midExamDate.getTime();
                const preMidDuration = preMidEnd - preMidStart;
                const preMidElapsed = Math.max(0, now.getTime() - preMidStart);
                const preMidProgress = preMidDuration > 0 ? (preMidElapsed / preMidDuration) : 0;
                progressPercentage = Math.min(40, Math.max(5, Math.round(5 + preMidProgress * 35)));
            }
            else if (now < finalExamDate) {
                currentPhase = 'MID_TO_FINAL';
                const midFinalStart = midExamDate.getTime();
                const midFinalEnd = finalExamDate.getTime();
                const midFinalDuration = midFinalEnd - midFinalStart;
                const midFinalElapsed = Math.max(0, now.getTime() - midFinalStart);
                const midFinalProgress = midFinalDuration > 0 ? (midFinalElapsed / midFinalDuration) : 0;
                progressPercentage = Math.min(85, Math.max(40, Math.round(40 + midFinalProgress * 45)));
            }
            else {
                currentPhase = 'COMPLETED';
                const resultsDate = new Date(finalExamDate.getTime() + 10 * 24 * 60 * 60 * 1000);
                const finalResultsStart = finalExamDate.getTime();
                const finalResultsEnd = resultsDate.getTime();
                const finalResultsDuration = finalResultsEnd - finalResultsStart;
                const finalResultsElapsed = Math.max(0, Math.min(finalResultsDuration, now.getTime() - finalResultsStart));
                const finalResultsProgress = finalResultsDuration > 0 ? (finalResultsElapsed / finalResultsDuration) : 1;
                progressPercentage = Math.min(100, Math.max(85, Math.round(85 + finalResultsProgress * 15)));
            }
        }
        const completedGrades = grades.filter(g => g.totalScore !== null);
        const averageScore = completedGrades.length > 0
            ? Math.round((completedGrades.reduce((sum, g) => {
                const val = typeof g.totalScore?.getValue === 'function' ? g.totalScore.getValue() : Number(g.totalScore);
                return sum + (isNaN(val) ? 0 : val);
            }, 0) / completedGrades.length) * 100) / 100
            : null;
        return {
            student,
            courses,
            courseCount: courses.length,
            materialsCount: materials.length,
            averageScore,
            timeline: {
                startDate,
                midExamDate,
                finalExamDate,
                progressPercentage,
                currentPhase
            }
        };
    }
    async getTimeline(req) {
        const student = await this.resolveStudent(req);
        const schedules = await this.scheduleRepo.findByGrade(student.gradeLevel);
        return schedules;
    }
    async getMaterials(req) {
        const student = await this.resolveStudent(req);
        const materials = await this.materialUseCase.getMaterialsByGrade(student.gradeLevel);
        const courses = await this.courseRepo.findByGrade(student.gradeLevel);
        const courseGroups = courses.map(course => ({
            course,
            materials: materials.filter(m => m.courseId === course.id)
        }));
        return {
            gradeLevel: student.gradeLevel,
            courses: courseGroups
        };
    }
    async getReportCard(req, year) {
        const student = await this.resolveStudent(req);
        const courses = await this.courseRepo.findByGrade(student.gradeLevel);
        const grades = await this.gradeRepo.findByStudentId(student.id);
        const academicYear = year || '2026 E.C.';
        const reportEntries = courses.map(course => {
            const g = grades.find(record => record.courseId === course.id &&
                (!year || record.academicYear === academicYear)) || grades.find(record => record.courseId === course.id);
            const midVal = g?.midMark != null
                ? (typeof g.midMark.getValue === 'function' ? g.midMark.getValue() : Number(g.midMark))
                : null;
            const finalVal = g?.finalMark != null
                ? (typeof g.finalMark.getValue === 'function' ? g.finalMark.getValue() : Number(g.finalMark))
                : null;
            const totalVal = g?.totalScore != null
                ? (typeof g.totalScore.getValue === 'function' ? g.totalScore.getValue() : Number(g.totalScore))
                : null;
            const passVal = g?.passStatus != null
                ? (typeof g.passStatus.getStatus === 'function' ? g.passStatus.getStatus() : String(g.passStatus))
                : 'PENDING';
            return {
                courseId: course.id,
                courseCode: course.code,
                courseName: course.name,
                courseNameAmharic: course.nameAmharic,
                midMark: midVal,
                finalMark: finalVal,
                totalScore: totalVal,
                passStatus: passVal
            };
        });
        const evaluatedGrades = reportEntries.filter(r => r.totalScore !== null && !isNaN(r.totalScore));
        const averageScore = evaluatedGrades.length > 0
            ? Math.round((evaluatedGrades.reduce((sum, r) => sum + r.totalScore, 0) / evaluatedGrades.length) * 100) / 100
            : null;
        let overallStatus;
        if (averageScore !== null) {
            overallStatus = averageScore >= 50.0 ? 'PASSED' : 'FAILED';
        }
        else {
            const hasMidEntered = reportEntries.some(r => r.passStatus === 'MID_ENTERED');
            const hasFinalEntered = reportEntries.some(r => r.passStatus === 'FINAL_ENTERED');
            if (hasMidEntered && hasFinalEntered) {
                overallStatus = 'PENDING';
            }
            else if (hasMidEntered) {
                overallStatus = 'MID_ENTERED';
            }
            else if (hasFinalEntered) {
                overallStatus = 'FINAL_ENTERED';
            }
            else {
                overallStatus = 'PENDING';
            }
        }
        return {
            student,
            academicYear,
            entries: reportEntries,
            averageScore,
            overallStatus
        };
    }
    async downloadMaterial(id, res) {
        const material = await this.materialUseCase.getMaterialById(id);
        if (!material) {
            throw new common_1.NotFoundException('Material not found');
        }
        const isProduction = process.env.NODE_ENV === 'production';
        if (isProduction && material.filePath.startsWith('http')) {
            return res.redirect(material.filePath);
        }
        const fullPath = this.fileStorage.getAbsolutePath(material.filePath);
        if (!fs.existsSync(fullPath)) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(material.fileName)}.txt"`);
            res.send(`Continuous Education Monitoring Dept\nMaterial: ${material.title}\nCourse: ${material.courseNameAmharic || ''}\n\nDescription: ${material.description}`);
            return;
        }
        res.download(fullPath, material.fileName);
    }
    async submitComplaint(req, dto) {
        if (!dto.subject || !dto.message) {
            throw new common_1.BadRequestException('ርዕስ እና መልእክት ማስገባት ግዴታ ነው (Subject and message are required)');
        }
        const student = await this.resolveStudent(req);
        const studentId = student.id;
        const course = dto.courseId ? await this.courseRepo.findById(dto.courseId) : null;
        const complaintId = `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const complaint = new Complaint_1.Complaint(complaintId, studentId, dto.subject.trim(), dto.message.trim(), dto.courseId || null, null, 'PENDING', null, null, new Date(), student.fullName, student.fullNameAmharic, student.studentCode, course?.name, course?.nameAmharic);
        await this.complaintRepo.save(complaint);
        return { success: true, complaint };
    }
    async getComplaints(req) {
        const student = await this.resolveStudent(req);
        return await this.complaintRepo.findByStudentId(student.id);
    }
};
exports.StudentController = StudentController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('timeline'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "getTimeline", null);
__decorate([
    (0, common_1.Get)('materials'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "getMaterials", null);
__decorate([
    (0, common_1.Get)('report-card'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "getReportCard", null);
__decorate([
    (0, common_1.Get)('download/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "downloadMaterial", null);
__decorate([
    (0, common_1.Post)('complaints'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "submitComplaint", null);
__decorate([
    (0, common_1.Get)('complaints'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StudentController.prototype, "getComplaints", null);
exports.StudentController = StudentController = __decorate([
    (0, common_1.Controller)('api/student'),
    (0, common_1.UseGuards)(JwtAuthGuard_1.JwtAuthGuard, RolesGuard_1.RolesGuard),
    (0, RolesDecorator_1.Roles)('STUDENT', 'TEACHER', 'ADMIN'),
    __param(5, (0, common_1.Inject)('FileStoragePort')),
    __metadata("design:paramtypes", [PostgresStudentRepo_1.PostgresStudentRepo,
        PostgresGradeRepo_1.PostgresGradeRepo,
        PostgresCourseRepo_1.PostgresCourseRepo,
        PostgresScheduleRepo_1.PostgresScheduleRepo,
        MaterialUseCase_1.MaterialUseCase, Object, PostgresComplaintRepo_1.PostgresComplaintRepo])
], StudentController);
//# sourceMappingURL=StudentController.js.map