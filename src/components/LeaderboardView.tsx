import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Search } from 'lucide-react';
import type { MathTopic, TeacherProfile } from '../types';
import { getReadinessStatus } from '../utils/dateUtils';
import { topPlaces } from '../utils/ranking';
import { useLanguage } from '../i18n/LanguageContext';
import { CrownBadge } from './CrownBadge';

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

  /** Crowns are for places among everybody, so a filtered list has none. */
  const everybodyShown = schoolFilter === 'all' && !search.trim();
  const places = useMemo(
    () =>
      everybodyShown
        ? topPlaces(ranked, (p) => [p[sortBy], sortBy === 'avgScore' ? p.testsCompleted : p.avgScore])
        : [],
    [ranked, everybodyShown, sortBy]
  );
  const visibleRows = ranked.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">
          {t.leaderboard.title(profiles.length)}
        </h1>
        <p className="text-sm text-secondary mt-1">{t.leaderboard.subtitle}</p>
      </div>

      {/* Cohort Readiness Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-xl shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">{t.leaderboard.cardReady}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-ok mt-1">
              {distribution.ready}{' '}
              <span className="text-sm text-muted">
                / {distribution.total}
              </span>
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-ok shrink-0" />
        </div>

        <div className="bg-surface border border-line rounded-xl shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">{t.leaderboard.cardMid}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-warn mt-1">
              {distribution.mid}{' '}
              <span className="text-sm text-muted">{t.leaderboard.teacherUnit}</span>
            </p>
          </div>
          <Clock className="w-5 h-5 text-warn shrink-0" />
        </div>

        <div className="bg-surface border border-line rounded-xl shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">{t.leaderboard.cardLow}</p>
            <p className="tabular-nums text-[1.68rem] leading-tight font-extrabold text-bad mt-1">
              {distribution.low}{' '}
              <span className="text-sm text-muted">{t.leaderboard.teacherUnit}</span>
            </p>
          </div>
          <AlertCircle className="w-5 h-5 text-bad shrink-0" />
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-[3px] bg-subtle border border-line rounded-[10px] self-start">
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
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                sortBy === key
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondary hover:text-heading'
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
              className="px-3 py-2 text-sm bg-surface border border-line rounded-lg text-secondary focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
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
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={t.leaderboard.searchPlaceholder}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-surface border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
            />
          </div>
        </div>
      </div>

      {places.length > 0 && (
        <section className="mk-podium" aria-labelledby="podium-title">
          <h2 id="podium-title" className="text-base font-extrabold text-heading text-center">
            {t.leaderboard.podiumTitle}
          </h2>
          <ol key={sortBy} className="mk-podium-places">
            {places.slice(0, 3).map((place, i) => (
              <li key={ranked[i].uid} className="mk-podium-place">
                <CrownBadge place={place} size={i === 0 ? 104 : 78} label={t.leaderboard.place(place)} />
                <p className="mt-2 text-sm font-bold text-heading line-clamp-2 break-words">
                  {ranked[i].displayName}
                </p>
                <p className="text-xs text-muted line-clamp-1">{ranked[i].school || t.dashboard.noSchool}</p>
                <p className="mk-podium-step tabular-nums">
                  {ranked[i][sortBy]}
                  {sortBy === 'avgScore' && '%'}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Leaderboard Table */}
      <div className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-page text-xs font-medium text-muted">
                <th className="py-3 px-5 w-16">{t.leaderboard.colRank}</th>
                <th className="py-3 px-4">{t.leaderboard.colTeacher}</th>
                <th className="py-3 px-4">{t.leaderboard.colWeakest}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colTests}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colAvg}</th>
                <th className="py-3 px-4 text-right">{t.leaderboard.colPoints}</th>
                <th className="py-3 px-5 text-right">{t.leaderboard.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {visibleRows.map((item, idx) => {
                const isMe = item.uid === currentUid;
                const status = getReadinessStatus(item.avgScore, t.readiness);
                return (
                  <tr
                    key={item.uid}
                    className={`transition-colors ${
                      isMe ? 'bg-accent-soft' : 'hover:bg-page'
                    }`}
                  >
                    <td className="py-3 px-5 tabular-nums font-semibold text-secondary">
                      {places[idx] ? (
                        <CrownBadge place={places[idx]} size={36} label={t.leaderboard.place(places[idx])} />
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-heading">
                        {item.displayName}
                        {isMe && (
                          <span className="ml-2 text-xs font-normal text-accent-ink">
                            {t.leaderboard.youTag}
                          </span>
                        )}
                        {item.role === 'methodist' && (
                          <span className="ml-2 text-xs font-normal text-muted">
                            {t.leaderboard.methodistTag}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted">
                        {item.school || t.dashboard.noSchool}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-secondary whitespace-nowrap">
                      {t.topicsShort[item.weakestTopic as MathTopic] || item.weakestTopic}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-secondary text-right">
                      {item.testsCompleted}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-semibold text-heading text-right">
                      {item.avgScore}%
                    </td>
                    <td className="py-3 px-4 tabular-nums font-semibold text-accent-ink text-right">
                      {item.weeklyPoints}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          status.tone === 'emerald'
                            ? 'text-ok'
                            : status.tone === 'amber'
                              ? 'text-warn'
                              : 'text-bad'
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
                  <td colSpan={7} className="py-10 text-center text-sm text-muted">
                    {t.leaderboard.noResults}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {ranked.length > visibleCount && (
          <div className="px-6 py-3.5 border-t border-line bg-page flex items-center justify-between">
            <span className="text-xs text-muted tabular-nums">
              {t.leaderboard.showingCount(visibleRows.length, ranked.length)}
            </span>
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
            >
              {t.leaderboard.loadMore(Math.min(PAGE_SIZE, ranked.length - visibleCount))}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
