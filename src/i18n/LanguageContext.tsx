import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AppLanguage } from './types';
import { TRANSLATIONS, type TranslationDictionary } from './translations';

const STORAGE_KEY = 'kaaatest_lang';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLanguage(externalLang?: AppLanguage): AppLanguage {
  if (externalLang === 'kaa' || externalLang === 'uz' || externalLang === 'ru') {
    return externalLang;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'kaa' || saved === 'uz' || saved === 'ru') return saved;
  } catch {
    // ignore storage errors
  }
  return 'kaa';
}

export function LanguageProvider({
  children,
  externalLanguage,
  onExternalLanguageChange,
}: {
  children: React.ReactNode;
  externalLanguage?: AppLanguage;
  onExternalLanguageChange?: (lang: AppLanguage) => void;
}) {
  const [lang, setLangState] = useState<AppLanguage>(() => getInitialLanguage(externalLanguage));

  useEffect(() => {
    if (externalLanguage && externalLanguage !== lang) {
      setLangState(externalLanguage);
    }
  }, [externalLanguage, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].meta.title;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    onExternalLanguageChange?.(next);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
