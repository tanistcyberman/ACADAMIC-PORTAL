"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Complaint = void 0;
class Complaint {
    constructor(id, studentId, subject, message, courseId = null, reply = null, status = 'PENDING', repliedBy = null, repliedAt = null, createdAt = new Date(), studentName, studentNameAmharic, studentCode, courseName, courseNameAmharic) {
        this.id = id;
        this.studentId = studentId;
        this.subject = subject;
        this.message = message;
        this.courseId = courseId;
        this.reply = reply;
        this.status = status;
        this.repliedBy = repliedBy;
        this.repliedAt = repliedAt;
        this.createdAt = createdAt;
        this.studentName = studentName;
        this.studentNameAmharic = studentNameAmharic;
        this.studentCode = studentCode;
        this.courseName = courseName;
        this.courseNameAmharic = courseNameAmharic;
    }
    addReply(replyText, adminId) {
        this.reply = replyText;
        this.status = 'RESOLVED';
        this.repliedBy = adminId;
        this.repliedAt = new Date();
    }
}
exports.Complaint = Complaint;
//# sourceMappingURL=Complaint.js.map