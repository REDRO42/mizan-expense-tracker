const CURRENCY_SYMBOLS = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

function toAmount(amountMinor) {
  const value = Number(amountMinor);
  return Number.isFinite(value) ? value / 100 : 0;
}

export function formatCurrency(
  amountMinor,
  {
    currency = 'TRY',
    compact = false,
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  } = {}
) {
  const amount = toAmount(amountMinor);

  if (compact) {
    const formatted = new Intl.NumberFormat('tr-TR', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);

    return `${CURRENCY_SYMBOLS[currency] ?? currency}${formatted}`;
  }

  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount);
}

export function formatSignedCurrency(amountMinor, type, options) {
  const sign = type === 'income' ? '+' : '−';
  return `${sign}${formatCurrency(amountMinor, options)}`;
}

export function getCurrencySymbol(currency = 'TRY') {
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

/**
 * Form alanında gösterilecek tutarı "1.249,50" biçiminde üretir.
 */
export function formatAmountInput(amountMinor) {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(toAmount(amountMinor));
}

export function formatPercent(ratio, { maximumFractionDigits = 1 } = {}) {
  if (ratio === null || ratio === undefined || Number.isNaN(Number(ratio))) {
    return '—';
  }

  return new Intl.NumberFormat('tr-TR', {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(Number(ratio));
}

export function getInitials(name = '') {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase('tr-TR'))
    .join('');

  return initials || 'M';
}

/**
 * "1.249,50", "1249.50", "1,249.50", "₺1.249,50" gibi girişleri kuruşa çevirir.
 * Geçersiz girişte null döner.
 */
export function parseAmountToMinor(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    return Math.round(value * 100);
  }

  if (typeof value !== 'string') return null;

  let text = value.trim();
  if (!text) return null;

  text = text.replace(/[^\d.,-]/g, '');
  const negative = text.startsWith('-');
  text = text.replace(/-/g, '');

  if (!/\d/.test(text)) return null;

  const lastComma = text.lastIndexOf(',');
  const lastDot = text.lastIndexOf('.');
  let decimalSeparator = null;

  if (lastComma !== -1 && lastDot !== -1) {
    decimalSeparator = lastComma > lastDot ? ',' : '.';
  } else if (lastComma !== -1) {
    const decimals = text.length - lastComma - 1;
    decimalSeparator = decimals > 0 && decimals <= 2 ? ',' : null;
  } else if (lastDot !== -1) {
    const decimals = text.length - lastDot - 1;
    decimalSeparator = decimals > 0 && decimals <= 2 ? '.' : null;
  }

  let normalized;

  if (decimalSeparator) {
    const separatorIndex = text.lastIndexOf(decimalSeparator);
    const integerPart = text.slice(0, separatorIndex).replace(/[.,]/g, '');
    const decimalPart = text.slice(separatorIndex + 1).replace(/[.,]/g, '');
    normalized = `${integerPart || '0'}.${decimalPart}`;
  } else {
    normalized = text.replace(/[.,]/g, '');
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return null;

  const minor = Math.round(amount * 100);
  return negative ? -minor : minor;
}
