/** Drawing on MathKAA's navy board: a parabola, its tangent and the vertex axis. */
export function HeroBoard({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 405 228" className="mk-board" role="img" aria-label={label}>
      <defs>
        <pattern id="boardGrid" width="19" height="19" patternUnits="userSpaceOnUse">
          <path d="M19 0H0V19" fill="none" stroke="#ffffff" strokeOpacity="0.07" />
        </pattern>
      </defs>
      <rect width="405" height="228" fill="url(#boardGrid)" />
      <g fill="none" strokeLinecap="round">
        <path d="M24 190H381M95 212V16" stroke="#cbd5e1" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d="M376 186l6 4-6 4M91 21l4-6 4 6" stroke="#cbd5e1" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d="M209 20V190" stroke="#fcd34d" strokeWidth="1.5" strokeDasharray="3 5" />
        <path d="M95 26Q209 314 323 26" stroke="#ffffff" strokeWidth="4" />
        <path d="M220 192.1L340 40.5" stroke="#5eead4" strokeWidth="2.5" />
      </g>
      <circle cx="209" cy="170" r="4.5" fill="#fcd34d" />
      <circle cx="266" cy="134" r="5" fill="#5eead4" />
    </svg>
  );
}
