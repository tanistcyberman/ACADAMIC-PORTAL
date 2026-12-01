import { Response } from 'express';
import { MasterScheduleUseCase, SaveScheduleDto } from '../../../application/use-cases/MasterScheduleUseCase';
import { ImportStudentsUseCase, CSVStudentRow } from '../../../application/use-cases/ImportStudentsUseCase';
import { ExportGradesUseCase } from '../../../application/use-cases/ExportGradesUseCase';
import { PromoteStudentsUseCase } from '../../../application/use-cases/PromoteStudentsUseCase';
import { PostgresCourseRepo } from '../../../infrastructure/database/postgres/PostgresCourseRepo';
import { PostgresStudentRepo } from '../../../infrastructure/database/postgres/PostgresStudentRepo';
import { PostgresUserRepo } from '../../../infrastructure/database/postgres/PostgresUserRepo';
import { PostgresComplaintRepo } from '../../../infrastructure/database/postgres/PostgresComplaintRepo';
export declare class AdminController {
    private readonly masterScheduleUseCase;
    private readonly importStudentsUseCase;
    private readonly exportGradesUseCase;
    private readonly promoteStudentsUseCase;
    private readonly courseRepo;
    private readonly studentRepo;
    private readonly userRepo;
    private readonly complaintRepo;
    constructor(masterScheduleUseCase: MasterScheduleUseCase, importStudentsUseCase: ImportStudentsUseCase, exportGradesUseCase: ExportGradesUseCase, promoteStudentsUseCase: PromoteStudentsUseCase, courseRepo: PostgresCourseRepo, studentRepo: PostgresStudentRepo, userRepo: PostgresUserRepo, complaintRepo: PostgresComplaintRepo);
    getSchedule(grade?: string): Promise<import("../../../domain/entities/Schedule").Schedule[]>;
    saveSchedule(dto: SaveScheduleDto): Promise<import("../../../domain/entities/Schedule").Schedule>;
    getCourses(grade?: string): Promise<import("../../../domain/entities/Course").Course[]>;
    getTeachers(): Promise<{
        id: string;
        username: string;
        fullName: string;
        fullNameAmharic: string;
        phoneNumber: string;
    }[]>;
    createTeacher(dto: {
        username: string;
        fullName: string;
        fullNameAmharic: string;
        phoneNumber: string;
        password: string;
        courseIds?: string[];
    }): Promise<{
        success: boolean;
        teacher: {
            id: string;
            username: string;
            fullName: string;
            fullNameAmharic: string;
            phoneNumber: string;
            role: import("../../../domain/entities/User").UserRole;
        };
        assignedCourseIds: string[];
    }>;
    assignTeacher(courseId: string, teacherId: string | null): Promise<{
        success: boolean;
        courseId: string;
        assignedTeacherId: string;
        course: import("../../../domain/entities/Course").Course;
    }>;
    getStudents(grade?: string): Promise<import("../../../domain/entities/Student").Student[]>;
    createStudent(dto: {
        fullName: string;
        fullNameAmharic?: string;
        gradeLevel: number;
        gender: 'M' | 'F';
        phoneNumber?: string;
        section?: string;
    }): Promise<{
        success: boolean;
        student: import("../../../domain/entities/Student").Student;
    }>;
    previewCsv(file?: Express.Multer.File, csvText?: string): Promise<import("../../../application/use-cases/ImportStudentsUseCase").CSVPreviewResult>;
    commitImport(rows: CSVStudentRow[]): Promise<{
        success: boolean;
        importedCount: number;
        students: import("../../../domain/entities/Student").Student[];
    }>;
    getConsolidatedGrades(grade?: string, year?: string): Promise<import("../../../application/use-cases/ExportGradesUseCase").ConsolidatedGradeRow[]>;
    exportCsv(res: Response, grade?: string, year?: string): Promise<void>;
    exportExcel(res: Response, grade?: string, year?: string): Promise<void>;
    getPromotionCandidates(grade?: string): Promise<import("../../../application/use-cases/PromoteStudentsUseCase").PromotionCandidateSummary[]>;
    executePromotion(grade?: number): Promise<import("../../../application/use-cases/PromoteStudentsUseCase").BulkPromotionResult>;
    getComplaints(): Promise<import("../../../domain/entities/Complaint").Complaint[]>;
    replyComplaint(id: string, reply: string, req: any): Promise<{
        success: boolean;
        complaint: import("../../../domain/entities/Complaint").Complaint;
    }>;
}
