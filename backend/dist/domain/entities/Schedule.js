"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Schedule = void 0;
class Schedule {
    constructor(id, courseId, gradeLevel, academicYear, semester, startDate, midExamDate, finalExamDate, courseName, courseNameAmharic, createdAt = new Date(), duration, startDateEthiopic, midExamDateEthiopic, finalExamDateEthiopic) {
        this.id = id;
        this.courseId = courseId;
        this.gradeLevel = gradeLevel;
        this.academicYear = academicYear;
        this.semester = semester;
        this.startDate = startDate;
        this.midExamDate = midExamDate;
        this.finalExamDate = finalExamDate;
        this.courseName = courseName;
        this.courseNameAmharic = courseNameAmharic;
        this.createdAt = createdAt;
        this.duration = duration;
        this.startDateEthiopic = startDateEthiopic;
        this.midExamDateEthiopic = midExamDateEthiopic;
        this.finalExamDateEthiopic = finalExamDateEthiopic;
    }
}
exports.Schedule = Schedule;
//# sourceMappingURL=Schedule.js.map