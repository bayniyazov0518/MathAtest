import { useEffect, useMemo, useState } from 'react';
import { Pencil, RotateCcw } from 'lucide-react';
import { bankUse, localize, type BankQuestion, type BankUse, type QuestionBank } from '../attestation/bank';
import { applyEdits, type ContentEdit } from '../attestation/contentEdits';
import { useContentEdits } from '../attestation/editsStore';
import { loadOriginalBanks } from '../attestation/loadBanks';
import type { StagePlans } from '../attestation/practice';
import { SECTION_IDS, type SectionId } from '../attestation/spec2026';
import { publishedQuestions } from '../attestation/testBank';
import { useTestBanks } from '../attestation/testBanksStore';
import stagePlans from '../attestation/stages.json';
import { useLanguage } from '../i18n/LanguageContext';
import { isPermissionError, saveContentEdit, setHidden } from '../services/manageService';
import { refreshPublishedTests, saveBankEdits } from '../services/testBankService';
import { ConfirmDelete } from './ConfirmDelete';
import { MathText } from './MathText';
import { QuestionEditor } from './QuestionEditor';
import { TestBankImport } from './TestBankImport';

const PLACES: BankUse[] = ['practice', 'diagnostic', 'tests'];
const PAGE = 25;
const FIELD = 'mt-1.5 w-full px-3.5 py-2 text-sm font-normal border border-line-strong rounded-lg bg-surface';

