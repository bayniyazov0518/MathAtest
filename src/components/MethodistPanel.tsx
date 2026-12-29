import { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type {
  CustomTest,
  MathQuestion,
  MathTopic,
  TeacherProfile,
  TestCadence,
  TestTopicFilter,
} from '../types';
import { ALL_TOPICS, getMathQuestionBank } from '../data/mathQuestionBank';
import { createCustomTest, deleteCustomTest } from '../services/firestoreService';
import { useLanguage } from '../i18n/LanguageContext';
import { MathPreview, MathText } from './MathText';

interface MethodistPanelProps {
  profile: TeacherProfile;
  profiles: TeacherProfile[];
  customTests: CustomTest[];
}

export function MethodistPanel({
  profile,
  profiles,
  customTests,
}: MethodistPanelProps) {
  const { lang, t } = useLanguage();
  const bank = useMemo(() => getMathQuestionBank(lang), [lang]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cadence, setCadence] = useState<TestCadence>('weekly');
  const [topic, setTopic] = useState<TestTopicFilter>('all');
  const [durationMin, setDurationMin] = useState(15);
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>(() => {
    const base = getMathQuestionBank('kaa');
    return [base[0].id, base[6].id, base[12].id];
  });
  const [customQuestions, setCustomQuestions] = useState<MathQuestion[]>([]);

  // Inline custom question builder
  const [qTopic, setQTopic] = useState<MathTopic>('algebra');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleBankQuestion = (id: string) => {
    setSelectedBankIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 30 ? [...prev, id] : prev
    );
  };

  const handleAddCustomQuestion = () => {
    setErrorMsg(null);
    if (
      qPrompt.trim().length < 5 ||
      !qOpt0.trim() ||
      !qOpt1.trim() ||
      !qOpt2.trim() ||
      !qOpt3.trim()
    ) {
      setErrorMsg(t.methodist.errFillQuestion);
      return;
    }
    const newQ: MathQuestion = {
      id: `custom_${Date.now()}`,
      topic: qTopic,
      difficulty: 'medium',
      prompt: qPrompt.trim(),
      options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
      correctIndex: qCorrect,
      explanation: qExplanation.trim() || t.methodist.defaultExplanation,
    };
    setCustomQuestions((prev) => [...prev, newQ]);
    setQPrompt('');
    setQOpt0('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQExplanation('');
  };

  const handlePublishTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const bankSelected = bank.filter((q) => selectedBankIds.includes(q.id));
    const allQuestions = [...customQuestions, ...bankSelected].slice(0, 30);

    if (title.trim().length < 3) {
      setErrorMsg(t.methodist.errTitleLen);
      return;
    }
    if (allQuestions.length === 0) {
      setErrorMsg(t.methodist.errNeedQuestion);
      return;
    }

    setSaving(true);
    try {
      await createCustomTest({
        authorId: profile.uid,
        title,
        description: description.trim() || t.methodist.defaultDesc,
        topic,
        cadence,
        durationMin,
        questions: allQuestions,
      });
      setTitle('');
      setDescription('');
      setCustomQuestions([]);
      setStatusMsg(t.methodist.publishedSuccess);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errorBoundary.fallbackMsg);
    } finally {
      setSaving(false);
    }
  };

  const teachers = profiles.filter((p) => p.role === 'teacher');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.methodist.title}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.methodist.subtitle}</p>
      </div>

      {/* Create Custom Test Form */}
      <form
        onSubmit={handlePublishTest}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">{t.methodist.builderTitle}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.methodist.builderDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.methodist.testTitleLabel}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.methodist.testTitlePlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D91]/30 focus:border-[#0B3D91]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.methodist.typeLabel}
            </label>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as TestCadence)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="daily">{t.cadence.dailyLong}</option>
              <option value="weekly">{t.cadence.weeklyLong}</option>
              <option value="full">{t.cadence.fullLong}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.methodist.durationLabel}
            </label>
            <input
              type="number"
              min={2}
              max={180}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value) || 15)}
              className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.methodist.descLabel}
            </label>
            <input
              type="text"
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.methodist.descPlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.methodist.mainTopicLabel}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as TestTopicFilter)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">{t.methodist.mixedOption}</option>
              {ALL_TOPICS.map((topicKey) => (
                <option key={topicKey} value={topicKey}>
                  {t.topics[topicKey]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Add Custom Question Inline */}
        <div className="pt-5 border-t border-slate-200 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.methodist.customQHeading(customQuestions.length)}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder={t.methodist.qPromptPlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <select
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value as MathTopic)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {ALL_TOPICS.map((topicKey) => (
                <option key={topicKey} value={topicKey}>
                  {t.topicsShort[topicKey]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={qOpt0}
              onChange={(e) => setQOpt0(e.target.value)}
              placeholder={t.methodist.optPlaceholders[0]}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt1}
              onChange={(e) => setQOpt1(e.target.value)}
              placeholder={t.methodist.optPlaceholders[1]}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt2}
              onChange={(e) => setQOpt2(e.target.value)}
              placeholder={t.methodist.optPlaceholders[2]}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt3}
              onChange={(e) => setQOpt3(e.target.value)}
              placeholder={t.methodist.optPlaceholders[3]}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={qCorrect}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value={0}>{t.methodist.correctLabels[0]}</option>
              <option value={1}>{t.methodist.correctLabels[1]}</option>
              <option value={2}>{t.methodist.correctLabels[2]}</option>
              <option value={3}>{t.methodist.correctLabels[3]}</option>
            </select>
            <input
              type="text"
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              placeholder={t.methodist.explanationPlaceholder}
              className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddCustomQuestion}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.methodist.addQBtn}
            </button>
          </div>
          <MathPreview
            label={t.discussions.formulaPreview}
            text={[
              qPrompt,
              ...[qOpt0, qOpt1, qOpt2, qOpt3].map((opt, i) => opt && `${'ABCD'[i]}) ${opt}`),
              qExplanation,
            ]
              .filter(Boolean)
              .join('\n')}
          />
        </div>

        {/* Select from Question Bank */}
        <div className="pt-5 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.methodist.bankHeading(selectedBankIds.length)}
            </h3>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {t.methodist.totalQCount(customQuestions.length + selectedBankIds.length)}
            </span>
          </div>
          <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
            {bank.map((q) => {
              const checked = selectedBankIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleBankQuestion(q.id)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors ${
                    checked ? 'bg-[#0B3D91]/[0.05]' : 'hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#0B3D91] border-[#0B3D91] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-slate-500 mr-2">
                      {t.topicsShort[q.topic]}
                    </span>
                    <span className="text-xs text-slate-800">
                      <MathText>{q.prompt}</MathText>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
            {statusMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {saving ? t.methodist.publishingBtn : t.methodist.publishTestBtn}
          </button>
        </div>
      </form>

      {/* Published Custom Tests List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            {t.methodist.publishedTestsTitle(customTests.length)}
          </h2>
        </div>
        {customTests.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {customTests.map((ct) => (
              <div
                key={ct.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{ct.title}</p>
                  <p className="text-xs text-slate-500">
                    {ct.cadence === 'daily'
                      ? t.cadence.daily
                      : ct.cadence === 'weekly'
                        ? t.cadence.weekly
                        : t.cadence.full}{' '}
                    · {ct.questions.length} {t.dashboard.questionsUnit} · {ct.durationMin}{' '}
                    {t.dashboard.minUnit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCustomTest(ct.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.discussions.deleteBtn}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-6 py-8 text-sm text-slate-500 text-center">
            {t.methodist.noPublishedTests}
          </p>
        )}
      </div>

      {/* Cohort Topic Mastery Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            {t.methodist.matrixTitle(teachers.length)}
          </h2>
          <span className="text-xs text-slate-500">{t.methodist.matrixSub}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">{t.methodist.colTeacher}</th>
                {ALL_TOPICS.map((topicKey) => (
                  <th key={topicKey} className="py-2.5 px-3 text-right">
                    {t.topicsShort[topicKey]}
                  </th>
                ))}
                <th className="py-2.5 px-5 text-right">{t.methodist.colAvg}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {teachers.map((p) => (
                <tr key={p.uid} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                    {p.displayName}
                  </td>
                  {ALL_TOPICS.map((topicKey) => {
                    const st = p.topicStats?.[topicKey];
                    const pct = st && st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
                    return (
                      <td
                        key={topicKey}
                        className={`py-2.5 px-3 font-mono tabular-nums text-right ${
                          pct === null
                            ? 'text-slate-300'
                            : pct >= 70
                              ? 'text-emerald-700 font-medium'
                              : pct >= 50
                                ? 'text-amber-700'
                                : 'text-red-700 font-semibold'
                        }`}
                      >
                        {pct !== null ? `${pct}%` : '—'}
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-5 font-mono tabular-nums font-semibold text-slate-900 text-right">
                    {p.avgScore}%
                  </td>
                </tr>
              ))}
              {teachers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                    {t.methodist.emptyMatrix}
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
