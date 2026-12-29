import { StudentRepositoryPort } from '../ports/out/StudentRepositoryPort';
import { UserRepositoryPort } from '../ports/out/UserRepositoryPort';
import { Student } from '../../domain/entities/Student';
export interface CSVStudentRow {
    fullName: string;
    fullNameAmharic: string;
    gradeLevel: number;
    gender: 'M' | 'F';
    section?: string | null;
    phoneNumber?: string;
}
export interface RowValidationResult {
    rowNumber: number;
    data: CSVStudentRow;
    isValid: boolean;
    errors: string[];
}
export interface CSVPreviewResult {
    totalRows: number;
    validRowsCount: number;
    invalidRowsCount: number;
    rows: RowValidationResult[];
}
export declare class DuplicatePhoneError extends Error {
    constructor(message: string);
}
export interface RegisterSingleStudentDto {
    fullName: string;
    fullNameAmharic: string;
    gradeLevel: number;
    gender: 'M' | 'F';
    phoneNumber: string;
    section?: string | null;
}
export declare class ImportStudentsUseCase {
    private readonly studentRepo;
    private readonly userRepo?;
    constructor(studentRepo: StudentRepositoryPort, userRepo?: UserRepositoryPort);
    validateCsvRow(row: any, rowNumber: number): RowValidationResult;
    previewCsv(csvContent: string): Promise<CSVPreviewResult>;
    commitImport(validRows: CSVStudentRow[]): Promise<Student[]>;
    registerSingleStudent(dto: RegisterSingleStudentDto): Promise<Student>;
    private createStudentUserAccount;
    private parseCsvLine;
    private generateStudentCode;
}
