import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Req,
  Res,
  UseGuards,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  Inject
} from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../../../infrastructure/security/JwtAuthGuard';
import { RolesGuard } from '../../../infrastructure/security/RolesGuard';
import { Roles } from '../../../infrastructure/security/RolesDecorator';
import { PostgresStudentRepo } from '../../../infrastructure/database/postgres/PostgresStudentRepo';
import { PostgresGradeRepo } from '../../../infrastructure/database/postgres/PostgresGradeRepo';
import { PostgresCourseRepo } from '../../../infrastructure/database/postgres/PostgresCourseRepo';
import { PostgresScheduleRepo } from '../../../infrastructure/database/postgres/PostgresScheduleRepo';
import { PostgresComplaintRepo } from '../../../infrastructure/database/postgres/PostgresComplaintRepo';
import { Complaint } from '../../../domain/entities/Complaint';
import { Student } from '../../../domain/entities/Student';
import { normalizeEthiopianPhone } from '../../../domain/utils/phone';
import { MaterialUseCase } from '../../../application/use-cases/MaterialUseCase';
import { FileStoragePort } from '../../../application/ports/out/FileStoragePort';
import * as fs from 'fs';

@Controller('api/student')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STUDENT', 'TEACHER', 'ADMIN')
export class StudentController {
  constructor(
    private readonly studentRepo: PostgresStudentRepo,
    private readonly gradeRepo: PostgresGradeRepo,
    private readonly courseRepo: PostgresCourseRepo,
    private readonly scheduleRepo: PostgresScheduleRepo,
    private readonly materialUseCase: MaterialUseCase,
    @Inject('FileStoragePort') private readonly fileStorage: FileStoragePort,
    private readonly complaintRepo: PostgresComplaintRepo
  ) {}

  private async resolveStudent(req: any): Promise<Student> {
    // 1. Check explicit studentId in query or user JWT
    const rawId = req.query?.studentId || req.user?.studentId;
    if (rawId && String(rawId).trim() !== '' && String(rawId).trim() !== 'undefined') {
      const cleanId = String(rawId).trim();
      const byId = await this.studentRepo.findById(cleanId);
      if (byId) return byId;
      const byCode = await this.studentRepo.findByCode(cleanId);
      if (byCode) return byCode;
    }

    // 2. Check phoneNumber or username on user JWT
    const phone = req.user?.phoneNumber || req.user?.username;
    if (phone) {
      const byPhone = await this.studentRepo.findByPhone(phone);
      if (byPhone) return byPhone;
    }

    if (req.user?.username) {
      const byCode = await this.studentRepo.findByCode(req.user.username);
      if (byCode) return byCode;
    }

    // 3. Fallback for Admin / Teacher testing (or preview fallback)
    const all = await this.studentRepo.findAll();
    if (all.length > 0) return all[0];

    throw new NotFoundException('የተማሪ መረጃ አልተገኘም (Student record not found)');
  }

  // Dashboard Overview
  @Get('dashboard')
  async getDashboard(@Req() req: any) {
    const student = await this.resolveStudent(req);

    const courses = await this.courseRepo.findByGrade(student.gradeLevel);
    const schedules = await this.scheduleRepo.findByGrade(student.gradeLevel);
    const grades = await this.gradeRepo.findByStudentId(student.id);
    const materials = await this.materialUseCase.getMaterialsByGrade(student.gradeLevel);

    // Compute academic timeline based on CURRENT active schedule only
    const now = new Date();

    // Find the current active schedule (where now is between start and final exam)
    // If none active, use the upcoming one, or fallback to earliest
    let currentSchedule = schedules.find(s =>
      s.startDate <= now && s.finalExamDate >= now
    );

    // If no active schedule, find the next upcoming one
    if (!currentSchedule) {
      currentSchedule = schedules.find(s => s.startDate > now);
    }

    // Fallback to first schedule if still none
    if (!currentSchedule && schedules.length > 0) {
      currentSchedule = schedules[0];
    }

    let progressPercentage = 0;
    let startDate = new Date('2026-09-15');
    let midExamDate = new Date('2026-11-20');
    let finalExamDate = new Date('2027-01-15');
    let currentPhase: 'PRE_MID' | 'MID_TO_FINAL' | 'COMPLETED' = 'PRE_MID';

    if (currentSchedule) {
      startDate = currentSchedule.startDate;
      midExamDate = currentSchedule.midExamDate;
      finalExamDate = currentSchedule.finalExamDate;

      // Determine phase based on current schedule's dates
      if (now < midExamDate) {
        currentPhase = 'PRE_MID';
        // PRE_MID: progress from 5% (term start) to 40% (mid exam)
        const preMidStart = startDate.getTime();
        const preMidEnd = midExamDate.getTime();
        const preMidDuration = preMidEnd - preMidStart;
        const preMidElapsed = Math.max(0, now.getTime() - preMidStart);
        const preMidProgress = preMidDuration > 0 ? (preMidElapsed / preMidDuration) : 0;
        progressPercentage = Math.min(40, Math.max(5, Math.round(5 + preMidProgress * 35)));
      } else if (now < finalExamDate) {
        currentPhase = 'MID_TO_FINAL';
        // MID_TO_FINAL: progress from 40% (mid exam) to 85% (final exam)
        const midFinalStart = midExamDate.getTime();
        const midFinalEnd = finalExamDate.getTime();
        const midFinalDuration = midFinalEnd - midFinalStart;
        const midFinalElapsed = Math.max(0, now.getTime() - midFinalStart);
        const midFinalProgress = midFinalDuration > 0 ? (midFinalElapsed / midFinalDuration) : 0;
        progressPercentage = Math.min(85, Math.max(40, Math.round(40 + midFinalProgress * 45)));
      } else {
        currentPhase = 'COMPLETED';
        // COMPLETED: progress from 85% (final exam) to 100% (results announcement)
        // Assume results announced ~10 days after final exam
        const resultsDate = new Date(finalExamDate.getTime() + 10 * 24 * 60 * 60 * 1000);
        const finalResultsStart = finalExamDate.getTime();
        const finalResultsEnd = resultsDate.getTime();
        const finalResultsDuration = finalResultsEnd - finalResultsStart;
        const finalResultsElapsed = Math.max(0, Math.min(finalResultsDuration, now.getTime() - finalResultsStart));
        const finalResultsProgress = finalResultsDuration > 0 ? (finalResultsElapsed / finalResultsDuration) : 1;
        progressPercentage = Math.min(100, Math.max(85, Math.round(85 + finalResultsProgress * 15)));
      }
    }

    // Compute student overall summary
    const completedGrades = grades.filter(g => g.totalScore !== null);
    const averageScore = completedGrades.length > 0
      ? Math.round((completedGrades.reduce((sum, g) => {
          const val = typeof (g.totalScore as any)?.getValue === 'function' ? (g.totalScore as any).getValue() : Number(g.totalScore);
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

  // Academic Timeline
  @Get('timeline')
  async getTimeline(@Req() req: any) {
    const student = await this.resolveStudent(req);
    const schedules = await this.scheduleRepo.findByGrade(student.gradeLevel);
    return schedules;
  }

  // Materials Download Hub
  @Get('materials')
  async getMaterials(@Req() req: any) {
    const student = await this.resolveStudent(req);

    const materials = await this.materialUseCase.getMaterialsByGrade(student.gradeLevel);
    const courses = await this.courseRepo.findByGrade(student.gradeLevel);

    // Group materials by course
    const courseGroups = courses.map(course => ({
      course,
      materials: materials.filter(m => m.courseId === course.id)
    }));

    return {
      gradeLevel: student.gradeLevel,
      courses: courseGroups
    };
  }

  // Grade Report Card (Read-only exam results table)
  @Get('report-card')
  async getReportCard(@Req() req: any, @Query('year') year?: string) {
    const student = await this.resolveStudent(req);

    const courses = await this.courseRepo.findByGrade(student.gradeLevel);
    const grades = await this.gradeRepo.findByStudentId(student.id);
    const academicYear = year || '2026 E.C.';

    const reportEntries = courses.map(course => {
      // Find matching grade record: check courseId and year, or fallback to any record for this course
      const g = grades.find(record =>
        record.courseId === course.id &&
        (!year || record.academicYear === academicYear)
      ) || grades.find(record => record.courseId === course.id);

      const midVal = g?.midMark != null
        ? (typeof (g.midMark as any).getValue === 'function' ? (g.midMark as any).getValue() : Number(g.midMark))
        : null;
      const finalVal = g?.finalMark != null
        ? (typeof (g.finalMark as any).getValue === 'function' ? (g.finalMark as any).getValue() : Number(g.finalMark))
        : null;
      const totalVal = g?.totalScore != null
        ? (typeof (g.totalScore as any).getValue === 'function' ? (g.totalScore as any).getValue() : Number(g.totalScore))
        : null;
      const passVal = g?.passStatus != null
        ? (typeof (g.passStatus as any).getStatus === 'function' ? (g.passStatus as any).getStatus() : String(g.passStatus))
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
      ? Math.round((evaluatedGrades.reduce((sum, r) => sum + r.totalScore!, 0) / evaluatedGrades.length) * 100) / 100
      : null;

    // Determine overall status considering partial marks
    let overallStatus: string;
    if (averageScore !== null) {
      overallStatus = averageScore >= 50.0 ? 'PASSED' : 'FAILED';
    } else {
      // Check for partial marks
      const hasMidEntered = reportEntries.some(r => r.passStatus === 'MID_ENTERED');
      const hasFinalEntered = reportEntries.some(r => r.passStatus === 'FINAL_ENTERED');
      if (hasMidEntered && hasFinalEntered) {
        overallStatus = 'PENDING'; // Both partial but no complete grades
      } else if (hasMidEntered) {
        overallStatus = 'MID_ENTERED';
      } else if (hasFinalEntered) {
        overallStatus = 'FINAL_ENTERED';
      } else {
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

  // Material File Download
  @Get('download/:id')
  async downloadMaterial(@Param('id') id: string, @Res() res: Response) {
    const material = await this.materialUseCase.getMaterialById(id);
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    const isProduction = process.env.NODE_ENV === 'production';

    // In production (Vercel Blob), filePath is already the public URL - redirect directly
    if (isProduction && material.filePath.startsWith('http')) {
      return res.redirect(material.filePath);
    }

    // Development: serve from local filesystem
    const fullPath = this.fileStorage.getAbsolutePath(material.filePath);
    if (!fs.existsSync(fullPath)) {
      // If file doesn't physically exist (e.g. initial demo sample), send generated sample buffer
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(material.fileName)}.txt"`);
      res.send(`Continuous Education Monitoring Dept\nMaterial: ${material.title}\nCourse: ${material.courseNameAmharic || ''}\n\nDescription: ${material.description}`);
      return;
    }

    res.download(fullPath, material.fileName);
  }

  // Student Complaint / Support Ticketing
  @Post('complaints')
  async submitComplaint(
    @Req() req: any,
    @Body() dto: { courseId?: string; subject: string; message: string }
  ) {
    if (!dto.subject || !dto.message) {
      throw new BadRequestException('ርዕስ እና መልእክት ማስገባት ግዴታ ነው (Subject and message are required)');
    }
    const student = await this.resolveStudent(req);
    const studentId = student.id;

    const course = dto.courseId ? await this.courseRepo.findById(dto.courseId) : null;
    const complaintId = `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const complaint = new Complaint(
      complaintId,
      studentId,
      dto.subject.trim(),
      dto.message.trim(),
      dto.courseId || null,
      null,
      'PENDING',
      null,
      null,
      new Date(),
      student.fullName,
      student.fullNameAmharic,
      student.studentCode,
      course?.name,
      course?.nameAmharic
    );

    await this.complaintRepo.save(complaint);
    return { success: true, complaint };
  }

  @Get('complaints')
  async getComplaints(@Req() req: any) {
    const student = await this.resolveStudent(req);
    return await this.complaintRepo.findByStudentId(student.id);
  }
}
