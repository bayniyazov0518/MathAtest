interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="7" fill="var(--mathkaa-primary)" />
        <path
          d="M8.5 8.5H19.5L13.6 14L19.5 19.5H8.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20.5" cy="8.5" r="1.7" fill="#EAB308" />
      </svg>
      <span className="text-lg font-bold tracking-tight text-slate-900 font-[var(--font-display)]">
        {compact ? 'KAAAtest' : 'KAAAtest'}
      </span>
    </span>
  );
}
