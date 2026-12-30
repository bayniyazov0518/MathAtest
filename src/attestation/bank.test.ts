import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  assembleTest,
  localize,
  validateBanks,
  type BankQuestion,
  type QuestionBank,
} from './bank';
import { SECTION_IDS, SPEC_2026 } from './spec2026';

const dir = join(import.meta.dirname, 'banks');
const banks: QuestionBank[] = readdirSync(dir)
  .filter((name) => name.endsWith('.json'))
  .map((name) => JSON.parse(readFileSync(join(dir, name), 'utf8')));
const diagnostic = banks.find((bank) => bank.id === 'diagnostika-1')!;

test('all banks are valid together', () => {
  assert.deepEqual(validateBanks(banks), []);
});

test('the validator catches broken questions', () => {
  const broken = structuredClone(diagnostic);
  const [first, second] = broken.questions;
  assert.ok(first.type === 'Y1' && second.type === 'Y1');
  first.wrong = [first.correct, '1'];
  second.id = first.id;
  second.prompt = { kaa: 'a', uz: '', ru: 'b' };
  const problems = validateBanks([broken]).join('\n');
  assert.match(problems, /exactly 3 wrong options/);
  assert.match(problems, /options repeats/);
  assert.match(problems, /duplicate question id/);
  assert.match(problems, /empty uz text/);
});

test('diagnostika-1 matches the specification exactly', () => {
  const { questions, missing, levels } = assembleTest([diagnostic]);
  assert.equal(diagnostic.questions.length, 50);
  assert.equal(questions.length * SPEC_2026.pointsPerQuestion, 100);
  assert.deepEqual(missing, {});
  assert.deepEqual(levels, SPEC_2026.levels);
});

test('a second bank extends the pool without breaking the structure', () => {
  const second = structuredClone(diagnostic);
  second.id = 'second';
  second.questions.forEach((q) => {
    q.id = `second-${q.id}`;
    if (q.section === 'pedagogy') q.level = 'apply';
  });
  for (let run = 0; run < 200; run += 1) {
    const { questions, missing, levels } = assembleTest([diagnostic, second]);
    assert.deepEqual(missing, {});
    assert.deepEqual(levels, SPEC_2026.levels);
    for (const id of SECTION_IDS) {
      assert.equal(questions.filter((q) => q.section === id).length, SPEC_2026.sections[id]);
    }
    assert.equal(new Set(questions.map((q) => q.id)).size, 50);
  }
});

test('gaps are reported, not hidden', () => {
  const exclude = new Set(diagnostic.questions.filter((q) => q.section === 'method').map((q) => q.id));
  const { questions, missing } = assembleTest([diagnostic], { exclude });
  assert.equal(questions.length, 47);
  assert.deepEqual(missing, { method: 3 });
});

