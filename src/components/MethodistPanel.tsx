import type { CustomTest, TeacherProfile } from '../types';
import { ALL_TOPICS } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import { QuestionManager } from './QuestionManager';
import { TestManager } from './TestManager';
import { AdminTools } from './AdminTools';

interface MethodistPanelProps {
  profile: TeacherProfile;
  profiles: TeacherProfile[];
  customTests: CustomTest[];
  isMainAdmin: boolean;
  onResultsReset: () => Promise<void>;
}

export function MethodistPanel({
  profile,
  profiles,
  customTests,
  isMainAdmin,
  onResultsReset,
}: MethodistPanelProps) {
  const { t } = useLanguage();
  const teachers = profiles.filter((p) => p.role === 'teacher');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">{t.methodist.title}</h1>
        <p className="text-sm text-secondary mt-1">{t.methodist.subtitle}</p>
      </div>

      <TestManager profile={profile} customTests={customTests} />
      <QuestionManager />

      {/* Cohort Topic Mastery Matrix */}
      <div className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-heading">
            {t.methodist.matrixTitle(teachers.length)}
          </h2>
          <span className="text-xs text-muted">{t.methodist.matrixSub}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-page text-xs font-medium text-muted">
                <th className="py-2.5 px-5">{t.methodist.colTeacher}</th>
                {ALL_TOPICS.map((topicKey) => (
                  <th key={topicKey} className="py-2.5 px-3 text-right">
                    {t.topicsShort[topicKey]}
                  </th>
                ))}
                <th className="py-2.5 px-5 text-right">{t.methodist.colAvg}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {teachers.map((p) => (
                <tr key={p.uid} className="hover:bg-page">
                  <td className="py-2.5 px-5 font-medium text-heading whitespace-nowrap">
                    {p.displayName}
                  </td>
                  {ALL_TOPICS.map((topicKey) => {
                    const st = p.topicStats?.[topicKey];
                    const pct = st && st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
                    return (
                      <td
                        key={topicKey}
                        className={`py-2.5 px-3 tabular-nums text-right ${
                          pct === null
                            ? 'text-muted'
                            : pct >= 70
                              ? 'text-ok font-medium'
                              : pct >= 50
                                ? 'text-warn'
                                : 'text-bad font-semibold'
                        }`}
                      >
                        {pct !== null ? `${pct}%` : '—'}
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-5 tabular-nums font-semibold text-heading text-right">
                    {p.avgScore}%
                  </td>
                </tr>
              ))}
              {teachers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-muted">
                    {t.methodist.emptyMatrix}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminTools
        ownUid={profile.uid}
        profiles={profiles}
        isMainAdmin={isMainAdmin}
        onResultsReset={onResultsReset}
      />
    </div>
  );
}
