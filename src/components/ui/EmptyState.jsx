import clsx from 'clsx';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center gap-3 px-6 py-14 text-center',
        className
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-faint">
        <Icon size={20} />
      </span>

      <div className="max-w-sm">
        <p className="text-sm font-medium text-ink">{title}</p>
        {description && (
          <p className="mt-1 text-[11px] leading-relaxed text-faint">
            {description}
          </p>
        )}
      </div>

      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
