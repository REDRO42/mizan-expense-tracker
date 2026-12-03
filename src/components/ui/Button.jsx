import { forwardRef } from 'react';
import clsx from 'clsx';

const base =
  'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition-[background-color,border-color,color,box-shadow,transform,filter] duration-200 ease-smooth focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50';

const variants = {
  primary:
    'bg-accent-gradient text-[#04120D] shadow-[0_10px_30px_rgba(52,211,153,0.22)] hover:brightness-105 active:scale-[0.98]',
  secondary:
    'border border-white/10 bg-white/[0.04] text-ink hover:border-white/20 hover:bg-white/[0.07] active:scale-[0.98]',
  ghost: 'text-muted hover:bg-white/[0.05] hover:text-ink',
  danger:
    'border border-expense/30 bg-expense/10 text-expense hover:bg-expense/20 active:scale-[0.98]',
  subtle:
    'bg-white/[0.06] text-ink hover:bg-white/[0.1] active:scale-[0.98]',
};

const sizes = {
  sm: 'h-8 gap-1.5 rounded-[10px] px-3 text-[11px]',
  md: 'h-10 gap-2 rounded-xl px-4 text-xs',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
  icon: 'h-10 w-10 rounded-xl',
  iconSm: 'h-8 w-8 rounded-lg',
};

export function buttonStyles({ variant = 'primary', size = 'md', className } = {}) {
  return clsx(base, variants[variant], sizes[size], className);
}

const Button = forwardRef(function Button(
  {
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    className,
    type,
    ...props
  },
  ref
) {
  const isNativeButton = Component === 'button';

  return (
    <Component
      ref={ref}
      {...(isNativeButton ? { type: type ?? 'button' } : {})}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
});

export default Button;
