import { useEffect, useRef, useState } from 'react';
import { RotateCcw, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { deletePerson, fetchEmail, resetResults, setAdmin } from '../services/adminService';
import type { TeacherProfile } from '../types';

type Action = 'make' | 'remove' | 'reset' | 'delete';

interface AdminToolsProps {
  ownUid: string;
  profiles: TeacherProfile[];
  /** Only the main admin adds and removes admins; the database rules say the same. */
  isMainAdmin: boolean;
  onResultsReset: () => Promise<void>;
}

export function AdminTools({ ownUid, profiles, isMainAdmin, onResultsReset }: AdminToolsProps) {
  const { t } = useLanguage();
  const a = t.adminTools;
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState<{ action: Action; person: TeacherProfile } | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const wanted = search.trim().toLocaleLowerCase();
  const people = profiles
    .filter((p) => `${p.displayName} ${p.school}`.toLocaleLowerCase().includes(wanted))
    .sort(
      (x, y) =>
        Number(y.role === 'methodist') - Number(x.role === 'methodist') ||
        x.displayName.localeCompare(y.displayName)
    );

  const open = (action: Action, person: TeacherProfile) => {
    setDone(null);
    setPending({ action, person });
  };

  return (
    <section className="bg-surface border border-line rounded-xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-line space-y-3">
        <div>
          <h2 className="text-sm font-extrabold text-heading">{a.title}</h2>
          <p className="text-xs text-secondary mt-1 leading-relaxed">
            {isMainAdmin ? a.howToAdd : a.desc}
          </p>
        </div>
        <label className="block text-xs font-medium text-secondary">
          {a.searchLabel}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-1.5 block w-full max-w-md px-3.5 py-2 text-sm border border-line-strong rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
          />
        </label>
        <p role="status" className={done ? 'text-xs text-ok bg-ok-soft border border-ok-line rounded-lg px-3.5 py-2.5' : ''}>
          {done}
        </p>
      </div>

      <ul className="max-h-96 overflow-y-auto divide-y divide-line">
        {people.map((person) => {
          const isAdmin = person.role === 'methodist';
          const isMain = isMainAdmin && person.uid === ownUid;
          return (
            <li
              key={person.uid}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-heading">
                  {person.displayName}
                  {isAdmin && (
                    <span className="ml-2 px-2 py-0.5 text-[11px] font-semibold text-accent bg-accent-soft rounded-md whitespace-nowrap">
                      {isMain ? a.mainBadge : a.adminBadge}
                    </span>
                  )}
                </p>
                {person.school && <p className="text-xs text-muted">{person.school}</p>}
                <p className="text-xs text-muted tabular-nums">
                  {a.stats(person.testsCompleted, person.avgScore, person.weeklyPoints)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {isMainAdmin && !isMain && (
                  <button
                    type="button"
                    onClick={() => open(isAdmin ? 'remove' : 'make', person)}
                    className="btn btn-sm btn-outline"
                  >
                    {isAdmin ? <ShieldOff className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    {isAdmin ? a.removeAdminBtn : a.makeAdminBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => open('reset', person)}
                  className="btn btn-sm btn-outline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {a.resetBtn}
                </button>
                {!isAdmin && person.uid !== ownUid && (
                  <button
                    type="button"
                    onClick={() => open('delete', person)}
                    className="btn btn-sm btn-outline text-bad"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {a.deleteBtn}
                  </button>
                )}
              </div>
            </li>
          );
        })}
        {people.length === 0 && (
          <li className="px-6 py-8 text-sm text-muted text-center">{a.noneFound}</li>
        )}
      </ul>

      {pending && (
        <ConfirmDialog
          {...pending}
          onClose={() => setPending(null)}
          onDone={() => {
            const { action, person } = pending;
            setPending(null);
            const text = { make: a.made, remove: a.removed, reset: a.resetDone, delete: a.deleteDone }[action];
            setDone(text(person.displayName));
            // The work is done by now; a failed refresh of the list must not say otherwise.
            if (action === 'reset' || action === 'delete') onResultsReset().catch(() => undefined);
          }}
        />
      )}
    </section>
  );
}

function ConfirmDialog({
  action,
  person,
  onClose,
  onDone,
}: {
  action: Action;
  person: TeacherProfile;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useLanguage();
  const a = t.adminTools;
  const dialog = useRef<HTMLDialogElement>(null);
  /** undefined while loading */
  const [email, setEmail] = useState<string | null>();
  const [understood, setUnderstood] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => dialog.current?.showModal(), []);
  useEffect(() => {
    fetchEmail(person.uid).then(setEmail, () => setFailed(true));
  }, [person.uid]);

  const text = {
    make: { title: a.makeTitle, desc: a.makeDesc, button: a.makeAdminBtn },
    remove: { title: a.removeTitle, desc: a.removeDesc, button: a.removeAdminBtn },
    reset: { title: a.resetTitle, desc: a.resetDesc, button: a.resetBtn },
    delete: { title: a.deleteTitle, desc: a.deleteDesc, button: a.deleteBtn },
  }[action];
  const erases = action === 'reset' || action === 'delete';
  // Names are typed by their owners, so nobody becomes an admin before their address is shown.
  const allowed = action === 'make' ? Boolean(email) : erases ? understood : true;

  const confirm = async () => {
    setWorking(true);
    setFailed(false);
    try {
      if (action === 'reset') await resetResults(person);
      else if (action === 'delete') await deletePerson(person);
      else await setAdmin(person.uid, action === 'make');
    } catch {
      setFailed(true);
      setWorking(false);
      return;
    }
    onDone();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="admin-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!working) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md p-6 bg-surface text-secondary border border-line rounded-xl shadow-sm backdrop:bg-black/50"
    >
      <h2 id="admin-dialog-title" className="text-lg font-extrabold text-heading">
        {text.title}
      </h2>
      <div className="mt-3 px-3.5 py-2.5 bg-page border border-line rounded-lg text-sm">
        <p className="font-semibold text-heading">{person.displayName}</p>
        {person.school && <p className="text-xs text-muted">{person.school}</p>}
        <p className="text-xs text-secondary mt-1 break-all">
          {a.emailLabel}: {email === undefined ? (failed ? '—' : a.emailLoading) : (email ?? '—')}
        </p>
      </div>
      <p className="mt-3 text-sm leading-relaxed">{text.desc}</p>
      {action === 'make' && email === null && <p className="mt-3 text-sm text-bad">{a.noEmail}</p>}
      {erases && (
        <label className="mt-4 flex items-start gap-2.5 text-sm text-heading">
          <input
            type="checkbox"
            checked={understood}
            onChange={(e) => setUnderstood(e.target.checked)}
            className="mt-0.5 w-4 h-4 shrink-0"
          />
          {action === 'delete' ? a.deleteConfirm : a.resetConfirm}
        </label>
      )}
      {failed && (
        <p role="alert" className="mt-4 text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3 py-2">
          {a.failed}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} disabled={working} className="btn btn-sm btn-outline">
          {t.profileModal.cancelBtn}
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={!allowed || working}
          className={`btn btn-sm ${erases ? 'bg-bad-soft text-bad border-bad-line' : 'btn-primary'}`}
        >
          {working ? a.working : text.button}
        </button>
      </div>
    </dialog>
  );
}
