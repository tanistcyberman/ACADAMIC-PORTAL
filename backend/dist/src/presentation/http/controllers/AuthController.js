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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const AuthUseCase_1 = require("../../../application/use-cases/AuthUseCase");
const JwtAuthGuard_1 = require("../../../infrastructure/security/JwtAuthGuard");
let AuthController = class AuthController {
    constructor(authUseCase) {
        this.authUseCase = authUseCase;
    }
    async login(dto) {
        try {
            return await this.authUseCase.login(dto);
        }
        catch (err) {
            throw new common_1.UnauthorizedException(err.message || 'Login failed');
        }
    }
    async register(_dto) {
        throw new common_1.ForbiddenException('ምዝገባ ተዘግቷል። ወደ ስርዓቱ ለመግባት አስቀድሞ በአስተዳዳሪው መመዝገብ ያስፈልጋል። (Registration is closed. Only registered students and staff can log in.)');
    }
    async getMe(req) {
        return await this.authUseCase.getProfile(req.user.sub);
    }
    async changePassword(req, dto) {
        const userId = req.user?.sub || req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException('ተጠቃሚው አልተረጋገጠም (User not authenticated)');
        }
        try {
            return await this.authUseCase.changePassword(userId, dto?.currentPassword, dto?.newPassword);
        }
        catch (err) {
            throw new common_1.BadRequestException(err.message || 'የይለፍ ቃል መቀየር አልተቻለም');
        }
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(JwtAuthGuard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getMe", null);
__decorate([
    (0, common_1.Post)('change-password'),
    (0, common_1.UseGuards)(JwtAuthGuard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('api/auth'),
    __metadata("design:paramtypes", [AuthUseCase_1.AuthUseCase])
], AuthController);
//# sourceMappingURL=AuthController.js.map