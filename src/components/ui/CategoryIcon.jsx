import clsx from 'clsx';
import { getCategoryIcon } from '../../lib/icons';

const sizes = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-2xl',
  lg: 'h-14 w-14 rounded-[18px]',
};

const iconSizes = {
  sm: 15,
  md: 18,
  lg: 22,
};

export default function CategoryIcon({
  icon,
  color = '#94A3B8',
  size = 'md',
  className,
}) {
  const Icon = getCategoryIcon(icon);

  return (
    <span
      aria-hidden="true"
      className={clsx(
        'grid shrink-0 place-items-center border',
        sizes[size],
        className
      )}
      style={{
        backgroundColor: `${color}14`,
        borderColor: `${color}26`,
        color,
      }}
    >
      <Icon size={iconSizes[size]} strokeWidth={2} />
    </span>
  );
}
