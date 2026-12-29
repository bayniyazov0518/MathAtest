import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Search } from 'lucide-react';
import type { TeacherProfile } from '../types';
import { TOPIC_SHORT_LABELS } from '../data/mathQuestionBank';
import { getReadinessStatus } from '../utils/dateUtils';

interface LeaderboardViewProps {
  profiles: TeacherProfile[];
  currentUid: string;
}

type SortKey = 'weeklyPoints' | 'avgScore' | 'testsCompleted';

export function LeaderboardView({ profiles, currentUid }: LeaderboardViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>('weeklyPoints');
  const [search, setSearch] = useState('');

  const ranked = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...profiles]
      .filter((p) => {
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
  }, [profiles, sortBy, search]);

  const distribution = useMemo(() => {
    const teachers = profiles.filter((p) => p.role === 'teacher');
    const ready = teachers.filter((t) => t.avgScore >= 70).length;
    const mid = teachers.filter((t) => t.avgScore >= 50 && t.avgScore < 70).length;
    const low = teachers.filter((t) => t.avgScore < 50).length;
    return { total: teachers.length, ready, mid, low };
  }, [profiles]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Muǵallimler reytingi (25 qatnasıwshı)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Háptelik aktivlik, ortasha atestaciya ballı hám turaqlı shınıǵıw nátiyjeleri boyınsha ulıwma keste.
        </p>
      </div>

      {/* Cohort Readiness Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Atestaciyaǵa tayar (≥70%)</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-emerald-700 mt-1">
              {distribution.ready} <span className="text-sm text-slate-400">/ 25</span>
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Ósiwde (50% – 69%)</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-amber-700 mt-1">
              {distribution.mid} <span className="text-sm text-slate-400">muǵallim</span>
            </p>
          </div>
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Qosımsha kómek kerek (&lt;50%)</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-red-700 mt-1">
              {distribution.low} <span className="text-sm text-slate-400">muǵallim</span>
            </p>
          </div>
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              ['weeklyPoints', 'Háptelik ball'],
              ['avgScore', 'Ortasha ball (%)'],
              ['testsCompleted', 'Testler sanı'],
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Muǵallim yamasa mektep izlew..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
          />
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5 w-16">Orın</th>
                <th className="py-3 px-4">Muǵallim</th>
                <th className="py-3 px-4">Ázzi bólimi</th>
                <th className="py-3 px-4 text-right">Testler</th>
                <th className="py-3 px-4 text-right">Ortasha</th>
                <th className="py-3 px-4 text-right">Háptelik ball</th>
                <th className="py-3 px-5 text-right">Tayarlıq jaǵdayı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ranked.map((item, idx) => {
                const isMe = item.uid === currentUid;
                const status = getReadinessStatus(item.avgScore);
                return (
                  <tr
                    key={item.uid}
                    className={`transition-colors ${
                      isMe ? 'bg-[#0F4C81]/[0.04]' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3 px-5 font-mono tabular-nums font-semibold text-slate-700">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">
                        {item.displayName}
                        {isMe && (
                          <span className="ml-2 text-xs font-normal text-[#0F4C81]">(Siz)</span>
                        )}
                        {item.role === 'methodist' && (
                          <span className="ml-2 text-xs font-normal text-slate-500">
                            · Metodist
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.school || 'Mektep kórsetilmegen'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {TOPIC_SHORT_LABELS[item.weakestTopic as keyof typeof TOPIC_SHORT_LABELS] ||
                        item.weakestTopic}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 text-right">
                      {item.testsCompleted}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 text-right">
                      {item.avgScore}%
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#0F4C81] text-right">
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
              {ranked.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    Izlew boyınsha qatnasıwshı tabılmadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
