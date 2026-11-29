import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/postgres/DatabaseService';

@Injectable()
export class CourseOwnershipGuard implements CanActivate {
  constructor(private readonly db: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // 1. Correct user extraction from JwtAuthGuard
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('ማረጋገጫ አልተገኘም (Authentication required)');
    }

    // 2. Admin bypass
    if (user.role === 'ADMIN') {
      return true;
    }

    if (user.role !== 'TEACHER') {
      throw new ForbiddenException('ይህንን ክፍል የማግኘት ፈቃድ የለዎትም (Access denied)');
    }

    // 3. Extract courseId across route params, body, and query strings
    const courseId =
      request.params?.courseId ||
      request.params?.id ||
      request.body?.courseId ||
      request.query?.courseId;

    if (!courseId) {
      return true;
    }

    const teacherId = user.sub || user.id;

    // Check memory store first for instant resilient resolution
    const memCourse = this.db.getMemoryStore().courses.find(c => c.id === courseId);
    if (memCourse) {
      const assigned = memCourse.teacher_id || memCourse.assigned_teacher_id || memCourse.assignedTeacherId;
      if (assigned !== teacherId) {
        throw new ForbiddenException(
          'ይህንን ትምህርት ለማስተካከል ወይም ነጥብ ለመመዝገብ ፈቃድ የለዎትም (You can only access courses assigned to you)',
        );
      }
      return true;
    }

    const result = await this.db.query(
      `SELECT id, teacher_id FROM courses WHERE id = $1`,
      [courseId],
    );

    if (!result.rows || result.rows.length === 0) {
      throw new NotFoundException('ትምህርቱ አልተገኘም (Course not found)');
    }

    const course = result.rows[0];
    const assignedId = course.teacher_id || course.assigned_teacher_id || course.assignedTeacherId;

    if (assignedId !== teacherId) {
      throw new ForbiddenException(
        'ይህንን ትምህርት ለማስተካከል ወይም ነጥብ ለመመዝገብ ፈቃድ የለዎትም (You can only access courses assigned to you)',
      );
    }

    return true;
  }
} 