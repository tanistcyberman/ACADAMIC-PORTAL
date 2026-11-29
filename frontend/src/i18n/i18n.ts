import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import amTranslation from './locales/am.json';
import enTranslation from './locales/en.json';

// Always default to Amharic ('am') on initial load unless explicitly set
const initialLang = localStorage.getItem('portal_language') || 'am';
document.documentElement.lang = initialLang;

i18n
  .use(initReactI18next)
  .init({
    resources: {
      am: { translation: amTranslation },
      en: { translation: enTranslation }
    },
    lng: initialLang === 'en' ? 'en' : 'am',
    fallbackLng: 'am',
    interpolation: {
      escapeValue: false
    }
  });

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  localStorage.setItem('portal_language', lng);
});

export default i18n;
