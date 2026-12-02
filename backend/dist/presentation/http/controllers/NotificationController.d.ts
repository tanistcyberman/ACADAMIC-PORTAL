import { FcmNotificationService } from '../../../infrastructure/notifications/FcmNotificationService';
export declare class NotificationController {
    private readonly fcmService;
    constructor(fcmService: FcmNotificationService);
    getStatus(req: any): Promise<{
        fcmConfigured: boolean;
        registeredDevicesCount: number;
    }>;
    registerToken(req: any, body: {
        token?: string;
        platform?: string;
    }): Promise<{
        success: boolean;
    }>;
    unregisterToken(req: any, body: {
        token?: string;
    }): Promise<{
        success: boolean;
    }>;
    sendSelfTest(req: any): Promise<{
        success: boolean;
        fcmConfigured: boolean;
        sentCount: number;
    }>;
    triggerExamReminderSweep(): Promise<{
        checkedSchedules: number;
        studentNotificationsSent: number;
        teacherNotificationsSent: number;
        skippedAlreadySent: number;
        fcmConfigured: boolean;
        success: boolean;
    }>;
}
