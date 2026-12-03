import {
  getDaysInMonth,
  getLastMonths,
  getWeekdayIndex,
  monthKeyFromDateKey,
  shiftMonth,
  toDateKey,
} from './dates';

export function filterByMonth(transactions, monthKey) {
  return transactions.filter(
    (transaction) => monthKeyFromDateKey(transaction.date) === monthKey
  );
}

export function summarize(transactions) {
  let income = 0;
  let expense = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      income += transaction.amount;
    } else {
      expense += transaction.amount;
    }
  }

  const balance = income - expense;

  return {
    income,
    expense,
    balance,
    savingsRate: income > 0 ? balance / income : null,
    count: transactions.length,
  };
}

export function getDailySeries(transactions, monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = getDaysInMonth(monthKey);
  const series = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(year, month - 1, index + 1);
    return {
      date: toDateKey(date),
      day: index + 1,
      income: 0,
      expense: 0,
    };
  });

  const byDate = new Map(series.map((item) => [item.date, item]));

  for (const transaction of filterByMonth(transactions, monthKey)) {
    const item = byDate.get(transaction.date);
    if (!item) continue;
    item[transaction.type] += transaction.amount;
  }

  let cumulativeIncome = 0;
  let cumulativeExpense = 0;

  return series.map((item) => {
    cumulativeIncome += item.income;
    cumulativeExpense += item.expense;
    return { ...item, cumulativeIncome, cumulativeExpense };
  });
}

export function getMonthlySeries(transactions, months = 6, endDate = new Date()) {
  const monthKeys = getLastMonths(months, endDate);
  const buckets = new Map(
    monthKeys.map((monthKey) => [
      monthKey,
      { monthKey, income: 0, expense: 0, balance: 0, count: 0 },
    ])
  );

  for (const transaction of transactions) {
    const bucket = buckets.get(monthKeyFromDateKey(transaction.date));
    if (!bucket) continue;

    bucket[transaction.type] += transaction.amount;
    bucket.count += 1;
  }

  return monthKeys.map((monthKey) => {
    const bucket = buckets.get(monthKey);
    bucket.balance = bucket.income - bucket.expense;
    return bucket;
  });
}

export function getDailyAverage(transactions, monthKey) {
  const { expense } = summarize(transactions);
  const days = getDaysInMonth(monthKey);

  return days > 0 ? Math.round(expense / days) : 0;
}

/**
 * Seçili ayın kategori harcamalarını bir önceki ayla karşılaştırır.
 * Geçen ay verisi olmayan kategorilerde yüzde değişimi null döner.
 */
export function getCategoryChanges(transactions, monthKey) {
  const current = getCategoryBreakdown(
    filterByMonth(transactions, monthKey),
    'expense'
  );
  const previousById = new Map(
    getCategoryBreakdown(
      filterByMonth(transactions, shiftMonth(monthKey, -1)),
      'expense'
    ).map((item) => [item.categoryId, item.total])
  );

  return current.map((item) => {
    const previous = previousById.get(item.categoryId) ?? 0;
    const delta = item.total - previous;

    return {
      ...item,
      previous,
      delta,
      change: previous > 0 ? delta / previous : null,
    };
  });
}

export function getFastestGrowingCategory(transactions, monthKey) {
  const risers = getCategoryChanges(transactions, monthKey).filter(
    (item) => item.previous > 0 && item.delta > 0
  );

  if (risers.length === 0) return null;

  return risers.sort((a, b) => b.change - a.change)[0];
}

export function getPriciestDay(transactions, monthKey) {
  const byDate = new Map();

  for (const transaction of filterByMonth(transactions, monthKey)) {
    if (transaction.type !== 'expense') continue;

    const entry = byDate.get(transaction.date) ?? {
      date: transaction.date,
      total: 0,
      count: 0,
    };

    entry.total += transaction.amount;
    entry.count += 1;
    byDate.set(transaction.date, entry);
  }

  if (byDate.size === 0) return null;

  return [...byDate.values()].sort((a, b) => b.total - a.total)[0];
}

