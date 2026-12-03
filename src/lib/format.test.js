import {
  formatAmountInput,
  formatCurrency,
  formatPercent,
  formatSignedCurrency,
  getCurrencySymbol,
  parseAmountToMinor,
} from './format';

describe('parseAmountToMinor', () => {
  test.each([
    ['1.249,50', 124950],
    ['1249.50', 124950],
    ['1,249.50', 124950],
    ['₺ 1.249,50', 124950],
    ['12,5', 1250],
    ['0,50', 50],
    ['0', 0],
    ['1.249', 124900],
    ['abc', null],
    ['', null],
    [null, null],
  ])('parses %p as %p kuruş', (input, expected) => {
    expect(parseAmountToMinor(input)).toBe(expected);
  });
});

describe('formatCurrency', () => {
  test('formats minor units as Turkish lira', () => {
    expect(formatCurrency(124950)).toBe('₺1.249,50');
  });

  test('supports compact formatting', () => {
    expect(formatCurrency(1249500, { compact: true })).toBe('₺12,5\u00A0B');
  });

  test('supports other currencies', () => {
    expect(formatCurrency(124950, { currency: 'USD' })).toBe('$1.249,50');
  });
});

describe('formatSignedCurrency', () => {
  test('prefixes income and expense signs', () => {
    expect(formatSignedCurrency(124950, 'income')).toBe('+₺1.249,50');
    expect(formatSignedCurrency(124950, 'expense')).toBe('−₺1.249,50');
  });
});

describe('formatAmountInput', () => {
  test('formats minor units for the amount field', () => {
    expect(formatAmountInput(124950)).toBe('1.249,50');
    expect(formatAmountInput(50)).toBe('0,50');
  });
});

describe('getCurrencySymbol', () => {
  test('maps supported currencies to symbols', () => {
    expect(getCurrencySymbol('TRY')).toBe('₺');
    expect(getCurrencySymbol('USD')).toBe('$');
    expect(getCurrencySymbol('EUR')).toBe('€');
  });
});

describe('formatPercent', () => {
  test('formats ratios as Turkish percentages', () => {
    expect(formatPercent(0.1234)).toBe('%12,3');
    expect(formatPercent(1)).toBe('%100');
  });

  test('returns a dash for missing values', () => {
    expect(formatPercent(null)).toBe('—');
  });
});
