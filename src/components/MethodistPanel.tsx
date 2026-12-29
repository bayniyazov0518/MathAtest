import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type {
  CustomTest,
  MathQuestion,
  MathTopic,
  TeacherProfile,
  TestCadence,
  TestTopicFilter,
} from '../types';
import { ALL_TOPICS, MATH_QUESTION_BANK, TOPIC_LABELS, TOPIC_SHORT_LABELS } from '../data/mathQuestionBank';
import { createCustomTest, deleteCustomTest } from '../services/firestoreService';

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
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cadence, setCadence] = useState<TestCadence>('weekly');
  const [topic, setTopic] = useState<TestTopicFilter>('all');
  const [durationMin, setDurationMin] = useState(15);
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>([
    MATH_QUESTION_BANK[0].id,
    MATH_QUESTION_BANK[6].id,
    MATH_QUESTION_BANK[12].id,
  ]);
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
      setErrorMsg('Jańa soraw teksti hám barlıq 4 juwap variantın toltırıń.');
      return;
    }
    const newQ: MathQuestion = {
      id: `custom_${Date.now()}`,
      topic: qTopic,
      difficulty: 'medium',
      prompt: qPrompt.trim(),
      options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
      correctIndex: qCorrect,
      explanation: qExplanation.trim() || 'Metodist tárepinen kirgizilgen soraw.',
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

    const bankSelected = MATH_QUESTION_BANK.filter((q) => selectedBankIds.includes(q.id));
    const allQuestions = [...customQuestions, ...bankSelected].slice(0, 30);

    if (title.trim().length < 3) {
      setErrorMsg('Test atı keminde 3 hárip bolıwı kerek.');
      return;
    }
    if (allQuestions.length === 0) {
      setErrorMsg('Keminde 1 soraw tańlań yamasa jańa soraw qosıń.');
      return;
    }

    setSaving(true);
    try {
      await createCustomTest({
        authorId: profile.uid,
        title,
        description:
          description.trim() || 'Metodist tárepinen atestaciya tayarlıǵı ushın dúzilgen test.',
        topic,
        cadence,
        durationMin,
        questions: allQuestions,
      });
      setTitle('');
      setDescription('');
      setCustomQuestions([]);
      setStatusMsg('Jańa atestaciya testi tabıslı járiyalandı hám barlıq muǵallimlerge ashıldı.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Testti saqlawda qátelik júz berdi.');
    } finally {
      setSaving(false);
    }
  };

  const teachers = profiles.filter((p) => p.role === 'teacher');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Metodist paneli</h1>
        <p className="text-sm text-slate-600 mt-1">
          25 muǵallim ushın jańa kúnlik yamasa háptelik atestaciya testlerin dúziw hám topar diagnostikasın basqarıw.
        </p>
      </div>

      {/* Create Custom Test Form */}
      <form
        onSubmit={handlePublishTest}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Jańa atestaciya testin jaratıw
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tayar bazadan sorawlar tańlań yamasa ózińizdiń jańa matematika esaplarıńızdı qosıń.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Test atı</label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mısalı: 2-hápte baqlaw: Stereometriya hám analiz"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Turi</label>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as TestCadence)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="daily">Kúnlik shınıǵıw</option>
              <option value="weekly">Háptelik baqlaw</option>
              <option value="full">Tolıq atestaciya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Waqıt (minut)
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
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Qısqasha túsindirme</label>
            <input
              type="text"
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qaysı temalar qamtılǵanı hám maqsetli ball haqqında..."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Tiykarǵı bólim</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as TestTopicFilter)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">Aralas (barlıq bólimler)</option>
              {ALL_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {TOPIC_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Add Custom Question Inline */}
        <div className="pt-5 border-t border-slate-200 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Óz sorawıńızdı qosıw (qálew boyınsha · qosılǵan: {customQuestions.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="Soraw teksti (mısalı: 2x² − 8 = 0 teńlemeniń túbirlerin tabıń)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <select
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value as MathTopic)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {ALL_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {TOPIC_SHORT_LABELS[t]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={qOpt0}
              onChange={(e) => setQOpt0(e.target.value)}
              placeholder="A variantı"
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt1}
              onChange={(e) => setQOpt1(e.target.value)}
              placeholder="B variantı"
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt2}
              onChange={(e) => setQOpt2(e.target.value)}
              placeholder="C variantı"
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={qOpt3}
              onChange={(e) => setQOpt3(e.target.value)}
              placeholder="D variantı"
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={qCorrect}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value={0}>Durıs juwap: A</option>
              <option value={1}>Durıs juwap: B</option>
              <option value={2}>Durıs juwap: C</option>
              <option value={3}>Durıs juwap: D</option>
            </select>
            <input
              type="text"
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              placeholder="Sheshimi (qısqasha túsindirme)"
              className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddCustomQuestion}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Sorawdı qosıw
            </button>
          </div>
        </div>

        {/* Select from Question Bank */}
        <div className="pt-5 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Tayar bazadan sorawlar tańlaw ({selectedBankIds.length} tańlandı)
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Jámi test sorawları: {customQuestions.length + selectedBankIds.length} / 30
            </span>
          </div>
          <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
            {MATH_QUESTION_BANK.map((q) => {
              const checked = selectedBankIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleBankQuestion(q.id)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors ${
                    checked ? 'bg-[#0F4C81]/[0.05]' : 'hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#0F4C81] border-[#0F4C81] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-slate-500 mr-2">
                      {TOPIC_SHORT_LABELS[q.topic]}
                    </span>
                    <span className="text-xs text-slate-800">{q.prompt}</span>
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
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {saving ? 'Járiyalanbaqta...' : 'Testti toparǵa járiyalaw'}
          </button>
        </div>
      </form>

      {/* Published Custom Tests List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Metodist járiyalaǵan testler ({customTests.length})
          </h2>
        </div>
        {customTests.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {customTests.map((t) => (
              <div
                key={t.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{t.title}</p>
                  <p className="text-xs text-slate-500">
                    {t.cadence === 'daily'
                      ? 'Kúnlik'
                      : t.cadence === 'weekly'
                        ? 'Háptelik'
                        : 'Tolıq'}{' '}
                    · {t.questions.length} soraw · {t.durationMin} min
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCustomTest(t.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Óshiriw
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-6 py-8 text-sm text-slate-500 text-center">
            Házirshe jeke járiyalanǵan test joq. Joqarıdaǵı forma arqalı birinshi háptelik testti qosıń.
          </p>
        )}
      </div>

      {/* Cohort Topic Mastery Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Muǵallimlerdiń 6 bólim boyınsha diagnostika matricası ({teachers.length} / 25)
          </h2>
          <span className="text-xs text-slate-500">Durıs juwaplar (%)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Muǵallim</th>
                {ALL_TOPICS.map((t) => (
                  <th key={t} className="py-2.5 px-3 text-right">
                    {TOPIC_SHORT_LABELS[t]}
                  </th>
                ))}
                <th className="py-2.5 px-5 text-right">Ortasha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {teachers.map((p) => (
                <tr key={p.uid} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                    {p.displayName}
                  </td>
                  {ALL_TOPICS.map((t) => {
                    const st = p.topicStats?.[t];
                    const pct = st && st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
                    return (
                      <td
                        key={t}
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
                    Muǵallimler qosılǵannan keyin matricada kórinedi.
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
