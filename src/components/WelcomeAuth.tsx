import { useState } from 'react';
import { ArrowRight, BarChart3, BookOpenCheck, MessageSquare, Trophy } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import bannerUrl from '../assets/images/math_attestation_banner_1798461602254.jpg';

interface WelcomeAuthProps {
  onSignIn: () => Promise<void>;
  authError: string | null;
  signingIn: boolean;
}

const FEATURE_ICONS = [BookOpenCheck, BarChart3, Trophy, MessageSquare];

export function WelcomeAuth({ onSignIn, authError, signingIn }: WelcomeAuthProps) {
  const { t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <BrandMark />

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#modules" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.welcome.navFeatures}
            </a>
            <a href="#topics" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.welcome.navTopics}
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.welcome.navWorkflow}
            </a>
            <a href="#ecosystem" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.welcome.navEcosystem}
            </a>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {signingIn ? t.welcome.signingIn : t.welcome.signInGoogle}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:py-14">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <div className="mb-5">
                <LanguageSwitcher />
              </div>

              <p className="text-sm font-medium text-[#0B3D91] mb-3">{t.welcome.eyebrow}</p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {t.welcome.heroTitle}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-8">
                {t.welcome.heroDesc}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{signingIn ? t.welcome.signingInLong : t.welcome.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-sm text-slate-500">{t.welcome.googleNote}</span>
              </div>

              {authError && (
                <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {authError}
                </div>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6">
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">∞</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.welcome.statUnlimited}</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">6</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.welcome.statTopics}</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">70%</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.welcome.statThreshold}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 relative">
              {!imgFailed ? (
                <img
                  src={bannerUrl}
                  alt={t.welcome.bannerAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-200 bg-gradient-to-br from-slate-900 to-[#0B3D91]">
                  <span className="font-mono text-4xl font-semibold mb-3">∑ KAAAtest</span>
                  <span className="text-sm text-slate-300">{t.meta.title}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-6">
                <p className="text-xs font-mono text-amber-300">{t.welcome.bannerSubtitle}</p>
                <p className="text-sm font-medium text-white mt-1">{t.welcome.bannerCaption}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Core Modules */}
        <section id="modules" className="mt-16 pt-12 border-t border-slate-200">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {t.welcome.modulesTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.welcome.modulesDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.welcome.features.map((item, idx) => {
              const Icon = FEATURE_ICONS[idx] || BookOpenCheck;
              return (
                <div
                  key={item.index}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs text-slate-400">{item.index}.</span>
                      <Icon className="w-5 h-5 text-[#0B3D91]" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Topics + MathKAA Ecosystem Integration */}
        <section
          id="workflow"
          className="mt-14 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-6" id="topics">
            <h2 className="text-xl font-bold text-slate-900 mb-4">{t.welcome.topicsTitle}</h2>
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {t.welcome.topicDetails.map(([name, desc]) => (
                <div
                  key={name}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <span className="text-sm font-medium text-slate-900">{name}</span>
                  <span className="text-xs text-slate-500">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6" id="ecosystem">
            <h2 className="text-xl font-bold text-slate-900 mb-4">{t.welcome.ecosystemTitle}</h2>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              {t.welcome.ecosystemSteps.map((step, idx) => (
                <div
                  key={step.index}
                  className={`${idx > 0 ? 'border-t border-slate-100 pt-5' : ''} flex gap-4`}
                >
                  <span className="font-mono text-sm font-semibold text-[#0B3D91] shrink-0">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                    <p className="text-sm text-slate-600 mt-0.5">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>{t.welcome.footerLeft}</span>
          <span>{t.welcome.footerRight}</span>
        </div>
      </footer>
    </div>
  );
}
