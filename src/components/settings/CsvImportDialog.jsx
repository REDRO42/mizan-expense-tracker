import { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import clsx from 'clsx';
import {
  AlertTriangle,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import {
  buildCsvImportPreview,
  CSV_IMPORT_FIELDS,
  detectCsvMapping,
  getMissingCsvMappings,
} from '../../lib/csvImport';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

const STATUS_META = {
  valid: { label: 'Hazır', variant: 'accent' },
  warning: { label: 'Uyarı', variant: 'warning' },
  error: { label: 'Hata', variant: 'danger' },
};

const selectClass =
  'mt-1.5 h-9 w-full rounded-lg border border-white/10 bg-white/[0.03] px-2 text-[11px] text-ink outline-none transition-colors hover:border-white/15 focus:border-accent/40 focus:ring-2 focus:ring-accent/15';

export default function CsvImportDialog({
  open,
  onOpenChange,
  fileName,
  parsedData,
  categories,
  currency = 'TRY',
  onConfirm,
}) {
  const fields = useMemo(() => parsedData?.fields ?? [], [parsedData]);
  const records = useMemo(() => parsedData?.records ?? [], [parsedData]);
  const [mapping, setMapping] = useState(() => detectCsvMapping(fields));

  useEffect(() => {
    if (!open) return;
    setMapping(detectCsvMapping(fields));
  }, [open, fileName, fields]);

  const preview = useMemo(
    () =>
      buildCsvImportPreview({
        records,
        mapping,
        categories,
      }),
    [records, mapping, categories]
  );

  const missing = getMissingCsvMappings(mapping);
  const hasFields = fields.length > 0;
  const firstProblemRows = preview.rows
    .filter((row) => row.errors.length > 0 || row.warnings.length > 0)
    .slice(0, 5);

  const handleConfirm = () => {
    const transactions = preview.rows
      .filter((row) => row.transaction)
      .map((row) => row.transaction);

    onConfirm(transactions, preview.summary);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-dialog-overlay fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px]" />

        <Dialog.Content className="animate-dialog-content fixed left-1/2 top-1/2 z-[71] max-h-[92vh] w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border border-white/10 bg-elevated/95 shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-violet/20 bg-violet/10 text-violet">
                <FileSpreadsheet size={18} />
              </span>
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold tracking-tight text-ink">
                  CSV içe aktar
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 break-all text-[11px] leading-relaxed text-faint">
                  {fileName ?? 'Seçilen dosya'} · sütunları eşle ve satırları
                  önizle.
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label="CSV penceresini kapat"
                className="shrink-0"
              >
                <X size={16} />
              </Button>
            </Dialog.Close>
          </div>

          {!hasFields ? (
            <div className="px-5 py-8 text-center sm:px-6">
              <AlertTriangle
                size={24}
                className="mx-auto text-expense"
              />
              <p className="mt-3 text-sm font-medium text-ink">
                Başlık satırı bulunamadı
              </p>
              <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted">
                CSV dosyasının ilk satırında Tarih, Tür, Kategori ve Tutar
                sütunları bulunmalı.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 pt-5 sm:px-6">
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-faint">
                  <Badge variant="outline">{records.length} satır</Badge>
                  <Badge variant="outline">{fields.length} sütun</Badge>
                  {parsedData?.errors?.length > 0 && (
                    <Badge variant="warning">
                      {parsedData.errors.length} ayrıştırma uyarısı
                    </Badge>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="eyebrow text-[9px]">Sütun eşlemesi</span>
                    <span className="text-[10px] text-faint">
                      Zorunlu alanlar işaretli
                    </span>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    {CSV_IMPORT_FIELDS.map((definition) => (
                      <div key={definition.key} className="min-w-0">
                        <label
                          htmlFor={`csv-map-${definition.key}`}
                          className="flex items-center gap-1 text-[10px] font-medium text-muted"
                        >
                          {definition.label}
                          {definition.required && (
                            <span className="text-expense">*</span>
                          )}
                        </label>
                        <select
                          id={`csv-map-${definition.key}`}
                          value={mapping[definition.key] ?? ''}
                          onChange={(event) =>
                            setMapping((current) => ({
                              ...current,
                              [definition.key]: event.target.value,
                            }))
                          }
                          className={selectClass}
                        >
                          <option value="">— seç —</option>
                          {fields.map((field) => (
                            <option key={field} value={field}>
                              {field}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {missing.length > 0 ? (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-warning/20 bg-warning/[0.045] p-3 text-[11px] leading-relaxed text-muted">
                    <AlertTriangle
                      size={14}
                      className="mt-0.5 shrink-0 text-warning"
                    />
                    Önizleme için {missing.map((item) => item.label).join(', ')}{' '}
                    sütununu eşle.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Badge variant="accent" dot>
                        {preview.summary.importable} aktarılabilir
                      </Badge>
                      {preview.summary.warning > 0 && (
                        <Badge variant="warning">
                          {preview.summary.warning} uyarılı
                        </Badge>
                      )}
                      {preview.summary.error > 0 && (
                        <Badge variant="danger">
                          {preview.summary.error} hatalı
                        </Badge>
                      )}
                    </div>

                    <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.07]">
                      <div className="max-h-60 overflow-auto">
                        <table className="w-full min-w-[620px] border-collapse text-left">
                          <thead className="sticky top-0 z-10 bg-elevated">
                            <tr className="border-b border-white/[0.07] text-[9px] uppercase tracking-[0.1em] text-faint">
                              <th className="px-3 py-2 font-semibold">Satır</th>
                              <th className="px-3 py-2 font-semibold">Tarih</th>
                              <th className="px-3 py-2 font-semibold">Tür</th>
                              <th className="px-3 py-2 font-semibold">
                                Kategori
                              </th>
                              <th className="px-3 py-2 text-right font-semibold">
                                Tutar
                              </th>
                              <th className="px-3 py-2 font-semibold">Durum</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.04]">
                            {preview.rows.slice(0, 8).map((row) => {
                              const meta = STATUS_META[row.status];

                              return (
                                <tr
                                  key={row.rowNumber}
                                  className="text-[10px] text-muted"
                                >
                                  <td className="px-3 py-2 tabular text-faint">
                                    {row.rowNumber}
                                  </td>
                                  <td className="px-3 py-2 tabular text-ink">
                                    {row.date || '—'}
                                  </td>
                                  <td className="px-3 py-2">
                                    {row.type === 'income'
                                      ? 'Gelir'
                                      : row.type === 'expense'
                                        ? 'Gider'
                                        : '—'}
                                  </td>
                                  <td className="max-w-[150px] truncate px-3 py-2">
                                    {row.categoryName || '—'}
                                  </td>
                                  <td className="px-3 py-2 text-right tabular text-ink">
                                    {typeof row.amount === 'number'
                                      ? formatCurrency(row.amount, { currency })
                                      : '—'}
                                  </td>
                                  <td className="px-3 py-2">
                                    <Badge variant={meta.variant}>
                                      {meta.label}
                                    </Badge>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      {preview.rows.length > 8 && (
                        <p className="border-t border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[10px] text-faint">
                          İlk 8 satır gösteriliyor; toplam {preview.rows.length}{' '}
                          satır değerlendirildi.
                        </p>
                      )}
                    </div>

                    {firstProblemRows.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {firstProblemRows.map((row) => (
                          <div
                            key={`problem-${row.rowNumber}`}
                            className={clsx(
                              'rounded-lg border px-3 py-2 text-[10px] leading-relaxed',
                              row.status === 'error'
                                ? 'border-expense/15 bg-expense/[0.045] text-muted'
                                : 'border-warning/15 bg-warning/[0.035] text-muted'
                            )}
                          >
                            <span className="font-semibold text-ink">
                              Satır {row.rowNumber}:
                            </span>{' '}
                            {[...row.errors, ...row.warnings].join(' ')}
                          </div>
                        ))}
                        {preview.rows.filter(
                          (row) => row.errors.length > 0 || row.warnings.length > 0
                        ).length > firstProblemRows.length && (
                          <p className="text-[10px] text-faint">
                            Diğer uyarılar önizlemede gösterilmiyor.
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[10px] leading-relaxed text-faint">
              {preview.summary.importable > 0
                ? `${preview.summary.importable} işlem mevcut kayıtlara eklenecek.`
                : 'İçe aktarılabilecek geçerli satır yok.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="secondary">Vazgeç</Button>
              </Dialog.Close>
              <Button
                onClick={handleConfirm}
                disabled={missing.length > 0 || preview.summary.importable === 0}
              >
                <Upload size={14} />
                {preview.summary.importable > 0
                  ? `${preview.summary.importable} işlemi içe aktar`
                  : 'İçe aktar'}
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
