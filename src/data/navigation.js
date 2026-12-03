import {
  ChartColumn,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  {
    to: '/',
    label: 'Genel Bakış',
    shortLabel: 'Genel',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/transactions',
    label: 'İşlemler',
    icon: ReceiptText,
  },
  {
    to: '/budgets',
    label: 'Bütçeler',
    icon: PiggyBank,
  },
  {
    to: '/insights',
    label: 'Analiz',
    icon: ChartColumn,
  },
  {
    to: '/settings',
    label: 'Ayarlar',
    icon: Settings,
  },
];
