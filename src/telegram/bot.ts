/**
 * The Telegram bot: gives teachers a button that opens the site. It runs as a Cloudflare Pages
 * Function (functions/api/telegram.ts). It never reads Firestore; who to remind is kept in its own
 * small database (reminders.ts).
 *
 * Google refuses to sign people in inside Telegram's own browser. In a private chat the button
 * therefore opens public/telegram.html, whose button opens the phone's own browser. Telegram
 * does not allow that kind of button in groups: there the button leads to the private chat, which
 * also lets the bot write to the teacher later. The site shows InAppBrowserNotice when it finds
 * itself inside Telegram.
 */
import { call } from './api';
import { readCode } from './codes';
import { BOT_URL, OPEN_TEXT, openButton, SITE_URL } from './links';
import { connectAccount, rememberChat, setMuted, type Database } from './reminders';

export const WEBHOOK_URL = `${SITE_URL}api/telegram`;
/** The picture above the bot's messages: public/telegram-banner.png. */
const BANNER_URL = `${SITE_URL}telegram-banner.png`;

const INTRO = 'KAAAtest — matematika muǵallimleri ushın atestaciyaǵa tayarlıq platforması.';

export const TEXTS = {
  welcome: [
    '👋 Assalawma áleykum, húrmetli ustaz!',
    INTRO,
    ['1️⃣ «KAAAtestti ashıw»', '2️⃣ «Brauzerde ashıw»', '3️⃣ «Google arqalı kiriw»'].join('\n'),
    'Úsh túyme — hám siz platformadasız.',
    '🔔 Bir neshe kún kirmeseńiz, usı jerde eskertip qoyaman. Óshiriw: /toqtat',
  ].join('\n\n'),
  group: [
    '👋 Assalawma áleykum, húrmetli ustazlar!',
    INTRO,
    'Tómendegi túymeni basıń, soń botta «Start» ti basıń — ol sizdi platformaǵa alıp kiredi.',
  ].join('\n\n'),
  connected: '✅ Telegram akkauntıńızǵa jalǵandı. Bir neshe kún kirmeseńiz, usı jerde eskertip qoyaman.\n\nÓshiriw: /toqtat',
  muted: '🔕 Eskertiwler óshirildi. Qayta qosıw: /eskertiw',
  unmuted: '🔔 Eskertiwler qosıldı. Óshiriw: /toqtat',
  commandOpen: 'Platformanı ashıw',
  commandUnmute: 'Eskertiwlerdi qosıw',
  commandMute: 'Eskertiwlerdi óshiriw',
  about: INTRO,
  description: `${INTRO}\n\nBaslaw ushın tómendegi túymeni basıń.`,
};

interface Member {
  status: string;
  can_pin_messages?: boolean;
}

/** The parts of a Telegram update that the bot uses. */
export interface Update {
  message?: { chat: { id: number; type: string }; text?: string };
  my_chat_member?: {
    chat: { id: number; type: string };
    old_chat_member: Member;
    new_chat_member: Member;
  };
  callback_query?: { id: string; data?: string; message?: { chat: { id: number; type: string } } };
}

export interface Reply {
  message: Record<string, unknown>;
  /** Keep the message at the top of the group, where everyone who joins later sees it. */
  pin: boolean;
}

const isGroup = (type: string) => type === 'group' || type === 'supergroup';
const isIn = (member: Member) => !['left', 'kicked', 'restricted'].includes(member.status);
const canPin = (member: Member) =>
  member.status === 'administrator' && member.can_pin_messages === true;

const groupMessage = (chatId: number) => ({
  chat_id: chatId,
  text: TEXTS.group,
  reply_markup: { inline_keyboard: [[{ text: OPEN_TEXT, url: `${BOT_URL}?start=gruppa` }]] },
});

