"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSeed = runSeed;
const bcrypt = require("bcryptjs");
const phone_1 = require("../../../domain/utils/phone");
async function runSeed(db) {
    if (!db.getIsConnected()) {
        throw new Error('Database not connected; skipping initialization seed.');
    }
    console.log('Verifying essential bootstrap data for Continuous Education Monitoring Dept Academic Portal...');
    const adminCountRes = await db.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'ADMIN'");
    const adminCount = parseInt(adminCountRes.rows[0]?.cnt || '0', 10);
    if (adminCount === 0) {
        const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin@1234';
        const passwordHash = await bcrypt.hash(adminPassword, 10);
        await db.query(`
      INSERT INTO users (id, username, phone_number, password_hash, role, full_name, full_name_amharic, student_id)
      VALUES ($1, $2, $3, $4, 'ADMIN', $5, $6, NULL)
      ON CONFLICT (id) DO NOTHING;
    `, [
            'usr_admin_1',
            process.env.SEED_ADMIN_USERNAME || 'admin',
            process.env.SEED_ADMIN_PHONE || '0940095843',
            passwordHash,
            process.env.SEED_ADMIN_FULL_NAME || 'System Administrator',
            process.env.SEED_ADMIN_FULL_NAME_AM || 'ሲስተም አስተዳዳሪ'
        ]);
        console.log('Initial admin user created.');
    }
    const officialCurriculum = [
        {
            id: 'crs_g4_qm',
            code: 'G4-QM',
            gradeLevel: 4,
            nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
            nameEnglish: 'Holy Scriptures / Christian Ethics (Grade 4)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 12',
            finalExamDateEthiopic: 'ታኅሣሥ 17',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-21'),
            finalExamDate: new Date('2026-12-26'),
            teacherId: null
        },
        {
            id: 'crs_g4_th',
            code: 'G4-TH',
            gradeLevel: 4,
            nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
            nameEnglish: 'Ge\'ez Language / Theology (Grade 4)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 24',
            midExamDateEthiopic: 'ጥር 29',
            finalExamDateEthiopic: 'መጋቢት 11',
            startDate: new Date('2027-01-02'),
            midExamDate: new Date('2027-02-07'),
            finalExamDate: new Date('2027-03-20'),
            teacherId: null
        },
        {
            id: 'crs_g4_bt',
            code: 'G4-BT',
            gradeLevel: 4,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 4)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 18',
            midExamDateEthiopic: 'ሚያዝያ 23',
            finalExamDateEthiopic: 'ሰኔ 5',
            startDate: new Date('2027-03-27'),
            midExamDate: new Date('2027-05-01'),
            finalExamDate: new Date('2027-06-12'),
            teacherId: null
        },
        {
            id: 'crs_g4_sb',
            code: 'G4-SB',
            gradeLevel: 4,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 4)',
            duration: '3 ወር',
            startDateEthiopic: 'ሰኔ 12',
            midExamDateEthiopic: 'ሐምሌ 10',
            finalExamDateEthiopic: 'ነሐሴ 22',
            startDate: new Date('2027-06-19'),
            midExamDate: new Date('2027-07-17'),
            finalExamDate: new Date('2027-08-28'),
            teacherId: null
        },
        {
            id: 'crs_g5_qm',
            code: 'G5-QM',
            gradeLevel: 5,
            nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
            nameEnglish: 'Holy Scriptures / Christian Ethics (Grade 5)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 12',
            finalExamDateEthiopic: 'ታኅሣሥ 17',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-21'),
            finalExamDate: new Date('2026-12-26'),
            teacherId: null
        },
        {
            id: 'crs_g5_th',
            code: 'G5-TH',
            gradeLevel: 5,
            nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
            nameEnglish: 'Ge\'ez Language / Theology (Grade 5)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 24',
            midExamDateEthiopic: 'ጥር 29',
            finalExamDateEthiopic: 'መጋቢት 11',
            startDate: new Date('2027-01-02'),
            midExamDate: new Date('2027-02-07'),
            finalExamDate: new Date('2027-03-20'),
            teacherId: null
        },
        {
            id: 'crs_g5_bt',
            code: 'G5-BT',
            gradeLevel: 5,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 5)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 18',
            midExamDateEthiopic: 'ሚያዝያ 23',
            finalExamDateEthiopic: 'ሰኔ 5',
            startDate: new Date('2027-03-27'),
            midExamDate: new Date('2027-05-01'),
            finalExamDate: new Date('2027-06-12'),
            teacherId: null
        },
        {
            id: 'crs_g5_sb',
            code: 'G5-SB',
            gradeLevel: 5,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 5)',
            duration: '3 ወር',
            startDateEthiopic: 'ሰኔ 12',
            midExamDateEthiopic: 'ሐምሌ 10',
            finalExamDateEthiopic: 'ነሐሴ 22',
            startDate: new Date('2027-06-19'),
            midExamDate: new Date('2027-07-17'),
            finalExamDate: new Date('2027-08-28'),
            teacherId: null
        },
        {
            id: 'crs_g6_th',
            code: 'G6-TH',
            gradeLevel: 6,
            nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
            nameEnglish: 'Ge\'ez Language / Theology (Grade 6)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 12',
            finalExamDateEthiopic: 'ታኅሣሥ 17',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-21'),
            finalExamDate: new Date('2026-12-26'),
            teacherId: null
        },
        {
            id: 'crs_g6_qm',
            code: 'G6-QM',
            gradeLevel: 6,
            nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
            nameEnglish: 'Holy Scriptures / Christian Ethics (Grade 6)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 24',
            midExamDateEthiopic: 'ጥር 29',
            finalExamDateEthiopic: 'መጋቢት 11',
            startDate: new Date('2027-01-02'),
            midExamDate: new Date('2027-02-07'),
            finalExamDate: new Date('2027-03-20'),
            teacherId: null
        },
        {
            id: 'crs_g6_bt',
            code: 'G6-BT',
            gradeLevel: 6,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 6)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 18',
            midExamDateEthiopic: 'ሚያዝያ 23',
            finalExamDateEthiopic: 'ሰኔ 5',
            startDate: new Date('2027-03-27'),
            midExamDate: new Date('2027-05-01'),
            finalExamDate: new Date('2027-06-12'),
            teacherId: null
        },
        {
            id: 'crs_g6_sb',
            code: 'G6-SB',
            gradeLevel: 6,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 6)',
            duration: '3 ወር',
            startDateEthiopic: 'ሰኔ 12',
            midExamDateEthiopic: 'ሐምሌ 10',
            finalExamDateEthiopic: 'ነሐሴ 22',
            startDate: new Date('2027-06-19'),
            midExamDate: new Date('2027-07-17'),
            finalExamDate: new Date('2027-08-28'),
            teacherId: null
        },
        {
            id: 'crs_g7_sb',
            code: 'G7-SB',
            gradeLevel: 7,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 7)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 13',
            finalExamDateEthiopic: 'ታኅሣሥ 18',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-22'),
            finalExamDate: new Date('2026-12-27'),
            teacherId: null
        },
        {
            id: 'crs_g7_mh',
            code: 'G7-MH',
            gradeLevel: 7,
            nameAmharic: 'መሠረተ ሃይማኖት',
            nameEnglish: 'Foundations of Faith (Grade 7)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 25',
            midExamDateEthiopic: 'ጥር 30',
            finalExamDateEthiopic: 'መጋቢት 12',
            startDate: new Date('2027-01-03'),
            midExamDate: new Date('2027-02-08'),
            finalExamDate: new Date('2027-03-21'),
            teacherId: null
        },
        {
            id: 'crs_g7_bt',
            code: 'G7-BT',
            gradeLevel: 7,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 7)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 19',
            midExamDateEthiopic: 'ሚያዝያ 24',
            finalExamDateEthiopic: 'ሰኔ 6',
            startDate: new Date('2027-03-28'),
            midExamDate: new Date('2027-05-02'),
            finalExamDate: new Date('2027-06-13'),
            teacherId: null
        },
        {
            id: 'crs_g7_sm',
            code: 'G7-SM',
            gradeLevel: 7,
            nameAmharic: 'ክርስቲያናዊ ሥነ ምግባር',
            nameEnglish: 'Christian Ethics (Grade 7)',
            duration: '3 ወር',
            startDateEthiopic: 'ሰኔ 13',
            midExamDateEthiopic: 'ሐምሌ 11',
            finalExamDateEthiopic: 'ነሐሴ 23',
            startDate: new Date('2027-06-20'),
            midExamDate: new Date('2027-07-18'),
            finalExamDate: new Date('2027-08-29'),
            teacherId: null
        },
        {
            id: 'crs_g8_sb',
            code: 'G8-SB',
            gradeLevel: 8,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 8)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 13',
            finalExamDateEthiopic: 'ታኅሣሥ 18',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-22'),
            finalExamDate: new Date('2026-12-27'),
            teacherId: null
        },
        {
            id: 'crs_g8_gz',
            code: 'G8-GZ',
            gradeLevel: 8,
            nameAmharic: 'ግእዝ',
            nameEnglish: 'Ge\'ez Language (Grade 8)',
            duration: '2 ወር ከ 15 ቀን',
            startDateEthiopic: 'ታኅሣሥ 25',
            midExamDateEthiopic: 'ጥር 23',
            finalExamDateEthiopic: 'የካቲት 28',
            startDate: new Date('2027-01-03'),
            midExamDate: new Date('2027-02-01'),
            finalExamDate: new Date('2027-03-09'),
            teacherId: null
        },
        {
            id: 'crs_g8_bt',
            code: 'G8-BT',
            gradeLevel: 8,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 8)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 5',
            midExamDateEthiopic: 'ሚያዝያ 10',
            finalExamDateEthiopic: 'ግንቦት 22',
            startDate: new Date('2027-03-14'),
            midExamDate: new Date('2027-04-18'),
            finalExamDate: new Date('2027-05-30'),
            teacherId: null
        },
        {
            id: 'crs_g8_qm',
            code: 'G8-QM',
            gradeLevel: 8,
            nameAmharic: 'ቅዱሳት መጻሕፍት ጥናት',
            nameEnglish: 'Holy Scriptures Study (Grade 8)',
            duration: '3 ወር',
            startDateEthiopic: 'ግንቦት 29',
            midExamDateEthiopic: 'ሐምሌ 4',
            finalExamDateEthiopic: 'ነሐሴ 16 / 23',
            startDate: new Date('2027-06-06'),
            midExamDate: new Date('2027-07-11'),
            finalExamDate: new Date('2027-08-22'),
            teacherId: null
        },
        {
            id: 'crs_g9_qm',
            code: 'G9-QM',
            gradeLevel: 9,
            nameAmharic: 'የቅዱሳን መጻሕፍት ጥናት',
            nameEnglish: 'Study of Holy Scriptures (Grade 9)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 13',
            finalExamDateEthiopic: 'ታኅሣሥ 18',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-22'),
            finalExamDate: new Date('2026-12-27'),
            teacherId: null
        },
        {
            id: 'crs_g9_bt',
            code: 'G9-BT',
            gradeLevel: 9,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 9)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 25',
            midExamDateEthiopic: 'ጥር 30',
            finalExamDateEthiopic: 'መጋቢት 12',
            startDate: new Date('2027-01-03'),
            midExamDate: new Date('2027-02-08'),
            finalExamDate: new Date('2027-03-21'),
            teacherId: null
        },
        {
            id: 'crs_g9_gz',
            code: 'G9-GZ',
            gradeLevel: 9,
            nameAmharic: 'ግእዝ',
            nameEnglish: 'Ge\'ez Language (Grade 9)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 19',
            midExamDateEthiopic: 'ሚያዝያ 24',
            finalExamDateEthiopic: 'ሰኔ 6',
            startDate: new Date('2027-03-28'),
            midExamDate: new Date('2027-05-02'),
            finalExamDate: new Date('2027-06-13'),
            teacherId: null
        },
        {
            id: 'crs_g9_sb',
            code: 'G9-SB',
            gradeLevel: 9,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 9)',
            duration: '3 ወር',
            startDateEthiopic: 'ሰኔ 13',
            midExamDateEthiopic: 'ሐምሌ 11',
            finalExamDateEthiopic: 'ነሐሴ 23',
            startDate: new Date('2027-06-20'),
            midExamDate: new Date('2027-07-18'),
            finalExamDate: new Date('2027-08-29'),
            teacherId: null
        },
        {
            id: 'crs_g10_qm',
            code: 'G10-QM',
            gradeLevel: 10,
            nameAmharic: 'የቅዱሳን መጻሕፍት ጥናት',
            nameEnglish: 'Study of Holy Scriptures (Grade 10)',
            duration: '3 ወር',
            startDateEthiopic: 'ጥቅምት 1',
            midExamDateEthiopic: 'ኅዳር 13',
            finalExamDateEthiopic: 'ታኅሣሥ 18',
            startDate: new Date('2026-10-11'),
            midExamDate: new Date('2026-11-22'),
            finalExamDate: new Date('2026-12-27'),
            teacherId: null
        },
        {
            id: 'crs_g10_bt',
            code: 'G10-BT',
            gradeLevel: 10,
            nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
            nameEnglish: 'Church History (Grade 10)',
            duration: '3 ወር',
            startDateEthiopic: 'ታኅሣሥ 25',
            midExamDateEthiopic: 'ጥር 30',
            finalExamDateEthiopic: 'መጋቢት 12',
            startDate: new Date('2027-01-03'),
            midExamDate: new Date('2027-02-08'),
            finalExamDate: new Date('2027-03-21'),
            teacherId: null
        },
        {
            id: 'crs_g10_sb',
            code: 'G10-SB',
            gradeLevel: 10,
            nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
            nameEnglish: 'Church Order (Grade 10)',
            duration: '3 ወር',
            startDateEthiopic: 'መጋቢት 19',
            midExamDateEthiopic: 'ሚያዝያ 24',
            finalExamDateEthiopic: 'ሰኔ 6',
            startDate: new Date('2027-03-28'),
            midExamDate: new Date('2027-05-02'),
            finalExamDate: new Date('2027-06-13'),
            teacherId: null
        },
        {
            id: 'crs_g10_gz',
            code: 'G10-GZ',
            gradeLevel: 10,
            nameAmharic: 'ግእዝ',
            nameEnglish: 'Ge\'ez Language (Grade 10)',
            duration: '2 ወር ከ 15 ቀን',
            startDateEthiopic: 'ሰኔ 13',
            midExamDateEthiopic: 'ሐምሌ 11',
            finalExamDateEthiopic: 'ነሐሴ 23',
            startDate: new Date('2027-06-20'),
            midExamDate: new Date('2027-07-18'),
            finalExamDate: new Date('2027-08-29'),
            teacherId: null
        }
    ];
    for (const c of officialCurriculum) {
        await db.query(`
      INSERT INTO courses (id, code, name, name_amharic, grade_level, description, description_amharic, teacher_id, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO NOTHING;
    `, [
            c.id,
            c.code,
            c.nameEnglish,
            c.nameAmharic,
            c.gradeLevel,
            `Official continuous curriculum course: ${c.nameEnglish}`,
            `የምዕራፈ ህይወት ሰንበት ት/ት ቤት የ${c.gradeLevel}ኛ ክፍል ${c.nameAmharic} ትምህርት`,
            c.teacherId,
            c.duration,
            c.startDateEthiopic,
            c.midExamDateEthiopic,
            c.finalExamDateEthiopic
        ]);
        const schId = `sch_${c.id}`;
        await db.query(`
      INSERT INTO schedules (id, course_id, grade_level, academic_year, semester, start_date, mid_exam_date, final_exam_date, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, '2026 E.C.', 'Term 1', $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO NOTHING;
    `, [
            schId,
            c.id,
            c.gradeLevel,
            c.startDate,
            c.midExamDate,
            c.finalExamDate,
            c.duration,
            c.startDateEthiopic,
            c.midExamDateEthiopic,
            c.finalExamDateEthiopic
        ]);
    }
    try {
        const studentsRes = await db.query(`
      SELECT s.id, s.full_name, s.full_name_amharic, s.phone_number
      FROM students s
      WHERE s.phone_number IS NOT NULL AND s.phone_number != ''
      ORDER BY s.created_at ASC
    `);
        const processedPhones = new Set();
        for (const student of studentsRes.rows) {
            const phone = (0, phone_1.normalizeEthiopianPhone)(student.phone_number);
            if (!phone || processedPhones.has(phone))
                continue;
            processedPhones.add(phone);
            const existingUserRes = await db.query('SELECT id FROM users WHERE username = $1 OR phone_number = $1', [phone]);
            if (existingUserRes.rows.length === 0) {
                const passwordHash = await bcrypt.hash(phone, 10);
                const userId = `usr_stu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                await db.query(`
          INSERT INTO users (id, username, phone_number, password_hash, role, full_name, full_name_amharic, student_id)
          VALUES ($1, $2, $3, $4, 'STUDENT', $5, $6, $7)
          ON CONFLICT (username) DO NOTHING;
        `, [
                    userId,
                    phone,
                    phone,
                    passwordHash,
                    student.full_name,
                    student.full_name_amharic || student.full_name,
                    student.id
                ]);
            }
        }
    }
    catch (err) {
        console.warn(`[seed] Note on syncing student user accounts: ${err.message}`);
    }
    console.log('Bootstrap verification completed (admin, official curriculum, and student login accounts verified).');
}
//# sourceMappingURL=seed.js.map