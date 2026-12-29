"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Student = void 0;
const DomainException_1 = require("../exceptions/DomainException");
const section_1 = require("../utils/section");
class Student {
    constructor(id, studentCode, fullName, fullNameAmharic, gradeLevel, gender, section = null, status = 'ACTIVE', createdAt = new Date(), phoneNumber) {
        this.id = id;
        this.studentCode = studentCode;
        this.fullName = fullName;
        this.fullNameAmharic = fullNameAmharic;
        this.gradeLevel = gradeLevel;
        this.gender = gender;
        this.status = status;
        this.createdAt = createdAt;
        this.phoneNumber = phoneNumber;
        if (gradeLevel < 4 || gradeLevel > 10) {
            throw new DomainException_1.InvalidGradeLevelException(gradeLevel);
        }
        this.section = (0, section_1.normalizeStudentSection)(gradeLevel, section);
    }
    promote() {
        if (this.gradeLevel >= 10) {
            return new Student(this.id, this.studentCode, this.fullName, this.fullNameAmharic, 10, this.gender, null, 'GRADUATED', this.createdAt, this.phoneNumber);
        }
        const nextGrade = this.gradeLevel + 1;
        return new Student(this.id, this.studentCode, this.fullName, this.fullNameAmharic, nextGrade, this.gender, (0, section_1.normalizeStudentSection)(nextGrade, this.section), 'PROMOTED', this.createdAt, this.phoneNumber);
    }
    retain() {
        return new Student(this.id, this.studentCode, this.fullName, this.fullNameAmharic, this.gradeLevel, this.gender, (0, section_1.normalizeStudentSection)(this.gradeLevel, this.section), 'RETAINED', this.createdAt, this.phoneNumber);
    }
}
exports.Student = Student;
//# sourceMappingURL=Student.js.map