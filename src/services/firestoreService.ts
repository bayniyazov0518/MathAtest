import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  COHORT_GROUP,
  db,
  handleFirestoreError,
  METHODIST_ADMIN_EMAIL,
  OperationType,
} from '../firebase';
import type {
  CustomTest,
  DiscussionTopic,
  MathQuestion,
  TeacherProfile,
  TestAttempt,
  TestCadence,
  TestTopicFilter,
  TopicStatsMap,
} from '../types';
import { computeWeakestTopic, getDayKey, getWeekKey, mergeTopicStats } from '../utils/dateUtils';
import { MATH_QUESTION_BANK } from '../data/mathQuestionBank';
import {
  DIAGNOSTIC_TEST_ID,
  toTopicBreakdown,
  totals,
  type SectionResults,
} from '../attestation/diagnostic';
import {
  passAttemptId,
  passOf,
  PRACTICE_TEST_ID,
  toPassBreakdown,
  type PracticePass,
} from '../attestation/practice';
import { correctProfile, correctTerms, METHODIST_SCHOOL } from '../utils/terminology';
import { isGuest } from '../utils/guest';
import { forgetResultsBefore, RESET_TEST_ID, resetTimeOf } from '../utils/resetResults';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

export function isMethodistEmail(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === METHODIST_ADMIN_EMAIL.toLowerCase()
  );
}

