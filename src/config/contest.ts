/**
 * The monthly contest. This is the only place to change its date:
 *
 *   startsAt: '2027-05-31'               the day is known, the time is not yet
 *   startsAt: '2027-05-31T10:00+05:00'   the day and the time (+05:00 is Tashkent time)
 *   startsAt: null                       nothing is decided yet
 *
 * The announcement says by itself what will be published later.
 */
export const CONTEST: { startsAt: string | null } = {
  startsAt: '2027-01-30',
};

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ContestStart {
  /** As "31.05.2027". */
  date: string;
  /** As "10:00", in Tashkent time. Null while only the day is known. */
  time: string | null;
}

/**
 * The start to show. Null when no date is set, or a day after the start, so that last month's
 * date never stays on the site.
 */
export function contestStart(startsAt: string | null, now: Date = new Date()): ContestStart | null {
  if (!startsAt) return null;
  const dayOnly = /^\d{4}-\d{2}-\d{2}$/.test(startsAt);
  const start = new Date(dayOnly ? `${startsAt}T00:00+05:00` : startsAt);
  if (Number.isNaN(start.getTime())) throw new Error(`Contest date is not valid: ${startsAt}`);
  if (now.getTime() >= start.getTime() + DAY_MS) return null;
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
  return {
    date: `${get('day')}.${get('month')}.${get('year')}`,
    time: dayOnly ? null : `${get('hour')}:${get('minute')}`,
  };
}
