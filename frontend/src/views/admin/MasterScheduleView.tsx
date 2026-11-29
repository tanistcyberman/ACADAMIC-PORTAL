import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../services/api';
import { MasterPlanYearlyCards } from '../../components/MasterPlanYearlyCards';
import { 
  Calendar, 
  Save, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Layers, 
  UserCheck, 
  Loader2,
  Users,
  Plus,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Database,
  Info,
  Send,
  X
} from 'lucide-react';

export const MasterScheduleView: React.FC = () => {
  const { t, i18n } = useTranslation();
  
  // Navigation sub-tab
  const [activeTab, setActiveTab] = useState<'SCHEDULE' | 'YEARLY_CARDS' | 'TEACHERS_DB' | 'COMPLAINTS'>('SCHEDULE');

  // Master Schedule State
  const [selectedGrade, setSelectedGrade] = useState<number>(4);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<{ [courseId: string]: any }>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [savingCourseId, setSavingCourseId] = useState<string | null>(null);
  const [assigningCourseId, setAssigningCourseId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Teacher Creation Modal & Form State
  const [showAddTeacherModal, setShowAddTeacherModal] = useState<boolean>(false);
  const [newUsername, setNewUsername] = useState<string>('');
  const [newFullName, setNewFullName] = useState<string>('');
  const [newFullNameAmharic, setNewFullNameAmharic] = useState<string>('');
  const [newPhoneNumber, setNewPhoneNumber] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [creatingTeacher, setCreatingTeacher] = useState<boolean>(false);
  const [teacherCreateError, setTeacherCreateError] = useState<string | null>(null);

  // Complaints State
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState<boolean>(false);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [submittingReply, setSubmittingReply] = useState<boolean>(false);

  useEffect(() => {
    loadInitialData();
  }, [selectedGrade]);

  useEffect(() => {
    if (activeTab === 'COMPLAINTS') {
      loadComplaints();
    }
    if (activeTab === 'TEACHERS_DB') {
      loadAllCoursesForAdmin();
    }
  }, [activeTab]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [crs, sched, teacherList] = await Promise.all([
        adminApi.getCourses(selectedGrade),
        adminApi.getSchedule(selectedGrade),
        adminApi.getTeachers()
      ]);
      setCourses(crs);
      setTeachers(teacherList || []);

      const map: { [courseId: string]: any } = {};
      sched.forEach((s: any) => {
        map[s.courseId] = {
          id: s.id,
          startDate: s.startDate ? new Date(s.startDate).toISOString().split('T')[0] : '2026-09-15',
          midExamDate: s.midExamDate ? new Date(s.midExamDate).toISOString().split('T')[0] : '2026-11-20',
          finalExamDate: s.finalExamDate ? new Date(s.finalExamDate).toISOString().split('T')[0] : '2027-01-15',
          academicYear: s.academicYear || '2026 E.C.',
          semester: s.semester || 'Term 1'
        };
      });

      // Populate default empty inputs for courses without schedule yet
      crs.forEach((c: any) => {
        if (!map[c.id]) {
          map[c.id] = {
            startDate: '2026-09-15',
            midExamDate: '2026-11-20',
            finalExamDate: '2027-01-15',
            academicYear: '2026 E.C.',
            semester: 'Term 1'
          };
        }
      });

      setSchedules(map);
    } catch (err: any) {
      console.error('Failed to load schedule data', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAllCoursesForAdmin = async () => {
    try {
      const list = await adminApi.getCourses();
      setAllCourses(list || []);
    } catch (e) {
      console.error('Error fetching all courses', e);
    }
  };

  const loadComplaints = async () => {
    setLoadingComplaints(true);
    try {
      const res = await adminApi.getComplaints();
      setComplaints(res || []);
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoadingComplaints(false);
    }
  };

  const handleDateChange = (courseId: string, field: string, value: string) => {
    setSchedules(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        [field]: value
      }
    }));
  };

  const handleSave = async (courseId: string) => {
    setSavingCourseId(courseId);
    setNotification(null);
    try {
      const data = schedules[courseId];
      await adminApi.saveSchedule({
        id: data.id,
        courseId,
        gradeLevel: selectedGrade,
        academicYear: data.academicYear || '2026 E.C.',
        semester: data.semester || 'Term 1',
        startDate: data.startDate,
        midExamDate: data.midExamDate,
        finalExamDate: data.finalExamDate
      });
      setNotification(`${t('admin.schedule.savedSuccess')}`);
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error saving schedule');
    } finally {
      setSavingCourseId(null);
    }
  };

  const handleAssignTeacher = async (courseId: string, teacherId: string) => {
    setAssigningCourseId(courseId);
    try {
      const val = teacherId === '' ? null : teacherId;
      await adminApi.assignTeacher(courseId, val);
      setCourses(prev => prev.map(c => c.id === courseId ? { ...c, assignedTeacherId: val } : c));
      setAllCourses(prev => prev.map(c => c.id === courseId ? { ...c, assignedTeacherId: val } : c));
      setNotification('መምህሩ ለኮርሱ በተሳካ ሁኔታ ተመድቧል! (Teacher assigned successfully)');
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to assign teacher');
    } finally {
      setAssigningCourseId(null);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newFullName.trim() || !newPassword.trim() || !newPhoneNumber.trim()) {
      setTeacherCreateError('እባክዎ የተጠቃሚ ስም፣ ሙሉ ስም፣ ስልክ ቁጥር እና የይለፍ ቃል ያስገቡ');
      return;
    }

    setCreatingTeacher(true);
    setTeacherCreateError(null);
    try {
      await adminApi.createTeacher({
        username: newUsername.trim(),
        fullName: newFullName.trim(),
        fullNameAmharic: newFullNameAmharic.trim() || newFullName.trim(),
        phoneNumber: newPhoneNumber.trim(),
        password: newPassword,
        courseIds: selectedCourseIds
      });

      setNotification('አዲሱ መምህር በተሳካ ሁኔታ ተመዝግቧል! (Teacher registered successfully)');
      setShowAddTeacherModal(false);
      setNewUsername('');
      setNewFullName('');
      setNewFullNameAmharic('');
      setNewPhoneNumber('');
      setNewPassword('');
      setSelectedCourseIds([]);
      // Reload teachers
      const updated = await adminApi.getTeachers();
      setTeachers(updated || []);
      loadInitialData();
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      setTeacherCreateError(err?.response?.data?.message || 'መምህር መመዝገብ አልተቻለም');
    } finally {
      setCreatingTeacher(false);
    }
  };

  const toggleCourseSelection = (courseId: string) => {
    setSelectedCourseIds(prev => 
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
  };

  const handleReplySubmit = async (complaintId: string) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    try {
      await adminApi.replyComplaint(complaintId, replyText.trim());
      setReplyingId(null);
      setReplyText('');
      setNotification('የአቤቱታው ምላሽ በተሳካ ሁኔታ ለተማሪው ተልኳል! (Reply sent successfully)');
      loadComplaints();
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error submitting reply');
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Navigation Sub-Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white tracking-tight flex items-center gap-3">
            <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-gold-500" />
            የአስተዳደር ማዕከል (Admin Control Center)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl">
            የትምህርት መርሃ-ግብር፣ የመምህራን ምደባ፣ አመታዊ ካርዶች እና የተማሪዎች አቤቱታዎች ማስተባበሪያ
          </p>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveTab('SCHEDULE')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'SCHEDULE'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>መርሃ-ግብር (Schedule)</span>
          </button>

          <button
            onClick={() => setActiveTab('YEARLY_CARDS')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'YEARLY_CARDS'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>አመታዊ ካርዶች (Cards)</span>
          </button>

          <button
            onClick={() => setActiveTab('TEACHERS_DB')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'TEACHERS_DB'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>መምህራንና ዳታቤዝ (Teachers & DB)</span>
          </button>

          <button
            onClick={() => setActiveTab('COMPLAINTS')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'COMPLAINTS'
                ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>አቤቱታዎች (Complaints)</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* TAB 1: MASTER SCHEDULE */}
      {activeTab === 'SCHEDULE' && (
        <div className="space-y-6">
          {/* Grade Selector (4 to 10) */}
          <div className="flex items-center justify-between gap-3 bg-white dark:bg-[#111a2e] p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors overflow-x-auto">
            <span className="text-xs font-bold text-navy-900 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap">
              <Layers className="w-4 h-4 text-gold-500" />
              {t('admin.schedule.gradeFilter')}:
            </span>
            <div className="flex items-center gap-1.5">
              {[4, 5, 6, 7, 8, 9, 10].map(grade => (
                <button
                  key={grade}
                  onClick={() => setSelectedGrade(grade)}
                  className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                    selectedGrade === grade
                      ? 'bg-navy-900 dark:bg-gold-500 text-gold-400 dark:text-navy-950 shadow-md scale-105'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
          </div>

          {/* Official Curriculum Guideline Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111a2e] border border-gold-500/40 shadow-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300 font-['Noto_Sans_Ethiopic'] leading-relaxed">
                <span className="font-bold text-navy-900 dark:text-gold-400">ለ 3 ወር ኮርሶች፦</span> 2 ወር ከ15 ቀን ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለመንፈቀ ዓመት (Mid) እና ለማጠቃለያ (Final) ፈተናዎች የተመደበ ነው፡፡
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111a2e] border border-gold-500/40 shadow-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300 font-['Noto_Sans_Ethiopic'] leading-relaxed">
                <span className="font-bold text-navy-900 dark:text-amber-400">ለ 2 ወር ከ 15 ቀን ኮርስ (ግእዝ)፦</span> 2 ወር ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለፈተናዎች ብቻ የተመደበ ነው፡፡
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
              <span>የመርሃ-ግብር መረጃዎችን በመጫን ላይ...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => {
                const sched = schedules[course.id] || {};
                const isSaving = savingCourseId === course.id;
                const isAssigning = assigningCourseId === course.id;

                return (
                  <div 
                    key={course.id}
                    className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-navy-50 dark:bg-slate-800 border border-navy-100 dark:border-slate-700 flex items-center justify-center text-navy-900 dark:text-gold-400 font-bold shrink-0">
                            <BookOpen className="w-5 h-5 text-gold-600 dark:text-gold-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-navy-900 text-gold-400 font-mono">
                                {course.code}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gold-500/15 text-gold-600 dark:text-gold-400 border border-gold-500/30 font-['Noto_Sans_Ethiopic']">
                                {course.duration || '3 ወር'}
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-bold text-navy-900 dark:text-white mt-1 font-['Noto_Sans_Ethiopic']">
                              {i18n.language === 'am' ? course.nameAmharic : course.name}
                            </h3>
                          </div>
                        </div>

                        <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 self-start sm:self-auto">
                          {selectedGrade}ኛ ክፍል (1 ክፍል)
                        </span>
                      </div>

                      {/* Official Modular Ethiopic Milestone Dates */}
                      {(course.startDateEthiopic || course.midExamDateEthiopic || course.finalExamDateEthiopic) && (
                        <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px] font-['Noto_Sans_Ethiopic']">
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            📅 መጀመሪያ: <strong className="text-navy-950 dark:text-amber-300">{course.startDateEthiopic}</strong>
                          </span>
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            📝 Mid: <strong className="text-navy-950 dark:text-amber-300">{course.midExamDateEthiopic}</strong>
                          </span>
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            🎯 Final: <strong className="text-navy-950 dark:text-amber-300">{course.finalExamDateEthiopic}</strong>
                          </span>
                        </div>
                      )}

                      {/* Course Teacher Assignment Dropdown (መምህር መድብ) */}
                      <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                        <label className="block text-xs font-bold text-navy-900 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-gold-600" />
                          መምህር መድብ (Assign Teacher):
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            value={course.assignedTeacherId || ''}
                            disabled={isAssigning}
                            onChange={(e) => handleAssignTeacher(course.id, e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-navy-900 dark:text-white"
                          >
                            <option value="">-- መምህር አልተመደበም (Unassigned) --</option>
                            {teachers.map(t => (
                              <option key={t.id} value={t.id}>
                                {i18n.language === 'am' ? (t.fullNameAmharic || t.fullName) : t.fullName} ({t.username})
                              </option>
                            ))}
                          </select>
                          {isAssigning && <Loader2 className="w-4 h-4 animate-spin text-gold-600 shrink-0" />}
                        </div>
                      </div>

                      {/* Calendar Form Fields */}
                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-navy-600 dark:text-gold-400" />
                            {t('admin.schedule.startDate')}
                          </label>
                          <input
                            type="date"
                            value={sched.startDate || ''}
                            onChange={(e) => handleDateChange(course.id, 'startDate', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-xs sm:text-sm font-medium"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-gold-600" />
                              {t('admin.schedule.midExamDate')}
                            </label>
                            <input
                              type="date"
                              value={sched.midExamDate || ''}
                              onChange={(e) => handleDateChange(course.id, 'midExamDate', e.target.value)}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-xs sm:text-sm font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              {t('admin.schedule.finalExamDate')}
                            </label>
                            <input
                              type="date"
                              value={sched.finalExamDate || ''}
                              onChange={(e) => handleDateChange(course.id, 'finalExamDate', e.target.value)}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-xs sm:text-sm font-medium"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                      <button
                        onClick={() => handleSave(course.id)}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-600 text-gold-400 dark:text-navy-950 font-bold text-xs sm:text-sm shadow transition-all active:scale-95"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin text-gold-400 dark:text-navy-950" /> : <Save className="w-4 h-4 text-gold-500 dark:text-navy-950" />}
                        <span>{isSaving ? 'በመመዝገብ ላይ...' : t('admin.schedule.saveBtn')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: YEARLY CARDS */}
      {activeTab === 'YEARLY_CARDS' && (
        <MasterPlanYearlyCards initialGrade={selectedGrade} />
      )}

      {/* TAB 3: TEACHERS & DATABASE MANAGEMENT */}
      {activeTab === 'TEACHERS_DB' && (
        <div className="space-y-6">
          {/* Summary Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy-50 dark:bg-slate-800 flex items-center justify-center text-navy-900 dark:text-gold-400">
                <Users className="w-5 h-5 text-gold-600" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase">መምህራን (Teachers)</span>
                <div className="text-xl font-black text-navy-900 dark:text-white">{teachers.length}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold-50 dark:bg-slate-800 flex items-center justify-center text-gold-700 dark:text-gold-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase">ጠቅላላ ኮርሶች (Courses)</span>
                <div className="text-xl font-black text-navy-900 dark:text-white">{allCourses.length || 28}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-slate-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase">ክፍሎች (Grades)</span>
                <div className="text-xl font-black text-navy-900 dark:text-white">4 - 10</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-slate-800 flex items-center justify-center text-amber-700 dark:text-amber-400">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase">ዳታቤዝ (DB Engine)</span>
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Active / Resilient</div>
              </div>
            </div>
          </div>

          {/* Action: Add New Teacher Button */}
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
              የመምህራን ማውጫና ምደባ (Teachers Directory & Assignments)
            </h2>
            <button
              onClick={() => setShowAddTeacherModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-600 text-gold-400 dark:text-navy-950 font-bold text-xs sm:text-sm shadow transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>አዲስ መምህር መዝግብ (Add Teacher)</span>
            </button>
          </div>

          {/* Teachers List Table */}
          <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[650px]">
                <thead className="bg-[#0f172a] text-slate-200 text-xs uppercase font-bold border-b border-navy-800">
                  <tr>
                    <th className="px-5 py-3.5">የመምህሩ ሙሉ ስም (Name)</th>
                    <th className="px-5 py-3.5">የተጠቃሚ ስም (Username)</th>
                    <th className="px-5 py-3.5">ስልክ ቁጥር (Phone Number)</th>
                    <th className="px-5 py-3.5">የተመደቡባቸው ትምህርቶች (Assigned Courses)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {teachers.map(t => {
                    const assigned = allCourses.filter(c => c.assignedTeacherId === t.id);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-4">
                          <div className="font-bold text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                            {t.fullNameAmharic || t.fullName}
                          </div>
                          <div className="text-xs text-slate-400">{t.fullName}</div>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-xs text-navy-900 dark:text-gold-400">
                          {t.username}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                          {t.phoneNumber || t.email || '-'}
                        </td>
                        <td className="px-5 py-4">
                          {assigned.length === 0 ? (
                            <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold italic">
                              ምንም ኮርስ አልተመደበም
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {assigned.map(c => (
                                <span
                                  key={c.id}
                                  className="inline-block px-2 py-0.5 rounded-lg text-[11px] font-bold bg-navy-50 dark:bg-slate-800 text-navy-900 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                                >
                                  {c.gradeLevel}ኛ ክፍል ({c.code})
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPLAINTS MANAGEMENT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic'] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-gold-500" />
              የተማሪዎች አቤቱታና የድጋፍ መልዕክቶች (Complaints & Support Tickets)
            </h2>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-50 dark:bg-slate-800 text-navy-900 dark:text-gold-400 border border-slate-200 dark:border-slate-700">
              ጠቅላላ፡ {complaints.length}
            </span>
          </div>

          {loadingComplaints ? (
            <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
              <span>አቤቱታዎችን በመጫን ላይ...</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-sm">ምንም የተመዘገበ የተማሪ አቤቱታ የለም (No student complaints found).</p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map(item => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.status === 'RESOLVED'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                      }`}>
                        {item.status === 'RESOLVED' ? 'ተፈትቷል (RESOLVED)' : 'በመጠባበቅ ላይ (PENDING)'}
                      </span>
                      <h3 className="font-bold text-sm text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                        {item.subject}
                      </h3>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      የተላከበት: {new Date(item.createdAt).toLocaleDateString('am-ET')}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                    {item.message}
                  </p>

                  {/* Existing Admin Reply */}
                  {item.adminReply && (
                    <div className="p-3.5 rounded-2xl bg-gold-50 dark:bg-slate-900/80 border border-gold-300/70 dark:border-gold-500/40 text-xs">
                      <div className="flex items-center gap-1.5 text-gold-900 dark:text-gold-400 font-bold mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        <span>የአስተዳዳሪ ምላሽ (Admin Response):</span>
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                        {item.adminReply}
                      </p>
                    </div>
                  )}

                  {/* Reply Input Box */}
                  {replyingId === item.id ? (
                    <div className="space-y-2 pt-2">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={3}
                        placeholder="ለተማሪው የሚሰጠውን ምላሽ እዚህ ይጻፉ..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:ring-2 focus:ring-gold-500/50"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setReplyingId(null); setReplyText(''); }}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold"
                        >
                          ሰርዝ
                        </button>
                        <button
                          onClick={() => handleReplySubmit(item.id)}
                          disabled={submittingReply || !replyText.trim()}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-bold text-xs shadow disabled:opacity-50"
                        >
                          {submittingReply ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          <span>ምላሹን ላክ (Send Reply)</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => { setReplyingId(item.id); setReplyText(item.adminReply || ''); }}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-navy-900 dark:text-gold-400 font-bold text-xs transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{item.adminReply ? 'ምላሹን አስተካክል (Edit Reply)' : 'ምላሽ ስጥ (Reply)'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Requirement 5: Add Teacher Modal */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-[95vw] max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#0f172a] text-white p-4 sm:p-5 flex items-center justify-between border-b-2 border-gold-500">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-gold-400" />
                <h3 className="font-extrabold text-sm sm:text-base font-['Noto_Sans_Ethiopic']">
                  አዲስ መምህር መመዝገቢያ (Register Teacher)
                </h3>
              </div>
              <button
                onClick={() => setShowAddTeacherModal(false)}
                className="p-1 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {teacherCreateError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{teacherCreateError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  የመምህሩ ሙሉ ስም በአማርኛ (Amharic Name):
                </label>
                <input
                  type="text"
                  value={newFullNameAmharic}
                  onChange={(e) => setNewFullNameAmharic(e.target.value)}
                  placeholder="ለምሳሌ፡ መምህር ግርማ ተክሌ"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ሙሉ ስም በእንግሊዝኛ (English Name):
                </label>
                <input
                  type="text"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Memhir Girma Tekle"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    የመግቢያ ስም (Username):
                  </label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="e.g. teacher3"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    የይለፍ ቃል (Password):
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ስልክ ቁጥር (Phone Number): <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={newPhoneNumber}
                  onChange={(e) => setNewPhoneNumber(e.target.value)}
                  placeholder="0911223344 ወይም +2519..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-gold-500/50"
                  required
                />
              </div>

              {/* Course Multi-Select Checkboxes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  የሚመደቡባቸው ትምህርቶች ወዲያውኑ ይምረጡ (Assign Courses Now):
                </label>
                <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 space-y-1 bg-slate-50 dark:bg-slate-900">
                  {allCourses.length === 0 ? (
                    <div className="text-xs text-slate-400 p-2">ኮርሶችን በመጫን ላይ...</div>
                  ) : (
                    allCourses.map(c => (
                      <label
                        key={c.id}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCourseIds.includes(c.id)}
                          onChange={() => toggleCourseSelection(c.id)}
                          className="rounded text-gold-500 focus:ring-gold-500"
                        />
                        <span className="font-semibold text-navy-900 dark:text-slate-200">
                          {c.gradeLevel}ኛ ክፍል - {c.code}: {c.nameAmharic || c.name}
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTeacherModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  disabled={creatingTeacher}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-bold text-xs sm:text-sm shadow active:scale-95 disabled:opacity-50"
                >
                  {creatingTeacher && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{creatingTeacher ? 'በመመዝገብ ላይ...' : 'መምህሩን መዝግብ (Register)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterScheduleView;