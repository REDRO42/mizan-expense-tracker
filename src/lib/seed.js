import { addMonths } from 'date-fns';
import {
  DEFAULT_BUDGET_LIMITS,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
} from '../data/categories';
import { getMonthKey, toDateKey } from './dates';

const MONTH_TEMPLATE = [
  { day: 1, type: 'income', categoryId: 'maas', amount: 8500000, note: 'Aylık maaş' },
  { day: 1, type: 'expense', categoryId: 'kira', amount: 2500000, note: 'Kira ödemesi' },
  { day: 1, type: 'expense', categoryId: 'market', amount: 124000, note: 'Aylık market alışverişi' },
  { day: 1, type: 'expense', categoryId: 'ulasim', amount: 48000, note: 'İstanbulkart yüklemesi' },
  { day: 1, type: 'expense', categoryId: 'abonelikler', amount: 19990, note: 'Spotify Premium' },
  { day: 1, type: 'expense', categoryId: 'yemek', amount: 26000, note: 'Kahvaltı' },
  { day: 2, type: 'expense', categoryId: 'faturalar', amount: 185000, note: 'Elektrik faturası' },
  { day: 3, type: 'expense', categoryId: 'market', amount: 86000, note: 'Haftalık market' },
  { day: 3, type: 'expense', categoryId: 'abonelikler', amount: 14990, note: 'Netflix' },
  { day: 4, type: 'expense', categoryId: 'yemek', amount: 32000, note: 'Akşam yemeği' },
  { day: 5, type: 'expense', categoryId: 'alisveris', amount: 145000, note: 'Kışlık alışveriş' },
  { day: 6, type: 'expense', categoryId: 'market', amount: 64000, note: 'Market alışverişi' },
  { day: 7, type: 'expense', categoryId: 'eglence', amount: 45000, note: 'Sinema' },
  { day: 8, type: 'expense', categoryId: 'yemek', amount: 18000, note: 'Öğle yemeği' },
  { day: 9, type: 'income', categoryId: 'freelance', amount: 1200000, note: 'Freelance ödeme' },
  { day: 10, type: 'expense', categoryId: 'saglik', amount: 38000, note: 'Eczane' },
  { day: 11, type: 'expense', categoryId: 'market', amount: 98000, note: 'Market alışverişi' },
  { day: 12, type: 'expense', categoryId: 'faturalar', amount: 120000, note: 'Su ve doğalgaz' },
  { day: 13, type: 'expense', categoryId: 'ulasim', amount: 30000, note: 'Taksi' },
  { day: 14, type: 'expense', categoryId: 'yemek', amount: 26000, note: 'Yemeksepeti' },
  { day: 15, type: 'expense', categoryId: 'alisveris', amount: 89000, note: 'Online alışveriş' },
  { day: 16, type: 'expense', categoryId: 'market', amount: 72000, note: 'Haftalık market' },
  { day: 17, type: 'expense', categoryId: 'eglence', amount: 65000, note: 'Konser' },
  { day: 18, type: 'expense', categoryId: 'yemek', amount: 42000, note: 'Arkadaşlarla yemek' },
  { day: 19, type: 'expense', categoryId: 'market', amount: 83000, note: 'Market alışverişi' },
  { day: 20, type: 'income', categoryId: 'yatirim', amount: 350000, note: 'Temettü geliri' },
  { day: 21, type: 'expense', categoryId: 'alisveris', amount: 68000, note: 'Kitap ve kırtasiye' },
  { day: 22, type: 'expense', categoryId: 'yemek', amount: 30000, note: 'Kahve ve tatlı' },
  { day: 23, type: 'expense', categoryId: 'ulasim', amount: 45000, note: 'Yakıt' },
  { day: 24, type: 'expense', categoryId: 'market', amount: 54000, note: 'Market alışverişi' },
  { day: 25, type: 'expense', categoryId: 'egitim', amount: 120000, note: 'Online kurs' },
  { day: 26, type: 'expense', categoryId: 'eglence', amount: 52000, note: 'Oyun satın alma' },
  { day: 27, type: 'expense', categoryId: 'market', amount: 115000, note: 'Hafta sonu alışverişi' },
  { day: 28, type: 'expense', categoryId: 'yemek', amount: 24000, note: 'Öğle yemeği' },
];

function buildSeedTransactions(now) {
  const transactions = [];

  for (let monthOffset = -2; monthOffset <= 0; monthOffset += 1) {
    const monthDate = addMonths(now, monthOffset);
    const monthKey = getMonthKey(monthDate);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const isCurrentMonth = monthOffset === 0;
    const today = now.getDate();

    MONTH_TEMPLATE.forEach((entry, index) => {
      if (isCurrentMonth && entry.day > today) return;

      const day = Math.min(entry.day, daysInMonth);
      const date = new Date(year, month, day);
      const dateKey = toDateKey(date);
      const multiplier = entry.type === 'expense' ? 1 + monthOffset * 0.02 : 1;
      const amount = Math.round(entry.amount * multiplier);
      const createdAt = new Date(
        year,
        month,
        day,
        9 + (index % 8),
        (index * 7) % 60
      ).toISOString();

      transactions.push({
        id: `seed-${monthKey}-${String(index).padStart(2, '0')}`,
        type: entry.type,
        amount,
        categoryId: entry.categoryId,
        date: dateKey,
        note: entry.note,
        createdAt,
        updatedAt: createdAt,
      });
    });
  }

  return transactions.sort((a, b) => {
    if (a.date === b.date) return b.createdAt.localeCompare(a.createdAt);
    return b.date.localeCompare(a.date);
  });
}

function buildSeedBudgets() {
  return Object.entries(DEFAULT_BUDGET_LIMITS).map(([categoryId, limit]) => ({
    id: `budget-${categoryId}`,
    categoryId,
    limit,
  }));
}

export function createSeedState({ now = new Date() } = {}) {
  const seededAt = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).toISOString();

  return {
    version: 1,
    transactions: buildSeedTransactions(now),
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    budgets: buildSeedBudgets(),
    settings: { ...DEFAULT_SETTINGS },
    seededAt,
  };
}

/**
 * "Tüm verileri sil" için geçerli, boş bir uygulama durumu üretir.
 * Varsayılan kategoriler korunur; işlem, bütçe ve kişisel ayarlar sıfırlanır.
 */
export function createEmptyState({ now = new Date() } = {}) {
  return {
    version: 1,
    transactions: [],
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    budgets: [],
    settings: { ...DEFAULT_SETTINGS },
    seededAt: now.toISOString(),
  };
}