export function getCategoryBreakdown(transactions, type = 'expense') {
  const totals = new Map();

  for (const transaction of transactions) {
    if (transaction.type !== type) continue;
    totals.set(
      transaction.categoryId,
      (totals.get(transaction.categoryId) ?? 0) + transaction.amount
    );
  }

  const grandTotal = [...totals.values()].reduce((sum, value) => sum + value, 0);

  return [...totals.entries()]
    .map(([categoryId, total]) => ({
      categoryId,
      total,
      share: grandTotal > 0 ? total / grandTotal : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Donut grafiği için ilk N kategoriyi ve kalanları tek "Diğer" diliminde toplar.
 */
export function getCategoryDonutData(
  breakdown,
  categories,
  { limit = 5 } = {}
) {
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );
  const top = breakdown.slice(0, limit);
  const total = breakdown.reduce((sum, item) => sum + item.total, 0);

  const segments = top.map((item) => {
    const category = categoryById.get(item.categoryId);

    return {
      id: item.categoryId,
      categoryId: item.categoryId,
      name: category?.name ?? 'Kategorisiz',
      color: category?.color ?? '#94A3B8',
      total: item.total,
      share: item.share,
    };
  });

  const restTotal = breakdown
    .slice(limit)
    .reduce((sum, item) => sum + item.total, 0);

  if (restTotal > 0) {
    segments.push({
      id: 'other',
      categoryId: null,
      name: top.some((item) => item.categoryId === 'diger')
        ? 'Diğer kategoriler'
        : 'Diğer',
      color: '#64748B',
      total: restTotal,
      share: total > 0 ? restTotal / total : 0,
    });
  }

  return { segments, total };
}

export function getBudgetProgress(budgets, transactions, monthKey) {
  const spentByCategory = new Map();

  for (const transaction of filterByMonth(transactions, monthKey)) {
    if (transaction.type !== 'expense') continue;
    spentByCategory.set(
      transaction.categoryId,
      (spentByCategory.get(transaction.categoryId) ?? 0) + transaction.amount
    );
  }

  return budgets
    .map((budget) => {
      const spent = spentByCategory.get(budget.categoryId) ?? 0;
      const remaining = budget.limit - spent;
      const percent = budget.limit > 0 ? spent / budget.limit : 0;
      const status =
        percent > 1 ? 'over' : percent >= 0.8 ? 'warning' : 'ok';

      return { ...budget, spent, remaining, percent, status };
    })
    .sort((a, b) => b.percent - a.percent);
}

export function summarizeBudgetProgress(progress) {
  const limit = progress.reduce((sum, budget) => sum + budget.limit, 0);
  const spent = progress.reduce((sum, budget) => sum + budget.spent, 0);
  const remaining = limit - spent;
  const percent = limit > 0 ? spent / limit : 0;
  const status = percent > 1 ? 'over' : percent >= 0.8 ? 'warning' : 'ok';

  return { limit, spent, remaining, percent, status, count: progress.length };
}

/**
 * Seçili aydan önceki N ayın kategori harcama ortalamasını kuruş cinsinden döner.
 * Geçmişte o kategoriye ait harcama yoksa öneri üretmek için null döner.
 */
export function getSuggestedBudgetLimit(
  transactions,
  categoryId,
  monthKey,
  { months = 3 } = {}
) {
  let total = 0;
  let hasData = false;

  for (let offset = 1; offset <= months; offset += 1) {
    const monthTransactions = filterByMonth(
      transactions,
      shiftMonth(monthKey, -offset)
    );

    for (const transaction of monthTransactions) {
      if (transaction.type !== 'expense') continue;
      if (transaction.categoryId !== categoryId) continue;
      total += transaction.amount;
      hasData = true;
    }
  }

  return hasData ? Math.round(total / months) : null;
}

export function getMonthComparison(currentTransactions, previousTransactions) {
  const current = summarize(currentTransactions);
  const previous = summarize(previousTransactions);

  return {
    current,
    previous,
    expenseDelta: current.expense - previous.expense,
    incomeDelta: current.income - previous.income,
    balanceDelta: current.balance - previous.balance,
    expenseChange:
      previous.expense > 0
        ? (current.expense - previous.expense) / previous.expense
        : null,
    incomeChange:
      previous.income > 0
        ? (current.income - previous.income) / previous.income
        : null,
  };
}

export function getWeekdayDistribution(transactions, monthKey) {
  const days = Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    total: 0,
    count: 0,
  }));

  for (const transaction of filterByMonth(transactions, monthKey)) {
    if (transaction.type !== 'expense') continue;
    const day = days[getWeekdayIndex(transaction.date)];
    day.total += transaction.amount;
    day.count += 1;
  }

  return days;
}

export function getInsights(state, monthKey) {
  const transactions = filterByMonth(state.transactions, monthKey);
  const summary = summarize(transactions);
  const categoryById = new Map(
    state.categories.map((category) => [category.id, category])
  );
  const breakdown = getCategoryBreakdown(transactions, 'expense');
  const insights = [];

  if (breakdown.length > 0) {
    const top = breakdown[0];
    insights.push({
      id: 'top-category',
      tone: 'accent',
      category: categoryById.get(top.categoryId) ?? null,
      categoryId: top.categoryId,
      amount: top.total,
      share: top.share,
    });
  }

  const expenses = transactions.filter(
    (transaction) => transaction.type === 'expense'
  );

  if (expenses.length > 0) {
    const biggest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
    insights.push({
      id: 'biggest-expense',
      tone: 'violet',
      transaction: biggest,
      category: categoryById.get(biggest.categoryId) ?? null,
    });
  }

  const priciestDay = getPriciestDay(state.transactions, monthKey);

  if (priciestDay) {
    insights.push({
      id: 'priciest-day',
      tone: 'cyan',
      ...priciestDay,
    });
  }

  const weekdays = getWeekdayDistribution(state.transactions, monthKey);
  const busiest = [...weekdays].sort((a, b) => b.total - a.total)[0];

  if (busiest && busiest.total > 0) {
    insights.push({
      id: 'busiest-weekday',
      tone: 'cyan',
      weekday: busiest.weekday,
      amount: busiest.total,
      count: busiest.count,
    });
  }

  const risingCategory = getFastestGrowingCategory(
    state.transactions,
    monthKey
  );

  if (risingCategory) {
    insights.push({
      id: 'fastest-growing-category',
      tone: 'warning',
      category: categoryById.get(risingCategory.categoryId) ?? null,
      categoryId: risingCategory.categoryId,
      amount: risingCategory.total,
      previous: risingCategory.previous,
      delta: risingCategory.delta,
      change: risingCategory.change,
    });
  }

  const previousKey = shiftMonth(monthKey, -1);
  const previous = filterByMonth(state.transactions, previousKey);

  if (previous.length > 0 && transactions.length > 0) {
    const comparison = getMonthComparison(transactions, previous);
    insights.push({
      id: 'month-over-month',
      tone: comparison.expenseChange > 0 ? 'expense' : 'income',
      change: comparison.expenseChange,
      currentExpense: comparison.current.expense,
      previousExpense: comparison.previous.expense,
    });
  }

  if (summary.expense > 0) {
    insights.push({
      id: 'daily-average',
      tone: 'neutral',
      average: Math.round(summary.expense / getDaysInMonth(monthKey)),
    });
  }

  return insights;
}
