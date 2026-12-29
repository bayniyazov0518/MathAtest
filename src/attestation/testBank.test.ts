import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { starterSection, getMathQuestionBank } from '../data/mathQuestionBank';
import { TRANSLATIONS } from '../i18n/translations';
import type { CustomTest } from '../types';
import { parseMath } from '../utils/mathNotation';
import { localize, type QuestionBank } from './bank';
import { resolvePoints, type Vec } from './figure';
import { pickableQuestions, readyQuestions, testInLanguage } from './testBank';

const read = (name: string): QuestionBank =>
  JSON.parse(readFileSync(join(import.meta.dirname, 'banks', name), 'utf8'));
const bank = read('test-bazasi-1.json');
const drawn = read('test-bazasi-2.json');
const LANGS = ['kaa', 'uz', 'ru'] as const;
const { PI, sqrt, sin, cos, tan, log, abs, hypot, cbrt, E } = Math;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
const close = (a: number, b: number) => abs(a - b) < 1e-4 * Math.max(1, abs(b));
const integrate = (f: (x: number) => number, a: number, b: number, n = 20000) =>
  sum(range(0, n - 1).map((i) => (f(a + ((i + 0.5) * (b - a)) / n) * (b - a)) / n));
const slope = (f: (x: number) => number, x: number) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
const permutations = <T,>(items: T[]): T[][] =>
  items.length ? items.flatMap((x, i) => permutations(items.filter((_, j) => j !== i)).map((p) => [x, ...p])) : [[]];
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
/** Roots of f on [a, b]: sign changes and touching points of a fine grid. */
const roots = (f: (x: number) => number, a: number, b: number, n = 120000) => {
  const found: number[] = [];
  const at = (i: number) => a + ((b - a) * i) / n;
  for (let i = 0; i <= n; i += 1) {
    const y = f(at(i));
    const small = abs(y) < 1e-7 && abs(y) <= abs(f(at(i - 1))) && abs(y) <= abs(f(at(i + 1)));
    const crosses = i < n && y * f(at(i + 1)) < 0 && abs(y) < 1;
    if ((small || crosses) && !(found.length && at(i) - found[found.length - 1] < 3 * ((b - a) / n))) found.push(at(i));
  }
  return found;
};
const poly = (a: number[], b: number[]) =>
  range(0, a.length + b.length - 2).map((k) => sum(a.map((x, i) => x * (b[k - i] ?? 0))));
const power = (p: number[], n: number): number[] => (n ? poly(power(p, n - 1), p) : [1]);
const dice = range(1, 6).flatMap((a) => range(1, 6).map((b) => [a, b]));

