interface ActivityRingProps {
  label: string;
  value: number; // 0..100 percent fill
  displayValue: string;
  subtitle: string;
  statusText: string;
  color: string;
  trackColor?: string;
  size?: number;
  strokeWidth?: number;
  onClick?: () => void;
  compact?: boolean;
}

export function ActivityRing({
  label,
  value,
  displayValue,
  subtitle,
  statusText,
  color,
  trackColor,
  size = 136,
  strokeWidth = 11,
  onClick,
  compact = false,
}: ActivityRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left flex flex-col items-center rounded-2xl bt-surface ${
        onClick ? 'bt-surface-interactive cursor-pointer' : ''
      } ${compact ? 'p-4' : 'p-6'}`}
    >
      <div className="w-full flex items-center justify-between gap-2 mb-4">
        <span className="text-[13px] font-semibold text-[var(--bt-text)] truncate">
          {label}
        </span>
        <span
          className="text-[11px] font-medium whitespace-nowrap shrink-0"
          style={{color}}
        >
          {statusText}
        </span>
      </div>

      <div
        className="relative flex items-center justify-center"
        style={{width: size, height: size}}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={trackColor ?? 'currentColor'}
            strokeOpacity={trackColor ? 1 : 0.08}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span
            className={`font-mono font-semibold tracking-tight text-[var(--bt-text)] tabular-nums leading-none ${
              compact ? 'text-[22px]' : 'text-[28px]'
            }`}
          >
            {displayValue}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[12px] text-[var(--bt-muted)] text-center tabular-nums">
        {subtitle}
      </p>
    </Wrapper>
  );
}
