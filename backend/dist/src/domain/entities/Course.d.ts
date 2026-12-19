export declare class Course {
    readonly id: string;
    readonly code: string;
    name: string;
    nameAmharic: string;
    gradeLevel: number;
    description: string;
    descriptionAmharic: string;
    assignedTeacherId: string | null;
    readonly createdAt: Date;
    duration: string;
    startDateEthiopic: string;
    midExamDateEthiopic: string;
    finalExamDateEthiopic: string;
    constructor(id: string, code: string, name: string, nameAmharic: string, gradeLevel: number, description?: string, descriptionAmharic?: string, assignedTeacherId?: string | null, createdAt?: Date, duration?: string, startDateEthiopic?: string, midExamDateEthiopic?: string, finalExamDateEthiopic?: string);
    isOwnedBy(teacherId: string): boolean;
}
