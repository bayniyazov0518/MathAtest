import { useEffect, useState } from 'react';
import { comeBack, NO_TIMING, settle, showQuestion, type Timing } from '../attestation/timing';

type Update = (change: (timing: Timing) => Timing) => void;

/** Counts the time of the question on the screen; null stops counting. `update` must be stable. */
export function useTimingOf(id: string | null, update: Update): void {
  useEffect(() => {
    // The time is taken here, because React may run the change later.
    const now = Date.now();
    update((timing) => showQuestion(timing, id, now));
  }, [id, update]);

  useEffect(() => {
    const onChange = () => {
      const now = Date.now();
      update((timing) => (document.hidden ? settle(timing, now) : comeBack(timing, now)));
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [update]);
}

/** The same for a sitting that is not stored. */
export function useTiming(id: string | null): [Timing, () => void] {
  const [timing, setTiming] = useState<Timing>(NO_TIMING);
  useTimingOf(id, setTiming);
  // A question already on the screen goes on being counted, from zero.
  const reset = () =>
    setTiming(({ current }) => (current ? { spent: {}, current: { id: current.id, since: Date.now() } } : NO_TIMING));
  return [timing, reset];
}
