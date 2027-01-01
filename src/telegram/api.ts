/** A refusal from Telegram. The message carries Telegram's own words, never the token. */
export class TelegramError extends Error {
  constructor(
    message: string,
    readonly code = 0
  ) {
    super(message);
  }
}

/** Calls one method of the Bot API. */
export async function call<T = unknown>(token: string, method: string, body: object = {}): Promise<T> {
  let data: { ok: boolean; result: T; description?: string; error_code?: number };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    data = await res.json();
  } catch {
    throw new TelegramError(`${method}: no answer from Telegram`);
  }
  if (!data.ok) throw new TelegramError(`${method}: ${data.description}`, data.error_code);
  return data.result;
}
