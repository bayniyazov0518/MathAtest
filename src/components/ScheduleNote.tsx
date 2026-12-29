import type { CustomTest } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTashkent, phaseOf } from '../utils/schedule';

/** When a scheduled test opens or closes; nothing for the others. */
export function ScheduleNote({ test }: { test: CustomTest }) {
  const { t } = useLanguage();
  const m = t.manage;
  const phase = phaseOf(test);
  const closes = test.closesAt && formatTashkent(test.closesAt.toDate());
  const text =
    phase === 'upcoming'
      ? m.opens(formatTashkent(test.opensAt!.toDate()))
      : phase === 'closed'
        ? m.closed(closes!)
        : closes && m.closes(closes);
  if (!text) return null;
  return (
    <p className={`text-xs font-medium mt-1 ${phase === 'closed' ? 'text-muted' : 'text-warn'}`}>{text}</p>
  );
}
