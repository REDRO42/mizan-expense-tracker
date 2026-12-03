import { addMonths, endOfMonth, isToday, isYesterday } from 'date-fns';

const monthLongFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'long',
  year: 'numeric',
});

const monthShortFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'short',
  year: 'numeric',
});

const monthOnlyFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'short',
});

const dateLongFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dateShortFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
});

const dayFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  weekday: 'long',
});

const fullDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  weekday: 'long',
});

const timeFormatter = new Intl.DateTimeFormat('tr-TR', {
  hour: '2-digit',
  minute: '2-digit',
});

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthKeyFromDateKey(dateKey) {
  return dateKey.slice(0, 7);
}

export function getCurrentMonthKey() {
  return getMonthKey(new Date());
}

export function shiftMonth(monthKey, delta) {
  const date = parseDateKey(`${monthKey}-01`);
  return getMonthKey(addMonths(date, delta));
}

export function getLastMonths(count, endDate = new Date()) {
  const months = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    months.push(getMonthKey(addMonths(endDate, -index)));
  }

  return months;
}

export function getMonthRange(monthKey) {
  const start = parseDateKey(`${monthKey}-01`);
  return { start, end: endOfMonth(start) };
}

export function getDaysInMonth(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

export function formatMonthLabel(monthKey, { short = false } = {}) {
  const date = parseDateKey(`${monthKey}-01`);
  return (short ? monthShortFormatter : monthLongFormatter).format(date);
}

export function formatMonthShortLabel(monthKey) {
  return monthOnlyFormatter.format(parseDateKey(`${monthKey}-01`));
}

export function formatDateLabel(dateKey, { short = false } = {}) {
  const date = parseDateKey(dateKey);
  return (short ? dateShortFormatter : dateLongFormatter).format(date);
}

export function formatDayLabel(dateKey) {
  const date = parseDateKey(dateKey);

  if (isToday(date)) return 'Bugün';
  if (isYesterday(date)) return 'Dün';

  return dayFormatter.format(date);
}

export function getWeekdayIndex(dateKey) {
  return (parseDateKey(dateKey).getDay() + 6) % 7;
}

export function formatFullDate(date = new Date()) {
  return fullDateFormatter.format(date);
}

export function formatTime(value) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return timeFormatter.format(date);
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 11) return 'Günaydın';
  if (hour >= 11 && hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}
