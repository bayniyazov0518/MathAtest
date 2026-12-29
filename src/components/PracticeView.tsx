import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ListChecks, Lock, Play, RotateCcw } from 'lucide-react';
import type { DiscussionTopic, TeacherProfile, TestAttempt } from '../types';
import { localize, promptText, type QuestionBank } from '../attestation/bank';
import {
  correctText,
  createSession,
  durationSec,
  gradeSections,
  isAnswered,
  loadSession,
  SECTION_TOPIC,
  sectionResultsOf,
  sessionQuestions,
  totals,
  type DiagnosticSession,
  type SectionResults,
} from '../attestation/diagnostic';
import { loadBanks, loadStarterBank } from '../attestation/loadBanks';
import {
  buildStages,
  isPassed,
  isStageOpen,
  loadPasses,
  neededToPass,
  nextStage,
  practiceOrder,
  progressOf,
  storePass,
  TIER_IDS,
  type PracticePass,
  type Stage,
} from '../attestation/practice';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { useLanguage } from '../i18n/LanguageContext';
import { fetchPracticePasses, savePracticePass } from '../services/firestoreService';
import { isGuest } from '../utils/guest';
import { AnswerInput, CARD, DraftBadge, ReviewCard } from './DiagnosticView';
import { IconTile } from './IconTile';
import { MathText } from './MathText';
import { StatementFigure } from './SolutionSteps';

/** The entry on the tests page. */
export function PracticeCard({ onOpen }: { onOpen: () => void }) {
  const { t } = useLanguage();
  return (
    <div className={`${CARD} p-6 flex flex-col md:flex-row md:items-center gap-5`}>
      <IconTile icon={ListChecks} color="#2563EB" />
      <div className="flex-1 min-w-0">
        <h2 className="text-base font-extrabold text-heading">{t.practice.title}</h2>
        <p className="text-sm text-secondary mt-1.5 leading-relaxed">{t.practice.cardDesc}</p>
        <p className="text-xs text-muted mt-1">{t.diagnostic.freeNote}</p>
      </div>
      <button type="button" onClick={onOpen} className="btn btn-sm btn-primary self-start md:self-auto shrink-0">
        <Play className="w-3.5 h-3.5" />
        {t.practice.openBtn}
      </button>
    </div>
  );
}

const stageTitle = (t: ReturnType<typeof useLanguage>['t'], section: SectionId, { tier, number }: Stage) =>
  `${t.diagnostic.sections[section]}. ${t.practice.tiers[tier]}: ${t.practice.task(number)}`;

/** The newest diagnostic result, including one that has not reached the database yet. */
function latestDiagnostic(
  uid: string,
  attempts: TestAttempt[],
  banks: QuestionBank[]
): SectionResults | null {
  const session = loadSession(uid);
  // A guest's result is never in `attempts`, so it is always read from the sitting itself.
  if (session?.finishedAt && (!session.saved || isGuest(uid))) {
    const questions = sessionQuestions(session, banks);
    if (questions) return gradeSections(questions, session.answers);
  }
  for (const attempt of attempts) {
    const sections = attempt.uid === uid ? sectionResultsOf(attempt) : null;
    if (sections) return sections;
  }
  return null;
}

interface PracticeViewProps {
  profile: TeacherProfile;
  attempts: TestAttempt[];
  onClose: () => void;
  onOpenDiagnostic: () => void;
  onAskInDiscussion?: (topic: DiscussionTopic, title: string, body: string) => void;
}

