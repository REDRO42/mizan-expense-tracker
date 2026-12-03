import clsx from 'clsx';

const variants = {
  neutral: 'border-white/10 bg-white/[0.04] text-muted',
  accent: 'border-accent/20 bg-accent/10 text-accent',
  cyan: 'border-accent2/20 bg-accent2/10 text-accent2',
  violet: 'border-violet/20 bg-violet/10 text-violet',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  danger: 'border-expense/25 bg-expense/10 text-expense',
  outline: 'border-white/15 bg-transparent text-muted',
};

export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className,
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.1em]',
        variants[variant],
        className
      )}
    >
      {dot && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
