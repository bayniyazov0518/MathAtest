import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Settings2,
  XCircle,
} from 'lucide-react';
import type {
  CustomTest,
  DiscussionTopic,
  MathQuestion,
  MathTopic,
  TeacherProfile,
  TestAttempt,
  TestCadence,
  TestTopicFilter,
  TopicStatsMap,
} from '../types';
import { ALL_TOPICS } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import { localize, type BankQuestion } from '../attestation/bank';
import { loadStarterBank } from '../attestation/loadBanks';
import { AdaptiveCard, AdaptiveView } from './AdaptiveView';
import { DiagnosticCard, DiagnosticView } from './DiagnosticView';
import { PracticeCard, PracticeView } from './PracticeView';
import { TrophyArt } from './ArtIcons';
import { IconTile } from './IconTile';
import { Celebration } from './Stars';
import { MathText } from './MathText';
import { ScheduleNote } from './ScheduleNote';
import { SolutionSteps, TestFigure } from './SolutionSteps';
import { byOpening, deadlineOf, phaseOf, POINTS_FACTOR, questionCountOf } from '../utils/schedule';
import { formatDuration, getReadinessStatus } from '../utils/dateUtils';
import { isGuest } from '../utils/guest';
import { QuickTip, reviewCardId, TimeAnalysis } from './TimeAnalysis';
import { useTiming } from '../utils/useTiming';
import { submitTestAttempt } from '../services/firestoreService';

interface TestsViewProps {
  profile: TeacherProfile;
  tests: CustomTest[];
  attempts: TestAttempt[];
  /** The test as it was chosen; choosing one, even the same again, starts it from the beginning. */
  activeTest: CustomTest | null;
  /** Why the chosen test did not start. */
  startError?: 'upcoming' | 'closed' | 'load' | null;
  /** Set when the diagnostic test was chosen on the home page: the page opens with it. */
  openDiagnostic?: { restart: boolean } | null;
  onDiagnosticOpened?: () => void;
  onSelectTest: (test: CustomTest | null) => void;
  onAttemptSaved: () => Promise<void>;
  /** Left out for a guest, who has no forum. */
  onAskInDiscussion?: (topic: DiscussionTopic, title: string, body: string) => void;
  /** Opens the page where tests are managed; set for admins only. */
  onManage?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function TestsView({
  profile,
  tests,
  attempts,
  activeTest: chosenTest,
  startError,
  openDiagnostic = null,
  onDiagnosticOpened,
  onSelectTest,
  onAttemptSaved,
  onAskInDiscussion,
  onManage,
}: TestsViewProps) {
  const { t, lang } = useLanguage();
  const guest = isGuest(profile.uid);
  // The current version from the list, so a change of language reaches a test under way.
  // A test changed by the methodist meanwhile stays as it was started.
  const current = (test: CustomTest) => {
    const listed = tests.find((item) => item.id === test.id);
    const same =
      listed?.questions.length === test.questions.length &&
      listed.questions.every((q, i) => q.id === test.questions[i].id);
    return listed && same ? { ...listed, durationMin: test.durationMin } : test;
  };
  const activeTest = chosenTest && current(chosenTest);
  const [cadenceFilter, setCadenceFilter] = useState<'all' | TestCadence>('all');
  const [topicFilter, setTopicFilter] = useState<TestTopicFilter>('all');

  const [diagnostic, setDiagnostic] = useState(openDiagnostic);
  // Taken over once, so that coming back to this page later shows the list.
  useEffect(() => onDiagnosticOpened?.(), []);

  const [practice, setPractice] = useState(false);
  const [adaptive, setAdaptive] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
  const [deadline, setDeadline] = useState<{ test: CustomTest; at: number } | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    scorePercent: number;
    correctCount: number;
    totalCount: number;
    durationSec: number;
    topicBreakdown: TopicStatsMap;
    answers: Record<number, number>;
    test: CustomTest;
  } | null>(null);
  // Counted by place, and only while a test is under way.
  const [timing, resetTiming] = useTiming(activeTest && !result ? String(currentIdx) : null);
  const [worked, setWorked] = useState<BankQuestion[]>([]);

  // Worked solutions are needed only once a test is finished; without them the short ones remain.
  useEffect(() => {
    if (result) loadStarterBank().then((bank) => setWorked(bank.questions), () => undefined);
  }, [result]);

