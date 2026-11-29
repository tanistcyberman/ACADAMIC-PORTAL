import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle, Loader2, UserPlus } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setError('የሰርቨር ግንኙነት ችግር ተፈጥሯል፤ እባክዎ ሰርቨሩ መብራቱን ያረጋግጡ (Cannot connect to backend server. Please verify the server is running.)');
      } else {
        setError(err?.response?.data?.message || t('auth.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="max-w-md w-full bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 relative overflow-hidden transition-colors duration-200">
        
        {/* Top Gold Border */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-navy-900 via-gold-500 to-navy-900" />

        {/* Header with Official Church Centennial Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <img 
            src="/logo.jpg" 
            alt="ምዕራፈ ሕይወት/ሰ/ት/ቤት" 
            className="w-20 h-20 rounded-full object-cover ring-2 ring-[#d4af37]/60 shadow-md mx-auto mb-3" 
          />
          <h2 className="text-xl sm:text-2xl font-black text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic'] tracking-tight">
            ምዕራፈ ሕይወት/ሰ/ት/ቤት
          </h2>
          <p className="text-xs text-gold-600 dark:text-gold-400 font-semibold mt-1 font-['Noto_Sans_Ethiopic']">
            የተከታታይ_ትምህርት_ክትትል_ክፍል
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-['Noto_Sans_Ethiopic']">
            {t('auth.loginTitle')}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-navy-900 dark:text-gold-400" />
              የመግቢያ ስም ወይም ስልክ ቁጥር (Username / Phone Number)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
              placeholder="ለምሳሌ፡ teacher2 ወይም 0922334455"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-navy-900 dark:text-gold-400" />
              {t('auth.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="space-y-3 mt-6">
            {/* Sign In Button with yellow background and black text (#000000 / text-black) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-black font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 border border-gold-600/40 active:scale-[0.98]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
              <span className="text-black font-black">{loading ? t('auth.loggingIn') : (i18n.language === 'am' ? 'ግባ (Sign In)' : 'Sign In')}</span>
            </button>

            {/* Create Account / Sign Up Button */}
            <Link
              to="/register"
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm border border-slate-300 dark:border-slate-700 transition-all flex items-center justify-center gap-2 active:scale-[0.98] shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-gold-500" />
              <span>{i18n.language === 'am' ? 'አካውንት ይፍጠሩ (Create Account / Sign Up)' : 'Create Account / Sign Up'}</span>
            </Link>
          </div>
        </form>

      </div>
    </div>
  );
};

export default LoginView;