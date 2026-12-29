import { UserRepositoryPort } from '../ports/out/UserRepositoryPort';
import { StudentRepositoryPort } from '../ports/out/StudentRepositoryPort';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../../domain/entities/User';
export interface LoginDto {
    username?: string;
    phoneNumber?: string;
    password: string;
}
export interface AuthResult {
    token: string;
    user: {
        id: string;
        username: string;
        phoneNumber?: string;
        role: UserRole;
        fullName: string;
        fullNameAmharic: string;
        studentId?: string;
        studentCode?: string;
    };
}
export declare class AuthUseCase {
    private readonly userRepo;
    private readonly jwtService;
    private readonly studentRepo?;
    constructor(userRepo: UserRepositoryPort, jwtService: JwtService, studentRepo?: StudentRepositoryPort);
    login(dto: LoginDto): Promise<AuthResult>;
    register(dto: {
        username: string;
        fullName: string;
        fullNameAmharic?: string;
        phoneNumber: string;
        password: string;
        role?: UserRole;
        gradeLevel?: number;
        gender?: 'M' | 'F';
        section?: string | null;
        studentId?: string;
    }): Promise<AuthResult>;
    getProfile(userId: string): Promise<{
        id: string;
        username: string;
        phoneNumber: string;
        role: UserRole;
        fullName: string;
        fullNameAmharic: string;
        studentId: string;
        studentCode: string;
    }>;
    private resolveStudentCode;
    changePassword(userId: string, currentPassword?: string, newPassword?: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
