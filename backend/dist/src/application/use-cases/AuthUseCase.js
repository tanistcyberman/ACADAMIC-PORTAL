"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthUseCase = void 0;
const bcrypt = require("bcryptjs");
const User_1 = require("../../domain/entities/User");
const Student_1 = require("../../domain/entities/Student");
const phone_1 = require("../../domain/utils/phone");
const studentCode_1 = require("../../domain/utils/studentCode");
const section_1 = require("../../domain/utils/section");
class AuthUseCase {
    constructor(userRepo, jwtService, studentRepo) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.studentRepo = studentRepo;
    }
    async login(dto) {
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
        if (user.passwordHash) {
            try {
                isMatch = await bcrypt.compare(cleanPassword, user.passwordHash);
                if (!isMatch && dto.password !== cleanPassword) {
                    isMatch = await bcrypt.compare(dto.password, user.passwordHash);
                }
                if (!isMatch) {
                    const normPass = (0, phone_1.normalizeEthiopianPhone)(cleanPassword);
                    if (normPass && normPass !== cleanPassword) {
                        isMatch = await bcrypt.compare(normPass, user.passwordHash);
                    }
                }
            }
            catch {
                isMatch = false;
            }
        }
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }
        const studentCode = await this.resolveStudentCode(user);
        const payload = {
            sub: user.id,
            username: user.username,
            role: user.role,
            fullName: user.fullName,
            fullNameAmharic: user.fullNameAmharic,
            studentId: user.studentId,
            studentCode
        };
        const token = this.jwtService.sign(payload);
        return {
            token,
            user: {
                id: user.id,
                username: user.username,
                phoneNumber: user.phoneNumber,
                role: user.role,
                fullName: user.fullName,
                fullNameAmharic: user.fullNameAmharic,
                studentId: user.studentId,
                studentCode
            }
        };
    }
    async register(dto) {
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
        const role = dto.role === 'TEACHER' ? 'TEACHER' : 'STUDENT';
        const userId = `usr_${role.toLowerCase()}_${Date.now()}`;
        const cleanFullName = dto.fullName.trim();
        const cleanFullNameAmharic = dto.fullNameAmharic?.trim() || cleanFullName;
        let studentId = undefined;
        if (role === 'STUDENT') {
            const gradeLevel = Number(dto.gradeLevel) || 4;
            if (gradeLevel < 4 || gradeLevel > 10) {
                throw new Error('ክፍል ከ 4 እስከ 10 መሆን አለበት (Grade level must be between 4 and 10)');
            }
            const gender = dto.gender === 'F' ? 'F' : 'M';
            if (this.studentRepo) {
                const existingStudents = await this.studentRepo.findAll();
                const existingCodes = new Set(existingStudents.map(s => s.studentCode));
                const studentCode = (0, studentCode_1.generateSequentialStudentCode)(gradeLevel, existingCodes);
                const newStudentId = `stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                const student = new Student_1.Student(newStudentId, studentCode, cleanFullName, cleanFullNameAmharic, gradeLevel, gender, (0, section_1.normalizeStudentSection)(gradeLevel, dto.section), 'ACTIVE', new Date(), cleanPhone);
                await this.studentRepo.save(student);
                studentId = student.id;
            }
            else {
                studentId = dto.studentId || `stu_${Date.now().toString().slice(-6)}`;
            }
        }
        const user = new User_1.User(userId, cleanUsername, '', passwordHash, role, cleanFullName, cleanFullNameAmharic, studentId, new Date(), cleanPhone);
        await this.userRepo.save(user);
        return await this.login({ username: cleanUsername, password: dto.password.trim() });
    }
    async getProfile(userId) {
        const user = await this.userRepo.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        const studentCode = await this.resolveStudentCode(user);
        return {
            id: user.id,
            username: user.username,
            phoneNumber: user.phoneNumber,
            role: user.role,
            fullName: user.fullName,
            fullNameAmharic: user.fullNameAmharic,
            studentId: user.studentId,
            studentCode
        };
    }
    async resolveStudentCode(user) {
        if (!this.studentRepo || user.role !== 'STUDENT')
            return undefined;
        try {
            if (user.studentId) {
                const byId = await this.studentRepo.findById(user.studentId);
                if (byId?.studentCode)
                    return byId.studentCode;
            }
            const phone = user.phoneNumber || user.username;
            if (phone) {
                const byPhone = await this.studentRepo.findByPhone(phone);
                if (byPhone?.studentCode)
                    return byPhone.studentCode;
            }
        }
        catch {
            return undefined;
        }
        return undefined;
    }
    async changePassword(userId, currentPassword, newPassword) {
        if (!currentPassword || !newPassword) {
            throw new Error('የአሁኑ እና አዲሱ የይለፍ ቃል መሞላት አለባቸው (Current and new password are required)');
        }
        const cleanCurrent = currentPassword.trim();
        const cleanNew = newPassword.trim();
        if (cleanNew.length < 6) {
            throw new Error('አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም ቁጥሮች መሆን አለበት (New password must be at least 6 characters)');
        }
        const user = await this.userRepo.findById(userId);
        if (!user) {
            throw new Error('ተጠቃሚው አልተገኘም (User not found)');
        }
        let isMatch = false;
        if (user.passwordHash) {
            isMatch = await bcrypt.compare(cleanCurrent, user.passwordHash);
            if (!isMatch && currentPassword !== cleanCurrent) {
                isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
            }
            if (!isMatch) {
                const normPass = (0, phone_1.normalizeEthiopianPhone)(cleanCurrent);
                if (normPass && normPass !== cleanCurrent) {
                    isMatch = await bcrypt.compare(normPass, user.passwordHash);
                }
            }
        }
        if (!isMatch) {
            throw new Error('የአሁኑ የይለፍ ቃል ትክክል አይደለም (Current password is incorrect)');
        }
        const newHash = await bcrypt.hash(cleanNew, 10);
        const updatedUser = new User_1.User(user.id, user.username, '', newHash, user.role, user.fullName, user.fullNameAmharic, user.studentId, user.createdAt, user.phoneNumber);
        await this.userRepo.save(updatedUser);
        return {
            success: true,
            message: 'የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል (Password changed successfully)'
        };
    }
}
exports.AuthUseCase = AuthUseCase;
//# sourceMappingURL=AuthUseCase.js.map