import { useState } from 'react';
import { Lock, Upload } from 'lucide-react';
import { localize, type QuestionBank } from '../attestation/bank';
import { parseTestBanks } from '../attestation/bankImport';
import { applyEdits } from '../attestation/contentEdits';
import { publishedQuestions } from '../attestation/testBank';
import type { TestBanks } from '../attestation/testBanksStore';
import { useLanguage } from '../i18n/LanguageContext';
import { isPermissionError } from '../services/manageService';
import { importTestBanks, refreshPublishedTests } from '../services/testBankService';

/** What is in the admins' own bank, and adding a file to it. */
export function TestBankImport({
  stored,
  files,
}: {
  stored: TestBanks;
  /** The public banks; a new one must not repeat their question ids. */
  files: QuestionBank[] | undefined;
}) {
  const { lang, t } = useLanguage();
  const m = t.manage;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const add = async (file: File) => {
    setBusy(true);
    setMessage(null);
    let banks: QuestionBank[];
    try {
      banks = parseTestBanks(await file.text(), [...(files ?? []), ...stored.banks]);
    } catch (error) {
      console.error('The file is not a usable test bank', error);
      setMessage({ ok: false, text: m.bankFileError });
      setBusy(false);
      return;
    }
    try {
      await importTestBanks(banks);
      await refreshPublishedTests(publishedQuestions(applyEdits(banks, stored.edits)));
      setMessage({ ok: true, text: m.bankAdded(banks.reduce((sum, bank) => sum + bank.questions.length, 0)) });
    } catch (error) {
      console.error(error);
      setMessage({ ok: false, text: isPermissionError(error) ? m.errPermission : m.errSave });
    }
    setBusy(false);
  };

  const ready = stored.state === 'ready';
  return (
    <div className="border border-line rounded-lg px-4 py-3.5 space-y-3">
      <p className="flex items-start gap-2 text-xs text-secondary leading-relaxed">
        <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        {m.bankPrivate}
      </p>
      {stored.state === 'loading' && <p role="status" className="text-xs text-muted">{t.diagnostic.loading}</p>}
      {stored.state === 'denied' && <p role="alert" className="text-xs text-bad">{m.bankDenied}</p>}
      {stored.state === 'failed' && <p role="alert" className="text-xs text-bad">{t.methodist.bankLoadError}</p>}
      {ready && stored.banks.length === 0 && <p className="text-xs text-warn">{m.bankEmpty}</p>}
      {ready && stored.banks.length > 0 && (
        <ul className="text-xs text-heading space-y-0.5">
          {stored.banks.map((bank) => (
            <li key={bank.id}>
              {localize(bank.title, lang)}{' '}
              <span className="text-muted tabular-nums">({bank.questions.length})</span>
            </li>
          ))}
        </ul>
      )}
      {ready && files && (
        <label
          className={`btn btn-sm btn-outline cursor-pointer focus-within:ring-2 focus-within:ring-accent-soft ${busy ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <Upload className="w-3.5 h-3.5" />
          {busy ? m.bankAdding : m.bankAddBtn}
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void add(file);
            }}
          />
        </label>
      )}
      {message && (
        <p role={message.ok ? 'status' : 'alert'} className={`text-xs ${message.ok ? 'text-ok' : 'text-bad'}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
