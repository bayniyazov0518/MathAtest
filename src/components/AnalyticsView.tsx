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
import { ALL_TOPICS, TOPIC_SHORT_LABELS } from '../data/mathQuestionBank';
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
        label: wk.slice(5), // W01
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
      // Fall back to profile stats (e.g., seeded teacher profiles)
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
      topic: TOPIC_SHORT_LABELS[topic],
      percent: agg[topic].t > 0 ? Math.round((agg[topic].c / agg[topic].t) * 100) : 0,
      total: agg[topic].t,
    }));
  }, [filteredAttempts, profiles, selectedTeacherId]);

  const exportCsv = () => {
    const headers = ['Sáne', 'Muǵallim', 'Test atı', 'Turi', 'Ball (%)', 'Durıs/Jámi', 'Waqıt (sek)'];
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
    link.download = `mathatest-progres-${selectedTeacherId}.csv`;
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Kúnlik hám háptelik progres analizi
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Dinamikanı kúnler, hápteler hám matematika bólimleri kesiminde baqlaw.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isMethodist && (
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              aria-label="Muǵallimdi tańlaw"
              className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
            >
              <option value="cohort">Ulıwma topar (barlıq muǵallimler)</option>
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
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            CSV júklep alıw
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Tapsırılǵan testler</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {summary.count}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Ortasha nátiyje</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {summary.avg}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">70% ten joqarı sınaqlar</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-emerald-700 mt-1">
            {summary.passCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Ortasha test waqtı</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {formatDuration(summary.avgSec)}
          </p>
        </div>
      </div>

      {/* Interactive Chart Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {periodMode === 'daily'
                ? 'Sońǵı 10 kúnlik dinamika'
                : periodMode === 'weekly'
                  ? 'Sońǵı 8 háptelik progres'
                  : '6 matematika bólimi boyınsha ózlestiriw (%)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jasıl úzik sızıq — 70% atestaciya ótiw shegarası
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                ['daily', 'Kúnlik'],
                ['weekly', 'Háptelik'],
                ['topics', 'Bólimler boyınsha'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setPeriodMode(k)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  periodMode === k
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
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
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="topic" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: unknown) => [`${value ?? 0}%`, 'Ózlestiriw']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <ReferenceLine y={70} stroke="#059669" strokeDasharray="4 4" />
                <Bar dataKey="percent" fill="#0F4C81" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={periodMode === 'daily' ? dailySeries : weeklySeries}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: unknown) => [`${value ?? 0}%`, 'Ortasha ball']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <ReferenceLine y={70} stroke="#059669" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="score"
                  connectNulls
                  stroke="#0F4C81"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0F4C81' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Attempt History Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Test nátiyjeleri jurnalı ({filteredAttempts.length})
          </h2>
          <span className="text-xs text-slate-500">Sońǵı tapsırılǵan testler</span>
        </div>

        {filteredAttempts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Sáne</th>
                  {isMethodist && <th className="py-2.5 px-4">Muǵallim</th>}
                  <th className="py-2.5 px-4">Test atı</th>
                  <th className="py-2.5 px-4">Turi</th>
                  <th className="py-2.5 px-4 text-right">Durıs</th>
                  <th className="py-2.5 px-4 text-right">Waqıt</th>
                  <th className="py-2.5 px-5 text-right">Nátiyje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAttempts.slice(0, 40).map((att) => {
                  const status = getReadinessStatus(att.scorePercent);
                  return (
                    <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-5 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {formatTimestamp(att.createdAt)}
                      </td>
                      {isMethodist && (
                        <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {att.displayName}
                        </td>
                      )}
                      <td className="py-2.5 px-4 text-slate-800 max-w-xs truncate">
                        {att.testTitle}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {att.cadence === 'daily'
                          ? 'Kúnlik'
                          : att.cadence === 'weekly'
                            ? 'Háptelik'
                            : 'Tolıq'}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-slate-700 text-right whitespace-nowrap">
                        {att.correctCount}/{att.totalCount}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-slate-600 text-right whitespace-nowrap">
                        {formatDuration(att.durationSec)}
                      </td>
                      <td className="py-2.5 px-5 text-right whitespace-nowrap">
                        <span className="font-mono tabular-nums font-semibold text-slate-900 mr-2">
                          {att.scorePercent}%
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            status.tone === 'emerald'
                              ? 'text-emerald-700'
                              : status.tone === 'amber'
                                ? 'text-amber-700'
                                : 'text-red-700'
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
          <div className="p-10 text-center text-sm text-slate-500">
            Házirshe bul tańlaw boyınsha test nátiyjeleri joq.
          </div>
        )}
      </div>
    </div>
  );
}
