import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../services/api';
import { UserCheck, AlertTriangle, CheckCircle, X, Loader2, ShieldAlert } from 'lucide-react';

interface PromotionTriggerComponentProps {
  gradeLevel?: number;
  onCompleted?: () => void;
}

export const PromotionTriggerComponent: React.FC<PromotionTriggerComponentProps> = ({ 
  gradeLevel, 
  onCompleted 
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleOpen = () => {
    setResult(null);
    setIsOpen(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const res = await adminApi.triggerPromotion(gradeLevel);
      setResult(res);
      if (onCompleted) onCompleted();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Promotion execution failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150"
      >
        <UserCheck className="w-4 h-4" />
        <span>{t('admin.promotion.triggerBtn')}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#111a2e] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 relative text-slate-900 dark:text-slate-100">
            
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {!result ? (
              <div>
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#d4af37] mb-4 mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white text-center mb-2 font-['Noto_Sans_Ethiopic']">
                  {t('admin.promotion.modalTitle')}
                </h3>

                <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-xs sm:text-sm mb-6 flex gap-3 items-start leading-relaxed font-['Noto_Sans_Ethiopic']">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p>{t('admin.promotion.modalWarning')}</p>
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    disabled={loading}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-xs sm:text-sm transition-colors"
                  >
                    {t('admin.promotion.cancel')}
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{t('admin.promotion.confirm')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-['Noto_Sans_Ethiopic']">
                  {t('admin.promotion.successTitle')}
                </h3>

                <div className="grid grid-cols-3 gap-3 my-6 text-center">
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="block text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{result.promotedCount}</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">{t('admin.promotion.promotedCount')}</span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="block text-2xl font-bold font-mono text-[#d4af37]">{result.graduatedCount}</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">{t('admin.promotion.graduatedCount')}</span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="block text-2xl font-bold font-mono text-slate-600 dark:text-slate-400">{result.retainedCount}</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 font-['Noto_Sans_Ethiopic']">{t('admin.promotion.retainedCount')}</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors"
                >
                  {t('admin.promotion.cancel') === 'Cancel' ? 'Done' : 'እሺ (ተጠናቋል)'}
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
};
