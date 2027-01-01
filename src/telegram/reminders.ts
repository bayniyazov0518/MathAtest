import { call, TelegramError } from './api';
import { openButton } from './links';

/** The part of Cloudflare's D1 that is used here. */
export interface Database {
  prepare(sql: string): Statement;
}
interface Statement {
  bind(...values: unknown[]): Statement;
  run(): Promise<unknown>;
  all<T>(): Promise<{ results: T[] }>;
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Days without a visit before the first reminder, and then before the second and last one. */
export const FIRST_AFTER_DAYS = 3;
export const SECOND_AFTER_DAYS = 7;
/** Reminders per call: a free Cloudflare Function may make 50 requests. */
export const BATCH = 20;

const TEXTS = [
  '📐 Assalawma áleykum, ustaz!\n\nTapsırmalarıńız sizdi kútip tur. Búgin 10 minut ajıratsańız, jáne bir basqısh alǵa jılısasız.',
  '🌟 Assalawma áleykum, ustaz!\n\nHár kúngi kishi qádem úlken nátiyjege alıp baradı. Qálegen waqıtta toqtaǵan jerińizden dawam etiwińiz múmkin.',
];
const MUTE_BUTTON = { text: '🔕 Eskertpe', callback_data: 'mute' };

/** Remembers a chat. Someone already known keeps their last visit and their choice of silence. */
export async function rememberChat(db: Database, chatId: number, now: number): Promise<void> {
  await db
    .prepare('INSERT INTO teachers (chat_id, last_seen) VALUES (?, ?) ON CONFLICT DO NOTHING')
    .bind(chatId, now)
    .run();
}

export async function connectAccount(
  db: Database,
  chatId: number,
  uid: string,
  now: number
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO teachers (chat_id, uid, last_seen) VALUES (?1, ?2, ?3)
       ON CONFLICT (chat_id) DO UPDATE SET uid = ?2, last_seen = ?3, reminders = 0`
    )
    .bind(chatId, uid, now)
    .run();
}

export async function setMuted(db: Database, chatId: number, muted: boolean): Promise<void> {
  await db
    .prepare('UPDATE teachers SET muted = ? WHERE chat_id = ?')
    .bind(muted ? 1 : 0, chatId)
    .run();
}

/** Notes a visit to the site. Tells whether this account gets reminders. */
export async function noteVisit(db: Database, uid: string, now: number): Promise<boolean> {
  const { results } = await db
    .prepare('UPDATE teachers SET last_seen = ?, reminders = 0 WHERE uid = ? RETURNING muted')
    .bind(now, uid)
    .all<{ muted: number }>();
  return results.some((row) => !row.muted);
}

/** Nobody is written to at night, whoever calls. Tashkent is UTC+5 all year. */
export const isDaytime = (now: number) => {
  const hour = new Date(now + 5 * 60 * 60 * 1000).getUTCHours();
  return hour >= 10 && hour < 19;
};

/** Reminds those who are due, at most BATCH of them. */
export async function sendReminders(
  db: Database,
  token: string,
  now: number
): Promise<{ sent: number; more: boolean }> {
  if (!isDaytime(now)) return { sent: 0, more: false };

  // Counted before sending, so that two calls at once never remind the same person twice.
  const { results } = await db
    .prepare(
      `UPDATE teachers SET reminders = reminders + 1, reminded_at = ?1
       WHERE chat_id IN (
         SELECT chat_id FROM teachers
         WHERE muted = 0 AND ((reminders = 0 AND last_seen <= ?2) OR (reminders = 1 AND reminded_at <= ?3))
         LIMIT ?4
       )
       RETURNING chat_id, reminders`
    )
    .bind(now, now - FIRST_AFTER_DAYS * DAY_MS, now - SECOND_AFTER_DAYS * DAY_MS, BATCH)
    .all<{ chat_id: number; reminders: number }>();

  let sent = 0;
  for (const { chat_id, reminders } of results) {
    try {
      await call(token, 'sendMessage', {
        chat_id,
        text: TEXTS[reminders - 1],
        reply_markup: { inline_keyboard: [[await openButton(token, chat_id)], [MUTE_BUTTON]] },
      });
      sent += 1;
    } catch (err) {
      console.error('Reminder:', err instanceof Error ? err.message : err);
      // 403: this person blocked the bot. Pressing Start again brings them back.
      if (err instanceof TelegramError && err.code === 403) {
        await db.prepare('DELETE FROM teachers WHERE chat_id = ?').bind(chat_id).run();
      }
    }
  }
  return { sent, more: results.length === BATCH };
}
