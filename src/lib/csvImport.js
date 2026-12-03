import Papa from 'papaparse';
import {
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
} from '../data/categories';
import { parseAmountToMinor } from './format';
import { createId } from './id';
import { isValidDateKey } from './validation';

const MAX_AMOUNT = 100000000000;
const MAX_NOTE_LENGTH = 160;

export const CSV_IMPORT_FIELDS = [
  {
    key: 'date',
    label: 'Tarih',
    required: true,
    aliases: ['tarih', 'date', 'islem tarihi', 'transaction date'],
  },
  {
    key: 'type',
    label: 'Tür',
    required: true,
    aliases: ['tur', 'type', 'islem turu', 'transaction type'],
  },
  {
    key: 'category',
    label: 'Kategori',
    required: true,
    aliases: ['kategori', 'category', 'kategori adi', 'category name'],
  },
  {
    key: 'amount',
    label: 'Tutar',
    required: true,
    aliases: ['tutar', 'amount', 'miktar', 'value', 'price'],
  },
  {
    key: 'note',
    label: 'Not',
    required: false,
    aliases: ['not', 'note', 'notlar', 'aciklama', 'description'],
  },
];

const TYPE_ALIASES = {
  income: [
    'gelir',
    'income',
    'in',
    'credit',
    'alacak',
    'tahsilat',
    'plus',
    'arti',
  ],
  expense: [
    'gider',
    'expense',
    'out',
    'debit',
    'borc',
    'odeme',
    'minus',
    'eksi',
  ],
};

