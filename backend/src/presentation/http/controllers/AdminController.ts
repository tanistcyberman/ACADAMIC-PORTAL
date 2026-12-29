import { 
  Controller, 
  Get, 
  Post, 
  Patch,
  Param,
  Body, 
  Query, 
  Req,
  Res, 
  UseGuards, 
  UseInterceptors, 
  UploadedFile, 
  BadRequestException,
  ConflictException,
  NotFoundException
} from '@nestjs/common';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import * as bcrypt from 'bcryptjs';
import { JwtAuthGuard } from '../../../infrastructure/security/JwtAuthGuard';
import { RolesGuard } from '../../../infrastructure/security/RolesGuard';
import { Roles } from '../../../infrastructure/security/RolesDecorator';
import { MasterScheduleUseCase, SaveScheduleDto } from '../../../application/use-cases/MasterScheduleUseCase';
import { ImportStudentsUseCase, CSVStudentRow, DuplicatePhoneError } from '../../../application/use-cases/ImportStudentsUseCase';
import { ExportGradesUseCase } from '../../../application/use-cases/ExportGradesUseCase';
import { PromoteStudentsUseCase } from '../../../application/use-cases/PromoteStudentsUseCase';
import { PostgresCourseRepo } from '../../../infrastructure/database/postgres/PostgresCourseRepo';
import { PostgresStudentRepo } from '../../../infrastructure/database/postgres/PostgresStudentRepo';
import { PostgresUserRepo } from '../../../infrastructure/database/postgres/PostgresUserRepo';
import { PostgresComplaintRepo } from '../../../infrastructure/database/postgres/PostgresComplaintRepo';
import { User } from '../../../domain/entities/User';
import { Student, StudentStatus } from '../../../domain/entities/Student';
import { normalizeEthiopianPhone } from '../../../domain/utils/phone';
import { validateAndNormalizeSection } from '../../../domain/utils/section';

