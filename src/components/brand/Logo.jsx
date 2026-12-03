import { useId } from 'react';
import clsx from 'clsx';

export default function Logo({ size = 36, withWordmark = true, className }) {
  const id = useId().replace(/:/g, '');
  const gradientId = `mizan-gradient-${id}`;
  const glowId = `mizan-glow-${id}`;

  return (
    <span className={clsx('inline-flex items-center gap-3', className)}>
      <span
        aria-hidden="true"
        className="relative inline-grid place-items-center overflow-hidden rounded-[30%] border border-white/10 bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 64 64" width={size} height={size} role="presentation">
          <defs>
            <linearGradient
              id={gradientId}
              x1="14"
              y1="14"
              x2="50"
              y2="50"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#34D399" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
            <radialGradient id={glowId} cx="0.5" cy="0.5" r="0.5">
              <stop stopColor="#34D399" stopOpacity="0.22" />
              <stop offset="1" stopColor="#34D399" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" fill={`url(#${glowId})`} />
          <path
            d="M17 45V22.5L32 36l15-13.5V45"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="48.5" cy="17.5" r="2.8" fill="#22D3EE" />
        </svg>
      </span>
      {withWordmark && (
        <span className="text-[17px] font-extrabold tracking-[-0.04em] text-ink">
          Mizan
        </span>
      )}
    </span>
  );
}
