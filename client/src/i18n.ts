import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// i18n initialization; detects language via navigator/localStorage; persists selection;
const resources = {
  // Import JSON via Vite's built-in JSON handling; no import attributes.
  en: { common: await import('./locales/en/common.json') as any },
  fr: { common: await import('./locales/fr/common.json') as any },
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: (resources.en.common as any).default ?? (resources.en.common as any) },
      fr: { common: (resources.fr.common as any).default ?? (resources.fr.common as any) },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr'],
    ns: ['common'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
