import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type {
  CustomTest,
  MathQuestion,
  MathTopic,
  TeacherProfile,
  TestCadence,
  TestTopicFilter,
} from '../types';
import type { QuestionBank } from '../attestation/bank';
import { applyEdits, starterQuestions } from '../attestation/contentEdits';
import { useContentEdits } from '../attestation/editsStore';
import { loadTestBanks } from '../attestation/loadBanks';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { pickableQuestions } from '../attestation/testBank';
import { ALL_TOPICS, starterSection } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import { isPermissionError, MAX_QUESTIONS, saveTest } from '../services/manageService';
import { fromTimeField, toTimeField } from '../utils/schedule';
import { MathPreview, MathText } from './MathText';
import { TestFigure } from './SolutionSteps';

/** Typed by the methodist, unlike the questions of the ready bank. */
const isTyped = (q: MathQuestion) => q.id.startsWith('custom_');

interface TestEditorProps {
  profile: TeacherProfile;
  /** The test to change, with its questions; null makes a new one. */
  editing: CustomTest | null;
  onSaved: () => void;
  onCancel: () => void;
}

/** The form for a new test, and for changing a published one. */
export function TestEditor({ profile, editing, onSaved, onCancel }: TestEditorProps) {
  const { lang, t } = useLanguage();
  const m = t.manage;
  const edits = useContentEdits();
  const [testBanks, setTestBanks] = useState<QuestionBank[]>([]);
  const [bankFailed, setBankFailed] = useState(false);
  useEffect(() => {
    loadTestBanks().then(setTestBanks, () => setBankFailed(true));
  }, []);
  const bank = useMemo(() => {
    const items = [
      ...starterQuestions(lang, edits)
        .filter((question) => !edits[question.id]?.hidden)
        .map((question) => ({ section: starterSection(question.id), question })),
      ...pickableQuestions(applyEdits(testBanks, edits), lang),
    ];
    return SECTION_IDS.flatMap((section) => items.filter((item) => item.section === section));
  }, [lang, testBanks, edits]);
  const [bankSection, setBankSection] = useState<SectionId | 'all'>('all');
  const bankSections = SECTION_IDS.map((id) => ({
    id,
    count: bank.filter((item) => item.section === id).length,
  })).filter((item) => item.count > 0);

  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [cadence, setCadence] = useState<TestCadence>(editing?.cadence ?? 'weekly');
  const [topic, setTopic] = useState<TestTopicFilter>(editing?.topic ?? 'all');
  const [durationMin, setDurationMin] = useState(editing?.durationMin ?? 15);
  const [opensAt, setOpensAt] = useState(() => toTimeField(editing?.opensAt?.toDate()));
  const [closesAt, setClosesAt] = useState(() => toTimeField(editing?.closesAt?.toDate()));
  const [questions, setQuestions] = useState<MathQuestion[]>(editing?.questions ?? []);

  // Inline custom question builder
  const [typingId, setTypingId] = useState<string | null>(null);
  const [qTopic, setQTopic] = useState<MathTopic>('algebra');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (editing) formRef.current?.scrollIntoView({ block: 'start' });
  }, []);

  const removeQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    if (typingId === id) clearTyping();
  };

  const toggleBankQuestion = (question: MathQuestion) => {
    if (questions.some((q) => q.id === question.id)) removeQuestion(question.id);
    else if (questions.length < MAX_QUESTIONS) setQuestions([...questions, question]);
  };

  const startTyping = (q: MathQuestion | null) => {
    setTypingId(q?.id ?? null);
    if (q) setQTopic(q.topic);
    setQPrompt(q?.prompt ?? '');
    setQOpt0(q?.options[0] ?? '');
    setQOpt1(q?.options[1] ?? '');
    setQOpt2(q?.options[2] ?? '');
    setQOpt3(q?.options[3] ?? '');
    setQCorrect(q?.correctIndex ?? 0);
    setQExplanation(q?.explanation ?? '');
  };
  const clearTyping = () => startTyping(null);

  const handleTypedQuestion = () => {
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
    if (!typingId && questions.length >= MAX_QUESTIONS) {
      setErrorMsg(m.chosenTitle(questions.length, MAX_QUESTIONS));
      return;
    }
    const typed: MathQuestion = {
      id: typingId ?? `custom_${Date.now()}`,
      topic: qTopic,
      difficulty: 'medium',
      prompt: qPrompt.trim(),
      options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
      correctIndex: qCorrect,
      explanation: qExplanation.trim() || t.methodist.defaultExplanation,
    };
    setQuestions((prev) =>
      typingId ? prev.map((q) => (q.id === typingId ? typed : q)) : [...prev, typed]
    );
    clearTyping();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (title.trim().length < 3) {
      setErrorMsg(t.methodist.errTitleLen);
      return;
    }
    if (questions.length === 0) {
      setErrorMsg(t.methodist.errNeedQuestion);
      return;
    }
    const opens = fromTimeField(opensAt);
    const closes = fromTimeField(closesAt);
    if (opens && closes && closes <= opens) {
      setErrorMsg(m.errSchedule);
      return;
    }
    // A finished test may still be corrected, as long as its closing time is left alone.
    if (closes && closes.getTime() <= Date.now() && closesAt !== toTimeField(editing?.closesAt?.toDate())) {
      setErrorMsg(m.errClosed);
      return;
    }

    setSaving(true);
    try {
      await saveTest(
        {
          title,
          description: description.trim() || t.methodist.defaultDesc,
          topic,
          cadence,
          durationMin,
          opensAt: opens,
          closesAt: closes,
          questions,
        },
        profile.uid,
        editing?.isBuiltIn ? { id: editing.id } : { saved: editing ?? undefined }
      );
      onSaved();
    } catch (err) {
      console.error('Test was not saved', err);
      setErrorMsg(isPermissionError(err) ? m.errPermission : m.errSave);
      setSaving(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSave}
      className="bg-surface border border-line rounded-xl shadow-sm p-6 space-y-6"
    >
      <div>
        <h2 className="text-base font-extrabold text-heading">{editing ? `${m.editTestTitle}: ${editing.title}` : t.methodist.builderTitle}</h2>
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
            <option value="monthly">{t.cadence.monthlyLong}</option>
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

      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              [m.opensAtLabel, opensAt, setOpensAt],
              [m.closesAtLabel, closesAt, setClosesAt],
            ] as const
          ).map(([label, value, setValue]) => (
            <label key={label} className="block text-xs font-medium text-secondary">
              {label}
              <input
                type="datetime-local"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2 text-sm font-normal border border-line-strong rounded-lg"
              />
            </label>
          ))}
        </div>
        <p className="text-xs text-muted leading-relaxed">{m.scheduleHint}</p>
        {cadence === 'monthly' && <p className="text-xs text-warn leading-relaxed">{m.contestHint}</p>}
      </div>

      {/* Add Custom Question Inline */}
      <div className="pt-5 border-t border-line space-y-3">
        <h3 className="text-sm font-extrabold text-heading">
          {t.methodist.customQHeading(questions.filter(isTyped).length)}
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
            onClick={handleTypedQuestion}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-heading bg-subtle hover:bg-line rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {typingId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {typingId ? m.saveQuestionBtn : t.methodist.addQBtn}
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

      {/* The questions of the test, in the order they are asked */}
      {questions.length > 0 && (
        <div className="pt-5 border-t border-line">
          <h3 className="text-sm font-extrabold text-heading mb-3">
            {m.chosenTitle(questions.length, MAX_QUESTIONS)}
          </h3>
          <ol className="max-h-80 overflow-y-auto border border-line rounded-lg divide-y divide-line">
            {questions.map((q, i) => (
              <li key={q.id} className="px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-start gap-x-4 gap-y-1">
                <span className="flex-1 min-w-0 basis-full sm:basis-0 text-xs text-heading whitespace-pre-line">
                  <span className="tabular-nums text-muted mr-1.5">{i + 1}.</span>
                  <MathText>{q.prompt}</MathText>
                </span>
                {isTyped(q) && (
                  <button
                    type="button"
                    onClick={() => startTyping(q)}
                    className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
                  >
                    {m.editBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  aria-label={`${m.removeBtn}: ${i + 1}`}
                  className="text-xs font-medium text-bad hover:underline whitespace-nowrap"
                >
                  {m.removeBtn}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Select from Question Bank */}
      <div className="pt-5 border-t border-line">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-heading">
            {t.methodist.bankHeading(questions.filter((q) => !isTyped(q)).length)}
          </h3>
          <span className="text-xs text-muted tabular-nums">
            {t.methodist.totalQCount(questions.length)}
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
            const checked = questions.some((item) => item.id === q.id);
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={checked}
                onClick={() => toggleBankQuestion(q)}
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
        <p role="alert" className="text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3.5 py-2.5">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        {editing && (
          <button type="button" onClick={onCancel} className="btn btn-outline">
            {m.cancelBtn}
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
        >
          {saving
            ? t.methodist.publishingBtn
            : editing
              ? m.saveTestBtn
              : t.methodist.publishTestBtn}
        </button>
      </div>
    </form>
  );
}