  useEffect(() => {
    if (chosenTest) {
      setDiagnostic(null);
      setPractice(false);
      setAdaptive(false);
      resetTiming();
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      const startedAt = Date.now();
      const at = deadlineOf(chosenTest, startedAt);
      setSecondsLeft(Math.ceil((at - startedAt) / 1000));
      setStartedAtMs(startedAt);
      setDeadline({ test: chosenTest, at });
      setSubmitFailed(false);
      setResult(null);
    }
  }, [chosenTest]);

  useEffect(() => {
    if (!deadline || result) return;
    // Measured against the clock, because browsers slow timers down in background tabs.
    const timer = window.setInterval(
      () => setSecondsLeft(Math.max(0, Math.ceil((deadline.at - Date.now()) / 1000))),
      1000
    );
    return () => window.clearInterval(timer);
  }, [deadline, result]);

  // A scheduled test ends by itself, so that its closing time is the same for everyone.
  useEffect(() => {
    if (secondsLeft > 0 || result || !chosenTest || deadline?.test !== chosenTest) return;
    if (chosenTest.opensAt || chosenTest.closesAt) void handleSubmitTest();
  }, [secondsLeft, deadline, chosenTest]);

  const filteredTests = useMemo(() => {
    return tests.filter((item) => {
      if (cadenceFilter !== 'all' && item.cadence !== cadenceFilter) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      return true;
    });
  }, [tests, cadenceFilter, topicFilter]);

