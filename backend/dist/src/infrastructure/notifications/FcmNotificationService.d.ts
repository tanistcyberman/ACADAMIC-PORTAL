import { DatabaseService } from '../database/postgres/DatabaseService';
export interface NotificationPayload {
    title: string;
    body: string;
    data?: Record<string, string>;
}
export interface ExamReminderSummary {
    checkedSchedules: number;
    studentNotificationsSent: number;
    teacherNotificationsSent: number;
    skippedAlreadySent: number;
    fcmConfigured: boolean;
}
export declare class FcmNotificationService {
    private readonly db;
    private readonly logger;
    private messaging;
    private initialized;
    constructor(db: DatabaseService);
    private initializeFirebase;
    isConfigured(): boolean;
    registerToken(userId: string, token: string, platform?: string): Promise<void>;
    unregisterToken(token: string, userId?: string): Promise<void>;
    getUserTokenCount(userId: string): Promise<number>;
    private getStudentTokensByGrade;
    private getUserTokens;
    private hasSentLog;
    private recordSentLog;
    sendToTokens(tokens: string[], payload: NotificationPayload): Promise<number>;
    sendTestToUser(userId: string): Promise<number>;
    notifyMaterialUploaded(params: {
        materialId: string;
        courseId: string;
        courseName: string;
        courseNameAmharic: string;
        gradeLevel: number;
        materialTitle: string;
        materialTitleAmharic: string;
    }): Promise<number>;
    checkAndSendUpcomingExamReminders(): Promise<ExamReminderSummary>;
}
