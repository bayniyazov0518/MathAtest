import { useEffect, useState } from 'react';

/** Renders again every few seconds while `active`, so scheduled tests open and close by themselves. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, [active]);
  return active ? now : Date.now();
}
