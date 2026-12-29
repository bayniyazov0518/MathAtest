import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MATH_QUESTION_BANK } from '../data/mathQuestionBank';
import { correctQuestionTerms, correctTerms } from './terminology';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');

test('retired terms are not used in any text of the app', () => {
  const hits = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(ts|tsx|json)$/.test(f) && !/terminology(\.test)?\.ts$/.test(f))
    .filter((f) => {
      const text = readFileSync(join(src, f), 'utf8').normalize('NFC');
      return correctTerms(text) !== text;
    });
  assert.deepEqual(hits, []);
});

test('texts saved with the retired terms are corrected, suffixes kept', () => {
  assert.equal(correctTerms('haqıyqıy túbirlerin tabıń'), 'haqıyqıy korenlerin tabıń');
  assert.equal(correctTerms('Anıqlanıw tarawı: x > 5'), 'Anıqlanıw oblastı: x > 5');
  assert.equal(correctTerms('Dáslepki sınaqlarda'), 'Dáslepki sınawlarda');
  assert.equal(correctTerms('mánisler tarawın tabıń'), 'mánisler oblastın tabıń');
});

test('a question that is already correct does not change', () => {
  for (const q of MATH_QUESTION_BANK) assert.deepEqual(correctQuestionTerms(q), q);
});
