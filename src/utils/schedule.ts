import type { CustomTest, TestCadence } from '../types';

/** Date and time as "30.01.2027" and "10:00" in Tashkent time, wherever the reader is. */
export function inTashkent(at: Date): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${get('day')}.${get('month')}.${get('year')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

export function formatTashkent(at: Date): string {
  const { date, time } = inTashkent(at);
  return `${date}, ${time}`;
}

/** The value of a date and time field, "2027-01-30T10:00", read as Tashkent time. */
export function fromTimeField(value: string): Date | null {
  if (!value) return null;
  const at = new Date(`${value.slice(0, 16)}:00+05:00`);
  return Number.isNaN(at.getTime()) ? null : at;
}

export function toTimeField(at?: Date | null): string {
  if (!at) return '';
  const { date, time } = inTashkent(at);
  return `${date.split('.').reverse().join('-')}T${time}`;
}

export type TestPhase = 'upcoming' | 'open' | 'closed';
type Scheduled = Pick<CustomTest, 'opensAt' | 'closesAt'>;

export function phaseOf(test: Scheduled, now = Date.now()): TestPhase {
  if (test.closesAt && now >= test.closesAt.toMillis()) return 'closed';
  return test.opensAt && now < test.opensAt.toMillis() ? 'upcoming' : 'open';
}

/** Open tests first, as they were; then those to open, soonest first; closed ones last, latest first. */
export function byOpening<T extends Scheduled>(tests: T[], now = Date.now()): T[] {
  const inPhase = (phase: TestPhase) => tests.filter((test) => phaseOf(test, now) === phase);
  return [
    ...inPhase('open'),
    ...inPhase('upcoming').sort((a, b) => a.opensAt!.toMillis() - b.opensAt!.toMillis()),
    ...inPhase('closed').sort((a, b) => b.closesAt!.toMillis() - a.closesAt!.toMillis()),
  ];
}

/** When a test started now ends: at its time limit, or earlier if it closes before that. */
export function deadlineOf(test: Scheduled & Pick<CustomTest, 'durationMin'>, startedAt: number): number {
  return Math.min(startedAt + test.durationMin * 60_000, test.closesAt?.toMillis() ?? Infinity);
}

export function questionCountOf(test: Pick<CustomTest, 'questions' | 'questionCount'>): number {
  return test.questions.length || (test.questionCount ?? 0);
}

/** Rating points for each percent of the result. */
export const POINTS_FACTOR: Record<TestCadence, number> = { daily: 1, weekly: 1.5, monthly: 2, full: 2 };
