import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle2, Clock, Award, Sparkles, BookOpen } from 'lucide-react';

interface AcademicTimelineProps {
  startDate: string | Date;
  midExamDate: string | Date;
  finalExamDate: string | Date;
  announcementDate?: string | Date;
  progressPercentage?: number;
  currentPhase?: 'PRE_MID' | 'MID_TO_FINAL' | 'COMPLETED';
}

export const AcademicTimeline: React.FC<AcademicTimelineProps> = ({
  startDate,
  midExamDate,
  finalExamDate,
  announcementDate,
  progressPercentage: inputProgress,
  currentPhase: inputPhase
}) => {
  const { t } = useTranslation();

  const start = new Date(startDate || '2026-09-15').getTime();
  const mid = new Date(midExamDate || '2026-11-20').getTime();
  const final = new Date(finalExamDate || '2027-01-15').getTime();
  const announce = announcementDate ? new Date(announcementDate).getTime() : final + (10 * 24 * 60 * 60 * 1000);
  
  const now = Date.now();

  // Dynamic realistic calculation if not passed
  let calculatedProgress = 0;
  if (now <= start) {
    calculatedProgress = 5;
  } else if (now >= announce) {
    calculatedProgress = 100;
  } else {
    calculatedProgress = Math.round(((now - start) / (announce - start)) * 100);
  }

  const progress = typeof inputProgress === 'number' ? Math.max(inputProgress, calculatedProgress) : calculatedProgress;

  // Derive phase
  let phase = inputPhase;
  if (!phase) {
    if (now < mid) phase = 'PRE_MID';
    else if (now < final) phase = 'MID_TO_FINAL';
    else phase = 'COMPLETED';
  }

  const formatDate = (d: string | Date | number) => {
    if (!d) return '-';
    const date = new Date(d);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm transition-colors duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-navy-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-gold-500 font-bold shrink-0">
              <Clock className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
              {t('student.dashboard.timelineTitle')}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {phase === 'PRE_MID' 
              ? 'የትምህርት ጅማሮና ወደ አጋማሽ ፈተና የሚወስድ ሂደት (Term Start to Mid-Exam)' 
              : phase === 'MID_TO_FINAL' 
              ? 'ከአጋማሽ ፈተና ወደ ማጠቃለያ ፈተና የሚደረግ ዝግጅት (Mid to Final Exam Prep)' 
              : 'የትምህርት ዘመኑ ተጠናቋል (Academic Term Completed)'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-gold-50 dark:bg-slate-800 border border-gold-300 dark:border-gold-500/40 text-gold-900 dark:text-gold-300 text-xs sm:text-sm font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-gold-500" />
          <span>{t('student.dashboard.termProgress')}:</span>
          <span className="text-gold-600 dark:text-gold-400 font-extrabold text-sm sm:text-base">{progress}%</span>
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="relative mb-6">
        <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700/80">
          <div 
            className="h-full bg-gradient-to-r from-navy-900 via-gold-500 to-amber-500 rounded-full transition-all duration-1000 ease-out shadow-sm"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        </div>

        {/* 4 Milestone Pinpoints (Requirement 8) */}
        <div className="grid grid-cols-4 gap-2 mt-5 text-center">
          
          {/* Milestone 1: Registration & Term Start */}
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all shadow-sm ${
              progress >= 5 
                ? 'bg-navy-900 dark:bg-gold-500 border-gold-500 dark:border-navy-950 text-gold-400 dark:text-navy-950 ring-2 ring-gold-500/30' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-navy-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              ምዝገባና መጀመሪያ
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {formatDate(startDate)}
            </span>
          </div>

          {/* Milestone 2: Mid-term Exam (40%) */}
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all shadow-sm ${
              progress >= 40 
                ? 'bg-gold-500 border-navy-900 text-navy-950 font-bold ring-2 ring-gold-500/40' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              {progress >= 40 ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Clock className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-navy-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              አጋማሽ ፈተና (40%)
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {formatDate(midExamDate)}
            </span>
          </div>

          {/* Milestone 3: Final Exam (60%) */}
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all shadow-sm ${
              progress >= 85 
                ? 'bg-emerald-600 border-navy-900 text-white font-bold ring-2 ring-emerald-500/40' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-navy-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              ማጠቃለያ ፈተና (60%)
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {formatDate(finalExamDate)}
            </span>
          </div>

          {/* Milestone 4: Announcement & Certification */}
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all shadow-sm ${
              progress >= 100 
                ? 'bg-gradient-to-br from-gold-500 to-amber-500 border-navy-900 text-navy-950 font-bold ring-2 ring-gold-500/50' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-navy-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              የውጤት ይፋ ማድረጊያ
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {formatDate(announce)}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AcademicTimeline;