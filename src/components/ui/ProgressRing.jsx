import clsx from 'clsx';

const TONES = {
  accent: {
    stroke: 'text-accent',
    glow: 'drop-shadow-[0_0_10px_rgba(52,211,153,0.35)]',
  },
  warning: {
    stroke: 'text-warning',
    glow: 'drop-shadow-[0_0_10px_rgba(245,158,11,0.35)]',
  },
  expense: {
    stroke: 'text-expense',
    glow: 'drop-shadow-[0_0_10px_rgba(251,113,133,0.4)]',
  },
};

export default function ProgressRing({
  value = 0,
  size = 168,
  strokeWidth = 10,
  tone = 'accent',
  label,
  children,
  className,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(value, 0), 1);
  const offset = circumference * (1 - clamped);
  const palette = TONES[tone] ?? TONES.accent;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={clsx('relative grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-white/[0.06]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={clsx(
            'transition-[stroke-dashoffset] duration-700 ease-smooth',
            palette.stroke,
            palette.glow
          )}
        />
      </svg>

      <div className="relative">{children}</div>
    </div>
  );
}
