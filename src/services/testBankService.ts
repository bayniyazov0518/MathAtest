import {
  collection,
  deleteField,
  doc,
  FieldPath,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { COHORT_GROUP, db } from '../firebase';
import type { QuestionBank } from '../attestation/bank';
import type { ContentEdit } from '../attestation/contentEdits';
import type { MathQuestion } from '../types';

/** Adds banks or replaces those with the same id. Changes admins made to questions are kept. */
export async function importTestBanks(banks: QuestionBank[]): Promise<void> {
  const batch = writeBatch(db);
  for (const bank of banks) {
    batch.set(
      doc(db, 'testBanks', bank.id),
      { json: JSON.stringify(bank), updatedAt: serverTimestamp() },
      { merge: true }
    );
  }
  await batch.commit();
}

/** Saves the changes to questions of one bank; null brings back the original. */
export async function saveBankEdits(
  bankId: string,
  edits: Record<string, ContentEdit | null>
): Promise<void> {
  await updateDoc(
    doc(db, 'testBanks', bankId),
    'updatedAt',
    serverTimestamp(),
    ...Object.entries(edits).flatMap(([id, edit]) => [
      new FieldPath('edits', id),
      edit ?? deleteField(),
    ])
  );
}

/** The same whatever the order of the keys: Firestore returns them sorted. */
function fingerprint(value: unknown): string {
  return JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)))
      : item
  );
}

/**
 * Published tests carry their own copies of the bank's questions, since teachers cannot read the
 * bank. This brings the copies up to date, each test on its own so that no other change is lost.
 */
export async function refreshPublishedTests(ready: Map<string, MathQuestion>): Promise<void> {
  const tests = await getDocs(
    query(collection(db, 'tests'), where('cohortGroup', '==', COHORT_GROUP), limit(80))
  );
  await Promise.all(
    tests.docs.map((item) =>
      runTransaction(db, async (transaction) => {
        const test = await transaction.get(item.ref);
        if (!test.exists()) return;
        const ref = test.data().opensAt ? doc(db, 'testQuestions', item.id) : item.ref;
        const source = ref === item.ref ? test : await transaction.get(ref);
        const questions = (source.data()?.questions ?? []) as MathQuestion[];
        const next = questions.map((q) => ready.get(q.id) ?? q);
        if (fingerprint(next) === fingerprint(questions)) return;
        transaction.update(ref, { questions: next, updatedAt: serverTimestamp() });
      })
    )
  );
}
