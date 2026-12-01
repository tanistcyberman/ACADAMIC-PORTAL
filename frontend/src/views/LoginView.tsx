import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAmharic = i18n.language === 'am';

  const routeByRole = (role: string) => {
    if (role === 'ADMIN') navigate('/admin/schedule');
    else if (role === 'TEACHER') navigate('/teacher/gradebook');
    else if (role === 'STUDENT') navigate('/student/dashboard');
    else navigate('/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const loggedUser = await login({ username: username.trim(), password });
      routeByRole(loggedUser.role);
    } catch (err: any) {
      if (!err?.response) {
        setError(
          isAmharic
            ? 'የሰርቨር ግንኙነት ችግር ተፈጥሯል፤ እባክዎ ሰርቨሩ መብራቱን ያረጋግጡ'
            : 'Cannot connect to backend server. Please verify the server is running.'
        );
      } else {
        setError(err?.response?.data?.message || t('auth.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col justify-center items-center px-4 py-8">
      <div className="max-w-md w-full bg-white dark:bg-[#101726] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 relative overflow-hidden transition-colors duration-150">
        
        {/* Top Liturgical Gold Hairline Accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#d4af37]" />

        {/* Institutional Header */}
        <div className="text-center mb-8">
          <img 
            src="/logo.jpg" 
            alt="ምዕራፈ ሕይወት/ሰ/ት/ቤት" 
            className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-sm mx-auto mb-3" 
          />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 font-['Noto_Sans_Ethiopic'] tracking-tight">
            {t('app.title')}
          </h2>
          <p className="text-xs text-[#b89326] dark:text-[#d4af37] font-medium mt-1 font-['Noto_Sans_Ethiopic']">
            {isAmharic ? 'የተከታታይ ትምህርት ክትትል ክፍል' : 'Continuous Education Monitoring Department'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-['Noto_Sans_Ethiopic']">
            {t('auth.loginTitle')}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-['Noto_Sans_Ethiopic']">
              {isAmharic ? 'የተጠቃሚ ስም ወይም ስልክ ቁጥር' : 'Phone Number or Username'}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
              placeholder={isAmharic ? 'ለምሳሌ፡ 0911223344 ወይም teacher2' : 'e.g. 0911223344 or teacher2'}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-['Noto_Sans_Ethiopic']">
              {t('auth.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/40 focus:border-[#d4af37] text-sm transition-colors duration-150"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="space-y-4 pt-2">
            {/* Primary Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] dark:text-navy-950 font-semibold text-sm shadow-sm transition-colors duration-150 flex items-center justify-center gap-2 disabled:opacity-60 font-['Noto_Sans_Ethiopic']"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? t('auth.loggingIn') : (isAmharic ? 'ግባ' : 'Sign In')}</span>
            </button>

            {/* Access Notice for Registered Members */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-semibold font-['Noto_Sans_Ethiopic']">
                <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                <span>{isAmharic ? 'የተመዘገቡ አባላት ብቻ' : 'Registered Members Only'}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-['Noto_Sans_Ethiopic'] leading-relaxed">
                {isAmharic 
                  ? 'ወደ ስርዓቱ መግባት የሚችሉት በሰንበት ትምህርት ቤቱ አስቀድመው የተመዘገቡ ተማሪዎች እና መምህራን ብቻ ናቸው። አዲስ ለተመዘገቡ ተማሪዎች የመግቢያ ስም እና የመጀመሪያ የይለፍ ቃል የተመዘገቡበት ስልክ ቁጥር ነው።'
                  : 'Access is restricted to registered students and teachers. For newly enrolled students, your registered phone number serves as your username and initial password.'}
              </p>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};

export default LoginView;
