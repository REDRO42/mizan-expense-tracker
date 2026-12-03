import clsx from 'clsx';
import { Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../lib/format';
import Button from '../ui/Button';
import { Card } from '../ui/Card';
import CategoryIcon from '../ui/CategoryIcon';

const STATUS_STYLES = {
  ok: {
    label: 'Kontrol altında',
    badge: 'accent',
    text: 'text-accent',
    bar: 'bg-accent',
    note: 'text-faint',
    card: '',
  },
  warning: {
    label: 'Sınıra yakın',
    badge: 'warning',
    text: 'text-warning',
    bar: 'bg-warning',
    note: 'text-warning',
    card: 'border-warning/20',
  },
  over: {
    label: 'Aşıldı',
    badge: 'danger',
    text: 'text-expense',
    bar: 'bg-expense shadow-[0_0_14px_rgba(251,113,133,0.4)]',
    note: 'text-expense',
    card: 'border-expense/25 shadow-[0_0_38px_rgba(251,113,133,0.09)]',
  },
};

export default function BudgetCard({
  budget,
  category,
  currency,
  onEdit,
  onDelete,
}) {
  const status = STATUS_STYLES[budget.status] ?? STATUS_STYLES.ok;
  const clampedPercent = Math.min(Math.max(budget.percent, 0), 1);
  const name = category?.name ?? 'Kategorisiz';

  return (
    <Card
      className={clsx(
        'relative flex h-full flex-col overflow-hidden p-5',
        status.card
      )}
    >
      {budget.status === 'over' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-expense/15 blur-[46px]"
        />
      )}

      <div className="relative flex items-start gap-3">
        <CategoryIcon icon={category?.icon} color={category?.color} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold tracking-tight text-ink">
                {name}
              </h3>
              <p className="mt-0.5 text-[10px] text-faint">Aylık bütçe</p>
            </div>
            <span
              className={clsx(
                'shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em]',
                budget.status === 'over'
                  ? 'border-expense/25 bg-expense/10 text-expense'
                  : budget.status === 'warning'
                    ? 'border-warning/25 bg-warning/10 text-warning'
                    : 'border-accent/20 bg-accent/10 text-accent'
              )}
            >
              {status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="tabular truncate text-lg font-bold tracking-[-0.02em] text-ink">
            {formatCurrency(budget.spent, { currency })}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-faint">
            / {formatCurrency(budget.limit, { currency })} limit
          </p>
        </div>
        <span
          className={clsx('tabular shrink-0 text-sm font-semibold', status.text)}
        >
          {formatPercent(budget.percent)}
        </span>
      </div>

      <div
        className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/[0.055]"
        role="progressbar"
        aria-label={`${name} bütçe kullanımı`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedPercent * 100)}
        aria-valuetext={formatPercent(budget.percent)}
      >
        <div
          className={clsx(
            'h-full rounded-full transition-[width] duration-700 ease-smooth',
            status.bar
          )}
          style={{ width: `${clampedPercent * 100}%` }}
        />
      </div>

      <p className={clsx('relative mt-2.5 text-[10.5px]', status.note)}>
        {budget.status === 'over'
          ? `${formatCurrency(Math.abs(budget.remaining), {
              currency,
            })} aşıldı`
          : `${formatCurrency(budget.remaining, { currency })} kaldı`}
      </p>

      <div className="relative mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Pencil size={12} />
          Düzenle
        </Button>

        <Button
          variant="ghost"
          size="iconSm"
          aria-label={`${name} bütçesini sil`}
          title="Bütçeyi sil"
          onClick={onDelete}
          className="text-muted hover:text-expense"
        >
          <Trash2 size={14} />
        </Button>
      </div>
    </Card>
  );
}
