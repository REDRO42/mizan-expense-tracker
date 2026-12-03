import clsx from 'clsx';

export function Card({ as: Component = 'div', className, interactive = false, ...props }) {
  return (
    <Component
      className={clsx(
        'glass rounded-card',
        interactive && 'glass-hover',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return (
    <div
      className={clsx(
        'flex items-start justify-between gap-4 px-5 py-4 sm:px-6',
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({ as: Component = 'h2', className, ...props }) {
  return (
    <Component
      className={clsx('text-sm font-semibold tracking-tight text-ink', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return (
    <p
      className={clsx('mt-0.5 text-[11px] leading-relaxed text-faint', className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }) {
  return <div className={clsx('px-5 pb-5 sm:px-6 sm:pb-6', className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      className={clsx(
        'flex items-center gap-3 border-t border-white/[0.06] px-5 py-3.5 sm:px-6',
        className
      )}
      {...props}
    />
  );
}
