import { createSeedState } from './seed';

const fixedNow = new Date(2026, 11, 15, 12, 0, 0);

describe('createSeedState', () => {
  test('creates a valid three-month demo dataset', () => {
    const state = createSeedState({ now: fixedNow });

    expect(state.version).toBe(1);
    expect(state.categories.length).toBeGreaterThan(0);
    expect(state.budgets).toHaveLength(6);
    expect(state.settings.displayName).toBe('Esen');
    expect(state.transactions.length).toBeGreaterThan(20);
  });

  test('includes current and previous months without future dates', () => {
    const state = createSeedState({ now: fixedNow });
    const currentMonth = state.transactions.filter((item) =>
      item.date.startsWith('2026-12')
    );

    expect(currentMonth.length).toBeGreaterThan(0);
    expect(currentMonth.every((item) => item.date <= '2026-12-15')).toBe(true);
    expect(state.transactions.some((item) => item.date.startsWith('2026-10'))).toBe(true);
    expect(state.transactions.some((item) => item.date.startsWith('2026-11'))).toBe(true);
  });

  test('is deterministic for a fixed date', () => {
    expect(createSeedState({ now: fixedNow })).toEqual(
      createSeedState({ now: fixedNow })
    );
  });

  test('sorts transactions newest first', () => {
    const state = createSeedState({ now: fixedNow });
    const dates = state.transactions.map((item) => item.date);
    const sorted = [...dates].sort((a, b) => b.localeCompare(a));

    expect(dates).toEqual(sorted);
  });
});
