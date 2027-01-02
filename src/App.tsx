import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  ArrowLeft,
  LogOut,
  Play,
  UserPen,
} from 'lucide-react';
import {
  auth,
  COHORT_GROUP,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { MATHKAA_MODULE_MANIFEST, type KAAAtestModuleProps } from './config/mathkaa';
import type {
  AppSection,
  CustomTest,
  DiscussionThread,
  DiscussionTopic,
  MathQuestion,
  TeacherProfile,
  TestAttempt,
} from './types';
import { useTestsInLanguage } from './attestation/useTestsInLanguage';
import { allTestsInOrder } from './attestation/contentEdits';
import { useContentEdits } from './attestation/editsStore';
import { loadPasses, starsOf, type PracticePass } from './attestation/practice';
import {
  checkSeedStatus,
  correctStarterDiscussion,
  ensureUserProfile,
  fetchUserAttempts,
  isMethodistEmail,
  seedStarterCohortData,
  updateOwnProfileDetails,
} from './services/firestoreService';
import { fetchTestQuestions, isPermissionError } from './services/manageService';
import { fetchCohort, fetchStanding, watchCohort } from './services/cohortService';
import { phaseOf } from './utils/schedule';
import { crownOf, rankOf, type Standing } from './utils/ranking';
import { useNow } from './utils/useNow';
import { watchReset } from './services/adminService';
import { watchVisits } from './services/telegramService';
import { forgetResultsBefore } from './utils/resetResults';
import { correctProfile, correctQuestionTerms } from './utils/terminology';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import {
  ChartArt,
  ChatArt,
  HomeArt,
  TestsArt,
  ToolsArt,
  TrophyArt,
  type IconType,
} from './components/ArtIcons';
import { CrownBadge } from './components/CrownBadge';
import { WelcomeAuth } from './components/WelcomeAuth';
import { GuestWorkspace } from './components/GuestWorkspace';
import { DashboardView } from './components/DashboardView';
import { TestsView } from './components/TestsView';
import { AnalyticsView } from './components/AnalyticsView';
import { LeaderboardView } from './components/LeaderboardView';
import { DiscussionsView } from './components/DiscussionsView';
import { MethodistPanel } from './components/MethodistPanel';
import { ProfileModal } from './components/ProfileModal';

const NAV_STYLE: Record<AppSection, { icon: IconType; color: string }> = {
  dashboard: { icon: HomeArt, color: '#2563EB' },
  tests: { icon: TestsArt, color: '#EA580C' },
  analytics: { icon: ChartArt, color: '#0D9488' },
  leaderboard: { icon: TrophyArt, color: '#F59E0B' },
  discussions: { icon: ChatArt, color: '#8B5CF6' },
  methodist: { icon: ToolsArt, color: '#0284C7' },
};

function KAAAtestWorkspace({
  mode = MATHKAA_MODULE_MANIFEST.defaultMode,
  onReturnToParent,
}: Pick<KAAAtestModuleProps, 'mode' | 'onReturnToParent'>) {
  const { lang, t } = useLanguage();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authErrorKey, setAuthErrorKey] = useState<'load' | 'signin' | null>(null);

  const [lookingAround, setLookingAround] = useState(false);

  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  /** Null until a page that shows everybody asks for them. */
  const [profiles, setProfiles] = useState<TeacherProfile[] | null>(null);
  const [countedStanding, setCountedStanding] = useState<Standing | null>(null);
  const [publishedTests, setPublishedTests] = useState<CustomTest[]>([]);
  /** Questions of the scheduled tests opened so far; the tests themselves come without them. */
  const [openedQuestions, setOpenedQuestions] = useState<Record<string, MathQuestion[]>>({});
  const testsWithQuestions = useMemo(
    () =>
      publishedTests.map((test) =>
        test.opensAt && openedQuestions[test.id] ? { ...test, questions: openedQuestions[test.id] } : test
      ),
    [publishedTests, openedQuestions]
  );
  const customTests = useTestsInLanguage(testsWithQuestions, lang);
  const contentEdits = useContentEdits();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [savedPasses, setSavedPasses] = useState<PracticePass[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionThread[] | null>(null);

  const [section, setSection] = useState<AppSection>('dashboard');
  const [discussionsOpened, setDiscussionsOpened] = useState(false);
  const [activeTest, setActiveTest] = useState<CustomTest | null>(null);
  /** The diagnostic test was chosen on the home page and the tests page has yet to open it. */
  const [diagnosticChosen, setDiagnosticChosen] = useState<{ restart: boolean } | null>(null);
  const [startError, setStartError] = useState<'upcoming' | 'closed' | 'load' | null>(null);
  const [resetCount, setResetCount] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [canSeedDemo, setCanSeedDemo] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [discussionPrefill, setDiscussionPrefill] = useState<{
    topic: DiscussionTopic;
    title: string;
    body: string;
  } | null>(null);

  const isMethodist = useMemo(
    () => Boolean(isMethodistEmail(user) || profile?.role === 'methodist'),
    [user, profile?.role]
  );

  const allTests = useMemo(
    () => allTestsInOrder(customTests, lang, contentEdits),
    [customTests, lang, contentEdits]
  );

  const now = useNow(customTests.some((test) => test.opensAt || test.closesAt));
  const openTests = allTests.filter((test) => phaseOf(test, now) === 'open');
  const nextContest = customTests
    .filter((test) => test.cadence === 'monthly' && phaseOf(test, now) === 'upcoming')
    .map((test) => test.opensAt!.toMillis())
    .sort((a, b) => a - b)[0];

  const authError =
    authErrorKey === 'load'
      ? t.shell.authLoadError
      : authErrorKey === 'signin'
        ? t.shell.authSignInError
        : null;

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setProfiles(null);
        setCountedStanding(null);
        setPublishedTests([]);
        setOpenedQuestions({});
        setAttempts([]);
        setSavedPasses([]);
        setDiscussions(null);
        setDiscussionsOpened(false);
        setAuthReady(true);
        return;
      }

      try {
        const ensured = await ensureUserProfile(nextUser);
        setProfile(ensured);
        setLookingAround(false);
      } catch (err) {
        console.error('Failed to ensure profile:', err);
        setAuthErrorKey('load');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  // The Telegram bot reminds only those who have not been here for some days.
  useEffect(() => (authReady && user ? watchVisits(user) : undefined), [authReady, user]);

  // 2. Load one-time attempts & check demo seed status
  const reloadAttempts = useCallback(async () => {
    if (!uid) return;
    const { attempts: rows, passes } = await fetchUserAttempts(uid, isMethodist);
    setAttempts(rows);
    setSavedPasses(passes);
  }, [uid, isMethodist]);

  useEffect(() => {
    if (!authReady || !uid) return;
    reloadAttempts();
  }, [authReady, uid, reloadAttempts]);

  // An admin reset this person's results: drop the browser's copy and read the lists again.
  useEffect(() => {
    if (!authReady || !uid) return;
    return watchReset(uid, (at) => {
      if (forgetResultsBefore(uid, at)) setResetCount((count) => count + 1);
      reloadAttempts();
    });
  }, [authReady, uid, reloadAttempts]);

  useEffect(() => {
    if (!authReady || !uid || !isMethodist) {
      setCanSeedDemo(false);
      return;
    }
    checkSeedStatus().then((alreadySeeded) => {
      setCanSeedDemo(!alreadySeeded);
      if (alreadySeeded) correctStarterDiscussion();
    });
  }, [authReady, uid, isMethodist]);

  // 3. Real-time listeners. Every document read counts towards the free daily limit, so the
  // lists of people and discussions are read only for the pages that show them.
  useEffect(() => {
    if (!authReady || !uid) return;
    return onSnapshot(
      doc(db, 'profiles', uid),
      (snap) => {
        if (snap.exists()) setProfile(correctProfile(snap.data() as TeacherProfile));
      },
      (error) => handleFirestoreError(error, OperationType.GET, `profiles/${uid}`)
    );
  }, [authReady, uid]);

  const hasProfile = profile !== null;
  const showsEverybody = section === 'leaderboard';
  useEffect(() => {
    if (!authReady || !uid || !hasProfile) return;
    const failed = (error: unknown) => {
      setProfiles((list) => list ?? []);
      console.error('The list of people was not loaded', error);
    };
    if (isMethodist) return watchCohort(setProfiles, failed);
    if (!showsEverybody) return;
    let left = false;
    fetchCohort(uid).then((list) => !left && setProfiles(list), (error) => !left && failed(error));
    return () => {
      left = true;
    };
  }, [authReady, uid, hasProfile, isMethodist, showsEverybody]);

  const weeklyPoints = profile?.weeklyPoints;
  const avgScore = profile?.avgScore;
  useEffect(() => {
    if (!uid || isMethodist || weeklyPoints === undefined || avgScore === undefined) return;
    let left = false;
    fetchStanding({ uid, weeklyPoints, avgScore }).then(
      (next) => !left && setCountedStanding(next),
      (error) => console.error('The place was not counted', error)
    );
    return () => {
      left = true;
    };
  }, [uid, isMethodist, weeklyPoints, avgScore]);

  /** The person's own row is always the newest one, also in a list read a few minutes ago. */
  const everybody = useMemo(
    () => {
      if (!profile) return [];
      return profiles ? profiles.map((p) => (p.uid === profile.uid ? profile : p)) : [profile];
    },
    [profiles, profile]
  );
  const standing = isMethodist && profiles && profile ? rankOf(everybody, profile) : countedStanding;

  useEffect(() => {
    if (section === 'discussions') setDiscussionsOpened(true);
  }, [section]);

  useEffect(() => {
    if (!authReady || !uid) return;

    const testsQuery = query(
      collection(db, 'tests'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(80)
    );
    const unsubTests = onSnapshot(
      testsQuery,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data() as Omit<CustomTest, 'id'>;
          return { id: d.id, ...data, questions: data.questions.map(correctQuestionTerms) };
        });
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setPublishedTests(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'tests')
    );

    return unsubTests;
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid || !discussionsOpened) return;

    const discQuery = query(
      collection(db, 'discussions'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(100)
    );
    return onSnapshot(
      discQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DiscussionThread, 'id'>),
        }));
        setDiscussions(list);
      },
      (error) => {
        setDiscussions((list) => list ?? []);
        handleFirestoreError(error, OperationType.LIST, 'discussions');
      }
    );
  }, [authReady, uid, discussionsOpened]);

  const signIn = async () => {
    setAuthErrorKey(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthErrorKey('signin');
      }
      return false;
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignIn = async () => void (await signIn());

  const handleOpenDiagnostic = (restart: boolean) => {
    setStartError(null);
    setActiveTest(null);
    setDiagnosticChosen({ restart });
    setSection('tests');
    window.scrollTo({ top: 0 });
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveTest(null);
    setSection('dashboard');
  };

  const handleSeedDemo = async () => {
    if (!profile || seedingDemo) return;
    setSeedingDemo(true);
    try {
      await seedStarterCohortData(profile);
      setCanSeedDemo(false);
    } finally {
      setSeedingDemo(false);
    }
  };

  const openTest = async (test: CustomTest | null) => {
    setStartError(null);
    if (!test) {
      setActiveTest(null);
      return;
    }
    const phase = phaseOf(test);
    if (phase !== 'open') {
      setActiveTest(null);
      setStartError(phase);
      return;
    }
    if (!test.opensAt) {
      setActiveTest(test);
      return;
    }
    try {
      const questions = await fetchTestQuestions(test.id);
      setOpenedQuestions((prev) => ({ ...prev, [test.id]: questions }));
      setActiveTest({ ...test, questions });
    } catch (error) {
      console.error('Scheduled test was not opened', error);
      setActiveTest(null);
      // The rules go by the server's clock, which may be a little behind this one.
      setStartError(isPermissionError(error) ? 'upcoming' : 'load');
    }
  };

  const handleStartTestFromAnywhere = (test: CustomTest) => {
    setSection('tests');
    void openTest(test);
  };

  const handleAskInDiscussion = (topic: DiscussionTopic, title: string, body: string) => {
    setDiscussionPrefill({ topic, title, body });
    setActiveTest(null);
    setSection('discussions');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted mt-3">{t.meta.loading}</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return lookingAround ? (
      <GuestWorkspace
        onSignIn={handleSignIn}
        onExit={() => setLookingAround(false)}
        authError={authError}
        signingIn={signingIn}
      />
    ) : (
      <WelcomeAuth
        onSignIn={handleSignIn}
        onStartDiagnostic={async () => {
          if (await signIn()) handleOpenDiagnostic(false);
        }}
        onLookAround={() => {
          setLookingAround(true);
          window.scrollTo({ top: 0 });
        }}
        authError={authError}
        signingIn={signingIn}
      />
    );
  }

  const navIds: AppSection[] = [
    'dashboard',
    'tests',
    'analytics',
    'leaderboard',
    'discussions',
    ...(isMethodist ? (['methodist'] as const) : []),
  ];
  const navItems = navIds.map((id) => ({
    id,
    label: t.nav[id],
    sub: t.navSub[id],
    ...NAV_STYLE[id],
    active: section === id,
    onSelect: () => {
      setSection(id);
      if (id !== 'tests') setActiveTest(null);
    },
  }));

  const quickDailyTest = openTests.find((item) => item.cadence === 'daily') || openTests[0];
  const isEmbedded = mode === 'embedded';
  const crown = isMethodist ? null : crownOf(standing, profile);

  return (
    <AppShell
      navItems={navItems}
      crumb={t.nav[section]}
      action={
        <button
          type="button"
          onClick={() => {
            if (quickDailyTest) handleStartTestFromAnywhere(quickDailyTest);
          }}
          aria-label={t.shell.quickDailyTestBtn}
          className="btn btn-sm btn-primary"
        >
          <Play className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.shell.quickDailyTestBtn}</span>
        </button>
      }
      navTop={
        isEmbedded &&
        onReturnToParent && (
          <button type="button" onClick={onReturnToParent} className="mk-nav-item">
            <ArrowLeft aria-hidden="true" />
            <span className="mk-hide-collapsed">{t.shell.returnToMathKAA}</span>
          </button>
        )
      }
      sidebarFooter={
        <div className="mt-4 pt-3 px-1 border-t border-line space-y-2.5">
          <div className="flex items-center gap-2.5">
            {crown && <CrownBadge place={crown} size={38} label={t.leaderboard.place(crown)} />}
            <div className="min-w-0">
              <p className="text-sm font-bold text-heading truncate">{profile.displayName}</p>
              <p className="text-xs text-muted truncate">
                {isMethodist ? t.shell.methodistRole : profile.school || t.shell.teacherRole}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="btn btn-sm btn-outline flex-1"
            >
              <UserPen className="w-3.5 h-3.5" />
              {t.shell.profileBtn}
            </button>
            <button type="button" onClick={handleSignOut} className="btn btn-sm btn-outline">
              <LogOut className="w-3.5 h-3.5" />
              {t.shell.signOutBtn}
            </button>
          </div>
        </div>
      }
    >
      {section === 'dashboard' && (
        <DashboardView
          profile={profile}
          profiles={everybody}
          standing={standing}
          crown={crown}
          stars={starsOf([...savedPasses, ...loadPasses(profile.uid)])}
          attempts={attempts}
          tests={openTests}
          contestStartsAt={nextContest ? new Date(nextContest).toISOString() : undefined}
          isMethodist={isMethodist}
          canSeedDemo={canSeedDemo}
          seedingDemo={seedingDemo}
          onSeedDemo={handleSeedDemo}
          onStartTest={handleStartTestFromAnywhere}
          onOpenDiagnostic={handleOpenDiagnostic}
          onNavigate={(next) => setSection(next)}
          onEditProfile={() => setShowProfileModal(true)}
        />
      )}

      {section === 'tests' && (
        <TestsView
          key={resetCount}
          profile={profile}
          tests={allTests}
          attempts={attempts}
          activeTest={activeTest}
          startError={startError}
          openDiagnostic={diagnosticChosen}
          onDiagnosticOpened={() => setDiagnosticChosen(null)}
          onSelectTest={openTest}
          onAttemptSaved={reloadAttempts}
          onAskInDiscussion={handleAskInDiscussion}
          onManage={
            isMethodist
              ? () => {
                  setActiveTest(null);
                  setSection('methodist');
                  window.scrollTo({ top: 0 });
                }
              : undefined
          }
        />
      )}

      {section === 'analytics' && (
        <AnalyticsView
          profile={profile}
          profiles={everybody}
          attempts={attempts}
          isMethodist={isMethodist}
        />
      )}

      {((section === 'leaderboard' && !profiles) || (section === 'discussions' && !discussions)) && (
        <p className="text-sm text-muted text-center py-16">{t.meta.loading}</p>
      )}

      {section === 'leaderboard' && profiles && (
        <LeaderboardView profiles={everybody} currentUid={profile.uid} />
      )}

      {section === 'discussions' && discussions && (
        <DiscussionsView
          profile={profile}
          discussions={discussions}
          isMethodist={isMethodist}
          prefillDraft={discussionPrefill}
          onClearPrefill={() => setDiscussionPrefill(null)}
        />
      )}

      {section === 'methodist' && isMethodist && (
        <MethodistPanel
          profile={profile}
          profiles={everybody}
          customTests={customTests}
          isMainAdmin={isMethodistEmail(user)}
          onResultsReset={reloadAttempts}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onSave={async (name, school) => {
            await updateOwnProfileDetails(profile.uid, name, school);
          }}
        />
      )}
    </AppShell>
  );
}

export function KAAAtestModule({
  mode = MATHKAA_MODULE_MANIFEST.defaultMode,
  onReturnToParent,
  language,
  onLanguageChange,
}: KAAAtestModuleProps = {}) {
  return (
    <LanguageProvider
      externalLanguage={language}
      onExternalLanguageChange={onLanguageChange}
    >
      <KAAAtestWorkspace mode={mode} onReturnToParent={onReturnToParent} />
    </LanguageProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KAAAtestModule mode="standalone" />
    </ErrorBoundary>
  );
}
