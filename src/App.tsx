import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  BarChart3,
  BookOpenCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Play,
  Settings2,
  Trophy,
  UserPen,
  X,
} from 'lucide-react';
import {
  auth,
  COHORT_GROUP,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type {
  AppSection,
  CustomTest,
  DiscussionThread,
  DiscussionTopic,
  TeacherProfile,
  TestAttempt,
} from './types';
import { getBuiltInTests } from './data/mathQuestionBank';
import {
  checkSeedStatus,
  ensureUserProfile,
  fetchUserAttempts,
  isMethodistEmail,
  seedStarterCohortData,
  updateOwnProfileDetails,
} from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomeAuth } from './components/WelcomeAuth';
import { DashboardView } from './components/DashboardView';
import { TestsView } from './components/TestsView';
import { AnalyticsView } from './components/AnalyticsView';
import { LeaderboardView } from './components/LeaderboardView';
import { DiscussionsView } from './components/DiscussionsView';
import { MethodistPanel } from './components/MethodistPanel';
import { ProfileModal } from './components/ProfileModal';

const SECTION_TITLES: Record<AppSection, string> = {
  dashboard: 'Bas bet',
  tests: 'Atestaciya testleri',
  analytics: 'Progres analizi',
  leaderboard: 'Reyting',
  discussions: 'Pikir almasıw',
  methodist: 'Metodist paneli',
};

function MathAtestApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [profiles, setProfiles] = useState<TeacherProfile[]>([]);
  const [customTests, setCustomTests] = useState<CustomTest[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionThread[]>([]);

  const [section, setSection] = useState<AppSection>('dashboard');
  const [activeTest, setActiveTest] = useState<CustomTest | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const allTests = useMemo(() => {
    return [...customTests, ...getBuiltInTests()];
  }, [customTests]);

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setProfiles([]);
        setCustomTests([]);
        setAttempts([]);
        setDiscussions([]);
        setAuthReady(true);
        return;
      }

      try {
        const ensured = await ensureUserProfile(nextUser);
        setProfile(ensured);
      } catch (err) {
        console.error('Failed to ensure profile:', err);
        setAuthError('Profil maǵlıwmatların júklewde qátelik júz berdi.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  // 2. Load one-time attempts & check demo seed status
  const reloadAttempts = useCallback(async () => {
    if (!uid) return;
    const rows = await fetchUserAttempts(uid, isMethodist);
    setAttempts(rows);
  }, [uid, isMethodist]);

  useEffect(() => {
    if (!authReady || !uid) return;
    reloadAttempts();
  }, [authReady, uid, reloadAttempts]);

  useEffect(() => {
    if (!authReady || !uid || !isMethodist) {
      setCanSeedDemo(false);
      return;
    }
    checkSeedStatus().then((alreadySeeded) => {
      setCanSeedDemo(!alreadySeeded);
    });
  }, [authReady, uid, isMethodist]);

  // 3. Real-time listeners (bounded with limit, gated on authReady & uid)
  useEffect(() => {
    if (!authReady || !uid) return;

    const profilesQuery = query(
      collection(db, 'profiles'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(50)
    );
    const unsubProfiles = onSnapshot(
      profilesQuery,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as TeacherProfile);
        setProfiles(list);
        const own = list.find((p) => p.uid === uid);
        if (own) setProfile(own);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'profiles')
    );

    const testsQuery = query(
      collection(db, 'tests'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(50)
    );
    const unsubTests = onSnapshot(
      testsQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CustomTest, 'id'>),
        }));
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setCustomTests(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'tests')
    );

    const discQuery = query(
      collection(db, 'discussions'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(80)
    );
    const unsubDisc = onSnapshot(
      discQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DiscussionThread, 'id'>),
        }));
        setDiscussions(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'discussions')
    );

    return () => {
      unsubProfiles();
      unsubTests();
      unsubDisc();
    };
  }, [authReady, uid]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google arqalı kiriwde qátelik júz berdi. Qayta urınıp kóriń.');
      }
    } finally {
      setSigningIn(false);
    }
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

  const handleStartTestFromAnywhere = (test: CustomTest) => {
    setActiveTest(test);
    setSection('tests');
    setMobileMenuOpen(false);
  };

  const handleAskInDiscussion = (topic: DiscussionTopic, title: string, body: string) => {
    setDiscussionPrefill({ topic, title, body });
    setActiveTest(null);
    setSection('discussions');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#0F4C81] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500 mt-3">Platforma júklenbekte...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <WelcomeAuth
        onSignIn={handleSignIn}
        authError={authError}
        signingIn={signingIn}
      />
    );
  }

  const navItems: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Bas bet', icon: LayoutDashboard },
    { id: 'tests', label: 'Atestaciya testleri', icon: BookOpenCheck },
    { id: 'analytics', label: 'Progres analizi', icon: BarChart3 },
    { id: 'leaderboard', label: 'Reyting', icon: Trophy },
    { id: 'discussions', label: 'Pikir almasıw', icon: MessageSquare },
  ];

  if (isMethodist) {
    navItems.push({ id: 'methodist', label: 'Metodist paneli', icon: Settings2 });
  }

  const quickDailyTest = allTests.find((t) => t.cadence === 'daily') || allTests[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-[var(--font-display)]">
            MathAtest
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  if (item.id !== 'tests') setActiveTest(null);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{profile.displayName}</p>
            <p className="text-xs text-slate-500 truncate">
              {isMethodist ? 'Matematika metodisti' : profile.school || 'Matematika muǵallimi'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <UserPen className="w-3.5 h-3.5" />
              Profil
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
              title="Shıǵıw"
            >
              <LogOut className="w-3.5 h-3.5" />
              Shıǵıw
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold text-slate-900">MathAtest</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Menyudı jabıw"
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      if (item.id !== 'tests') setActiveTest(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0F4C81]/10 text-[#0F4C81]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowProfileModal(true);
                }}
                className="text-xs font-medium text-slate-700 hover:underline"
              >
                Profil ({profile.displayName})
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-medium text-red-700 hover:underline"
              >
                Shıǵıw
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Top Bar */}
        <header className="h-14 lg:h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menyudı ashıw"
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">MathAtest</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {SECTION_TITLES[section]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (quickDailyTest) handleStartTestFromAnywhere(quickDailyTest);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Kúnlik test baslaw
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {section === 'dashboard' && (
            <DashboardView
              profile={profile}
              profiles={profiles}
              attempts={attempts}
              tests={allTests}
              isMethodist={isMethodist}
              canSeedDemo={canSeedDemo}
              seedingDemo={seedingDemo}
              onSeedDemo={handleSeedDemo}
              onStartTest={handleStartTestFromAnywhere}
              onNavigate={(next) => setSection(next)}
              onEditProfile={() => setShowProfileModal(true)}
            />
          )}

          {section === 'tests' && (
            <TestsView
              profile={profile}
              tests={allTests}
              activeTest={activeTest}
              onSelectTest={setActiveTest}
              onAttemptSaved={async () => {
                await reloadAttempts();
              }}
              onAskInDiscussion={handleAskInDiscussion}
            />
          )}

          {section === 'analytics' && (
            <AnalyticsView
              profile={profile}
              profiles={profiles}
              attempts={attempts}
              isMethodist={isMethodist}
            />
          )}

          {section === 'leaderboard' && (
            <LeaderboardView profiles={profiles} currentUid={profile.uid} />
          )}

          {section === 'discussions' && (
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
              profiles={profiles}
              customTests={customTests}
            />
          )}
        </main>
      </div>

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onSave={async (name, school) => {
            await updateOwnProfileDetails(profile.uid, name, school);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MathAtestApp />
    </ErrorBoundary>
  );
}
