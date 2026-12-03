import clsx from 'clsx';
import { ArrowRight, PiggyBank } from 'lucide-react';
import { Link } from 'react-router';
import { summarizeBudgetProgress } from '../../lib/analytics';
import { formatCurrency, formatPercent } from '../../lib/format';
import Button from '../ui/Button';
import { Card } from '../ui/Card';
import CategoryIcon from '../ui/CategoryIcon';

const STATUS_STYLES = {
  ok: {
    text: 'text-accent',
    bar: 'bg-accent',
    note: 'text-faint',
  },
  warning: {
    text: 'text-warning',
    bar: 'bg-warning',
    note: 'text-warning',
  },
  over: {
    text: 'text-expense',
    bar: 'bg-expense shadow-[0_0_16px_rgba(251,113,133,0.35)]',
    note: 'text-expense',
  },
};

export default function BudgetOverview({
  progress = [],
  categories,
  currency,
  className,
}) {
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );
  const critical = progress.slice(0, 3);
  const summary = summarizeBudgetProgress(progress);

  return (
    <Card className={clsx('flex h-full flex-col overflow-hidden', className)}>
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Bütçe özeti
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            En kritik {critical.length || 0} kategori
          </p>
        </div>

        <Button as={Link} to="/budgets" variant="ghost" size="sm">
          Bütçeleri yönet
          <ArrowRight size={13} />
        </Button>
      </div>

      {critical.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-faint">
            <PiggyBank size={20} />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Henüz bütçe yok</p>
            <p className="mt-1 text-[11px] text-faint">
              Kategorilerine limit koyarak harcamalarını kontrol altına al.
            </p>
          </div>
          <Button as={Link} to="/budgets" variant="secondary" size="sm">
            Bütçe oluştur
          </Button>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-white/[0.05]">
            {critical.map((budget) => {
              const category = categoryById.get(budget.categoryId);
              const status = STATUS_STYLES[budget.status] ?? STATUS_STYLES.ok;
              const clampedPercent = Math.min(
                Math.max(budget.percent, 0),
                1
              );

              return (
                <li key={budget.id} className="px-5 py-3.5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <CategoryIcon
                      icon={category?.icon}
                      color={category?.color}
                      size="sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[12.5px] font-medium text-ink">
                          {category?.name ?? 'Kategorisiz'}
                        </p>
                        <span
                          className={clsx(
                            'tabular shrink-0 text-[11px] font-semibold',
                            status.text
                          )}
                        >
                          {formatPercent(budget.percent)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-faint">
                        {formatCurrency(budget.spent, { currency })}{' '}
                        <span className="text-white/20">/</span>{' '}
                        {formatCurrency(budget.limit, { currency })}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.055]"
                    role="progressbar"
                    aria-label={`${category?.name ?? 'Kategori'} bütçe kullanımı`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(clampedPercent * 100)}
                    aria-valuetext={formatPercent(budget.percent)}
                  >
                    <div
                      className={clsx(
                        'h-full rounded-full transition-[width] duration-500 ease-smooth',
                        status.bar
                      )}
                      style={{ width: `${clampedPercent * 100}%` }}
                    />
                  </div>

                  <p className={clsx('mt-1.5 text-[9.5px]', status.note)}>
                    {budget.status === 'over'
                      ? `${formatCurrency(Math.abs(budget.remaining), {
                          currency,
                        })} aşıldı`
                      : `${formatCurrency(budget.remaining, {
                          currency,
                        })} kaldı`}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3 text-[10px] text-faint sm:px-6">
            <span>{summary.count} bütçe izleniyor</span>
            <span
              className={clsx(
                'tabular font-semibold',
                summary.status === 'over'
                  ? 'text-expense'
                  : summary.status === 'warning'
                    ? 'text-warning'
                    : 'text-accent'
              )}
            >
              Toplam {formatPercent(summary.percent)}
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
