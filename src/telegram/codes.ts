/**
 * Signed codes that carry an id through a link, so that nobody can connect someone else's chat or
 * account by typing an id: "chat" codes go from the bot to the site, "uid" codes the other way.
 */
type Kind = 'chat' | 'uid';

const SIGNATURE_LENGTH = 22;

async function signature(token: string, kind: Kind, id: string): Promise<string> {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    text.encode(token),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', key, text.encode(`kaaatest-${kind}:${id}`));
  // 128 bits, in the letters that Telegram allows in a start link (64 at most).
  return btoa(String.fromCharCode(...new Uint8Array(mac).slice(0, 16)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

export async function makeCode(token: string, kind: Kind, id: string | number): Promise<string> {
  return `${id}-${await signature(token, kind, String(id))}`;
}

/** The id inside a code, or null if this bot did not make the code. */
export async function readCode(token: string, kind: Kind, code: unknown): Promise<string | null> {
  if (typeof code !== 'string') return null;
  const id = code.slice(0, -SIGNATURE_LENGTH - 1);
  return id && code === (await makeCode(token, kind, id)) ? id : null;
}