/** Answers found by search, simulation of the condition or numerically, not from the bank's solutions. */
const NUMBERS: Record<string, () => number> = {
  n01: () => Number((3n ** 45n + 4n ** 45n) % 5n),
  n02: () => sum(range(1, 63).map((k) => 1 / (sqrt(k + 1) + sqrt(k)))),
  n04: () => Number(((5n * 10n ** 100n) / 11n) % 10n),
  n05: () => String(2n ** 15n * 5n ** 12n).length,
  n08: () => (3 * (12 * 5 + 7) + 4) % 12,
  n09: () => sqrt(11 - 6 * sqrt(2)) + sqrt(2),
  n10: () => (180 + 420) / ((54 * 1000) / 3600),
  e01: () => 4 ** 2 + 1 ** 2,
  e02: () => (8 ** 2 + 2 * 2 ** 2) / (8 * 2),
  e04: () => cbrt(4) * cbrt(16) - cbrt(-27),
  e05: () => range(2, 31).reduce((p, k) => (p * log(k + 1)) / log(k), 1),
  e06: () => 9 ** (log(4) / log(3)),
  e08: () => sin((75 * PI) / 180) + sin((15 * PI) / 180),
  e09: () => tan(PI - Math.asin(3 / 5)),
  e10: () => sin(2.1) / sin(0.7) - cos(2.1) / cos(0.7),
  e12: () => range(1, 89).reduce((p, k) => p * tan((k * PI) / 180), 1),
  e13: () => Math.asin(sqrt(3) / 2) + Math.acos(-1 / 2),
  e14: () => ((x) => x ** 3 + 2 * x * x + 5)((sqrt(5) - 1) / 2),
  e15: () => sum(poly(power([-1, 2], 3), power([2, 1], 2))),
  e16: () => Math.min(...range(-1000, 1000).map((i) => 2 * (i / 100) ** 2 - 12 * (i / 100) + 25)),
  p01: () => 90 / 9,
  p02: () => 16 - 19,
  p03: () => 4 * 2 ** 4 + 4 * 2 ** 5,
  p04: () => sum(range(0, 60).map((k) => (-1 / 3) ** k)),
  p05: () => sum(range(0, 14).map((k) => 20 + 4 * k)),
  p06: () => sum(range(1, 5).map((k) => 4 + 6 * k)),
  p07: () => range(1, 9).reduce((a, n) => a + 2 * n, 2),
  p08: () => range(1, 100).find((b) => (b / 4) * (b / 2) * b * (b * 2) * (b * 4) === 243)!,
  q01: () => range(-10, 10).find((x) => 2 ** (x + 2) + 2 ** x === 40)!,
  q02: () => roots((x) => 9 ** x - 3 ** x - 6, -5, 3)[0],
  q03: () => range(1, 100).find((x) => close(Math.log2(x) + Math.log2(x) / 2, 6))!,
  q04: () => sum(range(-4, 50).filter((x) => x * x > 1 && x * x - 1 === x + 5)),
  q05: () => range(-9, 9).filter((x) => x * x >= 4 && (x - 1) * sqrt(x * x - 4) === 0).length,
  q06: () => range(-50, 50).filter((x) => abs(x + 1) + abs(x - 4) === 5).length,
  q07: () => range(-50, 50).filter((x) => abs(x * x - 5) < 4).length,
  q08: () => sum(roots((x) => (x + 1) * (x + 2) * (x + 3) * (x + 4) - 24, -12, 12)),
  q09: () => range(-50, 50).filter((x) => x !== -2 && ((x - 1) ** 2 * (x - 5)) / (x + 2) <= 0).length,
  q10: () => sum(range(1, 50).filter((x) => x ** 4 - 13 * x * x + 36 === 0)),
  q11: () => range(-5, 5).flatMap((x) => range(-5, 5).filter((y) => x * y === 12 && x * x + y * y === 25)).length,
  q12: () => range(-20, 20).flatMap((x) => range(-20, 20).filter((y) => 3 * x + 2 * y === 16 && 5 * x - y === 5).map((y) => x + y))[0],
  q13: () => sum(range(1, 23).map((k) => (k * PI) / 12).filter((x) => close(tan(x), sqrt(3)))),
  q14: () => range(0, 24).map((k) => (k * PI) / 12).filter((x) => abs(cos(2 * x) + 3 * sin(x) - 2) < 1e-9).length,
  q16: () => range(-50, 50).filter((x) => 0.5 ** (x * x - 3 * x) >= 1 / 16).length,
  q17: () => range(-20, 20).find((a) => [1, 2, 5].every((x) => a * x + 6 === 3 * x + 2 * a))!,
  q18: () => range(-20, 20).find((a) => range(1, 9).some((x) => x * x - 4 * x + a === 0 && 9 * x * x - 12 * x + a === 0))!,
  q19: () => range(1, 200).find((v) => close(180 / v - 180 / (v + 15), 1))!,
  k01: () => range(1, 8).flatMap((a) => range(1, 8).flatMap((b) => range(1, 8).filter((c) => a !== b && b !== c && a !== c))).length,
  k02: () => range(1000, 9999).filter((n) => new Set(String(n)).size === 4).length,
  k03: () => permutations([1, 2, 3, 4, 5]).filter((p) => Number(p.join('')) % 4 === 0).length,
  k04: () => range(1, 10).flatMap((a) => range(a + 1, 10)).length,
  k05: () => range(0, 15).find((both) => 18 + 15 - both + 5 === 30)!,
  k06: () => range(0, 63).filter((mask) => mask & 1 && range(0, 5).filter((bit) => mask & (1 << bit)).length === 3).length,
  b01: () => dice.filter(([a, b]) => a > b).length / 36,
  b02: () => sum([1, 2, 3].map((k) => choose(3, k) * 0.6 ** k * 0.4 ** (3 - k))),
  b03: () => 1 / permutations([...'KITAP']).length,
  b04: () => choose(9, 2) / choose(12, 2),
  b05: () => 6 * 15 - 5 * 13,
  b06: () => range(0, 11999).filter((i) => abs((i + 0.5) / 1000 - 6) < 2).length / 12000,
  b07: () => range(0, 9).flatMap((a) => range(0, 9).filter((b) => b !== a && b < 2)).length / 90,
  b08: () => range(0, 100).map((k) => k / 100).find((p) => close(0.5 + p - 0.5 * p, 0.8))!,
  m01: () => power([1, 1], 9)[7],
  m02: () => power([1, -2], 5)[3],
  m03: () => (1 + sqrt(3)) ** 4 + (1 - sqrt(3)) ** 4,
  m04: () => range(2, 50).find((n) => n + choose(n, 2) === 45)!,
  a01: () => slope((x) => x * log(x), E),
  a02: () => slope((x) => (2 * x + 1) ** 3, 1),
  a04: () => ((x) => (x * x - 9) / (sqrt(x + 1) - 2))(3 + 1e-6),
  a05: () => Math.max(...range(0, 7000).map((i) => 1 + i / 1000).map((x) => x + 16 / x)),
  a06: () => integrate((x) => 3 * x * x + 4 * x, 0, 1),
  a07: () => integrate((x) => abs(x - 1), 0, 3),
  a08: () => integrate((x) => 1 / sqrt(x), 1, 4),
  a09: () => integrate((x) => x ** 3, 0, 2),
  a10: () => ((x) => x * x + 3 * x)(5 - 2),
  a11: () => range(-50, 50).find((x) => x !== -3 && (2 * x - 1) / (x + 3) === 1)!,
  a12: () => range(1, 24).map((k) => (k * PI) / 6).find((T) => [0.3, 1.1, 2.7].every((x) => close(sin(3 * (x + T)) + cos(2 * (x + T)), sin(3 * x) + cos(2 * x))))!,
  g01: () => sqrt(21 * (21 - 13) * (21 - 14) * (21 - 15)),
  g02: () => range(1, 50).find((b) => close(hypot(5, b) / 2, 6.5))!,
  g03: () => range(3, 15).find((c) => close(sqrt(2 * 49 + 2 * 81 - c * c) / 2, 4))!,
  g04: () => 4 * hypot(5, 12),
  g07: () => 2 * sqrt(13 ** 2 - 5 ** 2),
  g08: () => (6 * sqrt(3)) / (2 * sin(PI / 3)),
  g09: () => 5 / sin(PI / 6),
  g10: () => 360 / 24,
  g11: () => hypot((-2 + 6) / 2, (5 - 1) / 2),
  g12: () => hypot(3, -4),
  // Bases 4 and 6 at distances 2 and 3 from the meeting point: areas 4 and 9.
  g13: () => ((4 + 6) / 2) * (2 + 3),
  g14: () => PI * (hypot(2, 2) ** 2 - 2 ** 2),
  s01: () => integrate(() => PI * 9, 0, 5),
  s02: () => PI * 3 * 6,
  s04: () => (((sqrt(3) / 4) * 36) * sqrt(4 ** 2 - (6 / sqrt(3)) ** 2)) / 3,
  s05: () => 2 * 3 * 5,
  s07: () => sqrt(17 ** 2 - 8 ** 2),
  s08: () => hypot(4, 4, 4),
  s09: () => integrate((z) => PI * ((3 * z) / 4) ** 2, 0, 4),
  s10: () => range(-20, 20).find((m) => m === 2 * 3)!,
};

