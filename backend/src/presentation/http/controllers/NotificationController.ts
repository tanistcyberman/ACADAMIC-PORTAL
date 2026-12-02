import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../infrastructure/security/JwtAuthGuard';
import { RolesGuard } from '../../../infrastructure/security/RolesGuard';
import { Roles } from '../../../infrastructure/security/RolesDecorator';
import { FcmNotificationService } from '../../../infrastructure/notifications/FcmNotificationService';

@Controller('api/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationController {
  constructor(private readonly fcmService: FcmNotificationService) {}

  @Get('status')
  async getStatus(@Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    const registeredDevicesCount = userId ? await this.fcmService.getUserTokenCount(userId) : 0;
    return {
      fcmConfigured: this.fcmService.isConfigured(),
      registeredDevicesCount,
    };
  }

  @Post('token')
  async registerToken(
    @Req() req: any,
    @Body() body: { token?: string; platform?: string }
  ) {
    const userId = req.user?.sub || req.user?.id;
    const token = body?.token?.trim();
    if (!userId || !token) {
      throw new BadRequestException('Valid FCM device token is required');
    }

    await this.fcmService.registerToken(userId, token, body?.platform || 'web');
    return { success: true };
  }

  @Delete('token')
  async unregisterToken(@Req() req: any, @Body() body: { token?: string }) {
    const userId = req.user?.sub || req.user?.id;
    const token = body?.token?.trim();
    if (token) {
      await this.fcmService.unregisterToken(token, userId);
    }
    return { success: true };
  }

  @Post('test')
  async sendSelfTest(@Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    if (!userId) {
      throw new BadRequestException('User not authenticated');
    }
    const sentCount = await this.fcmService.sendTestToUser(userId);
    return {
      success: true,
      fcmConfigured: this.fcmService.isConfigured(),
      sentCount,
    };
  }

  @Post('check-exam-reminders')
  @Roles('ADMIN')
  async triggerExamReminderSweep() {
    const summary = await this.fcmService.checkAndSendUpcomingExamReminders();
    return {
      success: true,
      ...summary,
    };
  }
}
