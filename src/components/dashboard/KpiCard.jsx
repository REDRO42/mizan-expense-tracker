import clsx from 'clsx';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatPercent } from '../../lib/format';
import { Card } from '../ui/Card';
import Sparkline from './Sparkline';

const TONE_TEXT = {
  neutral: 'text-ink',
  income: 'text-income',
  expense: 'text-expense',
  accent: 'text-accent',
  violet: 'text-violet',
  warning: 'text-warning',
};

const TONE_ICON = {
  neutral: 'border-white/10 bg-white/[0.03] text-muted',
  income: 'border-income/20 bg-income/10 text-income',
  expense: 'border-expense/20 bg-expense/10 text-expense',
  accent: 'border-accent/20 bg-accent/10 text-accent',
  violet: 'border-violet/20 bg-violet/10 text-violet',
  warning: 'border-warning/20 bg-warning/10 text-warning',
};

function formatChange(change) {
  if (!change) return null;
  if (Math.abs(change.value) < 0.0005) return 'Değişim yok';

  const sign = change.value > 0 ? '+' : '−';

  if (change.kind === 'points') {
    return `${sign}${new Intl.NumberFormat('tr-TR', {
      maximumFractionDigits: 1,
    }).format(Math.abs(change.value) * 100)} puan`;
  }

  return `${sign}${formatPercent(Math.abs(change.value))}`;
}

export default function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  change = null,
  series = [],
  sparkTone = 'accent',
  className,
}) {
  const changeText = formatChange(change);
  const hasChange = Boolean(change) && Math.abs(change.value) >= 0.0005;
  const changeDirection = hasChange
    ? (change.value > 0) === change.positiveIsGood
      ? 'good'
      : 'bad'
    : 'neutral';
  const ChangeIcon =
    change && change.value < 0 ? ArrowDownRight : ArrowUpRight;

  return (
    <Card className={clsx('flex min-w-0 flex-col p-4', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
          {label}
        </p>
        {Icon && (
          <span
            className={clsx(
              'grid h-8 w-8 shrink-0 place-items-center rounded-xl border',
              TONE_ICON[tone]
            )}
          >
            <Icon size={14} />
          </span>
        )}
      </div>

      <p
        className={clsx(
          'tabular mt-2.5 truncate text-[18px] font-bold leading-none tracking-[-0.025em] sm:text-[20px]',
          TONE_TEXT[tone]
        )}
        title={value}
      >
        {value}
      </p>
      {hint && <p className="mt-1.5 truncate text-[9.5px] text-faint">{hint}</p>}

      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        {changeText ? (
          <span
            className={clsx(
              'inline-flex min-w-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9.5px] font-semibold',
              changeDirection === 'good' &&
                'border-accent/20 bg-accent/10 text-accent',
              changeDirection === 'bad' &&
                'border-expense/20 bg-expense/10 text-expense',
              changeDirection === 'neutral' &&
                'border-white/10 bg-white/[0.03] text-faint'
            )}
          >
            {hasChange && <ChangeIcon size={10} />}
            <span className="truncate">{changeText}</span>
          </span>
        ) : (
          <span className="text-[9.5px] text-faint">Karşılaştırma yok</span>
        )}

        <Sparkline
          values={series}
          tone={sparkTone}
          className="h-7 w-[64px] shrink-0 sm:w-[74px]"
        />
      </div>
    </Card>
  );
}
