import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Plus,
  ReceiptText,
  RotateCcw,
  SearchX,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../components/layout/PageHeader';
import FilterBar from '../components/transactions/FilterBar';
import TransactionList from '../components/transactions/TransactionList';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import StatTile from '../components/ui/StatTile';
import { useExpenses } from '../hooks/useExpenses';
import { filterByMonth, summarize } from '../lib/analytics';
import { downloadTransactionsCsv } from '../lib/csv';
import { formatMonthLabel } from '../lib/dates';
import { formatCurrency, formatSignedCurrency } from '../lib/format';
import {
  DEFAULT_TRANSACTION_FILTERS,
  filterTransactions,
  getTransactionMonths,
  groupTransactionsByDate,
  hasActiveTransactionFilters,
  sortTransactions,
} from '../lib/transactions';

const PAGE_SIZE = 30;

export default function TransactionsPage() {
  const {
    transactions,
    categories,
    settings,
    selectedMonth,
    setSelectedMonth,
    openTransactionForm,
    deleteTransaction,
    restoreTransaction,
  } = useExpenses();

  const [filters, setFilters] = useState(DEFAULT_TRANSACTION_FILTERS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [pendingDelete, setPendingDelete] = useState(null);

  const monthTransactions = useMemo(
    () => filterByMonth(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const filteredTransactions = useMemo(
    () =>
      sortTransactions(
        filterTransactions(transactions, categories, filters, selectedMonth),
        filters.sort
      ),
    [transactions, categories, filters, selectedMonth]
  );

  const months = useMemo(
    () => getTransactionMonths(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const summary = summarize(filteredTransactions);
  const visibleTransactions = filteredTransactions.slice(0, visibleCount);
  const groups = groupTransactionsByDate(visibleTransactions);
  const monthLabel = formatMonthLabel(selectedMonth);
  const hasMonthData = monthTransactions.length > 0;
  const filtersActive = hasActiveTransactionFilters(filters);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, selectedMonth]);

  const resetFilters = () => setFilters(DEFAULT_TRANSACTION_FILTERS);

  const handleExport = () => {
    if (filteredTransactions.length === 0) return;

    downloadTransactionsCsv(filteredTransactions, categories, {
      filename: `mizan-islemler-${selectedMonth}.csv`,
      currency: settings.currency,
    });

    toast.success('CSV indirildi', {
      description: `${filteredTransactions.length} işlem dışa aktarıldı.`,
    });
  };

  const pendingCategory = pendingDelete
    ? categories.find((category) => category.id === pendingDelete.categoryId)
    : null;
  const pendingTitle = pendingDelete
    ? pendingDelete.note || pendingCategory?.name || 'İşlem'
    : '';

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    const deleted = pendingDelete;
    const deletedTitle = pendingTitle;
    const categoryName = pendingCategory?.name ?? 'Kategorisiz';

    deleteTransaction(deleted.id);
    setPendingDelete(null);

    toast('İşlem silindi', {
      description: `${categoryName} · ${formatSignedCurrency(
        deleted.amount,
        deleted.type,
        { currency: settings.currency }
      )}`,
      duration: 8000,
      action: {
        label: 'Geri al',
        onClick: () => {
          restoreTransaction(deleted);
          toast.success('İşlem geri yüklendi', {
            description: `${deletedTitle} tekrar listeye eklendi.`,
          });
        },
      },
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="İşlemler"
        title="Tüm işlemler"
        description={`${monthLabel} kayıtlarını ara, düzenle veya dışa aktar.`}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={filteredTransactions.length === 0}
            >
              <Download size={14} />
              CSV indir
            </Button>
            <Button onClick={() => openTransactionForm()}>
              <Plus size={15} strokeWidth={2.5} />
              Yeni işlem
            </Button>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatTile
          label="Net bakiye"
          value={formatCurrency(summary.balance, {
            currency: settings.currency,
          })}
          hint={
            filtersActive
              ? `${summary.count} filtrelenmiş kayıt`
              : `${monthLabel} · gelir − gider`
          }
          tone={summary.balance < 0 ? 'expense' : 'accent'}
          icon={Wallet}
        />
        <StatTile
          label="Toplam gelir"
          value={formatCurrency(summary.income, {
            currency: settings.currency,
          })}
          hint={`${
            filteredTransactions.filter((item) => item.type === 'income').length
          } gelir kaydı`}
          tone="income"
          icon={ArrowDownRight}
        />
        <StatTile
          label="Toplam gider"
          value={formatCurrency(summary.expense, {
            currency: settings.currency,
          })}
          hint={`${
            filteredTransactions.filter((item) => item.type === 'expense').length
          } gider kaydı`}
          tone="expense"
          icon={ArrowUpRight}
        />
      </div>

      <Card className="mt-4 overflow-hidden">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          categories={categories}
          month={selectedMonth}
          onMonthChange={setSelectedMonth}
          months={months}
          resultCount={filteredTransactions.length}
          monthCount={monthTransactions.length}
          onReset={resetFilters}
        />

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={hasMonthData ? SearchX : ReceiptText}
            title={
              hasMonthData ? 'Eşleşen işlem bulunamadı' : 'Bu ay henüz işlem yok'
            }
            description={
              hasMonthData
                ? 'Arama terimini veya filtreleri değiştirerek tekrar dene.'
                : `${monthLabel} için kayıt bulunmuyor. İlk işlemini ekleyerek başla.`
            }
            action={
              hasMonthData ? (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  <RotateCcw size={12} />
                  Filtreleri temizle
                </Button>
              ) : (
                <Button size="sm" onClick={() => openTransactionForm()}>
                  <Plus size={13} />
                  İlk işlemi ekle
                </Button>
              )
            }
          />
        ) : (
          <>
            <TransactionList
              groups={groups}
              categories={categories}
              currency={settings.currency}
              onEdit={openTransactionForm}
              onDelete={setPendingDelete}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-3 sm:px-5">
              <p className="text-[10px] text-faint">
                <span className="font-semibold text-muted">
                  {visibleTransactions.length}
                </span>{' '}
                / {filteredTransactions.length} kayıt gösteriliyor
              </p>

              {filteredTransactions.length > visibleTransactions.length && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                >
                  Daha fazla göster
                </Button>
              )}
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="İşlemi sil?"
        description={
          pendingDelete
            ? `“${pendingTitle}” kaydı (${formatSignedCurrency(
                pendingDelete.amount,
                pendingDelete.type,
                { currency: settings.currency }
              )}) silinecek. Kısa süre içinde geri alabilirsin.`
            : ''
        }
        confirmLabel="İşlemi sil"
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
