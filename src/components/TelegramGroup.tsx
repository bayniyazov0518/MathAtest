import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { TELEGRAM_GROUP_URL } from '../config/telegram';
import { useLanguage } from '../i18n/LanguageContext';

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#229ED9" />
      <path
        fill="#fff"
        d="M17.9 7.1 16 16.6c-.1.7-.5.8-1.1.5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3 5.6-5c.2-.3 0-.4-.4-.2l-6.9 4.3-3-.9c-.6-.2-.6-.6.2-.9l11.5-4.5c.5-.2 1 .1.9.7Z"
      />
    </svg>
  );
}

/** The link to the group in the side menu, under the sections. */
export function TelegramGroupNavLink({ onOpen }: { onOpen: () => void }) {
  const { t } = useLanguage();
  if (!TELEGRAM_GROUP_URL) return null;
  return (
    <a
      href={TELEGRAM_GROUP_URL}
      target="_blank"
      rel="noopener"
      title={t.telegram.groupTitle}
      onClick={onOpen}
      className="mk-nav-item"
      style={{ '--nav-accent': '#229ED9' } as CSSProperties}
    >
      <TelegramIcon />
      <span className="mk-hide-collapsed min-w-0">
        {t.telegram.groupTitle}
        <span className="mk-nav-sub">{t.telegram.groupSub}</span>
      </span>
    </a>
  );
}

/** Invites to the group on the start page and on the home page. */
export function TelegramGroupCard() {
  const { t } = useLanguage();
  if (!TELEGRAM_GROUP_URL) return null;
  return (
    <section className="mt-4 px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-line bg-surface shadow-sm">
      <TelegramIcon className="w-10 h-10 shrink-0" />
      <div className="flex-1 min-w-[12rem]">
        <h2 className="text-sm font-extrabold text-heading">{t.telegram.groupTitle}</h2>
        <p className="mt-0.5 text-[0.8rem] leading-snug text-secondary">{t.telegram.groupDesc}</p>
      </div>
      <a href={TELEGRAM_GROUP_URL} target="_blank" rel="noopener" className="btn btn-sm btn-primary">
        {t.telegram.groupBtn}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </section>
  );
}
