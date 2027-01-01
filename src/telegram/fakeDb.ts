import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { Database } from './reminders';

/** For tests: Cloudflare's D1 is SQLite, so an SQLite database in memory stands in for it. */
export function fakeDb(): Database & { rows(): Record<string, unknown>[] } {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../../cloudflare/bot-schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql: string, values: SQLInputValue[] = []) => ({
    bind: (...next: unknown[]) => prepare(sql, next as SQLInputValue[]),
    run: async () => sqlite.prepare(sql).run(...values),
    all: async <T>() => ({ results: sqlite.prepare(sql).all(...values) as T[] }),
  });
  return { prepare, rows: () => sqlite.prepare('SELECT * FROM teachers').all() };
}
