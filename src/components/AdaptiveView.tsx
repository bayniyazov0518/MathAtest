import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import {
  ADAPTIVE_COUNT,
  adaptivePools,
  DIFFICULTIES,
  LEVEL_POINTS,
  levelAfter,
  loadHistory,
  markSeen,
  mostPoints,
  pickQuestion,
  pointsOf,
  reachedLevel,
  storeBest,
  type AdaptiveAnswer,
  type Difficulty,
} from '../attestation/adaptive';
import { localize, promptText, type BankQuestion, type QuestionBank } from '../attestation/bank';
import { correctText, createSession, isAnswered, isCorrect, SECTION_TOPIC, type Answer } from '../attestation/diagnostic';
import { loadBanks, loadStarterBank } from '../attestation/loadBanks';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { useLanguage } from '../i18n/LanguageContext';
import type { DiscussionTopic } from '../types';
import { useTiming } from '../utils/useTiming';
import { SECTION_ART, TargetArt } from './ArtIcons';
import { AnswerInput, CARD, DraftBadge, ReviewCard } from './DiagnosticView';
import { IconTile } from './IconTile';
import { MathText } from './MathText';
import { StatementFigure } from './SolutionSteps';
import { TimeAnalysis } from './TimeAnalysis';

/** The entry on the tests page. */
export function AdaptiveCard({ onOpen }: { onOpen: () => void }) {
  const { t } = useLanguage();
  return (
    <div className={`${CARD} p-6 flex flex-col md:flex-row md:items-center gap-5`}>
      <IconTile icon={TargetArt} color="#8B5CF6" />
      <div className="flex-1 min-w-0">
        <h2 className="text-base font-extrabold text-heading">{t.adaptive.title}</h2>
        <p className="text-sm text-secondary mt-1.5 leading-relaxed">{t.adaptive.cardDesc}</p>
        <p className="text-xs text-muted mt-1">{t.diagnostic.freeNote}</p>
      </div>
      <button type="button" onClick={onOpen} className="btn btn-sm btn-primary self-start md:self-auto shrink-0">
        <Play className="w-3.5 h-3.5" />
        {t.adaptive.openBtn}
      </button>
    </div>
  );
}

const LEVEL_STYLE: Record<Difficulty, string> = {
  easy: 'border-ok-line bg-ok-soft text-ok',
  medium: 'border-warn-line bg-warn-soft text-warn',
  hard: 'border-bad-line bg-bad-soft text-bad',
};

