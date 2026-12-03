import { createSeedState } from '../lib/seed';
import { expenseReducer } from './expenseReducer';

const fixedNow = new Date(2026, 11, 15, 12, 0, 0);
const baseState = createSeedState({ now: fixedNow });

describe('expenseReducer', () => {
  test('imports transactions in bulk without duplicating ids', () => {
    const existing = baseState.transactions[0];
    const incoming = {
      id: 'imported-1',
      type: 'expense',
      amount: 5000,
      categoryId: 'market',
      date: '2026-12-02',
      note: 'İçe aktarıldı',
      createdAt: fixedNow.toISOString(),
      updatedAt: fixedNow.toISOString(),
    };

    const next = expenseReducer(baseState, {
      type: 'IMPORT_TRANSACTIONS',
      payload: [existing, incoming],
    });

    expect(next.transactions).toHaveLength(baseState.transactions.length + 1);
    expect(next.transactions[0]).toEqual(incoming);
  });

  test('deletes a category and moves its transactions to the fallback', () => {
    const marketTransactions = baseState.transactions.filter(
      (transaction) => transaction.categoryId === 'market'
    );

    const next = expenseReducer(baseState, {
      type: 'DELETE_CATEGORY',
      payload: {
        id: 'market',
        fallbackCategoryId: 'diger',
        updatedAt: fixedNow.toISOString(),
      },
    });

    expect(next.categories.some((category) => category.id === 'market')).toBe(
      false
    );
    expect(next.budgets.some((budget) => budget.categoryId === 'market')).toBe(
      false
    );
    expect(
      next.transactions
        .filter((transaction) => transaction.categoryId === 'diger')
        .length
    ).toBeGreaterThanOrEqual(marketTransactions.length);
  });

  test('protects the fallback categories from deletion', () => {
    const next = expenseReducer(baseState, {
      type: 'DELETE_CATEGORY',
      payload: { id: 'diger', fallbackCategoryId: 'diger' },
    });

    expect(next).toBe(baseState);
  });

  test('updates settings without touching other state', () => {
    const next = expenseReducer(baseState, {
      type: 'UPDATE_SETTINGS',
      payload: { displayName: 'Deniz', currency: 'USD' },
    });

    expect(next.settings).toMatchObject({
      displayName: 'Deniz',
      currency: 'USD',
      locale: 'tr-TR',
    });
    expect(next.transactions).toBe(baseState.transactions);
  });
});
