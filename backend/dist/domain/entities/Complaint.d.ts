export type ComplaintStatus = 'PENDING' | 'RESOLVED';
export declare class Complaint {
    readonly id: string;
    readonly studentId: string;
    readonly subject: string;
    readonly message: string;
    readonly courseId: string | null;
    reply: string | null;
    status: ComplaintStatus;
    repliedBy: string | null;
    repliedAt: Date | null;
    readonly createdAt: Date;
    studentName?: string;
    studentNameAmharic?: string;
    studentCode?: string;
    courseName?: string;
    courseNameAmharic?: string;
    constructor(id: string, studentId: string, subject: string, message: string, courseId?: string | null, reply?: string | null, status?: ComplaintStatus, repliedBy?: string | null, repliedAt?: Date | null, createdAt?: Date, studentName?: string, studentNameAmharic?: string, studentCode?: string, courseName?: string, courseNameAmharic?: string);
    addReply(replyText: string, adminId: string): void;
}
