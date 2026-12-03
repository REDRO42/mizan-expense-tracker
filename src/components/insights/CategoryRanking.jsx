import { motion } from 'motion/react';
import { ChartColumn } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../lib/format';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';
import CategoryIcon from '../ui/CategoryIcon';
import EmptyState from '../ui/EmptyState';

const ease = [0.22, 1, 0.36, 1];

export default function CategoryRanking({
  breakdown = [],
  categories = [],
  currency,
  monthLabel,
}) {
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );
  const items = breakdown.slice(0, 6).map((item) => ({
    ...item,
    category: categoryById.get(item.categoryId) ?? null,
  }));
  const maximum = items[0]?.total ?? 0;
  const total = breakdown.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Kategori sıralaması
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            {monthLabel} · en çok harcanan kategoriler
          </p>
        </div>

        <Badge variant="neutral">
          {breakdown.length > 6 ? 'İlk 6' : `${items.length} kategori`}
        </Badge>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={ChartColumn}
            title="Bu ay gider yok"
            description="İşlem ekledikçe kategoriler harcama büyüklüğüne göre sıralanır."
            className="py-8"
          />
        </div>
      ) : (
        <>
          <ol className="divide-y divide-white/[0.05]">
            {items.map((item, index) => {
              const name = item.category?.name ?? 'Kategorisiz';
              const color = item.category?.color ?? '#94A3B8';
              const width = maximum > 0 ? (item.total / maximum) * 100 : 0;

              return (
                <li key={item.categoryId} className="px-5 py-3 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="tabular w-4 shrink-0 text-[9px] font-semibold text-faint"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <CategoryIcon
                      icon={item.category?.icon}
                      color={color}
                      size="sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="truncate text-[12px] font-medium text-ink">
                          {name}
                        </p>
                        <p className="tabular shrink-0 text-[12px] font-semibold text-ink">
                          {formatCurrency(item.total, { currency })}
                        </p>
                      </div>

                      <div className="mt-1.5 flex items-center gap-3">
                        <div
                          className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]"
                          role="img"
                          aria-label={`${name} harcaması ${formatCurrency(
                            item.total,
                            { currency }
                          )}, toplam giderin ${formatPercent(item.share)}`}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(width, 2)}%` }}
                            transition={{
                              duration: 0.7,
                              delay: index * 0.05,
                              ease,
                            }}
                            className="h-full rounded-full opacity-90"
                            style={{
                              backgroundColor: color,
                              backgroundImage:
                                'linear-gradient(90deg, rgba(255,255,255,0.18), transparent)',
                            }}
                          />
                        </div>

                        <span className="tabular w-11 shrink-0 text-right text-[9.5px] text-faint">
                          {formatPercent(item.share)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3.5 text-[10px] sm:px-6">
            <span className="text-faint">Toplam gider</span>
            <strong className="tabular text-[12px] font-semibold text-ink">
              {formatCurrency(total, { currency })}
            </strong>
          </div>
        </>
      )}
    </Card>
  );
}
