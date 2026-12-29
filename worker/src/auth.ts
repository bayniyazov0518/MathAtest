/**
 * Checks a Firebase ID token, so that only signed-in teachers can spend the AI quota.
 * Rules: https://firebase.google.com/docs/auth/admin/verify-id-tokens
 */
const KEYS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const CLOCK_SKEW_SEC = 60;

type Jwk = JsonWebKey & { kid?: string };
let cached: { keys: Jwk[]; until: number } | null = null;

async function publicKeys(now: number): Promise<Jwk[]> {
  if (cached && cached.until > now) return cached.keys;
  const response = await fetch(KEYS_URL);
  if (!response.ok) throw new Error(`Google keys: HTTP ${response.status}`);
  const { keys } = (await response.json()) as { keys: Jwk[] };
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get('Cache-Control') ?? '')?.[1] ?? 300);
  cached = { keys, until: now + maxAge * 1000 };
  return keys;
}

function decode(part: string): Uint8Array<ArrayBuffer> {
  const binary = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

const parse = (part: string): Record<string, unknown> =>
  JSON.parse(new TextDecoder().decode(decode(part)));

/** The teacher's uid, or null when the token is not a valid one for this project. */
export async function verifyIdToken(
  token: string,
  projectId: string,
  now = Date.now()
): Promise<string | null> {
  const [head, body, signature, ...rest] = token.split('.');
  if (!head || !body || !signature || rest.length > 0) return null;
  let header: Record<string, unknown>;
  let claims: Record<string, unknown>;
  let signed: Uint8Array<ArrayBuffer>;
  try {
    header = parse(head);
    claims = parse(body);
    signed = decode(signature);
  } catch {
    return null;
  }

  const seconds = now / 1000;
  const { sub, exp, iat } = claims;
  if (
    header.alg !== 'RS256' ||
    claims.aud !== projectId ||
    claims.iss !== `https://securetoken.google.com/${projectId}` ||
    claims.email_verified !== true ||
    typeof sub !== 'string' ||
    !sub ||
    typeof exp !== 'number' ||
    exp <= seconds ||
    typeof iat !== 'number' ||
    iat > seconds + CLOCK_SKEW_SEC
  ) {
    return null;
  }

  const jwk = (await publicKeys(now)).find((key) => key.kid === header.kid);
  if (!jwk) return null;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  const data = new TextEncoder().encode(`${head}.${body}`);
  return (await crypto.subtle.verify(algorithm, key, signed, data)) ? sub : null;
}