/** "5π/3", "6√3 sm³", "−3/4", "4,5", "45 km/saat" as a number; null if it is something else. */
function numeric(text: string): number | null {
  const m = text
    .replace(/ (sm|см|km|m)([²³]|\/\S+)?$/, '')
    .replace('−', '-')
    .replace(',', '.')
    .match(/^(-?)([\d.]*)(?:√(\d+))?([πe])?(?:\/(\d+))?$/);
  if (!m) return null;
  const constant = m[4] === 'π' ? PI : m[4] === 'e' ? E : 1;
  return ((m[1] ? -1 : 1) * Number(m[2] || 1) * sqrt(Number(m[3] ?? 1)) * constant) / Number(m[5] ?? 1);
}

type Points = Record<string, Vec>;
const dist = (a: Vec, b: Vec) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const area = (...p: Vec[]) =>
  abs(sum(p.map((a, i) => a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1]))) / 2;
const heron = (a: Vec, b: Vec, c: Vec) => {
  const [x, y, z] = [dist(a, b), dist(b, c), dist(c, a)];
  const half = (x + y + z) / 2;
  return sqrt(half * (half - x) * (half - y) * (half - z));
};
const angle = (a: Vec, v: Vec, b: Vec) =>
  (Math.acos((dist(a, v) ** 2 + dist(b, v) ** 2 - dist(a, b) ** 2) / (2 * dist(a, v) * dist(b, v))) * 180) / PI;

