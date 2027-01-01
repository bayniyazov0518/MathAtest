import { SPEC_2026 } from './spec2026';

/** How long each question was on the screen. Kept as data, so a sitting can be stored with it. */
export interface Timing {
  /** Milliseconds by question id; coming back to a question adds to its time. */
  spent: Record<string, number>;
  current?: { id: string; since: number };
}

export const NO_TIMING: Timing = { spent: {} };

/** A page hidden for longer than this was left, not used for working on paper with the phone locked. */
export const AWAY_MS = 10 * 60 * 1000;

/** Seconds the attestation gives for one question on average. */
export const SECONDS_PER_QUESTION = Math.round(
  (SPEC_2026.durationMin * 60) / Object.values(SPEC_2026.sections).reduce((sum, count) => sum + count, 0)
);

/** Adds the time of the current question up to now and goes on counting it. */
export function settle(timing: Timing, now = Date.now()): Timing {
  const { current, spent } = timing;
  if (!current) return timing;
  const added = Math.max(0, now - current.since);
  return {
    spent: { ...spent, [current.id]: (spent[current.id] ?? 0) + added },
    current: { id: current.id, since: Math.max(now, current.since) },
  };
}

/** Another question is on the screen now, or none. */
export function showQuestion(timing: Timing, id: string | null, now = Date.now()): Timing {
  const { spent } = settle(timing, now);
  return id === null ? { spent } : { spent, current: { id, since: now } };
}

/** The page is visible again. Its time was settled when it was hidden. */
export function comeBack(timing: Timing, now = Date.now()): Timing {
  const { current } = timing;
  if (!current || now - current.since <= AWAY_MS) return timing;
  return { ...timing, current: { ...current, since: now } };
}

export function secondsOn(timing: Timing, id: string): number {
  return Math.round((timing.spent[id] ?? 0) / 1000);
}

const MAX_SLOW = 3;

/**
 * Places of the questions that took the most time, the slowest first: up to three above the
 * attestation's average, or only the slowest one when all were within it.
 */
export function slowest(seconds: number[], target = SECONDS_PER_QUESTION): number[] {
  const order = seconds
    .map((value, index) => ({ value, index }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value);
  const above = order.filter(({ value }) => value > target).slice(0, MAX_SLOW);
  return (above.length ? above : order.slice(0, 1)).map(({ index }) => index);
}