export function PracticeView({
  profile,
  attempts,
  onClose,
  onOpenDiagnostic,
  onAskInDiscussion,
}: PracticeViewProps) {
  const { t } = useLanguage();
  const p = t.practice;
  const { uid } = profile;
  const [banks, setBanks] = useState<{ practice: QuestionBank[]; diagnostic: QuestionBank[] }>();
  const [failed, setFailed] = useState(false);
  const [passes, setPasses] = useState<PracticePass[]>(() => loadPasses(uid));
  const [savedPasses, setSavedPasses] = useState<PracticePass[]>();
  const [progressReady, setProgressReady] = useState(false);
  const [progressFailed, setProgressFailed] = useState(false);
  const [current, setCurrent] = useState<{ section: SectionId; stage: Stage } | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    Promise.all([loadStarterBank(), loadBanks('practice'), loadBanks('diagnostic')]).then(
      ([starter, practice, diagnostic]) =>
        setBanks({ practice: [starter, ...practice], diagnostic }),
      () => setFailed(true)
    );
  }, []);
  useEffect(load, [load]);

  const loadProgress = useCallback(async () => {
    setProgressFailed(false);
    try {
      const saved = await fetchPracticePasses(uid);
      setPasses((prev) => [...prev, ...saved]);
      setSavedPasses(saved);
    } catch {
      setProgressFailed(true);
    } finally {
      setProgressReady(true);
    }
  }, [uid]);
  useEffect(() => void loadProgress(), [loadProgress]);

  const stages = useMemo(() => banks && buildStages(banks.practice), [banks]);

  // Send again whatever an earlier failed save left only in this browser.
  useEffect(() => {
    if (!stages || !savedPasses) return;
    for (const pass of loadPasses(uid)) {
      const stage = stages[pass.section]?.find((item) => item.stage === pass.stage);
      const isSaved = savedPasses.some(
        (item) => item.section === pass.section && item.stage === pass.stage
      );
      if (stage && !isSaved) {
        savePracticePass(profile, pass, stageTitle(t, pass.section, stage)).catch(() => undefined);
      }
    }
  }, [stages, savedPasses]);

  const diagnostic = useMemo(
    () => banks && latestDiagnostic(uid, attempts, banks.diagnostic),
    [uid, attempts, banks]
  );
  const progress = useMemo(() => progressOf(passes), [passes]);

  // In braces: newer browsers return a promise here, which an effect must not.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [current]);

  if (!banks || !stages || !progressReady) {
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

  const draft = banks.practice.some((bank) => bank.status === 'draft');

  if (current) {
    const { section, stage } = current;
    const next = nextStage(stages[section]!, progress, section, stage.stage);
    return (
      <StageView
        key={`${section}-${stage.stage}`}
        section={section}
        stage={stage}
        next={next}
        draft={draft}
        onPassed={(pass) => {
          storePass(uid, pass);
          setPasses((prev) => [...prev, pass]);
          return savePracticePass(profile, pass, stageTitle(t, section, stage));
        }}
        onNext={() => next && setCurrent({ section, stage: next })}
        onBack={() => setCurrent(null)}
        onAskInDiscussion={onAskInDiscussion}
      />
    );
  }

  const order = practiceOrder(diagnostic ?? null);
  const ready = order.filter((id) => stages[id]);
  const notReady = SECTION_IDS.filter((id) => !stages[id]);
  const doneIn = (id: SectionId) =>
    stages[id]!.filter((item) => isPassed(progress, id, item.stage)).length;
  const start = diagnostic ? ready.find((id) => doneIn(id) < stages[id]!.length) : undefined;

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
          <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">
            {p.title}
          </h1>
          {draft && <DraftBadge />}
        </div>
        <p className="text-sm text-secondary mt-1">{p.subtitle}</p>
        <p className="text-xs text-muted mt-1">
          {t.diagnostic.freeNote} {draft && p.draftNote}
        </p>
      </div>

      {progressFailed && (
        <p role="status" className="text-sm text-secondary">
          {p.loadProgressError}{' '}
          <button
            type="button"
            onClick={() => void loadProgress()}
            className="font-semibold text-accent-ink hover:underline"
          >
            {t.diagnostic.retryLoadBtn}
          </button>
        </p>
      )}

      {diagnostic ? (
        <p className="text-sm text-secondary">{p.fromDiagnostic}</p>
      ) : (
        <div className={`${CARD} px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <p className="text-sm text-secondary">{p.noDiagnostic}</p>
          <button type="button" onClick={onOpenDiagnostic} className="btn btn-sm btn-outline shrink-0 self-start">
            {p.diagnosticBtn}
          </button>
        </div>
      )}

      <div className="space-y-4">
        {ready.map((id) => (
          <section key={id} className={`${CARD} p-5 sm:p-6 ${id === start ? 'border-accent' : ''}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4">
              <div>
                {id === start && (
                  <p className="text-xs font-semibold text-ok">{t.diagnostic.startHere}</p>
                )}
                <h2 className="text-base font-extrabold text-heading">{t.diagnostic.sections[id]}</h2>
              </div>
              <span className="text-xs text-muted tabular-nums">
                {p.sectionProgress(doneIn(id), stages[id]!.length)}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-5">
              {TIER_IDS.map((tier) => {
                const row = stages[id]!.filter((item) => item.tier === tier);
                if (!row.length) return null;
                return (
                  <div key={tier}>
                    <h3 className="text-xs font-semibold text-secondary mb-2">{p.tiers[tier]}</h3>
                    <ol className="space-y-2">
                      {row.map((item) => (
                        <li key={item.stage}>
                          <StageButton
                            item={item}
                            done={isPassed(progress, id, item.stage)}
                            open={isStageOpen(progress, id, item)}
                            opensAfter={stages[id]!.find(({ stage }) => stage === item.after)}
                            onOpen={() => setCurrent({ section: id, stage: item })}
                          />
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {notReady.length > 0 && (
        <p className="text-sm text-muted">
          {p.notReady} {notReady.map((id) => t.diagnostic.sections[id]).join(', ')}.
        </p>
      )}
    </div>
  );
}

function StageButton({
  item,
  done,
  open,
  opensAfter,
  onOpen,
}: {
  item: Stage;
  done: boolean;
  open: boolean;
  opensAfter: Stage | undefined;
  onOpen: () => void;
}) {
  const { t } = useLanguage();
  const p = t.practice;
  const Icon = done ? Check : open ? Play : Lock;
  const locked =
    opensAfter &&
    (opensAfter.tier === item.tier
      ? p.locked(opensAfter.number)
      : p.lockedByTier(p.tiers[opensAfter.tier], opensAfter.number));
  return (
    <button
      type="button"
      disabled={!open}
      onClick={onOpen}
      className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center gap-3.5 ${
        done
          ? 'border-ok-line bg-ok-soft'
          : open
            ? 'border-accent bg-accent-soft'
            : 'border-line bg-page cursor-not-allowed'
      }`}
    >
      <Icon
        aria-hidden="true"
        className={`w-4 h-4 shrink-0 ${done ? 'text-ok' : open ? 'text-accent-ink' : 'text-muted'}`}
      />
      <span className="min-w-0">
        <span className={`block text-sm font-semibold ${open ? 'text-heading' : 'text-secondary'}`}>
          {p.task(item.number)}
        </span>
        <span className="block text-xs text-secondary mt-0.5">
          {done ? p.done : open ? p.questions(item.questions.length) : locked}
        </span>
      </span>
    </button>
  );
}

function StageView({
  section,
  stage,
  next,
  draft,
  onPassed,
  onNext,
  onBack,
  onAskInDiscussion,
}: {
  section: SectionId;
  stage: Stage;
  /** What to do after this one; unknown until it is passed. */
  next: Stage | undefined;
  draft: boolean;
  onPassed: (pass: PracticePass) => Promise<void>;
  onNext: () => void;
  onBack: () => void;
  onAskInDiscussion: PracticeViewProps['onAskInDiscussion'];
}) {
  const { t, lang } = useLanguage();
  const p = t.practice;
  const { questions } = stage;
  const [session, setSession] = useState<DiagnosticSession>(() => createSession(questions));
  const [index, setIndex] = useState(0);
  const [pass, setPass] = useState<PracticePass | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const needed = neededToPass(questions.length);
  const title = stageTitle(t, section, stage);

  const save = (passed: PracticePass) => {
    setSaveFailed(false);
    onPassed(passed).catch(() => setSaveFailed(true));
  };

  const finish = () => {
    const finished = { ...session, finishedAt: Date.now() };
    const result = totals(gradeSections(questions, session.answers));
    setSession(finished);
    window.scrollTo({ top: 0 });
    if (result.correct < needed) return;
    const passed = {
      section,
      stage: stage.stage,
      ...result,
      durationSec: durationSec(finished),
      finishedAt: finished.finishedAt,
    };
    setPass(passed);
    save(passed);
  };

  const restart = () => {
    setSession(createSession(questions));
    setIndex(0);
    setPass(null);
    setSaveFailed(false);
    window.scrollTo({ top: 0 });
  };

  if (session.finishedAt) {
    const { correct } = totals(gradeSections(questions, session.answers));
    return (
      <div className="space-y-6">
        <div className={`${CARD} p-6 ${pass ? 'border-ok-line' : ''}`} role="status">
          <p className="text-xs text-muted">{title}</p>
          <h1 className="text-xl font-extrabold text-heading mt-1">
            {pass ? p.passedTitle(stage.number) : p.againTitle}
          </h1>
          <p className="text-sm text-secondary mt-1.5 leading-relaxed">
            {pass
              ? `${t.tests.correctAnswersLabel}: ${correct}/${questions.length}. ${
                  next ? p.passedNext(p.tiers[next.tier], next.number) : p.passedLast
                }`
              : p.againText(correct, needed, questions.length)}
          </p>
          {pass && saveFailed && (
            <p className="text-sm text-secondary mt-1.5">
              {p.saveError}{' '}
              <button
                type="button"
                onClick={() => save(pass)}
                className="font-semibold text-accent-ink hover:underline"
              >
                {t.diagnostic.saveRetryBtn}
              </button>
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-5">
            {pass && next && (
              <button type="button" onClick={onNext} className="btn btn-sm btn-primary">
                {p.nextBtn}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={restart}
              className={`btn btn-sm ${pass ? 'btn-outline' : 'btn-primary'}`}
            >
              <RotateCcw className="w-4 h-4" />
              {p.repeatBtn}
            </button>
            <button type="button" onClick={onBack} className="btn btn-sm btn-outline">
              {p.backBtn}
            </button>
          </div>
        </div>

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
              onAsk={onAskInDiscussion && (() =>
                onAskInDiscussion(
                  SECTION_TOPIC[section],
                  `${t.diagnostic.sections[section]}: ${t.tests.discussionTopicSuffix}`,
                  t.tests.discussionBodyTemplate(title, promptText(q, lang), correctText(q, lang))
                ))
              }
            />
          ))}
        </div>
      </div>
    );
  }

  const q = questions[index];
  const last = index === questions.length - 1;
  const answered = questions.filter((item) => isAnswered(item, session.answers[item.id])).length;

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
            {p.backBtn}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-extrabold text-heading">{title}</h1>
            {draft && <DraftBadge />}
          </div>
          <p className="text-xs text-secondary mt-1">{p.needed(needed, questions.length)}</p>
        </div>
        <div className="flex gap-2">
          {questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${t.tests.questionWord} ${i + 1}`}
              aria-current={i === index ? 'step' : undefined}
              className={`w-9 h-9 rounded-lg tabular-nums text-xs font-medium border transition-colors ${
                i === index
                  ? 'bg-accent text-white border-accent'
                  : isAnswered(item, session.answers[item.id])
                    ? 'bg-accent-soft text-accent-ink border-accent'
                    : 'bg-surface text-secondary border-line hover:bg-page'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className={`${CARD} p-5 sm:p-8`}>
        <h2 className="text-lg font-extrabold text-heading leading-relaxed whitespace-pre-line mb-6">
          <MathText>{localize(q.prompt, lang)}</MathText>
        </h2>
        <StatementFigure question={q} />
        <AnswerInput
          key={q.id}
          question={q}
          order={session.orders[q.id]}
          answer={session.answers[q.id]}
          onAnswer={(answer) =>
            setSession((prev) => ({ ...prev, answers: { ...prev.answers, [q.id]: answer } }))
          }
        />
        <div className="mt-8 pt-5 border-t border-line flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className="btn btn-sm btn-outline"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.tests.prevBtn}
          </button>
          {last && answered < questions.length && (
            <span className="text-xs text-secondary">
              {t.diagnostic.unanswered(questions.length - answered)}
            </span>
          )}
          <button
            type="button"
            disabled={last && answered < questions.length}
            onClick={() => (last ? finish() : setIndex(index + 1))}
            className="btn btn-sm btn-primary"
          >
            {last ? p.finishBtn : t.tests.nextBtn}
            {!last && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
