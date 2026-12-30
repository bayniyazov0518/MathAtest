import { useMemo, useState } from 'react';
import { Pencil, RotateCcw } from 'lucide-react';
import type { CustomTest, TeacherProfile } from '../types';
import { builtInTests } from '../attestation/contentEdits';
import { useContentEdits } from '../attestation/editsStore';
import { getBuiltInTests } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import {
  deleteTest,
  fetchTestQuestions,
  isPermissionError,
  saveContentEdit,
} from '../services/manageService';
import { byOpening, questionCountOf } from '../utils/schedule';
import { ConfirmDelete } from './ConfirmDelete';
import { ScheduleNote } from './ScheduleNote';
import { TestEditor } from './TestEditor';

/** Makes tests, and changes, schedules and deletes any of them, the app's own ones included. */
export function TestManager({
  profile,
  customTests,
}: {
  profile: TeacherProfile;
  customTests: CustomTest[];
}) {
  const { lang, t } = useLanguage();
  const m = t.manage;
  const edits = useContentEdits();
  const [editing, setEditing] = useState<CustomTest | null>(null);
  // A new key empties the form.
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const tests = useMemo(() => {
    const changed = new Set(customTests.map((test) => test.id));
    return [...customTests, ...builtInTests(lang, edits).filter((test) => !changed.has(test.id))];
  }, [customTests, lang, edits]);
  const deleted = getBuiltInTests(lang).filter(
    (test) => edits[test.id]?.hidden && !tests.some((item) => item.id === test.id)
  );

  const openForm = (test: CustomTest | null) => {
    setEditing(test);
    setFormKey((key) => key + 1);
  };

  const run = async (action: () => Promise<void>, failed: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (error) {
      console.error(error);
      setMessage({ ok: false, text: isPermissionError(error) ? m.errPermission : failed });
    } finally {
      setBusy(false);
    }
  };

  const edit = (test: CustomTest) =>
    run(async () => {
      const questions = test.opensAt ? await fetchTestQuestions(test.id) : test.questions;
      openForm({ ...test, questions });
    }, m.errLoad);

  const remove = (test: CustomTest) =>
    run(async () => {
      // Hidden first: otherwise deleting the changed copy would bring the original back.
      const own = getBuiltInTests(lang).some((item) => item.id === test.id);
      if (own) await saveContentEdit(test.id, { hidden: true });
      if (!test.isBuiltIn) await deleteTest(test);
      if (editing?.id === test.id) openForm(null);
    }, m.errSave);

  return (
    <>
      <TestEditor
        key={formKey}
        profile={profile}
        editing={editing}
        onSaved={() => {
          setMessage({ ok: true, text: editing ? m.savedOk : t.methodist.publishedSuccess });
          openForm(null);
        }}
        onCancel={() => openForm(null)}
      />

      <section className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <h2 className="px-6 py-4 border-b border-line text-sm font-extrabold text-heading">
          {m.testsTitle(tests.length)}
        </h2>
        {message && (
          <p
            role={message.ok ? 'status' : 'alert'}
            className={`mx-6 mt-4 text-xs rounded-lg border px-3.5 py-2.5 ${
              message.ok ? 'text-ok bg-ok-soft border-ok-line' : 'text-bad bg-bad-soft border-bad-line'
            }`}
          >
            {message.text}
          </p>
        )}
        <ul className="divide-y divide-line">
          {byOpening(tests).map((test) => (
            <li
              key={test.id}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-x-4 gap-y-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-heading">{test.title}</p>
                <p className="text-xs text-muted mt-0.5">
                  {t.cadence[`${test.cadence}Long`]} · {questionCountOf(test)} {t.dashboard.questionsUnit} ·{' '}
                  {test.durationMin} {t.dashboard.minUnit}
                  {test.isBuiltIn && ` · ${m.ownSource}`}
                </p>
                <ScheduleNote test={test} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => edit(test)}
                  aria-label={`${m.editBtn}: ${test.title}`}
                  className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-accent-ink hover:underline disabled:opacity-60 whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {m.editBtn}
                </button>
                <ConfirmDelete about={test.title} disabled={busy} onConfirm={() => remove(test)} />
              </div>
            </li>
          ))}
        </ul>
        {tests.length === 0 && (
          <p className="px-6 py-8 text-sm text-muted text-center">{t.methodist.noPublishedTests}</p>
        )}
        {deleted.length > 0 && (
          <div className="px-6 py-4 border-t border-line bg-page">
            <h3 className="text-xs font-semibold text-secondary">{m.deletedTitle}</h3>
            <ul className="mt-2 space-y-1.5">
              {deleted.map((test) => (
                <li key={test.id} className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-xs text-muted">{test.title}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => saveContentEdit(test.id, null), m.errSave)}
                    aria-label={`${m.restoreBtn}: ${test.title}`}
                    className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-accent-ink hover:underline disabled:opacity-60 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {m.restoreBtn}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
