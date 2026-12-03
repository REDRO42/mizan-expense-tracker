import { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import clsx from 'clsx';
import { Check, Pencil, Plus, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  CATEGORY_ICON_LABELS,
  CATEGORY_ICONS,
  getCategoryIcon,
} from '../../lib/icons';
import { categoryFormSchema } from '../../lib/validation';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import CategoryIcon from '../ui/CategoryIcon';

const COLOR_PALETTE = [
  '#34D399',
  '#22D3EE',
  '#60A5FA',
  '#818CF8',
  '#A78BFA',
  '#C084FC',
  '#F472B6',
  '#FB7185',
  '#FBBF24',
  '#F59E0B',
  '#94A3B8',
  '#F4F6FB',
];

const FIELD_MESSAGES = {
  name: 'Kategori adı girin',
  icon: 'Bir ikon seçin',
  color: 'Geçerli bir renk seçin',
  type: 'Kategori türü seçin',
};

function getDefaultValues(category, defaultType) {
  return {
    name: category?.name ?? '',
    icon: category?.icon ?? 'Shapes',
    color: category?.color ?? '#34D399',
    type: category?.type ?? defaultType ?? 'expense',
  };
}

export default function CategoryDialog({
  open,
  onOpenChange,
  category = null,
  categories = [],
  defaultType = 'expense',
  onSubmit,
}) {
  const isEditing = Boolean(category);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: getDefaultValues(category, defaultType),
  });

  useEffect(() => {
    if (!open) return;

    reset(getDefaultValues(category, defaultType));
  }, [open, category, defaultType, reset]);

  const name = watch('name') ?? '';
  const icon = watch('icon') ?? 'Shapes';
  const color = watch('color') ?? '#34D399';
  const type = watch('type') ?? 'expense';

  const submitForm = handleSubmit((values) => {
    const result = categoryFormSchema.safeParse(values);

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);

        if (FIELD_MESSAGES[field]) {
          setError(field, { type: 'zod', message: FIELD_MESSAGES[field] });
        }
      }
      return;
    }

    const normalizedName = result.data.name.toLocaleLowerCase('tr-TR');
    const duplicate = categories.some(
      (item) =>
        item.id !== category?.id &&
        item.type === result.data.type &&
        item.name.toLocaleLowerCase('tr-TR') === normalizedName
    );

    if (duplicate) {
      setError('name', {
        type: 'manual',
        message: 'Bu türde aynı ada sahip bir kategori zaten var',
      });
      return;
    }

    onSubmit(result.data);
  });

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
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
                  {isEditing ? 'Kategoriyi düzenle' : 'Yeni kategori'}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[11px] leading-relaxed text-faint">
                  {isEditing
                    ? 'Adı, ikonu veya rengi güncelle. Geçmiş işlemler korunur.'
                    : 'İşlem formunda görünecek yeni bir gelir veya gider kategorisi oluştur.'}
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label="Kategori formunu kapat"
                className="shrink-0"
              >
                <X size={16} />
              </Button>
            </Dialog.Close>
          </div>

          <form
            noValidate
            onSubmit={submitForm}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                submitForm();
              }
            }}
            className="px-5 pt-5 sm:px-6"
          >
            <input type="hidden" {...register('type')} />
            {!isEditing && (
              <div>
                <span className="eyebrow block text-[10px]">Kategori türü</span>
                <div
                  role="group"
                  aria-label="Kategori türü"
                  className="mt-2 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
                >
                  {[
                    { value: 'expense', label: 'Gider' },
                    { value: 'income', label: 'Gelir' },
                  ].map((option) => {
                    const selected = type === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setValue('type', option.value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                        className={clsx(
                          'flex h-9 items-center justify-center rounded-[10px] border text-xs font-semibold transition-colors',
                          selected
                            ? option.value === 'income'
                              ? 'border-income/25 bg-income/10 text-income'
                              : 'border-expense/25 bg-expense/10 text-expense'
                            : 'border-transparent text-muted hover:bg-white/[0.04] hover:text-ink'
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isEditing && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
                <span className="text-[11px] text-muted">
                  {type === 'income' ? 'Gelir kategorisi' : 'Gider kategorisi'}
                </span>
                <Badge variant="outline">Tür değiştirilemez</Badge>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
              <CategoryIcon icon={icon} color={color} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {name.trim() || 'Kategori adı'}
                </p>
                <p className="mt-0.5 text-[10px] text-faint">
                  {type === 'income' ? 'Gelir' : 'Gider'} · önizleme
                </p>
              </div>
              {category?.isSystem && (
                <Badge variant="neutral" className="ml-auto shrink-0">
                  Varsayılan
                </Badge>
              )}
            </div>

            <div className="mt-5">
              <label
                htmlFor="category-name"
                className="eyebrow block text-[10px]"
              >
                Kategori adı
              </label>
              <input
                {...register('name')}
                id="category-name"
                type="text"
                maxLength={32}
                autoComplete="off"
                autoFocus
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'category-name-error' : undefined}
                className={clsx(
                  'mt-2 h-11 w-full rounded-xl border bg-white/[0.03] px-3 text-sm text-ink placeholder:text-faint/60 transition-colors focus:outline-none focus:ring-2',
                  errors.name
                    ? 'border-expense/50 focus:border-expense/60 focus:ring-expense/15'
                    : 'border-white/10 hover:border-white/15 focus:border-accent/40 focus:ring-accent/15'
                )}
              />
              {errors.name && (
                <p
                  id="category-name-error"
                  role="alert"
                  className="mt-1.5 text-[11px] text-expense"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow block text-[10px]">İkon</span>
                <span className="text-[10px] text-faint">
                  {CATEGORY_ICON_LABELS[icon] ?? 'Şekiller'}
                </span>
              </div>
              <div
                role="group"
                aria-label="Kategori ikonu"
                className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-8"
              >
                {Object.keys(CATEGORY_ICONS).map((iconName) => {
                  const Icon = getCategoryIcon(iconName);
                  const selected = icon === iconName;

                  return (
                    <button
                      key={iconName}
                      type="button"
                      aria-label={`İkon: ${CATEGORY_ICON_LABELS[iconName] ?? iconName}`}
                      aria-pressed={selected}
                      onClick={() =>
                        setValue('icon', iconName, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={clsx(
                        'relative grid h-10 place-items-center rounded-xl border transition-colors',
                        selected
                          ? 'border-accent/40 bg-accent/10 text-accent'
                          : 'border-white/[0.07] bg-white/[0.02] text-muted hover:border-white/15 hover:bg-white/[0.05] hover:text-ink'
                      )}
                    >
                      <Icon size={16} />
                      {selected && (
                        <Check
                          size={9}
                          strokeWidth={3}
                          className="absolute right-1 top-1"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <span className="eyebrow block text-[10px]">Renk</span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {COLOR_PALETTE.map((swatch) => {
                  const selected =
                    color.toLocaleUpperCase('tr-TR') ===
                    swatch.toLocaleUpperCase('tr-TR');

                  return (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Renk: ${swatch}`}
                      aria-pressed={selected}
                      onClick={() =>
                        setValue('color', swatch, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={clsx(
                        'grid h-7 w-7 place-items-center rounded-full border-2 transition-transform hover:scale-110',
                        selected ? 'border-white/80' : 'border-transparent'
                      )}
                      style={{ backgroundColor: swatch }}
                    >
                      {selected && (
                        <Check
                          size={12}
                          strokeWidth={3}
                          className="text-[#04120D]"
                        />
                      )}
                    </button>
                  );
                })}

                <label className="ml-1 flex h-7 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 text-[10px] font-medium text-muted transition-colors hover:border-white/20 hover:text-ink">
                  <input
                    type="color"
                    value={color}
                    aria-label="Özel renk seç"
                    onChange={(event) =>
                      setValue('color', event.target.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  Özel
                </label>
              </div>
              {errors.color && (
                <p role="alert" className="mt-1.5 text-[11px] text-expense">
                  {errors.color.message}
                </p>
              )}
            </div>

            <div className="sticky bottom-0 z-10 mt-6 flex items-center gap-3 border-t border-white/[0.06] bg-elevated/95 py-4 backdrop-blur-xl">
              <p className="hidden text-[10px] text-faint sm:block">
                Ctrl + Enter ile kaydet
              </p>
              <div className="ml-auto flex items-center gap-2">
                <Dialog.Close asChild>
                  <Button variant="secondary" type="button">
                    Vazgeç
                  </Button>
                </Dialog.Close>
                <Button type="submit">
                  {isEditing ? 'Değişiklikleri kaydet' : 'Kategori ekle'}
                </Button>
              </div>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
