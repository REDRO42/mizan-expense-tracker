import clsx from 'clsx';
import { Check } from 'lucide-react';
import CategoryIcon from '../ui/CategoryIcon';

export default function CategoryPicker({
  categories,
  value,
  onChange,
  error,
  errorId = 'transaction-category-error',
}) {
  return (
    <div>
      <div
        role="group"
        aria-label="Kategori"
        aria-describedby={error ? errorId : undefined}
        className="grid grid-cols-3 gap-2 sm:grid-cols-4"
      >
        {categories.map((category) => {
          const selected = value === category.id;

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(category.id)}
              className={clsx(
                'relative flex min-h-[66px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2 transition-colors',
                selected
                  ? 'border-accent/40 bg-accent/10 text-ink'
                  : 'border-white/[0.07] bg-white/[0.02] text-muted hover:border-white/15 hover:bg-white/[0.04] hover:text-ink'
              )}
            >
              <CategoryIcon
                icon={category.icon}
                color={category.color}
                size="sm"
                className="h-8 w-8 rounded-lg"
              />
              <span className="w-full truncate text-center text-[10.5px] font-medium leading-tight">
                {category.name}
              </span>
              {selected && (
                <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[#04120D]">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-[11px] text-expense">
          {error}
        </p>
      )}
    </div>
  );
}
