import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { ChartColumn } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../lib/format';
import { Card } from '../ui/Card';

const RADIUS = 38;
const CIRCUMFERENCE = 100;

export default function CategoryDonut({
  segments = [],
  total = 0,
  currency,
  className,
}) {
  const [activeId, setActiveId] = useState(null);

  const arcs = useMemo(() => {
    let offset = 0;

    return segments.map((segment) => {
      const visibleShare = Math.max(segment.share * CIRCUMFERENCE - 0.9, 0.35);
      const arc = {
        ...segment,
        dash: visibleShare,
        offset,
      };

      offset += segment.share * CIRCUMFERENCE;
      return arc;
    });
  }, [segments]);

  const active = segments.find((segment) => segment.id === activeId) ?? null;

  return (
    <Card className={clsx('flex h-full flex-col overflow-hidden', className)}>
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Kategori dağılımı
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Bu ayın giderleri · {segments.length} dilim
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-faint">
          {segments.length} kategori
        </span>
      </div>

      {segments.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-faint">
            <ChartColumn size={20} />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Gider kaydı yok</p>
            <p className="mt-1 text-[11px] text-faint">
              İşlem ekledikçe kategori dağılımı burada oluşur.
            </p>
          </div>
        </div>
      ) : (
        <div
          className="flex flex-1 flex-col items-center gap-4 px-5 pb-5 pt-5 sm:px-6 sm:pb-6"
          onMouseLeave={() => setActiveId(null)}
        >
          <div className="relative h-[184px] w-[184px] shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
              focusable="false"
            >
              <circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.055)"
                strokeWidth="15"
              />

              {arcs.map((arc) => {
                const isActive = arc.id === activeId;
                const isDimmed = activeId !== null && !isActive;

                return (
                  <circle
                    key={arc.id}
                    cx="50"
                    cy="50"
                    r={RADIUS}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={isActive ? 20 : 15}
                    strokeDasharray={`${arc.dash} ${CIRCUMFERENCE - arc.dash}`}
                    strokeDashoffset={-arc.offset}
                    pathLength={CIRCUMFERENCE}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-[stroke-width,opacity] duration-200"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setActiveId(arc.id)}
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 grid place-items-center px-8 text-center">
              <div>
                <p className="truncate text-[10px] font-medium text-faint">
                  {active ? active.name : 'Toplam gider'}
                </p>
                <p className="tabular mt-0.5 whitespace-nowrap text-base font-bold tracking-[-0.02em] text-ink">
                  {formatCurrency(active ? active.total : total, { currency })}
                </p>
                <p className="mt-0.5 text-[9.5px] text-faint">
                  {active
                    ? formatPercent(active.share)
                    : `${segments.length} kategori`}
                </p>
              </div>
            </div>
          </div>

          <ul className="w-full space-y-0.5" aria-label="Kategori dağılımı">
            {segments.map((segment) => {
              const isActive = segment.id === activeId;

              return (
                <li key={segment.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveId(segment.id)}
                    onFocus={() => setActiveId(segment.id)}
                    onBlur={() => setActiveId(null)}
                    onClick={() =>
                      setActiveId((current) =>
                        current === segment.id ? null : segment.id
                      )
                    }
                    title={`${segment.name} · ${formatPercent(segment.share)}`}
                    className={clsx(
                      'flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors',
                      isActive
                        ? 'bg-white/[0.055]'
                        : 'hover:bg-white/[0.035]'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-muted">
                      {segment.name}
                    </span>
                    <span className="tabular shrink-0 text-[10px] text-faint">
                      {formatPercent(segment.share)}
                    </span>
                    <span className="tabular w-[4.6rem] shrink-0 text-right text-[10px] font-semibold text-ink">
                      {formatCurrency(segment.total, { currency })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
