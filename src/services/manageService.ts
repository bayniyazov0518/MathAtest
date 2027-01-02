import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { COHORT_GROUP, db } from '../firebase';
import { TEST_ORDER_ID, type ContentEdit } from '../attestation/contentEdits';
import type { CustomTest, MathQuestion, TestCadence, TestTopicFilter } from '../types';
import { correctQuestionTerms } from '../utils/terminology';

/** As many as the attestation itself has. */
export const MAX_QUESTIONS = 50;

export interface TestDraft {
  title: string;
  description: string;
  topic: TestTopicFilter;
  cadence: TestCadence;
  durationMin: number;
  opensAt: Date | null;
  closesAt: Date | null;
  questions: MathQuestion[];
}

/**
 * Publishes a new test or saves the changes to one. The questions of a test with an opening time
 * go to `testQuestions`, which the rules keep closed to teachers until then.
 */
export async function saveTest(
  draft: TestDraft,
  authorId: string,
  /** The saved test being changed; `id` alone puts a changed copy in place of the app's own test. */
  target: { id?: string; saved?: CustomTest } = {}
): Promise<void> {
  const id = target.saved?.id ?? target.id ?? doc(collection(db, 'tests')).id;
  const ref = doc(db, 'tests', id);
  const questionsRef = doc(db, 'testQuestions', id);
  const { opensAt, closesAt } = draft;
  const questions = draft.questions.slice(0, MAX_QUESTIONS);
  const fields = {
    title: draft.title.trim().slice(0, 120),
    description: draft.description.trim().slice(0, 400),
    topic: draft.topic,
    cadence: draft.cadence,
    durationMin: Math.max(2, Math.min(180, draft.durationMin)),
    questions: opensAt ? [] : questions,
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  if (target.saved) {
    batch.update(ref, {
      ...fields,
      opensAt: opensAt ? Timestamp.fromDate(opensAt) : deleteField(),
      closesAt: closesAt ? Timestamp.fromDate(closesAt) : deleteField(),
      questionCount: opensAt ? questions.length : deleteField(),
    });
  } else {
    batch.set(ref, {
      ...fields,
      ...(opensAt && { opensAt: Timestamp.fromDate(opensAt), questionCount: questions.length }),
      ...(closesAt && { closesAt: Timestamp.fromDate(closesAt) }),
      authorId,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
    });
  }
  if (opensAt) batch.set(questionsRef, { questions, updatedAt: serverTimestamp() });
  else if (target.saved?.opensAt) batch.delete(questionsRef);
  await batch.commit();
}

/** Moves a saved test to another type and leaves all else, its questions included, as it is. */
export async function saveCadence(test: CustomTest, cadence: TestCadence): Promise<void> {
  await updateDoc(doc(db, 'tests', test.id), { cadence, updatedAt: serverTimestamp() });
}

export async function saveTestOrder(ids: string[]): Promise<void> {
  await setDoc(doc(db, 'contentEdits', TEST_ORDER_ID), {
    hidden: false,
    question: { prompt: '', solution: '', extra: ids },
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTest(test: CustomTest): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'tests', test.id));
  if (test.opensAt) batch.delete(doc(db, 'testQuestions', test.id));
  await batch.commit();
}

/** The questions of a scheduled test. Refused to teachers until it opens. */
export async function fetchTestQuestions(testId: string): Promise<MathQuestion[]> {
  // A transaction asks the server on its own. A plain read goes over the connection the page
  // already has, and the rules may judge it by the time that connection was opened.
  const snap = await runTransaction(db, (transaction) =>
    transaction.get(doc(db, 'testQuestions', testId))
  );
  if (!snap.exists()) throw new Error(`No questions for test ${testId}`);
  return (snap.data() as { questions: MathQuestion[] }).questions.map(correctQuestionTerms);
}

/** Saves the change to one question or test of the app itself; null brings back the original. */
export async function saveContentEdit(id: string, edit: ContentEdit | null): Promise<void> {
  const ref = doc(db, 'contentEdits', id);
  if (edit) await setDoc(ref, { ...edit, updatedAt: serverTimestamp() });
  else await deleteDoc(ref);
}

/** Deletes or brings back several questions at once, keeping the changes made to their texts. */
export async function setHidden(
  ids: string[],
  hidden: boolean,
  edits: Readonly<Record<string, ContentEdit>>
): Promise<void> {
  const batch = writeBatch(db);
  for (const id of ids) {
    const ref = doc(db, 'contentEdits', id);
    const question = edits[id]?.question;
    if (hidden || question) {
      batch.set(ref, { hidden, ...(question && { question }), updatedAt: serverTimestamp() });
    } else {
      batch.delete(ref);
    }
  }
  await batch.commit();
}

export function isPermissionError(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === 'permission-denied';
}
