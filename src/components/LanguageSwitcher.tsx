import { LANGUAGE_META, SUPPORTED_LANGUAGES } from '../i18n/types';
import { useLanguage } from '../i18n/LanguageContext';

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div role="group" aria-label="Til tańlaw / Til tanlash / Выбор языка" className="lang-switcher">
      {SUPPORTED_LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          title={LANGUAGE_META[code].label}
          aria-pressed={lang === code}
          className={`lang-btn ${lang === code ? 'active' : ''}`}
        >
          {LANGUAGE_META[code].short}
        </button>
      ))}
    </div>
  );
}
