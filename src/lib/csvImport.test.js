import { buildTransactionsCsv } from './csv';
import {
  buildCsvImportPreview,
  detectCsvMapping,
  parseCsvDate,
  parseCsvText,
  parseCsvType,
} from './csvImport';
import { createSeedState } from './seed';

const fixedNow = new Date(2026, 11, 15, 12, 0, 0);
const state = createSeedState({ now: fixedNow });

describe('CSV import helpers', () => {
  test('detects Turkish and English header aliases', () => {
    expect(
      detectCsvMapping(['Tarih', 'Tür', 'Kategori', 'Tutar (TRY)', 'Not'])
    ).toEqual({
      date: 'Tarih',
      type: 'Tür',
      category: 'Kategori',
      amount: 'Tutar (TRY)',
      note: 'Not',
    });

    expect(
      detectCsvMapping(['Date', 'Type', 'Category', 'Amount', 'Description'])
    ).toEqual({
      date: 'Date',
      type: 'Type',
      category: 'Category',
      amount: 'Amount',
      note: 'Description',
    });
  });

  test('parses semicolon and comma files, including BOM headers', () => {
    const semicolon = parseCsvText(
      '\uFEFFTarih;Tür;Kategori;Tutar (TRY);Not\n2026-12-01;Gider;Market;1.249,50;Haftalık market'
    );

    expect(semicolon.fields).toEqual([
      'Tarih',
      'Tür',
      'Kategori',
      'Tutar (TRY)',
      'Not',
    ]);
    expect(semicolon.records).toHaveLength(1);

    const comma = parseCsvText(
      'Date,Type,Category,Amount,Note\n2026-12-01,expense,Market,"1,249.50",Test'
    );

    expect(comma.records[0].Amount).toBe('1,249.50');
  });

  test('normalizes dates and transaction types', () => {
    expect(parseCsvDate('2026-12-01')).toBe('2026-12-01');
    expect(parseCsvDate('01.12.2026')).toBe('2026-12-01');
    expect(parseCsvDate('01/12/2026')).toBe('2026-12-01');
    expect(parseCsvDate('2026-12-01T10:30:00')).toBe('2026-12-01');
    expect(parseCsvDate('2026-13-01')).toBeNull();
    expect(parseCsvDate('dün')).toBeNull();

    expect(parseCsvType('Gelir')).toBe('income');
    expect(parseCsvType('gider')).toBe('expense');
    expect(parseCsvType('income')).toBe('income');
    expect(parseCsvType('expense')).toBe('expense');
    expect(parseCsvType('transfer')).toBeNull();
  });

  test('builds a preview with valid, warning and error rows', () => {
    const csv = [
      'Tarih;Tür;Kategori;Tutar (TRY);Not',
      '2026-12-01;Gider;Market;1.249,50;Haftalık market',
      '2026-12-02;Gelir;Bilinmeyen;85.000,00;Freelance',
      '2026-13-01;Gider;Market;50,00;Hatalı tarih',
      '2026-12-04;Gider;Market;abc;Hatalı tutar',
      '2026-12-05;Gider;Maaş;10,00;Tür uyuşmaz',
    ].join('\n');
    const parsed = parseCsvText(csv);
    const mapping = detectCsvMapping(parsed.fields);
    const preview = buildCsvImportPreview({
      records: parsed.records,
      mapping,
      categories: state.categories,
      now: fixedNow,
      createTransactionId: (() => {
        let index = 0;
        return () => `tx-${(index += 1)}`;
      })(),
    });

    expect(preview.summary).toEqual({
      total: 5,
      importable: 3,
      valid: 1,
      warning: 2,
      error: 2,
    });
    expect(preview.rows[0].transaction).toMatchObject({
      amount: 124950,
      categoryId: 'market',
      type: 'expense',
      date: '2026-12-01',
    });
    expect(preview.rows[1].transaction.categoryId).toBe('diger-gelir');
    expect(preview.rows[1].warnings[0]).toMatch(/bulunamadı/);
    expect(preview.rows[4].transaction.categoryId).toBe('diger');
    expect(preview.rows[4].warnings[0]).toMatch(/uyuşmuyor/);
    expect(preview.rows[2].status).toBe('error');
    expect(preview.rows[3].status).toBe('error');
    expect(preview.rows[3].errors[0]).toMatch(/geçerli bir sayı/);
  });

  test('reports amounts above the supported limit separately', () => {
    const csv = [
      'Tarih;Tür;Kategori;Tutar;Not',
      '2026-12-01;Gider;Market;2.000.000.000,00;Çok büyük',
    ].join('\n');
    const parsed = parseCsvText(csv);
    const preview = buildCsvImportPreview({
      records: parsed.records,
      mapping: detectCsvMapping(parsed.fields),
      categories: state.categories,
      now: fixedNow,
    });

    expect(preview.rows[0].status).toBe('error');
    expect(preview.rows[0].errors[0]).toMatch(/çok büyük/);
  });

  test('truncates long notes and reports the mapping gap', () => {
    const csv = [
      'Tarih;Tür;Kategori;Tutar;Not',
      `2026-12-01;Gider;Market;10,00;${'a'.repeat(180)}`,
    ].join('\n');
    const parsed = parseCsvText(csv);
    const mapping = detectCsvMapping(parsed.fields);
    const preview = buildCsvImportPreview({
      records: parsed.records,
      mapping,
      categories: state.categories,
      now: fixedNow,
      createTransactionId: () => 'tx-long',
    });

    expect(preview.rows[0].status).toBe('warning');
    expect(preview.rows[0].transaction.note).toHaveLength(160);
    expect(preview.rows[0].warnings[0]).toMatch(/kısaltıldı/);

    const missing = buildCsvImportPreview({
      records: parsed.records,
      mapping: { ...mapping, amount: '', category: '' },
      categories: state.categories,
    });

    expect(missing.rows).toEqual([]);
    expect(missing.mappingErrors).toEqual([
      'Kategori sütununu seçin.',
      'Tutar sütununu seçin.',
    ]);
  });

  test('round-trips the app CSV export', () => {
    const transactions = state.transactions.slice(0, 4);
    const csv = buildTransactionsCsv(transactions, state.categories);
    const parsed = parseCsvText(csv);
    const mapping = detectCsvMapping(parsed.fields);
    const preview = buildCsvImportPreview({
      records: parsed.records,
      mapping,
      categories: state.categories,
      now: fixedNow,
      createTransactionId: (() => {
        let index = 0;
        return () => `roundtrip-${(index += 1)}`;
      })(),
    });

    expect(preview.summary.error).toBe(0);
    expect(preview.summary.importable).toBe(transactions.length);
    expect(
      preview.rows.map((row) => ({
        date: row.transaction.date,
        type: row.transaction.type,
        amount: row.transaction.amount,
        categoryId: row.transaction.categoryId,
      }))
    ).toEqual(
      transactions.map((transaction) => ({
        date: transaction.date,
        type: transaction.type,
        amount: transaction.amount,
        categoryId: transaction.categoryId,
      }))
    );
  });
});
