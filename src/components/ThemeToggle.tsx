import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const STORAGE_KEY = 'kaaatest_theme';

/** index.html sets the first theme before the page is painted; this only switches it. */
export function ThemeToggle() {
  const { t } = useLanguage();
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The theme then lasts until the page is reloaded.
    }
  };

  const label = dark ? t.shell.themeLight : t.shell.themeDark;
  return (
    <button type="button" className="mk-icon-btn" onClick={toggle} aria-label={label} title={label}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
