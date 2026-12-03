import { useMemo } from 'react';
import clsx from 'clsx';
import { ArrowRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { useExpenses } from '../../hooks/useExpenses';
import { filterByMonth } from '../../lib/analytics';
import { formatDateLabel } from '../../lib/dates';
import { formatSignedCurrency } from '../../lib/format';
import Button from '../ui/Button';
import { Card } from '../ui/Card';
import CategoryIcon from '../ui/CategoryIcon';

export default function RecentTransactions({
  limit = 6,
  showAll = true,
  title = 'Son işlemler',
  description = 'Bu ayın en yeni kayıtları',
  className,
}) {
  const {
    transactions,
    categories,
    settings,
    selectedMonth,
    openTransactionForm,
  } = useExpenses();

  const items = useMemo(
    () =>
      [...filterByMonth(transactions, selectedMonth)]
        .sort((a, b) => {
          if (a.date === b.date) return b.createdAt.localeCompare(a.createdAt);
          return b.date.localeCompare(a.date);
        })
        .slice(0, limit),
    [transactions, selectedMonth, limit]
  );

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories]
  );

  return (
    <Card className={clsx('flex flex-col overflow-hidden', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
          <p className="mt-0.5 text-[11px] text-faint">{description}</p>
        </div>
        {showAll && (
          <Button as={Link} to="/transactions" variant="ghost" size="sm">
            Tümünü gör
            <ArrowRight size={13} />
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-faint">
            <ReceiptText size={20} />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Bu ay henüz kayıt yok</p>
            <p className="mt-1 text-[11px] text-faint">
              Seçili ayda herhangi bir işlem bulunmuyor.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-white/[0.05]">
          {items.map((transaction) => {
            const category = categoryById.get(transaction.categoryId);
            const isIncome = transaction.type === 'income';

            return (
              <li key={transaction.id}>
                <button
                  type="button"
                  onClick={() => openTransactionForm(transaction)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.03] sm:px-6"
                >
                  <CategoryIcon
                    icon={category?.icon}
                    color={category?.color}
                    size="sm"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">
                      {category?.name ?? 'Kategorisiz'}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-faint">
                      {transaction.note || (isIncome ? 'Gelir' : 'Gider')}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={clsx(
                        'tabular text-[13px] font-semibold',
                        isIncome ? 'text-income' : 'text-expense'
                      )}
                    >
                      {formatSignedCurrency(transaction.amount, transaction.type, {
                        currency: settings.currency,
                      })}
                    </p>
                    <p className="mt-0.5 text-[10px] text-faint">
                      {formatDateLabel(transaction.date, { short: true })}
                    </p>
                  </div>

                  <span className="sr-only">kaydını düzenle</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
