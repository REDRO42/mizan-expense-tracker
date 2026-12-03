import clsx from 'clsx';
import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { NAV_ITEMS } from '../../data/navigation';

export default function MobileNav() {
  return (
    <nav
      aria-label="Mobil menü"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, label, shortLabel, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) =>
                clsx(
                  'relative flex h-[64px] flex-col items-center justify-center gap-1.5 text-[10px] font-medium transition-colors',
                  isActive ? 'text-ink' : 'text-faint hover:text-muted'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="mobile-active"
                      className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent-gradient"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Icon size={19} className={isActive ? 'text-accent' : undefined} />
                  <span>{shortLabel ?? label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
