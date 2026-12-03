import {
  formatDateLabel,
  formatFullDate,
  formatMonthLabel,
  formatMonthShortLabel,
  formatTime,
  getDaysInMonth,
  getGreeting,
  getLastMonths,
  getMonthKey,
  getWeekdayIndex,
  parseDateKey,
  shiftMonth,
  toDateKey,
} from './dates';

describe('date keys', () => {
  test('uses local date parts without UTC shifts', () => {
    const date = new Date(2026, 11, 1, 23, 30);

    expect(toDateKey(date)).toBe('2026-12-01');
    expect(getMonthKey(date)).toBe('2026-12');
    expect(parseDateKey('2026-12-01').getFullYear()).toBe(2026);
    expect(parseDateKey('2026-12-01').getMonth()).toBe(11);
    expect(parseDateKey('2026-12-01').getDate()).toBe(1);
  });
});

describe('month helpers', () => {
  test('shifts months across year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });

  test('returns the last months in ascending order', () => {
    expect(getLastMonths(3, new Date(2026, 11, 15))).toEqual([
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
  });

  test('handles leap years', () => {
    expect(getDaysInMonth('2026-02')).toBe(28);
    expect(getDaysInMonth('2024-02')).toBe(29);
  });
});

describe('labels', () => {
  test('formats Turkish month and date labels', () => {
    expect(formatMonthLabel('2026-12')).toBe('Aralık 2026');
    expect(formatMonthLabel('2026-12', { short: true })).toBe('Ara 2026');
    expect(formatDateLabel('2026-12-01')).toBe('1 Aralık 2026');
    expect(formatDateLabel('2026-12-01', { short: true })).toBe('1 Ara');
    expect(formatMonthShortLabel('2026-12')).toBe('Ara');
    expect(formatMonthShortLabel('2026-09')).toBe('Eyl');
  });
});

describe('getWeekdayIndex', () => {
  test('uses Monday as the first day', () => {
    expect(getWeekdayIndex('2026-12-07')).toBe(0);
    expect(getWeekdayIndex('2026-12-01')).toBe(1);
    expect(getWeekdayIndex('2026-12-06')).toBe(6);
  });
});

describe('formatFullDate', () => {
  test('includes the Turkish weekday', () => {
    expect(formatFullDate(new Date(2026, 11, 1))).toBe('1 Aralık 2026 Salı');
  });
});

describe('formatTime', () => {
  test('formats a timestamp as Turkish HH:mm', () => {
    expect(formatTime(new Date(2026, 11, 1, 14, 5).toISOString())).toBe('14:05');
  });

  test('returns a dash for invalid values', () => {
    expect(formatTime('geçersiz')).toBe('—');
  });
});

describe('getGreeting', () => {
  test('changes with the time of day', () => {
    expect(getGreeting(new Date(2026, 11, 1, 8))).toBe('Günaydın');
    expect(getGreeting(new Date(2026, 11, 1, 14))).toBe('İyi günler');
    expect(getGreeting(new Date(2026, 11, 1, 21))).toBe('İyi akşamlar');
    expect(getGreeting(new Date(2026, 11, 1, 3))).toBe('İyi akşamlar');
  });
});
