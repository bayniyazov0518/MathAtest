import { LANGUAGE_META, SUPPORTED_LANGUAGES } from '../i18n/types';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  fullWidth?: boolean;
}

export function LanguageSwitcher({ fullWidth = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Til tańlaw / Til tanlash / Выбор языка"
      className={`inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg ${
        fullWidth ? 'w-full' : ''
      }`}
    >
      {SUPPORTED_LANGUAGES.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            title={LANGUAGE_META[code].label}
            className={`${
              fullWidth ? 'flex-1' : 'px-2.5'
            } py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white text-[#0B3D91] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {LANGUAGE_META[code].short}
          </button>
        );
      })}
    </div>
  );
}
