import {
  filterByMonth,
  getBudgetProgress,
  getCategoryBreakdown,
  getCategoryChanges,
  getCategoryDonutData,
  getDailyAverage,
  getDailySeries,
  getFastestGrowingCategory,
  getInsights,
  getMonthComparison,
  getMonthlySeries,
  getPriciestDay,
  getSuggestedBudgetLimit,
  getWeekdayDistribution,
  summarize,
  summarizeBudgetProgress,
} from './analytics';
import { DEFAULT_CATEGORIES } from '../data/categories';

const base = {
  note: '',
  createdAt: '2026-12-01T09:00:00.000Z',
  updatedAt: '2026-12-01T09:00:00.000Z',
};

function makeTransaction(overrides = {}) {
  return {
    id: 'tx-1',
    type: 'expense',
    amount: 10000,
    categoryId: 'market',
    date: '2026-12-01',
    ...base,
    ...overrides,
  };
}

describe('filterByMonth', () => {
  test('returns only transactions in the given month', () => {
    const transactions = [
      makeTransaction({ id: 'a', date: '2026-12-01' }),
      makeTransaction({ id: 'b', date: '2026-11-30' }),
      makeTransaction({ id: 'c', date: '2026-12-31' }),
    ];

    expect(filterByMonth(transactions, '2026-12').map((item) => item.id)).toEqual([
      'a',
      'c',
    ]);
  });
});

describe('summarize', () => {
  test('calculates income, expense, balance and savings rate', () => {
    const result = summarize([
      makeTransaction({ type: 'income', amount: 100000 }),
      makeTransaction({ type: 'expense', amount: 30000 }),
    ]);

    expect(result).toEqual({
      income: 100000,
      expense: 30000,
      balance: 70000,
      savingsRate: 0.7,
      count: 2,
    });
  });

  test('returns null savings rate when there is no income', () => {
    const result = summarize([makeTransaction({ amount: 25000 })]);
    expect(result.savingsRate).toBeNull();
  });
});

describe('getDailySeries', () => {
  test('builds every day of the month and cumulative totals', () => {
    const series = getDailySeries(
      [
        makeTransaction({ date: '2026-12-01', amount: 10000 }),
        makeTransaction({ type: 'income', date: '2026-12-02', amount: 5000 }),
      ],
      '2026-12'
    );

    expect(series).toHaveLength(31);
    expect(series[0]).toMatchObject({
      date: '2026-12-01',
      expense: 10000,
      cumulativeExpense: 10000,
    });
    expect(series[1]).toMatchObject({
      date: '2026-12-02',
      income: 5000,
      cumulativeIncome: 5000,
    });
    expect(series[2].cumulativeExpense).toBe(10000);
  });
});

