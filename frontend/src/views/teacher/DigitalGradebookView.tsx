import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { teacherApi } from '../../services/api';
import { 
  BookOpen, 
  Save, 
  CheckCircle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar,
  Loader2,
  AlertCircle,
  User
} from 'lucide-react';

interface GradeRow {
  studentId: string;
  studentCode: string;
  fullName: string;
  fullNameAmharic: string;
  gradeLevel: number;
  courseId: string;
  academicYear: string;
  midMark: number | string | null;
  finalMark: number | string | null;
  totalScore: number | null;
  passStatus: string;
  isDirty?: boolean;
}

export const DigitalGradebookView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [gradeRows, setGradeRows] = useState<GradeRow[]>([]);
  const [loadingCourses, setLoadingCourses] = useState<boolean>(true);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadMyCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseStudents(selectedCourseId);
    } else {
      setGradeRows([]);
    }
  }, [selectedCourseId]);

  const loadMyCourses = async () => {
    setLoadingCourses(true);
    try {
      // Strictly fetch courses assigned to this authenticated teacher
      const myCourses = await teacherApi.getMyCourses();
      setCourses(myCourses || []);
      if (myCourses && myCourses.length > 0) {
        setSelectedCourseId(myCourses[0].id);
      } else {
        setSelectedCourseId('');
      }
    } catch (err) {
      console.error('Error fetching teacher assigned courses', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  const loadCourseStudents = async (courseId: string) => {
    setLoadingStudents(true);
    try {
      // Load students enrolled in this specific course's grade level
      const rows = await teacherApi.getCourseStudents(courseId);
      setGradeRows(rows.map((r: any) => ({ ...r, isDirty: false })));
    } catch (err) {
      console.error('Error loading students for course', err);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleMarkChange = (studentId: string, field: 'midMark' | 'finalMark', valStr: string) => {
    setGradeRows(prev => prev.map(row => {
      if (row.studentId !== studentId) return row;

      let numVal: number | null = null;
      if (valStr.trim() !== '') {
        const parsed = parseFloat(valStr);
        if (!isNaN(parsed)) {
          // Boundary validation
          if (field === 'midMark') {
            numVal = Math.min(40, Math.max(0, parsed));
          } else {
            numVal = Math.min(60, Math.max(0, parsed));
          }
        }
      }

      const updatedRow = {
        ...row,
        [field]: numVal,
        isDirty: true
      };

      // Dynamic computation of Total Score and Pass Status
      const mid = field === 'midMark' ? numVal : (typeof row.midMark === 'number' ? row.midMark : null);
      const final = field === 'finalMark' ? numVal : (typeof row.finalMark === 'number' ? row.finalMark : null);

      if (mid !== null && final !== null) {
        const total = Math.round((mid + final) * 100) / 100;
        updatedRow.totalScore = total;
        updatedRow.passStatus = total >= 50.0 ? 'PASSED' : 'FAILED';
      } else {
        updatedRow.totalScore = null;
        updatedRow.passStatus = 'PENDING';
      }

      return updatedRow;
    }));
  };

  const handleSaveAll = async () => {
    if (!selectedCourseId) return;
    setSaving(true);
    setSuccessMsg(null);
    try {
      const payload = gradeRows.map(r => ({
        studentId: r.studentId,
        courseId: selectedCourseId,
        academicYear: r.academicYear || '2026 E.C.',
        midMark: typeof r.midMark === 'number' ? r.midMark : null,
        finalMark: typeof r.finalMark === 'number' ? r.finalMark : null
      }));

      await teacherApi.batchUpdateGrades(payload);
      setSuccessMsg('ውጤቶች በተሳካ ሁኔታ ተመዝግበዋል! (All grades saved and computed successfully)');
      setGradeRows(prev => prev.map(r => ({ ...r, isDirty: false })));
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error saving gradebook');
    } finally {
      setSaving(false);
    }
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const dirtyCount = gradeRows.filter(r => r.isDirty).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Title & Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white tracking-tight flex items-center gap-3">
            <BookOpen className="w-7 h-7 sm:w-8 sm:h-8 text-gold-500" />
            {t('teacher.gradebook.title')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            {t('teacher.gradebook.subtitle')}
          </p>
        </div>

        {courses.length > 0 && (
          <button
            onClick={handleSaveAll}
            disabled={saving || loadingStudents || gradeRows.length === 0}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-600 text-gold-400 dark:text-navy-950 font-extrabold text-sm shadow-md transition-all disabled:opacity-50 self-stretch sm:self-auto justify-center active:scale-95"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin text-gold-400 dark:text-navy-950" /> : <Save className="w-4 h-4 text-gold-500 dark:text-navy-950" />}
            <span>{saving ? 'በመመዝገብ ላይ...' : t('teacher.gradebook.saveAll')}</span>
            {dirtyCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-gold-400/20 text-gold-300 dark:bg-navy-900 dark:text-gold-400 font-bold">
                {dirtyCount}
              </span>
            )}
          </button>
        )}
      </div>

      {successMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2.5 shadow-sm animate-in fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {loadingCourses ? (
        <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
          <span>ትምህርቶችን በመጫን ላይ... (Loading assigned courses...)</span>
        </div>
      ) : courses.length === 0 ? (
        /* Empty State Required by Spec */
        <div className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-200/80 dark:border-amber-800/60 rounded-3xl p-8 text-center max-w-2xl mx-auto shadow-sm my-10">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center mx-auto mb-4 text-amber-700 dark:text-amber-400">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-amber-900 dark:text-amber-300 mb-2 font-['Noto_Sans_Ethiopic']">
            ምንም የተመደበልዎት ትምህርት የለም። እባክዎ አድሚኑን ያነጋግሩ።
          </h2>
          <p className="text-sm text-amber-700 dark:text-amber-400">
            You have no assigned courses. Please contact the administrator.
          </p>
        </div>
      ) : (
        <>
          {/* Course Selector Dropdown (ትምህርት ይምረጡ) */}
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
              <label className="text-xs sm:text-sm font-bold text-navy-900 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap">
                <BookOpen className="w-4 h-4 text-gold-600" />
                የተመደቡልዎት ትምህርቶች (My Assigned Courses):
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full sm:w-80 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-navy-900 dark:text-slate-100 transition-colors"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.gradeLevel}ኛ ክፍል - {c.code}: {i18n.language === 'am' ? c.nameAmharic : c.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedCourse && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-navy-50 dark:bg-slate-800 text-navy-900 dark:text-gold-400 border border-navy-100 dark:border-slate-700">
                  ክፍል፡ {selectedCourse.gradeLevel}ኛ ክፍል (1 ክፍል ብቻ)
                </div>
                {selectedCourse.duration && (
                  <div className="text-xs font-medium px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold-500" />
                    <span>ቆይታ፡ {selectedCourse.duration}</span>
                  </div>
                )}
                {selectedCourse.startDateEthiopic && (
                  <div className="text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-gold-50/60 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-gold-200/60 dark:border-slate-700 flex items-center gap-2">
                    <span>መጀመሪያ፡ <strong className="text-navy-900 dark:text-white">{selectedCourse.startDateEthiopic}</strong></span>
                    <span>•</span>
                    <span>Mid: <strong className="text-amber-600 dark:text-amber-400">{selectedCourse.midExamDateEthiopic}</strong></span>
                    <span>•</span>
                    <span>Final: <strong className="text-emerald-600 dark:text-emerald-400">{selectedCourse.finalExamDateEthiopic}</strong></span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dynamic Data Grid / Mobile Cards (Requirement 3: Phone priority) */}
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
            <div className="p-4 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
              <span className="italic">{t('teacher.gradebook.autoCalcNote')}</span>
              <span className="font-semibold text-navy-900 dark:text-slate-200">
                ጠቅላላ የተመዘገቡ ተማሪዎች: {gradeRows.length}
              </span>
            </div>

            {loadingStudents ? (
              <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
                <span>የተማሪዎችን ውጤት መረጃ በመጫን ላይ...</span>
              </div>
            ) : gradeRows.length === 0 ? (
              <div className="py-20 text-center text-slate-400 font-medium">
                በዚህ ክፍል ውስጥ የተመዘገበ ተማሪ አልተገኘም (No students found enrolled).
              </div>
            ) : (
              <>
                {/* Mobile Cards View (< 768px screens) */}
                <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800 p-2 sm:p-4 space-y-4">
                  {gradeRows.map((row) => (
                    <div 
                      key={row.studentId}
                      className={`p-4 rounded-2xl border transition-all ${
                        row.isDirty 
                          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800' 
                          : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {/* Student Info Bar */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-xl bg-navy-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-gold-500 font-bold shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                              {i18n.language === 'am' ? row.fullNameAmharic : row.fullName}
                            </h4>
                            <span className="text-[11px] font-mono font-semibold text-slate-400">
                              {row.studentCode}
                            </span>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {row.passStatus === 'PASSED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> አልፏል
                            </span>
                          ) : row.passStatus === 'FAILED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                              <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" /> ወድቋል
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              <Clock className="w-3 h-3 text-slate-400" /> በመጠባበቅ ላይ
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Touch-Friendly Inputs Grid (min-h-[44px]) */}
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            የአጋማሽ ፈተና / Mid (40%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="40"
                            step="0.5"
                            value={row.midMark ?? ''}
                            onChange={(e) => handleMarkChange(row.studentId, 'midMark', e.target.value)}
                            placeholder="0 - 40"
                            className="w-full min-h-[44px] px-3 text-center font-bold text-base text-navy-900 dark:text-white rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-white dark:bg-slate-900 shadow-inner"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            የማጠቃለያ / Final (60%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="60"
                            step="0.5"
                            value={row.finalMark ?? ''}
                            onChange={(e) => handleMarkChange(row.studentId, 'finalMark', e.target.value)}
                            placeholder="0 - 60"
                            className="w-full min-h-[44px] px-3 text-center font-bold text-base text-navy-900 dark:text-white rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-white dark:bg-slate-900 shadow-inner"
                          />
                        </div>
                      </div>

                      {/* Total Score bar */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">ጠቅላላ ውጤት (Total Score):</span>
                        <span className={`px-3 py-1 rounded-xl font-black text-sm ${
                          row.totalScore !== null
                            ? row.totalScore >= 50
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}>
                          {row.totalScore !== null ? `${row.totalScore}%` : '-'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop / Tablet Table View (>= 768px screens) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[650px]">
                    <thead className="bg-[#0f172a] text-slate-200 text-xs uppercase font-bold border-b border-navy-800">
                      <tr>
                        <th className="px-5 py-3.5">{t('teacher.gradebook.colCode')}</th>
                        <th className="px-5 py-3.5">{t('teacher.gradebook.colName')}</th>
                        <th className="px-5 py-3.5 w-36 text-center">{t('teacher.gradebook.colMid')} (40%)</th>
                        <th className="px-5 py-3.5 w-36 text-center">{t('teacher.gradebook.colFinal')} (60%)</th>
                        <th className="px-5 py-3.5 w-36 text-center">{t('teacher.gradebook.colTotal')}</th>
                        <th className="px-5 py-3.5 text-center">{t('teacher.gradebook.colStatus')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {gradeRows.map((row) => (
                        <tr 
                          key={row.studentId} 
                          className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                            row.isDirty ? 'bg-amber-50/30 dark:bg-amber-950/20' : ''
                          }`}
                        >
                          <td className="px-5 py-4 font-mono font-bold text-navy-900 dark:text-gold-400 text-xs">
                            {row.studentCode}
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-bold text-navy-900 dark:text-white text-sm font-['Noto_Sans_Ethiopic']">
                              {i18n.language === 'am' ? row.fullNameAmharic : row.fullName}
                            </div>
                            <div className="text-xs text-slate-400">
                              {row.fullName}
                            </div>
                          </td>

                          {/* Editable Mid Mark Input (0-40) */}
                          <td className="px-5 py-4 text-center">
                            <div className="relative inline-block w-28">
                              <input
                                type="number"
                                min="0"
                                max="40"
                                step="0.5"
                                value={row.midMark ?? ''}
                                onChange={(e) => handleMarkChange(row.studentId, 'midMark', e.target.value)}
                                placeholder="0-40"
                                className="w-full min-h-[44px] px-3 py-1.5 text-center font-bold text-navy-900 dark:text-white rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-white dark:bg-slate-900 shadow-inner"
                              />
                            </div>
                          </td>

                          {/* Editable Final Mark Input (0-60) */}
                          <td className="px-5 py-4 text-center">
                            <div className="relative inline-block w-28">
                              <input
                                type="number"
                                min="0"
                                max="60"
                                step="0.5"
                                value={row.finalMark ?? ''}
                                onChange={(e) => handleMarkChange(row.studentId, 'finalMark', e.target.value)}
                                placeholder="0-60"
                                className="w-full min-h-[44px] px-3 py-1.5 text-center font-bold text-navy-900 dark:text-white rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-white dark:bg-slate-900 shadow-inner"
                              />
                            </div>
                          </td>

                          {/* Dynamic Total Score Column */}
                          <td className="px-5 py-4 text-center">
                            <span className={`inline-block px-3 py-1.5 rounded-xl font-extrabold text-sm shadow-sm ${
                              row.totalScore !== null
                                ? row.totalScore >= 50
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                            }`}>
                              {row.totalScore !== null ? `${row.totalScore}%` : '-'}
                            </span>
                          </td>

                          {/* Dynamic Status Badge */}
                          <td className="px-5 py-4 text-center">
                            {row.passStatus === 'PASSED' ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> አልፏል (Passed)
                              </span>
                            ) : row.passStatus === 'FAILED' ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                                <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> ወድቋል (Failed)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                <Clock className="w-3.5 h-3.5 text-slate-400" /> በመጠባበቅ ላይ
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Sticky Bottom Bar for Mobile Save (Requirement 3 & 6) */}
          <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40">
            <button
              onClick={handleSaveAll}
              disabled={saving || loadingStudents || gradeRows.length === 0}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#0f172a] text-gold-400 font-extrabold text-sm shadow-2xl border-2 border-gold-500/60 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin text-gold-400" /> : <Save className="w-4 h-4 text-gold-400" />}
              <span>{saving ? 'በመመዝገብ ላይ...' : 'ሁሉንም ውጤቶች መዝግብ (Save All Grades)'}</span>
              {dirtyCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-gold-400 text-navy-950 font-black">
                  {dirtyCount}
                </span>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DigitalGradebookView;