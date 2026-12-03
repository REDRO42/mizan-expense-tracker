import { useEffect } from 'react';
import clsx from 'clsx';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  formatAmountInput,
  getCurrencySymbol,
  parseAmountToMinor,
} from '../../lib/format';
import { isValidDateKey, transactionFormSchema } from '../../lib/validation';
import Button from '../ui/Button';
import CategoryPicker from './CategoryPicker';

const TYPES = [
  { value: 'expense', label: 'Gider', icon: ArrowUpRight },
  { value: 'income', label: 'Gelir', icon: ArrowDownRight },
];

const FIELD_MESSAGES = {
  amount: 'Geçerli bir tutar girin',
  categoryId: 'Kategori seçin',
  date: 'Geçerli bir tarih girin',
  note: 'Not en fazla 160 karakter olabilir',
};

const inputClass =
  'h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-ink placeholder:text-faint/60 transition-colors hover:border-white/15 focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15';

export default function TransactionForm({
  transaction = null,
  categories,
  currency = 'TRY',
  defaultDate,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(transaction);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      type: transaction?.type ?? 'expense',
      amount: transaction ? formatAmountInput(transaction.amount) : '',
      categoryId: transaction?.categoryId ?? '',
      date: transaction?.date ?? defaultDate,
      note: transaction?.note ?? '',
    },
  });

  const type = watch('type');
  const categoryId = watch('categoryId');
  const note = watch('note') ?? '';
  const typeCategories = categories.filter((category) => category.type === type);

  useEffect(() => {
    register('categoryId', { required: 'Kategori seçin' });
  }, [register]);

  const amountField = register('amount', {
    required: 'Tutar girin',
    validate: (value) => {
      if (!String(value ?? '').trim()) return true;

      const minor = parseAmountToMinor(value);

      if (minor === null) return 'Geçerli bir tutar girin';
      if (minor <= 0) return 'Sıfırdan büyük bir tutar girin';
      if (minor > 100000000000) return 'Tutar çok büyük';
      return true;
    },
  });

  const submitForm = handleSubmit((values) => {
    const amount = parseAmountToMinor(values.amount);

    if (amount === null || amount <= 0) {
      setError('amount', {
        type: 'manual',
        message: 'Geçerli bir tutar girin',
      });
      return;
    }

    const result = transactionFormSchema.safeParse({
      type: values.type,
      amount,
      categoryId: values.categoryId,
      date: values.date,
      note: values.note.trim(),
    });

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);

        if (FIELD_MESSAGES[field]) {
          setError(field, { type: 'zod', message: FIELD_MESSAGES[field] });
        }
      }
      return;
    }

    onSubmit(result.data);
  });

  const changeType = (nextType) => {
    if (nextType === type) return;

    setValue('type', nextType, { shouldDirty: true });
    clearErrors('categoryId');

    if (
      categoryId &&
      !categories.some(
        (category) =>
          category.id === categoryId && category.type === nextType
      )
    ) {
      setValue('categoryId', '', { shouldDirty: true });
    }
  };

  const handleAmountBlur = (event) => {
    amountField.onBlur(event);

    const minor = parseAmountToMinor(event.target.value);

    if (minor !== null && minor > 0) {
      setValue('amount', formatAmountInput(minor), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <form
      noValidate
      onSubmit={submitForm}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          submitForm();
        }
      }}
      className="flex min-h-0 flex-col"
    >
      <div className="px-5 pt-5 sm:px-6">
        <div
          role="group"
          aria-label="İşlem türü"
          className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
        >
          {TYPES.map(({ value, label, icon: Icon }) => {
            const selected = type === value;

            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => changeType(value)}
                className={clsx(
                  'flex h-9 items-center justify-center gap-1.5 rounded-[10px] border text-xs font-semibold transition-colors',
                  selected
                    ? value === 'income'
                      ? 'border-income/25 bg-income/10 text-income'
                      : 'border-expense/25 bg-expense/10 text-expense'
                    : 'border-transparent text-muted hover:bg-white/[0.04] hover:text-ink'
                )}
              >
                <Icon size={14} strokeWidth={2.4} />
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <label
            htmlFor="transaction-amount"
            className="eyebrow block text-[10px]"
          >
            Tutar
          </label>
          <div className="relative mt-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-faint"
            >
              {getCurrencySymbol(currency)}
            </span>
            <input
              {...amountField}
              id="transaction-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              placeholder="0,00"
              onBlur={handleAmountBlur}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={
                errors.amount ? 'transaction-amount-error' : undefined
              }
              className={clsx(
                'tabular h-14 w-full rounded-2xl border bg-white/[0.03] pl-11 pr-4 text-2xl font-bold tracking-[-0.02em] text-ink transition-colors placeholder:text-faint/50 focus:outline-none focus:ring-2',
                errors.amount
                  ? 'border-expense/50 focus:border-expense/60 focus:ring-expense/15'
                  : 'border-white/10 hover:border-white/15 focus:border-accent/40 focus:ring-accent/15'
              )}
            />
          </div>
          {errors.amount && (
            <p
              id="transaction-amount-error"
              role="alert"
              className="mt-1.5 text-[11px] text-expense"
            >
              {errors.amount.message}
            </p>
          )}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="eyebrow block text-[10px]">Kategori</span>
            <span className="text-[10px] text-faint">
              {typeCategories.length} seçenek
            </span>
          </div>
          <CategoryPicker
            categories={typeCategories}
            value={categoryId}
            onChange={(nextCategoryId) =>
              setValue('categoryId', nextCategoryId, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            error={errors.categoryId?.message}
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="transaction-date"
              className="eyebrow block text-[10px]"
            >
              Tarih
            </label>
            <input
              id="transaction-date"
              type="date"
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'transaction-date-error' : undefined}
              className={clsx(
                'mt-2 [color-scheme:dark]',
                inputClass,
                errors.date && 'border-expense/50'
              )}
              {...register('date', {
                required: 'Tarih seçin',
                validate: (value) =>
                  isValidDateKey(value) || 'Geçerli bir tarih girin',
              })}
            />
            {errors.date && (
              <p
                id="transaction-date-error"
                role="alert"
                className="mt-1.5 text-[11px] text-expense"
              >
                {errors.date.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="transaction-note"
                className="eyebrow block text-[10px]"
              >
                Not
              </label>
              <span className="tabular text-[10px] text-faint">
                {note.length}/160
              </span>
            </div>
            <input
              id="transaction-note"
              type="text"
              autoComplete="off"
              maxLength={160}
              placeholder="Örn. Haftalık market"
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? 'transaction-note-error' : undefined}
              className={clsx(
                'mt-2',
                inputClass,
                errors.note && 'border-expense/50'
              )}
              {...register('note', {
                maxLength: {
                  value: 160,
                  message: 'Not en fazla 160 karakter olabilir',
                },
              })}
            />
            {errors.note && (
              <p
                id="transaction-note-error"
                role="alert"
                className="mt-1.5 text-[11px] text-expense"
              >
                {errors.note.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 mt-6 flex items-center gap-3 border-t border-white/[0.06] bg-elevated/95 px-5 py-4 backdrop-blur-xl sm:px-6">
        <p className="hidden text-[10px] text-faint sm:block">
          Ctrl + Enter ile kaydet
        </p>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" type="button" onClick={onCancel}>
            Vazgeç
          </Button>
          <Button type="submit">
            {isEditing ? 'Değişiklikleri kaydet' : 'İşlem ekle'}
          </Button>
        </div>
      </div>
    </form>
  );
}
