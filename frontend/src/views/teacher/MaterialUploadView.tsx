import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { teacherApi } from '../../services/api';
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  CheckCircle2, 
  BookOpen, 
  Clock,
  Loader2,
  HardDrive,
  AlertCircle,
  Search,
  X
} from 'lucide-react';

export const MaterialUploadView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [materials, setMaterials] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState<boolean>(true);

  // Form states
  const [titleAmharic, setTitleAmharic] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadMyCourses();
  }, []);

  useEffect(() => {
    setSearchQuery('');
    if (selectedCourseId) {
      loadMaterials();
    } else {
      setMaterials([]);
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

  const loadMaterials = async () => {
    if (!selectedCourseId) return;
    try {
      const mats = await teacherApi.getMaterials(undefined, selectedCourseId);
      setMaterials(mats || []);
    } catch (err) {
      console.error('Error fetching materials', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const TEN_MB = 10 * 1024 * 1024;
      if (file.size > TEN_MB) {
        alert(isAmharic ? 'የፋይሉ መጠን ከ 10MB መብለጥ የለበትም' : 'File size exceeds the 10MB limit');
        return;
      }
      setSelectedFile(file);
      if (!titleAmharic) {
        setTitleAmharic(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !selectedCourseId || !titleAmharic.trim()) {
      alert(isAmharic ? 'እባክዎ ርዕስ እና ፋይል ያስገቡ' : 'Please provide both title and file');
      return;
    }

    const currentCourse = courses.find(c => c.id === selectedCourseId);
    setUploading(true);
    setSuccessMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('courseId', selectedCourseId);
      formData.append('gradeLevel', (currentCourse?.gradeLevel || 4).toString());
      formData.append('title', titleAmharic.trim());
      formData.append('titleAmharic', titleAmharic.trim());
      formData.append('description', description.trim());

      await teacherApi.uploadCourseMaterial(selectedCourseId, formData);
      setSuccessMsg(isAmharic ? 'የትምህርት ማቴሪያሉ በተሳካ ሁኔታ ተጭኗል!' : 'Material uploaded successfully!');
      setTitleAmharic('');
      setDescription('');
      setSelectedFile(null);
      loadMaterials();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error uploading material');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmPrompt = isAmharic 
      ? 'ይህን ማቴሪያል መሰረዝ ይፈልጋሉ?' 
      : 'Are you sure you want to delete this material?';
    if (window.confirm(confirmPrompt)) {
      try {
        await teacherApi.deleteMaterial(id);
        loadMaterials();
      } catch (err) {
        alert(isAmharic ? 'ማቴሪያሉን መሰረዝ አልተቻለም' : 'Failed to delete material');
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMaterials = normalizedQuery
    ? materials.filter((mat) => {
        const title = (mat.title || '').toLowerCase();
        const titleAm = (mat.titleAmharic || '').toLowerCase();
        const fileName = (mat.fileName || '').toLowerCase();
        const desc = (mat.description || '').toLowerCase();
        return (
          title.includes(normalizedQuery) ||
          titleAm.includes(normalizedQuery) ||
          fileName.includes(normalizedQuery) ||
          desc.includes(normalizedQuery)
        );
      })
    : materials;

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
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
          <UploadCloud className="w-6 h-6 text-[#d4af37]" />
          <span>{t('teacher.materials.title')}</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl font-['Noto_Sans_Ethiopic']">
          {t('teacher.materials.subtitle')}
        </p>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Upload Form Card */}
          <div className="lg:col-span-1 bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-colors">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 font-['Noto_Sans_Ethiopic']">
              <UploadCloud className="w-4 h-4 text-[#d4af37]" />
              <span>{t('teacher.materials.uploadBtn')}</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Course Selection Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-['Noto_Sans_Ethiopic']">
                    <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{isAmharic ? 'የተመደቡልዎት ትምህርቶች:' : 'Assigned Courses:'}</span>
                  </label>
                  {selectedCourse && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {selectedCourse.gradeLevel}ኛ ክፍል
                    </span>
                  )}
                </div>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] text-xs sm:text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors"
                  required
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.gradeLevel}ኛ ክፍል - {c.code}: {isAmharic ? c.nameAmharic : c.name}
                    </option>
                  ))}
                </select>

                {selectedCourse && (
                  <div className="mt-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 font-['Noto_Sans_Ethiopic']">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-[#d4af37]" /> ቆይታ፡
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">{selectedCourse.duration || '3 ወር'}</span>
                    </div>
                    {selectedCourse.startDateEthiopic && (
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                        <span>መጀመሪያ: <strong className="text-slate-900 dark:text-white">{selectedCourse.startDateEthiopic}</strong></span>
                        <span>•</span>
                        <span>Mid: <strong className="text-amber-600 dark:text-amber-400">{selectedCourse.midExamDateEthiopic}</strong></span>
                        <span>•</span>
                        <span>Final: <strong className="text-emerald-600 dark:text-emerald-400">{selectedCourse.finalExamDateEthiopic}</strong></span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Title Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                  {isAmharic ? 'የማቴሪያሉ ርዕስ' : 'Material Title'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={titleAmharic}
                  onChange={(e) => setTitleAmharic(e.target.value)}
                  placeholder={isAmharic ? 'ለምሳሌ፡ የቤተክርስቲያን ታሪክ ክፍል አንድ' : 'e.g. Church History Part 1'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] text-xs sm:text-sm font-medium transition-colors"
                  required
                />
              </div>

              {/* Description Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-['Noto_Sans_Ethiopic']">
                  {t('teacher.materials.description')}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder={isAmharic ? 'የትምህርቱ ይዘት ማጠቃለያ...' : 'Brief summary or topic notes...'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#d4af37]/30 focus:border-[#d4af37] text-xs sm:text-sm font-medium transition-colors"
                />
              </div>

              {/* File Uploader */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5 font-['Noto_Sans_Ethiopic']">
                  <HardDrive className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{t('teacher.materials.fileLabel')}</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-200 dark:hover:file:bg-slate-700 transition-colors cursor-pointer"
                  required
                />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  {isAmharic ? 'የሚፈቀደው: PDF, DOCX (እስከ 10MB)' : 'Allowed: PDF, DOCX (up to 10MB)'}
                </p>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                <span>{uploading ? t('teacher.materials.uploading') : t('teacher.materials.uploadBtn')}</span>
              </button>
            </form>
          </div>

          {/* Uploaded Materials List Card */}
          <div className="lg:col-span-2 bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-colors">
            <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-['Noto_Sans_Ethiopic']">
                  <FileText className="w-4 h-4 text-[#d4af37]" />
                  <span>{t('teacher.materials.uploadedList')}</span>
                </h3>
                {selectedCourse && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {selectedCourse.gradeLevel}ኛ ክፍል • {selectedCourse.code} ({normalizedQuery ? `${filteredMaterials.length}/${materials.length}` : materials.length} {isAmharic ? 'ሰነዶች' : 'files'})
                  </span>
                )}
              </div>

              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:max-w-md font-['Noto_Sans_Ethiopic']">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('teacher.materials.searchPlaceholder')}
                    aria-label={t('teacher.materials.searchPlaceholder')}
                    className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 transition-colors"
                      aria-label={t('teacher.materials.clearSearch')}
                      title={t('teacher.materials.clearSearch')}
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
                  <span>{t('teacher.materials.searchBtn')}</span>
                </button>
              </form>
            </div>

            {materials.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs sm:text-sm font-medium font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'ለዚህ ኮርስ የተጫነ ማቴሪያል የለም' : 'No materials uploaded for this course yet.'}
              </div>
            ) : filteredMaterials.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs sm:text-sm font-medium font-['Noto_Sans_Ethiopic'] space-y-3">
                <Search className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-600" />
                <p>{t('teacher.materials.noSearchResults', { query: searchQuery.trim() })}</p>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t('teacher.materials.clearSearch')}</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredMaterials.map((mat) => (
                  <div key={mat.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                          {mat.titleAmharic || mat.title}
                        </h4>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {mat.fileName}
                        </p>
                        {mat.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 italic font-['Noto_Sans_Ethiopic']">
                            "{mat.description}"
                          </p>
                        )}
                        <div className="flex items-center gap-2.5 mt-1 text-[11px] text-slate-400 font-mono">
                          <span>{formatFileSize(mat.fileSize)}</span>
                          <span>•</span>
                          <span>{new Date(mat.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleDelete(mat.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title={t('teacher.materials.delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default MaterialUploadView;
