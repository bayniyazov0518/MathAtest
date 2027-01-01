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
import { BulbArt, PeopleArt, TargetArt, TestsArt, TrophyArt, type IconType } from './ArtIcons';
import { ContestBanner } from './ContestBanner';
import { CrownBadge } from './CrownBadge';
import { DiagnosticCard } from './DiagnosticView';
import { IconTile } from './IconTile';
import { Star } from './Stars';
import { TelegramGroupCard } from './TelegramGroup';
import { TrailerButton } from './Trailer';
import { questionCountOf } from '../utils/schedule';
import type { Standing, TopPlace } from '../utils/ranking';
import { useLanguage } from '../i18n/LanguageContext';
import {
  formatShortDay,
  getDayKey,
  getLastNDays,
  getReadinessStatus,
} from '../utils/dateUtils';

interface DashboardViewProps {
  profile: TeacherProfile;
  /** Everybody, for admins; teachers' own cards need only their standing. */
  profiles: TeacherProfile[];
  /** Null until it is counted. */
  standing: Standing | null;
  /** Set for a teacher in one of the first three places. */
  crown: TopPlace | null;
  /** Passed practice tasks. */
  stars: number;
  attempts: TestAttempt[];
  tests: CustomTest[];
  isMethodist: boolean;
  canSeedDemo: boolean;
  seedingDemo: boolean;
  onSeedDemo: () => Promise<void>;
  /** The start of the next scheduled contest, if there is one. */
  contestStartsAt?: string;
  onStartTest: (test: CustomTest) => void;
  onOpenDiagnostic: (restart: boolean) => void;
  onNavigate: (section: AppSection) => void;
  onEditProfile: () => void;
}

function KpiLabel({ icon, color, text }: { icon: IconType; color: string; text: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <IconTile icon={icon} color={color} small />
      <p className="text-[0.82rem] font-medium text-secondary">{text}</p>
    </div>
  );
}

