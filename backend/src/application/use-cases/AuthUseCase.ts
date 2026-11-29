import { UserRepositoryPort } from '../ports/out/UserRepositoryPort';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '../../domain/entities/User';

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
    email: string;
    phoneNumber?: string;
    role: UserRole;
    fullName: string;
    fullNameAmharic: string;
    studentId?: string;
  };
}

export class AuthUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly jwtService: JwtService
  ) {}

  public async login(dto: LoginDto): Promise<AuthResult> {
    const rawIdentifier = dto?.username || dto?.phoneNumber;
    if (!dto || !rawIdentifier || !dto.password) {
      throw new Error('Username and password are required');
    }

    const cleanUsername = rawIdentifier.trim();
    const cleanPassword = dto.password.trim();

    const user = await this.userRepo.findByUsername(cleanUsername);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    let isMatch = false;

    // Validate using bcrypt-hashed password only.
    if (user.passwordHash) {
      try {
        isMatch = await bcrypt.compare(cleanPassword, user.passwordHash);
        if (!isMatch && dto.password !== cleanPassword) {
          isMatch = await bcrypt.compare(dto.password, user.passwordHash);
        }
      } catch {
        isMatch = false;
      }
    }

    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      fullName: user.fullName,
      fullNameAmharic: user.fullNameAmharic,
      studentId: user.studentId
    };

    const token = this.jwtService.sign(payload);

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        fullName: user.fullName,
        fullNameAmharic: user.fullNameAmharic,
        studentId: user.studentId
      }
    };
  }

  public async register(dto: {
    username: string;
    fullName: string;
    fullNameAmharic?: string;
    phoneNumber: string;
    password: string;
    role?: UserRole;
    studentId?: string;
  }): Promise<AuthResult> {
    if (!dto || !dto.username || !dto.fullName || !dto.phoneNumber || !dto.password) {
      throw new Error('ሁሉም መረጃዎች (የተጠቃሚ ስም፣ ሙሉ ስም፣ ስልክ ቁጥር እና የይለፍ ቃል) መሞላት አለባቸው');
    }

    const cleanUsername = dto.username.trim();
    const cleanPhone = dto.phoneNumber.trim();
    const existing = await this.userRepo.findByUsername(cleanUsername);
    if (existing) {
      throw new Error('በዚህ የተጠቃሚ ስም የተመዘገበ መለያ ቀድሞ አለ');
    }
    const existingPhone = await this.userRepo.findByUsername(cleanPhone);
    if (existingPhone) {
      throw new Error('በዚህ ስልክ ቁጥር የተመዘገበ መለያ ቀድሞ አለ');
    }

    const passwordHash = await bcrypt.hash(dto.password.trim(), 10);
    const role: UserRole = dto.role === 'TEACHER' ? 'TEACHER' : 'STUDENT';
    const userId = `usr_${role.toLowerCase()}_${Date.now()}`;
    const studentId = role === 'STUDENT' ? (dto.studentId || `stu_${Date.now().toString().slice(-6)}`) : undefined;
    const email = `${cleanUsername}@portal.local`;

    const user = new User(
      userId,
      cleanUsername,
      email,
      passwordHash,
      role,
      dto.fullName.trim(),
      dto.fullNameAmharic?.trim() || dto.fullName.trim(),
      studentId,
      new Date(),
      cleanPhone
    );

    await this.userRepo.save(user);

    return await this.login({ username: cleanUsername, password: dto.password.trim() });
  }

  public async getProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      fullName: user.fullName,
      fullNameAmharic: user.fullNameAmharic,
      studentId: user.studentId
    };
  }
}
