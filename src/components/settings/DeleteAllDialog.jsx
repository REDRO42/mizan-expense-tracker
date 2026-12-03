import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, Trash2 } from 'lucide-react';
import Button from '../ui/Button';

export default function DeleteAllDialog({
  open,
  onOpenChange,
  onConfirm,
  transactionCount = 0,
  budgetCount = 0,
}) {
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    if (!open) setConfirmation('');
  }, [open]);

  const normalized = confirmation
    .trim()
    .toLocaleUpperCase('tr-TR')
    .replace(/I/g, 'İ');
  const confirmed = normalized === 'SİL';

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-dialog-overlay fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px]" />

        <Dialog.Content
          role="alertdialog"
          className="animate-dialog-content fixed left-1/2 top-1/2 z-[71] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[22px] border border-white/10 bg-elevated/95 p-5 shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-expense/25 bg-expense/10 text-expense">
              <AlertTriangle size={19} />
            </span>

            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                Tüm verileri sil
              </Dialog.Title>
              <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-muted">
                {transactionCount} işlem ve {budgetCount} bütçe silinecek.
                Kategoriler varsayılan listeye dönecek; profil ve para birimi
                sıfırlanacak.
              </Dialog.Description>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-expense/20 bg-expense/[0.045] p-3">
            <label
              htmlFor="delete-all-confirmation"
              className="block text-[11px] leading-relaxed text-muted"
            >
              Onaylamak için aşağıya <strong className="text-ink">SİL</strong>{' '}
              yaz.
            </label>
            <input
              id="delete-all-confirmation"
              type="text"
              value={confirmation}
              autoComplete="off"
              onChange={(event) => setConfirmation(event.target.value)}
              className="mt-2 h-10 w-full rounded-lg border border-expense/25 bg-black/20 px-3 text-sm font-semibold tracking-[0.18em] text-expense placeholder:text-faint/40 focus:border-expense/50 focus:outline-none focus:ring-2 focus:ring-expense/15"
              placeholder="SİL"
            />
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="secondary">Vazgeç</Button>
            </Dialog.Close>
            <Button variant="danger" onClick={onConfirm} disabled={!confirmed}>
              <Trash2 size={14} />
              Tüm verileri sil
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