/** The answers to the questions with drawings, measured on the drawings themselves. */
const MEASURED: Record<string, (p: Points) => number> = {
  g01: (p) => dist(p.A, p.C),
  g02: (p) => area(p.A, p.E, p.F),
  g03: (p) => angle(p.A, p.D, p.C),
  g04: (p) => PI * (dist(p.O, p.A) ** 2 - 6 ** 2),
  g05: (p) => (area(p.B, p.M, p.N) * 48) / area(p.A, p.B, p.C, p.D),
  g06: (p) => dist(p.C, p.H),
  g07: (p) => area(p.A, p.C, p.E),
  g08: (p) => area(p.A, p.B, p.C, p.D) - (PI * dist(p.A, p.B) ** 2) / 4,
  g09: (p) => area(p.A, p.B, p.C, p.D),
  g10: (p) => angle(p.A, p.D, p.C),
  g11: (p) => (close(dist(p.A, p.M), 9) && close(dist(p.B, p.N), 12) ? area(p.A, p.B, p.C) : NaN),
  g12: (p) => angle(p.A, p.K, p.B),
  g13: (p) => (2 * area(p.O, p.A, p.B)) / dist(p.A, p.B),
  // The circle touches the arc and both radii only if all three agree.
  g14: (p) => (close(9 - dist(p.O, p.I), p.I[1]) && close(angle(p.A, p.O, p.I), 30) ? p.I[1] : NaN),
  g15: (p) => dist(p.A, p.H),
  g16: (p) => area(p.A, p.C, p.F),
  s01: (p) => heron(p.B, p.D, p['C₁']),
  s02: (p) => dist(p.A, p.B) * dist(p.B, p.C) * dist(p.A, p['A₁']),
  s03: (p) => 4 * heron(p.S, p.C, p.D),
  s04: (p) => (PI * dist(p.O, p.B) ** 2 * dist(p.S, p.O)) / 3,
  s05: (p) => integrate((z) => PI * 9 - PI * ((3 * z) / 6) ** 2, 0, dist(p.O, p.S)),
  a01: () => 5 ** 2 - 4 * 5 + 3,
  a02: () => range(-9, 9).find((x) => (x - 0.1) ** 2 - (x - 0.1) - 6 > 0 && (x + 0.1) ** 2 - (x + 0.1) - 6 < 0)!,
  a03: (p) => area(p.O, p.M, p.N),
};

/** Checked by substitution in the next tests. */
const OTHER = ['n03', 'n06', 'n07', 'e03', 'e07', 'e11', 'q15', 'q20', 'a03', 'a13', 'a14', 'g05', 'g06', 's03', 's06'];
const byId = new Map(bank.questions.map((q) => [q.id.replace('t1-', ''), q]));

test('every answer of the test bank is recomputed', () => {
  assert.deepEqual([...Object.keys(NUMBERS), ...OTHER].sort(), [...byId.keys()].sort());
});

test('numeric answers agree with an independent calculation, and no wrong option does', () => {
  for (const [id, compute] of Object.entries(NUMBERS)) {
    const q = byId.get(id)!;
    assert.ok(q.type === 'Y1');
    const expected = compute();
    for (const lang of LANGS) {
      const right = numeric(localize(q.correct, lang));
      assert.ok(right !== null && close(right, expected), `${id}: ${localize(q.correct, lang)} ≠ ${expected}`);
      for (const wrong of q.wrong) {
        const value = numeric(localize(wrong, lang));
        assert.ok(value === null || !close(value, expected), `${id}: ${localize(wrong, lang)} is right too`);
      }
    }
  }
});

