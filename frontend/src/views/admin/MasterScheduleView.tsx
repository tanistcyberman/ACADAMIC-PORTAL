import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../services/api';
import { MasterPlanYearlyCards } from '../../components/MasterPlanYearlyCards';
import { StudentDirectoryPanel } from '../../components/StudentDirectoryPanel';
import { 
  Calendar, 
  Save, 
  CheckCircle2, 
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
  X,
  GraduationCap
} from 'lucide-react';

export const MasterScheduleView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  
  // Navigation sub-tab
  const [activeTab, setActiveTab] = useState<'SCHEDULE' | 'YEARLY_CARDS' | 'TEACHERS_DB' | 'STUDENTS_DB' | 'COMPLAINTS'>('SCHEDULE');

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
      loadTeachersAndCoursesForAdmin();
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

  const loadTeachersAndCoursesForAdmin = async () => {
    try {
      const [list, teacherList] = await Promise.all([
        adminApi.getCourses(),
        adminApi.getTeachers(),
      ]);
      setAllCourses(list || []);
      setTeachers(teacherList || []);
    } catch (e) {
      console.error('Error fetching teachers and courses from DB', e);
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
      setNotification(isAmharic ? 'መምህሩ ለኮርሱ በተሳካ ሁኔታ ተመድቧል' : 'Teacher assigned successfully');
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
      setTeacherCreateError(isAmharic ? 'እባክዎ የተጠቃሚ ስም፣ ሙሉ ስም፣ ስልክ ቁጥር እና የይለፍ ቃል ያስገቡ' : 'Please fill all required credentials');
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

      setNotification(isAmharic ? 'አዲሱ መምህር በተሳካ ሁኔታ ተመዝግቧል' : 'Teacher registered successfully');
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
      setNotification(isAmharic ? 'የአቤቱታው ምላሽ በተሳካ ሁኔታ ለተማሪው ተልኳል' : 'Reply sent successfully');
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <Calendar className="w-6 h-6 text-[#d4af37]" />
            <span>{isAmharic ? 'የአስተዳደር ማዕከል' : 'Admin Control Center'}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'የትምህርት መርሃ-ግብር፣ የመምህራን ምደባና የተማሪዎች አቤቱታዎች ማስተባበሪያ' : 'Master schedule, teacher assignments, and academic administration'}
          </p>
        </div>

        {/* Sub-Tabs Segmented Control */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('SCHEDULE')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'SCHEDULE'
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{isAmharic ? 'መርሃ-ግብር' : 'Schedule'}</span>
          </button>

          <button
            onClick={() => setActiveTab('YEARLY_CARDS')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'YEARLY_CARDS'
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isAmharic ? 'አመታዊ እቅድ' : 'Yearly Plan'}</span>
          </button>

          <button
            onClick={() => setActiveTab('TEACHERS_DB')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'TEACHERS_DB'
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isAmharic ? 'መምህራን' : 'Teachers'}</span>
          </button>

          <button
            onClick={() => setActiveTab('STUDENTS_DB')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'STUDENTS_DB'
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{isAmharic ? 'ተማሪዎች' : 'Students'}</span>
          </button>

          <button
            onClick={() => setActiveTab('COMPLAINTS')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'COMPLAINTS'
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{isAmharic ? 'አቤቱታዎች' : 'Complaints'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-medium flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* TAB 1: MASTER SCHEDULE */}
      {activeTab === 'SCHEDULE' && (
        <div className="space-y-6">
          {/* Grade Selector (4 to 10) */}
          <div className="flex items-center justify-between gap-3 bg-white dark:bg-[#111a2e] p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors overflow-x-auto">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 whitespace-nowrap">
              <Layers className="w-4 h-4 text-[#d4af37]" />
              {t('admin.schedule.gradeFilter')}:
            </span>
            <div className="flex items-center gap-1">
              {[4, 5, 6, 7, 8, 9, 10].map(grade => (
                <button
                  key={grade}
                  onClick={() => setSelectedGrade(grade)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                    selectedGrade === grade
                      ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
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
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300 font-['Noto_Sans_Ethiopic'] leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-slate-100">ለ 3 ወር ኮርሶች፦</span> 2 ወር ከ15 ቀን ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለመንፈቀ ዓመት (Mid) እና ለማጠቃለያ (Final) ፈተናዎች የተመደበ ነው፡፡
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
              <p className="text-slate-700 dark:text-slate-300 font-['Noto_Sans_Ethiopic'] leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-slate-100">ለ 2 ወር ከ 15 ቀን ኮርስ (ግእዝ)፦</span> 2 ወር ለመደበኛ ማስተማሪያ ሲውል፣ ቀሪው 15 ቀን ለፈተናዎች ብቻ የተመደበ ነው፡፡
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
              <span>{isAmharic ? 'የመርሃ-ግብር መረጃዎችን በመጫን ላይ...' : 'Loading master schedule...'}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {courses.map((course) => {
                const sched = schedules[course.id] || {};
                const isSaving = savingCourseId === course.id;
                const isAssigning = assigningCourseId === course.id;

                return (
                  <div 
                    key={course.id}
                    className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#d4af37] shrink-0">
                            <BookOpen className="w-5 h-5 text-[#d4af37]" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-navy-900 text-white font-mono">
                                {course.code}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-['Noto_Sans_Ethiopic']">
                                {course.duration || '3 ወር'}
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1 font-['Noto_Sans_Ethiopic']">
                              {i18n.language === 'am' ? course.nameAmharic : course.name}
                            </h3>
                          </div>
                        </div>

                        <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 self-start sm:self-auto font-['Noto_Sans_Ethiopic']">
                          {selectedGrade}ኛ ክፍል
                        </span>
                      </div>

                      {/* Official Modular Ethiopic Milestone Dates */}
                      {(course.startDateEthiopic || course.midExamDateEthiopic || course.finalExamDateEthiopic) && (
                        <div className="mb-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-['Noto_Sans_Ethiopic']">
                          <span className="text-slate-600 dark:text-slate-400">
                            መጀመሪያ: <strong className="text-slate-900 dark:text-slate-200 font-medium">{course.startDateEthiopic}</strong>
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            አጋማሽ ፈተና: <strong className="text-slate-900 dark:text-slate-200 font-medium">{course.midExamDateEthiopic}</strong>
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            ማጠቃለያ: <strong className="text-slate-900 dark:text-slate-200 font-medium">{course.finalExamDateEthiopic}</strong>
                          </span>
                        </div>
                      )}

                      {/* Course Teacher Assignment Dropdown */}
                      <div className="mb-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                          {isAmharic ? 'መምህር መድብ' : 'Assign Teacher'}:
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            value={course.assignedTeacherId || ''}
                            disabled={isAssigning}
                            onChange={(e) => handleAssignTeacher(course.id, e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          >
                            <option value="">{isAmharic ? '-- መምህር አልተመደበም --' : '-- Unassigned --'}</option>
                            {teachers.map(t => (
                              <option key={t.id} value={t.id}>
                                {i18n.language === 'am' ? (t.fullNameAmharic || t.fullName) : t.fullName} ({t.username})
                              </option>
                            ))}
                          </select>
                          {isAssigning && <Loader2 className="w-4 h-4 animate-spin text-[#d4af37] shrink-0" />}
                        </div>
                      </div>

                      {/* Calendar Form Fields */}
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            {t('admin.schedule.startDate')}
                          </label>
                          <input
                            type="date"
                            value={sched.startDate || ''}
                            onChange={(e) => handleDateChange(course.id, 'startDate', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium font-mono"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              {t('admin.schedule.midExamDate')}
                            </label>
                            <input
                              type="date"
                              value={sched.midExamDate || ''}
                              onChange={(e) => handleDateChange(course.id, 'midExamDate', e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              {t('admin.schedule.finalExamDate')}
                            </label>
                            <input
                              type="date"
                              value={sched.finalExamDate || ''}
                              onChange={(e) => handleDateChange(course.id, 'finalExamDate', e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                      <button
                        onClick={() => handleSave(course.id)}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>{isSaving ? (isAmharic ? 'በመመዝገብ ላይ...' : 'Saving...') : t('admin.schedule.saveBtn')}</span>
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
            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#d4af37]">
                <Users className="w-5 h-5 text-[#d4af37]" />
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{isAmharic ? 'መምህራን' : 'Teachers'}</span>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">{teachers.length}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#d4af37]">
                <BookOpen className="w-5 h-5 text-[#d4af37]" />
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{isAmharic ? 'ጠቅላላ ኮርሶች' : 'Total Courses'}</span>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">{allCourses.length}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#d4af37]">
                <Layers className="w-5 h-5 text-[#d4af37]" />
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{isAmharic ? 'የክፍል ደረጃዎች' : 'Grade Levels'}</span>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">4 – 10</div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111a2e] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#d4af37]">
                <Database className="w-5 h-5 text-[#d4af37]" />
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{isAmharic ? 'ዳታቤዝ' : 'Database'}</span>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">Active / Connected</div>
              </div>
            </div>
          </div>

          {/* Action: Add New Teacher Button */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
              {isAmharic ? 'የመምህራን ማውጫና ምደባ' : 'Teachers Directory & Assignments'}
            </h2>
            <button
              onClick={() => setShowAddTeacherModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
            >
              <Plus className="w-4 h-4" />
              <span>{isAmharic ? 'አዲስ መምህር መዝግብ' : 'Add Teacher'}</span>
            </button>
          </div>

          {/* Teachers List Table */}
          <div className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-colors duration-150">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[650px]">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">{isAmharic ? 'የመምህሩ ሙሉ ስም' : 'Teacher Name'}</th>
                    <th className="px-5 py-3.5">{isAmharic ? 'የተጠቃሚ ስም' : 'Username'}</th>
                    <th className="px-5 py-3.5">{isAmharic ? 'ስልክ ቁጥር' : 'Phone Number'}</th>
                    <th className="px-5 py-3.5">{isAmharic ? 'የተመደቡባቸው ትምህርቶች' : 'Assigned Courses'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {teachers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-slate-400 text-sm">
                        {isAmharic ? 'በዳታቤዝ ውስጥ የተመዘገቡ መምህራን አልተገኙም' : 'No teachers registered in the database yet.'}
                      </td>
                    </tr>
                  ) : (
                    teachers.map(t => {
                      const assigned = allCourses.filter(c => c.assignedTeacherId === t.id);
                      return (
                        <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors duration-150">
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
                              {t.fullNameAmharic || t.fullName}
                            </div>
                            <div className="text-xs text-slate-400">{t.fullName}</div>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {t.username}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                            {t.phoneNumber || '-'}
                          </td>
                          <td className="px-5 py-3.5">
                            {assigned.length === 0 ? (
                              <span className="text-xs text-slate-400 italic">
                                {isAmharic ? 'ምንም ኮርስ አልተመደበም' : 'No courses assigned'}
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {assigned.map(c => (
                                  <span
                                    key={c.id}
                                    className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono"
                                  >
                                    {c.gradeLevel}ኛ ({c.code})
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3B: STUDENTS DATABASE DIRECTORY */}
      {activeTab === 'STUDENTS_DB' && (
        <StudentDirectoryPanel />
      )}

      {/* TAB 4: COMPLAINTS MANAGEMENT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#d4af37]" />
              <span>{isAmharic ? 'የተማሪዎች አቤቱታዎች' : 'Student Complaints & Inquiries'}</span>
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {isAmharic ? `ጠቅላላ፡ ${complaints.length}` : `Total: ${complaints.length}`}
            </span>
          </div>

          {loadingComplaints ? (
            <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
              <span>{isAmharic ? 'አቤቱታዎችን በመጫን ላይ...' : 'Loading complaints...'}</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800">
              <MessageSquare className="w-8 h-8 mx-auto mb-2.5 text-slate-300 dark:text-slate-600" />
              <p className="text-xs sm:text-sm">{isAmharic ? 'ምንም የተመዘገበ የተማሪ አቤቱታ የለም' : 'No student complaints found.'}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map(item => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 p-5 shadow-sm space-y-3 transition-colors duration-150"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.status === 'RESOLVED'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                      }`}>
                        {item.status === 'RESOLVED' ? (isAmharic ? 'ተፈትቷል' : 'Resolved') : (isAmharic ? 'በመጠባበቅ ላይ' : 'Pending')}
                      </span>
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
                        {item.subject}
                      </h3>
                    </div>

                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(item.createdAt).toLocaleDateString('am-ET')}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 leading-relaxed font-['Noto_Sans_Ethiopic']">
                    {item.message}
                  </p>

                  {/* Existing Admin Reply */}
                  {item.adminReply && (
                    <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-semibold mb-1">
                        <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                        <span>{isAmharic ? 'የአስተዳዳሪ ምላሽ:' : 'Admin Response:'}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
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
                        placeholder={isAmharic ? 'ለተማሪው የሚሰጠውን ምላሽ እዚህ ይጻፉ...' : 'Type reply message...'}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setReplyingId(null); setReplyText(''); }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                        >
                          {isAmharic ? 'ሰርዝ' : 'Cancel'}
                        </button>
                        <button
                          onClick={() => handleReplySubmit(item.id)}
                          disabled={submittingReply || !replyText.trim()}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs shadow-sm disabled:opacity-50 transition-colors duration-150"
                        >
                          {submittingReply ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          <span>{isAmharic ? 'ምላሹን ላክ' : 'Send Reply'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => { setReplyingId(item.id); setReplyText(item.adminReply || ''); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors duration-150"
                      >
                        <Send className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>{item.adminReply ? (isAmharic ? 'ምላሹን አስተካክል' : 'Edit Reply') : (isAmharic ? 'ምላሽ ስጥ' : 'Reply')}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-[95vw] max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#d4af37]" />
                <h3 className="font-semibold text-sm sm:text-base font-['Noto_Sans_Ethiopic']">
                  {isAmharic ? 'አዲስ መምህር መመዝገቢያ' : 'Register New Teacher'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddTeacherModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {teacherCreateError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{teacherCreateError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'የመምህሩ ሙሉ ስም በአማርኛ' : 'Amharic Name'}:
                </label>
                <input
                  type="text"
                  value={newFullNameAmharic}
                  onChange={(e) => setNewFullNameAmharic(e.target.value)}
                  placeholder={isAmharic ? 'ለምሳሌ፡ መምህር ግርማ ተክሌ' : 'e.g. Memhir Girma Tekle'}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም በእንግሊዝኛ' : 'English Name'}:
                </label>
                <input
                  type="text"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Memhir Girma Tekle"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'የተጠቃሚ ስም' : 'Username'}:
                  </label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="e.g. teacher3"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'የይለፍ ቃል' : 'Password'}:
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ስልክ ቁጥር' : 'Phone Number'}: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={newPhoneNumber}
                  onChange={(e) => setNewPhoneNumber(e.target.value)}
                  placeholder="0911223344"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              {/* Course Multi-Select Checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isAmharic ? 'የሚመደቡባቸው ትምህርቶች ይምረጡ' : 'Assign Courses Now'}:
                </label>
                <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 space-y-1 bg-slate-50 dark:bg-slate-900">
                  {allCourses.length === 0 ? (
                    <div className="text-xs text-slate-400 p-2">{isAmharic ? 'ኮርሶችን በመጫን ላይ...' : 'Loading courses...'}</div>
                  ) : (
                    allCourses.map(c => (
                      <label
                        key={c.id}
                        className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCourseIds.includes(c.id)}
                          onChange={() => toggleCourseSelection(c.id)}
                          className="rounded text-[#d4af37] focus:ring-[#d4af37]"
                        />
                        <span className="font-medium text-slate-800 dark:text-slate-200 font-['Noto_Sans_Ethiopic']">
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
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  {isAmharic ? 'ሰርዝ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={creatingTeacher}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 disabled:opacity-50"
                >
                  {creatingTeacher && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{creatingTeacher ? (isAmharic ? 'በመመዝገብ ላይ...' : 'Registering...') : (isAmharic ? 'መምህሩን መዝግብ' : 'Register')}</span>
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