@Controller('api/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly masterScheduleUseCase: MasterScheduleUseCase,
    private readonly importStudentsUseCase: ImportStudentsUseCase,
    private readonly exportGradesUseCase: ExportGradesUseCase,
    private readonly promoteStudentsUseCase: PromoteStudentsUseCase,
    private readonly courseRepo: PostgresCourseRepo,
    private readonly studentRepo: PostgresStudentRepo,
    private readonly userRepo: PostgresUserRepo,
    private readonly complaintRepo: PostgresComplaintRepo
  ) {}

  // Master Schedule
  @Get('schedule')
  async getSchedule(@Query('grade') grade?: string) {
    if (grade) {
      return await this.masterScheduleUseCase.getSchedulesByGrade(parseInt(grade, 10));
    }
    return await this.masterScheduleUseCase.getAllSchedules();
  }

  @Post('schedule')
  async saveSchedule(@Body() dto: SaveScheduleDto) {
    return await this.masterScheduleUseCase.saveSchedule(dto);
  }

  // Courses
  @Get('courses')
  async getCourses(@Query('grade') grade?: string) {
    if (grade) {
      return await this.courseRepo.findByGrade(parseInt(grade, 10));
    }
    return await this.courseRepo.findAll();
  }

  // List all registered teachers for Course Assignment
  @Get('teachers')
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

  // Create new Teacher with immediate course assignments
  @Post('teachers')
  async createTeacher(
    @Body() dto: {
      username: string;
      fullName: string;
      fullNameAmharic: string;
      phoneNumber: string;
      password: string;
      courseIds?: string[];
    }
  ) {
    if (!dto.username || !dto.password || !dto.fullName || !dto.phoneNumber) {
      throw new BadRequestException('ሁሉም አስፈላጊ መረጃዎች (የተጠቃሚ ስም፣ የይለፍ ቃል፣ ሙሉ ስም፣ ስልክ ቁጥር) መሞላት አለባቸው (All fields are required)');
    }
    const cleanUsername = dto.username.trim();
    const cleanPhone = dto.phoneNumber.trim();
    const existing = await this.userRepo.findByUsername(cleanUsername);
    if (existing) {
      throw new BadRequestException('በዚህ የተጠቃሚ ስም የተመዘገበ መለያ ቀድሞ አለ (A user with this username already exists)');
    }

    const passwordHash = await bcrypt.hash(dto.password.trim(), 10);
    const teacherId = `usr_teacher_${Date.now()}`;
    const teacher = new User(
      teacherId,
      cleanUsername,
      '',
      passwordHash,
      'TEACHER',
      dto.fullName.trim(),
      (dto.fullNameAmharic || dto.fullName).trim(),
      undefined,
      new Date(),
      cleanPhone
    );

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

  // Assign or reassign Teacher to Course
  @Patch('courses/:courseId/assign-teacher')
  async assignTeacher(
    @Param('courseId') courseId: string,
    @Body('teacherId') teacherId: string | null
  ) {
    if (!courseId) {
      throw new BadRequestException('Course ID is required');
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

  // Students
  @Get('students')
  async getStudents(@Query('grade') grade?: string) {
    if (grade) {
      return await this.studentRepo.findByGrade(parseInt(grade, 10));
    }
    return await this.studentRepo.findAll();
  }

  @Post('students')
  async createStudent(@Body() dto: Record<string, any>) {
    const rawFullNameEn = (
      dto?.fullNameEn ??
      dto?.full_name_en ??
      dto?.fullName ??
      dto?.full_name ??
      ''
    ).toString().trim();

    const rawFullNameAm = (
      dto?.fullNameAm ??
      dto?.full_name_am ??
      dto?.fullNameAmharic ??
      dto?.full_name_amharic ??
      ''
    ).toString().trim();

    const fullNameEn = rawFullNameEn || rawFullNameAm;
    const fullNameAm = rawFullNameAm || rawFullNameEn;

    if (!fullNameEn && !fullNameAm) {
      throw new BadRequestException('የተማሪው ሙሉ ስም ያስፈልጋል (Student full name is required)');
    }

    const gradeLevel = Number(dto?.gradeLevel ?? dto?.grade_level);
    if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
      throw new BadRequestException('ክፍል ከ 4 እስከ 10 መሆን አለበት (Grade level must be between 4 and 10)');
    }

    const rawGender = (dto?.gender ?? '').toString().trim().toUpperCase();
    const gender: 'M' | 'F' =
      rawGender === 'F' || rawGender === 'FEMALE' || rawGender === 'ሴ' || rawGender === 'ሴት'
        ? 'F'
        : 'M';

    const rawPhoneNumber = (
      dto?.phoneNumber ??
      dto?.phone_number ??
      dto?.phone ??
      ''
    ).toString().trim();

    if (!rawPhoneNumber) {
      throw new BadRequestException('የተማሪው ስልክ ቁጥር ያስፈልጋል (Student phone number is required)');
    }

    const sectionResult = validateAndNormalizeSection(gradeLevel, dto?.section);
    if (sectionResult.error) {
      throw new BadRequestException(sectionResult.error);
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
    } catch (err: any) {
      if (err instanceof DuplicatePhoneError || err?.name === 'DuplicatePhoneError') {
        throw new ConflictException(err.message);
      }
      throw new BadRequestException(err?.message || 'ተማሪውን መመዝገብ አልተቻለም');
    }
  }

  @Patch('students/:id')
  async updateStudent(
    @Param('id') id: string,
    @Body() dto: Record<string, any>
  ) {
    const existing = await this.studentRepo.findById(id);
    if (!existing) {
      throw new NotFoundException('ተማሪው አልተገኘም (Student not found)');
    }

    const rawFullNameEn = (
      dto?.fullNameEn ??
      dto?.full_name_en ??
      dto?.fullName ??
      dto?.full_name
    );
    const rawFullNameAm = (
      dto?.fullNameAm ??
      dto?.full_name_am ??
      dto?.fullNameAmharic ??
      dto?.full_name_amharic
    );

    const fullName = rawFullNameEn !== undefined ? String(rawFullNameEn).trim() : existing.fullName;
    const fullNameAmharic = rawFullNameAm !== undefined ? String(rawFullNameAm).trim() : existing.fullNameAmharic;
    if (!fullName && !fullNameAmharic) {
      throw new BadRequestException('የተማሪው ሙሉ ስም ያስፈልጋል (Student full name is required)');
    }

    const rawGrade = dto?.gradeLevel ?? dto?.grade_level;
    const gradeLevel = rawGrade !== undefined ? Number(rawGrade) : existing.gradeLevel;
    if (isNaN(gradeLevel) || gradeLevel < 4 || gradeLevel > 10) {
      throw new BadRequestException('ክፍል ከ 4 እስከ 10 መሆን አለበት (Grade level must be between 4 and 10)');
    }

    let gender: 'M' | 'F' = existing.gender;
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
        const normalizedPhone = normalizeEthiopianPhone(cleanPhone);
        if (!normalizedPhone || !/^0[79]\d{8}$/.test(normalizedPhone)) {
          throw new BadRequestException('ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344)');
        }
        const byPhone = await this.studentRepo.findByPhone(normalizedPhone);
        if (byPhone && byPhone.id !== existing.id) {
          throw new ConflictException('በዚህ ስልክ ቁጥር የተመዘገበ ተማሪ ቀድሞ አለ (A student with this phone number already exists)');
        }
        phoneNumber = normalizedPhone;
      } else {
        phoneNumber = undefined;
      }
    }

    const hasSectionField = Object.prototype.hasOwnProperty.call(dto || {}, 'section');
    const candidateSection =
      gradeLevel !== 9
        ? null
        : hasSectionField
        ? dto.section
        : existing.section;

    const sectionResult = validateAndNormalizeSection(gradeLevel, candidateSection);
    if (sectionResult.error) {
      throw new BadRequestException(sectionResult.error);
    }

    const allowedStatuses: StudentStatus[] = ['ACTIVE', 'PROMOTED', 'RETAINED', 'GRADUATED'];
    const status: StudentStatus =
      dto?.status && allowedStatuses.includes(dto.status)
        ? dto.status
        : existing.status;

    const updated = new Student(
      existing.id,
      existing.studentCode,
      fullName || fullNameAmharic,
      fullNameAmharic || fullName,
      gradeLevel,
      gender,
      sectionResult.section,
      status,
      existing.createdAt,
      phoneNumber
    );

    const saved = await this.studentRepo.save(updated);
    return {
      success: true,
      message: 'የተማሪው መረጃ በተሳካ ሁኔታ ተሻሽሏል',
      student: saved,
    };
  }

  // Student CSV Import
  @Post('students/preview-csv')
  @UseInterceptors(FileInterceptor('file'))
  async previewCsv(
    @UploadedFile() file?: Express.Multer.File,
    @Body('csvText') csvText?: string
  ) {
    let content = csvText;
    if (file && file.buffer) {
      content = file.buffer.toString('utf-8');
    }
    if (!content) {
      throw new BadRequestException('Please provide a valid CSV file or content');
    }

    return await this.importStudentsUseCase.previewCsv(content);
  }

  @Post('students/import')
  async commitImport(@Body('rows') rows: CSVStudentRow[]) {
    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      throw new BadRequestException('No valid rows provided to commit');
    }
    const saved = await this.importStudentsUseCase.commitImport(rows);
    return {
      success: true,
      importedCount: saved.length,
      students: saved
    };
  }

  // Consolidated Grades View & Export
  @Get('grades/consolidated')
  async getConsolidatedGrades(
    @Query('grade') grade?: string,
    @Query('year') year?: string
  ) {
    const gradeLevel = grade ? parseInt(grade, 10) : undefined;
    return await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
  }

  @Get('grades/export/csv')
  async exportCsv(
    @Res() res: Response,
    @Query('grade') grade?: string,
    @Query('year') year?: string
  ) {
    const gradeLevel = grade ? parseInt(grade, 10) : undefined;
    const data = await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
    const buffer = this.exportGradesUseCase.generateCsv(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="student_grades_${grade || 'all'}.csv"`);
    res.send(buffer);
  }

  @Get('grades/export/excel')
  async exportExcel(
    @Res() res: Response,
    @Query('grade') grade?: string,
    @Query('year') year?: string
  ) {
    const gradeLevel = grade ? parseInt(grade, 10) : undefined;
    const data = await this.exportGradesUseCase.getConsolidatedGrades(gradeLevel, year || '2026 E.C.');
    const buffer = this.exportGradesUseCase.generateExcel(data);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="student_grades_${grade || 'all'}.xlsx"`);
    res.send(buffer);
  }

  // End of Year Student Promotion
  @Get('promotion/candidates')
  async getPromotionCandidates(@Query('grade') grade?: string) {
    const gradeLevel = grade ? parseInt(grade, 10) : undefined;
    return await this.promoteStudentsUseCase.evaluatePromotionCandidates(gradeLevel);
  }

  @Post('promotion/execute')
  async executePromotion(@Body('grade') grade?: number) {
    return await this.promoteStudentsUseCase.executeBulkPromotion(grade);
  }

  // Student Complaints & Tickets Management
  @Get('complaints')
  async getComplaints() {
    return await this.complaintRepo.findAll();
  }

  @Patch('complaints/:id/reply')
  async replyComplaint(
    @Param('id') id: string,
    @Body('reply') reply: string,
    @Req() req: any
  ) {
    if (!reply || !reply.trim()) {
      throw new BadRequestException('የመልስ ጽሑፍ ማስገባት ያስፈልጋል (Reply text is required)');
    }
    const complaint = await this.complaintRepo.findById(id);
    if (!complaint) {
      throw new NotFoundException('ቅሬታው አልተገኘም (Complaint not found)');
    }
    const adminId = req.user?.sub || req.user?.id || 'admin';
    complaint.addReply(reply.trim(), adminId);
    await this.complaintRepo.save(complaint);
    return { success: true, complaint };
  }
}