export async function ensureUserProfile(user: User): Promise<TeacherProfile> {
  const profilePath = `profiles/${user.uid}`;
  const privatePath = `userPrivate/${user.uid}`;
  const isAdmin = isMethodistEmail(user);

  try {
    const privSnap = await getDoc(doc(db, 'userPrivate', user.uid));
    if (!privSnap.exists() && user.email) {
      await setDoc(doc(db, 'userPrivate', user.uid), {
        uid: user.uid,
        email: user.email.slice(0, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  try {
    const snap = await getDoc(doc(db, 'profiles', user.uid));
    if (snap.exists()) {
      const existing = snap.data() as TeacherProfile;
      // If methodist email logs in and role is still teacher, promote via admin right
      if (isAdmin && existing.role !== 'methodist') {
        await updateDoc(doc(db, 'profiles', user.uid), {
          role: 'methodist',
          updatedAt: serverTimestamp(),
        });
        return correctProfile({ ...existing, role: 'methodist' });
      }
      return correctProfile(existing);
    }

    const fallbackName = (user.displayName || user.email?.split('@')[0] || 'Muǵallim')
      .trim()
      .slice(0, 80);
    const safeName = fallbackName.length >= 2 ? fallbackName : 'Muǵallim';

    const newProfile = {
      uid: user.uid,
      displayName: safeName,
      school: isAdmin ? METHODIST_SCHOOL : '',
      role: isAdmin ? ('methodist' as const) : ('teacher' as const),
      cohortGroup: COHORT_GROUP as 'math-25',
      avgScore: 0,
      bestScore: 0,
      testsCompleted: 0,
      weeklyPoints: 0,
      streakDays: 0,
      weakestTopic: 'algebra',
      topicStats: {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'profiles', user.uid), newProfile);
    const created = await getDoc(doc(db, 'profiles', user.uid));
    return created.data() as TeacherProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function updateOwnProfileDetails(
  uid: string,
  displayName: string,
  school: string
): Promise<void> {
  const trimmedName = displayName.trim().slice(0, 80);
  const trimmedSchool = school.trim().slice(0, 120);
  if (trimmedName.length < 2) {
    throw new Error('Atı-familiya keminde 2 háripli bolıwı kerek.');
  }
  const path = `profiles/${uid}`;
  try {
    await updateDoc(doc(db, 'profiles', uid), {
      displayName: trimmedName,
      school: trimmedSchool,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitTestAttempt(params: {
  profile: TeacherProfile;
  test: CustomTest;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  topicBreakdown: TopicStatsMap;
}): Promise<void> {
  const { profile, test, correctCount, totalCount, durationSec, topicBreakdown } = params;
  if (isGuest(profile.uid)) return;
  const attemptId = makeSafeId('att');
  const scorePercent = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  const dayKey = getDayKey();
  const weekKey = getWeekKey();

  const attemptPayload = {
    uid: profile.uid,
    displayName: profile.displayName.slice(0, 80),
    testId: test.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128),
    testTitle: test.title.slice(0, 140),
    topic: test.topic,
    cadence: test.cadence,
    scorePercent,
    correctCount,
    totalCount,
    durationSec: Math.max(0, Math.min(14400, Math.round(durationSec))),
    dayKey,
    weekKey,
    topicBreakdown,
    cohortGroup: COHORT_GROUP as 'math-25',
    createdAt: serverTimestamp(),
  };

  const prevCount = profile.testsCompleted;
  const newCount = prevCount + 1;
  const newAvg = Math.round((profile.avgScore * prevCount + scorePercent) / newCount);
  const newBest = Math.max(profile.bestScore, scorePercent);
  const mergedTopics = mergeTopicStats(profile.topicStats || {}, topicBreakdown);
  const weakestTopic = computeWeakestTopic(mergedTopics);
  const earnedPoints = Math.round(scorePercent * (test.cadence === 'full' ? 2 : test.cadence === 'weekly' ? 1.5 : 1));
  const newWeeklyPoints = Math.min(100000, profile.weeklyPoints + earnedPoints);
  const newStreak = Math.min(3650, Math.max(1, profile.streakDays + (prevCount === 0 ? 1 : 0)));

  const batch = writeBatch(db);
  batch.set(doc(db, 'attempts', attemptId), attemptPayload);
  batch.update(doc(db, 'profiles', profile.uid), {
    avgScore: newAvg,
    bestScore: newBest,
    testsCompleted: newCount,
    weeklyPoints: newWeeklyPoints,
    streakDays: newStreak,
    weakestTopic,
    topicStats: mergedTopics,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `attempts/${attemptId}`);
  }
}

/**
 * Saves a diagnostic result as an attempt only: it shows where to start, so it does not
 * change the teacher's average, rating points or place in the ranking.
 */
export async function saveDiagnosticAttempt(params: {
  profile: TeacherProfile;
  attemptId: string;
  title: string;
  sections: SectionResults;
  durationSec: number;
  finishedAt: number;
}): Promise<void> {
  const { correct, total } = totals(params.sections);
  await saveOnce(params.profile, params.attemptId, {
    testId: DIAGNOSTIC_TEST_ID,
    testTitle: params.title,
    cadence: 'full',
    correctCount: correct,
    totalCount: total,
    durationSec: params.durationSec,
    finishedAt: params.finishedAt,
    topicBreakdown: toTopicBreakdown(params.sections),
  });
}

/** Saves a passed practice stage; like the diagnostic, it does not touch the ranking. */
export async function savePracticePass(
  profile: TeacherProfile,
  pass: PracticePass,
  title: string
): Promise<void> {
  await saveOnce(profile, passAttemptId(profile.uid, pass), {
    testId: PRACTICE_TEST_ID,
    testTitle: title,
    cadence: 'daily',
    correctCount: pass.correct,
    totalCount: pass.total,
    durationSec: pass.durationSec,
    finishedAt: pass.finishedAt,
    topicBreakdown: toPassBreakdown(pass),
  });
}

export async function fetchPracticePasses(uid: string): Promise<PracticePass[]> {
  if (isGuest(uid)) return [];
  try {
    const snap = await getDocs(
      query(
        collection(db, 'attempts'),
        where('uid', '==', uid),
        where('testId', 'in', [PRACTICE_TEST_ID, RESET_TEST_ID]),
        limit(500)
      )
    );
    const rows = snap.docs.map((d) => d.data() as TestAttempt);
    // Before the caller compares with the browser's copy, or it would save old passes again.
    forgetResultsBefore(uid, resetTimeOf(rows));
    return rows
      .map(passOf)
      .filter((pass): pass is PracticePass => pass !== null);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attempts');
  }
}

async function saveOnce(
  profile: TeacherProfile,
  attemptId: string,
  data: Pick<
    TestAttempt,
    'testId' | 'testTitle' | 'cadence' | 'correctCount' | 'totalCount' | 'durationSec' | 'topicBreakdown'
  > & { finishedAt: number }
): Promise<void> {
  if (isGuest(profile.uid)) return;
  const { finishedAt, ...rest } = data;
  const finished = new Date(finishedAt);
  const ref = doc(db, 'attempts', attemptId);
  try {
    await setDoc(ref, {
      uid: profile.uid,
      displayName: profile.displayName.slice(0, 80),
      ...rest,
      testTitle: data.testTitle.slice(0, 140),
      topic: 'all',
      scorePercent: Math.round((data.correctCount / Math.max(1, data.totalCount)) * 100),
      durationSec: Math.min(14400, data.durationSec),
      dayKey: getDayKey(finished),
      weekKey: getWeekKey(finished),
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Attempts cannot be overwritten, so a retry after a lost reply is refused: it is saved.
    const alreadySaved = await getDoc(ref).then(
      (snap) => snap.exists(),
      () => false
    );
    if (!alreadySaved) handleFirestoreError(error, OperationType.CREATE, `attempts/${attemptId}`);
  }
}

export async function createCustomTest(params: {
  authorId: string;
  title: string;
  description: string;
  topic: TestTopicFilter;
  cadence: TestCadence;
  durationMin: number;
  questions: MathQuestion[];
}): Promise<string> {
  const testId = makeSafeId('test');
  const cleanTitle = params.title.trim().slice(0, 120);
  const cleanDesc = params.description.trim().slice(0, 400);

  if (cleanTitle.length < 3 || params.questions.length === 0) {
    throw new Error('Test atı hám keminde 1 soraw bolıwı kerek.');
  }

  try {
    await setDoc(doc(db, 'tests', testId), {
      title: cleanTitle,
      description: cleanDesc,
      topic: params.topic,
      cadence: params.cadence,
      durationMin: Math.max(2, Math.min(180, params.durationMin)),
      questions: params.questions.slice(0, 30),
      authorId: params.authorId,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return testId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `tests/${testId}`);
  }
}

export async function deleteCustomTest(testId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'tests', testId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `tests/${testId}`);
  }
}

export async function createDiscussionThread(params: {
  profile: TeacherProfile;
  title: string;
  body: string;
  topic: DiscussionTopic;
}): Promise<string> {
  const discussionId = makeSafeId('disc');
  const title = params.title.trim().slice(0, 140);
  const body = params.body.trim().slice(0, 2500);

  if (title.length < 4 || body.length < 6) {
    throw new Error('Tema keminde 4 hárip, tekst keminde 6 hárip bolıwı shárt.');
  }

  try {
    await setDoc(doc(db, 'discussions', discussionId), {
      authorId: params.profile.uid,
      authorName: params.profile.displayName.slice(0, 80),
      authorRole: params.profile.role,
      title,
      body,
      topic: params.topic,
      replyCount: 0,
      isPinned: false,
      isResolved: false,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return discussionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `discussions/${discussionId}`);
  }
}

export async function addDiscussionReply(params: {
  discussionId: string;
  profile: TeacherProfile;
  body: string;
}): Promise<string> {
  const replyId = makeSafeId('rep');
  const body = params.body.trim().slice(0, 2000);
  if (body.length < 2) {
    throw new Error('Juwap teksti júdá qısqa.');
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'discussions', params.discussionId, 'replies', replyId), {
    discussionId: params.discussionId,
    authorId: params.profile.uid,
    authorName: params.profile.displayName.slice(0, 80),
    authorRole: params.profile.role,
    body,
    isVerifiedSolution: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'discussions', params.discussionId), {
    replyCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return replyId;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `discussions/${params.discussionId}/replies/${replyId}`
    );
  }
}

export async function markDiscussionResolved(discussionId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'discussions', discussionId), {
      isResolved: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `discussions/${discussionId}`);
  }
}

export async function togglePinDiscussion(
  discussionId: string,
  nextPinned: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'discussions', discussionId), {
      isPinned: nextPinned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `discussions/${discussionId}`);
  }
}

export async function toggleVerifiedReply(
  discussionId: string,
  replyId: string,
  nextVerified: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'discussions', discussionId, 'replies', replyId), {
      isVerifiedSolution: nextVerified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `discussions/${discussionId}/replies/${replyId}`
    );
  }
}

export async function deleteDiscussionThread(discussionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'discussions', discussionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `discussions/${discussionId}`);
  }
}

export async function fetchUserAttempts(
  uid: string,
  isAdmin: boolean
): Promise<TestAttempt[]> {
  try {
    const q = isAdmin
      ? query(
          collection(db, 'attempts'),
          where('cohortGroup', '==', COHORT_GROUP),
          limit(300)
        )
      : query(
          collection(db, 'attempts'),
          where('uid', '==', uid),
          limit(150)
        );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TestAttempt, 'id'>),
    })).filter((row) => row.testId !== PRACTICE_TEST_ID && row.testId !== RESET_TEST_ID); // Not test results.
    for (const row of rows) row.testTitle = correctTerms(row.testTitle);
    rows.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() ?? 0;
      const tb = b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attempts');
  }
}

