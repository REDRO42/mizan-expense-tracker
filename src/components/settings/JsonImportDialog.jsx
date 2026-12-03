import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  CheckCircle2,
  FileJson,
  ShieldAlert,
  X,
} from 'lucide-react';
import { getBackupSummary } from '../../lib/backup';
import { formatDateLabel } from '../../lib/dates';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

function formatIssuePath(path) {
  return Array.isArray(path) && path.length > 0 ? path.join('.') : 'kök';
}

export default function JsonImportDialog({
  open,
  onOpenChange,
  fileName,
  result,
  onConfirm,
}) {
  const isValid = Boolean(result?.ok);
  const summary = isValid ? getBackupSummary(result.state) : null;
  const issues = !isValid ? result?.issues ?? [] : [];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-dialog-overlay fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px]" />

        <Dialog.Content className="animate-dialog-content fixed left-1/2 top-1/2 z-[71] max-h-[90vh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border border-white/10 bg-elevated/95 shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={
                  isValid
                    ? 'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent'
                    : 'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-expense/25 bg-expense/10 text-expense'
                }
              >
                {isValid ? <FileJson size={18} /> : <AlertTriangle size={18} />}
              </span>
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                  {isValid ? 'JSON yedeğini geri yükle' : 'Yedek okunamadı'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 break-all text-[11px] leading-relaxed text-faint">
                  {fileName ?? 'Seçilen dosya'}
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label="Yedek penceresini kapat"
                className="shrink-0"
              >
                <X size={16} />
              </Button>
            </Dialog.Close>
          </div>

          <div className="px-5 py-5 sm:px-6">
            {isValid ? (
              <>
                <div className="flex items-center gap-2 rounded-xl border border-accent/15 bg-accent/[0.05] px-3 py-2.5 text-[11px] text-muted">
                  <CheckCircle2 size={14} className="shrink-0 text-accent" />
                  Dosya şema doğrulamasından geçti.
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-faint">
                      Profil
                    </dt>
                    <dd className="mt-1 truncate text-xs font-semibold text-ink">
                      {summary.displayName}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-faint">
                      Para birimi
                    </dt>
                    <dd className="mt-1 text-xs font-semibold text-ink">
                      {summary.currency}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-faint">
                      İşlem / kategori
                    </dt>
                    <dd className="tabular mt-1 text-xs font-semibold text-ink">
                      {summary.transactionCount} / {summary.categoryCount}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-faint">
                      Bütçe
                    </dt>
                    <dd className="tabular mt-1 text-xs font-semibold text-ink">
                      {summary.budgetCount}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[11px] text-muted">
                  <span>Tarih aralığı:</span>
                  <Badge variant="outline">
                    {summary.firstDate
                      ? `${formatDateLabel(summary.firstDate)} – ${formatDateLabel(summary.lastDate)}`
                      : 'işlem yok'}
                  </Badge>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-warning/20 bg-warning/[0.045] p-3 text-[11px] leading-relaxed text-muted">
                  <ShieldAlert
                    size={15}
                    className="mt-0.5 shrink-0 text-warning"
                  />
                  Bu işlem mevcut işlem, kategori, bütçe ve profil verilerinin
                  tamamını yedekteki haliyle değiştirir. Önce mevcut verinin
                  yedeğini alman önerilir.
                </div>
              </>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-muted">
                  {result?.message ?? 'Dosya okunamadı.'}
                </p>

                {issues.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {issues.slice(0, 6).map((issue, index) => (
                      <li
                        key={`${formatIssuePath(issue.path)}-${index}`}
                        className="rounded-lg border border-expense/15 bg-expense/[0.045] px-3 py-2 text-[10px] leading-relaxed text-muted"
                      >
                        <span className="font-semibold text-expense">
                          {formatIssuePath(issue.path)}
                        </span>{' '}
                        {issue.message}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-white/[0.06] px-5 py-4 sm:px-6">
            <Dialog.Close asChild>
              <Button variant="secondary">Vazgeç</Button>
            </Dialog.Close>
            {isValid && (
              <Button variant="danger" onClick={onConfirm}>
                <FileJson size={14} />
                Yedeği geri yükle
              </Button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
