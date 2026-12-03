import {
  Car,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  PlusCircle,
  Repeat2,
  Shapes,
  ShoppingBag,
  ShoppingBasket,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  ShoppingBasket,
  UtensilsCrossed,
  Car,
  Home,
  Zap,
  Clapperboard,
  HeartPulse,
  ShoppingBag,
  Repeat2,
  GraduationCap,
  Shapes,
  Wallet,
  Laptop,
  TrendingUp,
  PlusCircle,
};

export const CATEGORY_ICON_LABELS = {
  ShoppingBasket: 'Market sepeti',
  UtensilsCrossed: 'Yemek',
  Car: 'Araç',
  Home: 'Ev',
  Zap: 'Enerji',
  Clapperboard: 'Sinema',
  HeartPulse: 'Sağlık',
  ShoppingBag: 'Alışveriş',
  Repeat2: 'Abonelik',
  GraduationCap: 'Eğitim',
  Shapes: 'Şekiller',
  Wallet: 'Cüzdan',
  Laptop: 'Dizüstü',
  TrendingUp: 'Yükseliş',
  PlusCircle: 'Artı',
};

export const FALLBACK_CATEGORY_ICON = Shapes;

export function getCategoryIcon(name) {
  return CATEGORY_ICONS[name] ?? FALLBACK_CATEGORY_ICON;
}
