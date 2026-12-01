import { AuthUseCase, LoginDto } from '../../../application/use-cases/AuthUseCase';
export declare class AuthController {
    private readonly authUseCase;
    constructor(authUseCase: AuthUseCase);
    login(dto: LoginDto): Promise<import("../../../application/use-cases/AuthUseCase").AuthResult>;
    register(_dto: any): Promise<void>;
    getMe(req: any): Promise<{
        id: string;
        username: string;
        phoneNumber: string;
        role: import("../../../domain/entities/User").UserRole;
        fullName: string;
        fullNameAmharic: string;
        studentId: string;
        studentCode: string;
    }>;
    changePassword(req: any, dto: {
        currentPassword?: string;
        newPassword?: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
}
