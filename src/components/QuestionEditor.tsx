import { useState } from 'react';
import type { BankQuestion, Localized } from '../attestation/bank';
import { editOf, isUsable, withEdit, type ContentEdit, type QuestionEdit } from '../attestation/contentEdits';
import { localize } from '../attestation/bank';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguage } from '../i18n/types';
import { isPermissionError } from '../services/manageService';
import { MathPreview } from './MathText';
import { StatementFigure } from './SolutionSteps';

const LANGS: AppLanguage[] = ['kaa', 'uz', 'ru'];

const replaced = <T,>(list: T[], index: number, value: T) =>
  list.map((item, i) => (i === index ? value : item));

/** Changes the texts of one of the app's own questions, language by language. */
export function QuestionEditor({
  question,
  original,
  changed,
  onSave,
  onClose,
}: {
  question: BankQuestion;
  original: BankQuestion;
  /** An admin has already changed it, so the original can be brought back. */
  changed: boolean;
  /** null brings back the original. */
  onSave: (edit: ContentEdit | null) => Promise<void>;
  onClose: () => void;
}) {
  const { t, lang } = useLanguage();
  const m = t.manage;
  const [tab, setTab] = useState<AppLanguage>(lang);
  const [edit, setEdit] = useState<QuestionEdit>(() => editOf(question));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fields: { label: string; value: Localized; long?: boolean; put: (value: Localized) => QuestionEdit }[] = [
    { label: m.promptField, value: edit.prompt, long: true, put: (prompt) => ({ ...edit, prompt }) },
  ];
  if (edit.correct) {
    fields.push({ label: m.correctField, value: edit.correct, put: (correct) => ({ ...edit, correct }) });
  }
  edit.wrong?.forEach((value, i, list) =>
    fields.push({ label: m.wrongField(i + 1), value, put: (next) => ({ ...edit, wrong: replaced(list, i, next) }) })
  );
  edit.pairs?.forEach((pair, i, list) =>
    fields.push(
      { label: m.leftField(i + 1), value: pair.left, put: (left) => ({ ...edit, pairs: replaced(list, i, { ...pair, left }) }) },
      { label: m.rightField(i + 1), value: pair.right, put: (right) => ({ ...edit, pairs: replaced(list, i, { ...pair, right }) }) }
    )
  );
  edit.extra?.forEach((value, i, list) =>
    fields.push({ label: m.extraField(i + 1), value, put: (next) => ({ ...edit, extra: replaced(list, i, next) }) })
  );
  edit.steps?.forEach((value, i, list) =>
    fields.push({ label: m.stepField(i + 1), value, put: (next) => ({ ...edit, steps: replaced(list, i, next) }) })
  );
  fields.push({ label: m.solutionField, value: edit.solution, long: true, put: (solution) => ({ ...edit, solution }) });

  const store = async (next: QuestionEdit | null) => {
    setSaving(true);
    setError(null);
    try {
      await onSave(next && { hidden: false, question: next });
      onClose();
    } catch (err) {
      console.error(err);
      setError(isPermissionError(err) ? m.errPermission : m.errSave);
      setSaving(false);
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUsable(withEdit(original, { hidden: false, question: edit }))) void store(edit);
    else setError(m.errQuestion);
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LANGS.map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={tab === code}
            onClick={() => setTab(code)}
            className={`btn btn-sm ${tab === code ? 'btn-primary' : 'btn-outline'}`}
          >
            {m.langNames[code]}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">{m.langNote}</p>
      <StatementFigure question={original} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(({ label, value, long, put }) => {
          const text = localize(value, tab);
          // A formula shared by all languages stays shared.
          const change = (next: string) =>
            setEdit(put(typeof value === 'string' ? next : { ...value, [tab]: next }));
          return (
            <div key={label} className={long ? 'md:col-span-2' : ''}>
              <label className="block text-xs font-medium text-secondary">
                {label}
                <textarea
                  rows={long ? 4 : 1}
                  value={text}
                  onChange={(e) => change(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2 text-sm font-normal border border-line-strong rounded-lg"
                />
              </label>
              <MathPreview label={t.discussions.formulaPreview} text={text} />
            </div>
          );
        })}
      </div>
      {original.solutionSteps && (
        <label className="flex items-start gap-2.5 text-xs text-secondary">
          <input
            type="checkbox"
            checked={!edit.stepsHidden}
            onChange={(e) => {
              const { stepsHidden: _, ...rest } = edit;
              setEdit(e.target.checked ? rest : { ...rest, stepsHidden: true });
            }}
            className="mt-0.5"
          />
          {m.showSteps}
        </label>
      )}
      {error && (
        <p role="alert" className="text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className="btn btn-sm btn-primary">
          {m.saveQuestionBtn}
        </button>
        <button type="button" disabled={saving} onClick={onClose} className="btn btn-sm btn-outline">
          {m.cancelBtn}
        </button>
        {changed && (
          <button type="button" disabled={saving} onClick={() => store(null)} className="btn btn-sm btn-outline">
            {m.originalBtn}
          </button>
        )}
      </div>
    </form>
  );
}
