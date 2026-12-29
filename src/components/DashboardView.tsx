import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  Play,
  TrendingUp,
} from 'lucide-react';
import type { AppSection, CustomTest, MathTopic, TeacherProfile, TestAttempt } from '../types';
import { ALL_TOPICS } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import {
  formatShortDay,
  getDayKey,
  getLastNDays,
  getReadinessStatus,
} from '../utils/dateUtils';

interface DashboardViewProps {
  profile: TeacherProfile;
  profiles: TeacherProfile[];
  attempts: TestAttempt[];
  tests: CustomTest[];
  isMethodist: boolean;
  canSeedDemo: boolean;
  seedingDemo: boolean;
  onSeedDemo: () => Promise<void>;
  onStartTest: (test: CustomTest) => void;
  onNavigate: (section: AppSection) => void;
  onEditProfile: () => void;
}

export function DashboardView({
  profile,
  profiles,
  attempts,
  tests,
  isMethodist,
  canSeedDemo,
  seedingDemo,
  onSeedDemo,
  onStartTest,
  onNavigate,
  onEditProfile,
}: DashboardViewProps) {
  const { t } = useLanguage();

  const teacherProfiles = useMemo(
    () => profiles.filter((p) => p.role === 'teacher'),
    [profiles]
  );

  const todayKey = getDayKey();

  const cohortStats = useMemo(() => {
    const activeCount = teacherProfiles.length;
    const testedTeachers = teacherProfiles.filter((item) => item.testsCompleted > 0);
    const avgCohort =
      testedTeachers.length > 0
        ? Math.round(
            testedTeachers.reduce((acc, item) => acc + item.avgScore, 0) / testedTeachers.length
          )
        : 0;
    const readyCount = teacherProfiles.filter((item) => item.avgScore >= 70).length;
    const lowScoreTeachers = [...teacherProfiles]
      .filter((item) => item.avgScore < 65)
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 6);
    const todayTests = attempts.filter((a) => a.dayKey === todayKey).length;

    const totals: Record<string, { c: number; t: number }> = {};
    for (const topic of ALL_TOPICS) {
      totals[topic] = { c: 0, t: 0 };
    }
    for (const p of teacherProfiles) {
      for (const topic of ALL_TOPICS) {
        const s = p.topicStats?.[topic];
        if (s) {
          totals[topic].c += s.correct;
          totals[topic].t += s.total;
        }
      }
    }
    let weakestCohortTopic: MathTopic = 'stereometry';
    let lowestPct = 101;
    for (const topic of ALL_TOPICS) {
      if (totals[topic].t > 0) {
        const pct = (totals[topic].c / totals[topic].t) * 100;
        if (pct < lowestPct) {
          lowestPct = pct;
          weakestCohortTopic = topic;
        }
      }
    }

    return {
      activeCount,
      avgCohort,
      readyCount,
      lowScoreTeachers,
      todayTests,
      weakestCohortTopic,
      weakestCohortPct: lowestPct <= 100 ? Math.round(lowestPct) : null,
    };
  }, [teacherProfiles, attempts, todayKey]);

  const personalRank = useMemo(() => {
    const sorted = [...profiles].sort(
      (a, b) => b.weeklyPoints - a.weeklyPoints || b.avgScore - a.avgScore
    );
    const idx = sorted.findIndex((p) => p.uid === profile.uid);
    return idx >= 0 ? idx + 1 : 1;
  }, [profiles, profile.uid]);

  const sevenDayData = useMemo(() => {
    const days = getLastNDays(7);
    const relevantAttempts = isMethodist
      ? attempts
      : attempts.filter((a) => a.uid === profile.uid);
    return days.map((day) => {
      const dayAttempts = relevantAttempts.filter((a) => a.dayKey === day);
      const avg =
        dayAttempts.length > 0
          ? Math.round(
              dayAttempts.reduce((acc, item) => acc + item.scorePercent, 0) /
                dayAttempts.length
            )
          : null;
      return {
        day: formatShortDay(day),
        score: avg,
        count: dayAttempts.length,
      };
    });
  }, [attempts, isMethodist, profile.uid]);

  const recommendedTests = useMemo(() => {
    const daily = tests.find((item) => item.cadence === 'daily');
    const weekly = tests.find((item) => item.cadence === 'weekly');
    const topicTest = tests.find((item) => item.topic === profile.weakestTopic);
    const list: CustomTest[] = [];
    if (daily) list.push(daily);
    if (weekly && !list.some((x) => x.id === weekly.id)) list.push(weekly);
    if (topicTest && !list.some((x) => x.id === topicTest.id)) list.push(topicTest);
    return list.slice(0, 3);
  }, [tests, profile.weakestTopic]);

  const personalStatus = getReadinessStatus(profile.avgScore, t.readiness);

  return (
    <div className="space-y-8">
      {/* Greeting + Profile completion notice */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {isMethodist ? t.dashboard.methodistSub : t.dashboard.teacherSub}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            {t.dashboard.hello}, {profile.displayName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isMethodist ? t.dashboard.methodistDesc : t.dashboard.teacherDesc}
          </p>
        </div>

        {!profile.school && (
          <button
            type="button"
            onClick={onEditProfile}
            className="text-sm font-medium text-[#0B3D91] hover:underline self-start md:self-auto whitespace-nowrap shrink-0"
          >
            {t.dashboard.addSchoolLink}
          </button>
        )}
      </div>

      {/* Optional one-time starter data seeder for Methodist */}
      {isMethodist && canSeedDemo && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{t.dashboard.seedTitle}</h2>
            <p className="text-sm text-slate-600 mt-0.5">{t.dashboard.seedDesc}</p>
          </div>
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seedingDemo}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Database className="w-4 h-4" />
            {seedingDemo ? t.dashboard.seedingBtn : t.dashboard.seedBtn}
          </button>
        </div>
      )}

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isMethodist ? (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiTeachers}</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.activeCount}
                </span>
                <span className="text-xs text-slate-400">{t.dashboard.unlimitedTag}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {t.dashboard.readyLabel}{' '}
                <span className="font-mono tabular-nums text-emerald-700 font-medium">
                  {cohortStats.readyCount}
                </span>{' '}
                (
                {cohortStats.activeCount > 0
                  ? Math.round((cohortStats.readyCount / cohortStats.activeCount) * 100)
                  : 0}
                %)
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiAvgCohort}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.avgCohort}%
                </span>
                <span className="text-xs text-slate-500">{t.dashboard.threshold70}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {cohortStats.avgCohort >= 70
                  ? t.dashboard.targetReached
                  : `${t.dashboard.targetRemaining} ${Math.max(0, 70 - cohortStats.avgCohort)}%`}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiTodayTests}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.todayTests}
                </span>
                <span className="text-xs text-slate-500">{t.dashboard.todayTag}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {t.dashboard.totalDbResults}{' '}
                <span className="font-mono tabular-nums">{attempts.length}</span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiWeakestCohort}</p>
              <div className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {t.topicsShort[cohortStats.weakestCohortTopic]}
              </div>
              <p className="text-xs text-red-700 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {cohortStats.weakestCohortPct !== null
                  ? `${t.dashboard.avgAccuracy} ${cohortStats.weakestCohortPct}%`
                  : t.dashboard.extraLessonRec}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiMyAvg}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {profile.avgScore}%
                </span>
                <span className="text-xs text-slate-500">
                  {t.dashboard.bestScore} {profile.bestScore}%
                </span>
              </div>
              <p
                className={`text-xs mt-2 font-medium ${
                  personalStatus.tone === 'emerald'
                    ? 'text-emerald-700'
                    : personalStatus.tone === 'amber'
                      ? 'text-amber-700'
                      : 'text-red-700'
                }`}
              >
                {personalStatus.label}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiMyRank}</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  #{personalRank}
                </span>
                <span className="font-mono tabular-nums text-sm text-slate-400">
                  / {Math.max(profiles.length, 1)}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {t.dashboard.weeklyPoints}{' '}
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {profile.weeklyPoints}
                </span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiTestsDone}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {profile.testsCompleted}
                </span>
                <span className="text-xs text-slate-500">{t.dashboard.testsUnit}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {t.dashboard.streakDays}{' '}
                <span className="font-mono tabular-nums">{profile.streakDays}</span>{' '}
                {t.dashboard.daysUnit}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiWeakTopic}</p>
              <div className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {t.topicsShort[profile.weakestTopic as MathTopic] || t.topicsShort.algebra}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tests')}
                className="text-xs text-[#0B3D91] font-medium hover:underline mt-2 inline-flex items-center gap-1"
              >
                {t.dashboard.practiceTopicLink}
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Main 2-Column Workspace Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{t.dashboard.trendTitle}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isMethodist ? t.dashboard.trendSubMethodist : t.dashboard.trendSubTeacher}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#0B3D91] hover:underline whitespace-nowrap shrink-0"
            >
              {t.dashboard.fullAnalyticsLink}
            </button>
          </div>

          <div className="h-64 w-full flex-1">
            {sevenDayData.some((d) => d.score !== null) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sevenDayData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0B3D91" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#0B3D91" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value ?? 0}%`, t.dashboard.tooltipAvgScore]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={70}
                    stroke="#059669"
                    strokeDasharray="4 4"
                    label={{
                      value: t.dashboard.thresholdLine,
                      position: 'insideTopRight',
                      fill: '#059669',
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    connectNulls
                    stroke="#0B3D91"
                    strokeWidth={2.5}
                    fill="url(#scoreFill)"
                    dot={{ r: 4, fill: '#0B3D91', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 border border-dashed border-slate-200 rounded-lg">
                <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-700">{t.dashboard.noDailyTitle}</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">{t.dashboard.noDailyDesc}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.dashboard.startFirstTestBtn}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          {isMethodist ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {t.dashboard.attentionTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.attentionDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('leaderboard')}
                  className="text-xs font-medium text-[#0B3D91] hover:underline whitespace-nowrap shrink-0"
                >
                  {t.dashboard.leaderboardLink}
                </button>
              </div>

              {cohortStats.lowScoreTeachers.length > 0 ? (
                <div className="divide-y divide-slate-100 flex-1">
                  {cohortStats.lowScoreTeachers.map((item) => {
                    const status = getReadinessStatus(item.avgScore, t.readiness);
                    return (
                      <div key={item.uid} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {item.displayName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.school || t.dashboard.noSchool} · {t.dashboard.weakShort}{' '}
                            {t.topicsShort[item.weakestTopic as MathTopic] || item.weakestTopic}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                            {item.avgScore}%
                          </div>
                          <div
                            className={`text-[11px] font-medium ${
                              status.tone === 'crimson' ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {status.shortLabel}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-2" />
                  <p className="text-sm font-medium text-slate-800">
                    {teacherProfiles.length === 0
                      ? t.dashboard.noTeachersYet
                      : t.dashboard.allAbove65}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{t.dashboard.teachersJoinHint}</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  {t.dashboard.topicMasteryTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.topicMasteryDesc}</p>
              </div>
              <div className="space-y-3.5 flex-1">
                {ALL_TOPICS.map((topic) => {
                  const stat = profile.topicStats?.[topic];
                  const pct =
                    stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                  const barColor =
                    pct >= 70 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-red-600';
                  return (
                    <div key={topic}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">{t.topics[topic]}</span>
                        <span className="font-mono tabular-nums text-slate-600">
                          {stat && stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : '—'}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            stat && stat.total > 0 ? barColor : 'bg-slate-200'
                          }`}
                          style={{ width: `${stat && stat.total > 0 ? pct : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick Start Tests */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">{t.dashboard.recommendedTitle}</h2>
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="text-xs font-medium text-[#0B3D91] hover:underline whitespace-nowrap"
          >
            {t.dashboard.allTestsLink} ({tests.length}) →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedTests.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-slate-500">
                  {item.cadence === 'daily'
                    ? t.cadence.dailyLong
                    : item.cadence === 'weekly'
                      ? t.cadence.weeklyLong
                      : t.cadence.fullLong}{' '}
                  · {item.questions.length} {t.dashboard.questionsUnit} · {item.durationMin}{' '}
                  {t.dashboard.minUnit}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mt-1.5">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onStartTest(item)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded-lg transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {t.dashboard.startTestBtn}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