export function foldCsvText(value) {
  return String(value ?? '')
    .replace(/\uFEFF/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .toLocaleLowerCase('tr-TR')
    .trim();
}

function normalizeHeader(value) {
  return foldCsvText(value)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function detectDelimiter(text) {
  const firstLine = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .find((line) => line.trim().length > 0);

  if (!firstLine) return undefined;

  const counts = [
    { delimiter: ';', count: (firstLine.match(/;/g) ?? []).length },
    { delimiter: ',', count: (firstLine.match(/,/g) ?? []).length },
    { delimiter: '\t', count: (firstLine.match(/\t/g) ?? []).length },
  ].sort((a, b) => b.count - a.count);

  return counts[0].count > 0 ? counts[0].delimiter : undefined;
}

export function parseCsvText(text) {
  const cleanText = String(text ?? '').replace(/^\uFEFF/, '');

  if (!cleanText.trim()) {
    return {
      fields: [],
      records: [],
      errors: [{ message: 'Dosya boş görünüyor.' }],
    };
  }

  const parsed = Papa.parse(cleanText, {
    header: true,
    skipEmptyLines: 'greedy',
    delimiter: detectDelimiter(cleanText),
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  return {
    fields: (parsed.meta.fields ?? []).filter(Boolean),
    records: parsed.data,
    errors: parsed.errors,
  };
}

export function detectCsvMapping(fields) {
  const normalizedFields = fields.map((field) => ({
    field,
    normalized: normalizeHeader(field),
  }));

  return CSV_IMPORT_FIELDS.reduce((mapping, definition) => {
    const match = normalizedFields.find(({ normalized }) =>
      definition.aliases.some((alias) => {
        const normalizedAlias = normalizeHeader(alias);

        return (
          normalized === normalizedAlias ||
          normalized.startsWith(`${normalizedAlias} `) ||
          normalized.endsWith(` ${normalizedAlias}`)
        );
      })
    );

    mapping[definition.key] = match?.field ?? '';
    return mapping;
  }, {});
}

export function getMissingCsvMappings(mapping) {
  return CSV_IMPORT_FIELDS.filter(
    (definition) => definition.required && !mapping[definition.key]
  );
}

export function parseCsvDate(value) {
  const text = String(value ?? '').trim();

  if (!text) return null;

  const dateTimeMatch = text.match(/^(\d{4}-\d{2}-\d{2})[T\s].+/);

  if (dateTimeMatch && isValidDateKey(dateTimeMatch[1])) {
    return dateTimeMatch[1];
  }

  const yearFirst = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);

  if (yearFirst) {
    const candidate = `${yearFirst[1]}-${yearFirst[2].padStart(2, '0')}-${yearFirst[3].padStart(2, '0')}`;
    return isValidDateKey(candidate) ? candidate : null;
  }

  const dayFirst = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);

  if (dayFirst) {
    const candidate = `${dayFirst[3]}-${dayFirst[2].padStart(2, '0')}-${dayFirst[1].padStart(2, '0')}`;
    return isValidDateKey(candidate) ? candidate : null;
  }

  return null;
}

export function parseCsvType(value) {
  const normalized = foldCsvText(value);

  if (!normalized) return null;

  for (const [type, aliases] of Object.entries(TYPE_ALIASES)) {
    if (aliases.includes(normalized)) return type;
  }

  if (normalized.includes('gelir') || normalized.includes('income')) {
    return 'income';
  }

  if (normalized.includes('gider') || normalized.includes('expense')) {
    return 'expense';
  }

  return null;
}

function parseCsvAmount(value) {
  const amount = parseAmountToMinor(String(value ?? '').trim());

  if (amount === null || amount <= 0) return null;
  if (amount > MAX_AMOUNT) return { tooLarge: true };

  return amount;
}

function findCategory(categoryMaps, categoryValue, type) {
  const text = String(categoryValue ?? '').trim();

  if (!text) return { category: null, reason: 'missing' };

  const byId = categoryMaps.byId.get(text);

  if (byId) {
    return byId.type === type
      ? { category: byId, reason: null }
      : { category: byId, reason: 'type-mismatch' };
  }

  const normalized = foldCsvText(text);
  const matches = categoryMaps.byName.get(normalized) ?? [];
  const exact = matches.find((category) => category.type === type);

  if (exact) {
    return { category: exact, reason: null };
  }

  if (matches.length > 0) {
    return { category: matches[0], reason: 'type-mismatch' };
  }

  return { category: null, reason: 'missing' };
}

function createCategoryMaps(categories) {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const byName = new Map();

  for (const category of categories) {
    const key = foldCsvText(category.name);
    const matches = byName.get(key) ?? [];
    matches.push(category);
    byName.set(key, matches);
  }

  return { byId, byName };
}

/**
 * Ham CSV satırlarını ve kullanıcı eşlemesini doğrulanmış işlem
 * önizlemesine dönüştürür. Hatalı satırlar içe aktarılmaz; uyarılı satırlar
 * "Diğer" kategorisine yönlendirilerek aktarılabilir.
 */
export function buildCsvImportPreview({
  records,
  mapping,
  categories,
  now = new Date(),
  createTransactionId = () => createId('tx'),
}) {
  const missing = getMissingCsvMappings(mapping);

  if (missing.length > 0) {
    return {
      rows: [],
      mappingErrors: missing.map(
        (definition) => `${definition.label} sütununu seçin.`
      ),
      summary: {
        total: records.length,
        importable: 0,
        valid: 0,
        warning: 0,
        error: records.length,
      },
    };
  }

  const timestamp = now.toISOString();
  const categoryMaps = createCategoryMaps(categories);
  const fallbackByType = {
    expense:
      categoryMaps.byId.get(EXPENSE_FALLBACK_CATEGORY_ID) ??
      categories.find((category) => category.type === 'expense') ??
      null,
    income:
      categoryMaps.byId.get(INCOME_FALLBACK_CATEGORY_ID) ??
      categories.find((category) => category.type === 'income') ??
      null,
  };

  const rows = records.map((record, index) => {
    const errors = [];
    const warnings = [];
    const date = parseCsvDate(record[mapping.date]);
    const type = parseCsvType(record[mapping.type]);
    const amount = parseCsvAmount(record[mapping.amount]);
    let categoryName = String(record[mapping.category] ?? '').trim();
    let note = mapping.note ? String(record[mapping.note] ?? '').trim() : '';

    if (!date) {
      errors.push('Tarih okunamadı. Beklenen biçim: YYYY-MM-DD veya GG.AA.YYYY.');
    }

    if (!type) {
      errors.push('Tür okunamadı. Gelir/Gider veya income/expense kullanın.');
    }

    if (amount === null || typeof amount === 'object') {
      errors.push(
        amount !== null && typeof amount === 'object'
          ? 'Tutar çok büyük.'
          : 'Tutar sıfırdan büyük geçerli bir sayı olmalı.'
      );
    }

    if (note.length > MAX_NOTE_LENGTH) {
      note = note.slice(0, MAX_NOTE_LENGTH);
      warnings.push(
        `Not ${MAX_NOTE_LENGTH} karaktere kısaltıldı.`
      );
    }

    let category = null;

    if (type) {
      const match = findCategory(categoryMaps, categoryName, type);

      if (match.category && match.reason !== 'type-mismatch') {
        category = match.category;
      } else {
        category = fallbackByType[type];
        const fallbackName = category?.name ?? 'Diğer';

        if (match.reason === 'type-mismatch') {
          warnings.push(
            `“${categoryName}” kategorisi ${type === 'income' ? 'gelir' : 'gider'} türüyle uyuşmuyor; “${fallbackName}” kategorisine aktarılacak.`
          );
        } else if (!categoryName) {
          warnings.push(
            `Kategori belirtilmemiş; “${fallbackName}” kategorisine aktarılacak.`
          );
        } else {
          warnings.push(
            `“${categoryName}” kategorisi bulunamadı; “${fallbackName}” kategorisine aktarılacak.`
          );
        }
      }
    }

    if (!category && type) {
      errors.push('Bu tür için kullanılabilir bir kategori bulunamadı.');
    }

    if (errors.length > 0) {
      return {
        rowNumber: index + 2,
        date: date ?? String(record[mapping.date] ?? '').trim(),
        type,
        amount: typeof amount === 'number' ? amount : null,
        categoryName,
        note,
        status: 'error',
        errors,
        warnings,
        transaction: null,
      };
    }

    categoryName = category.name;

    return {
      rowNumber: index + 2,
      date,
      type,
      amount,
      categoryName,
      note,
      status: warnings.length > 0 ? 'warning' : 'valid',
      errors,
      warnings,
      transaction: {
        id: createTransactionId(),
        type,
        amount,
        categoryId: category.id,
        date,
        note,
        createdAt: timestamp,
        updatedAt: timestamp,
      },
    };
  });

  const valid = rows.filter((row) => row.status === 'valid').length;
  const warning = rows.filter((row) => row.status === 'warning').length;
  const error = rows.filter((row) => row.status === 'error').length;

  return {
    rows,
    mappingErrors: [],
    summary: {
      total: rows.length,
      importable: valid + warning,
      valid,
      warning,
      error,
    },
  };
}
