import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** A delete button that asks once more, in place, before it does anything. */
export function ConfirmDelete({
  label,
  about,
  disabled,
  onConfirm,
}: {
  label?: string;
  /** What is deleted, for screen readers. */
  about: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const { t } = useLanguage();
  const m = t.manage;
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAsking(true)}
        aria-label={`${label ?? m.deleteBtn}: ${about}`}
        className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-bad hover:underline disabled:opacity-60 whitespace-nowrap"
      >
        <Trash2 className="w-3.5 h-3.5" />
        {label ?? m.deleteBtn}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" role="group" aria-label={m.confirmDelete}>
      <span className="text-heading">{m.confirmDelete}</span>
      <button
        type="button"
        autoFocus
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        className="py-1 font-semibold text-bad hover:underline whitespace-nowrap"
      >
        {m.confirmYes}
      </button>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="py-1 font-medium text-secondary hover:underline whitespace-nowrap"
      >
        {m.cancelBtn}
      </button>
    </span>
  );
}
