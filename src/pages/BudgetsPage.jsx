import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PiggyBank, Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetDialog from '../components/budgets/BudgetDialog';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import ProgressRing from '../components/ui/ProgressRing';
import { useExpenses } from '../hooks/useExpenses';
import {
  getBudgetProgress,
  getSuggestedBudgetLimit,
  summarizeBudgetProgress,
} from '../lib/analytics';
import { formatMonthLabel } from '../lib/dates';
import { formatCurrency, formatPercent } from '../lib/format';

const ease = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease },
  },
};

export default function BudgetsPage() {
  const {
    transactions,
    categories,
    budgets,
    settings,
    selectedMonth,
    upsertBudget,
    deleteBudget,
  } = useExpenses();

  const currency = settings.currency;
  const monthLabel = formatMonthLabel(selectedMonth);

  const progress = useMemo(
    () => getBudgetProgress(budgets, transactions, selectedMonth),
    [budgets, transactions, selectedMonth]
  );
  const summary = summarizeBudgetProgress(progress);

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories]
  );

  const availableCategories = useMemo(() => {
    const budgeted = new Set(budgets.map((budget) => budget.categoryId));

    return categories.filter(
      (category) => category.type === 'expense' && !budgeted.has(category.id)
    );
  }, [budgets, categories]);

  const overCount = progress.filter(
    (budget) => budget.status === 'over'
  ).length;
  const warningCount = progress.filter(
    (budget) => budget.status === 'warning'
  ).length;

  const [dialog, setDialog] = useState({ open: false, categoryId: null });
  const [pendingDelete, setPendingDelete] = useState(null);
  const triggerRef = useRef(null);

  const openDialog = (categoryId = null) => {
    const activeElement = document.activeElement;

    triggerRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;

    setDialog({ open: true, categoryId });
  };

  const closeDialog = () => {
    const trigger = triggerRef.current;
    triggerRef.current = null;

    setDialog({ open: false, categoryId: null });

    if (trigger?.isConnected) {
      requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  };

  const editingBudget = dialog.categoryId
    ? progress.find((budget) => budget.categoryId === dialog.categoryId) ?? null
    : null;
  const editingCategory = editingBudget
    ? categoryById.get(editingBudget.categoryId) ?? null
    : null;

  const getSuggestion = (categoryId) =>
    getSuggestedBudgetLimit(transactions, categoryId, selectedMonth, {
      months: 3,
    });

  const handleSave = (values) => {
    const isEditing = Boolean(editingBudget);
    const category = categoryById.get(values.categoryId);

    upsertBudget(values);
    closeDialog();

    toast.success(isEditing ? 'Bütçe güncellendi' : 'Bütçe eklendi', {
      description: `${category?.name ?? 'Kategori'} · ${formatCurrency(
        values.limit,
        { currency }
      )} aylık limit`,
    });
  };

  const handleDelete = () => {
    if (!pendingDelete) return;

    const { categoryId, limit } = pendingDelete;
    const name = categoryById.get(categoryId)?.name ?? 'Kategori';

    deleteBudget(categoryId);
    setPendingDelete(null);

    toast.success('Bütçe silindi', {
      description: `${name} · ${formatCurrency(limit, {
        currency,
      })} limit kaldırıldı`,
      action: {
        label: 'Geri al',
        onClick: () => upsertBudget({ categoryId, limit }),
      },
    });
  };

  const overallStatus =
    overCount > 0 ? 'over' : warningCount > 0 ? 'warning' : 'ok';

  const statusLabel =
    overallStatus === 'over'
      ? 'Limit aşıldı'
      : overallStatus === 'warning'
        ? 'Sınıra yakın'
        : 'Kontrol altında';
  const statusVariant =
    overallStatus === 'over'
      ? 'danger'
      : overallStatus === 'warning'
        ? 'warning'
        : 'accent';
  const ringTone =
    overallStatus === 'over'
      ? 'expense'
      : overallStatus === 'warning'
        ? 'warning'
        : 'accent';

  let statusMessage =
    'Tüm bütçeler kontrol altında. Bu ay kalan tutarı dilediğin gibi değerlendirebilirsin.';

  if (overCount > 0) {
    statusMessage = `${overCount} bütçe aşıldı${
      warningCount > 0 ? `, ${warningCount} bütçe sınıra yakın` : ''
    }. Harcamaları gözden geçirmende fayda var.`;
  } else if (warningCount > 0) {
    statusMessage = `${warningCount} bütçe sınıra yakın. Kalan günlerde harcamaları sıkı takip et.`;
  }

  const totals = [
    {
      label: 'Toplam limit',
      value: formatCurrency(summary.limit, { currency }),
      tone: 'text-ink',
    },
    {
      label: 'Harcanan',
      value: formatCurrency(summary.spent, { currency }),
      tone: 'text-ink',
    },
    {
      label: 'Kalan',
      value: formatCurrency(summary.remaining, { currency }),
      tone: summary.remaining < 0 ? 'text-expense' : 'text-accent',
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Bütçeler"
        title="Aylık bütçeler"
        description={`${monthLabel} için ${
          progress.length > 0
            ? `${progress.length} kategori bütçesi izleniyor`
            : 'henüz bütçe yok'
        }. Harcamalar seçili aya göre hesaplanır.`}
        actions={
          <Button
            onClick={() => openDialog()}
            disabled={availableCategories.length === 0}
            title={
              availableCategories.length === 0
                ? 'Tüm gider kategorileri için bütçe tanımlı'
                : undefined
            }
          >
            <Plus size={14} strokeWidth={2.4} />
            Yeni bütçe
          </Button>
        }
      />

      {progress.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
          className="mt-6"
        >
          <Card>
            <EmptyState
              icon={PiggyBank}
              title="Henüz bütçe yok"
              description="Kategorilerine aylık limit koyarak harcamalarını kontrol altına al. Öneri olarak son 3 ayın ortalamasını kullanabilirsin."
              action={
                <Button onClick={() => openDialog()}>
                  <Plus size={14} strokeWidth={2.4} />
                  İlk bütçeni oluştur
                </Button>
              }
            />
          </Card>
        </motion.div>
      ) : (
        <motion.div
          key={selectedMonth}
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mt-6 space-y-4"
        >
          <motion.div variants={staggerItem}>
            <Card className="relative overflow-hidden p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-accent/10 blur-[70px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-violet/10 blur-[70px]"
              />

              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
                <ProgressRing
                  value={summary.percent}
                  size={168}
                  strokeWidth={11}
                  tone={ringTone}
                  label={`Genel bütçe kullanımı ${formatPercent(summary.percent)}`}
                  className="mx-auto shrink-0 sm:mx-0"
                >
                  <div>
                    <p className="tabular text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">
                      {formatPercent(summary.percent)}
                    </p>
                    <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-faint">
                      kullanıldı
                    </p>
                  </div>
                </ProgressRing>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-ink">
                      Genel bütçe durumu
                    </h2>
                    <Badge variant={statusVariant} dot>
                      {statusLabel}
                    </Badge>
                  </div>

                  <p className="mt-1 text-[11px] text-faint">
                    {monthLabel} · {progress.length} kategori
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-3">
                    {totals.map((total) => (
                      <div key={total.label} className="min-w-0">
                        <dt className="text-[9px] font-medium uppercase tracking-[0.12em] text-faint">
                          {total.label}
                        </dt>
                        <dd
                          className={`tabular mt-1 truncate text-[13px] font-semibold tracking-tight sm:text-sm ${total.tone}`}
                        >
                          {total.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                    <Sparkles
                      size={12}
                      className="mt-0.5 shrink-0 text-violet"
                    />
                    {statusMessage}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            variants={stagger}
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {progress.map((budget) => {
              const category = categoryById.get(budget.categoryId);

              return (
                <motion.div
                  key={budget.id}
                  variants={staggerItem}
                  className="min-w-0"
                >
                  <BudgetCard
                    budget={budget}
                    category={category}
                    currency={currency}
                    onEdit={() => openDialog(budget.categoryId)}
                    onDelete={() => setPendingDelete(budget)}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      )}

      <BudgetDialog
        open={dialog.open}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
        budget={editingBudget}
        category={editingCategory}
        categories={availableCategories}
        currency={currency}
        monthLabel={monthLabel}
        getSuggestion={getSuggestion}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Bütçeyi sil"
        description={
          pendingDelete
            ? `${
                categoryById.get(pendingDelete.categoryId)?.name ?? 'Kategori'
              } kategorisinin ${formatCurrency(pendingDelete.limit, {
                currency,
              })} limiti kaldırılacak. İşlem kayıtları korunur.`
            : ''
        }
        confirmLabel="Bütçeyi sil"
        onConfirm={handleDelete}
      />
    </>
  );
}
