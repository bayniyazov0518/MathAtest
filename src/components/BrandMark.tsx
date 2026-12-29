import logoUrl from '../assets/images/mathkaa-logo.svg';

/** "KAA" in MathKAA's three brand colours, followed by the module name. */
export function KaaWord({ suffix }: { suffix: string }) {
  return (
    <>
      <span className="kaa-k">K</span>
      <span className="kaa-a1">A</span>
      <span className="kaa-a2">A</span>
      {suffix}
    </>
  );
}

export function BrandMark({ slogan }: { slogan: string }) {
  return (
    <div>
      <div className="mk-brand-link">
        <img src={logoUrl} alt="MathKAA" className="mk-brand-logo-img" />
        <span className="mk-brand-wordmark mk-hide-collapsed">
          <KaaWord suffix="Atest" />
        </span>
      </div>
      <p className="mk-brand-slogan mk-hide-collapsed">{slogan}</p>
    </div>
  );
}
