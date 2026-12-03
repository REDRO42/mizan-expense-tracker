import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
} from '../../data/categories';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Card } from '../ui/Card';
import CategoryIcon from '../ui/CategoryIcon';

const PROTECTED_CATEGORY_IDS = new Set([
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
]);

export default function CategoryManager({
  categories,
  budgets,
  transactions,
  currency,
  onAdd,
  onEdit,
  onDelete,
}) {
  const [type, setType] = useState('expense');

  const usageByCategory = useMemo(() => {
    const usage = new Map();

    for (const transaction of transactions) {
      usage.set(
        transaction.categoryId,
        (usage.get(transaction.categoryId) ?? 0) + 1
      );
    }

    return usage;
  }, [transactions]);

  const budgetByCategory = useMemo(
    () => new Map(budgets.map((budget) => [budget.categoryId, budget])),
    [budgets]
  );

  const expenseCount = categories.filter(
    (category) => category.type === 'expense'
  ).length;
  const incomeCount = categories.filter(
    (category) => category.type === 'income'
  ).length;
  const visibleCategories = categories.filter(
    (category) => category.type === type
  );

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Kategoriler
            </h2>
            <Badge variant="neutral">{categories.length} toplam</Badge>
          </div>
          <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-muted">
            İşlem formunda görünen kategorileri yönet. Kullanımdaki bir kategori
            silinirse işlemleri otomatik olarak “Diğer” kategorisine taşınır.
          </p>
        </div>

        <Button size="sm" onClick={() => onAdd(type)}>
          <Plus size={13} strokeWidth={2.5} />
          Yeni kategori
        </Button>
      </div>

      <div
        role="group"
        aria-label="Kategori türü filtresi"
        className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
      >
        {[
          { value: 'expense', label: 'Gider', count: expenseCount },
          { value: 'income', label: 'Gelir', count: incomeCount },
        ].map((option) => {
          const selected = type === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setType(option.value)}
              className={clsx(
                'flex h-9 items-center justify-center gap-2 rounded-[10px] border text-xs font-semibold transition-colors',
                selected
                  ? option.value === 'income'
                    ? 'border-income/25 bg-income/10 text-income'
                    : 'border-expense/25 bg-expense/10 text-expense'
                  : 'border-transparent text-muted hover:bg-white/[0.04] hover:text-ink'
              )}
            >
              {option.label}
              <span className="tabular text-[10px] font-medium opacity-70">
                {option.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {visibleCategories.map((category) => {
          const usage = usageByCategory.get(category.id) ?? 0;
          const budget = budgetByCategory.get(category.id);
          const protectedCategory = PROTECTED_CATEGORY_IDS.has(category.id);

          return (
            <div
              key={category.id}
              className="group flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
            >
              <CategoryIcon
                icon={category.icon}
                color={category.color}
                size="sm"
              />

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <p className="truncate text-[12.5px] font-medium text-ink">
                    {category.name}
                  </p>
                  {category.isSystem && (
                    <ShieldCheck
                      size={11}
                      className="shrink-0 text-faint"
                      aria-label="Varsayılan kategori"
                    />
                  )}
                </div>
                <p className="mt-0.5 truncate text-[10px] text-faint">
                  {usage} işlem
                  {budget
                    ? ` · ${formatCurrency(budget.limit, { currency })} bütçe`
                    : ''}
                  {protectedCategory ? ' · korumalı' : ''}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <Button
                  variant="ghost"
                  size="iconSm"
                  aria-label={`${category.name} kategorisini düzenle`}
                  onClick={() => onEdit(category)}
                >
                  <Pencil size={13} />
                </Button>
                <Button
                  variant="ghost"
                  size="iconSm"
                  aria-label={`${category.name} kategorisini sil`}
                  disabled={protectedCategory}
                  title={
                    protectedCategory
                      ? 'Diğer kategorisi silinemez'
                      : `${category.name} kategorisini sil`
                  }
                  onClick={() => onDelete(category)}
                  className={
                    protectedCategory
                      ? undefined
                      : 'text-faint hover:bg-expense/10 hover:text-expense'
                  }
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-faint">
        “Diğer” ve “Diğer Gelir” kategorileri güvenli geri dönüş noktasıdır;
        silinemez. Varsayılan kategorilerin adı, ikonu ve rengi düzenlenebilir.
      </p>
    </Card>
  );
}
