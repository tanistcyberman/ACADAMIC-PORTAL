import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { FcmNotificationService } from '../../infrastructure/notifications/FcmNotificationService';
export declare class ExamReminderScheduler implements OnModuleInit, OnModuleDestroy {
    private readonly fcmService;
    private readonly logger;
    private initialTimer;
    private intervalHandle;
    constructor(fcmService: FcmNotificationService);
    onModuleInit(): void;
    onModuleDestroy(): void;
    private runCheck;
}
