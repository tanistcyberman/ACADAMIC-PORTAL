import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { studentApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Download, 
  FileText, 
  BookOpen, 
  Layers, 
  FolderDown,
  Loader2
} from 'lucide-react';

export const MaterialDownloadHub: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  const { user } = useAuth();
  const [coursesData, setCoursesData] = useState<any[]>([]);
  const [gradeLevel, setGradeLevel] = useState<number>(4);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadMaterials();
  }, [user]);

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const res = await studentApi.getMaterials(user?.studentId);
      setCoursesData(res.courses || []);
      setGradeLevel(res.gradeLevel || 4);
    } catch (err) {
      console.error('Error fetching materials hub', err);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleDownload = (materialId: string) => {
    window.open(`/api/student/download/${materialId}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Grade Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <FolderDown className="w-6 h-6 text-[#d4af37]" />
            <span>{t('student.materials.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl font-['Noto_Sans_Ethiopic']">
            {t('student.materials.subtitle')}
          </p>
        </div>

        <span className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm shadow-sm flex items-center gap-2 font-['Noto_Sans_Ethiopic']">
          <Layers className="w-4 h-4 text-[#d4af37]" />
          <span>{isAmharic ? `${gradeLevel}ኛ ክፍል ሥርዓተ ትምህርት` : `Grade ${gradeLevel} Curriculum`}</span>
        </span>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
          <span className="font-['Noto_Sans_Ethiopic'] text-sm">
            {isAmharic ? 'የትምህርት ማቴሪያሎችን በመጫን ላይ...' : 'Loading course materials hub...'}
          </span>
        </div>
      ) : coursesData.length === 0 ? (
        <div className="py-20 text-center text-slate-400 font-medium text-xs sm:text-sm font-['Noto_Sans_Ethiopic']">
          {isAmharic ? 'ለክፍልዎ የተጫኑ ማቴሪያሎች አልተገኙም' : 'No curriculum materials available yet.'}
        </div>
      ) : (
        /* Card-based Grid Displaying PDFs/Docs Organized by Course */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coursesData.map(({ course, materials }) => (
            <div 
              key={course.id}
              className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-colors flex flex-col justify-between"
            >
              <div>
                {/* Course Header */}
                <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {course.code}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1 font-['Noto_Sans_Ethiopic']">
                        {isAmharic ? course.nameAmharic : course.name}
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-mono shrink-0">
                    {materials.length} {isAmharic ? 'ሰነዶች' : (materials.length === 1 ? 'file' : 'files')}
                  </span>
                </div>

                {/* Materials List for Course */}
                {materials.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs italic font-['Noto_Sans_Ethiopic']">
                    {t('student.materials.noMaterials')}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {materials.map((mat: any) => (
                      <div
                        key={mat.id}
                        className="p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-[#d4af37]/40 flex items-center justify-between gap-3 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0 shadow-xs">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate font-['Noto_Sans_Ethiopic']">
                              {isAmharic ? (mat.titleAmharic || mat.title) : mat.title}
                            </h4>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate mt-0.5">
                              {mat.fileName} • {formatFileSize(mat.fileSize)}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDownload(mat.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs shadow-sm transition-colors duration-150 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t('student.materials.download')}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {(course.descriptionAmharic || course.description) && (
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 text-right">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-['Noto_Sans_Ethiopic']">
                    {isAmharic ? course.descriptionAmharic : course.description}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MaterialDownloadHub;
