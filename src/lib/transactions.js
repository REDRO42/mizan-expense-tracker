import { getDaysInMonth, getLastMonths, getMonthKey, monthKeyFromDateKey, toDateKey } from './dates';

export const DEFAULT_TRANSACTION_FILTERS = {
  query: '',
  type: 'all',
  categoryId: 'all',
  sort: 'newest',
};

export const TRANSACTION_SORT_OPTIONS = [
  { value: 'newest', label: 'En yeni önce' },
  { value: 'oldest', label: 'En eski önce' },
];

/**
 * Arama, tür, kategori ve aya göre işlemleri süzer.
 * Arama notta ve kategori adında büyük/küçük harf duyarsız çalışır.
 */
export function filterTransactions(
  transactions,
  categories,
  filters = DEFAULT_TRANSACTION_FILTERS,
  monthKey
) {
  const query = (filters.query ?? '').trim().toLocaleLowerCase('tr-TR');
  const type = filters.type ?? 'all';
  const categoryId = filters.categoryId ?? 'all';
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );

  return transactions.filter((transaction) => {
    if (monthKey && monthKeyFromDateKey(transaction.date) !== monthKey) {
      return false;
    }

    if (type !== 'all' && transaction.type !== type) {
      return false;
    }

    if (categoryId !== 'all' && transaction.categoryId !== categoryId) {
      return false;
    }

    if (!query) return true;

    const category = categoryById.get(transaction.categoryId);
    const haystack = `${transaction.note ?? ''} ${
      category?.name ?? ''
    }`.toLocaleLowerCase('tr-TR');

    return haystack.includes(query);
  });
}

export function sortTransactions(transactions, sort = 'newest') {
  const direction = sort === 'oldest' ? 1 : -1;

  return [...transactions].sort((a, b) => {
    const byDate = a.date.localeCompare(b.date) * direction;
    if (byDate !== 0) return byDate;

    return (a.createdAt ?? '').localeCompare(b.createdAt ?? '') * direction;
  });
}

/**
 * Sıralı işlemleri güne göre gruplar ve günlük gelir/gider toplamlarını ekler.
 */
export function groupTransactionsByDate(transactions) {
  const groups = [];

  for (const transaction of transactions) {
    let group = groups[groups.length - 1];

    if (!group || group.date !== transaction.date) {
      group = {
        date: transaction.date,
        items: [],
        income: 0,
        expense: 0,
      };
      groups.push(group);
    }

    group.items.push(transaction);
    group[transaction.type] += transaction.amount;
  }

  return groups;
}

/**
 * Seçili ay ve son 12 ayı, ayrıca veri bulunan tüm ayları kapsayan ay listesi.
 */
export function getTransactionMonths(
  transactions,
  selectedMonth,
  { count = 12, now = new Date() } = {}
) {
  const months = new Set(getLastMonths(count, now));

  for (const transaction of transactions) {
    months.add(monthKeyFromDateKey(transaction.date));
  }

  if (selectedMonth) {
    months.add(selectedMonth);
  }

  return [...months].sort((a, b) => b.localeCompare(a));
}

/**
 * Form açıldığında seçili aya uygun varsayılan tarihi üretir.
 */
export function getDefaultTransactionDate(monthKey, now = new Date()) {
  if (!monthKey || monthKey === getMonthKey(now)) {
    return toDateKey(now);
  }

  const day = Math.min(now.getDate(), getDaysInMonth(monthKey));
  return `${monthKey}-${String(day).padStart(2, '0')}`;
}

export function hasActiveTransactionFilters(filters) {
  if (!filters) return false;

  return (
    Boolean((filters.query ?? '').trim()) ||
    (filters.type ?? 'all') !== 'all' ||
    (filters.categoryId ?? 'all') !== 'all'
  );
}
