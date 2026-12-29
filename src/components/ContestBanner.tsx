import { ArrowRight, CalendarClock } from 'lucide-react';
import { CONTEST, contestStart } from '../config/contest';
import { useLanguage } from '../i18n/LanguageContext';

const DAYS = Array.from({ length: 28 }, (_, i) => i);

/** A month's page with its last day marked. It carries no numbers, so it names no date. */
function MonthEndPicture() {
  return (
    <svg viewBox="0 0 104 84" className="mk-contest-picture" aria-hidden="true">
      <rect x="2" y="8" width="100" height="74" rx="10" className="mk-contest-page" />
      <path d="M2 24V18a10 10 0 0 1 10-10h80a10 10 0 0 1 10 10v6z" className="mk-contest-head" />
      <path d="M28 2v11M76 2v11" className="mk-contest-ring" />
      {DAYS.map((i) => (
        <rect
          key={i}
          x={11 + (i % 7) * 12}
          y={31 + Math.floor(i / 7) * 12}
          width="9"
          height="9"
          rx="2.5"
          className={i === DAYS.length - 1 ? 'mk-contest-last' : 'mk-contest-day'}
        />
      ))}
    </svg>
  );
}

/**
 * Announces the monthly contest. The date is that of the scheduled contest test, where the page
 * knows it, and otherwise the one in src/config/contest.ts.
 */
export function ContestBanner({
  startsAt = CONTEST.startsAt,
  onPrepare,
}: {
  startsAt?: string | null;
  onPrepare?: () => void;
}) {
  const { t } = useLanguage();
  const start = contestStart(startsAt);
  const when = !start
    ? t.contest.dateSoon
    : start.time
      ? `${t.contest.startLabel} ${start.date}, ${start.time} ${t.contest.timeZone}`
      : `${t.contest.dateLabel} ${start.date}. ${t.contest.timeSoon}`;

  return (
    <section className="mk-contest" aria-labelledby="contest-title">
      <MonthEndPicture />
      <div className="mk-contest-text">
        <h2 id="contest-title" className="mk-contest-title">
          {t.contest.title}
        </h2>
        <p className="mt-0.5 text-[0.8rem] leading-snug text-secondary">{t.contest.desc}</p>
        <p className="mt-1 flex items-start gap-1.5 text-[0.8rem] leading-snug font-semibold text-warn">
          <CalendarClock className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
          {when}
        </p>
      </div>
      {onPrepare && (
        <button type="button" onClick={onPrepare} className="btn btn-sm btn-primary">
          {t.contest.prepareBtn}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
