import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Sil',
  cancelLabel = 'Vazgeç',
  onConfirm,
  icon: Icon = AlertTriangle,
}) {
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
              <Icon size={19} />
            </span>

            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-muted">
                {description}
              </Dialog.Description>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="secondary" autoFocus>
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button variant="danger" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
