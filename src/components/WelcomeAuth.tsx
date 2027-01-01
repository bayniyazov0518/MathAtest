import { ArrowRight } from 'lucide-react';
import { AppShell } from './AppShell';
import {
  BlocksArt,
  BooksArt,
  ChartArt,
  ChatArt,
  HomeArt,
  InfinityArt,
  StairsArt,
  TargetArt,
  TestsArt,
  TrophyArt,
} from './ArtIcons';
import { ContestBanner } from './ContestBanner';
import { DiagnosticCard } from './DiagnosticView';
import { HeroBoard } from './HeroBoard';
import { IconTile } from './IconTile';
import { InAppBrowserNotice } from './InAppBrowserNotice';
import { TelegramGroupCard } from './TelegramGroup';
import { TrailerButton } from './Trailer';
import { useLanguage } from '../i18n/LanguageContext';

interface WelcomeAuthProps {
  onSignIn: () => Promise<void>;
  /** Signs in and opens the diagnostic test. */
  onStartDiagnostic: () => Promise<void>;
  onLookAround: () => void;
  authError: string | null;
  signingIn: boolean;
}

const FEATURE_TILES = [
  { icon: TestsArt, color: '#EA580C' },
  { icon: ChartArt, color: '#0D9488' },
  { icon: TrophyArt, color: '#F59E0B' },
  { icon: ChatArt, color: '#8B5CF6' },
];

export function WelcomeAuth({ onSignIn, onStartDiagnostic, onLookAround, authError, signingIn }: WelcomeAuthProps) {
  const { t } = useLanguage();

  const goTo = (id: string) => () => document.getElementById(id)?.scrollIntoView();
  const navItems = [
    { id: 'home', label: t.nav.dashboard, icon: HomeArt, color: '#2563EB', active: true },
    { id: 'modules', label: t.welcome.navFeatures, icon: BlocksArt, color: '#EA580C' },
    { id: 'topics', label: t.welcome.navTopics, icon: BooksArt, color: '#0D9488' },
    { id: 'ecosystem', label: t.welcome.navEcosystem, icon: StairsArt, color: '#8B5CF6' },
  ].map((item) => ({ ...item, onSelect: goTo(item.id) }));

  const stats = [
    { icon: InfinityArt, color: '#2563EB', value: '∞', label: t.welcome.statUnlimited },
    { icon: BooksArt, color: '#0D9488', value: '6', label: t.welcome.statTopics },
    { icon: TargetArt, color: '#F59E0B', value: '70%', label: t.welcome.statThreshold },
  ];

  return (
    <AppShell
      navItems={navItems}
      crumb={t.nav.dashboard}
      footerExtra={
        <button type="button" onClick={onLookAround} className="py-1 hover:underline">
          {t.guest.lookAroundBtn}
        </button>
      }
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
      <ContestBanner />
      <div className="mt-4">
        <DiagnosticCard busy={signingIn} onOpen={onStartDiagnostic} />
      </div>

      <section id="home" className="mk-hero mt-4 scroll-mt-24">
        <div>
          <p className="mk-hero-eyebrow">{t.welcome.bannerSubtitle}</p>
          <h1 className="mk-hero-title">{t.welcome.heroTitle}</h1>
          <p className="mk-hero-desc">{t.welcome.heroDesc}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="btn btn-primary"
            >
              {signingIn ? t.welcome.signingInLong : t.welcome.primaryCta}
              <ArrowRight className="w-4 h-4" />
            </button>
            <TrailerButton />
            <span className="text-sm text-muted">{t.welcome.googleNote}</span>
          </div>
          {authError && (
            <p
              role="alert"
              className="mt-4 p-3.5 bg-bad-soft border border-bad-line rounded-lg text-sm text-bad"
            >
              {authError}
            </p>
          )}
        </div>

        <div className="mk-showcase">
          <HeroBoard label={t.welcome.bannerAlt} />
          <p className="mt-2.5 text-[0.82rem] text-secondary">{t.welcome.bannerCaption}</p>
        </div>
      </section>

      <TelegramGroupCard />

      <div className="mk-stats-grid">
        {stats.map((item) => (
          <div key={item.label} className="mk-stat-card mk-lift">
            <IconTile icon={item.icon} color={item.color} />
            <div>
              <div className="mk-stat-val">{item.value}</div>
              <div className="mk-stat-lbl">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      <section id="modules" className="scroll-mt-24">
        <h2 className="mk-section-title">{t.welcome.modulesTitle}</h2>
        <p className="mt-1 mb-4 text-sm text-secondary">{t.welcome.modulesDesc}</p>
        <div className="mk-tiles-grid">
          {t.welcome.features.map((item, idx) => (
            <div key={item.index} className="mk-tile-card mk-lift">
              <IconTile {...(FEATURE_TILES[idx] ?? FEATURE_TILES[0])} />
              <h3 className="mk-tile-title">{item.title}</h3>
              <p className="mk-tile-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <section id="topics" className="mk-showcase scroll-mt-24">
          <h2 className="mk-section-title">{t.welcome.topicsTitle}</h2>
          <ul className="mt-3 space-y-2">
            {t.welcome.topicDetails.map(([name, desc]) => (
              <li key={name} className="px-3.5 py-2.5 rounded-lg border border-line bg-page">
                <p className="text-sm font-bold text-heading">{name}</p>
                <p className="mt-0.5 text-[0.82rem] text-secondary">{desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="ecosystem" className="mk-showcase scroll-mt-24">
          <h2 className="mk-section-title">{t.welcome.ecosystemTitle}</h2>
          <ol className="mt-3 space-y-2">
            {t.welcome.ecosystemSteps.map((step) => (
              <li
                key={step.index}
                className="flex gap-3.5 px-3.5 py-2.5 rounded-lg border border-line bg-page"
              >
                <span className="text-sm font-extrabold text-accent-ink">{step.index}</span>
                <div>
                  <h3 className="text-sm font-bold text-heading">{step.title}</h3>
                  <p className="mt-0.5 text-[0.82rem] leading-relaxed text-secondary">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}
