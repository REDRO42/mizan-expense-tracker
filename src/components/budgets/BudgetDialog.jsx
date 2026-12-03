import * as Dialog from '@radix-ui/react-dialog';
import { Pencil, PiggyBank, X } from 'lucide-react';
import Button from '../ui/Button';
import BudgetForm from './BudgetForm';

export default function BudgetDialog({
  open,
  onOpenChange,
  budget = null,
  category = null,
  categories = [],
  currency = 'TRY',
  monthLabel,
  getSuggestion,
  onSubmit,
}) {
  const isEditing = Boolean(budget);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-dialog-overlay fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px]" />

        <Dialog.Content className="animate-dialog-content fixed left-1/2 top-1/2 z-[71] max-h-[90vh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border border-white/10 bg-elevated/95 shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                {isEditing ? <Pencil size={17} /> : <PiggyBank size={18} />}
              </span>

              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                  {isEditing ? 'Bütçeyi düzenle' : 'Yeni bütçe'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[11px] leading-relaxed text-faint">
                  {isEditing
                    ? 'Limit güncelle; ilerleme anında yeniden hesaplanır.'
                    : 'Kategoriye aylık harcama limiti belirle. İlerleme seçili aya göre hesaplanır.'}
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

          <BudgetForm
            key={budget?.categoryId ?? 'new'}
            budget={budget}
            category={category}
            categories={categories}
            currency={currency}
            monthLabel={monthLabel}
            getSuggestion={getSuggestion}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
