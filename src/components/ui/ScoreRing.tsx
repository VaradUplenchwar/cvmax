interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose';
}

export function ScoreRing({
  score,
  size = 124,
  strokeWidth = 9,
  label = 'Match',
  accent,
}: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const resolvedAccent =
    accent ??
    (clamped >= 70
      ? 'emerald'
      : clamped >= 55
        ? 'indigo'
        : clamped >= 40
          ? 'amber'
          : 'rose');

  const strokeColor =
    resolvedAccent === 'emerald'
      ? '#059669'
      : resolvedAccent === 'amber'
        ? '#D97706'
        : resolvedAccent === 'rose'
          ? '#E11D48'
          : '#4F46E5';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label} score ${clamped} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#ECEEF2"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-semibold tracking-tight text-gray-900 tabular-nums">
          {clamped}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
          {label}
        </span>
      </div>
    </div>
  );
}
