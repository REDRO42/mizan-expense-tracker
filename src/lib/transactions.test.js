import {
  DEFAULT_TRANSACTION_FILTERS,
  filterTransactions,
  getDefaultTransactionDate,
  getTransactionMonths,
  groupTransactionsByDate,
  hasActiveTransactionFilters,
  sortTransactions,
} from './transactions';

const categories = [
  { id: 'market', name: 'Market', type: 'expense' },
  { id: 'yemek', name: 'Yemek', type: 'expense' },
  { id: 'maas', name: 'Maaş', type: 'income' },
];

const transactions = [
  {
    id: 'a',
    type: 'expense',
    amount: 100,
    categoryId: 'market',
    date: '2026-12-01',
    note: 'İstanbulkart yüklemesi',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'b',
    type: 'expense',
    amount: 200,
    categoryId: 'yemek',
    date: '2026-12-01',
    note: 'Öğle yemeği',
    createdAt: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'c',
    type: 'income',
    amount: 500,
    categoryId: 'maas',
    date: '2026-12-02',
    note: 'Aylık maaş',
    createdAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'd',
    type: 'expense',
    amount: 300,
    categoryId: 'market',
    date: '2026-11-30',
    note: 'Haftalık market',
    createdAt: '2026-11-30T09:00:00.000Z',
  },
];

const ids = (items) => items.map((item) => item.id);

describe('filterTransactions', () => {
  test('filters by month', () => {
    expect(ids(filterTransactions(transactions, categories, DEFAULT_TRANSACTION_FILTERS, '2026-12'))).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  test('filters by type and category together', () => {
    expect(
      ids(
        filterTransactions(
          transactions,
          categories,
          { ...DEFAULT_TRANSACTION_FILTERS, type: 'expense', categoryId: 'market' },
          '2026-12'
        )
      )
    ).toEqual(['a']);
  });

  test('searches notes and category names with Turkish casing', () => {
    expect(
      ids(
        filterTransactions(
          transactions,
          categories,
          { ...DEFAULT_TRANSACTION_FILTERS, query: 'İSTANBUL' },
          '2026-12'
        )
      )
    ).toEqual(['a']);

    expect(
      ids(
        filterTransactions(
          transactions,
          categories,
          { ...DEFAULT_TRANSACTION_FILTERS, query: 'market' },
          '2026-12'
        )
      )
    ).toEqual(['a']);
  });

  test('returns everything when filters are empty', () => {
    expect(filterTransactions(transactions, categories, DEFAULT_TRANSACTION_FILTERS).length).toBe(4);
  });
});

describe('sortTransactions', () => {
  test('sorts newest first by date then creation time', () => {
    expect(ids(sortTransactions(transactions, 'newest'))).toEqual([
      'c',
      'b',
      'a',
      'd',
    ]);
  });

  test('sorts oldest first', () => {
    expect(ids(sortTransactions(transactions, 'oldest'))).toEqual([
      'd',
      'a',
      'b',
      'c',
    ]);
  });
});

describe('groupTransactionsByDate', () => {
  test('groups sorted transactions and totals each day', () => {
    const groups = groupTransactionsByDate(sortTransactions(transactions, 'newest'));

    expect(groups).toHaveLength(3);
    expect(groups[0]).toMatchObject({
      date: '2026-12-02',
      income: 500,
      expense: 0,
    });
    expect(ids(groups[0].items)).toEqual(['c']);
    expect(groups[1]).toMatchObject({
      date: '2026-12-01',
      income: 0,
      expense: 300,
    });
    expect(ids(groups[1].items)).toEqual(['b', 'a']);
  });
});

describe('getTransactionMonths', () => {
  test('includes the last year, months with data and the selected month', () => {
    const months = getTransactionMonths(
      [{ ...transactions[0], date: '2025-03-04' }],
      '2026-06',
      { now: new Date(2026, 11, 15) }
    );

    expect(months[0]).toBe('2026-12');
    expect(months).toContain('2026-06');
    expect(months).toContain('2025-03');
    expect(months).toHaveLength(13);
  });
});

describe('getDefaultTransactionDate', () => {
  test('uses today for the current month', () => {
    expect(getDefaultTransactionDate('2026-12', new Date(2026, 11, 15))).toBe('2026-12-15');
  });

  test('clamps the day for shorter or past months', () => {
    expect(getDefaultTransactionDate('2026-02', new Date(2026, 11, 31))).toBe('2026-02-28');
    expect(getDefaultTransactionDate('2026-11', new Date(2026, 11, 5))).toBe('2026-11-05');
  });
});

describe('hasActiveTransactionFilters', () => {
  test('ignores sort while detecting active filters', () => {
    expect(hasActiveTransactionFilters(DEFAULT_TRANSACTION_FILTERS)).toBe(false);
    expect(
      hasActiveTransactionFilters({ ...DEFAULT_TRANSACTION_FILTERS, sort: 'oldest' })
    ).toBe(false);
    expect(
      hasActiveTransactionFilters({ ...DEFAULT_TRANSACTION_FILTERS, query: 'market' })
    ).toBe(true);
    expect(
      hasActiveTransactionFilters({ ...DEFAULT_TRANSACTION_FILTERS, type: 'income' })
    ).toBe(true);
  });
});
