import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../services/api';
import { PromotionTriggerComponent } from '../../components/PromotionTriggerComponent';
import { formatSectionLabel, hasGrade9Section } from '../../utils/section';
import { 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Layers, 
  Sparkles, 
  Loader2,
  LayoutGrid,
  Table as TableIcon,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

export const PromotionView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  const [selectedGrade, setSelectedGrade] = useState<number | undefined>(undefined);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');
  const [tableZoom, setTableZoom] = useState<number>(100);

  useEffect(() => {
    loadCandidates();
  }, [selectedGrade]);

  const loadCandidates = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPromotionCandidates(selectedGrade);
      setCandidates(res);
    } catch (err: any) {
      console.error('Error fetching promotion candidates', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Promotion Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5 font-['Noto_Sans_Ethiopic']">
            <UserCheck className="w-6 h-6 text-[#d4af37]" />
            <span>{t('admin.promotion.title')}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl font-['Noto_Sans_Ethiopic']">
            {t('admin.promotion.subtitle')}
          </p>
        </div>

        {/* Promotion Trigger Component with Modal */}
        <PromotionTriggerComponent 
          gradeLevel={selectedGrade} 
          onCompleted={() => loadCandidates()} 
        />
      </div>

      {/* Grade Selector & Mobile View Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-xl bg-white dark:bg-[#111a2e] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap mr-1">
            <Layers className="w-3.5 h-3.5 text-[#d4af37]" />
            {t('admin.schedule.gradeFilter')}:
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

      {/* Candidates Evaluation Table */}
      <div className="bg-white dark:bg-[#111a2e] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-colors duration-150">
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-medium flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#d4af37]" />
            <span>{isAmharic ? 'የማስተላለፍ ሁኔታዎችን በማስላት ላይ...' : 'Evaluating student candidates...'}</span>
          </div>
        ) : candidates.length === 0 ? (
          <div className="py-16 text-center text-slate-400 font-medium text-xs sm:text-sm">
            {isAmharic ? 'ምንም የሚተላለፉ ተማሪዎች አልተገኙም' : 'No student candidates found.'}
          </div>
        ) : (
          <>
            {/* Mobile Promotion Cards (for Phones) */}
            <div className={`p-3 space-y-2.5 ${mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden'}`}>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pb-1 font-['Noto_Sans_Ethiopic']">
                <span>{isAmharic ? 'የተማሪዎች ማስተላለፊያ ካርድ እይታ' : 'Promotion Candidate Cards'}</span>
                <span>{candidates.length} {isAmharic ? 'ተማሪዎች' : 'candidates'}</span>
              </div>
              {candidates.map((cand, idx) => (
                <div
                  key={cand.studentId}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                      <span className="font-mono font-bold text-xs text-[#d4af37] bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {cand.studentCode}
                      </span>
                    </div>
                    {cand.passed ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        {isAmharic ? 'አልፏል (≥50%)' : 'Passed (≥50%)'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                        <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                        {isAmharic ? 'አላለፈም (<50%)' : 'Below 50%'}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                      {isAmharic ? (cand.fullNameAmharic || cand.fullName) : cand.fullName}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{cand.fullName}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center font-['Noto_Sans_Ethiopic']">
                    <div className="bg-white dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'የአሁን ክፍል' : 'Current Grade'}</span>
                      <div className="inline-flex items-center justify-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{cand.previousGrade}ኛ ክፍል</span>
                        {hasGrade9Section(cand.previousGrade, cand.section) && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                            {formatSectionLabel(cand.previousGrade, cand.section)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 block">{isAmharic ? 'አማካይ ውጤት' : 'Average Score'}</span>
                      <span className="font-mono font-bold text-base text-[#d4af37]">{cand.averageScore}%</span>
                    </div>
                  </div>

                  {/* Projected Progression Banner */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 font-['Noto_Sans_Ethiopic']">
                    <span className="text-[10px] text-slate-400 block mb-1">
                      {isAmharic ? 'የማለፊያ ውሳኔ፡' : 'Projected decision:'}
                    </span>
                    {cand.actionTaken === 'GRADUATED' ? (
                      <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-semibold text-xs flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
                        <span>{isAmharic ? 'ተመርቋል (10ኛ ክፍል አጠናቋል)' : 'Graduates (Completed Grade 10)'}</span>
                      </div>
                    ) : cand.actionTaken === 'PROMOTED' ? (
                      <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold text-xs flex items-center justify-between">
                        <span>{cand.previousGrade}ኛ ክፍል</span>
                        <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="font-bold">{cand.newGrade}ኛ ክፍል ያልፋል</span>
                      </div>
                    ) : (
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-xs">
                        {isAmharic ? `ይደግማል (${cand.previousGrade}ኛ ክፍል)` : `Retained (Grade ${cand.previousGrade})`}
                      </div>
                    )}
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
                      <th className="px-4 py-3">{isAmharic ? 'ተማሪ' : 'Student'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'የአሁን ክፍል' : 'Current Grade'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'አማካይ ውጤት' : 'Average Score'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'ሁኔታ' : 'Status'}</th>
                      <th className="px-4 py-3">{isAmharic ? 'የማለፊያ ውሳኔ' : 'Projected Progression'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {candidates.map((cand, idx) => (
                      <tr key={cand.studentId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors duration-150">
                        <td className="px-4 py-3 text-xs font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic']">
                            {isAmharic ? (cand.fullNameAmharic || cand.fullName) : cand.fullName}
                          </div>
                          <div className="text-xs font-mono text-slate-400">
                            {cand.studentCode} • {cand.fullName}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono">
                              {cand.previousGrade}ኛ ክፍል
                            </span>
                            {hasGrade9Section(cand.previousGrade, cand.section) && (
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70">
                                {formatSectionLabel(cand.previousGrade, cand.section)}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {cand.averageScore}%
                        </td>
                        <td className="px-4 py-3">
                          {cand.passed ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              {isAmharic ? 'አልፏል (≥50%)' : 'Passed (≥50%)'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                              <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                              {isAmharic ? 'አላለፈም (<50%)' : 'Below 50%'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {cand.actionTaken === 'GRADUATED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 font-semibold text-xs">
                              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                              {isAmharic ? 'ተመርቋል (10ኛ ክፍል አጠናቋል)' : 'Graduates (Completed Grade 10)'}
                            </span>
                          ) : cand.actionTaken === 'PROMOTED' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 font-semibold text-xs">
                              <span>{cand.previousGrade}ኛ</span>
                              <ArrowRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>{cand.newGrade}ኛ ክፍል ያልፋል</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium text-xs">
                              {isAmharic ? `ይደግማል (${cand.previousGrade}ኛ ክፍል)` : `Retained (Grade ${cand.previousGrade})`}
                            </span>
                          )}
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

export default PromotionView;
