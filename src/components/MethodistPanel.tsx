import { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type {
  CustomTest,
  MathQuestion,
  MathTopic,
  TeacherProfile,
  TestCadence,
  TestTopicFilter,
} from '../types';
import type { QuestionBank } from '../attestation/bank';
import { loadTestBanks } from '../attestation/loadBanks';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { pickableQuestions } from '../attestation/testBank';
import { ALL_TOPICS, getMathQuestionBank, starterSection } from '../data/mathQuestionBank';
import { createCustomTest, deleteCustomTest } from '../services/firestoreService';
import { useLanguage } from '../i18n/LanguageContext';
import { AdminTools } from './AdminTools';
import { MathPreview, MathText } from './MathText';
import { TestFigure } from './SolutionSteps';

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
  const { lang, t } = useLanguage();
  const [testBanks, setTestBanks] = useState<QuestionBank[]>([]);
  const [bankFailed, setBankFailed] = useState(false);
  useEffect(() => {
    loadTestBanks().then(setTestBanks, () => setBankFailed(true));
  }, []);
  const bank = useMemo(() => {
    const items = [
      ...getMathQuestionBank(lang).map((question) => ({ section: starterSection(question.id), question })),
      ...pickableQuestions(testBanks, lang),
    ];
    return SECTION_IDS.flatMap((section) => items.filter((item) => item.section === section));
  }, [lang, testBanks]);
  const [bankSection, setBankSection] = useState<SectionId | 'all'>('all');
  const bankSections = SECTION_IDS.map((id) => ({
    id,
    count: bank.filter((item) => item.section === id).length,
  })).filter((item) => item.count > 0);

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

    const bankSelected = bank
      .filter((item) => selectedBankIds.includes(item.question.id))
      .map((item) => item.question);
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
        <h1 className="text-[1.68rem] leading-tight font-extrabold text-heading tracking-tight">{t.methodist.title}</h1>
        <p className="text-sm text-secondary mt-1">{t.methodist.subtitle}</p>
      </div>

      {/* Create Custom Test Form */}
      <form
        onSubmit={handlePublishTest}
        className="bg-surface border border-line rounded-xl shadow-sm p-6 space-y-6"
      >
        <div>
          <h2 className="text-base font-extrabold text-heading">{t.methodist.builderTitle}</h2>
          <p className="text-xs text-muted mt-0.5">{t.methodist.builderDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.methodist.testTitleLabel}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.methodist.testTitlePlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.methodist.typeLabel}
            </label>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as TestCadence)}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg bg-surface"
            >
              <option value="daily">{t.cadence.dailyLong}</option>
              <option value="weekly">{t.cadence.weeklyLong}</option>
              <option value="full">{t.cadence.fullLong}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.methodist.durationLabel}
            </label>
            <input
              type="number"
              min={2}
              max={180}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value) || 15)}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.methodist.descLabel}
            </label>
            <input
              type="text"
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.methodist.descPlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.methodist.mainTopicLabel}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as TestTopicFilter)}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg bg-surface"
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
        <div className="pt-5 border-t border-line space-y-3">
          <h3 className="text-sm font-extrabold text-heading">
            {t.methodist.customQHeading(customQuestions.length)}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder={t.methodist.qPromptPlaceholder}
                className="w-full px-3 py-2 text-sm border border-line-strong rounded-lg"
              />
            </div>
            <select
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value as MathTopic)}
              className="px-3 py-2 text-sm border border-line-strong rounded-lg bg-surface"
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
              className="px-3 py-1.5 text-sm border border-line-strong rounded-lg"
            />
            <input
              type="text"
              value={qOpt1}
              onChange={(e) => setQOpt1(e.target.value)}
              placeholder={t.methodist.optPlaceholders[1]}
              className="px-3 py-1.5 text-sm border border-line-strong rounded-lg"
            />
            <input
              type="text"
              value={qOpt2}
              onChange={(e) => setQOpt2(e.target.value)}
              placeholder={t.methodist.optPlaceholders[2]}
              className="px-3 py-1.5 text-sm border border-line-strong rounded-lg"
            />
            <input
              type="text"
              value={qOpt3}
              onChange={(e) => setQOpt3(e.target.value)}
              placeholder={t.methodist.optPlaceholders[3]}
              className="px-3 py-1.5 text-sm border border-line-strong rounded-lg"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={qCorrect}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              className="px-3 py-1.5 text-sm border border-line-strong rounded-lg bg-surface"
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
              className="flex-1 min-w-0 px-3 py-1.5 text-sm border border-line-strong rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddCustomQuestion}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-heading bg-subtle hover:bg-line rounded-lg transition-colors whitespace-nowrap shrink-0"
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
        <div className="pt-5 border-t border-line">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-heading">
              {t.methodist.bankHeading(selectedBankIds.length)}
            </h3>
            <span className="text-xs text-muted tabular-nums">
              {t.methodist.totalQCount(customQuestions.length + selectedBankIds.length)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {[{ id: 'all' as const, count: bank.length }, ...bankSections].map(({ id, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={bankSection === id}
                onClick={() => setBankSection(id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  bankSection === id
                    ? 'bg-accent border-accent text-white'
                    : 'bg-surface border-line-strong text-secondary hover:bg-page'
                }`}
              >
                {id === 'all' ? t.discussions.allFilter : t.diagnostic.sections[id]}{' '}
                <span className="tabular-nums opacity-80">{count}</span>
              </button>
            ))}
          </div>
          {bankFailed && <p className="text-xs text-bad mb-3">{t.methodist.bankLoadError}</p>}
          <div className="max-h-96 overflow-y-auto border border-line rounded-lg divide-y divide-line">
            {bank.filter((item) => bankSection === 'all' || item.section === bankSection).map(({ section, question: q }) => {
              const checked = selectedBankIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleBankQuestion(q.id)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors ${
                    checked ? 'bg-accent-soft' : 'hover:bg-page'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-accent border-accent text-white'
                        : 'border-line-strong bg-surface'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    {bankSection === 'all' && (
                      <span className="text-[11px] font-medium text-muted mr-2">
                        {t.diagnostic.sections[section]}
                      </span>
                    )}
                    <span className="text-xs text-heading whitespace-pre-line"><MathText>{q.prompt}</MathText></span>
                    {q.figure && (
                      <div className="mt-3 max-w-56">
                        <TestFigure figure={q.figure} />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="text-xs text-ok bg-ok-soft border border-ok-line rounded-lg px-3.5 py-2.5">
            {statusMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {saving ? t.methodist.publishingBtn : t.methodist.publishTestBtn}
          </button>
        </div>
      </form>

      {/* Published Custom Tests List */}
      <div className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-line">
          <h2 className="text-sm font-extrabold text-heading">
            {t.methodist.publishedTestsTitle(customTests.length)}
          </h2>
        </div>
        {customTests.length > 0 ? (
          <div className="divide-y divide-line">
            {customTests.map((ct) => (
              <div
                key={ct.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-page"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-heading truncate">{ct.title}</p>
                  <p className="text-xs text-muted">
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
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-bad hover:underline whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.discussions.deleteBtn}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-6 py-8 text-sm text-muted text-center">
            {t.methodist.noPublishedTests}
          </p>
        )}
      </div>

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
