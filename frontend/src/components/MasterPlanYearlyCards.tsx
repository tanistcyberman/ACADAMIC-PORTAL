import React, { useState } from 'react';
import { BookOpen, Clock, CheckCircle2, Layers, Info, Calendar } from 'lucide-react';

export interface ModularCourseSchedule {
  code: string;
  nameAmharic: string;
  nameEnglish: string;
  duration: string;
  startDate: string;
  midExamDate: string;
  finalExamDate: string;
}

export interface GradeYearPlan {
  gradeLevel: number;
  statusAmharic: string;
  academicYear: string;
  courses: ModularCourseSchedule[];
}

export const OFFICIAL_PLANS: GradeYearPlan[] = [
  {
    gradeLevel: 4,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G4-QM',
        nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
        nameEnglish: 'Holy Scriptures / Christian Ethics',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 12',
        finalExamDate: 'ታኅሣሥ 17'
      },
      {
        code: 'G4-TH',
        nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
        nameEnglish: 'Ge\'ez Language / Theology',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 24',
        midExamDate: 'ጥር 29',
        finalExamDate: 'መጋቢት 11'
      },
      {
        code: 'G4-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'መጋቢት 18',
        midExamDate: 'ሚያዝያ 23',
        finalExamDate: 'ሰኔ 5'
      },
      {
        code: 'G4-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ሰኔ 12',
        midExamDate: 'ሐምሌ 10',
        finalExamDate: 'ነሐሴ 22'
      }
    ]
  },
  {
    gradeLevel: 5,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G5-QM',
        nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
        nameEnglish: 'Holy Scriptures / Christian Ethics',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 12',
        finalExamDate: 'ታኅሣሥ 17'
      },
      {
        code: 'G5-TH',
        nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
        nameEnglish: 'Ge\'ez Language / Theology',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 24',
        midExamDate: 'ጥር 29',
        finalExamDate: 'መጋቢት 11'
      },
      {
        code: 'G5-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'መጋቢት 18',
        midExamDate: 'ሚያዝያ 23',
        finalExamDate: 'ሰኔ 5'
      },
      {
        code: 'G5-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ሰኔ 12',
        midExamDate: 'ሐምሌ 10',
        finalExamDate: 'ነሐሴ 22'
      }
    ]
  },
  {
    gradeLevel: 6,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G6-TH',
        nameAmharic: 'ልሳነ ግእዝ / ትምህርተ ሃይማኖት',
        nameEnglish: 'Ge\'ez Language / Theology',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 12',
        finalExamDate: 'ታኅሣሥ 17'
      },
      {
        code: 'G6-QM',
        nameAmharic: 'የቅዱሳት መጻሕፍት / ክርስቲያናዊ ሥነ ምግባር',
        nameEnglish: 'Holy Scriptures / Christian Ethics',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 24',
        midExamDate: 'ጥር 29',
        finalExamDate: 'መጋቢት 11'
      },
      {
        code: 'G6-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'መጋቢት 18',
        midExamDate: 'ሚያዝያ 23',
        finalExamDate: 'ሰኔ 5'
      },
      {
        code: 'G6-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ሰኔ 12',
        midExamDate: 'ሐምሌ 10',
        finalExamDate: 'ነሐሴ 22'
      }
    ]
  },
  {
    gradeLevel: 7,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G7-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 13',
        finalExamDate: 'ታኅሣሥ 18'
      },
      {
        code: 'G7-MH',
        nameAmharic: 'መሠረተ ሃይማኖት',
        nameEnglish: 'Foundations of Faith',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 25',
        midExamDate: 'ጥር 30',
        finalExamDate: 'መጋቢት 12'
      },
      {
        code: 'G7-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'መጋቢት 19',
        midExamDate: 'ሚያዝያ 24',
        finalExamDate: 'ሰኔ 6'
      },
      {
        code: 'G7-SM',
        nameAmharic: 'ክርስቲያናዊ ሥነ ምግባር',
        nameEnglish: 'Christian Ethics',
        duration: '3 ወር',
        startDate: 'ሰኔ 13',
        midExamDate: 'ሐምሌ 11',
        finalExamDate: 'ነሐሴ 23'
      }
    ]
  },
  {
    gradeLevel: 8,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G8-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 13',
        finalExamDate: 'ታኅሣሥ 18'
      },
      {
        code: 'G8-GZ',
        nameAmharic: 'ግእዝ',
        nameEnglish: 'Ge\'ez Language',
        duration: '2 ወር ከ 15 ቀን',
        startDate: 'ታኅሣሥ 25',
        midExamDate: 'ጥር 23',
        finalExamDate: 'የካቲት 28'
      },
      {
        code: 'G8-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'መጋቢት 5',
        midExamDate: 'ሚያዝያ 10',
        finalExamDate: 'ግንቦት 22'
      },
      {
        code: 'G8-QM',
        nameAmharic: 'ቅዱሳት መጻሕፍት ጥናት',
        nameEnglish: 'Holy Scriptures Study',
        duration: '3 ወር',
        startDate: 'ግንቦት 29',
        midExamDate: 'ሐምሌ 4',
        finalExamDate: 'ነሐሴ 16 / 23'
      }
    ]
  },
  {
    gradeLevel: 9,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G9-QM',
        nameAmharic: 'የቅዱሳን መጻሕፍት ጥናት',
        nameEnglish: 'Study of Holy Scriptures',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 13',
        finalExamDate: 'ታኅሣሥ 18'
      },
      {
        code: 'G9-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 25',
        midExamDate: 'ጥር 30',
        finalExamDate: 'መጋቢት 12'
      },
      {
        code: 'G9-GZ',
        nameAmharic: 'ግእዝ',
        nameEnglish: 'Ge\'ez Language',
        duration: '3 ወር',
        startDate: 'መጋቢት 19',
        midExamDate: 'ሚያዝያ 24',
        finalExamDate: 'ሰኔ 6'
      },
      {
        code: 'G9-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'ሰኔ 13',
        midExamDate: 'ሐምሌ 11',
        finalExamDate: 'ነሐሴ 23'
      }
    ]
  },
  {
    gradeLevel: 10,
    statusAmharic: 'በሂደት ላይ (Active)',
    academicYear: '2026/2027 ዓ.ም',
    courses: [
      {
        code: 'G10-QM',
        nameAmharic: 'የቅዱሳን መጻሕፍት ጥናት',
        nameEnglish: 'Study of Holy Scriptures',
        duration: '3 ወር',
        startDate: 'ጥቅምት 1',
        midExamDate: 'ኅዳር 13',
        finalExamDate: 'ታኅሣሥ 18'
      },
      {
        code: 'G10-BT',
        nameAmharic: 'የቤተ ክርስቲያን ታሪክ',
        nameEnglish: 'Church History',
        duration: '3 ወር',
        startDate: 'ታኅሣሥ 25',
        midExamDate: 'ጥር 30',
        finalExamDate: 'መጋቢት 12'
      },
      {
        code: 'G10-SB',
        nameAmharic: 'ሥርዓተ ቤተ ክርስቲያን',
        nameEnglish: 'Church Order & Liturgy',
        duration: '3 ወር',
        startDate: 'መጋቢት 19',
        midExamDate: 'ሚያዝያ 24',
        finalExamDate: 'ሰኔ 6'
      },
      {
        code: 'G10-GZ',
        nameAmharic: 'ግእዝ',
        nameEnglish: 'Ge\'ez Language',
        duration: '2 ወር ከ 15 ቀን',
        startDate: 'ሰኔ 13',
        midExamDate: 'ሐምሌ 11',
        finalExamDate: 'ነሐሴ 23'
      }
    ]
  }
];

