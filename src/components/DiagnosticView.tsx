import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  MessageSquarePlus,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { DiscussionTopic, TeacherProfile, TestAttempt } from '../types';
import {
  assembleTest,
  localize,
  promptText,
  type BankQuestion,
  type QuestionBank,
} from '../attestation/bank';
import {
  BLANK,
  choicesOf,
  correctText,
  createSession,
  DIAGNOSTIC_DURATION_SEC,
  durationSec,
  finishSession,
  gradeSections,
  isAnswered,
  isCorrect,
  loadSession,
  pickMatch,
  pickStep,
  SECTION_TOPIC,
  secondsLeft,
  sectionResultsOf,
  sessionQuestions,
  storeSession,
  studyOrder,
  totals,
  type Answer,
  type DiagnosticSession,
} from '../attestation/diagnostic';
import { loadBanks } from '../attestation/loadBanks';
import { SECTION_IDS, SPEC_2026 } from '../attestation/spec2026';
import { useLanguage } from '../i18n/LanguageContext';
import { saveDiagnosticAttempt } from '../services/firestoreService';
import { NO_TIMING, settle, type Timing } from '../attestation/timing';
import { formatDuration } from '../utils/dateUtils';
import { isGuest } from '../utils/guest';
import { useTimingOf } from '../utils/useTiming';
import { CompassArt } from './ArtIcons';
import { IconTile } from './IconTile';
import { MathText } from './MathText';
import { SolutionSteps, StatementFigure } from './SolutionSteps';
import { QuickTip, reviewCardId, TimeAnalysis } from './TimeAnalysis';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const POINTS = SPEC_2026.pointsPerQuestion;
export const CARD = 'bg-surface border border-line rounded-xl shadow-sm';

export function DraftBadge() {
  const { t } = useLanguage();
  return (
    <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-md border border-warn-line bg-warn-soft text-warn whitespace-nowrap">
      {t.diagnostic.draftBadge}
    </span>
  );
}

