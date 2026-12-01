import { Controller, Post, Get, Body, Req, UseGuards, UnauthorizedException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { AuthUseCase, LoginDto } from '../../../application/use-cases/AuthUseCase';
import { JwtAuthGuard } from '../../../infrastructure/security/JwtAuthGuard';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authUseCase: AuthUseCase) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    try {
      return await this.authUseCase.login(dto);
    } catch (err: any) {
      throw new UnauthorizedException(err.message || 'Login failed');
    }
  }

  @Post('register')
  async register(@Body() _dto: any) {
    // Public self-registration is closed per security and administrative requirements
    throw new ForbiddenException(
      'ምዝገባ ተዘግቷል። ወደ ስርዓቱ ለመግባት አስቀድሞ በአስተዳዳሪው መመዝገብ ያስፈልጋል። (Registration is closed. Only registered students and staff can log in.)'
    );
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: any) {
    return await this.authUseCase.getProfile(req.user.sub);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Req() req: any,
    @Body() dto: { currentPassword?: string; newPassword?: string }
  ) {
    const userId = req.user?.sub || req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('ተጠቃሚው አልተረጋገጠም (User not authenticated)');
    }
    try {
      return await this.authUseCase.changePassword(userId, dto?.currentPassword, dto?.newPassword);
    } catch (err: any) {
      throw new BadRequestException(err.message || 'የይለፍ ቃል መቀየር አልተቻለም');
    }
  }
}