  const handleSubmitTest = async () => {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    setSubmitFailed(false);
    try {
      let correctCount = 0;
      const breakdown: TopicStatsMap = {};
      activeTest.questions.forEach((q: MathQuestion, idx: number) => {
        const isRight = answers[idx] === q.correctIndex;
        if (isRight) correctCount += 1;
        const prev = breakdown[q.topic] || { correct: 0, total: 0 };
        breakdown[q.topic] = {
          correct: prev.correct + (isRight ? 1 : 0),
          total: prev.total + 1,
        };
      });

      const totalCount = activeTest.questions.length;
      const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
      const scorePercent = Math.round((correctCount / Math.max(1, totalCount)) * 100);

      await submitTestAttempt({
        profile,
        test: activeTest,
        correctCount,
        totalCount,
        durationSec,
        topicBreakdown: breakdown,
      });

      setResult({
        scorePercent,
        correctCount,
        totalCount,
        durationSec,
        topicBreakdown: breakdown,
        answers: { ...answers },
        test: activeTest,
      });
      await onAttemptSaved();
    } catch {
      setSubmitFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  // --- POST-TEST REVIEW ---
  // A saved test keeps its own copy of a question, which may since have been edited.
  const workedOf = (q: MathQuestion) =>
    worked.find((item) => item.id === q.id && localize(item.prompt, lang) === q.prompt);
  if (result) {
    const resultTest = current(result.test);
    const status = getReadinessStatus(result.scorePercent, t.readiness);
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted">
              {t.tests.reviewCompleted} · {resultTest.title}
            </p>
            <h1 className="text-2xl font-extrabold text-heading mt-1">{t.tests.reviewTitle}</h1>
            {guest && <p className="text-sm text-secondary mt-1">{t.guest.notSaved}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const retryTest = resultTest;
                setResult(null);
                onSelectTest({ ...retryTest });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-secondary bg-surface border border-line hover:bg-page rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {t.tests.retryBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                onSelectTest(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap"
            >
              {t.tests.backToListBtn}
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${guest ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
          <div className="relative bg-surface border border-line rounded-xl shadow-sm p-5">
            {result.scorePercent >= 70 && <Celebration />}
            <p className="text-xs text-muted">{t.tests.totalScoreLabel}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
              {result.scorePercent}%
            </p>
            <p
              className={`text-xs font-medium mt-1.5 ${
                status.tone === 'emerald'
                  ? 'text-ok'
                  : status.tone === 'amber'
                    ? 'text-warn'
                    : 'text-bad'
              }`}
            >
              {status.label}
            </p>
          </div>

          <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
            <p className="text-xs text-muted">{t.tests.correctAnswersLabel}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
              {result.correctCount}/{result.totalCount}
            </p>
            <p className="text-xs text-muted mt-1.5">
              {t.tests.wrongPrefix} {result.totalCount - result.correctCount}
            </p>
          </div>

          <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
            <p className="text-xs text-muted">{t.tests.timeSpentLabel}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
              {formatDuration(result.durationSec)}
            </p>
            <p className="text-xs text-muted mt-1.5">
              {t.tests.timeLimitPrefix} {resultTest.durationMin} {t.dashboard.minUnit}
            </p>
          </div>

          {!guest && (
            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <p className="text-xs text-muted">{t.tests.ratingPointsLabel}</p>
              <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
                +
                {Math.round(
                  result.scorePercent *
                    POINTS_FACTOR[resultTest.cadence]
                )}
              </p>
              <p className="text-xs text-muted mt-1.5">{t.tests.ratingAddedDesc}</p>
            </div>
          )}
        </div>

        <div className="bg-surface border border-line rounded-xl shadow-sm p-6">
          <h2 className="text-sm font-extrabold text-heading mb-4">
            {t.tests.topicBreakdownTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(result.topicBreakdown).map(([topic, stat]) => {
              if (!stat) return null;
              const pct = Math.round((stat.correct / Math.max(1, stat.total)) * 100);
              return (
                <div key={topic} className="border border-line rounded-lg p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-heading">
                      {t.topicsShort[topic as MathTopic] || topic}
                    </span>
                    <span className="tabular-nums text-secondary">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-subtle rounded-full overflow-hidden">
                    <div
                      className={`mk-grow h-full rounded-full ${
                        pct >= 70 ? 'bg-ok-fill' : pct >= 50 ? 'bg-warn-fill' : 'bg-bad-fill'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <TimeAnalysis
          timing={timing}
          questions={resultTest.questions.map((q, idx) => ({
            id: String(idx),
            correct: result.answers[idx] === q.correctIndex,
            tip: workedOf(q)?.tip,
          }))}
        />

        <div className="space-y-4">
          <h2 className="text-base font-extrabold text-heading">
            {t.tests.questionsSolutionsTitle} ({resultTest.questions.length})
          </h2>

          {resultTest.questions.map((q, idx) => {
            const chosen = result.answers[idx];
            const isCorrect = chosen === q.correctIndex;
            const solution = workedOf(q);
            return (
              <div
                key={q.id + idx}
                id={reviewCardId(idx + 1)}
                className="bg-surface border border-line rounded-xl shadow-sm p-6 scroll-mt-20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-muted">
                    {t.tests.questionWord} #{idx + 1} · {t.topics[q.topic]}
                  </span>
                  <div className="flex items-center gap-3">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ok">
                        <CheckCircle2 className="w-4 h-4" />
                        {t.tests.correctTag}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-bad">
                        <XCircle className="w-4 h-4" />
                        {t.tests.wrongTag}
                      </span>
                    )}
                    {onAskInDiscussion && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskInDiscussion(
                            q.topic,
                            `${t.topicsShort[q.topic]}: ${t.tests.discussionTopicSuffix}`,
                            t.tests.discussionBodyTemplate(
                              resultTest.title,
                              q.figure ? `${q.prompt} (${localize(q.figure.alt, lang)})` : q.prompt,
                              q.options[q.correctIndex]
                            )
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        {t.tests.askInDiscussionBtn}
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm font-medium text-heading mb-4 leading-relaxed whitespace-pre-line">
                  <MathText>{q.prompt}</MathText>
                </p>
                <TestFigure figure={q.figure} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {q.options.map((opt, oIdx) => {
                    const isRightOpt = oIdx === q.correctIndex;
                    const isPicked = oIdx === chosen;
                    let cls = 'border-line bg-page text-secondary';
                    if (isRightOpt)
                      cls = 'border-ok-line bg-ok-soft text-ok font-medium';
                    else if (isPicked && !isRightOpt) cls = 'border-bad-line bg-bad-soft text-bad';

                    return (
                      <div key={oIdx} className={`px-3.5 py-2.5 text-sm border rounded-lg ${cls}`}>
                        <span className="text-xs mr-2 opacity-75">
                          {OPTION_LETTERS[oIdx]}.
                        </span>
                        <MathText>{opt}</MathText>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-page border border-line rounded-lg px-4 py-3 text-xs text-secondary leading-relaxed">
                  <span className="font-semibold text-heading">{t.tests.solutionPrefix} </span>
                  <MathText>{q.explanation}</MathText>
                </div>
                <QuickTip tip={solution?.tip} className="mt-3" />
                {solution && <SolutionSteps question={solution} />}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- ACTIVE TEST RUNNER ---
  if (activeTest) {
    const q = activeTest.questions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = secondsLeft <= 60;

    return (
      <div className="space-y-6">
        <div className="bg-surface border border-line rounded-xl shadow-sm px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onSelectTest(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-heading mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.tests.exitTest}
            </button>
            <h1 className="text-base font-extrabold text-heading truncate">{activeTest.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="text-right">
              <div className="text-[11px] text-muted">{t.tests.answeredLabel}</div>
              <div className="tabular-nums text-sm font-semibold text-heading">
                {answeredCount} / {activeTest.questions.length}
              </div>
            </div>
            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border tabular-nums text-sm font-semibold ${
                isLowTime
                  ? 'border-bad-line bg-bad-soft text-bad'
                  : 'border-line bg-page text-heading'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatDuration(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={handleSubmitTest}
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {submitting ? t.tests.savingBtn : t.tests.finishTestBtn}
            </button>
          </div>
        </div>

        {submitFailed && (
          <p role="alert" className="p-3.5 bg-bad-soft border border-bad-line rounded-lg text-sm text-bad">
            {t.manage.submitError}
          </p>
        )}

        <div className="bg-surface border border-line rounded-xl shadow-sm p-4">
          <div className="flex flex-wrap gap-2">
            {activeTest.questions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isDone = answers[idx] !== undefined;
              const isFlagged = Boolean(flagged[idx]);
              return (
                <button
                  key={item.id + idx}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-9 h-9 rounded-lg tabular-nums text-xs font-medium border transition-colors relative ${
                    isCurrent
                      ? 'bg-accent text-white border-accent'
                      : isDone
                        ? 'bg-accent-soft text-accent-ink border-accent'
                        : 'bg-surface text-secondary border-line hover:bg-page'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-warn-fill border border-surface"
                      title={t.tests.flaggedTitle}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {q && (
          <div className="bg-surface border border-line rounded-xl shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="text-xs text-muted">
                {t.tests.questionWord} {currentIdx + 1} / {activeTest.questions.length} ·{' '}
                {t.topics[q.topic]}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                }
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                  flagged[currentIdx]
                    ? 'border-warn-line bg-warn-soft text-warn'
                    : 'border-line text-secondary hover:bg-page'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentIdx] ? t.tests.flaggedBtn : t.tests.flagLaterBtn}
              </button>
            </div>

            <h2 className="text-lg font-extrabold text-heading leading-relaxed whitespace-pre-line mb-6">
              <MathText>{q.prompt}</MathText>
            </h2>
            <TestFigure figure={q.figure} />

            <div className="space-y-3">
              {q.options.map((opt, oIdx) => {
                const selected = answers[currentIdx] === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border transition-colors flex items-center gap-3.5 ${
                      selected
                        ? 'border-accent bg-accent-soft text-heading font-semibold'
                        : 'border-line hover:border-line-strong hover:bg-page text-heading'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md text-xs font-semibold flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'mk-pick bg-accent text-white border-accent'
                          : 'bg-page text-secondary border-line'
                      }`}
                    >
                      {OPTION_LETTERS[oIdx]}
                    </span>
                    <span className="text-sm leading-relaxed">
                      <MathText>{opt}</MathText>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-line flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-secondary border border-line rounded-lg hover:bg-page disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.tests.prevBtn}
              </button>

              {currentIdx < activeTest.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(activeTest.questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.tests.nextBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  {submitting ? t.tests.calculatingBtn : t.tests.seeResultBtn}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- DIAGNOSTIC TEST ---
  if (diagnostic) {
    return (
      <DiagnosticView
        profile={profile}
        restart={diagnostic.restart}
        onClose={() => setDiagnostic(null)}
        onSaved={onAttemptSaved}
        onPractice={() => {
          setDiagnostic(null);
          setPractice(true);
        }}
        onAskInDiscussion={onAskInDiscussion}
      />
    );
  }

  // --- STEP-BY-STEP TASKS ---
  if (practice) {
    return (
      <PracticeView
        profile={profile}
        attempts={attempts}
        onClose={() => setPractice(false)}
        onOpenDiagnostic={() => {
          setPractice(false);
          setDiagnostic({ restart: false });
        }}
        onAskInDiscussion={onAskInDiscussion}
      />
    );
  }

  // --- ADAPTIVE PRACTICE ---
  if (adaptive) {
    return (
      <AdaptiveView uid={profile.uid} onClose={() => setAdaptive(false)} onAskInDiscussion={onAskInDiscussion} />
    );
  }

  // --- TEST CATALOG ---
  // A contest stands above everything else until it closes, so the list need not repeat it.
  const contests = byOpening(tests).filter((item) => item.cadence === 'monthly' && phaseOf(item) !== 'closed');
  const listedTests =
    cadenceFilter === 'monthly' ? filteredTests : filteredTests.filter((item) => !contests.includes(item));
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">{t.tests.title}</h1>
          <p className="text-sm text-secondary mt-1">{t.tests.subtitle}</p>
        </div>
        {onManage && (
          <button type="button" onClick={onManage} className="btn btn-outline self-start sm:self-auto shrink-0">
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            {t.manage.manageBtn}
          </button>
        )}
      </div>

      {startError && (
        <p role="alert" className="p-3.5 bg-bad-soft border border-bad-line rounded-lg text-sm text-bad">
          {t.manage.startErrors[startError]}
        </p>
      )}

      {contests.map((item) => (
        <ContestCard key={item.id} test={item} onStart={() => onSelectTest(item)} />
      ))}

      <DiagnosticCard
        uid={profile.uid}
        attempts={attempts}
        onOpen={(restart) => setDiagnostic({ restart })}
      />
      <PracticeCard onOpen={() => setPractice(true)} />
      <AdaptiveCard onOpen={() => setAdaptive(true)} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-[3px] bg-subtle border border-line rounded-[10px] self-start">
          {(
            [
              ['all', t.cadence.all],
              ['daily', t.cadence.daily],
              ['weekly', t.cadence.weekly],
              ['monthly', t.cadence.monthly],
              ['full', t.cadence.full],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCadenceFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                cadenceFilter === key
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondary hover:text-heading'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value as TestTopicFilter)}
          aria-label={t.tests.filterTopicAria}
          className="px-3.5 py-2 text-sm bg-surface border border-line rounded-lg text-secondary focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent self-start md:self-auto"
        >
          <option value="all">{t.tests.allTopics}</option>
          {ALL_TOPICS.map((topicKey) => (
            <option key={topicKey} value={topicKey}>
              {t.topics[topicKey]}
            </option>
          ))}
        </select>
      </div>

      {listedTests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {byOpening(listedTests).map((item) => (
            <div
              key={item.id}
              className="bg-surface border border-line rounded-xl shadow-sm p-6 flex flex-col justify-between gap-5 mk-lift"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    {t.cadence[item.cadence]} · {item.isBuiltIn ? t.tests.builtInSource : t.tests.methodistSource}
                  </span>
                  <span className="tabular-nums">
                    {item.durationMin} {t.dashboard.minUnit}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-heading mt-2">{item.title}</h2>
                <p className="text-sm text-secondary mt-1.5 leading-relaxed">{item.description}</p>
                <ScheduleNote test={item} />
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between gap-3">
                <span className="text-xs tabular-nums text-muted">
                  {questionCountOf(item)} {t.dashboard.questionsUnit} ·{' '}
                  {item.topic === 'all' ? t.tests.mixedTopic : t.topicsShort[item.topic]}
                </span>
                <StartButton test={item} onStart={() => onSelectTest(item)} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl shadow-sm p-10 text-center">
          <p className="text-sm font-medium text-heading">{t.tests.emptyFilter}</p>
          <button
            type="button"
            onClick={() => {
              setCadenceFilter('all');
              setTopicFilter('all');
            }}
            className="mt-3 text-xs font-medium text-accent-ink hover:underline"
          >
            {t.tests.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}

/** Starts a test, or says why it cannot be started now. */
function StartButton({ test, onStart }: { test: CustomTest; onStart: () => void }) {
  const { t } = useLanguage();
  const phase = phaseOf(test);
  const Icon = phase === 'open' ? Play : Lock;
  const label = {
    open: t.tests.startBtn,
    upcoming: t.manage.upcomingBtn,
    closed: t.manage.closedBtn,
  }[phase];
  return (
    <button
      type="button"
      disabled={phase !== 'open'}
      onClick={onStart}
      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-accent hover:bg-accent-hover disabled:bg-subtle disabled:text-secondary rounded-lg transition-colors whitespace-nowrap shrink-0"
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

/** A published monthly contest, above the diagnostic test. */
function ContestCard({ test, onStart }: { test: CustomTest; onStart: () => void }) {
  const { t } = useLanguage();
  return (
    <section className="bg-surface border border-warn-line rounded-xl shadow-sm p-6 flex flex-col md:flex-row md:items-center gap-5">
      <IconTile icon={TrophyArt} color="#F59E0B" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-warn">{t.cadence.monthlyLong}</p>
        <h2 className="text-base font-extrabold text-heading mt-0.5">{test.title}</h2>
        <p className="text-sm text-secondary mt-1.5 leading-relaxed">{test.description}</p>
        <p className="text-xs text-muted tabular-nums mt-1">
          {questionCountOf(test)} {t.dashboard.questionsUnit} · {test.durationMin} {t.dashboard.minUnit}
        </p>
        <ScheduleNote test={test} />
      </div>
      <div className="self-start md:self-auto shrink-0">
        <StartButton test={test} onStart={onStart} />
      </div>
    </section>
  );
}
