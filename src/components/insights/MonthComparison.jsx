import clsx from 'clsx';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../lib/format';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';

const ease = [0.22, 1, 0.36, 1];

const TONE_STYLES = {
  current: {
    dot: 'bg-accent',
    amount: 'text-ink',
    bar: 'bg-accent-gradient shadow-[0_0_18px_rgba(52,211,153,0.28)]',
  },
  previous: {
    dot: 'bg-white/30',
    amount: 'text-muted',
    bar: 'bg-white/20',
  },
};

export default function MonthComparison({
  current,
  previous,
  change,
  monthLabel,
  previousMonthLabel,
  currency,
  hasPreviousExpense,
  isPartialMonth = false,
  daysElapsed = 0,
}) {
  const maximum = Math.max(current.expense, previous.expense, 1);
  const improved = hasPreviousExpense && change !== null && change < 0;
  const worsened = hasPreviousExpense && change !== null && change > 0;
  const flat =
    hasPreviousExpense &&
    change !== null &&
    Math.abs(change) < 0.0005;

  let verdict = 'Bu ay ve geçen ay için gider kaydı yok.';
  let VerdictIcon = Minus;

  if (hasPreviousExpense && change !== null) {
    if (improved) {
      verdict = `Geçen aya göre ${formatPercent(
        Math.abs(change)
      )} daha az harcadın.`;
      VerdictIcon = ArrowDownRight;
    } else if (worsened) {
      verdict = `Geçen aya göre ${formatPercent(
        Math.abs(change)
      )} daha fazla harcadın.`;
      VerdictIcon = ArrowUpRight;
    } else {
      verdict = 'Geçen ayla aynı seviyede harcadın.';
      VerdictIcon = Minus;
    }
  } else if (!hasPreviousExpense && current.expense > 0) {
    verdict = 'Geçen ay gider kaydı yok; bu ay yeni bir başlangıç.';
  }

  const chipLabel = !hasPreviousExpense
    ? 'Karşılaştırma yok'
    : flat
      ? 'Değişim yok'
      : `${formatPercent(Math.abs(change))} ${improved ? 'azaldı' : 'arttı'}`;

  const delta = current.expense - previous.expense;
  const deltaLabel = hasPreviousExpense
    ? `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${formatCurrency(
        Math.abs(delta),
        { currency }
      )}`
    : '—';

  const rows = [
    {
      key: 'current',
      label: monthLabel,
      count: current.count,
      value: current.expense,
      width: (current.expense / maximum) * 100,
      tone: TONE_STYLES.current,
    },
    {
      key: 'previous',
      label: previousMonthLabel,
      count: previous.count,
      value: previous.expense,
      width: (previous.expense / maximum) * 100,
      tone: TONE_STYLES.previous,
    },
  ];

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Ay karşılaştırması
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Giderlerin geçen aya göre seyri
          </p>
        </div>

        <Badge
          variant={improved ? 'accent' : worsened ? 'danger' : 'neutral'}
          dot
        >
          {chipLabel}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
          <span
            className={clsx(
              'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border',
              improved
                ? 'border-accent/20 bg-accent/10 text-accent'
                : worsened
                  ? 'border-expense/20 bg-expense/10 text-expense'
                  : 'border-white/10 bg-white/[0.03] text-faint'
            )}
            aria-hidden="true"
          >
            <VerdictIcon size={13} />
          </span>
          <span className="text-ink">{verdict}</span>
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/[0.05] bg-black/10 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              Gelir
            </p>
            <p className="tabular mt-1 truncate text-[12px] font-semibold text-ink">
              {formatCurrency(current.income, { currency })}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              Net
            </p>
            <p
              className={clsx(
                'tabular mt-1 truncate text-[12px] font-semibold',
                current.balance >= 0 ? 'text-accent' : 'text-expense'
              )}
            >
              {formatCurrency(current.balance, { currency })}
            </p>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              Tasarruf
            </p>
            <p className="tabular mt-1 truncate text-[12px] font-semibold text-violet">
              {formatPercent(current.savingsRate)}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          {rows.map((row, index) => (
            <div key={row.key}>
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={clsx('h-1.5 w-1.5 rounded-full', row.tone.dot)}
                  />
                  <span className="truncate text-[11px] font-medium text-muted">
                    {row.label}
                  </span>
                  <span className="shrink-0 text-[9.5px] text-faint">
                    {row.count} işlem
                  </span>
                </div>

                <span
                  className={clsx(
                    'tabular shrink-0 text-[13px] font-semibold',
                    row.tone.amount
                  )}
                >
                  {formatCurrency(row.value, { currency })}
                </span>
              </div>

              <div
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[0.05]"
                role="img"
                aria-label={`${row.label} gideri ${formatCurrency(row.value, {
                  currency,
                })}, ${row.count} işlem`}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${row.width}%` }}
                  transition={{
                    duration: 0.8,
                    delay: 0.1 + index * 0.08,
                    ease,
                  }}
                  className={clsx('h-full rounded-full', row.tone.bar)}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.06] pt-4 text-[10px] text-faint">
          <span>
            {isPartialMonth
              ? `Ay devam ediyor · ${daysElapsed} günlük veri`
              : 'Tamamlanmış ay verisi'}
          </span>
          <span className="ml-auto">
            Fark{' '}
            <strong
              className={clsx(
                'tabular font-semibold',
                improved
                  ? 'text-accent'
                  : worsened
                    ? 'text-expense'
                    : 'text-muted'
              )}
            >
              {deltaLabel}
            </strong>
          </span>
        </div>
      </div>
    </Card>
  );
}
