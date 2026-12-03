import clsx from 'clsx';
import {
  ArrowUpDown,
  CalendarDays,
  ChevronDown,
  ListFilter,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { formatMonthLabel } from '../../lib/dates';
import {
  hasActiveTransactionFilters,
  TRANSACTION_SORT_OPTIONS,
} from '../../lib/transactions';
import Button from '../ui/Button';

const controlClass =
  'h-10 w-full rounded-xl border border-white/10 bg-white/[0.03] text-xs font-medium text-ink transition-colors hover:border-white/15 focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15';

function SelectField({ label, icon: Icon, value, onChange, children, className }) {
  return (
    <div className={clsx('relative', className)}>
      <Icon
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
      />
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className={clsx(controlClass, 'appearance-none pl-9 pr-8')}
      >
        {children}
      </select>
      <ChevronDown
        size={13}
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-faint"
      />
    </div>
  );
}

export default function FilterBar({
  filters,
  onChange,
  categories,
  month,
  onMonthChange,
  months,
  resultCount,
  monthCount,
  onReset,
}) {
  const hasFilters = hasActiveTransactionFilters(filters);
  const categoryOptions = categories.filter(
    (category) => filters.type === 'all' || category.type === filters.type
  );

  return (
    <div className="border-b border-white/[0.06] p-4 sm:p-5">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            type="text"
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
            placeholder="Not veya kategori ara…"
            aria-label="İşlemlerde ara"
            className={clsx(controlClass, 'pl-9 pr-9 placeholder:text-faint/70')}
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Aramayı temizle"
              onClick={() => onChange({ ...filters, query: '' })}
              className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:shrink-0">
          <SelectField
            label="İşlem türü"
            icon={ListFilter}
            value={filters.type}
            onChange={(event) =>
              onChange({
                ...filters,
                type: event.target.value,
                categoryId: 'all',
              })
            }
            className="lg:w-[118px]"
          >
            <option value="all">Tüm türler</option>
            <option value="expense">Gider</option>
            <option value="income">Gelir</option>
          </SelectField>

          <SelectField
            label="Kategori"
            icon={Tag}
            value={filters.categoryId}
            onChange={(event) =>
              onChange({ ...filters, categoryId: event.target.value })
            }
            className="lg:w-[158px]"
          >
            <option value="all">Tüm kategoriler</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Ay"
            icon={CalendarDays}
            value={month}
            onChange={(event) => onMonthChange(event.target.value)}
            className="lg:w-[142px]"
          >
            {months.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {formatMonthLabel(monthKey)}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Sıralama"
            icon={ArrowUpDown}
            value={filters.sort}
            onChange={(event) =>
              onChange({ ...filters, sort: event.target.value })
            }
            className="lg:w-[142px]"
          >
            {TRANSACTION_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] text-faint">
          <span className="font-semibold text-muted">{resultCount}</span> /{' '}
          {monthCount} kayıt
          <span aria-hidden="true" className="mx-1.5 text-white/15">
            ·
          </span>
          {formatMonthLabel(month)}
        </p>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="-mr-1 text-faint hover:text-ink"
          >
            <RotateCcw size={12} />
            Filtreleri temizle
          </Button>
        )}
      </div>
    </div>
  );
}
