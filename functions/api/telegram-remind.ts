import { sendReminders, type Database } from '../../src/telegram/reminders';

interface Context {
  env: { TELEGRAM_BOT_TOKEN?: string; BOT_DB?: Database };
}

/**
 * Called every hour by cloudflare/reminder-cron.js. Needs no password: whoever calls it, only
 * reminders that are due go out, each of them once and only in the daytime.
 */
export async function onRequestPost({ env }: Context): Promise<Response> {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !env.BOT_DB) return new Response('Not set up', { status: 503 });
  return Response.json(await sendReminders(env.BOT_DB, token, Date.now()));
}
