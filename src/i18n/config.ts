import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Only English is bundled eagerly — all other locales load on demand
// via dynamic import, so they never block the initial JS parse.
import en from './locales/en.json';

const lazyLocales: Record<string, () => Promise<{ default: Record<string, unknown> }>> = {
  hi: () => import('./locales/hi.json'),
  es: () => import('./locales/es.json'),
  fr: () => import('./locales/fr.json'),
  de: () => import('./locales/de.json'),
  ar: () => import('./locales/ar.json'),
  zh: () => import('./locales/zh.json'),
  pt: () => import('./locales/pt.json'),
  ja: () => import('./locales/ja.json'),
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
    },
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'i18n_lang',
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  })
  .then(() => {
    // After first paint, lazily load the detected locale if not English
    const detected = i18n.language?.split('-')[0];
    if (detected && detected !== 'en' && lazyLocales[detected]) {
      lazyLocales[detected]().then(mod => {
        i18n.addResourceBundle(detected, 'translation', mod.default, true, true);
        i18n.changeLanguage(detected);
      }).catch(() => { /* stay on English fallback */ });
    }
  })
  .catch(() => { /* non-blocking: app continues with fallback locale */ });

export default i18n;

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English',    flag: '🇺🇸', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी',     flag: '🇮🇳', dir: 'ltr' },
  { code: 'es', label: 'Español',    flag: '🇪🇸', dir: 'ltr' },
  { code: 'fr', label: 'Français',   flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', label: 'Deutsch',    flag: '🇩🇪', dir: 'ltr' },
  { code: 'ar', label: 'العربية',    flag: '🇸🇦', dir: 'rtl' },
  { code: 'zh', label: '中文',        flag: '🇨🇳', dir: 'ltr' },
  { code: 'pt', label: 'Português',  flag: '🇧🇷', dir: 'ltr' },
  { code: 'ja', label: '日本語',      flag: '🇯🇵', dir: 'ltr' },
] as const;
