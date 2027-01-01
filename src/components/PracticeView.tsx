import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Play, RotateCcw } from 'lucide-react';
import type { DiscussionTopic, TeacherProfile, TestAttempt } from '../types';
import { localize, promptText, type QuestionBank } from '../attestation/bank';
import {
  correctText,
  createSession,
  durationSec,
  gradeSections,
  isAnswered,
  isCorrect,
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
  savedNumber,
  starsOf,
  storePass,
  type PracticePass,
  type Stage,
} from '../attestation/practice';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { useLanguage } from '../i18n/LanguageContext';
import { fetchPracticePasses, savePracticePass } from '../services/firestoreService';
import { isGuest } from '../utils/guest';
import { useTiming } from '../utils/useTiming';
import { AnswerInput, CARD, DraftBadge, ReviewCard } from './DiagnosticView';
import { SECTION_ART, StairsArt } from './ArtIcons';
import { IconTile } from './IconTile';
import { MathText } from './MathText';
import { StatementFigure } from './SolutionSteps';
import { Celebration, Star, StarRow } from './Stars';
import { TimeAnalysis } from './TimeAnalysis';

/** The entry on the tests page. */
export function PracticeCard({ onOpen }: { onOpen: () => void }) {
  const { t } = useLanguage();
  return (
    <div className={`${CARD} p-6 flex flex-col md:flex-row md:items-center gap-5`}>
      <IconTile icon={StairsArt} color="#2563EB" />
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

const stageTitle = (t: ReturnType<typeof useLanguage>['t'], section: SectionId, number: number) =>
  `${t.diagnostic.sections[section]}. ${t.practice.task(number)}`;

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
      setPasses([...loadPasses(uid), ...saved]);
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
    if (!savedPasses) return;
    for (const pass of loadPasses(uid)) {
      const isSaved = savedPasses.some(
        (item) => item.section === pass.section && item.stage === pass.stage
      );
      const number = pass.stage - savedNumber(0);
      const title = number > 0 ? stageTitle(t, pass.section, number) : t.diagnostic.sections[pass.section];
      if (!isSaved) savePracticePass(profile, pass, title).catch(() => undefined);
    }
  }, [savedPasses]);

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
    const next = nextStage(stages[section]!, progress, section);
    return (
      <StageView
        key={`${section}-${stage.number}`}
        section={section}
        stage={stage}
        next={next}
        earned={stages[section]!.filter((item) => isPassed(progress, section, item)).length}
        total={stages[section]!.length}
        draft={draft}
        onPassed={(pass) => {
          storePass(uid, pass);
          setPasses((prev) => [...prev, pass]);
          return savePracticePass(profile, pass, stageTitle(t, section, stage.number));
        }}
        onNext={() => next && setCurrent({ section, stage: next })}
        onBack={() => setCurrent(null)}
        onAskInDiscussion={onAskInDiscussion}
      />
    );
  }

  const stars = starsOf(passes);
  const order = practiceOrder(diagnostic ?? null);
  const ready = order.filter((id) => stages[id]);
  const notReady = SECTION_IDS.filter((id) => !stages[id]);
  const doneIn = (id: SectionId) =>
    (stages[id] ?? []).filter((stage) => isPassed(progress, id, stage)).length;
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
        <p className="mk-star-chip mt-3 mb-2">
          <Star className="w-6 h-6" earned={stars > 0} />
          {stars > 0 ? p.starsCount(stars) : p.starsHint}
        </p>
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
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 mb-4">
              <IconTile icon={SECTION_ART[id]} color="#2563EB" />
              <div className="flex-1 min-w-0">
                {id === start && (
                  <p className="text-xs font-semibold text-ok">{t.diagnostic.startHere}</p>
                )}
                <h2 className="text-base font-extrabold text-heading">{t.diagnostic.sections[id]}</h2>
              </div>
              <StarRow
                earned={doneIn(id)}
                total={stages[id]!.length}
                label={p.sectionProgress(doneIn(id), stages[id]!.length)}
              />
            </div>
            <ol className="grid grid-cols-1 md:grid-cols-5 gap-2 md:gap-3">
              {stages[id]!.map((item) => (
                <li key={item.number}>
                  <StageButton
                    item={item}
                    done={isPassed(progress, id, item)}
                    open={isStageOpen(stages[id]!, progress, id, item)}
                    onOpen={() => setCurrent({ section: id, stage: item })}
                  />
                </li>
              ))}
            </ol>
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
  onOpen,
}: {
  item: Stage;
  done: boolean;
  open: boolean;
  onOpen: () => void;
}) {
  const { t } = useLanguage();
  const p = t.practice;
  const Icon = open ? Play : Lock;
  return (
    <button
      type="button"
      disabled={!open}
      onClick={onOpen}
      className={`w-full h-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center gap-3.5 ${open ? 'mk-lift' : ''} ${
        done
          ? 'border-ok-line bg-ok-soft'
          : open
            ? 'border-accent bg-accent-soft'
            : 'border-line bg-page cursor-not-allowed'
      }`}
    >
      {done ? (
        <Star className="w-6 h-6 -mx-1 shrink-0" />
      ) : (
        <Icon
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 ${open ? 'text-accent-ink' : 'text-muted'}`}
        />
      )}
      <span className="min-w-0">
        <span className={`block text-sm font-semibold ${open ? 'text-heading' : 'text-secondary'}`}>
          {p.task(item.number)}
        </span>
        <span className="block text-xs text-secondary mt-0.5">
          {done ? p.done : open ? p.questions(item.questions.length) : p.locked(item.number - 1)}
        </span>
      </span>
    </button>
  );
}

function StageView({
  section,
  stage,
  next,
  earned,
  total,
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
  /** Stars of the section. */
  earned: number;
  total: number;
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
  const [timing, resetTiming] = useTiming(session.finishedAt ? null : questions[index].id);
  const [pass, setPass] = useState<PracticePass | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const needed = neededToPass(questions.length);
  const title = stageTitle(t, section, stage.number);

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
      stage: savedNumber(stage.place),
      ...result,
      durationSec: durationSec(finished),
      finishedAt: finished.finishedAt,
    };
    setPass(passed);
    save(passed);
  };

  const restart = () => {
    resetTiming();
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
        <div className={`${CARD} relative p-6 ${pass ? 'border-ok-line' : ''}`} role="status">
          {pass && (
            <div className="relative w-fit mb-4">
              <Celebration />
              <StarRow big earned={earned} total={total} label={p.sectionProgress(earned, total)} />
            </div>
          )}
          <p className="text-xs text-muted">{title}</p>
          <h1 className="text-xl font-extrabold text-heading mt-1">
            {pass ? p.passedTitle(stage.number) : p.againTitle}
          </h1>
          <p className="text-sm text-secondary mt-1.5 leading-relaxed">
            {pass
              ? `${t.tests.correctAnswersLabel}: ${correct}/${questions.length}. ${
                  next ? p.passedNext(next.number) : p.passedLast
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

        <TimeAnalysis
          timing={timing}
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
