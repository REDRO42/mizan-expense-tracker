import {
  buildBackupDocument,
  getBackupSummary,
  parseBackupText,
} from './backup';
import { createSeedState } from './seed';

const fixedNow = new Date(2026, 11, 15, 12, 0, 0);
const state = createSeedState({ now: fixedNow });

describe('backup helpers', () => {
  test('builds a versioned document around the app state', () => {
    const document = buildBackupDocument(state);

    expect(document.app).toBe('mizan');
    expect(document.formatVersion).toBe(1);
    expect(document.exportedAt).toEqual(expect.any(String));
    expect(document.data).toEqual(state);
  });

  test('parses a versioned backup document', () => {
    const result = parseBackupText(
      JSON.stringify(buildBackupDocument(state))
    );

    expect(result.ok).toBe(true);
    expect(result.state).toEqual(state);
    expect(result.exportedAt).toEqual(expect.any(String));
  });

  test('accepts a raw state JSON for backwards compatibility', () => {
    const result = parseBackupText(JSON.stringify(state));

    expect(result.ok).toBe(true);
    expect(result.state).toEqual(state);
  });

  test('rejects empty, malformed and schema-invalid files', () => {
    expect(parseBackupText('')).toMatchObject({
      ok: false,
      reason: 'empty',
    });
    expect(parseBackupText('{not-json')).toMatchObject({
      ok: false,
      reason: 'json',
    });

    const invalid = { ...state, version: 99 };
    expect(parseBackupText(JSON.stringify(invalid))).toMatchObject({
      ok: false,
      reason: 'schema',
    });
  });

  test('rejects backups created by a newer format version', () => {
    const result = parseBackupText(
      JSON.stringify({
        ...buildBackupDocument(state),
        formatVersion: 2,
      })
    );

    expect(result).toMatchObject({
      ok: false,
      reason: 'version',
    });
    expect(result.message).toMatch(/daha yeni/);
  });

  test('summarizes transaction counts, dates and profile', () => {
    const summary = getBackupSummary(state);

    expect(summary.transactionCount).toBe(state.transactions.length);
    expect(summary.categoryCount).toBe(state.categories.length);
    expect(summary.budgetCount).toBe(state.budgets.length);
    expect(summary.displayName).toBe('Esen');
    expect(summary.currency).toBe('TRY');
    expect(summary.firstDate).toBe(
      [...state.transactions].map((item) => item.date).sort()[0]
    );
    expect(summary.lastDate).toBe(
      [...state.transactions].map((item) => item.date).sort().at(-1)
    );
  });
});
