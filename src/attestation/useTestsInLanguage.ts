import { useEffect, useMemo, useState } from 'react';
import type { AppLanguage } from '../i18n/types';
import type { CustomTest } from '../types';
import type { QuestionBank } from './bank';
import { applyEdits } from './contentEdits';
import { useContentEdits } from './editsStore';
import { loadTestBanks } from './loadBanks';
import { readyQuestions, testInLanguage } from './testBank';

/** Published tests in the reader's language; until the banks have loaded, as they were published. */
export function useTestsInLanguage(tests: CustomTest[], lang: AppLanguage): CustomTest[] {
  const [banks, setBanks] = useState<QuestionBank[]>([]);
  const edits = useContentEdits();
  const needed = tests.length > 0;
  useEffect(() => {
    if (needed) loadTestBanks().then(setBanks, () => undefined);
  }, [needed]);
  const ready = useMemo(
    () => readyQuestions(applyEdits(banks, edits), lang, edits),
    [banks, edits, lang]
  );
  return useMemo(() => tests.map((test) => testInLanguage(test, ready, lang)), [tests, ready, lang]);
}
