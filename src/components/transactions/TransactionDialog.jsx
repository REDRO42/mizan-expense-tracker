import * as Dialog from '@radix-ui/react-dialog';
import { Pencil, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useExpenses } from '../../hooks/useExpenses';
import { monthKeyFromDateKey } from '../../lib/dates';
import { formatSignedCurrency } from '../../lib/format';
import { getDefaultTransactionDate } from '../../lib/transactions';
import Button from '../ui/Button';
import TransactionForm from './TransactionForm';

export default function TransactionDialog() {
  const {
    transactionDialog,
    closeTransactionForm,
    categories,
    settings,
    selectedMonth,
    setSelectedMonth,
    addTransaction,
    updateTransaction,
  } = useExpenses();

  const transaction = transactionDialog.transaction;
  const isEditing = Boolean(transaction);
  const defaultDate = getDefaultTransactionDate(selectedMonth);

  const handleSubmit = (values) => {
    const category = categories.find((item) => item.id === values.categoryId);

    if (isEditing) {
      updateTransaction(transaction.id, values);
    } else {
      addTransaction(values);
    }

    setSelectedMonth(monthKeyFromDateKey(values.date));

    toast.success(isEditing ? 'İşlem güncellendi' : 'İşlem eklendi', {
      description: `${category?.name ?? 'Kategori'} · ${formatSignedCurrency(
        values.amount,
        values.type,
        { currency: settings.currency }
      )}`,
    });

    closeTransactionForm();
  };

  return (
    <Dialog.Root
      open={transactionDialog.open}
      onOpenChange={(open) => {
        if (!open) closeTransactionForm();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="animate-dialog-overlay fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px]" />

        <Dialog.Content className="animate-dialog-content fixed left-1/2 top-1/2 z-[71] max-h-[90vh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border border-white/10 bg-elevated/95 shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                {isEditing ? <Pencil size={17} /> : <Plus size={18} />}
              </span>

              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                  {isEditing ? 'İşlemi düzenle' : 'Yeni işlem'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[11px] leading-relaxed text-faint">
                  {isEditing
                    ? 'Kaydı güncelle; değişiklikler tüm ekranlara anında yansır.'
                    : 'Gelir veya gider ekle. Veriler yalnızca bu cihazda saklanır.'}
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label="Formu kapat"
                className="shrink-0"
              >
                <X size={16} />
              </Button>
            </Dialog.Close>
          </div>

          <TransactionForm
            key={transaction?.id ?? 'new'}
            transaction={transaction}
            categories={categories}
            currency={settings.currency}
            defaultDate={defaultDate}
            onSubmit={handleSubmit}
            onCancel={closeTransactionForm}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
