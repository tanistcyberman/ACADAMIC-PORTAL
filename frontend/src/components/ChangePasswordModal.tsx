import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authApi } from '../services/api';
import { 
  KeyRound, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Lock
} from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMsg(null);
    setSuccessMsg(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg(isAmharic ? 'እባክዎ የአሁኑን የይለፍ ቃል ያስገቡ' : 'Please enter your current password');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg(isAmharic ? 'አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም ቁጥሮች መሆን አለበት' : 'New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg(isAmharic ? 'አዲሱ የይለፍ ቃልና ማረጋገጫው አይመሳሰሉም' : 'New passwords do not match');
      return;
    }

    if (currentPassword === newPassword) {
      setErrorMsg(isAmharic ? 'አዲሱ የይለፍ ቃል ከአሁኑ ጋር አንድ ዓይነት መሆን የለበትም' : 'New password cannot be the same as current password');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.changePassword(currentPassword, newPassword);
      setSuccessMsg(
        isAmharic 
          ? (res?.message || 'የይለፍ ቃልዎ በተሳካ ሁኔታ ተቀይሯል!') 
          : 'Password changed successfully!'
      );
      setTimeout(() => {
        handleClose();
      }, 1800);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isAmharic ? 'የይለፍ ቃል መቀየር አልተቻለም' : 'Failed to change password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111a2e] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-[95vw] max-w-md overflow-hidden flex flex-col">
        
        {/* Modal Header */}
        <div className="bg-slate-900 dark:bg-[#101726] text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-[#d4af37] shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base tracking-tight font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'የይለፍ ቃል መቀየሪያ' : 'Change Password'}
              </h3>
              <p className="text-[11px] text-slate-400 font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'የመለያዎን የይለፍ ቃል እዚህ ያድሱ' : 'Update your account login password'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'የአሁኑ የይለፍ ቃል' : 'Current Password'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'አዲስ የይለፍ ቃል (ቢያንስ 6 ፊደላት)' : 'New Password (min 6 characters)'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-['Noto_Sans_Ethiopic']">
                {isAmharic ? 'አዲሱን የይለፍ ቃል ያረጋግጡ' : 'Confirm New Password'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-xs sm:text-sm font-medium transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] dark:text-navy-950 font-semibold text-xs sm:text-sm shadow-sm transition-colors duration-150 flex items-center justify-center gap-2 disabled:opacity-60 font-['Noto_Sans_Ethiopic']"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? (isAmharic ? 'በመቀየር ላይ...' : 'Updating...') : (isAmharic ? 'የይለፍ ቃል ቀይር' : 'Update Password')}</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
              >
                {isAmharic ? 'ተመለስ' : 'Cancel'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
