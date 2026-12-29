import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  ArrowLeft,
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
import { MATHKAA_MODULE_MANIFEST, type KAAAtestModuleProps } from './config/mathkaa';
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
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandMark } from './components/BrandMark';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { WelcomeAuth } from './components/WelcomeAuth';
import { DashboardView } from './components/DashboardView';
import { TestsView } from './components/TestsView';
import { AnalyticsView } from './components/AnalyticsView';
import { LeaderboardView } from './components/LeaderboardView';
import { DiscussionsView } from './components/DiscussionsView';
import { MethodistPanel } from './components/MethodistPanel';
import { ProfileModal } from './components/ProfileModal';

function KAAAtestWorkspace({
  mode = MATHKAA_MODULE_MANIFEST.defaultMode,
  onReturnToParent,
}: Pick<KAAAtestModuleProps, 'mode' | 'onReturnToParent'>) {
  const { lang, t } = useLanguage();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authErrorKey, setAuthErrorKey] = useState<'load' | 'signin' | null>(null);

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
    return [...customTests, ...getBuiltInTests(lang)];
  }, [customTests, lang]);

  const resolvedActiveTest = useMemo(() => {
    if (!activeTest) return null;
    return allTests.find((item) => item.id === activeTest.id) ?? activeTest;
  }, [activeTest, allTests]);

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
        setAuthErrorKey('load');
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

  // 3. Real-time listeners (scaled up for unlimited cohort growth, bounded for quota efficiency)
  useEffect(() => {
    if (!authReady || !uid) return;

    const profilesQuery = query(
      collection(db, 'profiles'),
      where('cohortGroup', '==', COHORT_GROUP),
      limit(250)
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
      limit(80)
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
      limit(100)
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
    setAuthErrorKey(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthErrorKey('signin');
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
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#0B3D91] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500 mt-3">{t.meta.loading}</p>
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
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'tests', label: t.nav.tests, icon: BookOpenCheck },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'leaderboard', label: t.nav.leaderboard, icon: Trophy },
    { id: 'discussions', label: t.nav.discussions, icon: MessageSquare },
  ];

  if (isMethodist) {
    navItems.push({ id: 'methodist', label: t.nav.methodist, icon: Settings2 });
  }

  const quickDailyTest = allTests.find((item) => item.cadence === 'daily') || allTests[0];
  const isEmbedded = mode === 'embedded';

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
          <BrandMark />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {isEmbedded && onReturnToParent && (
            <button
              type="button"
              onClick={onReturnToParent}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 mb-3 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>{t.shell.returnToMathKAA}</span>
            </button>
          )}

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
                    ? 'bg-[#0B3D91]/10 text-[#0B3D91]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 pb-3">
          <LanguageSwitcher fullWidth />
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{profile.displayName}</p>
            <p className="text-xs text-slate-500 truncate">
              {isMethodist ? t.shell.methodistRole : profile.school || t.shell.teacherRole}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <UserPen className="w-3.5 h-3.5" />
              {t.shell.profileBtn}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
              title={t.shell.signOutBtn}
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.shell.signOutBtn}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 pt-1">
            {t.shell.ecosystemLabel} · {isEmbedded ? t.shell.modeEmbedded : t.shell.modeStandalone}
          </p>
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
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.shell.closeMenuAria}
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
                        ? 'bg-[#0B3D91]/10 text-[#0B3D91]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="px-4 pb-3">
              <LanguageSwitcher fullWidth />
            </div>
            <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowProfileModal(true);
                }}
                className="text-xs font-medium text-slate-700 hover:underline truncate"
              >
                {t.shell.profileBtn} ({profile.displayName})
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-medium text-red-700 hover:underline shrink-0"
              >
                {t.shell.signOutBtn}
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
              aria-label={t.shell.openMenuAria}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">MathKAA</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-500 hidden md:inline whitespace-nowrap">KAAAtest</span>
              <span className="text-slate-300 hidden md:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {t.nav[section]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (quickDailyTest) handleStartTestFromAnywhere(quickDailyTest);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            {t.shell.quickDailyTestBtn}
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
              activeTest={resolvedActiveTest}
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
