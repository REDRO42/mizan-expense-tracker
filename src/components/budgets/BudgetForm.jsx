import { useEffect } from 'react';
import clsx from 'clsx';
import { Lightbulb } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  formatAmountInput,
  formatCurrency,
  getCurrencySymbol,
  parseAmountToMinor,
} from '../../lib/format';
import { budgetFormSchema } from '../../lib/validation';
import Button from '../ui/Button';
import CategoryIcon from '../ui/CategoryIcon';
import CategoryPicker from '../transactions/CategoryPicker';

const FIELD_MESSAGES = {
  categoryId: 'Kategori seçin',
  limit: 'Geçerli bir limit girin',
};

export default function BudgetForm({
  budget = null,
  category = null,
  categories = [],
  currency = 'TRY',
  monthLabel,
  getSuggestion,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(budget);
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
      categoryId: budget?.categoryId ?? '',
      limit: budget ? formatAmountInput(budget.limit) : '',
    },
  });

  const categoryId = watch('categoryId');
  const activeCategory =
    category ?? categories.find((item) => item.id === categoryId) ?? null;
  const suggestion =
    categoryId && getSuggestion ? getSuggestion(categoryId) : null;

  useEffect(() => {
    register('categoryId', { required: 'Kategori seçin' });
  }, [register]);

  const limitField = register('limit', {
    required: 'Limit girin',
    validate: (value) => {
      if (!String(value ?? '').trim()) return true;

      const minor = parseAmountToMinor(value);

      if (minor === null) return 'Geçerli bir tutar girin';
      if (minor <= 0) return 'Sıfırdan büyük bir limit girin';
      if (minor > 100000000000) return 'Tutar çok büyük';
      return true;
    },
  });

  const submitForm = handleSubmit((values) => {
    const limit = parseAmountToMinor(values.limit);

    if (limit === null || limit <= 0) {
      setError('limit', {
        type: 'manual',
        message: 'Geçerli bir limit girin',
      });
      return;
    }

    const result = budgetFormSchema.safeParse({
      categoryId: values.categoryId,
      limit,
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

  const handleLimitBlur = (event) => {
    limitField.onBlur(event);

    const minor = parseAmountToMinor(event.target.value);

    if (minor !== null && minor > 0) {
      setValue('limit', formatAmountInput(minor), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const applySuggestion = () => {
    if (suggestion === null) return;

    setValue('limit', formatAmountInput(suggestion), {
      shouldDirty: true,
      shouldValidate: true,
    });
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
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="eyebrow block text-[10px]">Kategori</span>
            {!isEditing && (
              <span className="text-[10px] text-faint">
                {categories.length} uygun kategori
              </span>
            )}
          </div>

          {isEditing ? (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <CategoryIcon
                icon={category?.icon}
                color={category?.color}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-ink">
                  {category?.name ?? 'Kategorisiz'}
                </p>
                <p className="mt-0.5 text-[10px] text-faint">
                  Kategori değiştirilemez
                </p>
              </div>
            </div>
          ) : (
            <CategoryPicker
              categories={categories}
              value={categoryId}
              onChange={(nextCategoryId) => {
                setValue('categoryId', nextCategoryId, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                clearErrors('categoryId');
              }}
              error={errors.categoryId?.message}
              errorId="budget-category-error"
            />
          )}
        </div>

        <div className="mt-5">
          <label htmlFor="budget-limit" className="eyebrow block text-[10px]">
            Aylık limit
          </label>
          <div className="relative mt-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-faint"
            >
              {getCurrencySymbol(currency)}
            </span>
            <input
              {...limitField}
              id="budget-limit"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              placeholder="0,00"
              onBlur={handleLimitBlur}
              aria-invalid={Boolean(errors.limit)}
              aria-describedby={errors.limit ? 'budget-limit-error' : undefined}
              className={clsx(
                'tabular h-14 w-full rounded-2xl border bg-white/[0.03] pl-11 pr-4 text-2xl font-bold tracking-[-0.02em] text-ink transition-colors placeholder:text-faint/50 focus:outline-none focus:ring-2',
                errors.limit
                  ? 'border-expense/50 focus:border-expense/60 focus:ring-expense/15'
                  : 'border-white/10 hover:border-white/15 focus:border-accent/40 focus:ring-accent/15'
              )}
            />
          </div>
          {errors.limit && (
            <p
              id="budget-limit-error"
              role="alert"
              className="mt-1.5 text-[11px] text-expense"
            >
              {errors.limit.message}
            </p>
          )}

          {isEditing && budget && (
            <p className="mt-2 text-[10px] text-faint">
              {monthLabel} harcaması:{' '}
              <span className="tabular font-medium text-muted">
                {formatCurrency(budget.spent, { currency })}
              </span>
            </p>
          )}
        </div>

        {activeCategory && (
          <div className="mt-4 rounded-xl border border-violet/15 bg-violet/[0.045] p-3">
            <div className="flex items-start gap-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-violet/20 bg-violet/10 text-violet">
                <Lightbulb size={13} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-violet">
                  Akıllı öneri
                </p>

                {suggestion !== null ? (
                  <>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      Son 3 ay ortalaması{' '}
                      <span className="tabular font-semibold text-ink">
                        {formatCurrency(suggestion, { currency })}
                      </span>
                      . Dilersen bu tutarı limit olarak kullan.
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="mt-2"
                      onClick={applySuggestion}
                    >
                      Öneriyi kullan
                    </Button>
                  </>
                ) : (
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Son 3 ayda bu kategoride harcama yok; öneri için yeterli
                    veri bulunmuyor.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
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
            {isEditing ? 'Değişiklikleri kaydet' : 'Bütçe ekle'}
          </Button>
        </div>
      </div>
    </form>
  );
}
