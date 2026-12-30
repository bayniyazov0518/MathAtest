import type { ComponentType, ReactNode, SVGProps } from 'react';
import type { SectionId } from '../attestation/spec2026';

/** Fits both these drawings and the lucide icons. */
export type IconType = ComponentType<SVGProps<SVGSVGElement>>;

const BLUE = '#2563EB';
const SKY = '#93C5FD';
const TEAL = '#0D9488';
const MINT = '#5EEAD4';
const AMBER = '#F59E0B';
const SUN = '#FCD34D';
const VIOLET = '#8B5CF6';
const LILAC = '#C4B5FD';
const ORANGE = '#EA580C';
const PEACH = '#FDBA74';
const WHITE = '#FFFFFF';

/** Coloured drawings on a 32 by 32 field, readable on both light and dark backgrounds. */
function art(drawing: ReactNode): IconType {
  return function ArtIcon({ strokeWidth: _, ...props }) {
    return (
      <svg viewBox="0 0 32 32" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
        {drawing}
      </svg>
    );
  };
}

export const HomeArt = art(
  <>
    <path d="M6 14h20v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill={SKY} />
    <path d="M3 15.5 16 4l13 11.5" stroke={BLUE} strokeWidth="3.5" />
    <path d="M13 28v-7a3 3 0 0 1 6 0v7z" fill={AMBER} />
  </>
);

export const TestsArt = art(
  <>
    <rect x="5" y="5" width="19" height="24" rx="3" fill={PEACH} />
    <rect x="10" y="2.5" width="9" height="5" rx="2" fill={ORANGE} />
    <path d="M9 13l1.5 1.5L13 12M9 20l1.5 1.5L13 19" stroke={TEAL} strokeWidth="2" />
    <path d="M16 13.5h4M16 20.5h2" stroke={WHITE} strokeWidth="2.2" />
    <path d="M19 27l1-4 7.5-7.5 3 3L23 26z" fill={BLUE} />
  </>
);

export const ChartArt = art(
  <>
    <rect x="4" y="18" width="6" height="10" rx="1.5" fill={SKY} />
    <rect x="13" y="13" width="6" height="15" rx="1.5" fill={MINT} />
    <rect x="22" y="8" width="6" height="20" rx="1.5" fill={TEAL} />
    <path d="M5 12l8-5 5 2 8-6" stroke={AMBER} strokeWidth="2.5" />
    <circle cx="26" cy="3.5" r="2.5" fill={AMBER} />
  </>
);

export const TrophyArt = art(
  <>
    <path d="M9 7H4c0 6 2 8 6 9M23 7h5c0 6-2 8-6 9" stroke={AMBER} strokeWidth="2.5" />
    <path d="M8 4h16v8c0 6-3 9-8 9s-8-3-8-9z" fill={SUN} />
    <path d="M16 4h8v8c0 6-3 9-8 9z" fill={AMBER} />
    <path d="M14 20h4v5h-4z" fill={AMBER} />
    <rect x="9" y="24" width="14" height="5" rx="1.5" fill={BLUE} />
    <path d="M16 7.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill={WHITE} />
  </>
);

export const ChatArt = art(
  <>
    <path d="M13 11h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3v4l-5-4h-8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z" fill={LILAC} />
    <path d="M6 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-5 4v-4H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" fill={VIOLET} />
    <path d="M9 10h.01M13 10h.01M17 10h.01" stroke={WHITE} strokeWidth="2.8" />
  </>
);

export const ToolsArt = art(
  <>
    <circle cx="16" cy="16" r="10.5" stroke={SKY} strokeWidth="5" strokeDasharray="4.1 4.147" strokeLinecap="butt" />
    <circle cx="16" cy="16" r="9.5" fill={BLUE} />
    <circle cx="16" cy="16" r="4" fill={SUN} />
  </>
);

export const CompassArt = art(
  <>
    <circle cx="16" cy="16" r="13" fill={MINT} />
    <circle cx="16" cy="16" r="9.5" fill={WHITE} />
    <path d="M22 10l-4 8-4-4z" fill={ORANGE} />
    <path d="M10 22l4-8 4 4z" fill={BLUE} />
    <circle cx="16" cy="16" r="1.5" fill={SUN} />
  </>
);

export const StairsArt = art(
  <>
    <path d="M3 28v-6h7v-6h7v-6h7v18z" fill={SKY} />
    <path d="M3 22h7v-6h7v-6h7" stroke={BLUE} strokeWidth="2.5" />
    <path d="M26 1.5l1.3 2.6 2.9.4-2.1 2 .5 2.9L26 8l-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill={AMBER} />
  </>
);

