import clsx from 'clsx';
import { Pencil, Trash2 } from 'lucide-react';
import { formatTime } from '../../lib/dates';
import { formatSignedCurrency } from '../../lib/format';
import CategoryIcon from '../ui/CategoryIcon';

export default function TransactionRow({
  transaction,
  category,
  currency,
  onEdit,
  onDelete,
}) {
  const isIncome = transaction.type === 'income';
  const title = transaction.note || category?.name || 'Kategorisiz';
  const time = formatTime(transaction.createdAt);

  return (
    <li className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.025] sm:px-5">
      <CategoryIcon icon={category?.icon} color={category?.color} size="sm" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink" title={title}>
          {title}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-faint">
          <span className="truncate">{category?.name ?? 'Kategorisiz'}</span>
          <span aria-hidden="true" className="text-white/15">
            ·
          </span>
          <span className="tabular shrink-0">{time}</span>
        </p>
      </div>

      <p
        className={clsx(
          'tabular shrink-0 whitespace-nowrap text-[12px] font-semibold sm:text-[13px]',
          isIncome ? 'text-income' : 'text-expense'
        )}
      >
        {formatSignedCurrency(transaction.amount, transaction.type, {
          currency,
        })}
      </p>

      <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button
          type="button"
          title="Düzenle"
          aria-label={`${title} kaydını düzenle`}
          onClick={() => onEdit(transaction)}
          className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          title="Sil"
          aria-label={`${title} kaydını sil`}
          onClick={() => onDelete(transaction)}
          className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-expense/10 hover:text-expense"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
}
