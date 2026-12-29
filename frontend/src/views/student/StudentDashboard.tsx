import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { studentApi } from '../../services/api';
import { AcademicTimeline } from '../../components/AcademicTimeline';
import { MasterPlanYearlyCards } from '../../components/MasterPlanYearlyCards';
import { StudentComplaintChatModal } from '../../components/StudentComplaintChatModal';
import { formatSectionLabel, hasGrade9Section } from '../../utils/section';
import { 
  GraduationCap, 
  BookOpen, 
  FileText, 
  Award, 
  MessageSquare,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  const { user } = useAuth();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [complaintModalOpen, setComplaintModalOpen] = useState<boolean>(false);

  useEffect(() => {
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await studentApi.getDashboard(user?.studentId);
      setData(res);
    } catch (err) {
      console.error('Error fetching dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
        <span className="font-['Noto_Sans_Ethiopic'] text-sm">
          {isAmharic ? 'የተማሪ ዳሽቦርድ በመጫን ላይ...' : 'Loading student dashboard...'}
        </span>
      </div>
    );
  }

  const student = data?.student;
  const timeline = data?.timeline;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Student Profile Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-slate-900 dark:text-white shadow-sm transition-colors">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-['Noto_Sans_Ethiopic']">
              <GraduationCap className="w-3.5 h-3.5 text-[#d4af37]" />
              {isAmharic ? 'የተከታታይ ትምህርት ክትትል ክፍል' : 'Continuous Education Monitoring Dept'}
            </span>

            {/* Student Welcome with Name prominently displayed */}
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight font-['Noto_Sans_Ethiopic'] flex flex-wrap items-center gap-2">
              <span>{isAmharic ? 'እንኳን ደህና መጡ' : 'Welcome,'}</span>
              <span className="text-[#d4af37]">
                {(isAmharic 
                  ? (student?.fullNameAmharic || student?.fullName || user?.fullNameAmharic || user?.fullName) 
                  : (student?.fullName || user?.fullName)) || ''}!
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic'] flex flex-wrap items-center gap-2">
              <span>{t('student.dashboard.gradeLevel', { grade: student?.gradeLevel || 4 })}</span>
              {hasGrade9Section(student?.gradeLevel, student?.section) && (
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                  {formatSectionLabel(student?.gradeLevel, student?.section)}
                </span>
              )}
              <span>• {isAmharic ? 'የተማሪ መለያ:' : 'Student Code:'}{' '}
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{student?.studentCode}</span>
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              to="/student/report-card"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
            >
              <Award className="w-4 h-4" />
              <span>{t('nav.myReportCard')}</span>
            </Link>

            <Link
              to="/student/materials"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm transition-colors duration-150"
            >
              <FileText className="w-4 h-4 text-[#d4af37]" />
              <span>{t('nav.myMaterials')}</span>
            </Link>

            {/* Student Complaint & Support Trigger */}
            <button
              onClick={() => setComplaintModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
            >
              <MessageSquare className="w-4 h-4 text-[#d4af37]" />
              <span>{isAmharic ? 'አቤቱታና ድጋፍ' : 'Support & Inquiries'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
              {t('student.dashboard.totalCourses')}
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {data?.courseCount ?? 0}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
              {t('student.dashboard.totalMaterials')}
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {data?.materialsCount || 0}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
              {t('student.dashboard.averageScore')}
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {data?.averageScore !== null && data?.averageScore !== undefined ? `${data.averageScore}%` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Realistic Academic Timeline Progress Bar */}
      {timeline && (
        <AcademicTimeline
          startDate={timeline.startDate}
          midExamDate={timeline.midExamDate}
          finalExamDate={timeline.finalExamDate}
          progressPercentage={timeline.progressPercentage}
          currentPhase={timeline.currentPhase}
        />
      )}

      {/* Student's Locked Grade Master Plan Schedule */}
      <MasterPlanYearlyCards 
        lockedGrade={student?.gradeLevel || 4} 
        hideGradeSelector={true} 
      />

      {/* Student Complaint Chat Modal */}
      <StudentComplaintChatModal
        isOpen={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        courses={data?.courses || []}
      />
    </div>
  );
};

export default StudentDashboard;
