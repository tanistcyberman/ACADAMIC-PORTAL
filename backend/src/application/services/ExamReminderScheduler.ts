import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { FcmNotificationService } from '../../infrastructure/notifications/FcmNotificationService';

@Injectable()
export class ExamReminderScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ExamReminderScheduler.name);
  private initialTimer: NodeJS.Timeout | null = null;
  private intervalHandle: NodeJS.Timeout | null = null;

  constructor(private readonly fcmService: FcmNotificationService) {}

  onModuleInit() {
    // Run an initial check 15 seconds after startup so Render cold-starts also check reminders
    this.initialTimer = setTimeout(() => {
      void this.runCheck();
    }, 15_000);

    // Repeat every 6 hours while running
    const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
    this.intervalHandle = setInterval(() => {
      void this.runCheck();
    }, SIX_HOURS_MS);
  }

  onModuleDestroy() {
    if (this.initialTimer) clearTimeout(this.initialTimer);
    if (this.intervalHandle) clearInterval(this.intervalHandle);
  }

  private async runCheck() {
    try {
      const summary = await this.fcmService.checkAndSendUpcomingExamReminders();
      if (summary.studentNotificationsSent > 0 || summary.teacherNotificationsSent > 0) {
        this.logger.log(
          `Exam reminder sweep complete: ${summary.studentNotificationsSent} student push(es), ${summary.teacherNotificationsSent} teacher push(es) sent.`
        );
      }
    } catch (err: any) {
      this.logger.warn(`Scheduled exam reminder check failed: ${err?.message || err}`);
    }
  }
}
