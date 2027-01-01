import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getStarterPracticeBank } from '../data/mathQuestionBank';
import { bankUse, localize, validateBanks, withSolutions, type QuestionBank, type Tips } from './bank';
import { layoutFigure } from './figure';

const dir = join(import.meta.dirname, 'banks');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const starterSolutions = read(join(dir, '../../data/starterSolutions.json'));
const banks: QuestionBank[] = [
  withSolutions(getStarterPracticeBank(), starterSolutions),
  ...readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => read(join(dir, name))),
];
const tips: Tips = read(join(dir, '../tips.json'));
const questions = banks.flatMap((bank) => bank.questions);

/** Value of an expression that holds only numbers, or null when it has letters in it. */
function valueOf(text: string): number | null {
  const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  let s = text
    .replace(/(\d+)!/g, (_, n) => String(Array.from({ length: Number(n) }, (_x, i) => i + 1).reduce((a, b) => a * b, 1)))
    .replace(/(\d+)%/g, '($1/100)')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `**${[...run].map((ch) => superscripts.indexOf(ch)).join('')}`)
    .replace(/\^\(/g, '**(')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/log₂(\d+)/g, 'Math.log2($1)')
    .replace(/log₃(\d+)/g, '(Math.log($1)/Math.log(3))')
    .replace(/arcsin\(/g, 'Math.asin(')
    .replace(/arccos\(/g, 'Math.acos(')
    .replace(/(sin|cos|tg) (\d+)°/g, (_, f, n) => `Math.${f === 'tg' ? 'tan' : f}(${n}*Math.PI/180)`)
    .replace(/(cos|sin) π/g, 'Math.$1(Math.PI)')
    .replace(/(cos|sin) 0/g, 'Math.$1(0)')
    .replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/√\(/g, 'Math.sqrt(')
    .replace(/π/g, 'Math.PI')
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/ : /g, '/')
    .replace(/([\d)])(?=Math|\()/g, '$1*')
    .replace(/(Math\.\w+)\*\(/g, '$1(')
    .replace(/log2\*\(/g, 'log2(');
  if (/[^\d+\-*/(). ]/.test(s.replace(/Math\.(sqrt|log2?|asin|acos|sin|cos|tan|PI)/g, ''))) return null;
  // JavaScript has no value for −3**2; the banks always bracket a negative base.
  s = s.replace(/(^|[(+\-*/ ])-(\d+)\*\*/g, '$1-1*$2**');
  try {
    const value: unknown = new Function(`return ${s}`)();
    return typeof value === 'number' ? value : null;
  } catch {
    return null;
  }
}

test('the checker itself computes correctly', () => {
  for (const [text, expected] of [
    ['3 · √3/3', Math.sqrt(3)], ['1/3 · 25π · 5√3', (125 * Math.sqrt(3) * Math.PI) / 3], ['2³ − 3²', -1],
    ['27^(2/3)', 9], ['√(6² − (2√3)²)', Math.sqrt(24)], ['1,2 · 0,8', 0.96], ['7!/2!', 2520], ['19/12 · 24/19', 2],
  ] as const) {
    assert.ok(Math.abs(valueOf(text)! - expected) < 1e-9, `${text} gave ${valueOf(text)}`);
  }
  assert.equal(valueOf('2x + 1'), null);
});

test('every numeric equality in the worked solutions holds', () => {
  let checked = 0;
  for (const q of questions) {
    for (const step of q.solutionSteps ?? []) {
      if (!step.calc) continue;
      for (const lang of ['kaa', 'uz', 'ru'] as const) {
        const calc = localize(step.calc, lang);
        if (calc.includes('$')) continue;
        for (const part of calc.split(/ ⇒ |, |: (?=x²)/)) {
          const values = part.split(' = ').map(valueOf).filter((v) => v !== null);
          for (let i = 1; i < values.length; i += 1) {
            checked += 1;
            assert.ok(Math.abs(values[i] - values[0]) < 1e-9 * Math.max(1, Math.abs(values[0])), `${q.id}: ${part}`);
          }
        }
      }
    }
  }
  assert.ok(checked > 400, `only ${checked} checked`);
});

test('every tip belongs to a question, in three languages, and its numbers are right', () => {
  const byId = new Map(questions.map((q) => [q.id, q]));
  let checked = 0;
  for (const [id, tip] of Object.entries(tips)) {
    assert.ok(byId.has(id), `${id} has no question`);
    for (const lang of ['kaa', 'uz', 'ru'] as const) {
      const text = localize(tip, lang);
      assert.ok(text?.trim(), `${id} has no ${lang} tip`);
      // Runs of plain arithmetic between the words, such as "24/12 = 2".
      for (const match of text.matchAll(/(?:log₂| : |[\d√⁰¹²³⁴⁵⁶⁷⁸⁹!()+\-−·/,^ ])+(?: = (?:log₂| : |[\d√⁰¹²³⁴⁵⁶⁷⁸⁹!()+\-−·/,^ ])+)+/g)) {
        const run = match[0];
        // "= 3x" or "x₂ + 1 = …" is cut short by the letter; it is not arithmetic.
        // "n − 1 = 6": the left side began with a letter.
        if (/^\s*[+−·/] /.test(run)) continue;
        const around = text.slice(Math.max(0, match.index - 1), match.index + run.length + 1);
        if (/^\p{L}[^ ]|[^ ]\p{L}$/u.test(around)) continue;
        const values = run.replace(/[, ]+$/, '').split(' = ').map((part) => valueOf(part.trim()));
        if (values.some((value) => value === null)) continue;
        checked += 1;
        for (const value of values) assert.ok(Math.abs(value! - values[0]!) < 1e-9, `${id}: ${run}`);
      }
    }
  }
  assert.ok(checked >= 40, `only ${checked} checked`);
});

test('every maths question has a worked solution, and all are valid together', () => {
  assert.deepEqual(validateBanks(banks), []);
  const pedagogical = ['standards', 'pedagogy', 'method'];
  // Tests made by the methodist keep only the short solution, so their bank needs no steps.
  const stepped = banks.filter((bank) => bankUse(bank) !== 'tests').flatMap((bank) => bank.questions);
  const without = stepped.filter((q) => !q.solutionSteps && !pedagogical.includes(q.section));
  assert.deepEqual(without.map((q) => q.id), []);
  const ids = new Set(questions.map((q) => q.id));
  for (const id of Object.keys(starterSolutions)) assert.ok(ids.has(id), `${id} has no question`);
});

test('every drawing can be laid out', () => {
  for (const q of questions) {
    for (const figure of Object.values(q.figures ?? {})) {
      const { width, height, shapes } = layoutFigure(figure);
      assert.ok(width > 0 && height > 0 && shapes.length > 0, q.id);
      assert.doesNotMatch(JSON.stringify(shapes), /NaN|null/, q.id);
    }
  }
});