/** The entry on the home page and the tests page. */
export function DiagnosticCard({
  uid,
  attempts = [],
  busy,
  onOpen,
}: {
  /** Left out on the start page, where nobody is signed in and the button signs in first. */
  uid?: string;
  attempts?: TestAttempt[];
  /** The sign-in is under way. */
  busy?: boolean;
  onOpen: (restart: boolean) => void;
}) {
  const { t } = useLanguage();
  const d = t.diagnostic;
  const session = useMemo(() => (uid ? loadSession(uid) : null), [uid]);
  // Also fetches the questions ahead of time, so the test opens at once.
  const [draft, setDraft] = useState(false);
  useEffect(() => {
    if (!uid) return;
    loadBanks('diagnostic').then(
      (banks) => setDraft(banks.some((bank) => bank.status === 'draft')),
      () => undefined
    );
  }, [uid]);
  const latest = useMemo(() => {
    for (const attempt of attempts) {
      const sections = attempt.uid === uid ? sectionResultsOf(attempt) : null;
      if (sections) return sections;
    }
    return null;
  }, [attempts, uid]);
  const ended = session && (session.finishedAt || secondsLeft(session) === 0);
  const start = latest && studyOrder(latest)[0];

  return (
    <div className={`${CARD} p-6 flex flex-col md:flex-row md:items-center gap-5`}>
      <IconTile icon={CompassArt} color="#0D9488" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-extrabold text-heading">{d.title}</h2>
          {draft && <DraftBadge />}
          <span className="text-xs text-muted tabular-nums">
            {SPEC_2026.durationMin} {t.dashboard.minUnit}
          </span>
        </div>
        <p className="text-sm text-secondary mt-1.5 leading-relaxed">{d.cardDesc}</p>
        <p className="text-xs text-muted mt-1">{uid ? d.freeNote : t.welcome.googleNote}</p>
        {latest && (
          <p className="text-sm text-heading mt-2">
            {d.lastResult}{' '}
            <span className="tabular-nums font-semibold">
              {totals(latest).correct * POINTS}/{totals(latest).total * POINTS}
            </span>
            {start && (
              <>
                {' '}
                · {d.startHere}: <span className="font-semibold">{d.sections[start]}</span>
              </>
            )}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 shrink-0">
        {/* Only once saved: a new sitting replaces the stored one. */}
        {session?.saved && (
          <button type="button" onClick={() => onOpen(true)} className="btn btn-sm btn-outline">
            <RotateCcw className="w-3.5 h-3.5" />
            {d.retakeBtn}
          </button>
        )}
        <button type="button" onClick={() => onOpen(false)} disabled={busy} className="btn btn-sm btn-primary">
          <Play className="w-3.5 h-3.5" />
          {ended ? d.openResultBtn : session ? d.resumeBtn : d.startBtn}
        </button>
      </div>
    </div>
  );
}

interface DiagnosticViewProps {
  profile: TeacherProfile;
  /** Start a new sitting even if a finished one is stored. */
  restart: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
  /** Opens the step-by-step tasks. */
  onPractice: () => void;
  /** Left out for a guest, who has no forum. */
  onAskInDiscussion?: (topic: DiscussionTopic, title: string, body: string) => void;
}

export function DiagnosticView(props: DiagnosticViewProps) {
  const { profile, restart, onClose } = props;
  const { t } = useLanguage();
  const { uid } = profile;
  const [banks, setBanks] = useState<QuestionBank[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [session, setSession] = useState<DiagnosticSession | null>(null);

  const begin = useCallback(
    (from: QuestionBank[]) => setSession(createSession(assembleTest(from).questions)),
    []
  );

  const load = useCallback(() => {
    setFailed(false);
    loadBanks('diagnostic').then(
      (loaded) => {
        const stored = restart ? null : loadSession(uid);
        setBanks(loaded);
        if (stored && sessionQuestions(stored, loaded)) setSession(stored);
        else begin(loaded);
      },
      () => setFailed(true)
    );
  }, [uid, restart, begin]);
  useEffect(load, [load]);

  useEffect(() => {
    if (session) storeSession(uid, session);
  }, [uid, session]);

  const questions = useMemo(
    () => (session && banks ? sessionQuestions(session, banks) : null),
    [session?.questionIds, banks]
  );

  if (!session || !questions || !banks) {
    return (
      <div className={`${CARD} p-10 text-center`} role="status">
        <p className="text-sm text-secondary">
          {failed ? t.diagnostic.loadError : t.diagnostic.loading}
        </p>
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

  const draft = banks.some(
    (bank) => bank.status === 'draft' && bank.questions.some((q) => questions.includes(q))
  );

  return session.finishedAt ? (
    <Result
      key={session.attemptId}
      {...props}
      session={session}
      questions={questions}
      draft={draft}
      onRetake={() => begin(banks)}
      onMarkSaved={() => setSession((prev) => prev && { ...prev, saved: true })}
    />
  ) : (
    <Runner
      key={session.attemptId}
      session={session}
      questions={questions}
      draft={draft}
      onChange={setSession}
      onClose={onClose}
    />
  );
}

function Runner({
  session,
  questions,
  draft,
  onChange,
  onClose,
}: {
  session: DiagnosticSession;
  questions: BankQuestion[];
  draft: boolean;
  onChange: (update: (prev: DiagnosticSession | null) => DiagnosticSession | null) => void;
  onClose: () => void;
}) {
  const { t, lang } = useLanguage();
  const [index, setIndex] = useState(() =>
    Math.max(0, questions.findIndex((q) => !isAnswered(q, session.answers[q.id])))
  );
  const [confirming, setConfirming] = useState(false);
  const [left, setLeft] = useState(() => secondsLeft(session));

  // Measured against the clock, because browsers slow timers down in background tabs.
  useEffect(() => {
    const tick = () => {
      const now = secondsLeft(session);
      setLeft(now);
      if (now === 0) onChange((prev) => prev && finishSession(prev));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [session.startedAt, onChange]);

  const q = questions[index];
  const updateTiming = useCallback(
    (change: (timing: Timing) => Timing) =>
      onChange((prev) => (prev && !prev.finishedAt ? { ...prev, timing: change(prev.timing ?? NO_TIMING) } : prev)),
    [onChange]
  );
  useTimingOf(q.id, updateTiming);
  const answered = questions.filter((item) => isAnswered(item, session.answers[item.id])).length;
  const isFlagged = session.flagged.includes(q.id);
  const last = index === questions.length - 1;

  const setAnswer = (answer: Answer) =>
    onChange(
      (prev) =>
        prev && {
          ...prev,
          answers: { ...prev.answers, [q.id]: answer },
          // Stored now, so that leaving the page after an answer does not lose its time.
          timing: prev.timing && settle(prev.timing),
        }
    );
  const toggleFlag = () =>
    onChange(
      (prev) =>
        prev && {
          ...prev,
          flagged: isFlagged ? prev.flagged.filter((id) => id !== q.id) : [...prev.flagged, q.id],
        }
    );

  return (
    <div className="space-y-6">
      <div className={`${CARD} px-6 py-4 flex flex-wrap items-center justify-between gap-4`}>
        <div className="min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-heading mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.tests.exitTest}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-extrabold text-heading">{t.diagnostic.title}</h1>
            {draft && <DraftBadge />}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="text-right">
            <div className="text-[11px] text-muted">{t.tests.answeredLabel}</div>
            <div className="tabular-nums text-sm font-semibold text-heading">
              {answered} / {questions.length}
            </div>
          </div>
          <div
            role="timer"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border tabular-nums text-sm font-semibold ${
              left <= 300 ? 'border-warn-line bg-warn-soft text-warn' : 'border-line bg-page text-heading'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatDuration(left)}
          </div>
          <button type="button" onClick={() => setConfirming(true)} className="btn btn-sm btn-primary">
            {t.tests.finishTestBtn}
          </button>
        </div>
      </div>

      {confirming && (
        <div
          role="alertdialog"
          aria-label={t.diagnostic.confirmTitle}
          className={`${CARD} border-accent px-6 py-4 flex flex-wrap items-center justify-between gap-4`}
        >
          <div>
            <p className="text-sm font-extrabold text-heading">{t.diagnostic.confirmTitle}</p>
            <p className="text-sm text-secondary mt-0.5">
              {t.diagnostic.unanswered(questions.length - answered)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirming(false)}
              className="btn btn-sm btn-outline"
            >
              {t.diagnostic.continueBtn}
            </button>
            <button
              type="button"
              onClick={() => onChange((prev) => prev && finishSession(prev))}
              className="btn btn-sm btn-primary"
            >
              {t.diagnostic.confirmBtn}
            </button>
          </div>
        </div>
      )}

      <div className={`${CARD} p-4 flex flex-wrap gap-2`}>
        {questions.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${t.tests.questionWord} ${i + 1}`}
            aria-current={i === index ? 'step' : undefined}
            className={`w-9 h-9 rounded-lg tabular-nums text-xs font-medium border transition-colors relative ${
              i === index
                ? 'bg-accent text-white border-accent'
                : isAnswered(item, session.answers[item.id])
                  ? 'bg-accent-soft text-accent-ink border-accent'
                  : 'bg-surface text-secondary border-line hover:bg-page'
            }`}
          >
            {i + 1}
            {session.flagged.includes(item.id) && (
              <span
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-warn-fill border border-surface"
                title={t.tests.flaggedTitle}
              />
            )}
          </button>
        ))}
      </div>

      <div className={`${CARD} p-5 sm:p-8`}>
        <div className="flex items-center justify-between gap-4 mb-5">
          <span className="text-xs text-muted">
            {t.tests.questionWord} {index + 1} / {questions.length} ·{' '}
            {t.diagnostic.sections[q.section]}
          </span>
          <button
            type="button"
            onClick={toggleFlag}
            aria-pressed={isFlagged}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
              isFlagged
                ? 'border-warn-line bg-warn-soft text-warn'
                : 'border-line text-secondary hover:bg-page'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            {isFlagged ? t.tests.flaggedBtn : t.tests.flagLaterBtn}
          </button>
        </div>

        <h2 className="text-lg font-extrabold text-heading leading-relaxed whitespace-pre-line mb-6">
          <MathText>{localize(q.prompt, lang)}</MathText>
        </h2>
        <StatementFigure question={q} />

        <AnswerInput
          key={q.id}
          question={q}
          order={session.orders[q.id]}
          answer={session.answers[q.id]}
          onAnswer={setAnswer}
        />

        <div className="mt-8 pt-5 border-t border-line flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className="btn btn-sm btn-outline"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.tests.prevBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!last) return setIndex(index + 1);
              setConfirming(true);
              window.scrollTo({ top: 0 });
            }}
            className="btn btn-sm btn-primary"
          >
            {last ? t.tests.finishTestBtn : t.tests.nextBtn}
            {!last && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AnswerInput({
  question: q,
  order,
  answer,
  onAnswer,
}: {
  question: BankQuestion;
  order: number[];
  answer: Answer | undefined;
  onAnswer: (answer: Answer) => void;
}) {
  const { t, lang } = useLanguage();
  const choices = choicesOf(q);

  if (q.type === 'Y2') {
    return (
      <div className="space-y-5">
        <p className="text-sm text-secondary">{t.diagnostic.matchHint}</p>
        <div className="bg-page border border-line rounded-lg p-4">
          <p className="text-xs font-semibold text-muted mb-2">{t.diagnostic.optionsLabel}</p>
          <ul className="space-y-2">
            {order.map((choice, position) => (
              <li key={choice} className="flex gap-3 text-sm text-heading leading-relaxed">
                <span className="font-bold text-accent-ink">{LETTERS[position]}</span>
                <span className="min-w-0">
                  <MathText>{localize(choices[choice], lang)}</MathText>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          {q.pairs.map((pair, left) => (
            <div
              key={left}
              role="group"
              aria-label={localize(pair.left, lang)}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 border border-line rounded-lg"
            >
              <span className="text-sm text-heading leading-relaxed min-w-0">
                <MathText>{localize(pair.left, lang)}</MathText>
              </span>
              <div className="flex gap-2 shrink-0">
                {order.map((choice, position) => {
                  const selected = answer?.[left] === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onAnswer(pickMatch(q, answer, left, choice))}
                      className={`w-10 h-10 rounded-lg text-sm font-semibold border transition-colors ${
                        selected
                          ? 'bg-accent text-white border-accent'
                          : 'bg-page text-secondary border-line hover:border-line-strong'
                      }`}
                    >
                      {LETTERS[position]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const ordering = q.type === 'Y3';
  return (
    <div className="space-y-3">
      {ordering && <p className="text-sm text-secondary">{t.diagnostic.orderHint}</p>}
      {order.map((choice, position) => {
        const place = answer?.indexOf(choice) ?? BLANK;
        const selected = place !== BLANK;
        return (
          <button
            key={choice}
            type="button"
            aria-pressed={selected}
            onClick={() => onAnswer(ordering ? pickStep(answer, choice) : [choice])}
            className={`w-full text-left px-4 py-3.5 rounded-lg border transition-colors flex items-center gap-3.5 ${
              selected
                ? 'border-accent bg-accent-soft text-heading font-semibold'
                : 'border-line hover:border-line-strong hover:bg-page text-heading'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-md text-xs font-semibold flex items-center justify-center shrink-0 border ${
                selected ? 'bg-accent text-white border-accent' : 'bg-page text-secondary border-line'
              }`}
            >
              {ordering ? (selected ? place + 1 : '') : LETTERS[position]}
            </span>
            <span className="text-sm leading-relaxed min-w-0">
              <MathText>{localize(choices[choice], lang)}</MathText>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Result({
  profile,
  session,
  questions,
  draft,
  onClose,
  onSaved,
  onPractice,
  onAskInDiscussion,
  onRetake,
  onMarkSaved,
}: DiagnosticViewProps & {
  session: DiagnosticSession;
  questions: BankQuestion[];
  draft: boolean;
  onRetake: () => void;
  onMarkSaved: () => void;
}) {
  const { t, lang } = useLanguage();
  const d = t.diagnostic;
  const sections = useMemo(
    () => gradeSections(questions, session.answers),
    [questions, session.answers]
  );
  const sum = totals(sections);
  const plan = studyOrder(sections);
  const start = plan[0];
  const seconds = durationSec(session);
  const [saveFailed, setSaveFailed] = useState(false);
  const saving = useRef(false);

  const save = async () => {
    if (saving.current) return;
    saving.current = true;
    setSaveFailed(false);
    try {
      await saveDiagnosticAttempt({
        profile,
        attemptId: session.attemptId,
        title: d.title,
        sections,
        durationSec: seconds,
        finishedAt: session.finishedAt!,
      });
    } catch {
      setSaveFailed(true);
      return;
    } finally {
      saving.current = false;
    }
    onMarkSaved();
    // The result is stored by now; a failed refresh of the list must not say otherwise.
    await onSaved().catch(() => undefined);
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!session.saved) void save();
  }, []);

  const stats = [
    { label: t.tests.totalScoreLabel, value: `${sum.correct * POINTS}/${sum.total * POINTS}` },
    { label: t.tests.correctAnswersLabel, value: `${sum.correct}/${sum.total}` },
    { label: t.tests.timeSpentLabel, value: formatDuration(seconds) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted">{t.tests.reviewCompleted}</p>
            {draft && <DraftBadge />}
          </div>
          <h1 className="text-2xl font-extrabold text-heading mt-1">{d.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetake}
            disabled={!session.saved}
            className="btn btn-sm btn-outline"
          >
            <RotateCcw className="w-4 h-4" />
            {d.retakeBtn}
          </button>
          <button type="button" onClick={onClose} className="btn btn-sm btn-primary">
            {t.tests.backToListBtn}
          </button>
        </div>
      </div>

      <div className="text-sm text-secondary space-y-1" role="status">
        {seconds >= DIAGNOSTIC_DURATION_SEC && <p>{d.timeUp}</p>}
        {draft && <p>{d.draftNote}</p>}
        <p>
          {isGuest(profile.uid)
            ? t.guest.notSaved
            : session.saved
              ? `${d.saved} ${d.freeNote}`
              : saveFailed
                ? d.saveError
                : d.saving}
          {saveFailed && !session.saved && (
            <button
              type="button"
              onClick={() => void save()}
              className="ml-2 font-semibold text-accent-ink hover:underline"
            >
              {d.saveRetryBtn}
            </button>
          )}
        </p>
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

      <div className={`${CARD} p-6 flex flex-col sm:flex-row sm:items-center gap-5`}>
        <IconTile icon={CompassArt} color="#0D9488" />
        {start ? (
          <>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-ok">{d.startHere}</p>
              <h2 className="text-xl font-extrabold text-heading mt-0.5">{d.sections[start]}</h2>
              <p className="text-sm text-secondary mt-1">
                {d.startWhy((sections[start]!.total - sections[start]!.correct) * POINTS)}
              </p>
              {plan.length > 1 && (
                <p className="text-sm text-secondary mt-1">
                  {d.nextSections}{' '}
                  {plan
                    .slice(1, 3)
                    .map((id) => d.sections[id])
                    .join(' → ')}
                </p>
              )}
            </div>
            <button type="button" onClick={onPractice} className="btn btn-sm btn-primary shrink-0">
              {d.practiceBtn}
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        ) : (
          <p className="text-base font-extrabold text-heading">{d.allCorrect}</p>
        )}
      </div>

      <div className={`${CARD} p-6`}>
        <h2 className="text-sm font-extrabold text-heading mb-4">{d.sectionsTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {SECTION_IDS.map((id) => {
            const item = sections[id];
            if (!item) return null;
            return (
              <div key={id}>
                <div className="flex items-baseline justify-between gap-3 text-sm mb-1.5">
                  <span className="font-medium text-heading">{d.sections[id]}</span>
                  <span className="tabular-nums text-secondary whitespace-nowrap">
                    {item.correct * POINTS}/{item.total * POINTS} {d.pointsUnit}
                  </span>
                </div>
                <div className="h-2 bg-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-ok-fill"
                    style={{ width: `${(item.correct / item.total) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TimeAnalysis
        timing={session.timing}
        questions={questions.map((q) => ({ id: q.id, correct: isCorrect(q, session.answers[q.id]), tip: q.tip }))}
      />

      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-heading">
          {t.tests.questionsSolutionsTitle} ({questions.length})
        </h2>
        {questions.map((q, i) => (
          <ReviewCard
            key={q.id}
            number={i + 1}
            question={q}
            order={session.orders[q.id]}
            answer={session.answers[q.id]}
            onAsk={onAskInDiscussion && (() => {
              const topic = SECTION_TOPIC[q.section];
              onAskInDiscussion(
                topic,
                `${d.sections[q.section]}: ${t.tests.discussionTopicSuffix}`,
                t.tests.discussionBodyTemplate(d.title, promptText(q, lang), correctText(q, lang))
              );
            })}
          />
        ))}
      </div>
    </div>
  );
}

export function ReviewCard({
  number,
  question: q,
  order,
  answer,
  onAsk,
}: {
  number: number;
  question: BankQuestion;
  order: number[];
  answer: Answer | undefined;
  onAsk?: () => void;
}) {
  const { t, lang } = useLanguage();
  const d = t.diagnostic;
  const correct = isCorrect(q, answer);
  const answered = isAnswered(q, answer);
  const choices = choicesOf(q);
  const right = 'border-ok-line bg-ok-soft text-ok font-medium';
  const wrong = 'border-bad-line bg-bad-soft text-bad';

  return (
    <div id={reviewCardId(number)} className={`${CARD} p-5 sm:p-6 scroll-mt-20`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs text-muted">
          {t.tests.questionWord} #{number} · {d.sections[q.section]}
        </span>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              correct ? 'text-ok' : answered ? 'text-bad' : 'text-muted'
            }`}
          >
            {correct ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              answered && <XCircle className="w-4 h-4" />
            )}
            {correct ? t.tests.correctTag : answered ? t.tests.wrongTag : d.blankTag}
          </span>
          {onAsk && (
            <button
              type="button"
              onClick={onAsk}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              {t.tests.askInDiscussionBtn}
            </button>
          )}
        </div>
      </div>

      <p className="text-sm font-medium text-heading mb-4 leading-relaxed whitespace-pre-line">
        <MathText>{localize(q.prompt, lang)}</MathText>
      </p>
      <StatementFigure question={q} />

      {q.type === 'Y1' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {order.map((choice, position) => (
            <div
              key={choice}
              className={`px-3.5 py-2.5 text-sm border rounded-lg ${
                choice === 0
                  ? right
                  : answer?.[0] === choice
                    ? wrong
                    : 'border-line bg-page text-secondary'
              }`}
            >
              <span className="text-xs mr-2 opacity-75">{LETTERS[position]}.</span>
              <MathText>{localize(choices[choice], lang)}</MathText>
            </div>
          ))}
        </div>
      )}

      {q.type === 'Y2' && (
        <div className="space-y-2.5 mb-4">
          {q.pairs.map((pair, left) => {
            const picked = answer?.[left] ?? BLANK;
            return (
              <div
                key={left}
                className="px-3.5 py-2.5 text-sm border border-line rounded-lg leading-relaxed"
              >
                <span className="font-medium text-heading">
                  <MathText>{localize(pair.left, lang)}</MathText>
                </span>
                <span className="text-muted"> → </span>
                <span className="text-ok font-medium">
                  <MathText>{localize(pair.right, lang)}</MathText>
                </span>
                {picked !== left && picked !== BLANK && (
                  <p className="text-xs text-secondary mt-1">
                    {d.yourAnswer} <MathText>{localize(choices[picked], lang)}</MathText>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {q.type === 'Y3' && (
        <div className="mb-4">
          <p className="text-xs text-muted mb-2">{d.correctOrder}</p>
          <ol className="space-y-2">
            {q.steps.map((step, i) => (
              <li
                key={i}
                className="px-3.5 py-2.5 text-sm border border-line rounded-lg text-heading leading-relaxed"
              >
                <span className="text-xs mr-2 opacity-75">{i + 1}.</span>
                <MathText>{localize(step, lang)}</MathText>
              </li>
            ))}
          </ol>
          {answered && !correct && (
            <p className="text-xs text-secondary mt-2 tabular-nums">
              {d.yourAnswer} {answer!.map((step) => step + 1).join(' → ')}
            </p>
          )}
        </div>
      )}

      <div className="bg-page border border-line rounded-lg px-4 py-3 text-xs text-secondary leading-relaxed">
        <span className="font-semibold text-heading">{t.tests.solutionPrefix} </span>
        <MathText>{localize(q.solution, lang)}</MathText>
      </div>
      <QuickTip tip={q.tip} className="mt-3" />
      <SolutionSteps question={q} />
    </div>
  );
}
