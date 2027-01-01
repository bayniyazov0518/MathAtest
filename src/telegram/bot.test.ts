import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { onRequestGet, onRequestPost } from '../../functions/api/telegram';
import { isTelegramBrowser } from '../utils/inAppBrowser';
import { replyTo, SITE_URL, webhookSecret, WEBHOOK_URL } from './bot';

const TOKEN = '123:test-token';
const env = { TELEGRAM_BOT_TOKEN: ` ${TOKEN}\n` };
const realFetch = globalThis.fetch;
afterEach(() => void (globalThis.fetch = realFetch));

/** Stands in for Telegram and records the calls. */
function fakeTelegram(answer: object = { ok: true, result: { message_id: 7, username: 'kaa_bot' } }) {
  const calls: { method: string; body: any }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    assert.ok(url.startsWith(`https://api.telegram.org/bot${TOKEN}/`));
    calls.push({ method: url.split('/').pop()!, body: JSON.parse(String(init.body)) });
    return Response.json(answer);
  }) as unknown as typeof fetch;
  return calls;
}

const post = (update: object, secret: string) =>
  onRequestPost({
    env,
    request: new Request(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'X-Telegram-Bot-Api-Secret-Token': secret },
      body: JSON.stringify(update),
    }),
  });

const group = { id: -5, type: 'supergroup' };
const left = { status: 'left' };
const member = { status: 'member' };
const admin = { status: 'administrator', can_pin_messages: true };
const change = (old_chat_member: object, new_chat_member: object) =>
  replyTo({ my_chat_member: { chat: group, old_chat_member, new_chat_member } } as never);

test('a private message is answered with the button that leads out of Telegram', () => {
  const reply = replyTo({ message: { chat: { id: 1, type: 'private' }, text: '/start' } })!;
  const markup = reply.message.reply_markup as any;
  assert.equal(markup.inline_keyboard[0][0].web_app.url, `${SITE_URL}telegram`);
});

test('in a group only commands are answered, with a plain link', () => {
  const say = (text?: string) => replyTo({ message: { chat: group, text } });
  const markup = say('/sayt@kaa_bot')!.message.reply_markup as any;
  assert.deepEqual(Object.keys(markup.inline_keyboard[0][0]), ['text', 'url']);
  assert.ok(say('/start'));
  for (const text of ['Salem', '/saytlar', 'qaysı /sayt', undefined]) assert.equal(say(text), null);
});

test('joining a group posts the link, and pins it when allowed', () => {
  assert.equal(change(left, member)?.pin, false);
  assert.equal(change(left, admin)?.pin, true);
  assert.equal(change(member, admin)?.pin, true);
  assert.equal(change(admin, admin), null);
  assert.equal(change(admin, member), null);
  assert.equal(change(member, left), null);
});

test('updates without the right secret are refused', async () => {
  const calls = fakeTelegram();
  assert.equal((await post({}, 'wrong')).status, 403);
  const none = await onRequestPost({ env: {}, request: new Request(WEBHOOK_URL, { method: 'POST' }) });
  assert.equal(none.status, 403);
  assert.equal(calls.length, 0);
});

test('the message is sent and then pinned', async () => {
  const calls = fakeTelegram();
  const update = { my_chat_member: { chat: group, old_chat_member: left, new_chat_member: admin } };
  assert.equal((await post(update, await webhookSecret(TOKEN))).status, 200);
  assert.deepEqual(calls.map((c) => c.method), ['sendPhoto', 'pinChatMessage']);
  assert.equal(calls[1].body.message_id, 7);
  assert.ok(calls[0].body.caption);
});

test('a failure at Telegram still answers 200, so the update is not repeated', async () => {
  fakeTelegram({ ok: false, description: 'Forbidden: bot was blocked by the user' });
  const update = { message: { chat: { id: 1, type: 'private' }, text: 'x' } };
  assert.equal((await post(update, await webhookSecret(TOKEN))).status, 200);
});

test('opening the address connects the bot; the token is never shown', async () => {
  const calls = fakeTelegram();
  const ok = await onRequestGet({ env, request: new Request(WEBHOOK_URL) });
  assert.match(await ok.text(), /@kaa_bot/);
  const hook = calls.find((c) => c.method === 'setWebhook')!.body;
  assert.equal(hook.url, WEBHOOK_URL);
  assert.match(hook.secret_token, /^[0-9a-f]{64}$/);

  fakeTelegram({ ok: false, description: 'Unauthorized' });
  const bad = await onRequestGet({ env, request: new Request(WEBHOOK_URL) });
  assert.equal(bad.status, 502);
  assert.ok(!(await bad.text()).includes(TOKEN));
  assert.equal((await onRequestGet({ env: {}, request: new Request(WEBHOOK_URL) })).status, 503);
});

test("Telegram's browser is recognised", () => {
  assert.equal(isTelegramBrowser({}), false);
  assert.equal(isTelegramBrowser({ TelegramWebviewProxy: {} }), true);
});
