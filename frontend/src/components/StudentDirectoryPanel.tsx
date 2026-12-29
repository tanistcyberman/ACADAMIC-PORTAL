import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../services/api';
import {
  formatSectionLabel,
  hasGrade9Section,
  normalizeSectionForGrade,
  GRADE_9_SECTION_OPTIONS,
} from '../utils/section';
import {
  Users,
  Search,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  LayoutGrid,
  Table as TableIcon,
  ZoomIn,
  ZoomOut,
  Phone,
  Pencil
} from 'lucide-react';

interface StudentDirectoryPanelProps {
  refreshTrigger?: number;
}

/**
 * Displays and manages the real student directory fetched directly from PostgreSQL.
 */
export const StudentDirectoryPanel: React.FC<StudentDirectoryPanelProps> = ({ refreshTrigger = 0 }) => {
  const { i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');
  const [tableZoom, setTableZoom] = useState<number>(100);

  // Add Student Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [fullNameAmharic, setFullNameAmharic] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<number>(4);
  const [section, setSection] = useState<string>('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Edit Student Modal
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [editFullNameAmharic, setEditFullNameAmharic] = useState<string>('');
  const [editFullName, setEditFullName] = useState<string>('');
  const [editGradeLevel, setEditGradeLevel] = useState<number>(4);
  const [editSection, setEditSection] = useState<string>('');
  const [editGender, setEditGender] = useState<'M' | 'F'>('M');
  const [editPhoneNumber, setEditPhoneNumber] = useState<string>('');
  const [updating, setUpdating] = useState<boolean>(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, [selectedGrade, refreshTrigger]);

  const loadStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminApi.getStudents(selectedGrade);
      setStudents(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || (isAmharic ? 'ተማሪዎችን ከዳታቤዝ መጫን አልተቻለም' : 'Failed to load students from database'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGradeChange = (nextGrade: number) => {
    setGradeLevel(nextGrade);
    if (nextGrade === 9) {
      setSection(prev => prev || 'B');
    } else {
      setSection('');
    }
  };

  const handleEditGradeChange = (nextGrade: number) => {
    setEditGradeLevel(nextGrade);
    if (nextGrade === 9) {
      setEditSection(prev => prev || 'B');
    } else {
      setEditSection('');
    }
  };

  const openEditModal = (student: any) => {
    const grade = Number(student.gradeLevel) || 4;
    setEditingStudent(student);
    setEditFullNameAmharic(student.fullNameAmharic || '');
    setEditFullName(student.fullName || '');
    setEditGradeLevel(grade);
    setEditSection(grade === 9 ? (normalizeSectionForGrade(grade, student.section) || '') : '');
    setEditGender(student.gender === 'F' ? 'F' : 'M');
    setEditPhoneNumber(student.phoneNumber || '');
    setUpdateError(null);
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    if (!editFullName.trim() && !editFullNameAmharic.trim()) {
      setUpdateError(isAmharic ? 'እባክዎ የተማሪውን ሙሉ ስም ያስገቡ' : 'Student full name is required');
      return;
    }

    setUpdating(true);
    setUpdateError(null);
    try {
      await adminApi.updateStudent(editingStudent.id, {
        fullName: editFullName.trim() || editFullNameAmharic.trim(),
        fullNameAmharic: editFullNameAmharic.trim() || editFullName.trim(),
        gradeLevel: editGradeLevel,
        gender: editGender,
        phoneNumber: editPhoneNumber.trim(),
        section: editGradeLevel === 9 ? (editSection || null) : null,
      });
      setEditingStudent(null);
      setNotification(isAmharic ? 'የተማሪው መረጃ በተሳካ ሁኔታ ተሻሽሏል' : 'Student updated successfully');
      await loadStudents();
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      setUpdateError(err?.response?.data?.message || (isAmharic ? 'የተማሪውን መረጃ ማሻሻል አልተቻለም' : 'Failed to update student'));
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() && !fullNameAmharic.trim()) {
      setCreateError(isAmharic ? 'እባክዎ የተማሪውን ሙሉ ስም ያስገቡ' : 'Student full name is required');
      return;
    }
    if (!phoneNumber.trim()) {
      setCreateError(isAmharic ? 'እባክዎ የተማሪውን ስልክ ቁጥር ያስገቡ' : 'Student phone number is required');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      await adminApi.createStudent({
        fullName: (fullName.trim() || fullNameAmharic.trim()),
        fullNameAmharic: (fullNameAmharic.trim() || fullName.trim()),
        gradeLevel,
        gender,
        phoneNumber: phoneNumber.trim(),
        section: gradeLevel === 9 ? (section || null) : null,
      });
      setShowAddModal(false);
      setFullName('');
      setFullNameAmharic('');
      setPhoneNumber('');
      setGradeLevel(4);
      setSection('');
      setGender('M');
      setNotification(isAmharic ? 'ተማሪው በተሳካ ሁኔታ ወደ ዳታቤዝ ተመዝግቧል' : 'Student added to database');
      await loadStudents();
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      setCreateError(err?.response?.data?.message || (isAmharic ? 'ተማሪ መመዝገብ አልተቻለም' : 'Failed to add student'));
    } finally {
      setCreating(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    const sectionLabel = formatSectionLabel(s.gradeLevel, s.section).toLowerCase();
    return (
      (s.fullName && s.fullName.toLowerCase().includes(q)) ||
      (s.fullNameAmharic && s.fullNameAmharic.toLowerCase().includes(q)) ||
      (s.studentCode && s.studentCode.toLowerCase().includes(q)) ||
      (s.phoneNumber && s.phoneNumber.toLowerCase().includes(q)) ||
      (sectionLabel && sectionLabel.includes(q))
    );
  });

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#d4af37]" />
            <span>{isAmharic ? 'የተመዘገቡ ተማሪዎች ዝርዝር' : 'Registered Students Directory'}</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {filteredStudents.length}
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={loadStudents}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-medium text-xs shadow-sm transition-colors duration-150"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#d4af37] ${loading ? 'animate-spin' : ''}`} />
            <span>{isAmharic ? 'አድስ' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
          >
            <Plus className="w-4 h-4" />
            <span>{isAmharic ? 'አዲስ ተማሪ መዝግብ' : 'Add Student'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-medium flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#111a2e] p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 whitespace-nowrap mr-1">
            <Layers className="w-3.5 h-3.5 text-[#d4af37]" />
            {isAmharic ? 'ክፍል:' : 'Grade:'}
          </span>
          <button
            type="button"
            onClick={() => setSelectedGrade(undefined)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
              selectedGrade === undefined
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isAmharic ? 'ሁሉም' : 'All'}
          </button>
          {[4, 5, 6, 7, 8, 9, 10].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGrade(g)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold shrink-0 transition-colors duration-150 ${
                selectedGrade === g
                  ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end flex-wrap sm:flex-nowrap">
          {/* Mobile View Mode Toggle & Zoom Controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setMobileViewMode('cards')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  mobileViewMode === 'cards'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={isAmharic ? 'ካርድ እይታ' : 'Cards view'}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="font-['Noto_Sans_Ethiopic']">{isAmharic ? 'ካርድ' : 'Cards'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileViewMode('table')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  mobileViewMode === 'table'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={isAmharic ? 'ሰንጠረዥ እይታ' : 'Table view'}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="font-['Noto_Sans_Ethiopic']">{isAmharic ? 'ሰንጠረዥ' : 'Table'}</span>
              </button>
            </div>

            {mobileViewMode === 'table' && (
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setTableZoom((z) => Math.max(70, z - 10))}
                  className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1 text-[11px] font-semibold">{tableZoom}%</span>
                <button
                  type="button"
                  onClick={() => setTableZoom((z) => Math.min(125, z + 10))}
                  className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAmharic ? 'በስም፣ በኮድ ወይም በስልክ ይፈልጉ...' : 'Search by name, code or phone...'}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
            />
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-colors duration-150">
        {loading ? (
          <div className="py-16 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#d4af37]" />
            <span>{isAmharic ? 'ተማሪዎችን ከዳታቤዝ በመጫን ላይ...' : 'Loading students from database...'}</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <Users className="w-8 h-8 mx-auto mb-2.5 text-slate-300 dark:text-slate-600" />
            <p className="text-xs sm:text-sm font-medium">
              {isAmharic ? 'በዳታቤዝ ውስጥ የተመዘገቡ ተማሪዎች አልተገኙም' : 'No students found in the database.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {isAmharic ? 'ተማሪዎችን በCSV ማስገባት ወይም ከላይ "አዲስ ተማሪ መዝግብ" የሚለውን በመጫን መመዝገብ ይችላሉ።' : 'You can import students via CSV or click "Add Student" above.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards View (Optimized for Phones & Compact Viewports) */}
            <div className={`p-3 space-y-2.5 ${mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden'}`}>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pb-1 font-['Noto_Sans_Ethiopic']">
                <span>{isAmharic ? 'የተማሪዎች ካርድ እይታ' : 'Student Cards View'}</span>
                <span>{filteredStudents.length} {isAmharic ? 'ተማሪዎች' : 'students'}</span>
              </div>
              {filteredStudents.map((s, idx) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                      <span className="font-mono font-bold text-xs text-[#d4af37] bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {s.studentCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        {s.status || 'ACTIVE'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        className="p-1 rounded-lg text-slate-400 hover:text-[#d4af37] hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                        title={isAmharic ? 'አርትዕ' : 'Edit'}
                        aria-label={isAmharic ? 'አርትዕ' : 'Edit'}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                      {s.fullNameAmharic || s.fullName}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.fullName}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center font-['Noto_Sans_Ethiopic']">
                    <div className="bg-white dark:bg-slate-800/80 p-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'ክፍል' : 'Grade'}</span>
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{s.gradeLevel}ኛ ክፍል</span>
                        {hasGrade9Section(s.gradeLevel, s.section) && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                            {formatSectionLabel(s.gradeLevel, s.section)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800/80 p-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'ጾታ' : 'Gender'}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {s.gender === 'F' ? (isAmharic ? 'ሴት' : 'Female') : (isAmharic ? 'ወንድ' : 'Male')}
                      </span>
                    </div>
                    <div className="bg-white dark:bg-slate-800/80 p-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'ስልክ' : 'Phone'}</span>
                      {s.phoneNumber ? (
                        <a href={`tel:${s.phoneNumber}`} className="font-mono text-[11px] font-semibold text-[#d4af37] hover:underline flex items-center justify-center gap-1">
                          <Phone className="w-2.5 h-2.5" />
                          <span>{s.phoneNumber}</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Standard Desktop / Zoomable Mobile Table */}
            <div className={`overflow-x-auto ${mobileViewMode === 'table' ? 'block' : 'hidden md:block'}`}>
              {mobileViewMode === 'table' && (
                <div className="md:hidden px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-['Noto_Sans_Ethiopic']">
                  <span>{isAmharic ? '← ወደ ጎን ያንሸራትቱ' : '← Scroll horizontally'}</span>
                  <span>{isAmharic ? `መጠነ-ዕይታ፡ ${tableZoom}%` : `Zoom: ${tableZoom}%`}</span>
                </div>
              )}
              <div style={{ zoom: mobileViewMode === 'table' && tableZoom !== 100 ? `${tableZoom}%` : undefined }}>
                <table className="w-full text-left text-sm min-w-[680px]">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs font-semibold border-b border-slate-200 dark:border-slate-800 sticky top-0">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">{isAmharic ? 'የተማሪ መለያ' : 'Student Code'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ሙሉ ስም' : 'Full Name'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ክፍል' : 'Grade'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ጾታ' : 'Gender'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ስልክ ቁጥር' : 'Phone'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ሁኔታ' : 'Status'}</th>
                      <th className="px-4 py-3 text-right">{isAmharic ? 'እርምጃ' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredStudents.map((s, idx) => (
                      <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors duration-150">
                        <td className="px-4 py-3 text-xs font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-xs text-slate-900 dark:text-slate-100">
                          {s.studentCode}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
                            {s.fullNameAmharic || s.fullName}
                          </div>
                          <div className="text-xs text-slate-400">{s.fullName}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-['Noto_Sans_Ethiopic']">
                              {s.gradeLevel}ኛ ክፍል
                            </span>
                            {hasGrade9Section(s.gradeLevel, s.section) && (
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                                {formatSectionLabel(s.gradeLevel, s.section)}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                          {s.gender === 'F' ? (isAmharic ? 'ሴት' : 'F') : (isAmharic ? 'ወንድ' : 'M')}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {s.phoneNumber || '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                            {s.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#d4af37] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title={isAmharic ? 'አርትዕ' : 'Edit'}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{isAmharic ? 'አርትዕ' : 'Edit'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-[95vw] max-w-md overflow-hidden">
            <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#d4af37]" />
                <h3 className="font-semibold text-sm sm:text-base font-['Noto_Sans_Ethiopic']">
                  {isAmharic ? 'አዲስ ተማሪ መመዝገቢያ' : 'Register New Student'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="p-5 space-y-4">
              {createError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም በአማርኛ' : 'Amharic Name'}:
                </label>
                <input
                  type="text"
                  value={fullNameAmharic}
                  onChange={(e) => setFullNameAmharic(e.target.value)}
                  placeholder={isAmharic ? 'ለምሳሌ፡ አበበ ከበደ' : 'e.g. Abebe Kebede'}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም በእንግሊዝኛ' : 'English Name'}:
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Abebe Kebede"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'ክፍል' : 'Grade'}:
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => handleCreateGradeChange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    {[4, 5, 6, 7, 8, 9, 10].map((g) => (
                      <option key={g} value={g}>
                        {g}ኛ ክፍል
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'ጾታ' : 'Gender'}:
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value === 'F' ? 'F' : 'M')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    <option value="M">{isAmharic ? 'ወንድ' : 'Male'}</option>
                    <option value="F">{isAmharic ? 'ሴት' : 'Female'}</option>
                  </select>
                </div>
              </div>

              {gradeLevel === 9 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                    {isAmharic ? 'ሴክሽን (9ኛ ክፍል ብቻ):' : 'Section (Grade 9 only):'}
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    {GRADE_9_SECTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        9{opt} ({opt})
                      </option>
                    ))}
                    <option value="">{isAmharic ? 'ምንም (አማራጭ)' : 'None (optional)'}</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ስልክ ቁጥር' : 'Phone Number'}:
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="0911000101"
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">
                  {isAmharic
                    ? 'ይህ ስልክ ቁጥር የተማሪው መግቢያ እና የመጀመሪያ የይለፍ ቃል ሆኖ ያገለግላል።'
                    : 'Used as the student login username and initial password.'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  {isAmharic ? 'ሰርዝ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 disabled:opacity-50"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{creating ? (isAmharic ? 'በመመዝገብ ላይ...' : 'Registering...') : (isAmharic ? 'ተማሪውን መዝግብ' : 'Register')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl w-[95vw] max-w-md overflow-hidden">
            <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-[#d4af37]" />
                <h3 className="font-semibold text-sm sm:text-base font-['Noto_Sans_Ethiopic']">
                  {isAmharic ? 'የተማሪ መረጃ ማስተካከያ' : 'Edit Student'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStudent} className="p-5 space-y-4">
              {updateError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{updateError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም በአማርኛ' : 'Amharic Name'}:
                </label>
                <input
                  type="text"
                  value={editFullNameAmharic}
                  onChange={(e) => setEditFullNameAmharic(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም በእንግሊዝኛ' : 'English Name'}:
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'ክፍል' : 'Grade'}:
                  </label>
                  <select
                    value={editGradeLevel}
                    onChange={(e) => handleEditGradeChange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    {[4, 5, 6, 7, 8, 9, 10].map((g) => (
                      <option key={g} value={g}>
                        {g}ኛ ክፍል
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAmharic ? 'ጾታ' : 'Gender'}:
                  </label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value === 'F' ? 'F' : 'M')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    <option value="M">{isAmharic ? 'ወንድ' : 'Male'}</option>
                    <option value="F">{isAmharic ? 'ሴት' : 'Female'}</option>
                  </select>
                </div>
              </div>

              {editGradeLevel === 9 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                    {isAmharic ? 'ሴክሽን (9ኛ ክፍል ብቻ):' : 'Section (Grade 9 only):'}
                  </label>
                  <select
                    value={editSection}
                    onChange={(e) => setEditSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                  >
                    {GRADE_9_SECTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        9{opt} ({opt})
                      </option>
                    ))}
                    <option value="">{isAmharic ? 'ምንም (አማራጭ)' : 'None (optional)'}</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isAmharic ? 'ስልክ ቁጥር' : 'Phone Number'}:
                </label>
                <input
                  type="tel"
                  value={editPhoneNumber}
                  onChange={(e) => setEditPhoneNumber(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  {isAmharic ? 'ሰርዝ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 disabled:opacity-50"
                >
                  {updating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{updating ? (isAmharic ? 'በማሻሻል ላይ...' : 'Saving...') : (isAmharic ? 'አስቀምጥ' : 'Save Changes')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDirectoryPanel;
