import type { Explanation } from './api';

/** The part of Cloudflare D1 used here. */
export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
}

const today = (now: number) => new Date(now).toISOString().slice(0, 10);

async function count(db: Database, day: string, who: string): Promise<number> {
  const row = await db
    .prepare(
      `INSERT INTO usage (day, who, count) VALUES (?, ?, 1)
       ON CONFLICT (day, who) DO UPDATE SET count = count + 1 RETURNING count`
    )
    .bind(day, who)
    .first<{ count: number }>();
  return row!.count;
}

/** Counts one AI request; false when the teacher's or the whole site's daily limit is used up. */
export async function takeQuota(
  db: Database,
  uid: string,
  limits: { teacher: number; site: number },
  now = Date.now()
): Promise<boolean> {
  const day = today(now);
  const own = await count(db, day, uid);
  // Old counters are of no use; the first request of a teacher's day clears them.
  if (own === 1) await db.prepare('DELETE FROM usage WHERE day < ?').bind(day).run();
  if (own > limits.teacher) return false;
  return (await count(db, day, '*')) <= limits.site;
}

/** The same request text always gives the same key, so a changed question is explained anew. */
export async function cacheKey(...parts: string[]): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(parts));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function loadExplanation(db: Database, key: string): Promise<Explanation | null> {
  const row = await db
    .prepare('SELECT body FROM explanations WHERE key = ?')
    .bind(key)
    .first<{ body: string }>();
  return row && (JSON.parse(row.body) as Explanation);
}

export async function saveExplanation(db: Database, key: string, value: Explanation): Promise<void> {
  await db
    .prepare('INSERT OR REPLACE INTO explanations (key, body, created) VALUES (?, ?, ?)')
    .bind(key, JSON.stringify(value), new Date().toISOString())
    .run();
}
