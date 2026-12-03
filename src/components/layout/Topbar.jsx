import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Database, Plus, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { useExpenses } from '../../hooks/useExpenses';
import { formatFullDate, getGreeting } from '../../lib/dates';
import { getInitials } from '../../lib/format';
import Logo from '../brand/Logo';
import Button from '../ui/Button';
import MonthSelector from './MonthSelector';

function AccountMenu() {
  const { settings } = useExpenses();
  const displayName = settings.displayName;
  const initials = getInitials(displayName);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Hesap menüsü"
          className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-accent-gradient opacity-40 blur-[8px]"
          />
          <span className="relative grid h-full w-full place-items-center rounded-full border border-white/15 bg-elevated text-[11px] font-bold tracking-wide text-ink">
            {initials}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="z-[60] w-60 overflow-hidden rounded-2xl border border-white/10 bg-elevated/95 p-1.5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
        >
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-faint">
              <ShieldCheck size={12} className="text-accent" />
              Yerel hesap · Bulut yok
            </p>
          </div>

          <DropdownMenu.Separator className="my-1 h-px bg-white/[0.07]" />

          <DropdownMenu.Item asChild>
            <Link
              to="/settings"
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted outline-none transition-colors data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-ink"
            >
              <UserRound size={15} />
              Ayarlar
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onSelect={() =>
              toast('Verilerin yalnızca bu tarayıcıda saklanır.', {
                description: 'Mizan hesap açmaz, verileri cihazından çıkarmaz.',
                icon: <ShieldCheck size={16} className="text-accent" />,
              })
            }
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted outline-none transition-colors data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-ink"
          >
            <Database size={15} />
            Yerel veri
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export default function Topbar() {
  const { settings, openTransactionForm } = useExpenses();
  const displayName = settings.displayName;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-bg/75 backdrop-blur-2xl">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 xl:px-8">
        <Link
          to="/"
          aria-label="Mizan — Genel Bakış"
          className="flex shrink-0 items-center gap-2.5 md:hidden"
        >
          <Logo size={30} withWordmark={false} />
          <span className="hidden text-[15px] font-extrabold tracking-[-0.04em] text-ink min-[380px]:inline">
            Mizan
          </span>
        </Link>

        <div className="hidden min-w-0 md:block">
          <p className="truncate text-[11px] font-medium text-faint">
            {formatFullDate(new Date())}
          </p>
          <p className="truncate text-sm font-semibold tracking-tight text-ink">
            {getGreeting()}, {displayName}
            <span aria-hidden="true" className="ml-1.5 inline-block">
              👋
            </span>
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <MonthSelector />
          <Button
            size="md"
            onClick={() => openTransactionForm()}
            className="hidden sm:inline-flex"
          >
            <Plus size={15} strokeWidth={2.5} />
            İşlem ekle
          </Button>
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
