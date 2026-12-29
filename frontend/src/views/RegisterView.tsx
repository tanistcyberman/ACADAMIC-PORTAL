import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { GRADE_9_SECTION_OPTIONS } from '../utils/section';
import { Lock, User, Phone, AlertCircle, Loader2, CheckCircle2, ArrowLeft, Shield } from 'lucide-react';

export const RegisterView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [fullNameAmharic, setFullNameAmharic] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [gradeLevel, setGradeLevel] = useState<number>(4);
  const [section, setSection] = useState<string>('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const routeByRole = (userRole: string) => {
    if (userRole === 'ADMIN') navigate('/admin/schedule');
    else if (userRole === 'TEACHER') navigate('/teacher/gradebook');
    else if (userRole === 'STUDENT') navigate('/student/dashboard');
    else navigate('/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!username.trim() || !fullName.trim() || !phoneNumber.trim() || !password) {
      setError(i18n.language === 'am' ? 'እባክዎ ሁሉንም አስፈላጊ መረጃዎች ይሙሉ' : 'Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      setError(i18n.language === 'am' ? 'የይለፍ ቃሎቹ አይዛመዱም' : 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError(i18n.language === 'am' ? 'የይለፍ ቃል ቢያንስ 6 ፊደላት ወይም ቁጥሮች ሊኖሩት ይገባል' : 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const newUser = await register({
        username: username.trim(),
        fullName: fullName.trim(),
        fullNameAmharic: fullNameAmharic.trim() || fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        password: password.trim(),
        role,
        gradeLevel: role === 'STUDENT' ? gradeLevel : undefined,
        section: role === 'STUDENT' && gradeLevel === 9 ? (section || null) : null,
        gender: role === 'STUDENT' ? gender : undefined,
      });

      setSuccess(i18n.language === 'am' ? 'አካውንትዎ በተሳካ ሁኔታ ተፈጥሯል!' : 'Account created successfully!');
      setTimeout(() => {
        routeByRole(newUser.role);
      }, 800);
    } catch (err: any) {
      if (!err?.response) {
        setError(err.message || (i18n.language === 'am' ? 'የምዝገባ ችግር ተፈጥሯል' : 'Registration failed'));
      } else {
        setError(err?.response?.data?.message || (i18n.language === 'am' ? 'የምዝገባ ችግር ተፈጥሯል' : 'Registration failed'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="max-w-md w-full bg-white dark:bg-[#111a2e] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 relative overflow-hidden transition-colors duration-200">
        
        {/* Top Gold Border */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-500" />

        {/* Header with Official Logo & Church Branding */}
        <div className="text-center mb-6">
          <img 
            src="/logo.jpg" 
            alt="ምዕራፈ ሕይወት/ሰ/ት/ቤት" 
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-2 ring-[#d4af37]/60 shadow-md mx-auto mb-2.5" 
          />
          <h2 className="text-lg sm:text-xl font-black text-navy-900 dark:text-white font-['Noto_Sans_Ethiopic'] tracking-tight">
            ምዕራፈ ሕይወት/ሰ/ት/ቤት
          </h2>
          <p className="text-xs text-gold-600 dark:text-gold-400 font-semibold font-['Noto_Sans_Ethiopic'] mt-0.5">
            የተከታታይ_ትምህርት_ክትትል_ክፍል
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-['Noto_Sans_Ethiopic']">
            አዲስ አካውንት መመዝገቢያ (Create Account / Sign Up)
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name Amharic */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-navy-900 dark:text-gold-400" />
              ሙሉ ስም (Full Name)
            </label>
            <input
              type="text"
              value={fullNameAmharic}
              onChange={(e) => setFullNameAmharic(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
              placeholder="ለምሳሌ፡ አበበ ከበደ"
              required
            />
          </div>

          {/* Full Name English */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              ሙሉ ስም በእንግሊዝኛ (Full Name in English)
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
              placeholder="e.g. Abebe Kebede"
              required
            />
          </div>

          {/* Username & Phone in grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                የተጠቃሚ ስም (Username)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
                placeholder="abebe123"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-gold-500" />
                ስልክ (Phone)
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
                placeholder="0911223344"
                required
              />
            </div>
          </div>

          {/* Role Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-gold-500" />
              ሚና ይምረጡ (Select Role)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('STUDENT')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  role === 'STUDENT'
                    ? 'bg-gold-500 text-black border-gold-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                ተማሪ (Student)
              </button>
              <button
                type="button"
                onClick={() => setRole('TEACHER')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  role === 'TEACHER'
                    ? 'bg-gold-500 text-black border-gold-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                መምህር (Teacher)
              </button>
            </div>
          </div>

          {/* Grade level & gender selector if Student */}
          {role === 'STUDENT' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ክፍል ይምረጡ (Select Grade: 4–10)
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => {
                      const nextGrade = Number(e.target.value);
                      setGradeLevel(nextGrade);
                      setSection(nextGrade === 9 ? 'B' : '');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-semibold transition-colors"
                  >
                    {[4, 5, 6, 7, 8, 9, 10].map(g => (
                      <option key={g} value={g}>{g}ኛ ክፍል (Grade {g})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ጾታ (Gender)
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value === 'F' ? 'F' : 'M')}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-semibold transition-colors"
                  >
                    <option value="M">ወንድ (Male)</option>
                    <option value="F">ሴት (Female)</option>
                  </select>
                </div>
              </div>

              {gradeLevel === 9 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ሴክሽን (Section - Grade 9 only)
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-semibold transition-colors"
                  >
                    {GRADE_9_SECTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        9{opt} ({opt})
                      </option>
                    ))}
                    <option value="">{i18n.language === 'am' ? 'ምንም (አማራጭ)' : 'None (optional)'}</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Password fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Lock className="w-3 h-3 text-gold-500" />
                የይለፍ ቃል
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ይለፍ ቃል አረጋግጥ
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-gold-500/50 text-sm font-medium transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Submit Button with yellow background and black text */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-black font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 border border-gold-600/40 active:scale-[0.98]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
              <span className="text-black font-black">
                {loading ? 'በመመዝገብ ላይ...' : 'አካውንት ፍጠር (Create Account)'}
              </span>
            </button>

            <Link
              to="/login"
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm border border-slate-300 dark:border-slate-700 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500" />
              <span>ቀድሞውኑ አካውንት አለዎት? ይግቡ (Sign In)</span>
            </Link>
          </div>
        </form>

      </div>
    </div>
  );
};

export default RegisterView;