export const TargetArt = art(
  <>
    <circle cx="15" cy="17" r="12" fill={SKY} />
    <circle cx="15" cy="17" r="8" fill={WHITE} />
    <circle cx="15" cy="17" r="4" fill={ORANGE} />
    <path d="M15 17 26 6" stroke={BLUE} strokeWidth="2.2" />
    <path d="M24 8V4l4-3v3h3l-3 4z" fill={BLUE} />
  </>
);

export const BulbArt = art(
  <>
    <path d="M16 3a9 9 0 0 1 5 16.5V22H11v-2.5A9 9 0 0 1 16 3z" fill={SUN} />
    <path d="M13 13l3 2.5 3-2.5M16 15.5V22" stroke={ORANGE} strokeWidth="1.8" />
    <path d="M12 25h8M14 28.5h4" stroke={VIOLET} strokeWidth="2.5" />
  </>
);

export const BooksArt = art(
  <>
    <rect x="4" y="6" width="7" height="22" rx="1.5" fill={TEAL} />
    <rect x="12" y="3" width="7" height="25" rx="1.5" fill={AMBER} />
    <path d="M20.5 8.5l5.5-1.5 5 19-5.5 1.5z" fill={BLUE} />
    <path d="M6.5 11h2M14.5 8h2M6.5 23h2M14.5 23h2" stroke={WHITE} strokeWidth="1.8" />
  </>
);

export const InfinityArt = art(
  <>
    <path d="M16 16c-3-4-5-6-7.5-6a6 6 0 0 0 0 12c2.5 0 4.5-2 7.5-6" stroke={BLUE} strokeWidth="4" />
    <path d="M16 16c3-4 5-6 7.5-6a6 6 0 0 1 0 12c-2.5 0-4.5-2-7.5-6" stroke={TEAL} strokeWidth="4" />
  </>
);

export const BlocksArt = art(
  <>
    <rect x="3" y="17" width="12" height="12" rx="2.5" fill={BLUE} />
    <rect x="17" y="17" width="12" height="12" rx="2.5" fill={TEAL} />
    <rect x="10" y="3" width="12" height="12" rx="2.5" fill={AMBER} />
    <path d="M16 6.5v5M13.5 9h5M6.5 23h5M20.5 21.5h5M20.5 24.5h5" stroke={WHITE} strokeWidth="2" />
  </>
);

export const PeopleArt = art(
  <>
    <circle cx="22" cy="11" r="4.5" fill={MINT} />
    <path d="M14 27c0-6 3-9 8-9s8 3 8 9z" fill={TEAL} />
    <circle cx="12" cy="10" r="5.5" fill={SUN} />
    <path d="M2 28c0-7 4-10 10-10s10 3 10 10z" fill={BLUE} />
  </>
);

export const CubeArt = art(
  <>
    <path d="M16 3l12 6.5L16 16 4 9.5z" fill={SKY} />
    <path d="M4 9.5 16 16v13L4 22.5z" fill={BLUE} />
    <path d="M28 9.5 16 16v13l12-6.5z" fill={VIOLET} />
  </>
);

