import { makeCode } from './codes';

export const SITE_URL = 'https://kaaatest.pages.dev/';
export const BOT_URL = 'https://t.me/kaaatestbot';
const LAUNCH_URL = `${SITE_URL}telegram`;
export const OPEN_TEXT = '🚀 KAAAtestti ashıw';

/** The button for a private chat. Its code lets the site tell the bot who came. */
export async function openButton(token: string, chatId: number) {
  const code = await makeCode(token, 'chat', chatId);
  return { text: OPEN_TEXT, web_app: { url: `${LAUNCH_URL}?c=${code}` } };
}

/** The link that connects an account on the site to the chat of whoever opens it. */
export const startLink = async (token: string, uid: string) =>
  `${BOT_URL}?start=${await makeCode(token, 'uid', uid)}`;