function LevelBadge({ level }: { level: Difficulty }) {
  const { t } = useLanguage();
  return (
    <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border whitespace-nowrap ${LEVEL_STYLE[level]}`}>
      {t.adaptive.levels[level]} · {t.adaptive.points(LEVEL_POINTS[level])}
    </span>
  );
}

/** One column for each question: the height is its level, the colour is right or wrong. */
function LevelPath({ answers }: { answers: AdaptiveAnswer[] }) {
  const { t } = useLanguage();
  return (
    <ol className="flex items-end gap-1.5 h-9" aria-label={t.adaptive.pathLabel}>
      {Array.from({ length: ADAPTIVE_COUNT }, (_, i) => {
        const item = answers[i];
        const height = item ? ((DIFFICULTIES.indexOf(item.difficulty) + 1) / DIFFICULTIES.length) * 100 : 12;
        const label =
          item && `${i + 1}. ${t.adaptive.levels[item.difficulty]}: ${item.correct ? t.tests.correctTag : t.tests.wrongTag}`;
        return (
          <li
            key={i}
            title={label}
            className={`flex-1 max-w-5 rounded-sm ${!item ? 'bg-line' : item.correct ? 'bg-ok-fill' : 'bg-bad-fill'}`}
            style={{ height: `${height}%` }}
          >
            <span className="sr-only">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

interface AdaptiveViewProps {
  uid: string;
  onClose: () => void;
  onAskInDiscussion?: (topic: DiscussionTopic, title: string, body: string) => void;
}

export function AdaptiveView({ uid, onClose, onAskInDiscussion }: AdaptiveViewProps) {
  const { t } = useLanguage();
  const a = t.adaptive;
  const [banks, setBanks] = useState<QuestionBank[]>();
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState<{ section: SectionId; sitting: number } | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    Promise.all([loadStarterBank(), loadBanks('practice')]).then(
      ([starter, practice]) => setBanks([starter, ...practice]),
      () => setFailed(true)
    );
  }, []);
  useEffect(load, [load]);

  const pools = useMemo(() => banks && adaptivePools(banks), [banks]);
  const best = useMemo(() => loadHistory(uid).best, [uid, current]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [current]);

  if (!banks || !pools) {
    return (
      <div className={`${CARD} p-10 text-center`} role="status">
        <p className="text-sm text-secondary">{failed ? t.diagnostic.loadError : t.diagnostic.loading}</p>
        {failed && (
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={onClose} className="btn btn-sm btn-outline">
              {t.tests.backToListBtn}
            </button>
            <button type="button" onClick={load} className="btn btn-sm btn-primary">
              {t.diagnostic.retryLoadBtn}
            </button>
          </div>
        )}
      </div>
    );
  }

  const draft = banks.some((bank) => bank.status === 'draft');

  if (current) {
    return (
      <Sitting
        key={current.sitting}
        uid={uid}
        section={current.section}
        pool={pools[current.section]!}
        draft={draft}
        onAgain={() => setCurrent({ section: current.section, sitting: current.sitting + 1 })}
        onBack={() => setCurrent(null)}
        onAskInDiscussion={onAskInDiscussion}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-heading mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.tests.backToListBtn}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">{a.title}</h1>
          {draft && <DraftBadge />}
        </div>
        <p className="text-sm text-secondary mt-1">{a.subtitle(ADAPTIVE_COUNT)}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {DIFFICULTIES.map((level) => (
            <LevelBadge key={level} level={level} />
          ))}
        </div>
        <p className="text-xs text-muted mt-3">
          {t.diagnostic.freeNote} {a.savedHere}
        </p>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SECTION_IDS.filter((id) => pools[id]).map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => setCurrent({ section: id, sitting: 1 })}
              className={`${CARD} mk-lift w-full h-full p-4 flex items-center gap-3.5 text-left`}
            >
              <IconTile icon={SECTION_ART[id]} color="#8B5CF6" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-extrabold text-heading">{t.diagnostic.sections[id]}</span>
                <span className="block text-xs text-secondary mt-0.5">
                  {best[id] ? a.best(best[id].points, a.levels[best[id].level]) : a.notTried}
                </span>
              </span>
              <Play className="w-4 h-4 shrink-0 text-accent-ink" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Asked {
  question: BankQuestion;
  order: number[];
  answer?: Answer;
  checked?: boolean;
}

function Sitting({
  uid,
  section,
  pool,
  draft,
  onAgain,
  onBack,
  onAskInDiscussion,
}: {
  uid: string;
  section: SectionId;
  pool: BankQuestion[];
  draft: boolean;
  onAgain: () => void;
  onBack: () => void;
  onAskInDiscussion: AdaptiveViewProps['onAskInDiscussion'];
}) {
  const { t, lang } = useLanguage();
  const a = t.adaptive;

  const ask = (wanted: Difficulty, before: Asked[]): Asked => {
    const used = before.map(({ question }) => question.id);
    // A section has at least ADAPTIVE_COUNT questions, so there is always one left.
    const question = pickQuestion(pool, wanted, used, loadHistory(uid).seen)!;
    return { question, order: createSession([question]).orders[question.id] };
  };
  const [asked, setAsked] = useState<Asked[]>(() => [ask('easy', [])]);
  const [finished, setFinished] = useState(false);

  const now = asked[asked.length - 1];
  const q = now.question;
  const [timing] = useTiming(now.checked ? null : q.id);

  const answers = asked
    .filter((item) => item.checked)
    .map(({ question, answer }) => ({ difficulty: question.difficulty, correct: isCorrect(question, answer) }));
  const points = pointsOf(answers);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [asked.length, now.checked, finished]);

  const change = (part: Partial<Asked>) => setAsked([...asked.slice(0, -1), { ...now, ...part }]);

  const check = () => {
    change({ checked: true });
    markSeen(uid, q.id);
    if (asked.length < ADAPTIVE_COUNT) return;
    const all = [...answers, { difficulty: q.difficulty, correct: isCorrect(q, now.answer) }];
    storeBest(uid, section, { points: pointsOf(all), level: reachedLevel(all), finishedAt: Date.now() });
  };

  const sectionName = t.diagnostic.sections[section];
  const review = (item: Asked, number: number) => (
    <ReviewCard
      key={item.question.id}
      number={number}
      question={item.question}
      order={item.order}
      answer={item.answer}
      onAsk={onAskInDiscussion && (() =>
        onAskInDiscussion(
          SECTION_TOPIC[section],
          `${sectionName}: ${t.tests.discussionTopicSuffix}`,
          t.tests.discussionBodyTemplate(
            `${a.title}, ${sectionName}`,
            promptText(item.question, lang),
            correctText(item.question, lang)
          )
        ))
      }
    />
  );

  if (finished) {
    const stats = [
      { label: a.pointsLabel, value: `${points} / ${mostPoints(pool)}` },
      { label: a.levelLabel, value: a.levels[reachedLevel(answers)] },
      {
        label: t.tests.correctAnswersLabel,
        value: `${answers.filter((item) => item.correct).length} / ${answers.length}`,
      },
    ];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted">
              {a.title} · {sectionName}
            </p>
            <h1 className="text-2xl font-extrabold text-heading mt-1">{a.resultTitle}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onBack} className="btn btn-sm btn-outline">
              {a.backBtn}
            </button>
            <button type="button" onClick={onAgain} className="btn btn-sm btn-primary">
              <RotateCcw className="w-4 h-4" />
              {a.againBtn}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((item) => (
            <div key={item.label} className={`${CARD} p-5`}>
              <p className="text-xs text-muted">{item.label}</p>
              <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className={`${CARD} p-5 sm:p-6`}>
          <h2 className="text-base font-extrabold text-heading">{a.pathLabel}</h2>
          <p className="text-xs text-muted mt-1 mb-4">{a.pathHint}</p>
          <LevelPath answers={answers} />
        </div>
        <TimeAnalysis
          timing={timing}
          questions={asked.map(({ question }, i) => ({ id: question.id, correct: answers[i].correct, tip: question.tip }))}
        />
        <div className="space-y-4">
          <h2 className="text-base font-extrabold text-heading">
            {t.tests.questionsSolutionsTitle} ({asked.length})
          </h2>
          {asked.map((item, i) => review(item, i + 1))}
        </div>
      </div>
    );
  }

  const last = asked.length === ADAPTIVE_COUNT;
  const result = now.checked ? answers[answers.length - 1] : null;
  const next = result && levelAfter(result);
  const step = result && next ? DIFFICULTIES.indexOf(next) - DIFFICULTIES.indexOf(result.difficulty) : 0;

  return (
    <div className="space-y-6">
      <div className={`${CARD} px-6 py-4 flex flex-wrap items-center justify-between gap-4`}>
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-heading mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {a.backBtn}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-extrabold text-heading">{sectionName}</h1>
            {draft && <DraftBadge />}
          </div>
        </div>
        <div className="flex items-center gap-5 flex-1 sm:flex-none justify-between">
          <div className="w-40">
            <LevelPath answers={answers} />
          </div>
          <div className="text-right">
            <div className="text-[11px] text-muted">{a.pointsLabel}</div>
            <div className="tabular-nums text-sm font-semibold text-heading">{points}</div>
          </div>
        </div>
      </div>

      {result ? (
        <>
          <div
            role="status"
            className={`${CARD} px-6 py-4 flex flex-wrap items-center justify-between gap-4 ${
              result.correct ? 'border-ok-line' : 'border-bad-line'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {result.correct ? (
                <CheckCircle2 className="w-6 h-6 shrink-0 text-ok" aria-hidden="true" />
              ) : (
                <XCircle className="w-6 h-6 shrink-0 text-bad" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-extrabold text-heading">
                  {result.correct ? a.right(LEVEL_POINTS[result.difficulty]) : a.wrong}
                </p>
                {!last && (
                  <p className="text-sm text-secondary">
                    {step > 0 ? a.nextHarder : step < 0 ? a.nextEasier : a.nextSame}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => (last ? setFinished(true) : setAsked([...asked, ask(next!, asked)]))}
              className="btn btn-sm btn-primary"
            >
              {last ? t.tests.seeResultBtn : t.tests.nextBtn}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {review(now, asked.length)}
        </>
      ) : (
        <div className={`${CARD} p-5 sm:p-8`}>
          <div className="flex items-center justify-between gap-4 mb-5">
            <span className="text-xs text-muted">
              {t.tests.questionWord} {asked.length} / {ADAPTIVE_COUNT}
            </span>
            <LevelBadge level={q.difficulty} />
          </div>
          <h2 className="text-lg font-extrabold text-heading leading-relaxed whitespace-pre-line mb-6">
            <MathText>{localize(q.prompt, lang)}</MathText>
          </h2>
          <StatementFigure question={q} />
          <AnswerInput
            key={q.id}
            question={q}
            order={now.order}
            answer={now.answer}
            onAnswer={(answer) => change({ answer })}
          />
          <div className="mt-8 pt-5 border-t border-line flex justify-end">
            <button
              type="button"
              disabled={!isAnswered(q, now.answer)}
              onClick={check}
              className="btn btn-sm btn-primary"
            >
              {a.checkBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