/** A picture for each section of the specification. */
export const SECTION_ART: Record<SectionId, IconType> = {
  numbers: art(
    <>
      <path d="M3 24h26" stroke={BLUE} strokeWidth="2.5" />
      <path d="M8 21v6M16 21v6M24 21v6" stroke={SKY} strokeWidth="2.2" />
      <path d="M7 11l3 6 4-13h11" stroke={ORANGE} strokeWidth="2.8" />
      <path d="M17 15c1-3 6-3 5 0-.5 1.5-3 2-5 3.5h5.5" stroke={TEAL} strokeWidth="2" transform="translate(0 -5)" />
    </>
  ),
  expressions: art(
    <>
      <rect x="3" y="3" width="15" height="15" rx="2" fill={BLUE} />
      <rect x="20" y="3" width="9" height="15" rx="2" fill={SKY} />
      <rect x="3" y="20" width="15" height="9" rx="2" fill={SKY} />
      <rect x="20" y="20" width="9" height="9" rx="2" fill={AMBER} />
      <path d="M8 8l5 5M13 8l-5 5" stroke={WHITE} strokeWidth="2.2" />
    </>
  ),
  progressions: art(
    <>
      <path d="M4 25C12 24 20 18 27 6" stroke={SKY} strokeWidth="2.5" strokeDasharray="1 5" />
      <circle cx="5" cy="25" r="2.5" fill={TEAL} />
      <circle cx="12" cy="22" r="3.2" fill={BLUE} />
      <circle cx="19.5" cy="16" r="4" fill={VIOLET} />
      <circle cx="26" cy="7" r="5" fill={AMBER} />
    </>
  ),
  equations: art(
    <>
      <path d="M16 5v22M6 9h20" stroke={BLUE} strokeWidth="2.5" />
      <path d="M10 28h12" stroke={BLUE} strokeWidth="3" />
      <path d="M2 19 6.5 9 11 19a4.5 4 0 0 1-9 0zM21 19l4.5-10L30 19a4.5 4 0 0 1-9 0z" fill={SUN} stroke={AMBER} strokeWidth="1.5" />
      <circle cx="16" cy="5" r="2.5" fill={ORANGE} />
    </>
  ),
  combinatorics: art(
    <>
      <path d="M7 7l18 9L7 25M7 7v18M25 16H7" stroke={LILAC} strokeWidth="2" />
      <circle cx="7" cy="7" r="4" fill={VIOLET} />
      <circle cx="7" cy="25" r="4" fill={TEAL} />
      <circle cx="25" cy="16" r="4.5" fill={AMBER} />
      <circle cx="7" cy="16" r="3" fill={BLUE} />
    </>
  ),
  probability: art(
    <>
      <rect x="4" y="4" width="24" height="24" rx="6" fill={ORANGE} />
      <path d="M10.5 10.5h.01M21.5 10.5h.01M16 16h.01M10.5 21.5h.01M21.5 21.5h.01" stroke={WHITE} strokeWidth="4.5" />
    </>
  ),
  binomial: art(
    <>
      <circle cx="16" cy="6" r="3.5" fill={AMBER} />
      <circle cx="11.5" cy="15" r="3.5" fill={BLUE} />
      <circle cx="20.5" cy="15" r="3.5" fill={BLUE} />
      <circle cx="7" cy="24" r="3.5" fill={TEAL} />
      <circle cx="16" cy="24" r="4.5" fill={VIOLET} />
      <circle cx="25" cy="24" r="3.5" fill={TEAL} />
    </>
  ),
  analysis: art(
    <>
      <path d="M5 26C10 26 11 8 17 8s6 9 10 9v9z" fill={SKY} />
      <path d="M5 3v24h24" stroke={BLUE} strokeWidth="2.5" />
      <path d="M6 26C11 26 11 8 17 8s6 9 10 9" stroke={ORANGE} strokeWidth="2.5" />
    </>
  ),
  planimetry: art(
    <>
      <path d="M16 3 30 27H2z" fill={MINT} stroke={TEAL} strokeWidth="2.2" />
      <circle cx="16" cy="19" r="7" fill={WHITE} stroke={BLUE} strokeWidth="2.2" />
      <circle cx="16" cy="19" r="1.6" fill={ORANGE} />
    </>
  ),
  stereometry: CubeArt,
  standards: art(
    <>
      <path d="M7 3h12l7 7v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill={SKY} />
      <path d="M19 3v7h7z" fill={BLUE} />
      <path d="M10 14h8M10 19h5" stroke={WHITE} strokeWidth="2.2" />
      <circle cx="22" cy="23" r="6.5" fill={TEAL} />
      <path d="M19 23l2 2 4-4" stroke={WHITE} strokeWidth="2.2" />
    </>
  ),
  pedagogy: art(
    <>
      <path d="M16 9C12 6 7 6 2 7v18c5-1 10-1 14 2z" fill={VIOLET} />
      <path d="M16 9c4-3 9-3 14-2v18c-5-1-10-1-14 2z" fill={LILAC} />
      <path d="M6 12.5c2-.3 4 0 6 1M6 17.5c2-.3 4 0 6 1" stroke={WHITE} strokeWidth="1.8" />
      <path d="M23 2v11l2.5-2 2.5 2V2z" fill={ORANGE} />
    </>
  ),
  method: art(
    <>
      <rect x="2" y="4" width="28" height="19" rx="2.5" fill={TEAL} stroke={AMBER} strokeWidth="2.5" />
      <path d="M8 17l4-7 4 7zM20 11h5M20 15h3" stroke={WHITE} strokeWidth="2" />
      <path d="M10 24l-2 5M22 24l2 5" stroke={ORANGE} strokeWidth="2.5" />
    </>
  ),
};
