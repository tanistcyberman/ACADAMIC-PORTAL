import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { studentApi, adminApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StudentCertificateModal } from '../../components/StudentCertificateModal';
import { formatSectionLabel, hasGrade9Section } from '../../utils/section';
import churchLogo from '../../assets/logo.jpg';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Printer, 
  BookOpen, 
  Loader2,
  AlertCircle,
  RefreshCw,
  User,
  GraduationCap
} from 'lucide-react';

export const GradeReportCard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  const { user } = useAuth();
  
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [certificateOpen, setCertificateOpen] = useState<boolean>(false);
  
  // Admin/Teacher student selection support
  const isStaff = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const [availableStudents, setAvailableStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  useEffect(() => {
    if (isStaff) {
      loadStudentsList();
    }
  }, [isStaff]);

  useEffect(() => {
    loadReport(selectedStudentId || user?.studentId);
  }, [user, selectedStudentId]);

  const loadStudentsList = async () => {
    try {
      const list = await adminApi.getStudents();
      if (Array.isArray(list) && list.length > 0) {
        setAvailableStudents(list);
        if (!selectedStudentId && !user?.studentId) {
          setSelectedStudentId(list[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load students list for staff selector', e);
    }
  };

  const loadReport = async (targetId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentApi.getReportCard(targetId || undefined);
      setReport(res);
    } catch (err: any) {
      console.error('Error loading report card', err);
      setError(
        err?.response?.data?.message ||
        (isAmharic 
          ? 'የተማሪውን የውጤት መግለጫ ካርድ መጫን አልተቻለም። እባክዎ እንደገና ይሞክሩ።' 
          : 'Failed to load student grade report card. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
        <span className="font-['Noto_Sans_Ethiopic'] text-sm">
          {isAmharic ? 'የግል ውጤት መግለጫ ካርድ በመጫን ላይ...' : 'Loading official grade report card...'}
        </span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'የውጤት መግለጫ ካርድ አልተገኘም' : 'Report Card Not Found'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic'] max-w-md mx-auto">
            {error || (isAmharic ? 'የተማሪው መረጃ ወይም ውጤት በስርዓቱ ውስጥ እስካሁን አልተመዘገበም።' : 'No student record or grade evaluation found.')}
          </p>
          <div className="pt-2">
            <button
              onClick={() => loadReport(selectedStudentId || user?.studentId)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isAmharic ? 'እንደገና ሞክር' : 'Retry'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const student = report.student;
  const entries = report.entries || [];
  const isEligibleForCertificate = (report.averageScore !== null && report.averageScore >= 50) || report.overallStatus === 'PASSED' || student?.status === 'PROMOTED';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Staff Student Selector Bar */}
      {isStaff && availableStudents.length > 0 && (
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-['Noto_Sans_Ethiopic']">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <GraduationCap className="w-4 h-4 text-[#d4af37]" />
            <span>{isAmharic ? 'የተማሪ ሪፖርት መምረጫ (አስተዳዳሪ/መምህር):' : 'Select Student (Admin/Teacher View):'}</span>
          </div>
          <select
            value={selectedStudentId || student?.id || ''}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full sm:w-auto min-w-[240px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40"
          >
            {availableStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.studentCode} — {s.fullNameAmharic || s.fullName} ({s.gradeLevel}ኛ ክፍል{hasGrade9Section(s.gradeLevel, s.section) ? ` • ${formatSectionLabel(s.gradeLevel, s.section)}` : ''})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Title & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <Award className="w-6 h-6 text-[#d4af37]" />
            <span>{t('student.reportCard.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
            {t('student.reportCard.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {isEligibleForCertificate && (
            <button
              onClick={() => setCertificateOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
            >
              <Award className="w-4 h-4" />
              <span>{isAmharic ? 'የምስክር ወረቀት ዕይ / አውርድ' : 'View Certificate'}</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-[#d4af37] text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
          >
            <Printer className="w-4 h-4 text-[#d4af37]" />
            <span>{isAmharic ? 'ሪፖርት አትም' : 'Print Report'}</span>
          </button>
        </div>
      </div>

      {/* Official Certificate Style Report Card Container */}
      <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8 relative overflow-hidden transition-colors">
        
        {/* Top Gold Border Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#d4af37]" />

        {/* Institution Header with Official Logo */}
        <div className="text-center pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
          <img 
            src={churchLogo} 
            alt="እንጦጦ መንበረ ንግሥት ቁስቋም ማርያም ቤ/ክ" 
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-2 ring-[#d4af37]/60 shadow-sm mx-auto mb-3" 
          />
          <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white tracking-wide font-['Noto_Sans_Ethiopic']">
            {t('app.title')}
          </h2>
          <p className="text-xs text-[#d4af37] font-semibold mt-1 font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'የተከታታይ ትምህርት ክትትል ክፍል' : 'Continuous Education Monitoring Department'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-['Noto_Sans_Ethiopic']">
            {t('student.reportCard.academicYear', { year: report?.academicYear || '2026 E.C.' })}
          </p>
        </div>

        {/* Student Profile Info Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 mb-6 text-xs font-['Noto_Sans_Ethiopic']">
          <div>
            <span className="text-slate-400 font-medium block">
              {isAmharic ? 'ሙሉ ስም:' : 'Full Name:'}
            </span>
            <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
              {isAmharic ? (student?.fullNameAmharic || student?.fullName) : student?.fullName}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-medium block">
              {isAmharic ? 'የተማሪ መለያ:' : 'Student Code:'}
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
              {student?.studentCode || '-'}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-medium block">
              {isAmharic ? 'ክፍል:' : 'Grade Level:'}
            </span>
            <div className="inline-flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                {student?.gradeLevel}ኛ ክፍል
              </span>
              {hasGrade9Section(student?.gradeLevel, student?.section) && (
                <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                  {formatSectionLabel(student?.gradeLevel, student?.section)}
                </span>
              )}
            </div>
          </div>

          <div>
            <span className="text-slate-400 font-medium block">
              {isAmharic ? 'የትምህርት ሁኔታ:' : 'Academic Status:'}
            </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm">
              {student?.status === 'PROMOTED' ? (isAmharic ? 'ተላልፏል' : 'Promoted') : (student?.status || 'ACTIVE')}
            </span>
          </div>
        </div>

        {/* Mobile Course Cards (visible on phone screens) */}
        <div className="block sm:hidden space-y-3 mb-6">
          {entries.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs font-['Noto_Sans_Ethiopic']">
              {isAmharic ? 'ምንም የተመዘገቡ ኮርሶች አልተገኙም' : 'No registered courses found.'}
            </div>
          ) : (
            entries.map((item: any, idx: number) => (
              <div 
                key={item.courseId}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-slate-400 block">#{idx + 1} • {item.courseCode}</span>
                    <h4 className="font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic'] truncate">
                      {isAmharic ? item.courseNameAmharic : item.courseName}
                    </h4>
                  </div>
                  <div>
                    {item.passStatus === 'PASSED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{isAmharic ? 'አልፏል' : 'Passed'}</span>
                      </span>
                    ) : item.passStatus === 'FAILED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                        <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                        <span>{isAmharic ? 'ወድቋል' : 'Failed'}</span>
                      </span>
                    ) : item.passStatus === 'MID_ENTERED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        <BookOpen className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        <span>{isAmharic ? 'የአጋማሽ ፈተና ተመዝግቧል' : 'Mid Entered'}</span>
                      </span>
                    ) : item.passStatus === 'FINAL_ENTERED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                        <Award className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                        <span>{isAmharic ? 'የመጨረሻ ፈተና ተመዝግቧል' : 'Final Entered'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{isAmharic ? 'በሂደት ላይ' : 'Pending'}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-['Noto_Sans_Ethiopic']">{isAmharic ? 'የመካከለኛ' : 'Mid (40)'}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.midMark !== null ? `${item.midMark}/40` : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-['Noto_Sans_Ethiopic']">{isAmharic ? 'የመጨረሻ' : 'Final (60)'}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.finalMark !== null ? `${item.finalMark}/60` : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-['Noto_Sans_Ethiopic']">{isAmharic ? 'ድምር' : 'Total (100)'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {item.totalScore !== null ? `${item.totalScore}%` : '-'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Read-only Exam Results Table (Tablet / Desktop) */}
        <div className="hidden sm:block overflow-x-auto mb-6">
          <table className="w-full text-left text-xs sm:text-sm min-w-[550px]">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">{t('student.reportCard.colCourse')}</th>
                <th className="px-4 py-3 text-center">{t('student.reportCard.colMid')}</th>
                <th className="px-4 py-3 text-center">{t('student.reportCard.colFinal')}</th>
                <th className="px-4 py-3 text-center">{t('student.reportCard.colTotal')}</th>
                <th className="px-4 py-3 text-center">{t('student.reportCard.colPassStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-['Noto_Sans_Ethiopic']">
                    {isAmharic ? 'ምንም የተመዘገቡ ኮርሶች አልተገኙም' : 'No registered courses found.'}
                  </td>
                </tr>
              ) : (
                entries.map((item: any, idx: number) => (
                  <tr key={item.courseId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                        {isAmharic ? item.courseNameAmharic : item.courseName}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">{item.courseCode}</span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {item.midMark !== null ? `${item.midMark} / 40` : '-'}
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {item.finalMark !== null ? `${item.finalMark} / 60` : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-white tabular-nums">
                        {item.totalScore !== null ? `${item.totalScore}%` : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.passStatus === 'PASSED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          {isAmharic ? 'አልፏል' : 'Passed'}
                        </span>
                      ) : item.passStatus === 'FAILED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          {isAmharic ? 'ወድቋል' : 'Failed'}
                        </span>
                      ) : item.passStatus === 'MID_ENTERED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                          <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          {isAmharic ? 'የአጋማሽ ፈተና ተመዝግቧል' : 'Mid Entered'}
                        </span>
                      ) : item.passStatus === 'FINAL_ENTERED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                          <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          {isAmharic ? 'የመጨረሻ ፈተና ተመዝግቧል' : 'Final Entered'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {isAmharic ? 'በሂደት ላይ' : 'Pending'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Final Cumulative Summary Footer */}
        <div className="p-4 sm:p-6 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-['Noto_Sans_Ethiopic']">
          <div>
            <span className="text-xs text-[#d4af37] font-semibold block">
              {t('student.reportCard.overallAvg')}
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums mt-0.5">
              {report?.averageScore !== null ? `${report.averageScore}%` : 'N/A'}
            </div>
          </div>

          <div className="sm:text-right">
            <span className="text-xs text-[#d4af37] font-semibold block">
              {t('student.reportCard.overallResult')}
            </span>
            <div className="mt-1">
              {report?.overallStatus === 'PASSED' ? (
                <span className="px-3.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold text-xs sm:text-sm">
                  {isAmharic ? 'አልፏል' : 'Passed'}
                </span>
              ) : report?.overallStatus === 'FAILED' ? (
                <span className="px-3.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold text-xs sm:text-sm">
                  {isAmharic ? 'ወድቋል' : 'Failed'}
                </span>
              ) : report?.overallStatus === 'MID_ENTERED' ? (
                <span className="px-3.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-semibold text-xs sm:text-sm">
                  {isAmharic ? 'የአጋማሽ ፈተና ተመዝግቧል' : 'Mid Exams Entered'}
                </span>
              ) : report?.overallStatus === 'FINAL_ENTERED' ? (
                <span className="px-3.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold text-xs sm:text-sm">
                  {isAmharic ? 'የመጨረሻ ፈተና ተመዝግቧል' : 'Final Exams Entered'}
                </span>
              ) : (
                <span className="px-3.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm">
                  {isAmharic ? 'በሂደት ላይ' : 'Pending'}
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Certificate Modal */}
      {student && (
        <StudentCertificateModal
          isOpen={certificateOpen}
          onClose={() => setCertificateOpen(false)}
          student={student}
          averageScore={report?.averageScore || 0}
          academicYear={report?.academicYear}
        />
      )}
    </div>
  );
};

export default GradeReportCard;
