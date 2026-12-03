import { useEffect } from 'react';
import clsx from 'clsx';
import { Save, ShieldCheck, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { formatCurrency, getInitials } from '../../lib/format';
import { profileFormSchema } from '../../lib/validation';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Card } from '../ui/Card';

const CURRENCIES = [
  { value: 'TRY', label: 'Türk Lirası', shortLabel: 'TRY', symbol: '₺' },
  { value: 'USD', label: 'Amerikan Doları', shortLabel: 'USD', symbol: '$' },
  { value: 'EUR', label: 'Euro', shortLabel: 'EUR', symbol: '€' },
];

const FIELD_MESSAGES = {
  displayName: 'Görünen ad girin',
  currency: 'Bir para birimi seçin',
};

export default function ProfileCard({ settings, onSave }) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      displayName: settings.displayName,
      currency: settings.currency,
    },
  });

  useEffect(() => {
    reset({
      displayName: settings.displayName,
      currency: settings.currency,
    });
  }, [settings.displayName, settings.currency, reset]);

  const displayName = watch('displayName') ?? '';
  const currency = watch('currency') ?? 'TRY';
  const activeCurrency =
    CURRENCIES.find((item) => item.value === currency) ?? CURRENCIES[0];

  const submitForm = handleSubmit((values) => {
    const result = profileFormSchema.safeParse(values);

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);

        if (FIELD_MESSAGES[field]) {
          setError(field, { type: 'zod', message: FIELD_MESSAGES[field] });
        }
      }
      return;
    }

    onSave(result.data);
  });

  return (
    <Card className="relative overflow-hidden p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-accent/[0.08] blur-[60px]"
      />

      <div className="relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-gradient text-base font-bold text-[#04120D]">
              {getInitials(displayName)}
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-ink">
                Profil
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-faint">
                <UserRound size={12} />
                Yerel hesap · Giriş gerekmez
              </p>
            </div>
          </div>
          <Badge variant="accent" dot>
            Düzenlenebilir
          </Badge>
        </div>

        <form noValidate onSubmit={submitForm} className="mt-6">
          <input type="hidden" {...register('currency')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-display-name"
                className="eyebrow block text-[10px]"
              >
                Görünen ad
              </label>
              <input
                {...register('displayName')}
                id="settings-display-name"
                type="text"
                maxLength={40}
                autoComplete="name"
                aria-invalid={Boolean(errors.displayName)}
                aria-describedby={
                  errors.displayName ? 'settings-display-name-error' : undefined
                }
                className={clsx(
                  'mt-2 h-11 w-full rounded-xl border bg-white/[0.03] px-3 text-sm text-ink placeholder:text-faint/60 transition-colors focus:outline-none focus:ring-2',
                  errors.displayName
                    ? 'border-expense/50 focus:border-expense/60 focus:ring-expense/15'
                    : 'border-white/10 hover:border-white/15 focus:border-accent/40 focus:ring-accent/15'
                )}
              />
              {errors.displayName ? (
                <p
                  id="settings-display-name-error"
                  role="alert"
                  className="mt-1.5 text-[11px] text-expense"
                >
                  {errors.displayName.message}
                </p>
              ) : (
                <p className="mt-1.5 text-[10px] text-faint">
                  Karşılama metninde ve profil menüsünde görünür.
                </p>
              )}
            </div>

            <div>
              <span className="eyebrow block text-[10px]">Para birimi</span>
              <div
                role="group"
                aria-label="Para birimi"
                className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
              >
                {CURRENCIES.map((item) => {
                  const selected = currency === item.value;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setValue('currency', item.value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={clsx(
                        'flex h-9 items-center justify-center gap-1.5 rounded-[10px] border text-[11px] font-semibold transition-colors',
                        selected
                          ? 'border-accent/25 bg-accent/10 text-accent'
                          : 'border-transparent text-muted hover:bg-white/[0.04] hover:text-ink'
                      )}
                    >
                      <span className="tabular">{item.symbol}</span>
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[10px] text-faint">
                {activeCurrency.label} · yalnızca biçim değişir, kur dönüşümü
                yapılmaz.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[11px] text-faint">
              <ShieldCheck size={13} className="text-accent" />
              Örnek tutar:{' '}
              <span className="tabular font-semibold text-ink">
                {formatCurrency(124950, { currency })}
              </span>
            </p>
            <Button type="submit" size="md">
              <Save size={14} />
              Değişiklikleri kaydet
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
