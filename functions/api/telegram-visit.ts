import { readCode } from '../../src/telegram/codes';
import { uidOfToken } from '../../src/telegram/firebaseToken';
import { SITE_URL, startLink } from '../../src/telegram/links';
import { connectAccount, noteVisit, type Database } from '../../src/telegram/reminders';

interface Context {
  request: Request;
  env: { TELEGRAM_BOT_TOKEN?: string; BOT_DB?: Database };
}

const SITES = [new URL(SITE_URL).origin, 'https://bayniyazov0518.github.io'];

/**
 * A signed-in teacher opened the site: {idToken, code?}. The code comes from the bot's button and
 * connects that chat to the account. Answers {reminders, link}; the link connects the other way.
 */
export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const origin = request.headers.get('Origin') ?? '';
  const headers: Record<string, string> = { 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (SITES.includes(origin)) headers['Access-Control-Allow-Origin'] = origin;

  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !env.BOT_DB) return new Response('Not set up', { status: 503, headers });

  const body = (await request.json().catch(() => null)) as { idToken?: string; code?: string } | null;
  const now = Date.now();
  const uid = await uidOfToken(body?.idToken, now);
  if (!uid) return new Response('Forbidden', { status: 403, headers });

  const chatId = await readCode(token, 'chat', body?.code);
  if (chatId) await connectAccount(env.BOT_DB, Number(chatId), uid, now);
  const reminders = await noteVisit(env.BOT_DB, uid, now);
  return Response.json({ reminders, link: await startLink(token, uid) }, { headers });
}
