import { useState } from 'react';
import { ArrowRight, BarChart3, BookOpenCheck, MessageSquare, Trophy } from 'lucide-react';

interface WelcomeAuthProps {
  onSignIn: () => Promise<void>;
  authError: string | null;
  signingIn: boolean;
}

const FEATURES = [
  {
    index: '01',
    icon: BookOpenCheck,
    title: 'Atestaciya testleri',
    description:
      'Algebra, analiz, planimetriya, stereometriya, trigonometriya hám metodika boyınsha kúnlik, háptelik hám tolıq sınaq testleri.',
  },
  {
    index: '02',
    icon: BarChart3,
    title: 'Kúnlik hám háptelik analiz',
    description:
      'Hár bir muǵallimniń dinamikası, 70% atestaciya shegarasına jaqınlasıwı hám eń ázzi temaları boyınsha anıq grafikler.',
  },
  {
    index: '03',
    icon: Trophy,
    title: '25 muǵallim reytingi',
    description:
      'Háptelik aktivlik, ortasha ball hám úzliksiz shınıǵıw nátiyjeleri boyınsha ashıq báseki hám motivaciya kestesi.',
  },
  {
    index: '04',
    icon: MessageSquare,
    title: 'Óz ara pikir almasıw',
    description:
      'Qıyın atestaciya esapların birgelikte talqılaw, sheshim usılların bólisiw hám metodist tastıyıqlaǵan juwaplardı alıw.',
  },
];

export function WelcomeAuth({ onSignIn, authError, signingIn }: WelcomeAuthProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-[var(--font-display)]">
            MathAtest
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#modules" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Imkaniyatlar
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Tayarlıq tártibi
            </a>
            <a href="#topics" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Pán bólimleri
            </a>
            <a href="#methodist" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Metodist ushın
            </a>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {signingIn ? 'Kiriwde...' : 'Google arqalı kiriw'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 lg:py-16">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#0F4C81] mb-3">
                Matematika páni atestaciya tayarlıq orayı · 25 muǵallimlik maqsetli topar
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15] mb-5"
                style={{ textWrap: 'balance' }}
              >
                Matematika muǵallimlerin atestaciyaǵa sistemalı tayarlaw platforması
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-8">
                Tómen ball toplaǵan 25 muǵallim menen kúnlik hám háptelik diagnostika alıp barıń.
                Hár bir test nátiyjesi avtomatikalıq túrde analizlenedi, ázzi bólimler anıqlanadı
                hám topar reytinginde kórinip turadı.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{signingIn ? 'Kiriw ámelge asırılmaqta...' : 'Platformaǵa kiriw'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-sm text-slate-500">
                  Google akkauntı arqalı tez dizimnen ótiw
                </span>
              </div>

              {authError && (
                <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {authError}
                </div>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6">
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">25</div>
                <div className="text-xs text-slate-500 mt-0.5">Maqsetli muǵallimler</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">6</div>
                <div className="text-xs text-slate-500 mt-0.5">Atestaciya bólimi</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900">70%</div>
                <div className="text-xs text-slate-500 mt-0.5">Maqsetli ótiw shegarası</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 relative">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/math_attestation_banner_1798461602254.jpg"
                  alt="Matematikalıq geometriya hám analiz sızılması"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-200 bg-gradient-to-br from-slate-900 to-[#0F4C81]">
                  <span className="font-mono text-4xl font-semibold mb-3">∫ f(x) dx</span>
                  <span className="text-sm text-slate-300">Matematika Atestaciya Platforması</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-6">
                <p className="text-xs font-mono text-slate-300">Diagnostika · Analiz · Reyting</p>
                <p className="text-sm font-medium text-white mt-1">
                  Hár kúni 10 minutlıq shınıǵıw + háptelik baqlaw testi arqalı turaqlı ósiw.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Core Modules */}
        <section id="modules" className="mt-16 pt-12 border-t border-slate-200">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Platformanıń tiykarǵı bólimleri
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Metodist baqlawı hám muǵallimlerdiń óz betinshe tayarlıǵı ushın bir pútin sistema.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs text-slate-400">{item.index}.</span>
                      <Icon className="w-5 h-5 text-[#0F4C81]" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow + Topics */}
        <section id="workflow" className="mt-14 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6" id="topics">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Qamtılǵan atestaciya bólimleri
            </h2>
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {[
                ['01. Algebra hám teńlemeler', 'Logarifm, kórsetkishli, irracional teńlemeler, progressiyalar'],
                ['02. Funkciyalar hám analiz', 'Limit, tuwındı, urınba, ekstremumlar hám anıq integral'],
                ['03. Planimetriya', 'Úshmúyeshlik, sheńber, trapeciya, vektorlar hám maydanlar'],
                ['04. Stereometriya', 'Kub, prizma, piramida, konus, cilindr hám shar kólemleri'],
                ['05. Trigonometriya', 'Trigonometriyalıq teńlikler, teńlemeler hám keri funkciyalar'],
                ['06. Metodika hám pedagogika', 'Blum taksonomiyası, PISA sawatlılıǵı hám formativ bahalaw'],
              ].map(([name, desc]) => (
                <div key={name} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm font-medium text-slate-900">{name}</span>
                  <span className="text-xs text-slate-500">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6" id="methodist">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Metodist ushın háptelik jumıs tártibi
            </h2>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0F4C81] shrink-0">01</span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Baslanǵısh diagnostika</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    25 muǵallimdi platformaǵa qosıp, birinshi diagnostikalıq test arqalı hár biriniń ázzi temasın anıqlaw.
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-5 flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0F4C81] shrink-0">02</span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Kúnlik 6 sorawlıq shınıǵıw hám háptelik baqlaw</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Muǵallimler hár kúni qısqa test isleydi, hápte aqırında bolsa metodist dúzgen baqlaw testinen ótedi.
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-5 flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0F4C81] shrink-0">03</span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Qátelerdi birgelikte talqılaw hám CSV esabat</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Pikir almasıw bóliminde qıyın esaplardıń durıs sheshimin tastıyıqlaw hám háptelik nátiyjelerdi CSV formatta júklep alıw.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>MathAtest — Matematika páni atestaciya tayarlıq platforması</span>
          <span>25 muǵallimlik maqsetli topar ushın</span>
        </div>
      </footer>
    </div>
  );
}