describe('getMonthlySeries', () => {
  test('includes empty months and totals per month', () => {
    const series = getMonthlySeries(
      [
        makeTransaction({ date: '2026-11-10', amount: 20000 }),
        makeTransaction({ date: '2026-12-01', amount: 30000 }),
      ],
      3,
      new Date(2026, 11, 15)
    );

    expect(series.map((item) => item.monthKey)).toEqual([
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    expect(series[0]).toMatchObject({ income: 0, expense: 0, balance: 0 });
    expect(series[1]).toMatchObject({ expense: 20000, balance: -20000 });
    expect(series[2]).toMatchObject({ expense: 30000, balance: -30000 });
  });
});

describe('getCategoryBreakdown', () => {
  test('aggregates by category, ignores other types and sorts descending', () => {
    const result = getCategoryBreakdown(
      [
        makeTransaction({ categoryId: 'market', amount: 10000 }),
        makeTransaction({ categoryId: 'yemek', amount: 30000 }),
        makeTransaction({ categoryId: 'yemek', amount: 10000 }),
        makeTransaction({ type: 'income', categoryId: 'maas', amount: 90000 }),
      ],
      'expense'
    );

    expect(result).toEqual([
      { categoryId: 'yemek', total: 40000, share: 0.8 },
      { categoryId: 'market', total: 10000, share: 0.2 },
    ]);
  });
});

describe('getDailyAverage', () => {
  test('divides monthly expenses by the number of days', () => {
    expect(
      getDailyAverage(
        [makeTransaction({ amount: 310000 })],
        '2026-12'
      )
    ).toBe(10000);
  });
});

describe('getCategoryChanges', () => {
  test('compares current month totals with the previous month', () => {
    const changes = getCategoryChanges(
      [
        makeTransaction({ id: 'a', categoryId: 'market', amount: 60000 }),
        makeTransaction({
          id: 'b',
          categoryId: 'yemek',
          amount: 30000,
          date: '2026-12-03',
        }),
        makeTransaction({
          id: 'c',
          categoryId: 'market',
          amount: 40000,
          date: '2026-11-10',
        }),
      ],
      '2026-12'
    );

    expect(changes).toEqual([
      {
        categoryId: 'market',
        total: 60000,
        share: 2 / 3,
        previous: 40000,
        delta: 20000,
        change: 0.5,
      },
      {
        categoryId: 'yemek',
        total: 30000,
        share: 1 / 3,
        previous: 0,
        delta: 30000,
        change: null,
      },
    ]);
  });
});

describe('getFastestGrowingCategory', () => {
  const transactions = [
    makeTransaction({ id: 'a', categoryId: 'market', amount: 60000 }),
    makeTransaction({
      id: 'b',
      categoryId: 'yemek',
      amount: 30000,
      date: '2026-12-03',
    }),
    makeTransaction({
      id: 'c',
      categoryId: 'market',
      amount: 40000,
      date: '2026-11-10',
    }),
    makeTransaction({
      id: 'd',
      categoryId: 'yemek',
      amount: 20000,
      date: '2026-11-11',
    }),
  ];

  test('picks the category with the biggest month-over-month increase', () => {
    expect(getFastestGrowingCategory(transactions, '2026-12')).toMatchObject({
      categoryId: 'market',
      previous: 40000,
      delta: 20000,
      change: 0.5,
    });
  });

  test('returns null when no category increased', () => {
    expect(getFastestGrowingCategory([], '2026-12')).toBeNull();
    expect(
      getFastestGrowingCategory(
        [
          makeTransaction({ amount: 10000, date: '2026-12-02' }),
          makeTransaction({ amount: 20000, date: '2026-11-02' }),
        ],
        '2026-12'
      )
    ).toBeNull();
  });
});

describe('getPriciestDay', () => {
  test('aggregates expenses per day and returns the highest total', () => {
    const result = getPriciestDay(
      [
        makeTransaction({ amount: 10000, date: '2026-12-01' }),
        makeTransaction({ amount: 15000, date: '2026-12-01' }),
        makeTransaction({ amount: 50000, date: '2026-12-02' }),
        makeTransaction({
          type: 'income',
          amount: 90000,
          date: '2026-12-03',
        }),
      ],
      '2026-12'
    );

    expect(result).toEqual({ date: '2026-12-02', total: 50000, count: 1 });
  });

  test('returns null when there are no expenses', () => {
    expect(getPriciestDay([], '2026-12')).toBeNull();
    expect(
      getPriciestDay(
        [makeTransaction({ type: 'income', amount: 50000 })],
        '2026-12'
      )
    ).toBeNull();
  });
});

describe('getCategoryDonutData', () => {
  test('keeps the top categories and groups the rest into one slice', () => {
    const breakdown = [
      { categoryId: 'market', total: 50000, share: 0.5 },
      { categoryId: 'yemek', total: 20000, share: 0.2 },
      { categoryId: 'ulasim', total: 10000, share: 0.1 },
      { categoryId: 'kira', total: 8000, share: 0.08 },
      { categoryId: 'faturalar', total: 7000, share: 0.07 },
      { categoryId: 'eglence', total: 3000, share: 0.03 },
      { categoryId: 'saglik', total: 2000, share: 0.02 },
    ];

    const { segments, total } = getCategoryDonutData(
      breakdown,
      DEFAULT_CATEGORIES,
      { limit: 5 }
    );

    expect(total).toBe(100000);
    expect(segments).toHaveLength(6);
    expect(segments[0]).toMatchObject({
      id: 'market',
      name: 'Market',
      color: '#34D399',
      share: 0.5,
    });
    expect(segments[5]).toMatchObject({
      id: 'other',
      name: 'Diğer',
      total: 5000,
      share: 0.05,
    });
  });

  test('does not add an other slice when everything fits', () => {
    const { segments } = getCategoryDonutData(
      [{ categoryId: 'market', total: 10000, share: 1 }],
      DEFAULT_CATEGORIES
    );

    expect(segments).toHaveLength(1);
    expect(segments[0].name).toBe('Market');
  });
});

describe('getBudgetProgress', () => {
  test('calculates status thresholds and sorts by usage', () => {
    const progress = getBudgetProgress(
      [
        { id: 'b1', categoryId: 'market', limit: 100000 },
        { id: 'b2', categoryId: 'yemek', limit: 50000 },
        { id: 'b3', categoryId: 'ulasim', limit: 100000 },
      ],
      [
        makeTransaction({ categoryId: 'market', amount: 80000 }),
        makeTransaction({ categoryId: 'yemek', amount: 60000 }),
        makeTransaction({ categoryId: 'ulasim', amount: 10000 }),
      ],
      '2026-12'
    );

    expect(progress.map((item) => item.status)).toEqual([
      'over',
      'warning',
      'ok',
    ]);
    expect(progress[0]).toMatchObject({
      categoryId: 'yemek',
      spent: 60000,
      remaining: -10000,
      percent: 1.2,
    });

    const summary = summarizeBudgetProgress(progress);
    expect(summary).toMatchObject({
      limit: 250000,
      spent: 150000,
      remaining: 100000,
      status: 'ok',
      count: 3,
    });
  });
});

describe('getSuggestedBudgetLimit', () => {
  test('averages the previous three months for the category', () => {
    const result = getSuggestedBudgetLimit(
      [
        makeTransaction({ id: 'a', date: '2026-11-10', amount: 120000 }),
        makeTransaction({ id: 'b', date: '2026-10-10', amount: 90000 }),
        makeTransaction({ id: 'c', date: '2026-09-10', amount: 60000 }),
        makeTransaction({ id: 'd', date: '2026-12-01', amount: 999999 }),
        makeTransaction({
          id: 'e',
          date: '2026-11-11',
          amount: 40000,
          categoryId: 'yemek',
        }),
        makeTransaction({
          id: 'f',
          date: '2026-11-12',
          amount: 70000,
          type: 'income',
        }),
      ],
      'market',
      '2026-12',
      { months: 3 }
    );

    expect(result).toBe(90000);
  });

  test('returns null when the category has no history', () => {
    expect(getSuggestedBudgetLimit([], 'market', '2026-12')).toBeNull();
    expect(
      getSuggestedBudgetLimit(
        [makeTransaction({ date: '2026-12-01', amount: 50000 })],
        'market',
        '2026-12'
      )
    ).toBeNull();
  });
});

describe('getMonthComparison', () => {
  test('calculates deltas and percentage changes', () => {
    const comparison = getMonthComparison(
      [
        makeTransaction({ type: 'income', amount: 200000 }),
        makeTransaction({ amount: 100000 }),
      ],
      [
        makeTransaction({ type: 'income', amount: 150000 }),
        makeTransaction({ amount: 80000 }),
      ]
    );

    expect(comparison.expenseDelta).toBe(20000);
    expect(comparison.incomeDelta).toBe(50000);
    expect(comparison.expenseChange).toBe(0.25);
    expect(comparison.incomeChange).toBeCloseTo(1 / 3);
  });

  test('returns null change when previous month has no expense', () => {
    const comparison = getMonthComparison(
      [makeTransaction({ amount: 10000 })],
      [makeTransaction({ type: 'income', amount: 50000 })]
    );

    expect(comparison.expenseChange).toBeNull();
  });
});

describe('getWeekdayDistribution', () => {
  test('uses Monday-first indexing and counts expenses only', () => {
    const days = getWeekdayDistribution(
      [
        makeTransaction({ date: '2026-12-07', amount: 5000 }),
        makeTransaction({ date: '2026-12-01', amount: 10000 }),
        makeTransaction({ type: 'income', date: '2026-12-01', amount: 7000 }),
      ],
      '2026-12'
    );

    expect(days).toHaveLength(7);
    expect(days[0]).toMatchObject({ weekday: 0, total: 5000, count: 1 });
    expect(days[1]).toMatchObject({ weekday: 1, total: 10000, count: 1 });
  });
});

describe('getInsights', () => {
  test('returns structured insights for a month with data', () => {
    const state = {
      transactions: [
        makeTransaction({ categoryId: 'market', amount: 60000 }),
        makeTransaction({
          id: 'tx-2',
          categoryId: 'yemek',
          amount: 30000,
          date: '2026-12-07',
        }),
        makeTransaction({
          id: 'tx-3',
          type: 'income',
          categoryId: 'maas',
          amount: 200000,
        }),
        makeTransaction({
          id: 'tx-4',
          categoryId: 'market',
          amount: 40000,
          date: '2026-11-10',
        }),
      ],
      categories: DEFAULT_CATEGORIES,
    };

    const insights = getInsights(state, '2026-12');
    const ids = insights.map((insight) => insight.id);

    expect(ids).toContain('top-category');
    expect(ids).toContain('biggest-expense');
    expect(ids).toContain('priciest-day');
    expect(ids).toContain('busiest-weekday');
    expect(ids).toContain('fastest-growing-category');
    expect(ids).toContain('month-over-month');
    expect(ids).toContain('daily-average');

    const top = insights.find((insight) => insight.id === 'top-category');
    expect(top).toMatchObject({
      categoryId: 'market',
      amount: 60000,
      share: 2 / 3,
    });

    expect(insights.find((insight) => insight.id === 'priciest-day')).toMatchObject(
      {
        date: '2026-12-01',
        total: 60000,
        count: 1,
      }
    );

    expect(
      insights.find((insight) => insight.id === 'fastest-growing-category')
    ).toMatchObject({
      categoryId: 'market',
      delta: 20000,
      change: 0.5,
    });
  });
});
