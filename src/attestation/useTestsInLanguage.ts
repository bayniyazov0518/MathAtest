import { useEffect, useMemo, useState } from 'react';
import type { AppLanguage } from '../i18n/types';
import type { CustomTest } from '../types';
import type { QuestionBank } from './bank';
import { loadTestBanks } from './loadBanks';
import { readyQuestions, testInLanguage } from './testBank';

/** Published tests in the reader's language; until the banks have loaded, as they were published. */
export function useTestsInLanguage(tests: CustomTest[], lang: AppLanguage): CustomTest[] {
  const [banks, setBanks] = useState<QuestionBank[]>([]);
  const needed = tests.length > 0;
  useEffect(() => {
    if (needed) loadTestBanks().then(setBanks, () => undefined);
  }, [needed]);
  const ready = useMemo(() => readyQuestions(banks, lang), [banks, lang]);
  return useMemo(() => tests.map((test) => testInLanguage(test, ready, lang)), [tests, ready, lang]);
}
