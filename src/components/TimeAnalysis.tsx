import { CheckCircle2, Hourglass, XCircle, Zap } from 'lucide-react';
import { localize, type Localized } from '../attestation/bank';
import { secondsOn, SECONDS_PER_QUESTION, slowest, type Timing } from '../attestation/timing';
import { useLanguage } from '../i18n/LanguageContext';
import { formatDuration } from '../utils/dateUtils';
import { MathText } from './MathText';

/** The id of a question's card among the solutions, which a row of the analysis leads to. */
export const reviewCardId = (number: number) => `soraw-${number}`;

/** More rows than this are folded away under the slowest ones. */
const MAX_OPEN_ROWS = 10;

interface TimedQuestion {
  /** As the time was counted. */
  id: string;
  correct: boolean;
  tip?: Localized;
}

/** A quicker way to solve a question, for those that have one written. */
export function QuickTip({ tip, className = '' }: { tip?: Localized; className?: string }) {
  const { t, lang } = useLanguage();
  if (!tip) return null;
  return (
    <div
      className={`flex gap-2.5 px-4 py-3 rounded-lg border border-warn-line bg-warn-soft text-sm leading-relaxed text-heading ${className}`}
    >
      <Zap className="w-4 h-4 mt-1 shrink-0 text-warn" aria-hidden="true" />
      <p className="min-w-0">
        <span className="font-bold text-warn">{t.timing.tipTitle}: </span>
        <MathText>{localize(tip, lang)}</MathText>
      </p>
    </div>
  );
}

/** How long each question took, with those that took the most marked. */
export function TimeAnalysis({ timing, questions }: { timing?: Timing; questions: TimedQuestion[] }) {
  const { t } = useLanguage();
  const seconds = questions.map(({ id }) => (timing ? secondsOn(timing, id) : 0));
  const slow = slowest(seconds);
  // A sitting begun before times were counted has none.
  if (!slow.length) return null;

  const norm = formatDuration(SECONDS_PER_QUESTION);
  const scale = Math.max(...seconds, SECONDS_PER_QUESTION * 1.1);
  const row = (index: number, withTip: boolean) => {
    const { correct, tip } = questions[index];
    const isSlow = slow.includes(index);
    const Icon = correct ? CheckCircle2 : XCircle;
    return (
      <li key={index}>
        <button
          type="button"
          onClick={() => document.getElementById(reviewCardId(index + 1))?.scrollIntoView({ block: 'start' })}
          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left hover:bg-page"
        >
          <span className="w-7 shrink-0 tabular-nums text-sm font-semibold text-heading">{index + 1}</span>
          <Icon
            className={`w-4 h-4 shrink-0 ${correct ? 'text-ok' : 'text-bad'}`}
            aria-label={correct ? t.tests.correctTag : t.tests.wrongTag}
          />
          <span className="relative flex-1 h-2.5 rounded-full bg-subtle">
            <span
              className={`absolute inset-y-0 left-0 rounded-full ${isSlow ? 'bg-warn-fill' : 'bg-accent'}`}
              style={{ width: `${Math.max(1, (seconds[index] / scale) * 100)}%` }}
            />
            <span
              className="absolute -inset-y-1 w-0.5 bg-line-strong"
              style={{ left: `${(SECONDS_PER_QUESTION / scale) * 100}%` }}
            />
          </span>
          <span
            className={`w-12 shrink-0 text-right tabular-nums text-sm ${
              isSlow ? 'font-bold text-warn' : 'text-secondary'
            }`}
          >
            {formatDuration(seconds[index])}
          </span>
        </button>
        {withTip && isSlow && <QuickTip tip={tip} className="mt-1 mb-2" />}
      </li>
    );
  };
  const folded = questions.length > MAX_OPEN_ROWS;
  const all = <ol className="space-y-0.5">{questions.map((_, index) => row(index, !folded))}</ol>;

  return (
    <section className="bg-surface border border-line rounded-xl shadow-sm p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-heading">
        <Hourglass className="w-4 h-4 text-warn" aria-hidden="true" />
        {t.timing.title}
      </h2>
      <p className="text-sm text-secondary mt-1 leading-relaxed">
        {t.timing.slowest(slow.map((index) => index + 1).join(', '))}{' '}
        {seconds[slow[0]] <= SECONDS_PER_QUESTION && t.timing.allWithin(norm)}
      </p>
      <p className="text-xs text-muted mt-1 mb-4">{t.timing.hint(norm)}</p>
      {!folded ? (
        all
      ) : (
        <>
          <ol className="space-y-0.5">{slow.map((index) => row(index, true))}</ol>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-accent-ink">
              {t.timing.showAll(questions.length)}
            </summary>
            <div className="mt-3">{all}</div>
          </details>
        </>
      )}
    </section>
  );
}
