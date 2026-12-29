import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../services/api';
import { StudentDirectoryPanel } from '../../components/StudentDirectoryPanel';
import {
  GRADE_9_SECTION_OPTIONS,
  normalizeSectionForGrade,
} from '../../utils/section';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle, 
  Download, 
  FileText,
  Loader2,
  Check
} from 'lucide-react';

export const StudentImportView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [committing, setCommitting] = useState<boolean>(false);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);
  const [importVersion, setImportVersion] = useState<number>(0);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      alert(isAmharic ? 'እባክዎ የ CSV ፋይል ብቻ ይምረጡ' : 'Please upload a CSV file only.');
      return;
    }
    setSelectedFile(file);
    setLoading(true);
    setImportSuccessMessage(null);

    try {
      const res = await adminApi.previewStudentCsv(file);
      if (res && Array.isArray(res.rows)) {
        const normalizedRows = res.rows.map((r: any) => {
          const grade = Number(r.data?.gradeLevel);
          const normalizedSection =
            grade === 9
              ? normalizeSectionForGrade(grade, r.data?.section) || (r.isValid ? 'B' : '')
              : null;
          return {
            ...r,
            data: {
              ...r.data,
              section: grade === 9 ? normalizedSection : null,
            },
          };
        });
        setPreviewData({ ...res, rows: normalizedRows });
      } else {
        setPreviewData(res);
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error parsing CSV file');
      setSelectedFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewSectionChange = (rowNumber: number, nextSection: string) => {
    setPreviewData((prev: any) => {
      if (!prev || !Array.isArray(prev.rows)) return prev;
      return {
        ...prev,
        rows: prev.rows.map((r: any) => {
          if (r.rowNumber !== rowNumber) return r;
          const grade = Number(r.data?.gradeLevel);
          return {
            ...r,
            data: {
              ...r.data,
              section: grade === 9 ? (nextSection || null) : null,
            },
          };
        }),
      };
    });
  };

  const handleCommit = async () => {
    if (!previewData || !previewData.rows) return;
    setCommitting(true);
    try {
      const validStudents = previewData.rows
        .filter((r: any) => r.isValid)
        .map((r: any) => {
          const grade = Number(r.data?.gradeLevel);
          return {
            ...r.data,
            section: grade === 9 ? (normalizeSectionForGrade(grade, r.data?.section) || null) : null,
          };
        });

      const res = await adminApi.commitStudentImport(validStudents);
      setImportSuccessMessage(
        isAmharic 
          ? `${res.importedCount} ተማሪዎች በተሳካ ሁኔታ ወደ ዳታቤዝ ገብተዋል!`
          : `${res.importedCount} student records successfully imported into database!`
      );
      setPreviewData(null);
      setSelectedFile(null);
      setImportVersion(prev => prev + 1);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Import commit failed');
    } finally {
      setCommitting(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csvContent = 
      '\uFEFF' + // UTF-8 BOM
      'fullNameAmharic,fullName,gradeLevel,gender,section,phoneNumber\n' +
      'ካሌብ ሙላቱ,Kaleb Mulatu,4,M,,0911000110\n' +
      'ሀዊ ቶሎሳ,Hawi Tolosa,4,F,,0911000111\n' +
      'ያሬድ ጥላሁን,Yared Tilahun,5,M,,0911000112\n' +
      'ፍቅርተ ተሾመ,Fikirte Teshome,5,F,,0911000113\n' +
      'ሮቤል ሰሎሞን,Robel Solomon,6,M,,0911000114\n' +
      'ቤተልሔም ኃይሉ,Bethlehem Hailu,6,F,,0911000115\n' +
      'ቢንያም መስፍን,Biniyam Mesfin,7,M,,0911000116\n' +
      'ኤደን ወርቁ,Eden Worku,7,F,,0911000117\n' +
      'አማኑኤል ግርማ,Amanuel Girma,8,M,,0911000118\n' +
      'ሳሮን ዳንኤል,Saron Daniel,8,F,,0911000119\n' +
      'ዮሐንስ ነጋሽ,Yohannes Negash,9,M,B,0911000120\n' +
      'ብሌን አስራት,Blen Asrat,9,F,B,0911000121\n' +
      'ዳዊት አለማየሁ,Dawit Alemayehu,10,M,,0911000122\n' +
      'ሀናን ከማል,Hanan Kemal,10,F,,0911000123\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sample_students_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <UploadCloud className="w-6 h-6 text-[#d4af37]" />
            <span>{t('admin.import.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl font-['Noto_Sans_Ethiopic']">
            {t('admin.import.subtitle')}
          </p>
        </div>

        <button
          onClick={downloadSampleTemplate}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-[#d4af37]" />
          <span>{t('admin.import.downloadTemplate')}</span>
        </button>
      </div>

      {importSuccessMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-medium flex items-center gap-2 shadow-sm">
          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{importSuccessMessage}</span>
        </div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-colors duration-150 ${
          dragActive
            ? 'border-[#d4af37] bg-amber-500/10'
            : 'border-slate-300 dark:border-slate-700 hover:border-[#d4af37] bg-white dark:bg-[#111a2e]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="hidden"
        />

        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] mx-auto mb-3">
          <FileSpreadsheet className="w-6 h-6 text-[#d4af37]" />
        </div>

        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 mb-1 font-['Noto_Sans_Ethiopic']">
          {selectedFile ? selectedFile.name : t('admin.import.dragDrop')}
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 max-w-md mx-auto mb-2 font-['Noto_Sans_Ethiopic']">
          {t('admin.import.supportsUtf8')}
        </p>

        {loading && (
          <div className="flex items-center justify-center gap-2 text-xs text-[#d4af37] font-semibold mt-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{isAmharic ? 'የ CSV ፋይሉን በመመርመር ላይ...' : 'Validating CSV rows...'}</span>
          </div>
        )}
      </div>

      {/* Validation Preview Table */}
      {previewData && (
        <div className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-colors duration-150">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-['Noto_Sans_Ethiopic']">
                <FileText className="w-4 h-4 text-[#d4af37]" />
                {t('admin.import.previewTitle')}
              </h3>
              <div className="flex items-center gap-3 mt-1 text-xs font-medium">
                <span className="text-slate-600 dark:text-slate-400">
                  {t('admin.import.totalRows')}: <strong className="text-slate-900 dark:text-slate-200 font-mono">{previewData.totalRows}</strong>
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 font-mono">
                  {t('admin.import.validRows')}: {previewData.validRowsCount}
                </span>
                {previewData.invalidRowsCount > 0 && (
                  <span className="text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900 font-mono">
                    {t('admin.import.invalidRows')}: {previewData.invalidRowsCount}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleCommit}
              disabled={committing || previewData.validRowsCount === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-50"
            >
              {committing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{t('admin.import.commitBtn')} ({previewData.validRowsCount})</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {(() => {
              const hasGrade9Rows = previewData.rows.some((r: any) => Number(r.data?.gradeLevel) === 9);
              return (
                <table className="w-full text-left text-sm min-w-[700px]">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">{t('admin.import.colRow')}</th>
                      <th className="px-4 py-3">{t('admin.import.colNameAm')}</th>
                      <th className="px-4 py-3">{t('admin.import.colNameEn')}</th>
                      <th className="px-4 py-3">{t('admin.import.colGrade')}</th>
                      {hasGrade9Rows && (
                        <th className="px-4 py-3">{t('admin.import.colSection')}</th>
                      )}
                      <th className="px-4 py-3">{t('admin.import.colGender')}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ስልክ ቁጥር' : 'Phone'}</th>
                      <th className="px-4 py-3">{t('admin.import.colStatus')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {previewData.rows.map((row: any) => (
                      <tr key={row.rowNumber} className={row.isValid ? 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40 text-slate-900 dark:text-slate-100' : 'bg-rose-50/40 dark:bg-rose-950/20 text-rose-900 dark:text-rose-200'}>
                        <td className="px-4 py-3 text-slate-400 font-mono text-xs">{row.rowNumber}</td>
                        <td className="px-4 py-3 font-medium font-['Noto_Sans_Ethiopic']">{row.data.fullNameAmharic}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{row.data.fullName}</td>
                        <td className="px-4 py-3 font-semibold font-mono">{row.data.gradeLevel}</td>
                        {hasGrade9Rows && (
                          <td className="px-4 py-3">
                            {Number(row.data.gradeLevel) === 9 ? (
                              <select
                                value={row.data.section || ''}
                                onChange={(e) => handlePreviewSectionChange(row.rowNumber, e.target.value)}
                                className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40"
                                aria-label={t('admin.import.colSection')}
                              >
                                {GRADE_9_SECTION_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    9{opt}
                                  </option>
                                ))}
                                <option value="">{isAmharic ? 'ምንም' : 'None'}</option>
                              </select>
                            ) : null}
                          </td>
                        )}
                        <td className="px-4 py-3 text-xs">{row.data.gender}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">{row.data.phoneNumber || '-'}</td>
                        <td className="px-4 py-3">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle className="w-3 h-3" /> Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900" title={row.errors.join('; ')}>
                              <AlertCircle className="w-3 h-3" /> {row.errors[0]}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          </div>
        </div>
      )}

      {/* Live Database Students Directory */}
      <div className="pt-2">
        <StudentDirectoryPanel refreshTrigger={importVersion} />
      </div>
    </div>
  );
};

export default StudentImportView;
