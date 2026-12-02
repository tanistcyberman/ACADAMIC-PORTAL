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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const common_1 = require("@nestjs/common");
const JwtAuthGuard_1 = require("../../../infrastructure/security/JwtAuthGuard");
const RolesGuard_1 = require("../../../infrastructure/security/RolesGuard");
const RolesDecorator_1 = require("../../../infrastructure/security/RolesDecorator");
const FcmNotificationService_1 = require("../../../infrastructure/notifications/FcmNotificationService");
let NotificationController = class NotificationController {
    constructor(fcmService) {
        this.fcmService = fcmService;
    }
    async getStatus(req) {
        const userId = req.user?.sub || req.user?.id;
        const registeredDevicesCount = userId ? await this.fcmService.getUserTokenCount(userId) : 0;
        return {
            fcmConfigured: this.fcmService.isConfigured(),
            registeredDevicesCount,
        };
    }
    async registerToken(req, body) {
        const userId = req.user?.sub || req.user?.id;
        const token = body?.token?.trim();
        if (!userId || !token) {
            throw new common_1.BadRequestException('Valid FCM device token is required');
        }
        await this.fcmService.registerToken(userId, token, body?.platform || 'web');
        return { success: true };
    }
    async unregisterToken(req, body) {
        const userId = req.user?.sub || req.user?.id;
        const token = body?.token?.trim();
        if (token) {
            await this.fcmService.unregisterToken(token, userId);
        }
        return { success: true };
    }
    async sendSelfTest(req) {
        const userId = req.user?.sub || req.user?.id;
        if (!userId) {
            throw new common_1.BadRequestException('User not authenticated');
        }
        const sentCount = await this.fcmService.sendTestToUser(userId);
        return {
            success: true,
            fcmConfigured: this.fcmService.isConfigured(),
            sentCount,
        };
    }
    async triggerExamReminderSweep() {
        const summary = await this.fcmService.checkAndSendUpcomingExamReminders();
        return {
            success: true,
            ...summary,
        };
    }
};
exports.NotificationController = NotificationController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)('token'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "registerToken", null);
__decorate([
    (0, common_1.Delete)('token'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "unregisterToken", null);
__decorate([
    (0, common_1.Post)('test'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "sendSelfTest", null);
__decorate([
    (0, common_1.Post)('check-exam-reminders'),
    (0, RolesDecorator_1.Roles)('ADMIN'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "triggerExamReminderSweep", null);
exports.NotificationController = NotificationController = __decorate([
    (0, common_1.Controller)('api/notifications'),
    (0, common_1.UseGuards)(JwtAuthGuard_1.JwtAuthGuard, RolesGuard_1.RolesGuard),
    __metadata("design:paramtypes", [FcmNotificationService_1.FcmNotificationService])
], NotificationController);
//# sourceMappingURL=NotificationController.js.map