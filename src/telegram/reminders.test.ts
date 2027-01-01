import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { projectId } from '../../firebase-applet-config.json';
import { onRequestPost as visit } from '../../functions/api/telegram-visit';
import { handleUpdate } from './bot';
import { makeCode, readCode } from './codes';
import { fakeDb } from './fakeDb';
import { BATCH, isDaytime, noteVisit, rememberChat, sendReminders } from './reminders';

const TOKEN = '123:test-token';
const DAY = 24 * 60 * 60 * 1000;
/** Noon in Tashkent. */
const NOON = Date.parse('2027-01-10T12:00+05:00');
const UID = 'AbCdEfGhIjKlMnOpQrStUvWxYz12';

const realFetch = globalThis.fetch;
let calls: { method: string; body: any }[];
let refuse: object | null;
let googleKeys: object[] = [];

beforeEach(() => {
  calls = [];
  refuse = null;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (url.startsWith('https://www.googleapis.com/')) return Response.json({ keys: googleKeys });
    calls.push({ method: url.split('/').pop()!, body: JSON.parse(String(init!.body)) });
    return Response.json(refuse ?? { ok: true, result: { message_id: 1 } });
  }) as unknown as typeof fetch;
});
afterEach(() => void (globalThis.fetch = realFetch));

const say = (db: ReturnType<typeof fakeDb>, text: string, now = NOON, id = 5) =>
  handleUpdate(TOKEN, db, { message: { chat: { id, type: 'private' }, text } }, now);

test('codes cannot be made up or used for the other purpose', async () => {
  const code = await makeCode(TOKEN, 'uid', UID);
  assert.match(code, /^[\w-]{1,64}$/);
  assert.equal(await readCode(TOKEN, 'uid', code), UID);
  assert.equal(await readCode(TOKEN, 'chat', code), null);
  assert.equal(await readCode(TOKEN, 'uid', code.replace('Ab', 'Xy')), null);
  for (const bad of ['', 'gruppa', undefined, 5]) assert.equal(await readCode(TOKEN, 'uid', bad), null);
});

test('Start shows the way in, with a code that belongs to this chat', async () => {
  const db = fakeDb();
  await say(db, '/start gruppa');
  const url = new URL(calls[0].body.reply_markup.inline_keyboard[0][0].web_app.url);
  assert.equal(url.pathname, '/telegram');
  assert.equal(await readCode(TOKEN, 'chat', url.searchParams.get('c')), '5');
  assert.equal(db.rows()[0].last_seen, NOON);
});

test('reminders go out after 3 days and once more after 7, then stop until a visit', async () => {
  const db = fakeDb();
  await say(db, `/start ${await makeCode(TOKEN, 'uid', UID)}`);
  assert.equal(db.rows()[0].uid, UID);

  const sentOn: number[] = [];
  for (let day = 0; day <= 40; day += 1) {
    if (day === 30) await noteVisit(db, UID, NOON + day * DAY);
    if ((await sendReminders(db, TOKEN, NOON + day * DAY)).sent) sentOn.push(day);
  }
  assert.deepEqual(sentOn, [3, 10, 33, 40]);
});

test('a second call at the same moment reminds nobody again, and the night is quiet', async () => {
  const db = fakeDb();
  for (let id = 1; id <= BATCH + 1; id += 1) await rememberChat(db, id, NOON);
  const later = NOON + 4 * DAY;
  assert.deepEqual(await sendReminders(db, TOKEN, later + 12 * 60 * 60 * 1000), { sent: 0, more: false });
  assert.deepEqual(await sendReminders(db, TOKEN, later), { sent: BATCH, more: true });
  assert.deepEqual(await sendReminders(db, TOKEN, later), { sent: 1, more: false });
  assert.deepEqual(await sendReminders(db, TOKEN, later), { sent: 0, more: false });
  assert.equal(new Set(calls.map((c) => c.body.chat_id)).size, BATCH + 1);
  assert.ok(isDaytime(Date.parse('2027-01-10T10:00+05:00')));
  assert.ok(!isDaytime(Date.parse('2027-01-10T19:00+05:00')));
});

test('the button and the command silence the reminders, and they can be turned on again', async () => {
  const db = fakeDb();
  await say(db, '/start');
  const press = { id: 'q', data: 'mute', message: { chat: { id: 5, type: 'private' } } };
  await handleUpdate(TOKEN, db, { callback_query: press }, NOON);
  assert.equal(calls.at(-1)!.method, 'answerCallbackQuery');
  assert.equal((await sendReminders(db, TOKEN, NOON + 5 * DAY)).sent, 0);
  // Pressing Start again does not undo the choice; the command does.
  await say(db, '/start');
  assert.equal(db.rows()[0].muted, 1);
  await say(db, '/eskertiw');
  assert.equal((await sendReminders(db, TOKEN, NOON + 5 * DAY)).sent, 1);
  await say(db, '/toqtat');
  assert.equal(db.rows()[0].muted, 1);
});

test('someone who blocked the bot is forgotten', async () => {
  const db = fakeDb();
  await rememberChat(db, 5, NOON);
  refuse = { ok: false, error_code: 403, description: 'Forbidden: bot was blocked by the user' };
  await sendReminders(db, TOKEN, NOON + 5 * DAY);
  assert.deepEqual(db.rows(), []);
});

test('a visit counts only with a valid Google account, and connects the chat', async () => {
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const pair = (await crypto.subtle.generateKey(
    { ...algorithm, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
    true,
    ['sign', 'verify']
  )) as CryptoKeyPair;
  googleKeys = [{ ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' }];
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const seconds = Math.floor(Date.now() / 1000);
  const idToken = async (changes: object = {}) => {
    const claims = {
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: UID,
      iat: seconds - 10,
      exp: seconds + 3600,
      ...changes,
    };
    const signed = `${part({ alg: 'RS256', kid: 'k1' })}.${part(claims)}`;
    const sign = await crypto.subtle.sign(algorithm.name, pair.privateKey, Buffer.from(signed));
    return `${signed}.${Buffer.from(sign).toString('base64url')}`;
  };

  const db = fakeDb();
  await rememberChat(db, 5, NOON);
  const send = (body: object) =>
    visit({
      env: { TELEGRAM_BOT_TOKEN: TOKEN, BOT_DB: db },
      request: new Request('https://kaaatest.pages.dev/api/telegram-visit', {
        method: 'POST',
        headers: { Origin: 'https://bayniyazov0518.github.io' },
        body: JSON.stringify(body),
      }),
    });

  const code = await makeCode(TOKEN, 'chat', 5);
  const good = await idToken();
  const swapped = good.split('.');
  swapped[1] = part({ ...JSON.parse(Buffer.from(swapped[1], 'base64url').toString()), sub: 'other' });
  for (const bad of [
    undefined,
    'a.b.c',
    swapped.join('.'),
    await idToken({ aud: 'another-project' }),
    await idToken({ exp: seconds - 1 }),
  ]) {
    assert.equal((await send({ idToken: bad, code })).status, 403);
  }
  assert.equal(db.rows()[0].uid, null);

  const before = (await (await send({ idToken: good })).json()) as any;
  assert.equal(before.reminders, false);
  assert.equal(await readCode(TOKEN, 'uid', new URL(before.link).searchParams.get('start')), UID);

  const res = await send({ idToken: good, code });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://bayniyazov0518.github.io');
  assert.equal(((await res.json()) as any).reminders, true);
  assert.equal(db.rows()[0].uid, UID);
});
