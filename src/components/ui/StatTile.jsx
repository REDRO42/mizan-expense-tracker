import clsx from 'clsx';
import { Card } from './Card';

const tones = {
  neutral: 'text-ink',
  income: 'text-income',
  expense: 'text-expense',
  accent: 'text-accent',
  violet: 'text-violet',
  warning: 'text-warning',
};

export default function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  className,
}) {
  return (
    <Card className={clsx('p-5', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-muted">{label}</p>
        {Icon && <Icon size={15} className={clsx('shrink-0', tones[tone])} />}
      </div>
      <p
        className={clsx(
          'tabular mt-2 truncate text-xl font-bold tracking-[-0.02em]',
          tones[tone]
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-[10px] leading-relaxed text-faint">{hint}</p>}
    </Card>
  );
}
