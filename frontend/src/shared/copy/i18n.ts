import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import id from './id.json';

export type LocaleCode = 'id' | 'en';

export const DEFAULT_LOCALE: LocaleCode = 'id';

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      id: { translation: id },
      en: { translation: en },
    },
    lng: DEFAULT_LOCALE,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
  });
}

export { i18n };
