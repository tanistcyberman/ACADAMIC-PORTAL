export type StudentStatus = 'ACTIVE' | 'PROMOTED' | 'RETAINED' | 'GRADUATED';
export declare class Student {
    readonly id: string;
    readonly studentCode: string;
    fullName: string;
    fullNameAmharic: string;
    gradeLevel: number;
    gender: 'M' | 'F';
    status: StudentStatus;
    readonly createdAt: Date;
    phoneNumber?: string;
    section: string | null;
    constructor(id: string, studentCode: string, fullName: string, fullNameAmharic: string, gradeLevel: number, gender: 'M' | 'F', section?: string | null, status?: StudentStatus, createdAt?: Date, phoneNumber?: string);
    promote(): Student;
    retain(): Student;
}
