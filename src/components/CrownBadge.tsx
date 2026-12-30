import { useId } from 'react';
import type { TopPlace } from '../utils/ranking';

const METAL: Record<TopPlace, { light: string; main: string; dark: string; ink: string }> = {
  1: { light: '#FDE68A', main: '#F59E0B', dark: '#B45309', ink: '#5B2A06' },
  2: { light: '#F1F5F9', main: '#A8B5C7', dark: '#5B6B82', ink: '#334155' },
  3: { light: '#FCD9BD', main: '#D98848', dark: '#9A4F1D', ink: '#5B2A06' },
};

/** Leaves of one half of the wreath: centre and turn. */
const LEAVES = [
  [16, 40, 75],
  [27, 33, 55],
  [35, 23, 38],
  [40, 11, 20],
  [41, -2, 5],
  [38, -15, -12],
];

/** The sign π with a crown and a wreath for the best results: gold, silver or bronze by place. */
export function CrownBadge({ place, size, label }: { place: TopPlace; size: number; label: string }) {
  const metal = `metal${useId()}`;
  const { light, main, dark, ink } = METAL[place];
  const fill = `url(#${metal})`;
  return (
    <svg
      viewBox="0 0 100 118"
      width={size}
      height={size * 1.18}
      className="mk-crowned"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={main} />
        </linearGradient>
      </defs>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(50 66) scale(${side} 1)`} stroke={dark}>
          <path d="M6 42C34 38 44 14 38-14" fill="none" strokeWidth="2" />
          {LEAVES.map(([x, y, turn]) => (
            <ellipse
              key={y}
              cx={x}
              cy={y}
              rx="4"
              ry="8.5"
              fill={fill}
              strokeWidth="1.2"
              transform={`rotate(${turn} ${x} ${y})`}
            />
          ))}
        </g>
      ))}
      <path
        className="mk-crowned-pi"
        d="M25 53c2-7 6-10 13-10h37v9H64v26c0 5 3 6 7 4v8c-9 5-16 2-16-9V52H45c0 14-2 27-7 38h-10c5-11 8-24 8-38-4 0-6 1-8 4z"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      <g transform="translate(50 26)">
        <g className="mk-crowned-crown" fill={fill} stroke={dark} strokeWidth="2" strokeLinejoin="round">
          <path d="M-19 9-23-9-11 0 0-15 11 0 23-9 19 9z" />
          <rect x="-20" y="7" width="40" height="7" rx="3" />
          <circle cx="-23" cy="-10" r="3" />
          <circle cy="-17" r="3.6" />
          <circle cx="23" cy="-10" r="3" />
          <g stroke="none">
            <circle cy="10.5" r="2.2" fill="#2563EB" />
            <circle cx="-10" cy="10.5" r="1.7" fill="#0D9488" />
            <circle cx="10" cy="10.5" r="1.7" fill="#0D9488" />
          </g>
        </g>
      </g>

      <circle cx="50" cy="106" r="11" fill={fill} stroke={dark} strokeWidth="1.5" />
      <text x="50" y="111" textAnchor="middle" fontSize="14" fontWeight="800" fill={ink}>
        {place}
      </text>
    </svg>
  );
}
