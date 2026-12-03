import { useId, useMemo } from 'react';
import clsx from 'clsx';

const TONE_COLORS = {
  accent: '#34D399',
  income: '#34D399',
  expense: '#FB7185',
  violet: '#A78BFA',
  warning: '#FBBF24',
  cyan: '#22D3EE',
  muted: '#98A1B3',
};

const WIDTH = 120;
const HEIGHT = 40;
const PADDING = 4;

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y} L ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const controlX = (previous.x + current.x) / 2;

    path += ` C ${controlX} ${previous.y}, ${controlX} ${current.y}, ${current.x} ${current.y}`;
  }

  return path;
}

export default function Sparkline({
  values = [],
  tone = 'accent',
  color,
  className,
  label,
}) {
  const rawId = useId();
  const gradientId = `spark-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const stroke = color ?? TONE_COLORS[tone] ?? TONE_COLORS.accent;

  const { linePath, areaPath, lastPoint } = useMemo(() => {
    const safeValues = values.map((value) => {
      const numeric = Number(value);
      return Number.isFinite(numeric) ? numeric : 0;
    });

    if (safeValues.length === 0) {
      return { linePath: '', areaPath: '', lastPoint: null };
    }

    const min = Math.min(...safeValues);
    const max = Math.max(...safeValues);
    const range = max - min;
    const drawableWidth = WIDTH - PADDING * 2;
    const drawableHeight = HEIGHT - PADDING * 2;

    const points = safeValues.map((value, index) => {
      const x =
        safeValues.length === 1
          ? WIDTH / 2
          : PADDING + (index / (safeValues.length - 1)) * drawableWidth;
      const ratio = range === 0 ? 0.5 : (value - min) / range;
      const y = PADDING + (1 - ratio) * drawableHeight;

      return { x, y };
    });

    const line = buildSmoothPath(points);
    const area = `${line} L ${points[points.length - 1].x} ${HEIGHT} L ${
      points[0].x
    } ${HEIGHT} Z`;

    return {
      linePath: line,
      areaPath: area,
      lastPoint: points[points.length - 1],
    };
  }, [values]);

  if (!linePath) return null;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={clsx('overflow-visible', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {lastPoint && (
        <circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="2"
          fill={stroke}
          stroke="#06080C"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
