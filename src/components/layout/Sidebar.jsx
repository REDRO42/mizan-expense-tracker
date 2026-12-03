import clsx from 'clsx';
import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { useExpenses } from '../../hooks/useExpenses';
import { getInitials } from '../../lib/format';
import Logo from '../brand/Logo';

export default function Sidebar() {
  const { settings } = useExpenses();
  const displayName = settings.displayName;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col border-r border-white/[0.06] bg-bg/70 backdrop-blur-2xl md:flex xl:w-[248px]">
      <div className="flex h-[72px] items-center justify-center px-3 xl:justify-start xl:px-6">
        <NavLink to="/" aria-label="Mizan — Genel Bakış" className="rounded-xl">
          <span className="xl:hidden">
            <Logo size={34} withWordmark={false} />
          </span>
          <span className="hidden xl:inline-flex">
            <Logo size={34} />
          </span>
        </NavLink>
      </div>

      <nav
        aria-label="Ana menü"
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pt-2 xl:px-4"
      >
        <p className="mb-1 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-faint xl:block">
          Menü
        </p>

        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              clsx(
                'group relative flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors xl:justify-start',
                isActive
                  ? 'text-ink'
                  : 'text-muted hover:bg-white/[0.04] hover:text-ink'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.06]"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <Icon
                  size={18}
                  className={clsx(
                    'relative shrink-0 transition-colors',
                    isActive ? 'text-accent' : 'text-faint group-hover:text-muted'
                  )}
                />
                <span className="relative hidden truncate xl:inline">{label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="relative ml-auto hidden h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(52,211,153,0.7)] xl:block"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 xl:p-4">
        <NavLink
          to="/settings"
          aria-label="Profil ve ayarlar"
          className="group flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-2.5 transition-colors hover:border-white/15 hover:bg-white/[0.05] xl:justify-start xl:p-3"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-gradient text-[11px] font-bold text-[#04120D]">
            {getInitials(displayName)}
          </span>
          <span className="hidden min-w-0 flex-1 xl:block">
            <span className="block truncate text-xs font-semibold text-ink">
              {displayName}
            </span>
            <span className="block truncate text-[10px] text-faint">
              Yerel hesap
            </span>
          </span>
          <ChevronRight
            size={15}
            className="hidden shrink-0 text-faint transition-transform group-hover:translate-x-0.5 xl:block"
          />
        </NavLink>
      </div>
    </aside>
  );
}
