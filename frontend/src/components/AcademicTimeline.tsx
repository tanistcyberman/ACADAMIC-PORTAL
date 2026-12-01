import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle2, Clock, Award, FileCheck } from 'lucide-react';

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
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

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
    return date.toLocaleDateString(isAmharic ? 'am-ET' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-colors duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] font-bold shrink-0">
              <Clock className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
              {t('student.dashboard.timelineTitle')}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-['Noto_Sans_Ethiopic']">
            {phase === 'PRE_MID' 
              ? (isAmharic ? 'የትምህርት ጅማሮና ወደ አጋማሽ ፈተና የሚወስድ ሂደት' : 'Term start and progression towards midterm exam')
              : phase === 'MID_TO_FINAL' 
              ? (isAmharic ? 'ከአጋማሽ ፈተና ወደ ማጠቃለያ ፈተና የሚደረግ ዝግጅት' : 'Preparation from midterm to final exam')
              : (isAmharic ? 'የትምህርት ዘመኑ ተጠናቋል' : 'Academic term completed')}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold shadow-sm font-['Noto_Sans_Ethiopic']">
          <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>{t('student.dashboard.termProgress')}:</span>
          <span className="text-[#d4af37] font-mono font-bold text-sm sm:text-base tabular-nums">{progress}%</span>
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="relative mb-6">
        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
          <div 
            className="h-full bg-[#d4af37] rounded-full transition-all duration-700 ease-out shadow-xs"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        </div>

        {/* 4 Milestone Pinpoints */}
        <div className="grid grid-cols-4 gap-2 mt-5 text-center">
          
          {/* Milestone 1: Registration & Term Start */}
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all shadow-xs ${
              progress >= 5 
                ? 'bg-navy-900 dark:bg-[#d4af37] border-slate-900 dark:border-[#d4af37] text-[#d4af37] dark:text-navy-950' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              {isAmharic ? 'ምዝገባና መጀመሪያ' : 'Term Start'}
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
              {formatDate(startDate)}
            </span>
          </div>

          {/* Milestone 2: Mid-term Exam (40%) */}
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all shadow-xs ${
              progress >= 40 
                ? 'bg-[#d4af37] border-[#d4af37] text-navy-950 font-bold' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              {progress >= 40 ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              {isAmharic ? 'አጋማሽ ፈተና (40%)' : 'Mid Exam (40%)'}
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
              {formatDate(midExamDate)}
            </span>
          </div>

          {/* Milestone 3: Final Exam (60%) */}
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all shadow-xs ${
              progress >= 85 
                ? 'bg-emerald-600 border-emerald-600 text-white font-bold' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              {isAmharic ? 'ማጠቃለያ ፈተና (60%)' : 'Final Exam (60%)'}
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
              {formatDate(finalExamDate)}
            </span>
          </div>

          {/* Milestone 4: Announcement & Certification */}
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all shadow-xs ${
              progress >= 100 
                ? 'bg-[#d4af37] border-[#d4af37] text-navy-950 font-bold' 
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
            }`}>
              <FileCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <span className="mt-2 text-[11px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] line-clamp-1">
              {isAmharic ? 'የውጤት ይፋ ማድረጊያ' : 'Results Published'}
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
              {formatDate(announce)}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AcademicTimeline;
