import type { User } from 'firebase/auth';

const VISIT_URL = 'https://kaaatest.pages.dev/api/telegram-visit';
const CODE_KEY = 'kaaatest_tg_code';
const HOUR_MS = 60 * 60 * 1000;

export interface TelegramState {
  /** The bot reminds this account. */
  reminders: boolean;
  /** Opens the bot and connects it to this account. */
  link: string;
}

/** Keeps the code from the bot's button until the teacher has signed in, and tidies the address. */
function takeCodeFromAddress(): void {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('tg');
  if (!code) return;
  url.searchParams.delete('tg');
  window.history.replaceState(null, '', url);
  try {
    localStorage.setItem(CODE_KEY, code);
  } catch {
    // Without storage the teacher can still connect the bot from the profile window.
  }
}
if (typeof window !== 'undefined') takeCodeFromAddress();

/** Tells the bot that this teacher is here. Null when the bot cannot be reached. */
export async function reportVisit(user: User): Promise<TelegramState | null> {
  // While developing, visits are not counted.
  if (!import.meta.env.PROD) return null;
  try {
    const code = localStorage.getItem(CODE_KEY) ?? undefined;
    // Sent as plain text, which spares the browser a second request from the other address.
    const res = await fetch(VISIT_URL, {
      method: 'POST',
      body: JSON.stringify({ idToken: await user.getIdToken(), code }),
    });
    if (!res.ok) return null;
    if (code) localStorage.removeItem(CODE_KEY);
    return (await res.json()) as TelegramState;
  } catch {
    return null;
  }
}

/** Reports a visit now, and again when the teacher comes back to a page left open. */
export function watchVisits(user: User): () => void {
  let last = 0;
  const report = () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < HOUR_MS) return;
    last = Date.now();
    void reportVisit(user);
  };
  report();
  document.addEventListener('visibilitychange', report);
  return () => document.removeEventListener('visibilitychange', report);
}