export interface MasterPlanYearlyCardsProps {
  initialGrade?: number;
  lockedGrade?: number;
  hideGradeSelector?: boolean;
}

export const MasterPlanYearlyCards: React.FC<MasterPlanYearlyCardsProps> = ({ 
  initialGrade, 
  lockedGrade, 
  hideGradeSelector 
}) => {
  const isLocked = lockedGrade !== undefined && lockedGrade !== null;
  const targetGrade = isLocked ? lockedGrade : initialGrade;
  const [filterGrade, setFilterGrade] = useState<number | 'ALL'>(targetGrade || 'ALL');

  const activeGrade = isLocked ? lockedGrade : filterGrade;
  const filteredPlans = activeGrade === 'ALL'
    ? OFFICIAL_PLANS
    : OFFICIAL_PLANS.filter(p => p.gradeLevel === activeGrade);

  return (
    <div className="space-y-6">
      {/* Official Curriculum Banner & Notes */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#1a2542] to-[#0f172a] border-2 border-gold-500/60 p-5 sm:p-7 text-white shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-gold-500 to-amber-600 flex items-center justify-center text-navy-950 font-black shadow-md shrink-0">
              <Calendar className="w-5 h-5 text-navy-950" />
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-black font-['Noto_Sans_Ethiopic'] tracking-tight text-white">
                ምዕራፈ ሕይወት/ሰ/ት/ቤት - የተከታታይ_ትምህርት_ክትትል_ክፍል
              </h2>
              <p className="text-xs text-gold-300 font-medium">
                {isLocked 
                  ? `የ${lockedGrade}ኛ ክፍል ዓመታዊ የሞጁላር ትምህርቶችና የፈተና መርሃ-ግብር (Grade ${lockedGrade} Master Schedule)`
                  : 'ከ4ኛ እስከ 10ኛ ክፍል ዓመታዊ የሞጁላር ትምህርቶችና የፈተና መርሃ-ግብር (Official Master Schedule)'}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-gold-500/20 text-gold-300 border border-gold-500/40">
            {isLocked ? `4 ዓበይት ኮርሶች (${lockedGrade}ኛ ክፍል)` : '28 ዓበይት ኮርሶች'}
          </span>
        </div>

        {/* Official Curriculum Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-gold-500/30 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <p className="text-slate-200 leading-relaxed font-['Noto_Sans_Ethiopic']">
              <span className="font-bold text-gold-400">ለ 3 ወር ኮርሶች፦</span> 2 ወር ከ15 ቀን ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለመንፈቀ ዓመት (Mid) እና ለማጠቃለያ (Final) ፈተናዎች የተመደበ ነው፡፡
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-gold-500/30 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-slate-200 leading-relaxed font-['Noto_Sans_Ethiopic']">
              <span className="font-bold text-amber-400">ለ 2 ወር ከ 15 ቀን ኮርስ (ግእዝ)፦</span> 2 ወር ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለፈተናዎች ብቻ የተመደበ ነው፡፡
            </p>
          </div>
        </div>
      </div>

      {/* Grade Selector Filter Bar - Only rendered when grade selection is allowed */}
      {!isLocked && !hideGradeSelector && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#111a2e] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-gold-500" />
            <span className="text-sm font-bold text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
              ክፍል ይምረጡ (Select Grade):
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setFilterGrade('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                filterGrade === 'ALL'
                  ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              ሁሉም ክፍሎች (All)
            </button>
            {[4, 5, 6, 7, 8, 9, 10].map(g => (
              <button
                key={g}
                onClick={() => setFilterGrade(g)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  filterGrade === g
                    ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm scale-105'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {g}ኛ
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPlans.map(plan => (
          <div
            key={plan.gradeLevel}
            className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between relative overflow-hidden"
          >
            {/* Top decorative gold line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-navy-900 via-gold-500 to-amber-500" />

            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between mb-5 pt-1 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-950 border border-gold-500/80 flex items-center justify-center text-gold-400 font-black text-base shadow">
                    {plan.gradeLevel}
                  </span>
                  <div>
                    <h3 className="font-black text-base sm:text-lg text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                      {plan.gradeLevel}ኛ ክፍል መርሃ-ግብር
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">
                      {plan.academicYear} • 4 ዓበይት ሞጁላር ኮርሶች
                    </span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {plan.statusAmharic}
                </span>
              </div>

              {/* 4 Modular Courses Breakdown */}
              <div className="space-y-3.5">
                {plan.courses.map((course, idx) => (
                  <div
                    key={course.code}
                    className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-gold-500/40 transition-colors space-y-2.5"
                  >
                    {/* Course Title and Duration Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-gold-500/10 text-gold-600 dark:text-gold-400 border border-gold-500/30 shrink-0">
                          {course.code}
                        </span>
                        <h4 className="font-bold text-xs sm:text-sm text-navy-900 dark:text-white truncate font-['Noto_Sans_Ethiopic']">
                          {course.nameAmharic}
                        </h4>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-navy-50 dark:bg-slate-800 text-navy-900 dark:text-gold-300 border border-slate-200 dark:border-slate-700 self-start sm:self-auto shrink-0">
                        <Clock className="w-3 h-3 text-gold-500" />
                        {course.duration}
                      </span>
                    </div>

                    {/* Modular Milestones (Start, Mid, Final) */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800/80 text-[11px]">
                      <div className="p-2 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700">
                        <span className="block text-slate-400 font-medium text-[10px]">መጀመሪያ</span>
                        <span className="font-bold text-navy-900 dark:text-slate-100">{course.startDate}</span>
                      </div>

                      <div className="p-2 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40">
                        <span className="block text-amber-700 dark:text-amber-400 font-semibold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Mid (40%)
                        </span>
                        <span className="font-bold text-amber-900 dark:text-amber-300">{course.midExamDate}</span>
                      </div>

                      <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40">
                        <span className="block text-emerald-700 dark:text-emerald-400 font-semibold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Final (60%)
                        </span>
                        <span className="font-bold text-emerald-900 dark:text-emerald-300">{course.finalExamDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom info note */}
            <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
              <span>ምዕራፈ ሕይወት/ሰ/ት/ቤት</span>
              <span className="font-semibold text-gold-600 dark:text-gold-400 font-['Noto_Sans_Ethiopic']">
                1 ክፍል ብቻ (ከ4ኛ - 10ኛ ክፍል)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MasterPlanYearlyCards;