test('answers to the questions with drawings agree with the drawings', () => {
  const ids = drawn.questions.map((q) => q.id.replace('t2-', ''));
  assert.deepEqual(Object.keys(MEASURED).sort(), [...ids].sort());
  for (const q of drawn.questions) {
    assert.ok(q.type === 'Y1' && q.figures);
    assert.deepEqual(Object.keys(q.figures), ['main'], q.id);
    const id = q.id.replace('t2-', '');
    const expected = MEASURED[id](resolvePoints(q.figures.main));
    const value = (text: string) => {
      const minus = /^\((\d+) − (\d+)π\)/.exec(text);
      return minus ? Number(minus[1]) - Number(minus[2]) * PI : numeric(text.replace(/°$|^x = /g, ''));
    };
    for (const lang of LANGS) {
      const right = value(localize(q.correct, lang));
      assert.ok(right !== null && close(right, expected), `${q.id}: ${localize(q.correct, lang)} ≠ ${expected}`);
      for (const wrong of q.wrong) {
        const other = value(localize(wrong, lang));
        assert.ok(other !== null && !close(other, expected), `${q.id}: ${localize(wrong, lang)}`);
      }
    }
  }
});

test('questions can be saved in Firestore: no undefined and no list directly in a list', () => {
  const check = (value: unknown, path: string, inList = false): void => {
    assert.notEqual(value, undefined, path);
    if (Array.isArray(value)) {
      assert.ok(!inList, `${path}: a list in a list`);
      value.forEach((item, i) => check(item, `${path}[${i}]`, true));
    } else if (value && typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) check(item, `${path}.${key}`);
    }
  };
  const items = pickableQuestions([bank, drawn], 'kaa');
  assert.equal(items.filter((item) => item.question.figure).length, drawn.questions.length);
  for (const { question } of items) check(question, question.id);
});

test('the other answers hold when values are substituted', () => {
  const answer = (id: string) => {
    const q = byId.get(id)!;
    assert.ok(q.type === 'Y1');
    return localize(q.correct, 'kaa');
  };
  assert.equal(answer('n03'), `${Math.round((1 / 0.8 - 1) * 100)}%`);
  assert.equal(answer('n06'), `${Math.round(((4 * 0.3 + 6 * 0.6) / 10) * 100)}%`);
  assert.equal(answer('n07'), '8 : 15');
  assert.ok(close((2 / 3) * (4 / 5), 8 / 15));
  assert.equal(answer('e03'), '√a');
  assert.ok(close((7 - 3) / (sqrt(7) - sqrt(3)) - sqrt(3), sqrt(7)));
  assert.equal(answer('e07'), '3a + 2b');
  assert.ok(close(log(72) / log(5), (3 * log(2)) / log(5) + (2 * log(3)) / log(5)));
  assert.equal(answer('e11'), 'tg α');
  assert.ok(close((1 - cos(1.4)) / sin(1.4), tan(0.7)));
  assert.equal(answer('q15'), '(π/6; 5π/6)');
  assert.deepEqual([0.5, 0.53, 2.61, 2.63, 4].map((x) => sin(x) > 0.5), [false, true, true, false, false]);
  assert.equal(answer('q20'), '[−6; 3)');
  assert.deepEqual([-6.1, -6, -3, 0, 2.99, 3, 5].map((x) => x >= -6 && sqrt(x + 6) > x), [false, true, true, true, true, false, false]);
  assert.equal(answer('a03'), 'y = x − 3');
  const parabola = (x: number) => x * x - 3 * x + 1;
  assert.ok(close(slope(parabola, 2), 1) && parabola(2) === 2 - 3);
  assert.equal(answer('a13'), '[1; 5]');
  assert.deepEqual([3 - 2 * cos(0), 3 - 2 * cos(PI)], [1, 5]);
  assert.equal(answer('a14'), 'y = x · sin x');
  const even = (f: (x: number) => number) => [0.4, 1.3, 2.2].every((x) => close(f(x), f(-x)));
  assert.deepEqual(
    [(x: number) => x * sin(x), (x: number) => x + cos(x), (x: number) => x ** 3, (x: number) => x * x * sin(x)].map(even),
    [true, false, false, false]
  );
  assert.equal(answer('g05'), '13 : 19');
  assert.ok(close((5 + 8) / (8 + 11), 13 / 19));
  assert.equal(answer('g06'), '90°');
  assert.equal(180 - (3 * 180) / (2 + 4), 90);
  assert.equal(answer('s03'), '4 : 9');
  assert.ok(close((8 / 27) ** (2 / 3), 4 / 9));
  assert.equal(answer('s06'), '60°');
  assert.ok(close(Math.acos(5 / (5 * 2)), PI / 3));
});

