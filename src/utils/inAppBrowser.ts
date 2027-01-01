/**
 * Whether the site is open in the browser built into Telegram. Its user agent is the same as
 * Chrome's, so the objects that Telegram adds to the page are what gives it away.
 */
export function isTelegramBrowser(win: object = window): boolean {
  return ['TelegramWebview', 'TelegramWebviewProxy', 'TelegramWebviewProxyProto'].some(
    (name) => name in win
  );
}
