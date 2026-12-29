import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MATH_QUESTION_BANK } from '../data/mathQuestionBank';
import type { TeacherProfile } from '../types';
import {
  correctProfile,
  correctQuestionTerms,
  correctTerms,
  METHODIST_SCHOOL,
} from './terminology';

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
  assert.equal(correctTerms('Tik múyeshli úshmúyeshlik, tik múyeshi C'), 'Tuwrı múyeshli úshmúyeshlik, tuwrı múyeshi C');
});

test('a question that is already correct does not change', () => {
  for (const q of MATH_QUESTION_BANK) assert.deepEqual(correctQuestionTerms(q), q);
});

test('the app does not name the region or the republic', () => {
  const region = /qaraqalpaqstan|qoraqalpog.iston|каракалпакстан|respublik|республик/iu;
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(ts|tsx|json)$/.test(f) && !/terminology(\.test)?\.ts$/.test(f))
    .concat('../index.html', '../metadata.json');
  const hits = files.filter((f) => region.test(readFileSync(join(src, f), 'utf8').normalize('NFC')));
  assert.deepEqual(hits, []);
});

test('the old default workplace is replaced, a typed one is kept', () => {
  const at = (school: string) => correctProfile({ school } as TeacherProfile).school;
  assert.equal(at('Respublikalıq metodikalıq oray'), METHODIST_SCHOOL);
  assert.equal(at('12-mektep'), '12-mektep');
});
