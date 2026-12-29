import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../services/api';
import { formatSectionLabel, hasGrade9Section } from '../../utils/section';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { 
  FileSpreadsheet, 
  Download, 
  Printer, 
  FileText, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Clock,
  Loader2,
  LayoutGrid,
  Table as TableIcon,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

export const GradeExportView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  const [selectedGrade, setSelectedGrade] = useState<number | undefined>(undefined);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');
  const [tableZoom, setTableZoom] = useState<number>(100);

  useEffect(() => {
    loadSummary();
  }, [selectedGrade]);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getGradesSummary(selectedGrade);
      setData(res);
    } catch (err: any) {
      console.error('Error fetching grades summary', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    const sheetData = data.map(item => {
      const row: any = {
        'Student Code': item.studentCode,
        'Full Name (Amharic)': item.fullNameAmharic,
        'Full Name (English)': item.fullName,
        'Grade Level': item.gradeLevel,
        'Section': hasGrade9Section(item.gradeLevel, item.section) ? formatSectionLabel(item.gradeLevel, item.section) : '',
        'Overall Average (%)': item.overallAverage,
        'Academic Decision': item.overallStatus
      };
      item.courses.forEach((c: any) => {
        row[`${c.courseName} (Total)`] = c.totalScore ?? 'N/A';
        row[`${c.courseName} (Decision)`] = c.status;
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Grades Summary');
    XLSX.writeFile(workbook, `Academic_Grades_Summary_${selectedGrade ? `Grade_${selectedGrade}` : 'All_Grades'}.xlsx`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF();
    doc.text(
      `Academic Portal - Grade Report Summary ${selectedGrade ? `(Grade ${selectedGrade})` : '(All Grades)'}`, 
      14, 
      15
    );

    const hasSectionColumn = data.some(item => hasGrade9Section(item.gradeLevel, item.section));
    const head = hasSectionColumn
      ? [['#', 'Student Code', 'Name', 'Grade', 'Section', 'Average', 'Decision']]
      : [['#', 'Student Code', 'Name', 'Grade', 'Average', 'Decision']];
    const body = data.map((item, idx) =>
      hasSectionColumn
        ? [
            idx + 1,
            item.studentCode,
            item.fullName,
            item.gradeLevel,
            hasGrade9Section(item.gradeLevel, item.section) ? formatSectionLabel(item.gradeLevel, item.section) : '',
            `${item.overallAverage}%`,
            item.overallStatus
          ]
        : [
            idx + 1,
            item.studentCode,
            item.fullName,
            item.gradeLevel,
            `${item.overallAverage}%`,
            item.overallStatus
          ]
    );

    (doc as any).autoTable({
      head,
      body,
      startY: 22,
      theme: 'grid',
      styles: { fontSize: 8 }
    });

    doc.save(`Academic_Grades_Summary_${selectedGrade ? `Grade_${selectedGrade}` : 'All'}.pdf`);
  };

  const handleExportCsv = () => {
    let csv = '\uFEFFStudent Code,Name Amharic,Name English,Grade,Section,Average,Decision\n';
    data.forEach(item => {
      const sectionVal = hasGrade9Section(item.gradeLevel, item.section) ? formatSectionLabel(item.gradeLevel, item.section) : '';
      csv += `"${item.studentCode}","${item.fullNameAmharic}","${item.fullName}",${item.gradeLevel},"${sectionVal}",${item.overallAverage},"${item.overallStatus}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Grades_Summary_${selectedGrade || 'All'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <FileSpreadsheet className="w-6 h-6 text-[#d4af37]" />
            <span>{t('admin.export.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl font-['Noto_Sans_Ethiopic']">
            {t('admin.export.subtitle')}
          </p>
        </div>

        {/* Action Buttons: Excel, PDF, CSV */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
          >
            <Download className="w-4 h-4" />
            <span>{t('admin.export.exportExcel')}</span>
          </button>

          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
          >
            <Printer className="w-4 h-4" />
            <span>{t('admin.export.exportPdf')}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
          >
            <FileText className="w-4 h-4 text-[#d4af37]" />
            <span>{t('admin.export.exportCsv')}</span>
          </button>
        </div>
      </div>

      {/* Grade Level Filter & Mobile View Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap mr-1">
            <Filter className="w-3.5 h-3.5 text-[#d4af37]" />
            {t('admin.export.filterGrade')}:
          </span>
          <button
            onClick={() => setSelectedGrade(undefined)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
              selectedGrade === undefined
                ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {t('admin.export.allGrades')}
          </button>
          {[4, 5, 6, 7, 8, 9, 10].map(grade => (
            <button
              key={grade}
              onClick={() => setSelectedGrade(grade)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                selectedGrade === grade
                  ? 'bg-navy-900 text-white dark:bg-[#d4af37] dark:text-navy-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {grade}
            </button>
          ))}
        </div>

        {/* Mobile View Toggle & Zoom */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 md:hidden pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
          <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <button
              type="button"
              onClick={() => setMobileViewMode('cards')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                mobileViewMode === 'cards'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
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
      </div>

      {/* Summary Data Table */}
      <div className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-colors duration-150">
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#d4af37]" />
            <span>{isAmharic ? 'የውጤት ሪፖርቱን በመጫን ላይ...' : 'Loading grades report...'}</span>
          </div>
        ) : data.length === 0 ? (
          <div className="py-20 text-center text-slate-400 font-medium text-xs sm:text-sm">
            {isAmharic ? 'ምንም የተማሪዎች የውጤት መረጃ አልተገኘም' : 'No student grade records found.'}
          </div>
        ) : (
          <>
            {/* Mobile Grade Cards (for Phones) */}
            <div className={`p-3 space-y-2.5 ${mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden'}`}>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pb-1 font-['Noto_Sans_Ethiopic']">
                <span>{isAmharic ? 'የተማሪዎች ውጤት ካርድ እይታ' : 'Grade Cards View'}</span>
                <span>{data.length} {isAmharic ? 'ተማሪዎች' : 'students'}</span>
              </div>
              {data.map((row, idx) => (
                <div
                  key={row.studentCode}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                      <span className="font-mono font-bold text-xs text-[#d4af37] bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {row.studentCode}
                      </span>
                    </div>
                    {row.overallStatus === 'PASSED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        {t('admin.export.passed')}
                      </span>
                    ) : row.overallStatus === 'FAILED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                        <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                        {t('admin.export.failed')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                        <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        {t('admin.export.pending')}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                      {isAmharic ? (row.fullNameAmharic || row.fullName) : row.fullName}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.fullName}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center font-['Noto_Sans_Ethiopic']">
                    <div className="bg-white dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'ክፍል' : 'Grade'}</span>
                      <div className="inline-flex items-center justify-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{row.gradeLevel}ኛ ክፍል</span>
                        {hasGrade9Section(row.gradeLevel, row.section) && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                            {formatSectionLabel(row.gradeLevel, row.section)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'አጠቃላይ አማካይ' : 'Overall Average'}</span>
                      <span className="font-mono font-bold text-base text-[#d4af37]">{row.overallAverage}%</span>
                    </div>
                  </div>

                  {/* Course marks breakdown pills */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-1.5 font-['Noto_Sans_Ethiopic']">
                      {isAmharic ? 'የትምህርቶች ውጤቶች፡' : 'Course breakdown:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {row.courses.map((c: any) => (
                        <span 
                          key={c.courseCode} 
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 font-mono"
                          title={`${c.courseName}: Mid ${c.midMark ?? '-'} / Final ${c.finalMark ?? '-'}`}
                        >
                          {c.courseCode}: <strong className="text-slate-900 dark:text-slate-100">{c.totalScore ?? '-'}%</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop / Zoomable Table View */}
            <div className={`overflow-x-auto ${mobileViewMode === 'table' ? 'block' : 'hidden md:block'}`}>
              {mobileViewMode === 'table' && (
                <div className="md:hidden px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-['Noto_Sans_Ethiopic']">
                  <span>{isAmharic ? '← ወደ ጎን ያንሸራትቱ' : '← Scroll horizontally'}</span>
                  <span>{isAmharic ? `መጠነ-ዕይታ፡ ${tableZoom}%` : `Zoom: ${tableZoom}%`}</span>
                </div>
              )}
              <div style={{ zoom: mobileViewMode === 'table' && tableZoom !== 100 ? `${tableZoom}%` : undefined }}>
                <table className="w-full text-left text-sm min-w-[700px]">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs font-semibold border-b border-slate-200 dark:border-slate-800 sticky top-0">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">{t('admin.export.colStudent')}</th>
                      <th className="px-4 py-3">{t('admin.export.colGrade')}</th>
                      <th className="px-4 py-3">{t('admin.export.colAverage')}</th>
                      <th className="px-4 py-3">{t('admin.export.colDecision')}</th>
                      <th className="px-4 py-3">{isAmharic ? 'የትምህርቶች ውጤት ዝርዝር' : 'Course Marks Summary'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {data.map((row, idx) => (
                      <tr key={row.studentCode} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors duration-150">
                        <td className="px-4 py-3 text-xs font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
                            {isAmharic ? (row.fullNameAmharic || row.fullName) : row.fullName}
                          </div>
                          <div className="text-xs font-mono text-slate-400">
                            {row.studentCode} • {row.fullName}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono">
                              {row.gradeLevel}ኛ ክፍል
                            </span>
                            {hasGrade9Section(row.gradeLevel, row.section) && (
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                                {formatSectionLabel(row.gradeLevel, row.section)}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                          {row.overallAverage}%
                        </td>
                        <td className="px-4 py-3">
                          {row.overallStatus === 'PASSED' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              {t('admin.export.passed')}
                            </span>
                          ) : row.overallStatus === 'FAILED' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                              <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                              {t('admin.export.failed')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              {t('admin.export.pending')}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5 max-w-md">
                            {row.courses.map((c: any) => (
                              <span 
                                key={c.courseCode} 
                                className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono"
                                title={`${c.courseName}: Mid ${c.midMark ?? '-'} / Final ${c.finalMark ?? '-'}`}
                              >
                                {c.courseCode}: <strong className="text-slate-900 dark:text-slate-100">{c.totalScore ?? '-'}%</strong>
                              </span>
                            ))}
                          </div>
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
    </div>
  );
};

export default GradeExportView;
