import { projectId } from '../../firebase-applet-config.json';

const KEYS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const bytes = (part: string) =>
  Uint8Array.from(atob(part.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const json = (part: string) => JSON.parse(new TextDecoder().decode(bytes(part)));

/**
 * The account behind a Firebase ID token, or null if the token is not valid. The checks are those
 * of https://firebase.google.com/docs/auth/admin/verify-id-tokens (third-party library).
 */
export async function uidOfToken(idToken: unknown, now: number): Promise<string | null> {
  if (typeof idToken !== 'string') return null;
  const [head, body, sign, ...rest] = idToken.split('.');
  if (!head || !body || !sign || rest.length) return null;
  let header: { alg?: string; kid?: string };
  let claims: { aud?: string; iss?: string; sub?: string; exp?: number; iat?: number };
  let signature: Uint8Array<ArrayBuffer>;
  try {
    header = json(head);
    claims = json(body);
    signature = bytes(sign);
  } catch {
    return null;
  }
  const seconds = now / 1000;
  if (
    header.alg !== 'RS256' ||
    claims.aud !== projectId ||
    claims.iss !== `https://securetoken.google.com/${projectId}` ||
    !claims.sub ||
    !(Number(claims.exp) > seconds) ||
    !(Number(claims.iat) <= seconds + 300)
  ) {
    return null;
  }

  const res = await fetch(KEYS_URL);
  if (!res.ok) throw new Error(`Google keys: ${res.status}`);
  const { keys } = (await res.json()) as { keys: (JsonWebKey & { kid: string })[] };
  const jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) return null;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  const signed = new TextEncoder().encode(`${head}.${body}`);
  return (await crypto.subtle.verify(algorithm.name, key, signature, signed)) ? claims.sub : null;
}
