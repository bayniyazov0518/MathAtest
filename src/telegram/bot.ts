/**
 * The Telegram bot: gives teachers a button that opens the site. It runs as a Cloudflare Pages
 * Function (functions/api/telegram.ts), keeps nothing and never reads the database.
 *
 * Google refuses to sign people in inside Telegram's own browser. In a private chat the button
 * therefore opens public/telegram.html, whose button opens the phone's own browser. Telegram
 * does not allow that kind of button in groups: there it is a plain link, and the site shows
 * InAppBrowserNotice when it finds itself inside Telegram.
 */
export const SITE_URL = 'https://kaaatest.pages.dev/';
export const WEBHOOK_URL = `${SITE_URL}api/telegram`;
const LAUNCH_URL = `${SITE_URL}telegram`;
/** The picture above the bot's messages: public/telegram-banner.png. */
const BANNER_URL = `${SITE_URL}telegram-banner.png`;

const INTRO = 'KAAAtest — matematika muǵallimleri ushın atestaciyaǵa tayarlıq platforması.';

export const TEXTS = {
  openBtn: '🚀 KAAAtestti ashıw',
  welcome: [
    '👋 Assalawma áleykum, húrmetli ustaz!',
    INTRO,
    ['1️⃣ «KAAAtestti ashıw»', '2️⃣ «Brauzerde ashıw»', '3️⃣ «Google arqalı kiriw»'].join('\n'),
    'Úsh túyme — hám siz platformadasız.',
  ].join('\n\n'),
  group: [
    '👋 Assalawma áleykum, húrmetli ustazlar!',
    INTRO,
    'Tómendegi túymeni basıń hám Google akkauntıńızdı tańlań.',
  ].join('\n\n'),
  commandOpen: 'Platformanı ashıw',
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
  reply_markup: { inline_keyboard: [[{ text: TEXTS.openBtn, url: SITE_URL }]] },
});

/** What to answer to an update, or null to stay silent. */
export function replyTo(update: Update): Reply | null {
  const { message, my_chat_member: change } = update;

  if (change && isGroup(change.chat.type)) {
    const added = !isIn(change.old_chat_member) && isIn(change.new_chat_member);
    const nowPins = !canPin(change.old_chat_member) && canPin(change.new_chat_member);
    if (!added && !nowPins) return null;
    return { message: groupMessage(change.chat.id), pin: canPin(change.new_chat_member) };
  }

  if (!message) return null;
  if (message.chat.type === 'private') {
    return {
      message: {
        chat_id: message.chat.id,
        text: TEXTS.welcome,
        reply_markup: {
          inline_keyboard: [[{ text: TEXTS.openBtn, web_app: { url: LAUNCH_URL } }]],
        },
      },
      pin: false,
    };
  }
  // In groups only the commands are answered, so that the bot never joins a conversation.
  if (isGroup(message.chat.type) && /^\/(start|sayt)(@\w+)?(\s|$)/.test(message.text ?? '')) {
    return { message: groupMessage(message.chat.id), pin: false };
  }
  return null;
}

/** Calls one method of the Bot API. Errors carry Telegram's own words, never the token. */
async function call<T = unknown>(token: string, method: string, body: object = {}): Promise<T> {
  let data: { ok: boolean; result: T; description?: string };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    data = await res.json();
  } catch {
    throw new Error(`${method}: no answer from Telegram`);
  }
  if (!data.ok) throw new Error(`${method}: ${data.description}`);
  return data.result;
}

/** Telegram sends this back with every update, which proves that the update comes from it. */
export async function webhookSecret(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(`kaaatest-webhook:${token}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function handleUpdate(token: string, update: Update): Promise<void> {
  const reply = replyTo(update);
  if (!reply) return;
  const { text, ...rest } = reply.message;
  const photo = { ...rest, photo: BANNER_URL, caption: text };
  // If Telegram cannot fetch the picture, the message still goes out without it.
  const sent = await call<{ message_id: number }>(token, 'sendPhoto', photo).catch(() =>
    call<{ message_id: number }>(token, 'sendMessage', reply.message)
  );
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
    commands: [{ command: 'sayt', description: TEXTS.commandOpen }],
  });
  await call(token, 'setMyShortDescription', { short_description: TEXTS.about });
  await call(token, 'setMyDescription', { description: TEXTS.description });
  await call(token, 'setWebhook', {
    url: WEBHOOK_URL,
    secret_token: await webhookSecret(token),
    allowed_updates: ['message', 'my_chat_member'],
  });
  return { username };
}