export function DashboardView({
  profile,
  profiles,
  standing,
  crown,
  stars,
  attempts,
  tests,
  isMethodist,
  canSeedDemo,
  seedingDemo,
  onSeedDemo,
  contestStartsAt,
  onStartTest,
  onOpenDiagnostic,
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
          <p className="text-xs font-medium text-muted">
            {isMethodist ? t.dashboard.methodistSub : t.dashboard.teacherSub}
          </p>
          <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight mt-1">
            {t.dashboard.hello}, {profile.displayName}
          </h1>
          <p className="text-sm text-secondary mt-1">
            {isMethodist ? t.dashboard.methodistDesc : t.dashboard.teacherDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 shrink-0">
          <TrailerButton />
          {!isMethodist && (
            <button type="button" onClick={() => onNavigate('tests')} className="mk-star-chip">
              <Star className="w-6 h-6" earned={stars > 0} />
              {stars > 0 ? t.practice.starsCount(stars) : t.practice.firstStar}
            </button>
          )}
          {!profile.school && (
            <button
              type="button"
              onClick={onEditProfile}
              className="text-sm font-medium text-accent-ink hover:underline self-start md:self-auto whitespace-nowrap shrink-0"
            >
              {t.dashboard.addSchoolLink}
            </button>
          )}
        </div>
      </div>

      <ContestBanner startsAt={contestStartsAt} onPrepare={isMethodist ? undefined : () => onNavigate('tests')} />
      <DiagnosticCard uid={profile.uid} attempts={attempts} onOpen={onOpenDiagnostic} />
      <TelegramGroupCard />

      {/* Optional one-time starter data seeder for Methodist */}
      {isMethodist && canSeedDemo && (
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-heading">{t.dashboard.seedTitle}</h2>
            <p className="text-sm text-secondary mt-0.5">{t.dashboard.seedDesc}</p>
          </div>
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seedingDemo}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={PeopleArt} color="#2563EB" text={t.dashboard.kpiTeachers} />
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {cohortStats.activeCount}
                </span>
                <span className="text-xs text-muted">{t.dashboard.unlimitedTag}</span>
              </div>
              <p className="text-xs text-muted mt-2">
                {t.dashboard.readyLabel}{' '}
                <span className="tabular-nums text-ok font-medium">
                  {cohortStats.readyCount}
                </span>{' '}
                (
                {cohortStats.activeCount > 0
                  ? Math.round((cohortStats.readyCount / cohortStats.activeCount) * 100)
                  : 0}
                %)
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={TargetArt} color="#0D9488" text={t.dashboard.kpiAvgCohort} />
              <div className="mt-2 flex items-baseline gap-2">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {cohortStats.avgCohort}%
                </span>
                <span className="text-xs text-muted">{t.dashboard.threshold70}</span>
              </div>
              <p className="text-xs text-muted mt-2">
                {cohortStats.avgCohort >= 70
                  ? t.dashboard.targetReached
                  : `${t.dashboard.targetRemaining} ${Math.max(0, 70 - cohortStats.avgCohort)}%`}
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={TestsArt} color="#EA580C" text={t.dashboard.kpiTodayTests} />
              <div className="mt-2 flex items-baseline gap-2">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {cohortStats.todayTests}
                </span>
                <span className="text-xs text-muted">{t.dashboard.todayTag}</span>
              </div>
              <p className="text-xs text-muted mt-2">
                {t.dashboard.totalDbResults}{' '}
                <span className="tabular-nums">{attempts.length}</span>
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={BulbArt} color="#8B5CF6" text={t.dashboard.kpiWeakestCohort} />
              <div className="mt-2 text-lg font-semibold text-heading truncate">
                {t.topicsShort[cohortStats.weakestCohortTopic]}
              </div>
              <p className="text-xs text-bad mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {cohortStats.weakestCohortPct !== null
                  ? `${t.dashboard.avgAccuracy} ${cohortStats.weakestCohortPct}%`
                  : t.dashboard.extraLessonRec}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={TargetArt} color="#2563EB" text={t.dashboard.kpiMyAvg} />
              <div className="mt-2 flex items-baseline gap-2">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {profile.avgScore}%
                </span>
                <span className="text-xs text-muted">
                  {t.dashboard.bestScore} {profile.bestScore}%
                </span>
              </div>
              <p
                className={`text-xs mt-2 font-medium ${
                  personalStatus.tone === 'emerald'
                    ? 'text-ok'
                    : personalStatus.tone === 'amber'
                      ? 'text-warn'
                      : 'text-bad'
                }`}
              >
                {personalStatus.label}
              </p>
            </div>

            <div className="relative bg-surface border border-line rounded-xl shadow-sm p-5">
              {crown && (
                <span className="absolute right-4 bottom-4">
                  <CrownBadge place={crown} size={58} label={t.leaderboard.place(crown)} />
                </span>
              )}
              <KpiLabel icon={TrophyArt} color="#F59E0B" text={t.dashboard.kpiMyRank} />
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {standing ? `#${standing.rank}` : '…'}
                </span>
                {standing && (
                  <span className="tabular-nums text-sm text-muted">/ {standing.total}</span>
                )}
              </div>
              <p className="text-xs text-muted mt-2">
                {t.dashboard.weeklyPoints}{' '}
                <span className="tabular-nums font-medium text-heading">
                  {profile.weeklyPoints}
                </span>
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={TestsArt} color="#0D9488" text={t.dashboard.kpiTestsDone} />
              <div className="mt-2 flex items-baseline gap-2">
                <span className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink">
                  {profile.testsCompleted}
                </span>
                <span className="text-xs text-muted">{t.dashboard.testsUnit}</span>
              </div>
              <p className="text-xs text-muted mt-2">
                {t.dashboard.streakDays}{' '}
                <span className="tabular-nums">{profile.streakDays}</span>{' '}
                {t.dashboard.daysUnit}
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
              <KpiLabel icon={BulbArt} color="#8B5CF6" text={t.dashboard.kpiWeakTopic} />
              <div className="mt-2 text-lg font-semibold text-heading truncate">
                {t.topicsShort[profile.weakestTopic as MathTopic] || t.topicsShort.algebra}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tests')}
                className="text-xs text-accent-ink font-medium hover:underline mt-2 inline-flex items-center gap-1"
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
        <div className="lg:col-span-7 bg-surface border border-line rounded-xl shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-extrabold text-heading">{t.dashboard.trendTitle}</h2>
              <p className="text-xs text-muted mt-0.5">
                {isMethodist ? t.dashboard.trendSubMethodist : t.dashboard.trendSubTeacher}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap shrink-0"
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
                      <stop offset="5%" stopColor="var(--accent-fill)" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="var(--accent-fill)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value ?? 0}%`, t.dashboard.tooltipAvgScore]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-main)',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={70}
                    stroke="var(--teal-ink)"
                    strokeDasharray="4 4"
                    label={{
                      value: t.dashboard.thresholdLine,
                      position: 'insideTopRight',
                      fill: 'var(--teal-ink)',
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    connectNulls
                    stroke="var(--accent-fill)"
                    strokeWidth={2.5}
                    fill="url(#scoreFill)"
                    dot={{ r: 4, fill: 'var(--accent-fill)', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 border border-dashed border-line rounded-lg">
                <TrendingUp className="w-6 h-6 text-muted mb-2" />
                <p className="text-sm font-medium text-secondary">{t.dashboard.noDailyTitle}</p>
                <p className="text-xs text-muted mt-1 max-w-xs">{t.dashboard.noDailyDesc}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.dashboard.startFirstTestBtn}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface border border-line rounded-xl shadow-sm p-6 flex flex-col">
          {isMethodist ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-heading">
                    {t.dashboard.attentionTitle}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">{t.dashboard.attentionDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('leaderboard')}
                  className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap shrink-0"
                >
                  {t.dashboard.leaderboardLink}
                </button>
              </div>

              {cohortStats.lowScoreTeachers.length > 0 ? (
                <div className="divide-y divide-line flex-1">
                  {cohortStats.lowScoreTeachers.map((item) => {
                    const status = getReadinessStatus(item.avgScore, t.readiness);
                    return (
                      <div key={item.uid} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-heading truncate">
                            {item.displayName}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {item.school || t.dashboard.noSchool} · {t.dashboard.weakShort}{' '}
                            {t.topicsShort[item.weakestTopic as MathTopic] || item.weakestTopic}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="tabular-nums text-sm font-semibold text-heading">
                            {item.avgScore}%
                          </div>
                          <div
                            className={`text-[11px] font-medium ${
                              status.tone === 'crimson' ? 'text-bad' : 'text-warn'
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
                  <CheckCircle2 className="w-6 h-6 text-ok mb-2" />
                  <p className="text-sm font-medium text-heading">
                    {teacherProfiles.length === 0
                      ? t.dashboard.noTeachersYet
                      : t.dashboard.allAbove65}
                  </p>
                  <p className="text-xs text-muted mt-1">{t.dashboard.teachersJoinHint}</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-base font-extrabold text-heading">
                  {t.dashboard.topicMasteryTitle}
                </h2>
                <p className="text-xs text-muted mt-0.5">{t.dashboard.topicMasteryDesc}</p>
              </div>
              <div className="space-y-3.5 flex-1">
                {ALL_TOPICS.map((topic) => {
                  const stat = profile.topicStats?.[topic];
                  const pct =
                    stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                  const barColor =
                    pct >= 70 ? 'bg-ok-fill' : pct >= 50 ? 'bg-warn-fill' : 'bg-bad-fill';
                  return (
                    <div key={topic}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-secondary">{t.topics[topic]}</span>
                        <span className="tabular-nums text-secondary">
                          {stat && stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : '—'}
                        </span>
                      </div>
                      <div className="h-2 bg-subtle rounded-full overflow-hidden">
                        <div
                          className={`mk-grow h-full rounded-full transition-all ${
                            stat && stat.total > 0 ? barColor : 'bg-line'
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
          <h2 className="text-base font-extrabold text-heading">{t.dashboard.recommendedTitle}</h2>
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
          >
            {t.dashboard.allTestsLink} ({tests.length}) →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedTests.map((item) => (
            <div
              key={item.id}
              className="bg-surface border border-line rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4 mk-lift"
            >
              <div>
                <p className="text-xs text-muted">
                  {t.cadence[`${item.cadence}Long`]} · {questionCountOf(item)} {t.dashboard.questionsUnit} · {item.durationMin}{' '}
                  {t.dashboard.minUnit}
                </p>
                <h3 className="text-sm font-extrabold text-heading mt-1.5">{item.title}</h3>
                <p className="text-xs text-secondary mt-1 line-clamp-2">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onStartTest(item)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap"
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
