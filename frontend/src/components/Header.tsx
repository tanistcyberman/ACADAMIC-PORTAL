import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import churchLogo from '../assets/logo.jpg';
import { 
  Calendar, 
  UploadCloud, 
  FileSpreadsheet, 
  UserCheck, 
  BookOpen, 
  Download, 
  Award, 
  LogOut, 
  User,
  GraduationCap,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Shield,
  Mail,
  Phone,
  Hash
} from 'lucide-react';

export const Header: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Close popovers on location change
  useEffect(() => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const roleLabelAmharic = role === 'ADMIN' ? 'አድሚን (ዋና አስተዳዳሪ)' : role === 'TEACHER' ? 'መምህር' : 'ተማሪ';
  const roleLabelEnglish = role === 'ADMIN' ? 'Administrator' : role === 'TEACHER' ? 'Teacher' : 'Student';

  return (
    <header className="sticky top-0 z-50 bg-[#0f172a] text-white border-b-2 border-[#d4af37] shadow-lg transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          
          {/* Logo & Department Branding - Clean circular image from frontend/public/logo.jpg */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 flex-1 mr-1 sm:mr-2">
            <img 
              src={churchLogo} 
              alt="ምዕራፈ ሕይወት/ሰ/ት/ቤት" 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover ring-2 ring-[#d4af37]/80 shadow-md shrink-0 group-hover:ring-[#d4af37] transition-all" 
              onError={(e) => {
                // Fallback to absolute public path if asset bundle fails
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/logo.jpg';
              }}
            />
            <div className="min-w-0 flex-1">
              <span className="font-extrabold text-xs sm:text-base tracking-tight text-white font-['Noto_Sans_Ethiopic'] block truncate">
                {t('app.title')}
              </span>
              <p className="text-[10px] sm:text-xs text-slate-300 font-light truncate">
                {t('app.subtitle')}
              </p>
            </div>
          </Link>

          {/* Right Action Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            
            {/* Theme Toggle Button - Always visible with icon and label */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-gold-400 border border-gold-500/50 hover:border-gold-400 transition-all active:scale-95 shadow-sm text-xs font-bold"
              title={theme === 'dark' ? 'ቀን / White Theme' : 'ማታ / Dark Theme'}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300 transition-transform duration-200 rotate-0 hover:rotate-45" />
                  <span className="hidden sm:inline">ቀን</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-gold-400 transition-transform duration-200" />
                  <span className="hidden sm:inline">ማታ</span>
                </>
              )}
            </button>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {user && (
              <div className="relative">
                {/* Clickable Profile Button (Avatar Only - Name, Roll, and Logout are strictly inside the popover) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setProfileOpen(prev => !prev);
                  }}
                  className="flex items-center gap-1.5 p-1 sm:p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border-2 border-gold-500/80 hover:border-gold-400 transition-all active:scale-95 shadow-md group"
                  aria-expanded={profileOpen}
                  aria-label="User Profile Menu"
                  title="የተጠቃሚ መረጃ (User Profile)"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-navy-800 to-navy-950 flex items-center justify-center text-gold-400 font-bold shrink-0">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-gold-400 mr-1 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Backdrop to close popover when clicked outside */}
                {profileOpen && (
                  <div 
                    className="fixed inset-0 z-40 bg-black/20" 
                    onClick={() => setProfileOpen(false)} 
                  />
                )}

                {/* Profile Popover: Displays Name, Role (Roll), Details, and Logout Button */}
                {profileOpen && (
                  <div 
                    className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-3xl bg-[#0f172a] border-2 border-gold-500/80 shadow-2xl p-5 z-50 text-slate-100 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header: Avatar, Full Name, and Roll (Role) */}
                    <div className="flex items-center gap-3 pb-4 border-b border-slate-700/80">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-navy-800 to-navy-950 border-2 border-gold-500 flex items-center justify-center text-gold-400 shadow-md shrink-0">
                        <User className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm sm:text-base text-white truncate font-['Noto_Sans_Ethiopic']">
                          {user.fullNameAmharic || user.fullName}
                        </h4>
                        <p className="text-xs text-slate-300 truncate">
                          {user.fullName}
                        </p>
                        <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold-500/20 text-gold-300 border border-gold-500/40">
                          <Shield className="w-3 h-3 text-gold-400" />
                          {roleLabelAmharic} ({roleLabelEnglish})
                        </span>
                      </div>
                    </div>

                    {/* Account Details */}
                    <div className="py-3.5 space-y-2.5 text-xs border-b border-slate-700/80">
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <Hash className="w-3.5 h-3.5 text-gold-400" /> የተጠቃሚ ስም (Username):
                        </span>
                        <span className="font-mono font-bold text-slate-100">{user.username}</span>
                      </div>

                      {user.studentId && (
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <GraduationCap className="w-3.5 h-3.5 text-gold-400" /> የተማሪ መለያ (Student Code):
                          </span>
                          <span className="font-mono font-bold text-gold-400">{user.studentId}</span>
                        </div>
                      )}

                      {(user.phoneNumber || user.email) && (
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3.5 h-3.5 text-gold-400" /> ስልክ ቁጥር (Phone):
                          </span>
                          <span className="font-mono font-bold text-slate-200">{user.phoneNumber || user.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions: Theme Switcher & Logout Button */}
                    <div className="pt-3.5 space-y-2.5">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors border border-slate-700"
                      >
                        <span className="flex items-center gap-2">
                          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-gold-400" />}
                          ቀለም (Theme)
                        </span>
                        <span className="text-[11px] text-gold-400 font-bold uppercase">{theme === 'dark' ? 'ቀን / Light' : 'ማታ / Dark'}</span>
                      </button>

                      {/* Prominent Logout Button Inside Profile Popover */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-500/40 text-xs font-extrabold transition-all active:scale-95 shadow-md"
                      >
                        <LogOut className="w-4 h-4 text-red-400" />
                        <span>ውጣ (Logout)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Drawer Hamburger Button */}
            {user && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl bg-slate-800/80 md:hidden text-gold-400 border border-slate-700 active:scale-95 transition-all"
                aria-label="Toggle Navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Pill Scroller (Fast phone-first tab switching) */}
        {user && (
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 border-t border-slate-800/80 text-xs">
            {role === 'ADMIN' && (
              <>
                <Link
                  to="/admin/schedule"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/admin/schedule')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  {t('nav.masterSchedule')}
                </Link>
                <Link
                  to="/admin/import"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/admin/import')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  {t('nav.studentImport')}
                </Link>
                <Link
                  to="/admin/export"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/admin/export')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  {t('nav.gradeExport')}
                </Link>
                <Link
                  to="/admin/promotion"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/admin/promotion')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  {t('nav.promotion')}
                </Link>
              </>
            )}

            {role === 'TEACHER' && (
              <>
                <Link
                  to="/teacher/gradebook"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/teacher/gradebook')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {t('nav.gradebook')}
                </Link>
                <Link
                  to="/teacher/materials"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/teacher/materials')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  {t('nav.materialUpload')}
                </Link>
              </>
            )}

            {role === 'STUDENT' && (
              <>
                <Link
                  to="/student/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/student/dashboard')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  {t('nav.dashboard')}
                </Link>
                <Link
                  to="/student/materials"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/student/materials')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  {t('nav.myMaterials')}
                </Link>
                <Link
                  to="/student/report-card"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive('/student/report-card')
                      ? 'bg-gold-500 text-navy-950 shadow-sm'
                      : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  {t('nav.myReportCard')}
                </Link>
              </>
            )}
          </div>
        )}

        {/* Mobile Navigation Drawer (Optional Full List) */}
        {user && mobileMenuOpen && (
          <nav className="md:hidden py-3 px-2 border-t border-slate-800 space-y-1 animate-in fade-in duration-150">
            {role === 'ADMIN' && (
              <>
                <Link
                  to="/admin/schedule"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/admin/schedule') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-gold-400" />
                  {t('nav.masterSchedule')}
                </Link>
                <Link
                  to="/admin/import"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/admin/import') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UploadCloud className="w-4 h-4 text-gold-400" />
                  {t('nav.studentImport')}
                </Link>
                <Link
                  to="/admin/export"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/admin/export') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-gold-400" />
                  {t('nav.gradeExport')}
                </Link>
                <Link
                  to="/admin/promotion"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/admin/promotion') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UserCheck className="w-4 h-4 text-gold-400" />
                  {t('nav.promotion')}
                </Link>
              </>
            )}

            {role === 'TEACHER' && (
              <>
                <Link
                  to="/teacher/gradebook"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/teacher/gradebook') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-gold-400" />
                  {t('nav.gradebook')}
                </Link>
                <Link
                  to="/teacher/materials"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/teacher/materials') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <UploadCloud className="w-4 h-4 text-gold-400" />
                  {t('nav.materialUpload')}
                </Link>
              </>
            )}

            {role === 'STUDENT' && (
              <>
                <Link
                  to="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/student/dashboard') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-gold-400" />
                  {t('nav.dashboard')}
                </Link>
                <Link
                  to="/student/materials"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/student/materials') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Download className="w-4 h-4 text-gold-400" />
                  {t('nav.myMaterials')}
                </Link>
                <Link
                  to="/student/report-card"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive('/student/report-card') ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Award className="w-4 h-4 text-gold-400" />
                  {t('nav.myReportCard')}
                </Link>
              </>
            )}
          </nav>
        )}

        {/* RBAC Navigation Tabs (Tablet / Desktop) */}
        {user && (
          <nav className="hidden md:flex items-center gap-2 overflow-x-auto pb-3 pt-1 text-sm border-t border-slate-800/80 no-scrollbar">
            {role === 'ADMIN' && (
              <>
                <Link
                  to="/admin/schedule"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/admin/schedule')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  {t('nav.masterSchedule')}
                </Link>

                <Link
                  to="/admin/import"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/admin/import')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <UploadCloud className="w-4 h-4" />
                  {t('nav.studentImport')}
                </Link>

                <Link
                  to="/admin/export"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/admin/export')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  {t('nav.gradeExport')}
                </Link>

                <Link
                  to="/admin/promotion"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/admin/promotion')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  {t('nav.promotion')}
                </Link>
              </>
            )}

            {role === 'TEACHER' && (
              <>
                <Link
                  to="/teacher/gradebook"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/teacher/gradebook')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  {t('nav.gradebook')}
                </Link>

                <Link
                  to="/teacher/materials"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/teacher/materials')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <UploadCloud className="w-4 h-4" />
                  {t('nav.materialUpload')}
                </Link>
              </>
            )}

            {role === 'STUDENT' && (
              <>
                <Link
                  to="/student/dashboard"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/student/dashboard')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  {t('nav.dashboard')}
                </Link>

                <Link
                  to="/student/materials"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/student/materials')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  {t('nav.myMaterials')}
                </Link>

                <Link
                  to="/student/report-card"
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive('/student/report-card')
                      ? 'bg-gold-500 text-navy-950 shadow font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-gold-300'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  {t('nav.myReportCard')}
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;