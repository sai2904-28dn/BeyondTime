interface BrandMarkProps {
  className?: string;
  showIcon?: boolean;
}

export function BrandMark({className = '', showIcon = false}: BrandMarkProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--bt-text)] whitespace-nowrap shrink-0 ${className}`}
    >
      {showIcon && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9.2"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.9"
          />
          <path
            d="M12 2.8A9.2 9.2 0 1 1 5.1 18.1"
            stroke="var(--bt-accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="12" cy="2.8" r="1.6" fill="var(--bt-coral)" />
          <path
            d="M12 7.4V12L15.1 13.8"
            stroke="var(--bt-text)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span>BeyondTime</span>
    </span>
  );
}
