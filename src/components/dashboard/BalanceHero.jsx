import clsx from 'clsx';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { formatMonthShortLabel } from '../../lib/dates';
import { formatCurrency, formatPercent } from '../../lib/format';
import useCountUp from '../../hooks/useCountUp';
import { Card } from '../ui/Card';
import Sparkline from './Sparkline';

export default function BalanceHero({
  summary,
  previousSummary,
  hasPrevious,
  monthlySeries = [],
  monthLabel,
  currency,
  className,
}) {
  const animatedBalance = useCountUp(summary.balance);
  const balanceDelta = summary.balance - previousSummary.balance;
  const balanceChange =
    previousSummary.balance !== 0
      ? balanceDelta / Math.abs(previousSummary.balance)
      : null;
  const improved = balanceDelta >= 0;
  const series = monthlySeries.map((month) => month.balance);
  const monthLabels = monthlySeries.map((month) =>
    formatMonthShortLabel(month.monthKey)
  );

  return (
    <Card
      className={clsx(
        'relative flex h-full flex-col overflow-hidden p-6 sm:p-7',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-accent/[0.13] blur-[85px]"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-violet/[0.1] blur-[75px]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="relative flex flex-1 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2">
              <Sparkles size={12} className="text-accent" />
              Bu ayın bakiyesi
            </p>

            <p
              className={clsx(
                'tabular mt-3 text-[40px] font-bold leading-none tracking-[-0.045em] sm:text-[54px]',
                summary.balance < 0 ? 'text-expense' : 'text-ink'
              )}
            >
              <span className="sr-only">
                Bu ayın bakiyesi{' '}
                {formatCurrency(summary.balance, { currency })}
              </span>
              <span aria-hidden="true">
                {formatCurrency(animatedBalance, { currency })}
              </span>
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {hasPrevious ? (
                <span
                  className={clsx(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold',
                    improved
                      ? 'border-accent/20 bg-accent/10 text-accent'
                      : 'border-expense/25 bg-expense/10 text-expense'
                  )}
                >
                  {improved ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {balanceChange !== null
                    ? formatPercent(Math.abs(balanceChange))
                    : formatCurrency(Math.abs(balanceDelta), { currency })}
                  <span className="font-medium opacity-75">geçen aya göre</span>
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-faint">
                  İlk ay verisi
                </span>
              )}

              <span className="text-[11px] text-faint">
                {monthLabel} · {summary.count} işlem
              </span>
            </div>
          </div>

          <div className="hidden shrink-0 rounded-2xl border border-white/[0.07] bg-black/15 px-4 py-3 text-right sm:block">
            <p className="eyebrow text-[9px]">Geçen ay</p>
            <p
              className={clsx(
                'tabular mt-1.5 text-xl font-bold',
                hasPrevious && previousSummary.balance < 0
                  ? 'text-expense'
                  : 'text-ink'
              )}
            >
              {hasPrevious
                ? formatCurrency(previousSummary.balance, { currency })
                : '—'}
            </p>
            <p className="mt-0.5 text-[9px] text-faint">
              {hasPrevious
                ? `${previousSummary.count} işlem`
                : 'Karşılaştırma yok'}
            </p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-white/[0.05] bg-black/10 px-3 pb-2.5 pt-3">
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-[10px] font-medium text-faint">
              Son 6 ay net seyri
            </span>
            <span
              className={clsx(
                'tabular text-[10px] font-semibold',
                series[series.length - 1] >= 0 ? 'text-accent' : 'text-expense'
              )}
            >
              {formatCurrency(series[series.length - 1] ?? 0, { currency })}
            </span>
          </div>

          <Sparkline
            values={series}
            tone={summary.balance < 0 ? 'expense' : 'accent'}
            className="mt-2 h-12 w-full"
            label="Son 6 ayın net bakiye seyri"
          />

          <div className="mt-1 flex justify-between gap-1 px-1 text-[9px] font-medium text-faint">
            {monthLabels.map((label, index) => (
              <span
                key={`${label}-${index}`}
                className={clsx(
                  'flex-1 text-center',
                  index === monthLabels.length - 1 && 'text-muted'
                )}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div aria-hidden="true" className="flex-1" />

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4 text-[11px]">
          <span className="flex items-center gap-1.5 text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-income" />
            Gelir
            <strong className="tabular font-semibold text-ink">
              {formatCurrency(summary.income, { currency })}
            </strong>
          </span>
          <span className="flex items-center gap-1.5 text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-expense" />
            Gider
            <strong className="tabular font-semibold text-ink">
              {formatCurrency(summary.expense, { currency })}
            </strong>
          </span>
          <Link
            to="/transactions"
            className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-accent transition-colors hover:text-accent2"
          >
            İşlemlere git
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </Card>
  );
}