/**
 * Guarded one-time starter content seeder (<= 8 docs, admin-only, sentinel-checked).
 * Allows the Methodist to populate sample cohort teachers, a weekly test, and discussion prompts.
 */
export async function checkSeedStatus(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'meta', 'starter_seed_v1'));
    return snap.exists();
  } catch {
    return true;
  }
}

export async function seedStarterCohortData(adminProfile: TeacherProfile): Promise<void> {
  const sentinelRef = doc(db, 'meta', 'starter_seed_v1');
  try {
    const snap = await getDoc(sentinelRef);
    if (snap.exists()) return;

    const batch = writeBatch(db);

    // 1. Sentinel doc
    batch.set(sentinelRef, {
      seeded: true,
      seededBy: adminProfile.uid,
      createdAt: serverTimestamp(),
    });

    // 2. Sample Methodist custom weekly test
    batch.set(doc(db, 'tests', 'methodist_week1_diag'), {
      title: '1-hápte diagnostikalıq atestaciya testi',
      description: 'Matematika muǵallimleri ushın baslanǵısh diagnostika: logarifm, tuwındı, planimetriya hám metodika.',
      topic: 'all',
      cadence: 'weekly',
      durationMin: 15,
      questions: [
        MATH_QUESTION_BANK[0],
        MATH_QUESTION_BANK[2],
        MATH_QUESTION_BANK[6],
        MATH_QUESTION_BANK[12],
        MATH_QUESTION_BANK[18],
        MATH_QUESTION_BANK[23],
        MATH_QUESTION_BANK[29],
        MATH_QUESTION_BANK[30],
      ],
      authorId: adminProfile.uid,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 3. Five sample teachers in the cohort so Methodist immediately sees analytics & leaderboard
    const sampleTeachers = [
      {
        uid: 'cohort_teacher_01',
        displayName: 'Gúlnara Allambergenova',
        school: 'Nókis qalası 12-mektep',
        avgScore: 78,
        bestScore: 88,
        testsCompleted: 6,
        weeklyPoints: 520,
        streakDays: 5,
        weakestTopic: 'stereometry',
        topicStats: {
          algebra: { correct: 9, total: 10 },
          analysis: { correct: 7, total: 9 },
          geometry: { correct: 8, total: 10 },
          stereometry: { correct: 4, total: 8 },
          trigonometry: { correct: 7, total: 9 },
          methodology: { correct: 8, total: 9 },
        },
      },
      {
        uid: 'cohort_teacher_02',
        displayName: 'Baxıtjan Tólebaev',
        school: 'Xojeli rayonı 4-mektep',
        avgScore: 64,
        bestScore: 75,
        testsCompleted: 5,
        weeklyPoints: 390,
        streakDays: 4,
        weakestTopic: 'analysis',
        topicStats: {
          algebra: { correct: 7, total: 10 },
          analysis: { correct: 4, total: 9 },
          geometry: { correct: 6, total: 9 },
          stereometry: { correct: 5, total: 8 },
          trigonometry: { correct: 6, total: 9 },
          methodology: { correct: 7, total: 8 },
        },
      },
      {
        uid: 'cohort_teacher_03',
        displayName: 'Dilfuza Qurbanbaeva',
        school: 'Shımbay rayonı 18-mektep',
        avgScore: 46,
        bestScore: 58,
        testsCompleted: 4,
        weeklyPoints: 240,
        streakDays: 2,
        weakestTopic: 'trigonometry',
        topicStats: {
          algebra: { correct: 5, total: 10 },
          analysis: { correct: 4, total: 9 },
          geometry: { correct: 5, total: 10 },
          stereometry: { correct: 3, total: 7 },
          trigonometry: { correct: 2, total: 8 },
          methodology: { correct: 5, total: 8 },
        },
      },
      {
        uid: 'cohort_teacher_04',
        displayName: 'Ruslan Jumaniyazov',
        school: 'Beruniy rayonı 21-mektep',
        avgScore: 52,
        bestScore: 67,
        testsCompleted: 5,
        weeklyPoints: 310,
        streakDays: 3,
        weakestTopic: 'stereometry',
        topicStats: {
          algebra: { correct: 6, total: 10 },
          analysis: { correct: 5, total: 9 },
          geometry: { correct: 5, total: 9 },
          stereometry: { correct: 3, total: 8 },
          trigonometry: { correct: 5, total: 9 },
          methodology: { correct: 6, total: 8 },
        },
      },
      {
        uid: 'cohort_teacher_05',
        displayName: 'Aygúl Seytnazarova',
        school: 'Tórtkúl rayonı 9-mektep',
        avgScore: 41,
        bestScore: 50,
        testsCompleted: 3,
        weeklyPoints: 185,
        streakDays: 2,
        weakestTopic: 'analysis',
        topicStats: {
          algebra: { correct: 4, total: 9 },
          analysis: { correct: 2, total: 8 },
          geometry: { correct: 4, total: 8 },
          stereometry: { correct: 3, total: 7 },
          trigonometry: { correct: 3, total: 7 },
          methodology: { correct: 5, total: 8 },
        },
      },
    ];

    for (const t of sampleTeachers) {
      batch.set(doc(db, 'profiles', t.uid), {
        ...t,
        role: 'teacher',
        cohortGroup: COHORT_GROUP,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 4. Two starter peer discussion threads
    batch.set(doc(db, 'discussions', 'disc_starter_log'), {
      authorId: adminProfile.uid,
      authorName: adminProfile.displayName.slice(0, 80),
      authorRole: 'methodist',
      title: 'Logarifmlik teńlemelerde anıqlanıw oblastın (ODZ) qáte jibermey tekseriw usılı',
      body: 'Húrmetli muǵallimler! Dáslepki sınawlarda kópshiligi log₂(x − 3) + log₂(x − 5) = 3 sıyaqlı teńlemelerde artıqsha korendi (x = 1) taslap ketiwdi umıtıp atır. Keliń, oqıwshılarǵa hám ózimizge qolaylı bolǵan tekseriw algoritmin birgelikte talqılayıq.',
      topic: 'algebra',
      replyCount: 0,
      isPinned: true,
      isResolved: false,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'discussions', 'disc_starter_stereo'), {
      authorId: adminProfile.uid,
      authorName: adminProfile.displayName.slice(0, 80),
      authorRole: 'methodist',
      title: 'Stereometriya: Konus hám piramida esaplarında eń kóp ushırasatuǵın 5 atestaciya sorawı',
      body: 'Háptelik analiz boyınsha stereometriya bólimin birge bekkemlewimiz kerek. Usı temada sizdi eń kóp qıynaytuǵın esaplardı jazıp qaldırıń — erteńgi kúnlik sabaqta birgelikte sheshemiz.',
      topic: 'stereometry',
      replyCount: 0,
      isPinned: false,
      isResolved: false,
      cohortGroup: COHORT_GROUP,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/starter_seed_v1');
  }
}

/**
 * The starter forum post was saved with terms that have since been corrected.
 * Rewrites them once; does nothing when the post is missing or already correct.
 */
export async function correctStarterDiscussion(): Promise<void> {
  const ref = doc(db, 'discussions', 'disc_starter_log');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const { title, body } = snap.data() as { title: string; body: string };
    const next = { title: correctTerms(title), body: correctTerms(body) };
    if (next.title === title && next.body === body) return;
    await updateDoc(ref, { ...next, updatedAt: serverTimestamp() });
  } catch (error) {
    console.warn('Starter post terms were not updated', error);
  }
}
