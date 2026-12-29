import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import type { TeacherProfile, TestAttempt } from '../types';
import { ALL_TOPICS } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import {
  formatDuration,
  formatShortDay,
  formatTimestamp,
  getLastNDays,
  getLastNWeeks,
  getReadinessStatus,
} from '../utils/dateUtils';

interface AnalyticsViewProps {
  profile: TeacherProfile;
  profiles: TeacherProfile[];
  attempts: TestAttempt[];
  isMethodist: boolean;
}

export function AnalyticsView({
  profile,
  profiles,
  attempts,
  isMethodist,
}: AnalyticsViewProps) {
  const { t } = useLanguage();
  const [periodMode, setPeriodMode] = useState<'daily' | 'weekly' | 'topics'>('daily');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    isMethodist ? 'cohort' : profile.uid
  );

  const filteredAttempts = useMemo(() => {
    if (!isMethodist) return attempts.filter((a) => a.uid === profile.uid);
    if (selectedTeacherId === 'cohort') return attempts;
    return attempts.filter((a) => a.uid === selectedTeacherId);
  }, [attempts, isMethodist, profile.uid, selectedTeacherId]);

  const dailySeries = useMemo(() => {
    const days = getLastNDays(10);
    return days.map((day) => {
      const subset = filteredAttempts.filter((a) => a.dayKey === day);
      const avg =
        subset.length > 0
          ? Math.round(subset.reduce((sum, x) => sum + x.scorePercent, 0) / subset.length)
          : null;
      return {
        label: formatShortDay(day),
        score: avg,
        tests: subset.length,
      };
    });
  }, [filteredAttempts]);

  const weeklySeries = useMemo(() => {
    const weeks = getLastNWeeks(8);
    return weeks.map((wk) => {
      const subset = filteredAttempts.filter((a) => a.weekKey === wk);
      const avg =
        subset.length > 0
          ? Math.round(subset.reduce((sum, x) => sum + x.scorePercent, 0) / subset.length)
          : null;
      return {
        label: wk.slice(5),
        score: avg,
        tests: subset.length,
      };
    });
  }, [filteredAttempts]);

  const topicSeries = useMemo(() => {
    const agg: Record<string, { c: number; t: number }> = {};
    for (const topic of ALL_TOPICS) agg[topic] = { c: 0, t: 0 };

    if (filteredAttempts.length > 0) {
      for (const att of filteredAttempts) {
        for (const topic of ALL_TOPICS) {
          const item = att.topicBreakdown?.[topic];
          if (item) {
            agg[topic].c += item.correct;
            agg[topic].t += item.total;
          }
        }
      }
    } else {
      const targetProfiles =
        selectedTeacherId === 'cohort'
          ? profiles.filter((p) => p.role === 'teacher')
          : profiles.filter((p) => p.uid === selectedTeacherId);
      for (const p of targetProfiles) {
        for (const topic of ALL_TOPICS) {
          const item = p.topicStats?.[topic];
          if (item) {
            agg[topic].c += item.correct;
            agg[topic].t += item.total;
          }
        }
      }
    }

    return ALL_TOPICS.map((topic) => ({
      topic: t.topicsShort[topic],
      percent: agg[topic].t > 0 ? Math.round((agg[topic].c / agg[topic].t) * 100) : 0,
      total: agg[topic].t,
    }));
  }, [filteredAttempts, profiles, selectedTeacherId, t.topicsShort]);

  const exportCsv = () => {
    const headers = t.analytics.csvHeaders;
    const rows = filteredAttempts.map((a) => [
      a.dayKey,
      `"${a.displayName.replace(/"/g, '""')}"`,
      `"${a.testTitle.replace(/"/g, '""')}"`,
      a.cadence,
      String(a.scorePercent),
      `${a.correctCount}/${a.totalCount}`,
      String(a.durationSec),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kaaatest-progres-${selectedTeacherId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const summary = useMemo(() => {
    const count = filteredAttempts.length;
    const avg =
      count > 0
        ? Math.round(filteredAttempts.reduce((s, a) => s + a.scorePercent, 0) / count)
        : 0;
    const passCount = filteredAttempts.filter((a) => a.scorePercent >= 70).length;
    const avgSec =
      count > 0
        ? Math.round(filteredAttempts.reduce((s, a) => s + a.durationSec, 0) / count)
        : 0;
    return { count, avg, passCount, avgSec };
  }, [filteredAttempts]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">{t.analytics.title}</h1>
          <p className="text-sm text-secondary mt-1">{t.analytics.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isMethodist && (
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              aria-label={t.analytics.selectTeacherAria}
              className="px-3.5 py-2 text-sm bg-surface border border-line rounded-lg text-heading focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
            >
              <option value="cohort">{t.analytics.allTeachersOption}</option>
              {profiles.map((p) => (
                <option key={p.uid} value={p.uid}>
                  {p.displayName} ({p.avgScore}%)
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={exportCsv}
            disabled={filteredAttempts.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-secondary bg-surface border border-line hover:bg-page disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            {t.analytics.exportCsvBtn}
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
          <p className="text-xs text-muted">{t.analytics.kpiCompleted}</p>
          <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
            {summary.count}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
          <p className="text-xs text-muted">{t.analytics.kpiAvg}</p>
          <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
            {summary.avg}%
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
          <p className="text-xs text-muted">{t.analytics.kpiPassed70}</p>
          <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-ok mt-1">
            {summary.passCount}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5">
          <p className="text-xs text-muted">{t.analytics.kpiAvgTime}</p>
          <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-accent-ink mt-1">
            {formatDuration(summary.avgSec)}
          </p>
        </div>
      </div>

      {/* Interactive Chart Card */}
      <div className="bg-surface border border-line rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-base font-extrabold text-heading">
              {periodMode === 'daily'
                ? t.analytics.chartDailyTitle
                : periodMode === 'weekly'
                  ? t.analytics.chartWeeklyTitle
                  : t.analytics.chartTopicsTitle}
            </h2>
            <p className="text-xs text-muted mt-0.5">{t.analytics.chartSubtitle}</p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-[3px] bg-subtle border border-line rounded-[10px] self-start">
            {(
              [
                ['daily', t.analytics.tabDaily],
                ['weekly', t.analytics.tabWeekly],
                ['topics', t.analytics.tabTopics],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setPeriodMode(k)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  periodMode === k
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-secondary hover:text-heading'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          {periodMode === 'topics' ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicSeries} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="topic" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: unknown) => [`${value ?? 0}%`, t.analytics.tooltipMastery]}
                  contentStyle={{ borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '12px' }}
                />
                <ReferenceLine y={70} stroke="var(--teal-ink)" strokeDasharray="4 4" />
                <Bar dataKey="percent" fill="var(--accent-fill)" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={periodMode === 'daily' ? dailySeries : weeklySeries}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: unknown) => [`${value ?? 0}%`, t.dashboard.tooltipAvgScore]}
                  contentStyle={{ borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '12px' }}
                />
                <ReferenceLine y={70} stroke="var(--teal-ink)" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="score"
                  connectNulls
                  stroke="var(--accent-fill)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: 'var(--accent-fill)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Attempt History Ledger Table */}
      <div className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-heading">
            {t.analytics.ledgerTitle} ({filteredAttempts.length})
          </h2>
          <span className="text-xs text-muted">{t.analytics.ledgerSub}</span>
        </div>

        {filteredAttempts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-page text-xs font-medium text-muted">
                  <th className="py-2.5 px-5">{t.analytics.colDate}</th>
                  {isMethodist && <th className="py-2.5 px-4">{t.analytics.colTeacher}</th>}
                  <th className="py-2.5 px-4">{t.analytics.colTest}</th>
                  <th className="py-2.5 px-4">{t.analytics.colType}</th>
                  <th className="py-2.5 px-4 text-right">{t.analytics.colCorrect}</th>
                  <th className="py-2.5 px-4 text-right">{t.analytics.colTime}</th>
                  <th className="py-2.5 px-5 text-right">{t.analytics.colResult}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {filteredAttempts.slice(0, 40).map((att) => {
                  const status = getReadinessStatus(att.scorePercent, t.readiness);
                  return (
                    <tr key={att.id} className="hover:bg-page transition-colors">
                      <td className="py-2.5 px-5 tabular-nums text-xs text-secondary whitespace-nowrap">
                        {formatTimestamp(att.createdAt, t.discussions.nowLabel)}
                      </td>
                      {isMethodist && (
                        <td className="py-2.5 px-4 font-medium text-heading whitespace-nowrap">
                          {att.displayName}
                        </td>
                      )}
                      <td className="py-2.5 px-4 text-heading max-w-xs truncate">
                        {att.testTitle}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-muted whitespace-nowrap">
                        {att.cadence === 'daily'
                          ? t.cadence.daily
                          : att.cadence === 'weekly'
                            ? t.cadence.weekly
                            : t.cadence.full}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums text-xs text-secondary text-right whitespace-nowrap">
                        {att.correctCount}/{att.totalCount}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums text-xs text-secondary text-right whitespace-nowrap">
                        {formatDuration(att.durationSec)}
                      </td>
                      <td className="py-2.5 px-5 text-right whitespace-nowrap">
                        <span className="tabular-nums font-semibold text-heading mr-2">
                          {att.scorePercent}%
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            status.tone === 'emerald'
                              ? 'text-ok'
                              : status.tone === 'amber'
                                ? 'text-warn'
                                : 'text-bad'
                          }`}
                        >
                          {status.shortLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-muted">{t.analytics.emptyLedger}</div>
        )}
      </div>
    </div>
  );
}
