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
import type { AppSection, CustomTest, TeacherProfile, TestAttempt } from '../types';
import { ALL_TOPICS, TOPIC_LABELS, TOPIC_SHORT_LABELS } from '../data/mathQuestionBank';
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
  const teacherProfiles = useMemo(
    () => profiles.filter((p) => p.role === 'teacher'),
    [profiles]
  );

  const todayKey = getDayKey();

  const cohortStats = useMemo(() => {
    const activeCount = teacherProfiles.length;
    const testedTeachers = teacherProfiles.filter((t) => t.testsCompleted > 0);
    const avgCohort =
      testedTeachers.length > 0
        ? Math.round(
            testedTeachers.reduce((acc, t) => acc + t.avgScore, 0) / testedTeachers.length
          )
        : 0;
    const readyCount = teacherProfiles.filter((t) => t.avgScore >= 70).length;
    const lowScoreTeachers = [...teacherProfiles]
      .filter((t) => t.avgScore < 65)
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 6);
    const todayTests = attempts.filter((a) => a.dayKey === todayKey).length;

    // Aggregate weakest topic across cohort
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
    let weakestCohortTopic = 'stereometry';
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

  // 7-day trend chart data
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
    const daily = tests.find((t) => t.cadence === 'daily');
    const weekly = tests.find((t) => t.cadence === 'weekly');
    const topicTest = tests.find((t) => t.topic === profile.weakestTopic);
    const list: CustomTest[] = [];
    if (daily) list.push(daily);
    if (weekly && !list.some((x) => x.id === weekly.id)) list.push(weekly);
    if (topicTest && !list.some((x) => x.id === topicTest.id)) list.push(topicTest);
    return list.slice(0, 3);
  }, [tests, profile.weakestTopic]);

  const personalStatus = getReadinessStatus(profile.avgScore);

  return (
    <div className="space-y-8">
      {/* Greeting + Profile completion notice */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {isMethodist ? 'Metodist basqarıw kórinisi · 25 muǵallimlik topar' : 'Muǵallim jeke kabineti'}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Salam, {profile.displayName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isMethodist
              ? 'Topardıń kúnlik belsendiligi, tómen ball toplaǵan muǵallimler hám ázzi temalardı baqlań.'
              : 'Kúnlik qısqa testler hám háptelik sınaqlar arqalı 70% atestaciya shegarasınan ótiń.'}
          </p>
        </div>

        {!profile.school && (
          <button
            type="button"
            onClick={onEditProfile}
            className="text-sm font-medium text-[#0F4C81] hover:underline self-start md:self-auto whitespace-nowrap shrink-0"
          >
            Mektep atın qosıw →
          </button>
        )}
      </div>

      {/* Optional one-time starter data seeder for Methodist */}
      {isMethodist && canSeedDemo && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Topar úlgisin hám 1-hápte diagnostika testin júklew
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Platformanı dárhal sınap kóriw ushın 5 úlgi muǵallim, 1 háptelik test hám 2 talqılaw temasın bazaaǵa qosıwıńız múmkin.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seedingDemo}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Database className="w-4 h-4" />
            {seedingDemo ? 'Júklenbekte...' : 'Úlgi maǵlıwmatlardı qosıw'}
          </button>
        </div>
      )}

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isMethodist ? (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Qosılǵan muǵallimler</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.activeCount}
                </span>
                <span className="font-mono tabular-nums text-sm text-slate-400">/ 25</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Tayar (≥70%): <span className="font-mono tabular-nums text-emerald-700 font-medium">{cohortStats.readyCount}</span> muǵallim
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Topar ortasha ballı</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.avgCohort}%
                </span>
                <span className="text-xs text-slate-500">shegara 70%</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {cohortStats.avgCohort >= 70 ? 'Maqsetli kórsetkishke jetildi' : `Maqsetke ${Math.max(0, 70 - cohortStats.avgCohort)}% qaldı`}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Búgingi tapsırılǵan testler</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {cohortStats.todayTests}
                </span>
                <span className="text-xs text-slate-500">búgin</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Jámi bazadaǵı nátiyjeler: <span className="font-mono tabular-nums">{attempts.length}</span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Eń ázzi bólim (topar boyınsha)</p>
              <div className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {TOPIC_SHORT_LABELS[cohortStats.weakestCohortTopic as keyof typeof TOPIC_SHORT_LABELS] || 'Stereometriya'}
              </div>
              <p className="text-xs text-red-700 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {cohortStats.weakestCohortPct !== null
                  ? `Ortasha durıslıq: ${cohortStats.weakestCohortPct}%`
                  : 'Qosımsha sabaq usınıladı'}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ortasha nátiyje</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {profile.avgScore}%
                </span>
                <span className="text-xs text-slate-500">eń joqarı: {profile.bestScore}%</span>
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
              <p className="text-xs font-medium text-slate-500">Topardaǵı reyting ornı</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  #{personalRank}
                </span>
                <span className="font-mono tabular-nums text-sm text-slate-400">
                  / {Math.max(profiles.length, 1)}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Háptelik ball: <span className="font-mono tabular-nums font-medium text-slate-800">{profile.weeklyPoints}</span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Islengen testler</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                  {profile.testsCompleted}
                </span>
                <span className="text-xs text-slate-500">test</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Kúnlik izbe-izlik: <span className="font-mono tabular-nums">{profile.streakDays}</span> kún
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Kúsheytiw kerek bólim</p>
              <div className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {TOPIC_SHORT_LABELS[profile.weakestTopic as keyof typeof TOPIC_SHORT_LABELS] || 'Algebra'}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tests')}
                className="text-xs text-[#0F4C81] font-medium hover:underline mt-2 inline-flex items-center gap-1"
              >
                Usı bólimnen test islew
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Main 2-Column Workspace Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 7-Day Trend Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Sońǵı 7 kúnlik progres dinamikası
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isMethodist ? 'Barlıq muǵallimlerdiń kúnlik ortasha ballı (%)' : 'Siziń kúnlik test nátiyjelerińiz (%)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap shrink-0"
            >
              Tolıq analiz →
            </button>
          </div>

          <div className="h-64 w-full flex-1">
            {sevenDayData.some((d) => d.score !== null) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sevenDayData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F4C81" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#0F4C81" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value ?? 0}%`, 'Ortasha ball']}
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
                    label={{ value: '70% shegara', position: 'insideTopRight', fill: '#059669', fontSize: 11 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    connectNulls
                    stroke="#0F4C81"
                    strokeWidth={2.5}
                    fill="url(#scoreFill)"
                    dot={{ r: 4, fill: '#0F4C81', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 border border-dashed border-slate-200 rounded-lg">
                <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-700">Házirshe kúnlik test nátiyjeleri joq</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Birinshi kúnlik testti tapsırǵannan keyin grafik avtomatikalıq túrde tolıp baradı.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap"
                >
                  Birinshi testti baslaw
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Priority Attention (Methodist) OR Recommended Weak Topic Breakdown (Teacher) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          {isMethodist ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Diqqat talap etetuǵın muǵallimler
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    65% ten tómen nátiyje kórsetip atırǵan qatnasıwshılar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('leaderboard')}
                  className="text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap shrink-0"
                >
                  Reyting →
                </button>
              </div>

              {cohortStats.lowScoreTeachers.length > 0 ? (
                <div className="divide-y divide-slate-100 flex-1">
                  {cohortStats.lowScoreTeachers.map((t) => {
                    const status = getReadinessStatus(t.avgScore);
                    return (
                      <div key={t.uid} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{t.displayName}</p>
                          <p className="text-xs text-slate-500 truncate">
                            {t.school || 'Mektep kórsetilmegen'} · Ázzi:{' '}
                            {TOPIC_SHORT_LABELS[t.weakestTopic as keyof typeof TOPIC_SHORT_LABELS] || t.weakestTopic}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                            {t.avgScore}%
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
                      ? 'Házirshe muǵallimler qosılmaǵan'
                      : 'Barlıq muǵallimler 65% ten joqarı kórsetkishte'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Muǵallimler Google arqalı kirip test islegende bul jerde kórinip turadı.
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Bólimler boyınsha ózlestiriw</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hár bir matematika bólimindegi durıs juwaplar úlesi
                </p>
              </div>
              <div className="space-y-3.5 flex-1">
                {ALL_TOPICS.map((topic) => {
                  const stat = profile.topicStats?.[topic];
                  const pct = stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                  const barColor =
                    pct >= 70 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-red-600';
                  return (
                    <div key={topic}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">{TOPIC_LABELS[topic]}</span>
                        <span className="font-mono tabular-nums text-slate-600">
                          {stat && stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : '—'}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${stat && stat.total > 0 ? barColor : 'bg-slate-200'}`}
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
          <h2 className="text-base font-semibold text-slate-900">Usınılǵan atestaciya testleri</h2>
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap"
          >
            Barlıq testler ({tests.length}) →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedTests.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-slate-500">
                  {t.cadence === 'daily'
                    ? 'Kúnlik shınıǵıw'
                    : t.cadence === 'weekly'
                      ? 'Háptelik baqlaw'
                      : 'Tolıq sınaq'}{' '}
                  · {t.questions.length} soraw · {t.durationMin} min
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mt-1.5">{t.title}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{t.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onStartTest(t)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Testti baslaw
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
