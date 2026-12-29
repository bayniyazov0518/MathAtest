import { useEffect, useState } from 'react';

const LOOP = '10s';
/** Share of the loop at which the climb starts and ends, and the drawing starts to fold back. */
const START = 0.05;
const TOP = 0.55;
const FOLD = 0.94;

const BASE = 206;
const CURVE = 'M40 168C150 152 220 112 340 40';

/** Each step stands under the curve; "at" is how far along the climb the teacher passes it. */
const STEPS = [
  { x: 74, height: 26, sign: '+', color: '#2563eb', at: 0.11 },
  { x: 134, height: 40, sign: '√', color: '#0d9488', at: 0.3 },
  { x: 194, height: 64, sign: 'π', color: '#f59e0b', at: 0.51 },
  { x: 254, height: 94, sign: '∫', color: '#8b5cf6', at: 0.71 },
  { x: 314, height: 128, sign: '∞', color: '#ea580c', at: 0.91 },
];

const climb = (at: number) => START + (TOP - START) * at;

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Loop({ name, values, times }: { name: string; values: string; times: number[] }) {
  return (
    <animate
      attributeName={name}
      values={values}
      keyTimes={times.join(';')}
      dur={LOOP}
      repeatCount="indefinite"
    />
  );
}

function Float({ by, dur }: { by: string; dur: string }) {
  return (
    <animateTransform
      attributeName="transform"
      type="translate"
      values={`0 0;${by};0 0`}
      dur={dur}
      repeatCount="indefinite"
    />
  );
}

/**
 * A teacher's progress as a graph: the cap climbs the curve, a step grows for each topic and
 * the ring fills to 100%. Without the animations it is the finished drawing.
 */
export function HeroBoard({ label }: { label: string }) {
  const moving = !useReducedMotion();

  return (
    <svg viewBox="0 0 405 232" className="mk-board" role="img" aria-label={label}>
      <defs>
        <linearGradient id="boardSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eaf3ff" />
          <stop offset="0.55" stopColor="#f0fdf9" />
          <stop offset="1" stopColor="#fff6e2" />
        </linearGradient>
        <linearGradient id="boardCurve" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="0.5" stopColor="#0d9488" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <pattern id="boardGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#2563eb" strokeOpacity="0.09" />
        </pattern>
      </defs>
      <rect width="405" height="232" fill="url(#boardSky)" />
      <rect width="405" height="232" fill="url(#boardGrid)" />

      {/* Shapes drifting in the background */}
      <g fill="none" strokeWidth="2" strokeLinejoin="round" opacity="0.75">
        <path d="M128 72l15-27 15 27z" stroke="#f59e0b" fill="#f59e0b" fillOpacity="0.14">
          {moving && <Float by="0 -6" dur="5s" />}
        </path>
        <g stroke="#8b5cf6">
          <circle cx="205" cy="44" r="14" fill="#8b5cf6" fillOpacity="0.12" />
          <path d="M205 44l10-10" />
          {moving && <Float by="0 7" dur="6s" />}
        </g>
        <path d="M252 26h18v18h-18zM252 26l7-7h18v18l-7 7M270 26l7-7" stroke="#0d9488">
          {moving && <Float by="4 -5" dur="7s" />}
        </path>
      </g>

      <g fill="none" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M24 ${BASE}H388m-6-4 6 4-6 4M34 218V96m-4 6 4-6 4 6`} />
      </g>

      {STEPS.map(({ x, height, sign, color, at }) => {
        const top = BASE - height;
        const times = [0, climb(at) - 0.05, climb(at) + 0.02, FOLD, 1];
        return (
          <g key={x}>
            <rect x={x - 21} y={top} width="42" height={height} rx="6" fill={color} opacity="0.9">
              {moving && (
                <>
                  <Loop name="height" values={`0;0;${height};${height};0`} times={times} />
                  <Loop name="y" values={`${BASE};${BASE};${top};${top};${BASE}`} times={times} />
                </>
              )}
            </rect>
            <text
              x={x}
              y={BASE - 8}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="17"
              fontWeight="700"
              fontFamily="Georgia, 'Times New Roman', serif"
            >
              {sign}
              {moving && <Loop name="opacity" values="0;0;1;1;0" times={times} />}
            </text>
          </g>
        );
      })}

      <path d={CURVE} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="2 6" />
      <path
        d={CURVE}
        pathLength="1"
        fill="none"
        stroke="url(#boardCurve)"
        strokeWidth="4.5"
        strokeDasharray="1 1"
      >
        {moving && (
          <Loop name="stroke-dashoffset" values="1;1;0;0;1" times={[0, START, TOP, FOLD, 1]} />
        )}
      </path>

      {/* Rays open around the top when the climb is finished */}
      <g transform="translate(340 40)">
        <g stroke="#f59e0b" strokeWidth="3" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path key={angle} d="M0-21V-28" transform={`rotate(${angle})`} />
          ))}
          {moving && (
            <>
              <Loop name="opacity" values="0;0;1;1;0" times={[0, TOP, TOP + 0.04, FOLD - 0.04, 1]} />
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="16s"
                repeatCount="indefinite"
              />
            </>
          )}
        </g>
      </g>

      {/* The teacher: a graduation cap moving along the curve */}
      <g transform={moving ? undefined : 'translate(340 40)'}>
        <circle r="16" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
        <path d="M0-7L-10-2.5 0 2 10-2.5z" fill="#2563eb" />
        <path
          d="M-5.5 0v4.5c3 2.6 8 2.6 11 0V0M10-2.5v6"
          fill="none"
          stroke="#2563eb"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {moving && (
          <animateMotion
            path={CURVE}
            keyPoints="0;0;1;1;0"
            keyTimes={[0, START, TOP, FOLD, 1].join(';')}
            calcMode="linear"
            dur={LOOP}
            repeatCount="indefinite"
          />
        )}
      </g>

      {/* Progress ring */}
      <g transform="translate(66 50)">
        <circle r="27" fill="#ffffff" stroke="#dbeafe" strokeWidth="7" />
        <circle
          r="27"
          pathLength="1"
          fill="none"
          stroke="#0d9488"
          strokeWidth="7"
          strokeDasharray="1.01 1.01"
          transform="rotate(-90)"
        >
          {moving && (
            <Loop name="stroke-dashoffset" values="1.01;1.01;0;0;1.01" times={[0, START, TOP, FOLD, 1]} />
          )}
        </circle>
        <g textAnchor="middle" fontSize="13" fontWeight="800" fill="#10213e">
          {(moving ? [0, 20, 40, 60, 80, 100] : [100]).map((percent, i, all) => {
            const from = i === 0 ? 0 : climb(percent / 100);
            const to = i === all.length - 1 ? FOLD : climb(all[i + 1] / 100);
            return (
              <text key={percent} y="4.5" opacity={percent === 100 ? 1 : 0}>
                {percent}%
                {moving && (
                  <animate
                    attributeName="opacity"
                    calcMode="discrete"
                    values={i === 0 ? '1;0;1' : '0;1;0'}
                    keyTimes={i === 0 ? `0;${to};${FOLD}` : `0;${from};${to}`}
                    dur={LOOP}
                    repeatCount="indefinite"
                  />
                )}
              </text>
            );
          })}
        </g>
      </g>
    </svg>
  );
}
