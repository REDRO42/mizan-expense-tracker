import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSelectedMonth } from '../../hooks/useSelectedMonth';
import { formatMonthLabel, getCurrentMonthKey, shiftMonth } from '../../lib/dates';

function ArrowButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/[0.06] hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
    >
      {children}
    </button>
  );
}

export default function MonthSelector({ className }) {
  const { selectedMonth, setSelectedMonth } = useSelectedMonth();
  const currentMonth = getCurrentMonthKey();
  const isCurrent = selectedMonth === currentMonth;

  return (
    <div
      className={clsx(
        'flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-xl',
        className
      )}
    >
      <ArrowButton
        label="Önceki ay"
        onClick={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
      >
        <ChevronLeft size={15} />
      </ArrowButton>

      <button
        type="button"
        onClick={() => setSelectedMonth(currentMonth)}
        title={isCurrent ? 'Bu ay' : 'Bu aya dön'}
        className="flex min-w-[6.25rem] items-center justify-center gap-1.5 rounded-full px-1.5 py-1 text-[11px] font-semibold tracking-tight text-ink transition-colors hover:bg-white/[0.05] sm:min-w-[7.5rem] sm:text-xs"
      >
        <span className="sm:hidden">
          {formatMonthLabel(selectedMonth, { short: true })}
        </span>
        <span className="hidden sm:inline">{formatMonthLabel(selectedMonth)}</span>
        {isCurrent && (
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
        )}
        <span className="sr-only">
          {isCurrent ? 'Bu ay seçili' : 'Seçili ay, bu aya dönmek için tıkla'}
        </span>
      </button>

      <ArrowButton
        label="Sonraki ay"
        disabled={selectedMonth >= currentMonth}
        onClick={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
      >
        <ChevronRight size={15} />
      </ArrowButton>
    </div>
  );
}
