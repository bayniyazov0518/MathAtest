import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { TELEGRAM_GROUP_URL } from '../config/telegram';
import { TRIAL_MODE } from '../config/trial';
import { useLanguage } from '../i18n/LanguageContext';

const STORAGE_KEY = 'kaaatest_trial_closed';

/** Whether the strip is open. This browser remembers that it was closed. */
export function useTrialNotice() {
  const [open, setOpen] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const change = (next: boolean) => {
    setOpen(next);
    try {
      if (next) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // The choice then lasts until the page is reloaded.
    }
  };

  return { open, show: () => change(true), close: () => change(false) };
}

/** The strip above the header: the site is in trial mode, and where to report mistakes. */
export function TrialStrip({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  if (!TRIAL_MODE) return null;
  return (
    <div
      role="note"
      className="flex items-center gap-2 pl-3.5 pr-1.5 py-1 border-b border-warn-line bg-warn-soft text-[0.82rem] leading-snug text-heading"
    >
      <p className="flex-1 min-w-0 min-[781px]:text-center">
        <span aria-hidden="true">🛠 </span>
        <strong className="font-bold">{t.trial.title}</strong>
        {TELEGRAM_GROUP_URL && (
          <>
            {' '}
            {t.trial.report}{' '}
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 py-0.5 font-bold text-accent-ink underline underline-offset-2"
            >
              {t.trial.groupLink}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </>
        )}
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.trial.closeAria}
        title={t.trial.closeAria}
        className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-lg text-warn hover:bg-warn-line"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Stays in the header after the strip is closed; a press opens the strip again. */
export function TrialBadge({ onOpen }: { onOpen: () => void }) {
  const { t } = useLanguage();
  if (!TRIAL_MODE) return null;
  return (
    <button
      type="button"
      onClick={() => {
        onOpen();
        window.scrollTo({ top: 0 });
      }}
      title={t.trial.title}
      className="mk-trial-badge shrink-0 px-2 py-1 rounded-full border border-warn-line bg-warn-soft text-[0.7rem] leading-none font-bold text-warn"
    >
      {t.trial.badge}
    </button>
  );
}
