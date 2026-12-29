import { InvalidGradeLevelException } from '../exceptions/DomainException';
import { normalizeStudentSection } from '../utils/section';

export type StudentStatus = 'ACTIVE' | 'PROMOTED' | 'RETAINED' | 'GRADUATED';

export class Student {
  public section: string | null;

  constructor(
    public readonly id: string,
    public readonly studentCode: string,
    public fullName: string,
    public fullNameAmharic: string,
    public gradeLevel: number,
    public gender: 'M' | 'F',
    section: string | null = null,
    public status: StudentStatus = 'ACTIVE',
    public readonly createdAt: Date = new Date(),
    public phoneNumber?: string
  ) {
    if (gradeLevel < 4 || gradeLevel > 10) {
      throw new InvalidGradeLevelException(gradeLevel);
    }
    this.section = normalizeStudentSection(gradeLevel, section);
  }

  public promote(): Student {
    if (this.gradeLevel >= 10) {
      return new Student(
        this.id,
        this.studentCode,
        this.fullName,
        this.fullNameAmharic,
        10,
        this.gender,
        null,
        'GRADUATED',
        this.createdAt,
        this.phoneNumber
      );
    }
    const nextGrade = this.gradeLevel + 1;
    return new Student(
      this.id,
      this.studentCode,
      this.fullName,
      this.fullNameAmharic,
      nextGrade,
      this.gender,
      normalizeStudentSection(nextGrade, this.section),
      'PROMOTED',
      this.createdAt,
      this.phoneNumber
    );
  }

  public retain(): Student {
    return new Student(
      this.id,
      this.studentCode,
      this.fullName,
      this.fullNameAmharic,
      this.gradeLevel,
      this.gender,
      normalizeStudentSection(this.gradeLevel, this.section),
      'RETAINED',
      this.createdAt,
      this.phoneNumber
    );
  }
}
