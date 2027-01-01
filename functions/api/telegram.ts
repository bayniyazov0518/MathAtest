import { connectBot, handleUpdate, webhookSecret, type Update } from '../../src/telegram/bot';
import type { Database } from '../../src/telegram/reminders';

/**
 * https://kaaatest.pages.dev/api/telegram, a Cloudflare Pages Function.
 * TELEGRAM_BOT_TOKEN is a secret of the Pages project and must never be in this repository.
 */
interface Context {
  request: Request;
  env: { TELEGRAM_BOT_TOKEN?: string; BOT_DB?: Database };
}

const tokenOf = (env: Context['env']) => env.TELEGRAM_BOT_TOKEN?.trim();

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="kaa"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="font:18px/1.6 system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem"><h1>${title}</h1><p>${body}</p>`,
    {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    }
  );

/** Opened once in a browser after the token is saved: connects the bot. */
export async function onRequestGet({ env }: Context): Promise<Response> {
  const token = tokenOf(env);
  if (!token) return page('Token tabılmadı', 'TELEGRAM_BOT_TOKEN ele qosılmaǵan.', 503);
  try {
    const { username } = await connectBot(token);
    return page('Bot isledi', `<a href="https://t.me/${username}">@${username}</a>`);
  } catch (err) {
    console.error('Telegram setup:', err instanceof Error ? err.message : err);
    return page('Bot jalǵanbadı', 'Tokendi tekserip, qaytadan urınıp kóriń.', 502);
  }
}

/** Updates from Telegram. */
export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const token = tokenOf(env);
  if (
    !token ||
    request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== (await webhookSecret(token))
  ) {
    return new Response('Forbidden', { status: 403 });
  }
  if (!env.BOT_DB) return new Response('Not set up', { status: 503 });
  try {
    await handleUpdate(token, env.BOT_DB, (await request.json()) as Update, Date.now());
  } catch (err) {
    // Still answered with 200: otherwise Telegram sends the same update again and again.
    console.error('Telegram update:', err instanceof Error ? err.message : err);
  }
  return new Response('ok');
}
