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
var FcmNotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FcmNotificationService = void 0;
const common_1 = require("@nestjs/common");
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
const DatabaseService_1 = require("../database/postgres/DatabaseService");
let FcmNotificationService = FcmNotificationService_1 = class FcmNotificationService {
    constructor(db) {
        this.db = db;
        this.logger = new common_1.Logger(FcmNotificationService_1.name);
        this.messaging = null;
        this.initialized = false;
        this.initializeFirebase();
    }
    initializeFirebase() {
        if (this.initialized)
            return;
        this.initialized = true;
        try {
            const existingApps = (0, app_1.getApps)();
            if (existingApps.length > 0) {
                this.messaging = (0, messaging_1.getMessaging)(existingApps[0]);
                return;
            }
            const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
            const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
            const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
            const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();
            let credential = null;
            if (rawJson) {
                const parsed = JSON.parse(rawJson);
                if (parsed.private_key && typeof parsed.private_key === 'string') {
                    parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
                }
                credential = (0, app_1.cert)(parsed);
            }
            else if (projectId && clientEmail && privateKey) {
                credential = (0, app_1.cert)({
                    projectId,
                    clientEmail,
                    privateKey,
                });
            }
            if (!credential) {
                this.logger.warn('FCM disabled: set FIREBASE_SERVICE_ACCOUNT_JSON (or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) to send push notifications.');
                return;
            }
            const app = (0, app_1.initializeApp)({ credential });
            this.messaging = (0, messaging_1.getMessaging)(app);
            this.logger.log('Firebase Cloud Messaging (FCM) initialized successfully.');
        }
        catch (err) {
            this.logger.error(`Failed to initialize Firebase Admin SDK: ${err?.message || err}`);
            this.messaging = null;
        }
    }
    isConfigured() {
        return this.messaging !== null;
    }
    async registerToken(userId, token, platform = 'web') {
        const cleanToken = token?.trim();
        if (!userId || !cleanToken)
            return;
        const id = `fcm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        await this.db.query(`INSERT INTO fcm_tokens (id, user_id, token, platform, updated_at, created_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT (token) DO UPDATE SET
         user_id = EXCLUDED.user_id,
         platform = EXCLUDED.platform,
         updated_at = CURRENT_TIMESTAMP`, [id, userId, cleanToken, platform || 'web']);
    }
    async unregisterToken(token, userId) {
        const cleanToken = token?.trim();
        if (!cleanToken)
            return;
        if (userId) {
            await this.db.query('DELETE FROM fcm_tokens WHERE token = $1 AND user_id = $2', [cleanToken, userId]);
        }
        else {
            await this.db.query('DELETE FROM fcm_tokens WHERE token = $1', [cleanToken]);
        }
    }
    async getUserTokenCount(userId) {
        const res = await this.db.query('SELECT COUNT(*) AS cnt FROM fcm_tokens WHERE user_id = $1', [userId]);
        return parseInt(res.rows[0]?.cnt || '0', 10);
    }
    async getStudentTokensByGrade(gradeLevel) {
        const res = await this.db.query(`SELECT DISTINCT ft.token
       FROM fcm_tokens ft
       JOIN users u ON ft.user_id = u.id
       LEFT JOIN students s ON (
         u.student_id = s.id
         OR (u.phone_number IS NOT NULL AND u.phone_number <> '' AND u.phone_number = s.phone_number)
       )
       WHERE u.role = 'STUDENT' AND s.grade_level = $1`, [gradeLevel]);
        return res.rows.map((r) => r.token).filter(Boolean);
    }
    async getUserTokens(userId) {
        if (!userId)
            return [];
        const res = await this.db.query('SELECT DISTINCT token FROM fcm_tokens WHERE user_id = $1', [userId]);
        return res.rows.map((r) => r.token).filter(Boolean);
    }
    async hasSentLog(logId) {
        const res = await this.db.query('SELECT 1 FROM notification_logs WHERE id = $1 LIMIT 1', [logId]);
        return res.rows.length > 0;
    }
    async recordSentLog(logId, type, referenceId) {
        await this.db.query(`INSERT INTO notification_logs (id, notification_type, reference_id, sent_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT (id) DO NOTHING`, [logId, type, referenceId]);
    }
    async sendToTokens(tokens, payload) {
        if (!tokens || tokens.length === 0)
            return 0;
        if (!this.messaging) {
            this.logger.debug(`Skipped FCM send (${tokens.length} target tokens) because FCM is not configured.`);
            return 0;
        }
        const uniqueTokens = Array.from(new Set(tokens.filter(Boolean)));
        const stringData = {};
        if (payload.data) {
            for (const [k, v] of Object.entries(payload.data)) {
                stringData[k] = String(v ?? '');
            }
        }
        let successCount = 0;
        const staleTokens = [];
        for (let i = 0; i < uniqueTokens.length; i += 500) {
            const batch = uniqueTokens.slice(i, i + 500);
            try {
                const resp = await this.messaging.sendEachForMulticast({
                    tokens: batch,
                    notification: {
                        title: payload.title,
                        body: payload.body,
                    },
                    data: stringData,
                    webpush: {
                        notification: {
                            title: payload.title,
                            body: payload.body,
                            icon: '/favicon.svg',
                            badge: '/favicon.svg',
                        },
                        fcmOptions: {
                            link: stringData.url || '/',
                        },
                    },
                });
                successCount += resp.successCount;
                resp.responses.forEach((r, idx) => {
                    if (!r.success) {
                        const code = r.error?.code || '';
                        if (code === 'messaging/registration-token-not-registered' ||
                            code === 'messaging/invalid-registration-token') {
                            staleTokens.push(batch[idx]);
                        }
                        else {
                            this.logger.warn(`FCM token send failed (${code}): ${r.error?.message}`);
                        }
                    }
                });
            }
            catch (err) {
                this.logger.error(`FCM multicast error: ${err?.message || err}`);
            }
        }
        if (staleTokens.length > 0) {
            await this.db.query('DELETE FROM fcm_tokens WHERE token = ANY($1::text[])', [staleTokens]);
            this.logger.log(`Pruned ${staleTokens.length} expired/unregistered FCM token(s).`);
        }
        return successCount;
    }
    async sendTestToUser(userId) {
        const tokens = await this.getUserTokens(userId);
        return await this.sendToTokens(tokens, {
            title: '🔔 የማሳወቂያ ሙከራ (FCM Notification Test)',
            body: 'የምዕራፈ ሕይወት ሰንበት ት/ት ቤት የፈተና እና የትምህርት ጽሑፍ ማሳወቂያ በትክክል እየሰራ ነው።',
            data: {
                type: 'TEST_NOTIFICATION',
                url: '/',
            },
        });
    }
    async notifyMaterialUploaded(params) {
        try {
            const tokens = await this.getStudentTokensByGrade(params.gradeLevel);
            if (tokens.length === 0)
                return 0;
            const courseLabel = params.courseNameAmharic || params.courseName;
            const matLabel = params.materialTitleAmharic || params.materialTitle;
            const sent = await this.sendToTokens(tokens, {
                title: `📚 አዲስ የትምህርት ጽሑፍ - ${courseLabel}`,
                body: `ለ${params.gradeLevel}ኛ ክፍል "${matLabel}" ተጭኗል። ገብተው ያንብቡ።`,
                data: {
                    type: 'COURSE_MATERIAL_UPLOADED',
                    materialId: params.materialId,
                    courseId: params.courseId,
                    gradeLevel: String(params.gradeLevel),
                    url: '/student/materials',
                },
            });
            await this.recordSentLog(`material:${params.materialId}`, 'COURSE_MATERIAL_UPLOADED', params.materialId);
            return sent;
        }
        catch (err) {
            this.logger.warn(`notifyMaterialUploaded error: ${err?.message || err}`);
            return 0;
        }
    }
    async checkAndSendUpcomingExamReminders() {
        const summary = {
            checkedSchedules: 0,
            studentNotificationsSent: 0,
            teacherNotificationsSent: 0,
            skippedAlreadySent: 0,
            fcmConfigured: this.isConfigured(),
        };
        if (!this.db.getIsConnected()) {
            return summary;
        }
        const res = await this.db.query(`
      SELECT
        s.id AS schedule_id,
        s.course_id,
        s.grade_level,
        s.mid_exam_date,
        s.final_exam_date,
        s.mid_exam_date_ethiopic,
        s.final_exam_date_ethiopic,
        c.name AS course_name,
        c.name_amharic AS course_name_amharic,
        c.teacher_id
      FROM schedules s
      JOIN courses c ON s.course_id = c.id
    `);
        summary.checkedSchedules = res.rows.length;
        const nowUtc = new Date();
        const eatOffsetMs = 3 * 60 * 60 * 1000;
        const eatNow = new Date(nowUtc.getTime() + eatOffsetMs);
        const todayUtcDay = Date.UTC(eatNow.getUTCFullYear(), eatNow.getUTCMonth(), eatNow.getUTCDate());
        const MS_PER_DAY = 24 * 60 * 60 * 1000;
        for (const row of res.rows) {
            const courseLabel = row.course_name_amharic || row.course_name || 'ትምህርት';
            const exams = [
                {
                    type: 'MID',
                    rawDate: row.mid_exam_date,
                    ethDate: row.mid_exam_date_ethiopic || '',
                    labelAm: 'የመካከለኛ ፈተና (Mid Exam)',
                },
                {
                    type: 'FINAL',
                    rawDate: row.final_exam_date,
                    ethDate: row.final_exam_date_ethiopic || '',
                    labelAm: 'የማጠቃለያ ፈተና (Final Exam)',
                },
            ];
            for (const exam of exams) {
                if (!exam.rawDate)
                    continue;
                const examDate = new Date(exam.rawDate);
                if (isNaN(examDate.getTime()))
                    continue;
                const examUtcDay = Date.UTC(examDate.getUTCFullYear(), examDate.getUTCMonth(), examDate.getUTCDate());
                const daysUntil = Math.round((examUtcDay - todayUtcDay) / MS_PER_DAY);
                if (daysUntil < 1 || daysUntil > 7)
                    continue;
                const examDateKey = examDate.toISOString().slice(0, 10);
                const dateDisplay = exam.ethDate ? `${exam.ethDate} (${examDateKey})` : examDateKey;
                const timingHintAm = daysUntil === 7 ? 'በሚቀጥለው ሳምንት' : `በ${daysUntil} ቀናት ውስጥ`;
                const studentLogId = `exam_student:${row.schedule_id}:${exam.type}:${examDateKey}`;
                if (await this.hasSentLog(studentLogId)) {
                    summary.skippedAlreadySent += 1;
                }
                else {
                    const studentTokens = await this.getStudentTokensByGrade(parseInt(row.grade_level, 10));
                    if (studentTokens.length > 0 && this.isConfigured()) {
                        const sent = await this.sendToTokens(studentTokens, {
                            title: `📖 የፈተና ማስታወሻ - ${exam.labelAm}`,
                            body: `ለ${row.grade_level}ኛ ክፍል ${courseLabel} ${exam.labelAm} ${timingHintAm} (${dateDisplay}) ይሰጣል። ከወዲሁ ተዘጋጅተው ያንብቡ!`,
                            data: {
                                type: 'EXAM_STUDENT_REMINDER',
                                examType: exam.type,
                                courseId: String(row.course_id),
                                gradeLevel: String(row.grade_level),
                                examDate: examDateKey,
                                url: '/student/dashboard',
                            },
                        });
                        if (sent > 0) {
                            summary.studentNotificationsSent += sent;
                            await this.recordSentLog(studentLogId, 'EXAM_STUDENT_REMINDER', row.schedule_id);
                        }
                    }
                }
                if (row.teacher_id) {
                    const teacherLogId = `exam_teacher:${row.schedule_id}:${exam.type}:${examDateKey}`;
                    if (await this.hasSentLog(teacherLogId)) {
                        summary.skippedAlreadySent += 1;
                    }
                    else {
                        const teacherTokens = await this.getUserTokens(row.teacher_id);
                        if (teacherTokens.length > 0 && this.isConfigured()) {
                            const sent = await this.sendToTokens(teacherTokens, {
                                title: `📝 የፈተና ጥያቄ ማዘጋጃ ማስታወሻ - ${courseLabel}`,
                                body: `የ${row.grade_level}ኛ ክፍል ${courseLabel} ${exam.labelAm} ${timingHintAm} (${dateDisplay}) ስለሆነ እባክዎ የፈተና ጥያቄዎችን ያዘጋጁ።`,
                                data: {
                                    type: 'EXAM_TEACHER_REMINDER',
                                    examType: exam.type,
                                    courseId: String(row.course_id),
                                    gradeLevel: String(row.grade_level),
                                    examDate: examDateKey,
                                    url: '/teacher/gradebook',
                                },
                            });
                            if (sent > 0) {
                                summary.teacherNotificationsSent += sent;
                                await this.recordSentLog(teacherLogId, 'EXAM_TEACHER_REMINDER', row.schedule_id);
                            }
                        }
                    }
                }
            }
        }
        return summary;
    }
};
exports.FcmNotificationService = FcmNotificationService;
exports.FcmNotificationService = FcmNotificationService = FcmNotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DatabaseService_1.DatabaseService])
], FcmNotificationService);
//# sourceMappingURL=FcmNotificationService.js.map