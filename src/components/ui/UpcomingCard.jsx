import clsx from 'clsx';
import { Check, Sparkles } from 'lucide-react';
import Badge from './Badge';
import { Card } from './Card';

export default function UpcomingCard({
  phase,
  title,
  description,
  items = [],
  icon: Icon = Sparkles,
  className,
}) {
  return (
    <Card className={clsx('relative overflow-hidden p-5 sm:p-6', className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet/10 blur-[50px]"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-violet/20 bg-violet/10 text-violet">
            <Icon size={18} />
          </span>
          <Badge variant="violet">{phase}</Badge>
        </div>

        <h2 className="mt-4 text-sm font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>

        {items.length > 0 && (
          <ul className="mt-4 space-y-2">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[11px] leading-relaxed text-muted"
              >
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-accent/20 bg-accent/[0.08]">
                  <Check size={9} strokeWidth={3} className="text-accent" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
