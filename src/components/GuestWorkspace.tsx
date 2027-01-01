import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import type { CustomTest } from '../types';
import { builtInTests } from '../attestation/contentEdits';
import { useContentEdits } from '../attestation/editsStore';
import { useLanguage } from '../i18n/LanguageContext';
import { guestProfile } from '../utils/guest';
import { AppShell } from './AppShell';
import { HomeArt, TestsArt } from './ArtIcons';
import { InAppBrowserNotice } from './InAppBrowserNotice';
import { TestsView } from './TestsView';

interface GuestWorkspaceProps {
  onSignIn: () => Promise<void>;
  onExit: () => void;
  authError: string | null;
  signingIn: boolean;
}

/** The tests and solutions without an account: reads no one's data and saves nothing. */
export function GuestWorkspace({ onSignIn, onExit, authError, signingIn }: GuestWorkspaceProps) {
  const { t, lang } = useLanguage();
  const [activeTest, setActiveTest] = useState<CustomTest | null>(null);
  const edits = useContentEdits();
  const tests = useMemo(() => builtInTests(lang, edits), [lang, edits]);
  const profile = useMemo(() => guestProfile(t.guest.name), [t]);

  return (
    <AppShell
      navItems={[
        {
          id: 'dashboard',
          label: t.nav.dashboard,
          icon: HomeArt,
          color: '#2563EB',
          onSelect: onExit,
        },
        {
          id: 'tests',
          label: t.nav.tests,
          sub: t.navSub.tests,
          icon: TestsArt,
          color: '#EA580C',
          active: true,
          onSelect: () => setActiveTest(null),
        },
      ]}
      crumb={t.nav.tests}
      action={
        <button
          type="button"
          onClick={onSignIn}
          disabled={signingIn}
          className="btn btn-sm btn-primary"
        >
          {signingIn ? t.welcome.signingIn : t.welcome.signInGoogle}
        </button>
      }
    >
      <InAppBrowserNotice />
      <div
        role="note"
        className="mb-6 px-4 py-3 flex items-start gap-3 rounded-xl border border-accent bg-accent-soft"
      >
        <Eye className="w-4 h-4 mt-0.5 shrink-0 text-accent-ink" aria-hidden="true" />
        <p className="text-sm text-heading leading-relaxed">
          <span className="font-semibold">{t.guest.notice}</span> {t.guest.noticeDetail}
        </p>
      </div>
      {authError && (
        <p
          role="alert"
          className="mb-6 p-3.5 bg-bad-soft border border-bad-line rounded-lg text-sm text-bad"
        >
          {authError}
        </p>
      )}
      <TestsView
        profile={profile}
        tests={tests}
        attempts={[]}
        activeTest={activeTest}
        onSelectTest={setActiveTest}
        onAttemptSaved={async () => undefined}
      />
    </AppShell>
  );
}
