import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Search } from 'lucide-react';
import type { MathTopic, TeacherProfile } from '../types';
import { getReadinessStatus } from '../utils/dateUtils';
import { useLanguage } from '../i18n/LanguageContext';

interface LeaderboardViewProps {
  profiles: TeacherProfile[];
  currentUid: string;
}

type SortKey = 'weeklyPoints' | 'avgScore' | 'testsCompleted';

const PAGE_SIZE = 25;

export function LeaderboardView({ profiles, currentUid }: LeaderboardViewProps) {
  const { t } = useLanguage();

  const [sortBy, setSortBy] = useState<SortKey>('weeklyPoints');
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const schools = useMemo(() => {
    const unique = new Set<string>();
    for (const p of profiles) {
      if (p.school && p.school.trim()) unique.add(p.school.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [profiles]);

  const ranked = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...profiles]
      .filter((p) => {
        if (schoolFilter !== 'all' && p.school.trim() !== schoolFilter) return false;
        if (!q) return true;
        return (
          p.displayName.toLowerCase().includes(q) ||
          p.school.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'avgScore') return b.avgScore - a.avgScore || b.testsCompleted - a.testsCompleted;
        if (sortBy === 'testsCompleted')
          return b.testsCompleted - a.testsCompleted || b.avgScore - a.avgScore;
        return b.weeklyPoints - a.weeklyPoints || b.avgScore - a.avgScore;
      });
  }, [profiles, sortBy, search, schoolFilter]);

  const distribution = useMemo(() => {
    const teachers = profiles.filter((p) => p.role === 'teacher');
    const ready = teachers.filter((item) => item.avgScore >= 70).length;
    const mid = teachers.filter((item) => item.avgScore >= 50 && item.avgScore < 70).length;
    const low = teachers.filter((item) => item.avgScore < 50).length;
    return { total: teachers.length, ready, mid, low };
  }, [profiles]);

  const visibleRows = ranked.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {t.leaderboard.title(profiles.length)}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t.leaderboard.subtitle}</p>
      </div>

      {/* Cohort Readiness Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.leaderboard.cardReady}</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-emerald-700 mt-1">
              {distribution.ready}{' '}
              <span className="text-sm text-slate-400">
                / {distribution.total}
              </span>
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.leaderboard.cardMid}</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-amber-700 mt-1">
              {distribution.mid}{' '}
              <span className="text-sm text-slate-400">{t.leaderboard.teacherUnit}</span>
            </p>
          </div>
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{t.leaderboard.cardLow}</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-red-700 mt-1">
              {distribution.low}{' '}
              <span className="text-sm text-slate-400">{t.leaderboard.teacherUnit}</span>
            </p>
          </div>
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              ['weeklyPoints', t.leaderboard.sortWeekly],
              ['avgScore', t.leaderboard.sortAvg],
              ['testsCompleted', t.leaderboard.sortTests],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortBy(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                sortBy === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {schools.length > 0 && (
            <select
              value={schoolFilter}
              onChange={(e) => {
                setSchoolFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label={t.leaderboard.filterSchoolAria}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
            >
              <option value="all">{t.leaderboard.allSchools(schools.length)}</option>
              {schools.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={t.leaderboard.searchPlaceholder}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
            />
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5 w-16">{t.leaderboard.colRank}</th>
                <th className="py-3 px-4">{t.leaderboard.colTeacher}</th>
                <th className="py-3 px-4">{t.leaderboard.colWeakest}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colTests}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colAvg}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colPoints}</th>
                <th className="py-3 px-5 text-right">{t.leaderboard.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleRows.map((item, idx) => {
                const isMe = item.uid === currentUid;
                const status = getReadinessStatus(item.avgScore, t.readiness);
                return (
                  <tr
                    key={item.uid}
                    className={`transition-colors ${
                      isMe ? 'bg-[#0B3D91]/[0.04]' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3 px-5 font-mono tabular-nums font-semibold text-slate-700">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">
                        {item.displayName}
                        {isMe && (
                          <span className="ml-2 text-xs font-normal text-[#0B3D91]">
                            {t.leaderboard.youTag}
                          </span>
                        )}
                        {item.role === 'methodist' && (
                          <span className="ml-2 text-xs font-normal text-slate-500">
                            {t.leaderboard.methodistTag}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.school || t.dashboard.noSchool}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {t.topicsShort[item.weakestTopic as MathTopic] || item.weakestTopic}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 text-right">
                      {item.testsCompleted}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 text-right">
                      {item.avgScore}%
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#0B3D91] text-right">
                      {item.weeklyPoints}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          status.tone === 'emerald'
                            ? 'text-emerald-700'
                            : status.tone === 'amber'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {status.tone === 'emerald' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : status.tone === 'amber' ? (
                          <Clock className="w-3.5 h-3.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" />
                        )}
                        {status.shortLabel}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    {t.leaderboard.noResults}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {ranked.length > visibleCount && (
          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {t.leaderboard.showingCount(visibleRows.length, ranked.length)}
            </span>
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="text-xs font-medium text-[#0B3D91] hover:underline whitespace-nowrap"
            >
              {t.leaderboard.loadMore(Math.min(PAGE_SIZE, ranked.length - visibleCount))}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
