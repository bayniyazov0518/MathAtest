import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, RotateCcw } from 'lucide-react';
import type { CustomTest, TeacherProfile, TestCadence } from '../types';
import { allTestsInOrder, movedTo } from '../attestation/contentEdits';
import { useContentEdits } from '../attestation/editsStore';
import { getBuiltInTests } from '../data/mathQuestionBank';
import { useLanguage } from '../i18n/LanguageContext';
import {
  deleteTest,
  fetchTestQuestions,
  isPermissionError,
  saveCadence,
  saveContentEdit,
  saveTest,
  saveTestOrder,
} from '../services/manageService';
import { byOpening, phaseOf, questionCountOf } from '../utils/schedule';
import { ConfirmDelete } from './ConfirmDelete';
import { ScheduleNote } from './ScheduleNote';
import { TestEditor } from './TestEditor';

const CADENCES: TestCadence[] = ['daily', 'weekly', 'monthly', 'full'];

/** Makes tests, and changes, orders, schedules and deletes any of them, the app's own ones included. */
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

  const tests = useMemo(() => allTestsInOrder(customTests, lang, edits), [customTests, lang, edits]);
  const deleted = getBuiltInTests(lang).filter(
    (test) => edits[test.id]?.hidden && !tests.some((item) => item.id === test.id)
  );

  const listRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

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

  const move = async (test: CustomTest, neighbour: CustomTest) => {
    setMessage(null);
    try {
      await saveTestOrder(movedTo(tests.map((item) => item.id), test.id, neighbour.id));
    } catch (error) {
      console.error(error);
      setMessage({ ok: false, text: isPermissionError(error) ? m.errPermission : m.errSave });
    }
  };

  const changeCadence = (test: CustomTest, cadence: TestCadence) =>
    run(async () => {
      if (test.isBuiltIn) {
        // The app's own test becomes a saved copy under the same id, as when it is edited.
        const draft = { ...test, cadence, opensAt: null, closesAt: null };
        await saveTest(draft, profile.uid, { id: test.id });
      } else {
        await saveCadence(test, cadence);
      }
      // The form would save the old type over this one.
      if (editing?.id === test.id) openForm(null);
    }, m.errSave);

  return (
    <>
      <section ref={listRef} className="scroll-mt-20 bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex flex-col sm:flex-row items-start justify-between gap-x-4 gap-y-3">
          <div>
            <h2 className="text-sm font-extrabold text-heading">{m.testsTitle(tests.length)}</h2>
            <p className="text-xs text-muted mt-1 leading-relaxed max-w-2xl">{m.orderHint}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (editing) openForm(null);
              formRef.current?.scrollIntoView({ block: 'start' });
            }}
            className="btn btn-sm btn-primary shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {m.newTestBtn}
          </button>
        </div>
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
        {CADENCES.map((cadence) => {
          const group = byOpening(tests.filter((test) => test.cadence === cadence));
          const open = group.filter((test) => phaseOf(test) === 'open');
          return (
            <section key={cadence} aria-label={t.cadence[`${cadence}Long`]}>
              <h3 className="px-6 py-2 bg-page border-y border-line text-xs font-semibold text-secondary">
                {t.cadence[`${cadence}Long`]} ({group.length})
              </h3>
              {group.length === 0 && <p className="px-6 py-3.5 text-xs text-muted">{m.noneOfType}</p>}
              <ul className="divide-y divide-line">
                {group.map((test) => {
                  const place = open.indexOf(test);
                  return (
                    <li
                      key={test.id}
                      className="px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-x-4 gap-y-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-heading">{test.title}</p>
                        <p className="text-xs text-muted mt-0.5">
                          {questionCountOf(test)} {t.dashboard.questionsUnit} · {test.durationMin}{' '}
                          {t.dashboard.minUnit}
                          {test.isBuiltIn && ` · ${m.ownSource}`}
                        </p>
                        <ScheduleNote test={test} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 shrink-0">
                        {/* Tests not open yet stand by their opening time, so only open ones move. */}
                        {open.length > 1 && place >= 0 && (
                          <span className="inline-flex gap-1.5">
                            <MoveButton
                              up
                              label={`${m.moveUp}: ${test.title}`}
                              onClick={place > 0 ? () => move(test, open[place - 1]) : undefined}
                            />
                            <MoveButton
                              label={`${m.moveDown}: ${test.title}`}
                              onClick={place < open.length - 1 ? () => move(test, open[place + 1]) : undefined}
                            />
                          </span>
                        )}
                        <select
                          value={test.cadence}
                          disabled={busy}
                          onChange={(e) => changeCadence(test, e.target.value as TestCadence)}
                          aria-label={`${m.typeAria}: ${test.title}`}
                          className="max-w-36 px-2.5 py-1.5 text-xs border border-line-strong rounded-lg bg-surface text-secondary disabled:opacity-60"
                        >
                          {CADENCES.map((key) => (
                            <option key={key} value={key}>
                              {t.cadence[`${key}Long`]}
                            </option>
                          ))}
                        </select>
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
                  );
                })}
              </ul>
            </section>
          );
        })}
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

      <div ref={formRef} className="scroll-mt-20">
        <TestEditor
          key={formKey}
          profile={profile}
          editing={editing}
          onSaved={() => {
            setMessage({ ok: true, text: editing ? m.savedOk : t.methodist.publishedSuccess });
            openForm(null);
            listRef.current?.scrollIntoView({ block: 'start' });
          }}
          onCancel={() => openForm(null)}
        />
      </div>
    </>
  );
}

/** One step up or down. Without `onClick` the test is already at that end of its list. */
function MoveButton({ up, label, onClick }: { up?: boolean; label: string; onClick?: () => void }) {
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      // Not `disabled`: the button would lose the keyboard focus on reaching the end.
      aria-disabled={!onClick}
      aria-label={label}
      title={label}
      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-line text-secondary hover:bg-page hover:text-heading aria-disabled:opacity-35 aria-disabled:cursor-default"
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}
