"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSeed = runSeed;
const bcrypt = require("bcryptjs");
async function runSeed(db) {
    console.log('Seeding initial data for Continuous Education Monitoring Dept Academic Portal...');
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin@1234';
    const teacherPassword = process.env.SEED_TEACHER_PASSWORD || 'teacher@1234';
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const teacherHash = await bcrypt.hash(teacherPassword, 10);
    const users = [
        {
            id: 'usr_admin_1',
            username: process.env.SEED_ADMIN_USERNAME || 'admin',
            email: process.env.SEED_ADMIN_EMAIL || 'admin@academicportal.edu.et',
            phoneNumber: process.env.SEED_ADMIN_PHONE || '0940095843',
            passwordHash,
            role: 'ADMIN',
            fullName: process.env.SEED_ADMIN_FULL_NAME || 'System Administrator',
            fullNameAmharic: process.env.SEED_ADMIN_FULL_NAME_AM || 'ሲስተም አስተዳዳሪ',
            studentId: null
        },
        {
            id: 'usr_teacher_1',
            username: process.env.SEED_TEACHER_USERNAME || 'teacher',
            email: process.env.SEED_TEACHER_EMAIL || 'teacher@academicportal.edu.et',
            phoneNumber: process.env.SEED_TEACHER_PHONE || '0988244543',
            passwordHash: teacherHash,
            role: 'TEACHER',
            fullName: process.env.SEED_TEACHER_FULL_NAME || 'Default Teacher',
            fullNameAmharic: process.env.SEED_TEACHER_FULL_NAME_AM || 'መምህር',
            studentId: null
        },
        {
            id: 'usr_teacher_2',
            username: process.env.SEED_TEACHER2_USERNAME || 'teacher2',
            email: process.env.SEED_TEACHER2_EMAIL || 'teacher2@academicportal.edu.et',
            phoneNumber: process.env.SEED_TEACHER2_PHONE || '0988244544',
            passwordHash: teacherHash,
            role: 'TEACHER',
            fullName: process.env.SEED_TEACHER2_FULL_NAME || 'Default Teacher 2',
            fullNameAmharic: process.env.SEED_TEACHER2_FULL_NAME_AM || 'መምህር 2',
            studentId: null
        }
    ];
    for (const u of users) {
        await db.query(`
      INSERT INTO users (id, username, email, phone_number, password_hash, role, full_name, full_name_amharic, student_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        phone_number = EXCLUDED.phone_number,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        full_name = EXCLUDED.full_name,
        full_name_amharic = EXCLUDED.full_name_amharic;
    `, [u.id, u.username, u.email, u.phoneNumber, u.passwordHash, u.role, u.fullName, u.fullNameAmharic, u.studentId]);
        const memUsers = db.getMemoryStore().users;
        const existingIdx = memUsers.findIndex(x => x.id === u.id);
        const userRecord = {
            id: u.id,
            username: u.username,
            email: u.email,
            phone_number: u.phoneNumber,
            phoneNumber: u.phoneNumber,
            password_hash: u.passwordHash,
            passwordHash: u.passwordHash,
            role: u.role,
            full_name: u.fullName,
            fullName: u.fullName,
            full_name_amharic: u.fullNameAmharic,
            fullNameAmharic: u.fullNameAmharic,
            student_id: u.studentId,
            created_at: new Date()
        };
        if (existingIdx >= 0) {
            memUsers[existingIdx] = userRecord;
        }
        else {
            memUsers.push(userRecord);
        }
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
            teacherId: 'usr_teacher_1'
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
            teacherId: 'usr_teacher_2'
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
    const memCourses = db.getMemoryStore().courses;
    const memSchedules = db.getMemoryStore().schedules;
    memCourses.length = 0;
    memSchedules.length = 0;
    for (const c of officialCurriculum) {
        await db.query(`
      INSERT INTO courses (id, code, name, name_amharic, grade_level, description, description_amharic, teacher_id, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        code = EXCLUDED.code,
        name = EXCLUDED.name,
        name_amharic = EXCLUDED.name_amharic,
        grade_level = EXCLUDED.grade_level,
        description = EXCLUDED.description,
        description_amharic = EXCLUDED.description_amharic,
        teacher_id = EXCLUDED.teacher_id,
        duration = EXCLUDED.duration,
        start_date_ethiopic = EXCLUDED.start_date_ethiopic,
        mid_exam_date_ethiopic = EXCLUDED.mid_exam_date_ethiopic,
        final_exam_date_ethiopic = EXCLUDED.final_exam_date_ethiopic;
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
        memCourses.push({
            id: c.id,
            code: c.code,
            name: c.nameEnglish,
            name_amharic: c.nameAmharic,
            nameAmharic: c.nameAmharic,
            grade_level: c.gradeLevel,
            gradeLevel: c.gradeLevel,
            description: `Official continuous curriculum course: ${c.nameEnglish}`,
            description_amharic: `የምዕራፈ ህይወት ሰንበት ት/ት ቤት የ${c.gradeLevel}ኛ ክፍል ${c.nameAmharic} ትምህርት`,
            descriptionAmharic: `የምዕራፈ ህይወት ሰንበት ት/ት ቤት የ${c.gradeLevel}ኛ ክፍል ${c.nameAmharic} ትምህርት`,
            teacher_id: c.teacherId,
            assigned_teacher_id: c.teacherId,
            assignedTeacherId: c.teacherId,
            duration: c.duration,
            start_date_ethiopic: c.startDateEthiopic,
            startDateEthiopic: c.startDateEthiopic,
            mid_exam_date_ethiopic: c.midExamDateEthiopic,
            midExamDateEthiopic: c.midExamDateEthiopic,
            final_exam_date_ethiopic: c.finalExamDateEthiopic,
            finalExamDateEthiopic: c.finalExamDateEthiopic,
            created_at: new Date()
        });
        const schId = `sch_${c.id}`;
        await db.query(`
      INSERT INTO schedules (id, course_id, grade_level, academic_year, semester, start_date, mid_exam_date, final_exam_date, duration, start_date_ethiopic, mid_exam_date_ethiopic, final_exam_date_ethiopic)
      VALUES ($1, $2, $3, '2026 E.C.', 'Term 1', $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        start_date = EXCLUDED.start_date,
        mid_exam_date = EXCLUDED.mid_exam_date,
        final_exam_date = EXCLUDED.final_exam_date,
        duration = EXCLUDED.duration,
        start_date_ethiopic = EXCLUDED.start_date_ethiopic,
        mid_exam_date_ethiopic = EXCLUDED.mid_exam_date_ethiopic,
        final_exam_date_ethiopic = EXCLUDED.final_exam_date_ethiopic;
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
        memSchedules.push({
            id: schId,
            course_id: c.id,
            grade_level: c.gradeLevel,
            academic_year: '2026 E.C.',
            semester: 'Term 1',
            start_date: c.startDate,
            mid_exam_date: c.midExamDate,
            final_exam_date: c.finalExamDate,
            course_name: c.nameEnglish,
            course_name_amharic: c.nameAmharic,
            duration: c.duration,
            start_date_ethiopic: c.startDateEthiopic,
            startDateEthiopic: c.startDateEthiopic,
            mid_exam_date_ethiopic: c.midExamDateEthiopic,
            midExamDateEthiopic: c.midExamDateEthiopic,
            final_exam_date_ethiopic: c.finalExamDateEthiopic,
            finalExamDateEthiopic: c.finalExamDateEthiopic,
            created_at: new Date()
        });
    }
    const sampleStudents = [
        { id: 'stu_g4_01', code: 'STU-04-001', name: 'Yohannes Tesfaye', am: 'ዮሐንስ ተስፋዬ', grade: 4, gender: 'M', section: '1', phone: '0944556677' },
        { id: 'stu_g4_02', code: 'STU-04-002', name: 'Maryamawit Bekele', am: 'ማርያማዊት በቀለ', grade: 4, gender: 'F', section: '1', phone: '0911000002' },
        { id: 'stu_g5_01', code: 'STU-05-001', name: 'Bereket Dawit', am: 'በረከት ዳዊት', grade: 5, gender: 'M', section: '1', phone: '0911000003' },
        { id: 'stu_g5_02', code: 'STU-05-002', name: 'Selamawit Alemu', am: 'ሰላማዊት አለሙ', grade: 5, gender: 'F', section: '1', phone: '0911000004' },
        { id: 'stu_g6_01', code: 'STU-06-001', name: 'Natnael Gebre', am: 'ናትናኤል ገብሬ', grade: 6, gender: 'M', section: '1', phone: '0911000005' },
        { id: 'stu_g7_01', code: 'STU-07-001', name: 'Hanna Daniel', am: 'ሐና ዳንኤል', grade: 7, gender: 'F', section: '1', phone: '0911000006' },
        { id: 'stu_g8_01', code: 'STU-08-001', name: 'Abenezer Girma', am: 'አቤኔዘር ግርማ', grade: 8, gender: 'M', section: '1', phone: '0911000007' },
        { id: 'stu_g9_01', code: 'STU-09-001', name: 'Tsion Kassahun', am: 'ፅዮን ካሣሁን', grade: 9, gender: 'F', section: '1', phone: '0911000008' },
        { id: 'stu_g10_01', code: 'STU-10-001', name: 'Kidus Tadesse', am: 'ቅዱስ ታደሰ', grade: 10, gender: 'M', section: '1', phone: '0911000009' },
        { id: 'stu_g10_02', code: 'STU-10-002', name: 'Ruth Mulugeta', am: 'ሩት ሙሉጌታ', grade: 10, gender: 'F', section: '1', phone: '0911000010' }
    ];
    for (const s of sampleStudents) {
        await db.query(`
      INSERT INTO students (id, student_code, full_name, full_name_amharic, grade_level, gender, phone_number, section, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE')
      ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        full_name_amharic = EXCLUDED.full_name_amharic,
        grade_level = EXCLUDED.grade_level,
        gender = EXCLUDED.gender,
        phone_number = EXCLUDED.phone_number,
        section = EXCLUDED.section;
    `, [s.id, s.code, s.name, s.am, s.grade, s.gender, s.phone, s.section]);
        const memStudents = db.getMemoryStore().students;
        const existingIdx = memStudents.findIndex(x => x.id === s.id);
        const studentRecord = {
            id: s.id,
            student_code: s.code,
            full_name: s.name,
            full_name_amharic: s.am,
            grade_level: s.grade,
            gender: s.gender,
            phone_number: s.phone,
            phoneNumber: s.phone,
            section: s.section,
            status: 'ACTIVE',
            created_at: new Date()
        };
        if (existingIdx >= 0) {
            memStudents[existingIdx] = studentRecord;
        }
        else {
            memStudents.push(studentRecord);
        }
    }
    const g4Courses = officialCurriculum.filter(c => c.gradeLevel === 4);
    const sampleMarks = [
        { mid: 36, final: 52 },
        { mid: 34, final: 55 },
        { mid: 38, final: 58 },
        { mid: 32, final: 50 }
    ];
    for (let i = 0; i < g4Courses.length; i++) {
        const c = g4Courses[i];
        const mark = sampleMarks[i];
        const total = mark.mid + mark.final;
        const grdId = `grd_stu_g4_01_${c.id}`;
        await db.query(`
      INSERT INTO grade_records (id, student_id, course_id, academic_year, mid_mark, final_mark, total_score, pass_status)
      VALUES ($1, 'stu_g4_01', $2, '2026 E.C.', $3, $4, $5, 'PASSED')
      ON CONFLICT (id) DO UPDATE SET
        mid_mark = EXCLUDED.mid_mark,
        final_mark = EXCLUDED.final_mark,
        total_score = EXCLUDED.total_score,
        pass_status = EXCLUDED.pass_status;
    `, [grdId, c.id, mark.mid, mark.final, total]);
        const memGrades = db.getMemoryStore().grade_records;
        const existingIdx = memGrades.findIndex(x => x.id === grdId);
        const gradeRecord = {
            id: grdId,
            student_id: 'stu_g4_01',
            studentId: 'stu_g4_01',
            course_id: c.id,
            courseId: c.id,
            grade_level: 4,
            gradeLevel: 4,
            academic_year: '2026 E.C.',
            academicYear: '2026 E.C.',
            mid_mark: mark.mid,
            midMark: mark.mid,
            final_mark: mark.final,
            finalMark: mark.final,
            total_score: total,
            totalScore: total,
            pass_status: 'PASSED',
            passStatus: 'PASSED'
        };
        if (existingIdx >= 0) {
            memGrades[existingIdx] = gradeRecord;
        }
        else {
            memGrades.push(gradeRecord);
        }
    }
    console.log('Seed completed successfully with strictly bounded teacher assignments and phone numbers.');
}
//# sourceMappingURL=seed.js.map