import { useEffect, useState } from 'react';
import { BellRing, Check } from 'lucide-react';
import { auth } from '../firebase';
import { useLanguage } from '../i18n/LanguageContext';
import { reportVisit, type TelegramState } from '../services/telegramService';

/** Connects the Telegram bot, for teachers who did not come to the site through it. */
export function TelegramReminders() {
  const { t } = useLanguage();
  const [state, setState] = useState<TelegramState | null>(null);

  useEffect(() => {
    let open = true;
    const load = async () => {
      const next = auth.currentUser && (await reportVisit(auth.currentUser));
      if (open && next) setState(next);
    };
    // Looked up again when the teacher returns from the bot.
    const onReturn = () => document.visibilityState === 'visible' && void load();
    void load();
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      open = false;
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, []);

  if (!state) return null;
  return (
    <div className="mt-5 pt-4 border-t border-line">
      {state.reminders ? (
        <p className="flex items-start gap-2 text-sm text-secondary">
          <Check className="w-4 h-4 mt-0.5 shrink-0 text-accent-ink" aria-hidden="true" />
          {t.telegram.connected}
        </p>
      ) : (
        <>
          <h3 className="text-sm font-bold text-heading">{t.telegram.title}</h3>
          <p className="mt-1 mb-3 text-sm text-secondary">{t.telegram.desc}</p>
          <a href={state.link} target="_blank" rel="noopener" className="btn btn-sm btn-outline">
            <BellRing className="w-4 h-4" aria-hidden="true" />
            {t.telegram.connectBtn}
          </a>
        </>
      )}
    </div>
  );
}
