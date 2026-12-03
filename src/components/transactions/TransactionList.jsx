import clsx from 'clsx';
import { formatDateLabel, formatDayLabel } from '../../lib/dates';
import { formatSignedCurrency } from '../../lib/format';
import TransactionRow from './TransactionRow';

export default function TransactionList({
  groups,
  categories,
  currency,
  onEdit,
  onDelete,
}) {
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );

  return (
    <div>
      {groups.map((group) => {
        const net = group.income - group.expense;

        return (
          <section
            key={group.date}
            aria-label={`${formatDateLabel(group.date)} işlemleri`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2 sm:px-5">
              <h2 className="text-[11px] font-semibold tracking-wide text-ink">
                {formatDayLabel(group.date)}
              </h2>

              <div className="flex items-center gap-2 text-[10px] text-faint">
                <span>{group.items.length} kayıt</span>
                {net !== 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/15">
                      ·
                    </span>
                    <span
                      className={clsx(
                        'tabular font-semibold',
                        net > 0 ? 'text-income' : 'text-expense'
                      )}
                    >
                      {formatSignedCurrency(
                        Math.abs(net),
                        net > 0 ? 'income' : 'expense',
                        { currency }
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>

            <ul className="divide-y divide-white/[0.05]">
              {group.items.map((transaction) => (
                <TransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  category={categoryById.get(transaction.categoryId)}
                  currency={currency}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
