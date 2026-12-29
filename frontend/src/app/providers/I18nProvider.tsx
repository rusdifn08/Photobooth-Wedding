import { createContext, type ReactNode, useContext, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { DEFAULT_LOCALE, i18n, type LocaleCode } from '#shared/copy/index.ts';

interface LocaleContextValue {
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(
    (i18n.language === 'en' ? 'en' : DEFAULT_LOCALE) as LocaleCode,
  );

  const setLocale = (next: LocaleCode) => {
    setLocaleState(next);
    void i18n.changeLanguage(next);
  };

  const toggleLocale = () => {
    setLocale(locale === 'id' ? 'en' : 'id');
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside I18nProvider');
  }
  return ctx;
}
