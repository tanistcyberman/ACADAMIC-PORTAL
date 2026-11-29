import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { studentApi } from '../../services/api';
import { AcademicTimeline } from '../../components/AcademicTimeline';
import { MasterPlanYearlyCards } from '../../components/MasterPlanYearlyCards';
import { StudentComplaintChatModal } from '../../components/StudentComplaintChatModal';
import { 
  GraduationCap, 
  BookOpen, 
  FileText, 
  Award, 
  Calendar,
  Sparkles,
  ArrowRight,
  MessageSquare,
  HelpCircle,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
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
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
        <span>Loading student dashboard...</span>
      </div>
    );
  }

  const student = data?.student;
  const timeline = data?.timeline;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#1a2542] to-[#0f172a] border-2 border-gold-500/60 p-6 sm:p-10 text-white shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-gold-500/10 blur-3xl rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gold-500/20 text-gold-300 border border-gold-500/40">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              Continuous Education Monitoring Dept
            </span>
            {/* Student Welcome with Name prominently displayed */}
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-['Noto_Sans_Ethiopic'] flex flex-wrap items-center gap-2">
              <span>{i18n.language === 'am' ? 'እንኳን ደህና መጡ' : 'Welcome,'}</span>
              <span className="text-gold-400">
                {(i18n.language === 'am' 
                  ? (student?.fullNameAmharic || student?.fullName || user?.fullNameAmharic || user?.fullName) 
                  : (student?.fullName || user?.fullName)) || ''}!
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {t('student.dashboard.gradeLevel', { grade: student?.gradeLevel || 4 })} • መለያ ቁጥር (Code): <span className="font-mono font-bold text-gold-300">{student?.studentCode}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/student/report-card"
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-bold text-xs sm:text-sm shadow transition-all active:scale-95"
            >
              <Award className="w-4 h-4" />
              <span>{t('nav.myReportCard')}</span>
            </Link>

            <Link
              to="/student/materials"
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-navy-800/90 hover:bg-navy-800 text-gold-400 border border-gold-500/40 font-bold text-xs sm:text-sm shadow transition-all active:scale-95"
            >
              <FileText className="w-4 h-4 text-gold-400" />
              <span>{t('nav.myMaterials')}</span>
            </Link>

            {/* Requirement 10: Complaint & Chat Trigger */}
            <button
              onClick={() => setComplaintModalOpen(true)}
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white border border-slate-600 font-bold text-xs sm:text-sm shadow transition-all active:scale-95"
            >
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>አቤቱታ / ድጋፍ (Support)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        
        <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-navy-50 dark:bg-slate-800 border border-navy-100 dark:border-slate-700 flex items-center justify-center text-navy-900 dark:text-gold-400 shrink-0">
            <BookOpen className="w-6 h-6 text-gold-600 dark:text-gold-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('student.dashboard.totalCourses')}</span>
            <div className="text-2xl font-black text-navy-900 dark:text-white">{data?.courseCount || 4}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-slate-800 border border-gold-200 dark:border-slate-700 flex items-center justify-center text-gold-700 dark:text-gold-400 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('student.dashboard.totalMaterials')}</span>
            <div className="text-2xl font-black text-navy-900 dark:text-white">{data?.materialsCount || 0}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('student.dashboard.averageScore')}</span>
            <div className="text-2xl font-black text-navy-900 dark:text-white">
              {data?.averageScore !== null && data?.averageScore !== undefined ? `${data.averageScore}%` : 'N/A'}
            </div>
          </div>
        </div>

      </div>

      {/* Requirement 8: Realistic Academic Timeline Progress Bar */}
      {timeline && (
        <AcademicTimeline
          startDate={timeline.startDate}
          midExamDate={timeline.midExamDate}
          finalExamDate={timeline.finalExamDate}
          progressPercentage={timeline.progressPercentage}
          currentPhase={timeline.currentPhase}
        />
      )}

      {/* Student must ONLY see their own grade's schedule and plan (no grade picker tabs/dropdown) */}
      <MasterPlanYearlyCards 
        lockedGrade={student?.gradeLevel || 4} 
        hideGradeSelector={true} 
      />

      {/* Requirement 10: Student Complaint Chat Modal */}
      <StudentComplaintChatModal
        isOpen={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        courses={data?.courses || []}
      />
    </div>
  );
};

export default StudentDashboard;