/** Changes and deletes the questions that are part of the app: every task, not only the tests. */
export function QuestionManager() {
  const { lang, t } = useLanguage();
  const m = t.manage;
  const publicEdits = useContentEdits();
  const testBanks = useTestBanks();
  const [files, setFiles] = useState<QuestionBank[]>();
  const [failed, setFailed] = useState(false);
  const [place, setPlace] = useState<BankUse>('practice');
  const [section, setSection] = useState<SectionId>(SECTION_IDS[0]);
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setFailed(false);
    loadOriginalBanks().then(setFiles, () => setFailed(true));
  };
  useEffect(load, []);
  useEffect(() => setLimit(PAGE), [place, section, search]);

  const isTestBank = place === 'tests';
  const original = isTestBank ? testBanks.banks : files;
  const edits = isTestBank ? testBanks.edits : publicEdits;
  const questions = useMemo(
    () =>
      applyEdits(original ?? [], edits)
        .filter((bank) => bankUse(bank) === place)
        .flatMap((bank) => bank.questions),
    [original, edits, place]
  );
  const originals = useMemo(
    () => new Map((original ?? []).flatMap((bank) => bank.questions).map((q) => [q.id, q])),
    [original]
  );

  const wanted = search.trim().toLowerCase();
  const found = wanted
    ? questions.filter((q) => localize(q.prompt, lang).toLowerCase().includes(wanted))
    : questions.filter((q) => q.section === section);

  // Practice questions are shown task by task, as teachers get them.
  const plan = place === 'practice' && !wanted ? (stagePlans as StagePlans)[section] : undefined;
  const groups = plan
    ? plan.map((ids, i) => ({
        title: t.practice.task(i + 1),
        questions: ids.flatMap((id) => found.find((q) => q.id === id) ?? []),
      }))
    : [{ title: '', questions: found.slice(0, limit) }];

  const bankOf = (q: BankQuestion) =>
    testBanks.banks.find((bank) => bank.questions.some((item) => item.id === q.id))!;

  // Texts and deletions of the test bank stay with the bank: `contentEdits` is open to everyone.
  const hideInBanks = async (list: BankQuestion[], hidden: boolean) => {
    for (const q of list) {
      const question = edits[q.id]?.question;
      const edit = hidden || question ? { hidden, ...(question && { question }) } : null;
      await saveBankEdits(bankOf(q).id, { [q.id]: edit });
    }
  };

  const saveEdit = async (q: BankQuestion, edit: ContentEdit | null) => {
    if (!isTestBank) return saveContentEdit(q.id, edit);
    const bank = bankOf(q);
    await saveBankEdits(bank.id, { [q.id]: edit });
    const only = { ...bank, questions: bank.questions.filter((item) => item.id === q.id) };
    await refreshPublishedTests(publishedQuestions(applyEdits([only], edit ? { [q.id]: edit } : {})));
  };

  const hide = async (list: BankQuestion[], hidden: boolean) => {
    setBusy(true);
    setError(null);
    try {
      if (isTestBank) await hideInBanks(list, hidden);
      else await setHidden(list.map((q) => q.id), hidden, edits);
    } catch (err) {
      console.error(err);
      setError(isPermissionError(err) ? m.errPermission : m.errSave);
    } finally {
      setBusy(false);
    }
  };

  const restoreButton = (list: BankQuestion[], label: string, about: string) => (
    <button
      type="button"
      disabled={busy}
      onClick={() => hide(list, false)}
      aria-label={`${label}: ${about}`}
      className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-accent-ink hover:underline disabled:opacity-60 whitespace-nowrap"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      {label}
    </button>
  );

  return (
    <section className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b border-line space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-heading">{m.questionsTitle}</h2>
          <p className="text-xs text-muted mt-0.5">{m.questionsDesc}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block text-xs font-medium text-secondary">
            {m.placeLabel}
            <select value={place} onChange={(e) => setPlace(e.target.value as BankUse)} className={FIELD}>
              {PLACES.map((id) => (
                <option key={id} value={id}>
                  {m.places[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-secondary">
            {m.sectionLabel}
            <select
              value={section}
              disabled={Boolean(wanted)}
              onChange={(e) => setSection(e.target.value as SectionId)}
              className={`${FIELD} disabled:opacity-60`}
            >
              {SECTION_IDS.map((id) => (
                <option key={id} value={id}>
                  {t.diagnostic.sections[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-secondary">
            {m.searchLabel}
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className={FIELD} />
          </label>
        </div>
        {place === 'diagnostic' && <p className="text-xs text-muted">{m.diagnosticHint}</p>}
        {isTestBank && <TestBankImport stored={testBanks} files={files} />}
        {error && (
          <p role="alert" className="text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}
      </div>

      {isTestBank && testBanks.state !== 'ready' ? null : !original ? (
        <div className="px-6 py-8 text-sm text-muted text-center" role="status">
          {failed ? t.diagnostic.loadError : t.diagnostic.loading}{' '}
          {failed && (
            <button type="button" onClick={load} className="font-semibold text-accent-ink hover:underline">
              {t.diagnostic.retryLoadBtn}
            </button>
          )}
        </div>
      ) : found.length === 0 ? (
        <p className="px-6 py-8 text-sm text-muted text-center">{m.notFound}</p>
      ) : (
        groups.map((group) => (
          <div key={group.title} className="border-b border-line last:border-b-0">
            {group.title && (
              <div className="px-6 py-2.5 bg-page border-b border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <h3 className="text-xs font-semibold text-heading">{group.title}</h3>
                {group.questions.every((q) => q.hidden) ? (
                  restoreButton(group.questions, m.restoreTaskBtn, group.title)
                ) : (
                  <ConfirmDelete
                    label={m.deleteTaskBtn}
                    about={group.title}
                    disabled={busy}
                    onConfirm={() => hide(group.questions, true)}
                  />
                )}
              </div>
            )}
            <ul className="divide-y divide-line">
              {group.questions.map((q) => {
                const prompt = localize(q.prompt, lang);
                if (editingId === q.id) {
                  return (
                    <li key={q.id} className="px-6 py-5">
                      <QuestionEditor
                        question={q}
                        original={originals.get(q.id)!}
                        changed={Boolean(edits[q.id]?.question)}
                        onSave={(edit) => saveEdit(q, edit)}
                        onClose={() => setEditingId(null)}
                      />
                    </li>
                  );
                }
                return (
                  <li
                    key={q.id}
                    className="px-6 py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-x-6 gap-y-1.5"
                  >
                    <div className="min-w-0 text-xs leading-relaxed">
                      <p className={`whitespace-pre-line ${q.hidden ? 'text-muted' : 'text-heading'}`}>
                        <MathText>{prompt}</MathText>
                      </p>
                      {(q.hidden || edits[q.id]?.question) && (
                        <p className={`mt-0.5 font-medium ${q.hidden ? 'text-bad' : 'text-accent-ink'}`}>
                          {q.hidden ? m.deletedTag : m.editedTag}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
                      {q.hidden ? (
                        restoreButton([q], m.restoreBtn, prompt)
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingId(q.id)}
                            aria-label={`${m.editBtn}: ${prompt}`}
                            className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            {m.editBtn}
                          </button>
                          <ConfirmDelete about={prompt} disabled={busy} onConfirm={() => hide([q], true)} />
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
      {!plan && found.length > limit && (
        <div className="px-6 py-4 border-t border-line text-center">
          <button type="button" onClick={() => setLimit(limit + PAGE)} className="btn btn-sm btn-outline">
            {m.moreBtn(found.length - limit)}
          </button>
        </div>
      )}
    </section>
  );
}
