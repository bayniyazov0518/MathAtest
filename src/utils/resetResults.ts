import { loadHistory, storeHistory } from '../attestation/adaptive';
import { loadSession, storeSession } from '../attestation/diagnostic';
import { loadPasses, storePasses } from '../attestation/practice';
import type { TestAttempt } from '../types';

/**
 * An admin's reset leaves one attempt with this test id. The browser of the person also keeps
 * passed tasks and the last diagnostic, and would save them again: the marker's time says which
 * of them to forget. It is not a result and is never shown.
 */
export const RESET_TEST_ID = 'reset';

/** Time of the last reset among these attempts, 0 without one. */
export function resetTimeOf(attempts: Pick<TestAttempt, 'testId' | 'createdAt'>[]): number {
  return Math.max(
    0,
    ...attempts
      .filter((item) => item.testId === RESET_TEST_ID)
      .map((item) => item.createdAt?.toMillis?.() ?? 0)
  );
}

/** Drops the results this browser kept from before the reset; true if there were any. */
export function forgetResultsBefore(uid: string, resetAt: number): boolean {
  const passes = loadPasses(uid);
  const kept = passes.filter((pass) => pass.finishedAt > resetAt);
  if (kept.length < passes.length) storePasses(uid, kept);

  // A sitting that is still going on is not a result yet.
  const session = loadSession(uid);
  const oldSession = Boolean(session?.finishedAt && session.finishedAt <= resetAt);
  if (oldSession) storeSession(uid, null);

  // The best results of the adaptive practice. Questions already met are not a result.
  const history = loadHistory(uid);
  const best = Object.entries(history.best);
  const keptBest = best.filter(([, item]) => item.finishedAt > resetAt);
  if (keptBest.length < best.length) storeHistory(uid, { ...history, best: Object.fromEntries(keptBest) });

  return kept.length < passes.length || oldSession || keptBest.length < best.length;
}