/** Parses the numeric answers used in the bank, e.g. "125√3π/3 sm³", "4/3", "0,5". */
function numeric(text: string): number {
  const m = text
    .replace(/ (cm|sm|см)[²³]?$/, '')
    .replace(/°$/, '')
    .replace('−', '-')
    .replace(',', '.')
    .match(/^(-?[\d.]*)(?:√(\d+))?(π)?(?:\/(\d+))?$/);
  assert.ok(m, `not a number: ${text}`);
  return (
    (m[1] === '' ? 1 : Number(m[1])) *
    Math.sqrt(Number(m[2] ?? 1)) *
    (m[3] ? Math.PI : 1) /
    Number(m[4] ?? 1)
  );
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const integrate = (f: (x: number) => number, a: number, b: number, n = 20000) => {
  const h = (b - a) / n;
  return range(0, n - 1).reduce((sum, i) => sum + f(a + (i + 0.5) * h) * h, 0);
};
const { PI, sqrt, sin, cos } = Math;

/** Answers recomputed by brute force or numerically, not by the bank's own solutions. */
const RECOMPUTED: Record<string, () => number> = {
  'd1-01': () => (84 * 126) / gcd(84, 126) / gcd(84, 126),
  'd1-02': () => (2 + 1 / 3 - 3 / 4) / (19 / 24),
  'd1-03': () => sqrt(7 + 4 * sqrt(3)) - sqrt(3),
  'd1-05': () => range(-20, 20).find((a) => 2 ** 3 - 4 * 2 ** 2 + a * 2 + 6 === 4)!,
  'd1-06': () => range(0, 100).find((w) => Math.abs((40 * 0.15) / (40 + w) - 0.1) < 1e-9)!,
  'd1-09': () => range(1, 999).map((i) => i / 999).find((q) => Math.abs(range(0, 400).reduce((s, k) => s + 8 * q ** k, 0) - 12) < 1e-6)!,
  'd1-12': () => range(0, 7).filter((x) => x * x + (7 - x) ** 2 === 25).map((x) => x * (7 - x))[0],
  'd1-13': () => {
    // sin x takes the root value 1/2 or −1; count grid points of step π/6 that satisfy it.
    return range(0, 12).filter((k) => Math.abs(2 * sin((k * PI) / 6) ** 2 + sin((k * PI) / 6) - 1) < 1e-9).length;
  },
  'd1-15': () => {
    let n = 0;
    for (let a = 0; a < 7; a += 1) for (let b = a + 1; b < 7; b += 1) for (let c = b + 1; c < 7; c += 1) if (!(a === 0 && b === 1)) n += 1;
    return n;
  },
  'd1-16': () => (0.6 * 0.02) / (0.6 * 0.02 + 0.4 * 0.03),
  'd1-17': () => range(0, 63).filter((mask) => {
    const picked = range(0, 5).filter((bit) => mask & (1 << bit)).length;
    return 2 * (6 - picked) - picked === 0;
  }).length,
  'd1-18': () => sin(3e-6) / (sqrt(1e-6 + 1) - 1),
  'd1-20': () => integrate((x) => 2 * x - x * x, 0, 2),
  'd1-23': () => (180 / 9) * 7,
  'd1-24': () => 6 * 10 * sin(PI / 6),
  'd1-25': () => ((4 + 16) / 2) * sqrt(((4 + 16) / 2) ** 2 - ((16 - 4) / 2) ** 2),
  'd1-26': () => range(1, 20).find((h) => 4 ** 2 + h ** 2 + 9 ** 2 + h ** 2 === 13 ** 2)!,
  'd1-27': () => Math.hypot(5 - 8 * cos(PI / 3), 8 * sin(PI / 3)),
  'd1-28': () => 6 * 2 * 3 * sqrt(3) * Math.tan(PI / 6),
  'd1-30': () => range(-20, 20).find((m) => 2 * m + -1 * 4 + 2 * -1 === 0)!,
  'd1-31': () => 0.5 * 4 * 4 * sin(PI / 3) * 5 * sqrt(3),
  'd1-32': () => 2 * PI * (sqrt(36) / 2) * sqrt(36),
  'd1-33': () => integrate((z) => PI * ((10 * cos(PI / 3) * z) / (10 * sin(PI / 3))) ** 2, 0, 10 * sin(PI / 3)),
  'd1-34': () => 6 * 6 + 4 * 0.5 * 6 * 5,
  'd1-35': () => (Math.hypot(1, 1, 1) / 1) ** 3,
};

const byId = (id: string): BankQuestion => diagnostic.questions.find((q) => q.id === id)!;

test('numeric answers agree with an independent calculation, and no wrong option does', () => {
  for (const [id, compute] of Object.entries(RECOMPUTED)) {
    const q = byId(id);
    assert.ok(q.type === 'Y1');
    const expected = compute();
    const close = (text: string) => Math.abs(numeric(text) - expected) < 1e-4 * Math.max(1, Math.abs(expected));
    for (const lang of ['kaa', 'uz', 'ru'] as const) {
      assert.ok(close(localize(q.correct, lang)), `${id}: ${localize(q.correct, lang)} ≠ ${expected}`);
      for (const w of q.wrong) assert.ok(!close(localize(w, lang)), `${id}: a wrong option is right`);
    }
  }
});

test('the remaining maths answers hold when values are substituted', () => {
  const samples = [-7.3, -2.5, 0.4, 1.7, 5.2, 9.1];
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  // d1-04
  assert.ok(samples.every((x) => near((x ** 3 - 8) / (x * x + 2 * x + 4), x - 2)));
  // d1-07: divisible by 6 always, by 4, 5 and 12 not always
  const always = (d: number) => range(2, 200).every((n) => (n ** 3 - n) % d === 0);
  assert.deepEqual([6, 4, 5, 12].map(always), [true, false, false, false]);
  // d1-08
  assert.ok(samples.every((x) => near(x * x - 5 * x + 6, (x - 2) * (x - 3)) && near(x * x - x - 6, (x - 3) * (x + 2)) && near(x * x + 5 * x + 6, (x + 2) * (x + 3))));
  // d1-10
  assert.deepEqual(range(-50, 50).filter((a) => (2 * a) ** 2 - 4 * (a + 6) === 0), [-2, 3]);
  // d1-11: (1; 5)
  const holds = (x: number) => x > 1 && Math.log(x - 1) / Math.log(0.5) > -2;
  assert.deepEqual([0.5, 1.001, 4.5, 4.999, 5.001, 9].map(holds), [false, true, true, true, false, false]);
  // d1-14
  assert.deepEqual(range(-10, 10).filter((x) => sqrt(2 * x + 3) === x), [3]);
  // d1-19: decreasing exactly on [−1; 3]
  const f = (x: number) => x ** 3 - 3 * x * x - 9 * x + 2;
  const falls = (x: number) => f(x + 1e-4) < f(x);
  assert.deepEqual([-3, -1.01, -0.99, 1, 2.99, 3.01, 5].map(falls), [false, false, true, true, true, false, false]);
});
