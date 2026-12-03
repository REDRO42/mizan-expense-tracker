import { createSeedState } from './seed';
import { clearState, loadState, saveState, STORAGE_KEY } from './storage';

const fixedNow = new Date(2026, 11, 15, 12, 0, 0);

beforeEach(() => {
  window.localStorage.clear();
});

describe('loadState', () => {
  test('returns empty when storage has no data', () => {
    expect(loadState()).toMatchObject({ state: null, status: 'empty' });
  });

  test('returns invalid for malformed JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-json');
    expect(loadState()).toMatchObject({
      state: null,
      status: 'invalid',
      reason: 'json',
    });
  });

  test('returns invalid when the schema does not match', () => {
    const state = createSeedState({ now: fixedNow });
    state.transactions[0].amount = -1;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    expect(loadState()).toMatchObject({
      state: null,
      status: 'invalid',
      reason: 'schema',
    });
  });
});

describe('saveState', () => {
  test('persists and reloads a valid state', () => {
    const state = createSeedState({ now: fixedNow });

    expect(saveState(state)).toBe(true);
    expect(loadState()).toMatchObject({ status: 'ok', state });
  });

  test('rejects invalid state', () => {
    const state = createSeedState({ now: fixedNow });
    state.categories = [];

    expect(saveState(state)).toBe(false);
    expect(loadState().status).toBe('empty');
  });
});

describe('clearState', () => {
  test('removes persisted data', () => {
    saveState(createSeedState({ now: fixedNow }));
    expect(clearState()).toBe(true);
    expect(loadState().status).toBe('empty');
  });
});
