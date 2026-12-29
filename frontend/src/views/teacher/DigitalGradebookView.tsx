import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { teacherApi } from '../../services/api';
import { formatSectionLabel, hasGrade9Section } from '../../utils/section';
import { 
  BookOpen, 
  Save, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2,
  AlertCircle,
  User,
  Search,
  X
} from 'lucide-react';

interface GradeRow {
  studentId: string;
  studentCode: string;
  fullName: string;
  fullNameAmharic: string;
  gradeLevel: number;
  section?: string | null;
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
  const isAmharic = i18n.language === 'am';

  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [gradeRows, setGradeRows] = useState<GradeRow[]>([]);
  const [loadingCourses, setLoadingCourses] = useState<boolean>(true);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadMyCourses();
  }, []);

  useEffect(() => {
    setSearchQuery('');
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
      setSuccessMsg(isAmharic ? 'ውጤቶች በተሳካ ሁኔታ ተመዝግበዋል!' : 'Grades saved and calculated successfully!');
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
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRows = normalizedQuery
    ? gradeRows.filter(r => {
        const nameEn = (r.fullName || '').toLowerCase();
        const nameAm = (r.fullNameAmharic || '').toLowerCase();
        const code = (r.studentCode || '').toLowerCase();
        const sectionLabel = formatSectionLabel(r.gradeLevel, r.section).toLowerCase();
        return (
          nameEn.includes(normalizedQuery) ||
          nameAm.includes(normalizedQuery) ||
          code.includes(normalizedQuery) ||
          (sectionLabel && sectionLabel.includes(normalizedQuery))
        );
      })
    : gradeRows;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(prev => prev.trim());
    searchInputRef.current?.focus();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <BookOpen className="w-6 h-6 text-[#d4af37]" />
            <span>{t('teacher.gradebook.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl font-['Noto_Sans_Ethiopic']">
            {t('teacher.gradebook.subtitle')}
          </p>
        </div>

        {courses.length > 0 && (
          <button
            onClick={handleSaveAll}
            disabled={saving || loadingStudents || gradeRows.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 disabled:opacity-50 self-stretch sm:self-auto justify-center"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin text-white dark:text-navy-950" /> : <Save className="w-4 h-4 text-[#d4af37] dark:text-navy-950" />}
            <span>{saving ? (isAmharic ? 'በመመዝገብ ላይ...' : 'Saving...') : t('teacher.gradebook.saveAll')}</span>
            {dirtyCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-white/20 dark:bg-navy-900 text-white dark:text-[#d4af37] font-bold">
                {dirtyCount}
              </span>
            )}
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {loadingCourses ? (
        <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
          <span className="font-['Noto_Sans_Ethiopic'] text-sm">
            {isAmharic ? 'ትምህርቶችን በመጫን ላይ...' : 'Loading assigned courses...'}
          </span>
        </div>
      ) : courses.length === 0 ? (
        /* Empty State */
        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-6 sm:p-8 text-center max-w-xl mx-auto shadow-sm my-8">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center mx-auto mb-3 text-amber-700 dark:text-amber-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5 font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'ምንም የተመደበልዎት ትምህርት የለም' : 'No Assigned Courses Found'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'እባክዎ አድሚኑን ያነጋግሩ።' : 'Please contact the administrator.'}
          </p>
        </div>
      ) : (
        <>
          {/* Course Selector Dropdown */}
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
              <label className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 whitespace-nowrap font-['Noto_Sans_Ethiopic']">
                <BookOpen className="w-4 h-4 text-[#d4af37]" />
                <span>{isAmharic ? 'የተመደቡልዎት ትምህርቶች:' : 'Assigned Courses:'}</span>
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full sm:w-80 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.gradeLevel}ኛ ክፍል - {c.code}: {isAmharic ? c.nameAmharic : c.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedCourse && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  {selectedCourse.gradeLevel}ኛ ክፍል
                </div>
                {selectedCourse.duration && (
                  <div className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>ቆይታ፡ {selectedCourse.duration}</span>
                  </div>
                )}
                {selectedCourse.startDateEthiopic && (
                  <div className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                    <span>መጀመሪያ፡ <strong className="text-slate-900 dark:text-white">{selectedCourse.startDateEthiopic}</strong></span>
                    <span>•</span>
                    <span>Mid: <strong className="text-amber-600 dark:text-amber-400">{selectedCourse.midExamDateEthiopic}</strong></span>
                    <span>•</span>
                    <span>Final: <strong className="text-emerald-600 dark:text-emerald-400">{selectedCourse.finalExamDateEthiopic}</strong></span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dynamic Data Grid / Mobile Cards */}
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 space-y-3 font-['Noto_Sans_Ethiopic']">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
                <span className="italic">{t('teacher.gradebook.autoCalcNote')}</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  {normalizedQuery ? (
                    <>
                      {isAmharic ? 'ውጤቶች:' : 'Showing:'}{' '}
                      <span className="font-mono font-bold text-[#d4af37] ml-1">{filteredRows.length}</span>
                      <span className="mx-1 text-slate-400">/</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{gradeRows.length}</span>
                    </>
                  ) : (
                    <>
                      {isAmharic ? 'ጠቅላላ የተመዘገቡ ተማሪዎች:' : 'Total Enrolled Students:'}{' '}
                      <span className="font-mono font-bold text-slate-900 dark:text-white ml-1">{gradeRows.length}</span>
                    </>
                  )}
                </span>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:max-w-md">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('teacher.gradebook.searchPlaceholder')}
                    aria-label={t('teacher.gradebook.searchPlaceholder')}
                    className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 transition-colors"
                      aria-label={t('teacher.gradebook.clearSearch')}
                      title={t('teacher.gradebook.clearSearch')}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 text-xs sm:text-sm font-semibold shadow-sm transition-colors duration-150 shrink-0"
                >
                  <Search className="w-4 h-4 text-[#d4af37] dark:text-navy-950" />
                  <span>{t('teacher.gradebook.searchBtn')}</span>
                </button>
              </form>
            </div>

            {loadingStudents ? (
              <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
                <span className="font-['Noto_Sans_Ethiopic'] text-sm">
                  {isAmharic ? 'የተማሪዎችን ውጤት መረጃ በመጫን ላይ...' : 'Loading gradebook data...'}
                </span>
              </div>
            ) : gradeRows.length === 0 ? (
              <div className="py-16 text-center text-slate-400 font-medium text-xs sm:text-sm font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'በዚህ ክፍል ውስጥ የተመዘገበ ተማሪ አልተገኘም' : 'No students found enrolled for this course.'}
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="py-16 text-center text-slate-400 font-medium text-xs sm:text-sm font-['Noto_Sans_Ethiopic'] space-y-3">
                <Search className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-600" />
                <p>{t('teacher.gradebook.noSearchResults', { query: searchQuery.trim() })}</p>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t('teacher.gradebook.clearSearch')}</span>
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Cards View (< 768px screens) */}
                <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800 p-3 sm:p-4 space-y-4">
                  {filteredRows.map((row) => (
                    <div 
                      key={row.studentId}
                      className={`p-4 rounded-xl border transition-colors ${
                        row.isDirty 
                          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800' 
                          : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {/* Student Info Bar */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                              {isAmharic ? row.fullNameAmharic : row.fullName}
                            </h4>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-mono font-medium text-slate-400">
                                {row.studentCode}
                              </span>
                              {hasGrade9Section(row.gradeLevel, row.section) && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                                  {formatSectionLabel(row.gradeLevel, row.section)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {row.passStatus === 'PASSED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              {isAmharic ? 'አልፏል' : 'Passed'}
                            </span>
                          ) : row.passStatus === 'FAILED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                              <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                              {isAmharic ? 'ወድቋል' : 'Failed'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {isAmharic ? 'በመጠባበቅ ላይ' : 'Pending'}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Touch-Friendly Inputs Grid (min-h-[44px]) */}
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                            {isAmharic ? 'አጋማሽ ፈተና (40%)' : 'Mid Exam (40%)'}
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="40"
                            step="0.5"
                            value={row.midMark ?? ''}
                            onChange={(e) => handleMarkChange(row.studentId, 'midMark', e.target.value)}
                            placeholder="0 - 40"
                            className="w-full min-h-[44px] px-3 text-center font-mono font-bold text-sm text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] bg-white dark:bg-slate-900 transition-colors shadow-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                            {isAmharic ? 'የማጠቃለያ ፈተና (60%)' : 'Final Exam (60%)'}
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="60"
                            step="0.5"
                            value={row.finalMark ?? ''}
                            onChange={(e) => handleMarkChange(row.studentId, 'finalMark', e.target.value)}
                            placeholder="0 - 60"
                            className="w-full min-h-[44px] px-3 text-center font-mono font-bold text-sm text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] bg-white dark:bg-slate-900 transition-colors shadow-sm"
                          />
                        </div>
                      </div>

                      {/* Total Score bar */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-medium font-['Noto_Sans_Ethiopic']">
                          {isAmharic ? 'ጠቅላላ ውጤት:' : 'Total Score:'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg font-mono font-bold text-xs ${
                          row.totalScore !== null
                            ? row.totalScore >= 50
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}>
                          {row.totalScore !== null ? `${row.totalScore}%` : '-'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop / Tablet Table View (>= 768px screens) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm min-w-[650px]">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3">{t('teacher.gradebook.colCode')}</th>
                        <th className="px-4 py-3">{t('teacher.gradebook.colName')}</th>
                        <th className="px-4 py-3 w-32 text-center">{t('teacher.gradebook.colMid')}</th>
                        <th className="px-4 py-3 w-32 text-center">{t('teacher.gradebook.colFinal')}</th>
                        <th className="px-4 py-3 w-32 text-center">{t('teacher.gradebook.colTotal')}</th>
                        <th className="px-4 py-3 text-center">{t('teacher.gradebook.colStatus')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredRows.map((row) => (
                        <tr 
                          key={row.studentId} 
                          className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                            row.isDirty ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                          }`}
                        >
                          <td className="px-4 py-3 font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span>{row.studentCode}</span>
                              {hasGrade9Section(row.gradeLevel, row.section) && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                                  {formatSectionLabel(row.gradeLevel, row.section)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm font-['Noto_Sans_Ethiopic']">
                              {isAmharic ? row.fullNameAmharic : row.fullName}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {row.fullName}
                            </div>
                          </td>

                          {/* Editable Mid Mark Input (0-40) */}
                          <td className="px-4 py-3 text-center">
                            <div className="relative inline-block w-24">
                              <input
                                type="number"
                                min="0"
                                max="40"
                                step="0.5"
                                value={row.midMark ?? ''}
                                onChange={(e) => handleMarkChange(row.studentId, 'midMark', e.target.value)}
                                placeholder="0-40"
                                className="w-full min-h-[38px] px-2 py-1 text-center font-mono font-bold text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] bg-white dark:bg-slate-900 shadow-sm transition-colors text-xs sm:text-sm"
                              />
                            </div>
                          </td>

                          {/* Editable Final Mark Input (0-60) */}
                          <td className="px-4 py-3 text-center">
                            <div className="relative inline-block w-24">
                              <input
                                type="number"
                                min="0"
                                max="60"
                                step="0.5"
                                value={row.finalMark ?? ''}
                                onChange={(e) => handleMarkChange(row.studentId, 'finalMark', e.target.value)}
                                placeholder="0-60"
                                className="w-full min-h-[38px] px-2 py-1 text-center font-mono font-bold text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] bg-white dark:bg-slate-900 shadow-sm transition-colors text-xs sm:text-sm"
                              />
                            </div>
                          </td>

                          {/* Dynamic Total Score Column */}
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-2.5 py-1 rounded-lg font-mono font-bold text-xs sm:text-sm shadow-sm ${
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
                          <td className="px-4 py-3 text-center">
                            {row.passStatus === 'PASSED' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                {isAmharic ? 'አልፏል' : 'Passed'}
                              </span>
                            ) : row.passStatus === 'FAILED' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                                <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                                {isAmharic ? 'ወድቋል' : 'Failed'}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {isAmharic ? 'በመጠባበቅ ላይ' : 'Pending'}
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

          {/* Sticky Bottom Bar for Mobile Save */}
          <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40">
            <button
              onClick={handleSaveAll}
              disabled={saving || loadingStudents || gradeRows.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-[#101726] text-white dark:text-[#d4af37] font-semibold text-xs sm:text-sm shadow-lg border border-slate-700 dark:border-slate-800 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin text-white dark:text-[#d4af37]" /> : <Save className="w-4 h-4 text-[#d4af37]" />}
              <span>{saving ? (isAmharic ? 'በመመዝገብ ላይ...' : 'Saving...') : (isAmharic ? 'ሁሉንም ውጤቶች መዝግብ' : 'Save All Grades')}</span>
              {dirtyCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#d4af37] text-slate-900 font-bold">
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
