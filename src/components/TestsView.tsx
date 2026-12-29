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
  TeacherProfile,
  TestAttempt,
  TestCadence,
  TestTopicFilter,
  TopicStatsMap,
} from '../types';
import { ALL_TOPICS, TOPIC_LABELS, TOPIC_SHORT_LABELS } from '../data/mathQuestionBank';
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
  const [cadenceFilter, setCadenceFilter] = useState<'all' | TestCadence>('all');
  const [topicFilter, setTopicFilter] = useState<TestTopicFilter>('all');

  // Test Runner State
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

  // Initialize runner when activeTest changes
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

  // Countdown timer
  useEffect(() => {
    if (!activeTest || result) return;
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTest, result, secondsLeft]);

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      if (cadenceFilter !== 'all' && t.cadence !== cadenceFilter) return false;
      if (topicFilter !== 'all' && t.topic !== topicFilter) return false;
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

  // --- POST-TEST REVIEW SCREEN ---
  if (result) {
    const status = getReadinessStatus(result.scorePercent);
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Test juwmaqlandı · {result.test.title}</p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Nátiyje hám qáteler analizi
            </h1>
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
              Qayta tapsırıw
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                onSelectTest(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap"
            >
              Testler dizimine qaytıw
            </button>
          </div>
        </div>

        {/* Score Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Ulıwma ball</p>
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
            <p className="text-xs text-slate-500">Durıs juwaplar</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {result.correctCount}/{result.totalCount}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Qáte: {result.totalCount - result.correctCount} soraw
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Sarplanǵan waqıt</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {formatDuration(result.durationSec)}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Limit: {result.test.durationMin} minut
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Reyting ballı</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-[#0F4C81] mt-1">
              +{Math.round(
                result.scorePercent *
                  (result.test.cadence === 'full' ? 2 : result.test.cadence === 'weekly' ? 1.5 : 1)
              )}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">Háptelik reytingke qosıldı</p>
          </div>
        </div>

        {/* Topic Breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Bólimler boyınsha kórsetkish</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(result.topicBreakdown).map(([topic, stat]) => {
              if (!stat) return null;
              const pct = Math.round((stat.correct / Math.max(1, stat.total)) * 100);
              return (
                <div key={topic} className="border border-slate-200 rounded-lg p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-800">
                      {TOPIC_SHORT_LABELS[topic as keyof typeof TOPIC_SHORT_LABELS] || topic}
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

        {/* Detailed Question-by-Question Review */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Sorawlar hám tolıq sheshimler ({result.test.questions.length})
          </h2>

          {result.test.questions.map((q, idx) => {
            const chosen = result.answers[idx];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id + idx} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-slate-500 font-mono">
                    Soraw #{idx + 1} · {TOPIC_LABELS[q.topic]}
                  </span>
                  <div className="flex items-center gap-3">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Durıs juwap
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <XCircle className="w-4 h-4" />
                        Qáte juwap
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onAskInDiscussion(
                          q.topic,
                          `${TOPIC_SHORT_LABELS[q.topic]}: Soraw boyınsha talqılaw`,
                          `Test: ${result.test.title}\n\nSoraw: ${q.prompt}\n\nDurıs juwap: ${q.options[q.correctIndex]}\n\nUsı máseleniń basqa ańsatıraq sheshiw jolı bar ma?`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      Pikir almasıwda soraw
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-900 mb-4 leading-relaxed">{q.prompt}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {q.options.map((opt, oIdx) => {
                    const isRightOpt = oIdx === q.correctIndex;
                    const isPicked = oIdx === chosen;
                    let cls = 'border-slate-200 bg-slate-50/50 text-slate-700';
                    if (isRightOpt) cls = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                    else if (isPicked && !isRightOpt)
                      cls = 'border-red-300 bg-red-50 text-red-900';

                    return (
                      <div key={oIdx} className={`px-3.5 py-2.5 text-sm border rounded-lg ${cls}`}>
                        <span className="font-mono text-xs mr-2 opacity-75">
                          {OPTION_LETTERS[oIdx]}.
                        </span>
                        {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Sheshimi: </span>
                  {q.explanation}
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
        {/* Runner Header */}
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onSelectTest(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Testten shıǵıw
            </button>
            <h1 className="text-base font-semibold text-slate-900 truncate">{activeTest.title}</h1>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Juwap berildi</div>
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
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {submitting ? 'Saqlanbaqta...' : 'Testti juwmaqlaw'}
            </button>
          </div>
        </div>

        {/* Question Navigator Strip */}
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
                      ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                      : isDone
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white"
                      title="Belgilep qoyılǵan"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Question Card */}
        {q && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="text-xs text-slate-500">
                Soraw {currentIdx + 1} / {activeTest.questions.length} · {TOPIC_LABELS[q.topic]}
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
                {flagged[currentIdx] ? 'Belgilengen' : 'Keyinirek tekseriw'}
              </button>
            </div>

            <h2 className="text-lg font-semibold text-slate-900 leading-relaxed mb-6">
              {q.prompt}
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
                        ? 'border-[#0F4C81] bg-[#0F4C81]/5 text-slate-900 font-medium'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {OPTION_LETTERS[oIdx]}
                    </span>
                    <span className="text-sm leading-relaxed">{opt}</span>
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
                Aldınǵı
              </button>

              {currentIdx < activeTest.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(activeTest.questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Keyingi soraw
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  {submitting ? 'Esaplanbaqta...' : 'Nátiyjeni kóriw'}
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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Atestaciya testleri</h1>
        <p className="text-sm text-slate-600 mt-1">
          Kúnlik qısqa shınıǵıwlar, háptelik baqlaw testleri hám 6 tiykarǵı bólim boyınsha sınaqlar.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              ['all', 'Barlıǵı'],
              ['daily', 'Kúnlik'],
              ['weekly', 'Háptelik'],
              ['full', 'Tolıq sınaq'],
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
          aria-label="Bólim boyınsha filtrlew"
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] self-start md:self-auto"
        >
          <option value="all">Barlıq bólimler</option>
          {ALL_TOPICS.map((t) => (
            <option key={t} value={t}>
              {TOPIC_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {/* Test Cards Grid */}
      {filteredTests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTests.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {t.cadence === 'daily'
                      ? 'Kúnlik'
                      : t.cadence === 'weekly'
                        ? 'Háptelik'
                        : 'Tolıq sınaq'}{' '}
                    · {t.isBuiltIn ? 'Tiykarǵı baza' : 'Metodist testi'}
                  </span>
                  <span className="font-mono tabular-nums">{t.durationMin} min</span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 mt-2">{t.title}</h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {t.questions.length} soraw ·{' '}
                  {t.topic === 'all' ? 'Aralas' : TOPIC_SHORT_LABELS[t.topic]}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTest(t)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  Baslaw
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-800">Tańlanǵan filtr boyınsha test tabılmadı</p>
          <button
            type="button"
            onClick={() => {
              setCadenceFilter('all');
              setTopicFilter('all');
            }}
            className="mt-3 text-xs font-medium text-[#0F4C81] hover:underline"
          >
            Filtrlerdi tazalaw
          </button>
        </div>
      )}
    </div>
  );
}
