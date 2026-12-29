import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { givenElements, stepViews, validateBanks, type QuestionBank } from './bank';
import { exactValue, layoutFigure, resolvePoints, type Vec } from './figure';

const dir = join(import.meta.dirname, 'banks');
const load = (name: string): QuestionBank => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const bank = load('sizilmali-1.json');
const byId = (id: string) => bank.questions.find((q) => q.id === id)!;
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('exact values are read as written', () => {
  close(exactValue('3√3')!, 3 * Math.sqrt(3));
  close(exactValue('−√3/2')!, -Math.sqrt(3) / 2);
  close(exactValue('2,5')!, 2.5);
  for (const text of ['r', '', '−', '2a']) assert.equal(exactValue(text), null);
});

test('s1-01: the shaded area measured on the drawing is the answer', () => {
  const p = resolvePoints(byId('s1-01').figures!.main);
  const list = ['N', 'M', 'C', 'D'].map((name) => p[name]);
  const twice = list.reduce((sum, [x, y], i) => {
    const [nx, ny] = list[(i + 1) % list.length];
    return sum + x * ny - nx * y;
  }, 0);
  close(Math.abs(twice) / 2, 60);
});

test('s1-02: the sphere touches the base and every side face', () => {
  const p = resolvePoints(byId('s1-02').figures!.main);
  const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const distance = (from: Vec, [a, b, c]: Vec[]) => {
    const [u, v, w] = [minus(b, a), minus(c, a), minus(from, a)];
    const n: Vec = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return Math.abs(n[0] * w[0] + n[1] * w[1] + n[2] * w[2]) / Math.hypot(...n);
  };
  for (const face of ['ABC', 'SAB', 'SBC', 'SCD', 'SDA']) {
    close(distance(p.I, [...face].map((name) => p[name])), Math.sqrt(3));
  }
});

test('the statement hides what the solution adds, and every line drawn stays to the end', () => {
  const given = givenElements(byId('s1-02'));
  assert.ok(given.includes('side'));
  for (const id of ['sphere', 'section', 'angleK', 'SO']) assert.ok(!given.includes(id), id);
  const views = stepViews(byId('s1-02'));
  assert.ok(!views[0]!.shown.includes('sphere'));
  const lines = byId('s1-02').figures!.main.elements.filter((el) => !('area' in el));
  assert.deepEqual(views[4]!.shown, lines.map((el) => el.id));
  assert.ok(views[1]!.shown.includes('section'));
  // Only the area the problem asks about is shaded in the statement.
  const plane = givenElements(byId('s1-01'));
  const areas = byId('s1-01').figures!.main.elements.filter((el) => 'area' in el && plane.includes(el.id));
  assert.deepEqual(areas.map((el) => el.id), ['shaded']);
  assert.equal(views[2]!.figure, byId('s1-02').figures!.section);
});

test('every drawing in the banks can be laid out', () => {
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.json'))) {
    for (const q of load(name).questions) {
      for (const figure of Object.values(q.figures ?? {})) {
        const { width, height, shapes } = layoutFigure(figure);
        assert.ok(width > 0 && height > 0 && shapes.length > 0);
        assert.doesNotMatch(JSON.stringify(shapes), /NaN|null/);
      }
    }
  }
});

test('the validator catches a drawing that disagrees with its problem', () => {
  const broken = structuredClone(bank);
  const [plane, solid] = broken.questions;
  plane.figures!.main.points.C = [13, 12];
  plane.solutionSteps![0].mark = ['nothing'];
  solid.figures!.main.points.O = { mid: ['A', 'X'] };
  const problems = validateBanks([broken]).join('\n');
  assert.match(problems, /label 12 sm, but the drawing has/);
  assert.match(problems, /unknown element nothing/);
  assert.match(problems, /unknown point X/);
});
