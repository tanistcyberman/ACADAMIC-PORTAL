"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ExamReminderScheduler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExamReminderScheduler = void 0;
const common_1 = require("@nestjs/common");
const FcmNotificationService_1 = require("../../infrastructure/notifications/FcmNotificationService");
let ExamReminderScheduler = ExamReminderScheduler_1 = class ExamReminderScheduler {
    constructor(fcmService) {
        this.fcmService = fcmService;
        this.logger = new common_1.Logger(ExamReminderScheduler_1.name);
        this.initialTimer = null;
        this.intervalHandle = null;
    }
    onModuleInit() {
        this.initialTimer = setTimeout(() => {
            void this.runCheck();
        }, 15_000);
        const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
        this.intervalHandle = setInterval(() => {
            void this.runCheck();
        }, SIX_HOURS_MS);
    }
    onModuleDestroy() {
        if (this.initialTimer)
            clearTimeout(this.initialTimer);
        if (this.intervalHandle)
            clearInterval(this.intervalHandle);
    }
    async runCheck() {
        try {
            const summary = await this.fcmService.checkAndSendUpcomingExamReminders();
            if (summary.studentNotificationsSent > 0 || summary.teacherNotificationsSent > 0) {
                this.logger.log(`Exam reminder sweep complete: ${summary.studentNotificationsSent} student push(es), ${summary.teacherNotificationsSent} teacher push(es) sent.`);
            }
        }
        catch (err) {
            this.logger.warn(`Scheduled exam reminder check failed: ${err?.message || err}`);
        }
    }
};
exports.ExamReminderScheduler = ExamReminderScheduler;
exports.ExamReminderScheduler = ExamReminderScheduler = ExamReminderScheduler_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [FcmNotificationService_1.FcmNotificationService])
], ExamReminderScheduler);
//# sourceMappingURL=ExamReminderScheduler.js.map