/**
 * The monthly contest. This is the only place to change when its date is known:
 *
 *   startsAt: '2027-05-31T10:00+05:00'   (year-month-day, T, time, +05:00 for Tashkent time)
 *
 * null means "not decided yet": the announcement then says the date will be published there.
 */
export const CONTEST: { startsAt: string | null } = {
  startsAt: null,
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The start in Tashkent time as "31.05.2027, 10:00". Null when no date is set, or a day after
 * the start, so that last month's date never stays on the site.
 */
export function contestStartLabel(startsAt: string | null, now: Date = new Date()): string | null {
  if (!startsAt) return null;
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) throw new Error(`Contest date is not valid: ${startsAt}`);
  if (now.getTime() > start.getTime() + DAY_MS) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(start);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')}, ${get('hour')}:${get('minute')}`;
}
