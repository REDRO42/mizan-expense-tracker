import { toDateKey } from './dates';
import { appStateSchema } from './validation';

export const BACKUP_APP = 'mizan';
export const BACKUP_FORMAT_VERSION = 1;

export function buildBackupDocument(state) {
  return {
    app: BACKUP_APP,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data: state,
  };
}

/**
 * Hem Mizan'ın meta bilgili yedek dosyasını hem de doğrudan state JSON'unu
 * kabul eder. Şema doğrulaması yapılmadan hiçbir veri uygulanmaz.
 */
export function parseBackupText(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return {
      ok: false,
      reason: 'empty',
      message: 'Yedek dosyası boş görünüyor.',
    };
  }

  let parsed;

  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      reason: 'json',
      message: 'Dosya geçerli bir JSON değil. Yedek dosyasının bozulmadığını kontrol et.',
    };
  }

  if (
    parsed &&
    typeof parsed === 'object' &&
    parsed.app === BACKUP_APP &&
    typeof parsed.formatVersion === 'number' &&
    parsed.formatVersion > BACKUP_FORMAT_VERSION
  ) {
    return {
      ok: false,
      reason: 'version',
      message:
        'Bu yedek daha yeni bir Mizan sürümüyle oluşturulmuş. Uygulamayı güncelleyip tekrar dene.',
    };
  }

  const candidate =
    parsed &&
    typeof parsed === 'object' &&
    parsed.app === BACKUP_APP &&
    parsed.data
      ? parsed.data
      : parsed;
  const result = appStateSchema.safeParse(candidate);

  if (!result.success) {
    return {
      ok: false,
      reason: 'schema',
      message: 'Dosya Mizan veri şemasıyla uyumlu değil.',
      issues: result.error.issues,
    };
  }

  return {
    ok: true,
    state: result.data,
    exportedAt:
      parsed && typeof parsed === 'object' && typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : null,
  };
}

export function getBackupSummary(state) {
  const dates = state.transactions
    .map((transaction) => transaction.date)
    .sort((a, b) => a.localeCompare(b));

  return {
    transactionCount: state.transactions.length,
    categoryCount: state.categories.length,
    budgetCount: state.budgets.length,
    displayName: state.settings.displayName,
    currency: state.settings.currency,
    firstDate: dates[0] ?? null,
    lastDate: dates[dates.length - 1] ?? null,
  };
}

export function downloadJsonBackup(
  state,
  { filename = `mizan-yedek-${toDateKey(new Date())}.json` } = {}
) {
  const backupDocument = buildBackupDocument(state);
  const blob = new Blob([JSON.stringify(backupDocument, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement('a');

  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  window.document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
