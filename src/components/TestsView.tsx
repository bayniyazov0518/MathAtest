import { useEffect, useMemo, useState } from 'react';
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
import { MathText } from './MathText';
import { formatDuration, getReadinessStatus } from '../utils/dateUtils';
import { submitTestAttempt } from '../services/firestoreService';

interface TestsViewProps {
  profile: TeacherProfile;
  tests: CustomTest[];
  activeTest: CustomTest | null;
  onSelectTest: (test: CustomTest | null) => void;
  onAttemptSaved: (attempt: TestAttempt) => Promise<void>;
  onAskInDiscussion: (topic: DiscussionTopic, title: string, body: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function TestsView({
  profile,
  tests,
  activeTest,
  onSelectTest,
  onAttemptSaved,
  onAskInDiscussion,
}: TestsViewProps) {
  const { t } = useLanguage();
  const [cadenceFilter, setCadenceFilter] = useState<'all' | TestCadence>('all');
  const [topicFilter, setTopicFilter] = useState<TestTopicFilter>('all');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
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

  useEffect(() => {
    if (activeTest) {
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setSecondsLeft(activeTest.durationMin * 60);
      setStartedAtMs(Date.now());
      setResult(null);
    }
  }, [activeTest]);

  useEffect(() => {
    if (!activeTest || result) return;
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTest, result, secondsLeft]);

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

      const savedAttempt = await submitTestAttempt({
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
      await onAttemptSaved(savedAttempt);
    } finally {
      setSubmitting(false);
    }
  };

  // --- POST-TEST REVIEW ---
  if (result) {
    const status = getReadinessStatus(result.scorePercent, t.readiness);
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              {t.tests.reviewCompleted} · {result.test.title}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">{t.tests.reviewTitle}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                const retryTest = result.test;
                setResult(null);
                onSelectTest({ ...retryTest });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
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
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded-lg transition-colors whitespace-nowrap"
            >
              {t.tests.backToListBtn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">{t.tests.totalScoreLabel}</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {result.scorePercent}%
            </p>
            <p
              className={`text-xs font-medium mt-1.5 ${
                status.tone === 'emerald'
                  ? 'text-emerald-700'
                  : status.tone === 'amber'
                    ? 'text-amber-700'
                    : 'text-red-700'
              }`}
            >
              {status.label}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">{t.tests.correctAnswersLabel}</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {result.correctCount}/{result.totalCount}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {t.tests.wrongPrefix} {result.totalCount - result.correctCount}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">{t.tests.timeSpentLabel}</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {formatDuration(result.durationSec)}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {t.tests.timeLimitPrefix} {result.test.durationMin} {t.dashboard.minUnit}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">{t.tests.ratingPointsLabel}</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-[#0B3D91] mt-1">
              +
              {Math.round(
                result.scorePercent *
                  (result.test.cadence === 'full' ? 2 : result.test.cadence === 'weekly' ? 1.5 : 1)
              )}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">{t.tests.ratingAddedDesc}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">
            {t.tests.topicBreakdownTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(result.topicBreakdown).map(([topic, stat]) => {
              if (!stat) return null;
              const pct = Math.round((stat.correct / Math.max(1, stat.total)) * 100);
              return (
                <div key={topic} className="border border-slate-200 rounded-lg p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-800">
                      {t.topicsShort[topic as MathTopic] || topic}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 70 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-red-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t.tests.questionsSolutionsTitle} ({result.test.questions.length})
          </h2>

          {result.test.questions.map((q, idx) => {
            const chosen = result.answers[idx];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id + idx} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-slate-500 font-mono">
                    {t.tests.questionWord} #{idx + 1} · {t.topics[q.topic]}
                  </span>
                  <div className="flex items-center gap-3">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        {t.tests.correctTag}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <XCircle className="w-4 h-4" />
                        {t.tests.wrongTag}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onAskInDiscussion(
                          q.topic,
                          `${t.topicsShort[q.topic]}: ${t.tests.discussionTopicSuffix}`,
                          t.tests.discussionBodyTemplate(
                            result.test.title,
                            q.prompt,
                            q.options[q.correctIndex]
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B3D91] hover:underline whitespace-nowrap"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      {t.tests.askInDiscussionBtn}
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-900 mb-4 leading-relaxed">
                  <MathText>{q.prompt}</MathText>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {q.options.map((opt, oIdx) => {
                    const isRightOpt = oIdx === q.correctIndex;
                    const isPicked = oIdx === chosen;
                    let cls = 'border-slate-200 bg-slate-50/50 text-slate-700';
                    if (isRightOpt)
                      cls = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                    else if (isPicked && !isRightOpt) cls = 'border-red-300 bg-red-50 text-red-900';

                    return (
                      <div key={oIdx} className={`px-3.5 py-2.5 text-sm border rounded-lg ${cls}`}>
                        <span className="font-mono text-xs mr-2 opacity-75">
                          {OPTION_LETTERS[oIdx]}.
                        </span>
                        <MathText>{opt}</MathText>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">{t.tests.solutionPrefix} </span>
                  <MathText>{q.explanation}</MathText>
                </div>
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
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onSelectTest(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.tests.exitTest}
            </button>
            <h1 className="text-base font-semibold text-slate-900 truncate">{activeTest.title}</h1>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">{t.tests.answeredLabel}</div>
              <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                {answeredCount} / {activeTest.questions.length}
              </div>
            </div>
            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border font-mono tabular-nums text-sm font-semibold ${
                isLowTime
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatDuration(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={handleSubmitTest}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {submitting ? t.tests.savingBtn : t.tests.finishTestBtn}
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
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
                  className={`w-9 h-9 rounded-lg font-mono tabular-nums text-xs font-medium border transition-colors relative ${
                    isCurrent
                      ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                      : isDone
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white"
                      title={t.tests.flaggedTitle}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {q && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="text-xs text-slate-500">
                {t.tests.questionWord} {currentIdx + 1} / {activeTest.questions.length} ·{' '}
                {t.topics[q.topic]}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                }
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                  flagged[currentIdx]
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentIdx] ? t.tests.flaggedBtn : t.tests.flagLaterBtn}
              </button>
            </div>

            <h2 className="text-lg font-semibold text-slate-900 leading-relaxed mb-6">
              <MathText>{q.prompt}</MathText>
            </h2>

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
                        ? 'border-[#0B3D91] bg-[#0B3D91]/5 text-slate-900 font-medium'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#0B3D91] text-white border-[#0B3D91]'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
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

            <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.tests.nextBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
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

  // --- TEST CATALOG ---
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.tests.title}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.tests.subtitle}</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              ['all', t.cadence.all],
              ['daily', t.cadence.daily],
              ['weekly', t.cadence.weekly],
              ['full', t.cadence.full],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCadenceFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                cadenceFilter === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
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
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91] self-start md:self-auto"
        >
          <option value="all">{t.tests.allTopics}</option>
          {ALL_TOPICS.map((topicKey) => (
            <option key={topicKey} value={topicKey}>
              {t.topics[topicKey]}
            </option>
          ))}
        </select>
      </div>

      {filteredTests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTests.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {item.cadence === 'daily'
                      ? t.cadence.daily
                      : item.cadence === 'weekly'
                        ? t.cadence.weekly
                        : t.cadence.full}{' '}
                    · {item.isBuiltIn ? t.tests.builtInSource : t.tests.methodistSource}
                  </span>
                  <span className="font-mono tabular-nums">
                    {item.durationMin} {t.dashboard.minUnit}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 mt-2">{item.title}</h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {item.questions.length} {t.dashboard.questionsUnit} ·{' '}
                  {item.topic === 'all' ? t.tests.mixedTopic : t.topicsShort[item.topic]}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTest(item)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  {t.tests.startBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-800">{t.tests.emptyFilter}</p>
          <button
            type="button"
            onClick={() => {
              setCadenceFilter('all');
              setTopicFilter('all');
            }}
            className="mt-3 text-xs font-medium text-[#0B3D91] hover:underline"
          >
            {t.tests.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
