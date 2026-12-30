import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import katex from 'katex';
import { getMathQuestionBank } from '../data/mathQuestionBank';
import { parseMath } from './mathNotation';

/** Marks formulas with ⟦ ⟧ and drops the spaces inside them, so the cases stay readable. */
const show = (text: string) =>
  parseMath(text)
    .map((s) => (s.type === 'text' ? s.value : `⟦${s.tex.replace(/ /g, '')}⟧`))
    .join('');

const cases: [string, string][] = [
  ['(x² − 4) / (x − 2)', '⟦\\dfrac{x^{2}-4}{x-2}⟧'],
  ['√(x + 7) = x + 1 teńlemesi', '⟦\\sqrt{x+7}=x+1⟧ teńlemesi'],
  ['3^(2x − 1) = 27^(x − 2)', '⟦3^{2x-1}=27^{x-2}⟧'],
  ['∫₀² (3x² + 2x) dx', '⟦{\\displaystyle\\int_{0}^{2}}\\mathopen{}{(3x^{2}+2x)}\\,dx⟧'],
  ['lim(x→2) (x² − 4) / (x − 2)', '⟦\\lim\\limits_{x\\to2}\\dfrac{x^{2}-4}{x-2}⟧'],
  ['log₀,₅(x − 1) > −2', '⟦\\operatorname{log}_{0{,}5}\\mathopen{}{(x-1)}>-2⟧'],
  ['V = (4/3)πR³', '⟦V=\\dfrac{4}{3}\\piR^{3}⟧'],
  ['(2 1/3 − 3/4) : 19/24', '⟦\\mathopen{}{\\left(2\\dfrac{1}{3}-\\dfrac{3}{4}\\right)}:\\dfrac{19}{24}⟧'],
  ['a⃗ = (3; −4) hám b⃗ = (8; 6)', '⟦\\vec{a}=\\mathopen{}{(3;\\-4)}⟧ hám ⟦\\vec{b}=\\mathopen{}{(8;\\6)}⟧'],
  ['sin 2α / (1 + cos 2α)', '⟦\\dfrac{\\operatorname{sin}2\\alpha}{1+\\operatorname{cos}2\\alpha}⟧'],
  ['ABCDA₁B₁ kubı, A₁BD tegisligi', '⟦ABCDA_{1}B_{1}⟧ kubı, ⟦A_{1}BD⟧ tegisligi'],
  ['30√3 sm²', '⟦30\\sqrt{3}\\,\\text{sm}^2⟧'],
  ['$C_7^3 = 35$ usıl', '⟦C_7^3=35⟧ usıl'],
  // One line that can be read two ways keeps its slash.
  ['1/2x', '⟦1/2x⟧'],
  // A line without words is all maths; in a sentence plain numbers stay text.
  ['13 sm', '⟦13\\,\\text{sm}⟧'],
  ['30√3 cm²', '⟦30\\sqrt{3}\\,\\text{cm}^2⟧'],
];

test('one-line notation becomes LaTeX', () => {
  for (const [input, expected] of cases) assert.equal(show(input), expected);
});

test('ordinary text is left alone', () => {
  for (const text of [
    'Tárepleri 13 sm hám 14 sm, múyesh 60°.',
    'x1, Y2, 1-soraw, 2-3 kún, 24-sorawlıq, 5ta, 3ke',
    'eki ay, az waqıt, hám/yamasa, (soraw)',
    'A muǵallim, B usılı, klastıń 92% i, u bu',
    '01/03/2026, 2025/2026 oqıw jılı, 100$ hám 200$',
    'sinf, o‘quvchi, g‘ri, ma’ruza, https://a.uz/b/c',
  ]) {
    assert.equal(show(text), text);
  }
});

/** Every text a teacher reads; drawings hold point names and coordinates, which are not typeset. */
const strings = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.entries(value)
          .filter(([key]) => !['figures', 'add', 'mark'].includes(key))
          .flatMap(([, item]) => strings(item))
      : [];

test('every formula in the question banks is recognised and typesets', () => {
  const dir = join(import.meta.dirname, '../attestation/banks');
  const banks = readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(readFileSync(join(dir, name), 'utf8')));
  const starter = JSON.parse(readFileSync(join(dir, '../../data/starterSolutions.json'), 'utf8'));
  const texts = [...(['kaa', 'uz', 'ru'] as const).map(getMathQuestionBank), starter, ...banks].flatMap(strings);
  assert.ok(texts.length > 1000);
  for (const text of texts) {
    for (const segment of parseMath(text)) {
      if (segment.type === 'math') katex.renderToString(segment.tex, { strict: 'error' });
      // Plain words may contain "/" or "=", as in "НОД = 42", but never these.
      else assert.doesNotMatch(segment.value, /[√∫π^²³₀-₉⁰-⁹$]|\d\/\d/, text);
    }
  }
});

test('the spacing rule for formulas names a class that KaTeX still uses', () => {
  // KaTeX 0.19 renamed "base" to "katex-base", which silently switched the spacing off.
  const css = readFileSync(join(import.meta.dirname, '../index.css'), 'utf8');
  const name = /\.katex \.([\w-]+):has\(\.mfrac\)/.exec(css)?.[1];
  assert.ok(name);
  assert.ok(katex.renderToString('\\dfrac{a}{2}').includes(`class="${name}"`));
});