/** What to answer in a group, or null to stay silent. */
export function groupReply(update: Update): Reply | null {
  const { message, my_chat_member: change } = update;

  if (change && isGroup(change.chat.type)) {
    const added = !isIn(change.old_chat_member) && isIn(change.new_chat_member);
    const nowPins = !canPin(change.old_chat_member) && canPin(change.new_chat_member);
    if (!added && !nowPins) return null;
    return { message: groupMessage(change.chat.id), pin: canPin(change.new_chat_member) };
  }

  if (!message) return null;
  // In groups only the commands are answered, so that the bot never joins a conversation.
  if (isGroup(message.chat.type) && /^\/(start|sayt)(@\w+)?(\s|$)/.test(message.text ?? '')) {
    return { message: groupMessage(message.chat.id), pin: false };
  }
  return null;
}

/** Telegram sends this back with every update, which proves that the update comes from it. */
export async function webhookSecret(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(`kaaatest-webhook:${token}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Sends a text under the bot's picture. If Telegram cannot fetch the picture, without it. */
async function sendWithBanner(token: string, message: Record<string, unknown>) {
  const { text, ...rest } = message;
  const photo = { ...rest, photo: BANNER_URL, caption: text };
  return call<{ message_id: number }>(token, 'sendPhoto', photo).catch(() =>
    call<{ message_id: number }>(token, 'sendMessage', message)
  );
}

async function answerPrivate(
  token: string,
  db: Database,
  chatId: number,
  text: string,
  now: number
): Promise<void> {
  const say = (reply: string) => call(token, 'sendMessage', { chat_id: chatId, text: reply });
  const [command, payload] = text.trim().split(/\s+/);

  if (command === '/toqtat' || command === '/eskertiw') {
    await rememberChat(db, chatId, now);
    await setMuted(db, chatId, command === '/toqtat');
    await say(command === '/toqtat' ? TEXTS.muted : TEXTS.unmuted);
    return;
  }

  const uid = command === '/start' ? await readCode(token, 'uid', payload) : null;
  if (uid) {
    await connectAccount(db, chatId, uid, now);
    await setMuted(db, chatId, false);
    await say(TEXTS.connected);
    return;
  }

  // The way in comes first: it is shown even if the chat cannot be remembered.
  await sendWithBanner(token, {
    chat_id: chatId,
    text: TEXTS.welcome,
    reply_markup: { inline_keyboard: [[await openButton(token, chatId)]] },
  });
  await rememberChat(db, chatId, now);
}

export async function handleUpdate(
  token: string,
  db: Database,
  update: Update,
  now: number
): Promise<void> {
  const { message, callback_query: press } = update;
  if (press) {
    const chat = press.message?.chat;
    if (press.data === 'mute' && chat?.type === 'private') {
      await setMuted(db, chat.id, true);
      await call(token, 'sendMessage', { chat_id: chat.id, text: TEXTS.muted });
    }
    await call(token, 'answerCallbackQuery', { callback_query_id: press.id });
    return;
  }
  if (message?.chat.type === 'private') {
    await answerPrivate(token, db, message.chat.id, message.text ?? '', now);
    return;
  }

  const reply = groupReply(update);
  if (!reply) return;
  const sent = await sendWithBanner(token, reply.message);
  if (reply.pin) {
    await call(token, 'pinChatMessage', {
      chat_id: reply.message.chat_id,
      message_id: sent.message_id,
      disable_notification: true,
    });
  }
}

/** Connects the bot to the site. Safe to repeat: it always sets the same values. */
export async function connectBot(token: string): Promise<{ username: string }> {
  const { username } = await call<{ username: string }>(token, 'getMe');
  await call(token, 'setMyCommands', {
    commands: [
      { command: 'sayt', description: TEXTS.commandOpen },
      { command: 'eskertiw', description: TEXTS.commandUnmute },
      { command: 'toqtat', description: TEXTS.commandMute },
    ],
  });
  await call(token, 'setMyShortDescription', { short_description: TEXTS.about });
  await call(token, 'setMyDescription', { description: TEXTS.description });
  await call(token, 'setWebhook', {
    url: WEBHOOK_URL,
    secret_token: await webhookSecret(token),
    allowed_updates: ['message', 'my_chat_member', 'callback_query'],
  });
  return { username };
}
