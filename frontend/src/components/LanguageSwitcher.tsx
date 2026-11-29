import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'am' ? 'en' : 'am';
    i18n.changeLanguage(nextLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-gold-500/50 bg-slate-800/90 hover:bg-slate-700 text-gold-400 hover:text-gold-300 transition-colors text-xs font-bold shadow-sm active:scale-95"
      title="ቋንቋ ቀይር / Switch Language"
      aria-label="Toggle Language"
    >
      <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400 shrink-0" />
      <span>{i18n.language === 'am' ? 'EN' : 'አማ'}</span>
      <span className="hidden sm:inline font-normal">{i18n.language === 'am' ? '(English)' : '(አማርኛ)'}</span>
    </button>
  );
};