test('the picker gets every question with its answer in the right place', () => {
  for (const lang of LANGS) {
    const items = pickableQuestions([bank], lang);
    assert.equal(items.length, bank.questions.length);
    for (const { question, section } of items) {
      const q = bank.questions.find((item) => item.id === question.id)!;
      assert.ok(q.type === 'Y1' && q.section === section && question.options.length === 4);
      assert.equal(question.options[question.correctIndex], localize(q.correct, lang));
    }
    const places = [0, 1, 2, 3].map((i) => items.filter((item) => item.question.correctIndex === i).length);
    assert.ok(Math.min(...places) >= items.length / 8, `answers are bunched: ${places}`);
  }
  for (const q of getMathQuestionBank('kaa')) assert.ok(starterSection(q.id));
});

test('formulas in the bank are recognised', () => {
  for (const q of [...bank.questions, ...drawn.questions]) {
    for (const lang of LANGS) {
      const left = parseMath(localize(q.prompt, lang) + '\n' + localize(q.solution, lang))
        .filter((segment) => segment.type === 'text')
        .map((segment) => segment.value)
        .join('¦');
      assert.doesNotMatch(left, /[√∛∫^⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/, `${q.id} ${lang}: ${left}`);
    }
  }
});

test('a published test follows the reader, whatever language it was made in', () => {
  const typed = { ...getMathQuestionBank('kaa')[0], id: 'custom_1', prompt: 'Óz sorawım' };
  const publish = (lang: (typeof LANGS)[number]): CustomTest => ({
    id: 'x', title: 'Test', description: TRANSLATIONS[lang].methodist.defaultDesc, topic: 'all', cadence: 'weekly',
    durationMin: 20, authorId: 'm', cohortGroup: 'math-25',
    questions: [...readyQuestions([bank, drawn], lang).values(), typed],
  });
  for (const made of LANGS) {
    for (const lang of LANGS) {
      // The languages differ only in words: the same answer stays in the same place.
      publish(made).questions.forEach((q, i) => assert.equal(q.correctIndex, publish(lang).questions[i].correctIndex));
      assert.deepEqual(testInLanguage(publish(made), readyQuestions([bank, drawn], lang), lang), publish(lang));
    }
  }
});

test('the banks loaded for published tests are exactly those of the picker', () => {
  const dir = join(import.meta.dirname, 'banks');
  for (const name of readdirSync(dir).filter((item) => item.endsWith('.json'))) {
    assert.equal(name.startsWith('test-bazasi-'), read(name).use === 'tests', name);
  }
});

test('the standards and pedagogy questions with numbered statements are well formed', () => {
  const files = ['test-bazasi-3.json', 'standart-pedagogika-2.json'].map(read);
  assert.deepEqual([...new Set(files[0].questions.map((q) => q.section))].sort(), ['pedagogy', 'standards']);
  assert.equal(pickableQuestions([files[0]], 'kaa').length, files[0].questions.length);
  let checked = 0;
  for (const q of files.flatMap((item) => item.questions)) {
    const numbered = LANGS.map((lang) => localize(q.prompt, lang).match(/^\d\) /gm)?.length ?? 0);
    assert.equal(new Set(numbered).size, 1, `${q.id}: languages differ`);
    if (!numbered[0]) continue;
    assert.ok(q.type === 'Y1');
    checked += 1;
    for (const option of [q.correct, ...q.wrong]) {
      const numbers = localize(option, 'kaa').split(', ').map(Number);
      assert.deepEqual(numbers, [...new Set(numbers)].sort((a, b) => a - b), q.id);
      assert.ok(numbers.every((n) => n >= 1 && n <= numbered[0]), q.id);
    }
    // The solution explains each statement left out, so the key cannot drift from it.
    const right = localize(q.correct, 'kaa').split(', ');
    const named = [...localize(q.solution, 'kaa').matchAll(/(\d)-(?:háreket|talap)/g)].map((m) => m[1]);
    for (const n of named) assert.ok(!right.includes(n), `${q.id}: ${n}`);
    if (named.length) assert.equal(named.length + right.length, numbered[0], q.id);
  }
  assert.ok(checked >= 12, `only ${checked} checked`);
});
