import { 
  Controller, 
  Get, 
  Post, 
  Patch,
  Delete, 
  Body, 
  Param, 
  Query, 
  Req, 
  UseGuards, 
  UseInterceptors, 
  UploadedFile, 
  BadRequestException,
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../../infrastructure/security/JwtAuthGuard';
import { RolesGuard } from '../../../infrastructure/security/RolesGuard';
import { Roles } from '../../../infrastructure/security/RolesDecorator';
import { CourseOwnershipGuard } from '../guards/CourseOwnershipGuard';
import { CalculateFinalGradeUseCase, UpdateGradeDto } from '../../../application/use-cases/CalculateFinalGradeUseCase';
import { MaterialUseCase } from '../../../application/use-cases/MaterialUseCase';
import { PostgresGradeRepo } from '../../../infrastructure/database/postgres/PostgresGradeRepo';
import { PostgresCourseRepo } from '../../../infrastructure/database/postgres/PostgresCourseRepo';
import { PostgresStudentRepo } from '../../../infrastructure/database/postgres/PostgresStudentRepo';

@Controller('api/teacher')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TEACHER', 'ADMIN')
export class TeacherController {
  constructor(
    private readonly calculateGradeUseCase: CalculateFinalGradeUseCase,
    private readonly materialUseCase: MaterialUseCase,
    private readonly gradeRepo: PostgresGradeRepo,
    private readonly courseRepo: PostgresCourseRepo,
    private readonly studentRepo: PostgresStudentRepo
  ) {}

  // 1. Return ONLY courses assigned to the authenticated teacher
  @Get('my-courses')
  async getMyCourses(@Req() req: any) {
    const teacherId = req.user.sub || req.user.id;
    if (req.user.role === 'ADMIN') {
      return await this.courseRepo.findAll();
    }
    return await this.courseRepo.findByTeacherId(teacherId);
  }

  @Get('courses')
  async getCourses(@Query('grade') grade?: string, @Req() req?: any) {
    if (req?.user?.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      const assigned = await this.courseRepo.findByTeacherId(teacherId);
      if (grade) {
        return assigned.filter(c => c.gradeLevel === parseInt(grade, 10));
      }
      return assigned;
    }
    if (grade) {
      return await this.courseRepo.findByGrade(parseInt(grade, 10));
    }
    return await this.courseRepo.findAll();
  }

  // 2. Fetch students specifically enrolled in the course's grade level
  // Strict ownership check & always derive gradeLevel from course
  @Get('courses/:courseId/students')
  @UseGuards(CourseOwnershipGuard)
  async getCourseStudents(
    @Param('courseId') courseId: string, 
    @Query('year') year?: string,
    @Req() req?: any
  ) {
    const course = await this.courseRepo.findById(courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (req?.user?.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      if (course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    // Always derive gradeLevel directly from the course database record
    const gradeLevel = course.gradeLevel;
    const academicYear = year || '2026 E.C.';

    const students = await this.studentRepo.findByGrade(gradeLevel);
    const existingGrades = await this.gradeRepo.findByCourseAndGrade(courseId, gradeLevel);

    return students.map(student => {
      const g = existingGrades.find(record => record.studentId === student.id && record.academicYear === academicYear);
      return {
        studentId: student.id,
        studentCode: student.studentCode,
        fullName: student.fullName,
        fullNameAmharic: student.fullNameAmharic,
        gradeLevel: student.gradeLevel,
        section: student.gradeLevel === 9 ? student.section : null,
        courseId,
        academicYear,
        midMark: g?.midMark ? g.midMark.getValue() : null,
        finalMark: g?.finalMark ? g.finalMark.getValue() : null,
        totalScore: g?.totalScore ? g.totalScore.getValue() : null,
        passStatus: g?.passStatus ? g.passStatus.getStatus() : 'PENDING'
      };
    });
  }

  // 3. Digital Gradebook: Fetch student grades for given course and grade
  // Strict ownership verification and forced gradeLevel = course.gradeLevel
  @Get('gradebook')
  async getGradebook(
    @Query('courseId') courseId: string,
    @Query('grade') grade: string,
    @Query('year') year?: string,
    @Req() req?: any
  ) {
    if (!courseId) {
      throw new BadRequestException('courseId parameter is required');
    }

    const course = await this.courseRepo.findById(courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (req?.user?.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      if (course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    // ALWAYS derive gradeLevel directly from course record; never trust query param
    const gradeLevel = course.gradeLevel;
    const academicYear = year || '2026 E.C.';

    const students = await this.studentRepo.findByGrade(gradeLevel);
    const existingGrades = await this.gradeRepo.findByCourseAndGrade(courseId, gradeLevel);

    const rows = students.map(student => {
      const g = existingGrades.find(record => record.studentId === student.id && record.academicYear === academicYear);
      return {
        studentId: student.id,
        studentCode: student.studentCode,
        fullName: student.fullName,
        fullNameAmharic: student.fullNameAmharic,
        gradeLevel: student.gradeLevel,
        section: student.gradeLevel === 9 ? student.section : null,
        courseId,
        academicYear,
        midMark: g?.midMark ? g.midMark.getValue() : null,
        finalMark: g?.finalMark ? g.finalMark.getValue() : null,
        totalScore: g?.totalScore ? g.totalScore.getValue() : null,
        passStatus: g?.passStatus ? g.passStatus.getStatus() : 'PENDING'
      };
    });

    return rows;
  }

  // 4. Update grade for course
  @Post('courses/:courseId/grades')
  @UseGuards(CourseOwnershipGuard)
  async saveCourseGrade(
    @Param('courseId') courseId: string,
    @Body() dto: UpdateGradeDto,
    @Req() req: any
  ) {
    if (req.user.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      const course = await this.courseRepo.findById(courseId);
      if (!course || course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    return await this.calculateGradeUseCase.saveOrUpdateGrade({
      ...dto,
      courseId,
      requesterTeacherId: req.user.sub || req.user.id,
      requesterRole: req.user.role
    });
  }

  // Legacy/compatibility endpoint
  @Post('grades')
  @Post('gradebook/update')
  @UseGuards(CourseOwnershipGuard)
  async updateGrade(@Body() dto: UpdateGradeDto, @Req() req: any) {
    if (req.user.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      const course = await this.courseRepo.findById(dto.courseId);
      if (!course || course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    return await this.calculateGradeUseCase.saveOrUpdateGrade({
      ...dto,
      requesterTeacherId: req.user.sub || req.user.id,
      requesterRole: req.user.role
    });
  }

  @Post('gradebook/batch')
  async batchUpdateGrades(@Body('grades') grades: UpdateGradeDto[], @Req() req: any) {
    if (!grades || !Array.isArray(grades)) {
      throw new BadRequestException('Grades array is required');
    }
    const teacherId = req.user.sub || req.user.id;

    if (req.user.role === 'TEACHER') {
      for (const g of grades) {
        const course = await this.courseRepo.findById(g.courseId);
        if (!course || course.assignedTeacherId !== teacherId) {
          throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
        }
      }
    }

    const enriched = grades.map(g => ({
      ...g,
      requesterTeacherId: teacherId,
      requesterRole: req.user.role
    }));
    await this.calculateGradeUseCase.batchSaveGrades(enriched);
    return { success: true, count: grades.length };
  }

  // 5. Course Materials
  @Get('materials')
  async getMaterials(
    @Query('grade') grade?: string, 
    @Query('courseId') courseId?: string,
    @Req() req?: any
  ) {
    const teacherId = req?.user?.sub || req?.user?.id;

    if (req?.user?.role === 'TEACHER') {
      if (courseId) {
        const course = await this.courseRepo.findById(courseId);
        if (!course || course.assignedTeacherId !== teacherId) {
          throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
        }
        return await this.materialUseCase.getAllMaterials().then(m => m.filter(x => x.courseId === courseId));
      }
      return await this.materialUseCase.getMaterialsByTeacher(teacherId);
    }

    if (courseId) {
      return await this.materialUseCase.getAllMaterials().then(m => m.filter(x => x.courseId === courseId));
    }
    if (grade) {
      return await this.materialUseCase.getMaterialsByGrade(parseInt(grade, 10));
    }
    return await this.materialUseCase.getAllMaterials();
  }

  // Restful upload endpoint with explicit Multer-order ownership verification
  @Post('courses/:courseId/materials')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit as per FR-3
  }))
  async uploadCourseMaterial(
    @Param('courseId') courseId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('title') title: string,
    @Body('description') description: string,
    @Req() req: any
  ) {
    if (!file) {
      throw new BadRequestException('Material file is required');
    }
    const course = await this.courseRepo.findById(courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Explicit Multer Guard Order Check:
    if (req.user.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      if (course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    // Strictly force gradeLevel from course record
    return await this.materialUseCase.uploadMaterial({
      courseId,
      gradeLevel: course.gradeLevel,
      title: title || file.originalname,
      titleAmharic: title || file.originalname,
      description: description || '',
      uploadedByTeacherId: req.user.sub || req.user.id,
      requesterRole: req.user.role,
      file
    });
  }

  // Material upload with explicit Multer-order ownership verification
  @Post('materials/upload')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit as per FR-3
  }))
  async uploadMaterial(
    @UploadedFile() file: Express.Multer.File,
    @Body('courseId') courseId: string,
    @Body('title') title: string,
    @Body('titleAmharic') titleAmharic: string,
    @Body('description') description: string,
    @Req() req: any
  ) {
    if (!file) {
      throw new BadRequestException('Material file is required');
    }
    if (!courseId) {
      throw new BadRequestException('courseId is required');
    }

    const course = await this.courseRepo.findById(courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Explicit Multer Guard Order Check:
    if (req.user.role === 'TEACHER') {
      const teacherId = req.user.sub || req.user.id;
      if (course.assignedTeacherId !== teacherId) {
        throw new ForbiddenException('ይህንን ትምህርት ወይም ክፍል የማስተዳደር ፈቃድ የለዎትም!');
      }
    }

    // Strictly force gradeLevel from course record; do not trust client gradeLevel
    return await this.materialUseCase.uploadMaterial({
      courseId,
      gradeLevel: course.gradeLevel,
      title: titleAmharic || title || file.originalname,
      titleAmharic: titleAmharic || title || file.originalname,
      description: description || '',
      uploadedByTeacherId: req.user.sub || req.user.id,
      requesterRole: req.user.role,
      file
    });
  }

  @Delete('materials/:id')
  async deleteMaterial(@Param('id') id: string, @Req() req: any) {
    await this.materialUseCase.deleteMaterial(id, req.user.sub || req.user.id, req.user.role);
    return { success: true, id };
  }
}
