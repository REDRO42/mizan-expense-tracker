import clsx from 'clsx';
import { motion } from 'motion/react';
import { CalendarDays } from 'lucide-react';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';
import EmptyState from '../ui/EmptyState';

const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const DAY_NAMES = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];

const ease = [0.22, 1, 0.36, 1];

export default function WeekdayChart({ days = [], currency, monthLabel }) {
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const maximum = Math.max(...days.map((day) => day.total), 0);
  const busiestIndex =
    maximum > 0
      ? days.reduce(
          (best, day, index) => (day.total > days[best].total ? index : best),
          0
        )
      : -1;
  const busiest = busiestIndex >= 0 ? days[busiestIndex] : null;

  return (
    <Card className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Haftanın günleri
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            {monthLabel} · gider yoğunluğu
          </p>
        </div>

        <Badge variant={busiest ? 'cyan' : 'neutral'} dot={Boolean(busiest)}>
          {busiest ? `En yoğun: ${DAY_LABELS[busiestIndex]}` : 'Veri yok'}
        </Badge>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={CalendarDays}
            title="Bu ay gider yok"
            description="Harcama ekledikçe günlük dağılım burada oluşur."
            className="py-8"
          />
        </div>
      ) : (
        <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
          <div className="flex min-h-[150px] flex-1 items-end gap-2 sm:gap-3">
            {days.map((day, index) => {
              const isBusiest = index === busiestIndex;
              const height =
                maximum > 0
                  ? Math.max(
                      (day.total / maximum) * 100,
                      day.total > 0 ? 5 : 1.5
                    )
                  : 1.5;

              return (
                <div
                  key={day.weekday}
                  role="img"
                  aria-label={`${DAY_NAMES[index]} ${formatCurrency(day.total, {
                    currency,
                  })}, ${day.count} işlem`}
                  className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-lg border border-white/10 bg-elevated/95 px-2 py-1 text-[9.5px] font-semibold text-ink shadow-[0_14px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl group-hover:block group-focus-within:block"
                  >
                    {formatCurrency(day.total, { currency })}
                  </span>

                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{
                      duration: 0.55,
                      delay: index * 0.045,
                      ease,
                    }}
                    className={clsx(
                      'w-full max-w-[38px] rounded-t-[7px]',
                      isBusiest
                        ? 'bg-accent-gradient shadow-[0_0_22px_rgba(52,211,153,0.22)]'
                        : 'bg-white/[0.08] group-hover:bg-accent/30'
                    )}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 grid grid-cols-7 gap-2 sm:gap-3">
            {days.map((day, index) => (
              <span
                key={day.weekday}
                className={clsx(
                  'text-center text-[9.5px] font-medium',
                  index === busiestIndex ? 'text-accent' : 'text-faint'
                )}
              >
                {DAY_LABELS[index]}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/[0.06] pt-4">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
                En yoğun gün
              </p>
              <p className="mt-1 truncate text-[12.5px] font-semibold text-ink">
                {DAY_NAMES[busiestIndex]}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="tabular text-[12.5px] font-semibold text-warning">
                {formatCurrency(busiest.total, { currency })}
              </p>
              <p className="mt-1 text-[10px] text-faint">
                {busiest.count} işlem
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
