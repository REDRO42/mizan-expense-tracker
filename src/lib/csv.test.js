import Papa from 'papaparse';
import { buildTransactionsCsv } from './csv';

const categories = [
  { id: 'market', name: 'Market', type: 'expense' },
  { id: 'maas', name: 'Maaş', type: 'income' },
];

const transactions = [
  {
    id: 'a',
    type: 'expense',
    amount: 124950,
    categoryId: 'market',
    date: '2026-12-01',
    note: 'Haftalık market',
  },
  {
    id: 'b',
    type: 'income',
    amount: 8500000,
    categoryId: 'maas',
    date: '2026-12-01',
    note: 'Özel; "alıntı" ve\nyeni satır',
  },
  {
    id: 'c',
    type: 'expense',
    amount: 5000,
    categoryId: 'bilinmeyen',
    date: '2026-12-02',
    note: '',
  },
];

function parseCsv(csv) {
  return Papa.parse(csv, { delimiter: ';', header: true });
}

describe('buildTransactionsCsv', () => {
  test('writes Turkish headers, signed labels and formatted amounts', () => {
    const parsed = parseCsv(buildTransactionsCsv(transactions, categories));

    expect(parsed.errors).toEqual([]);
    expect(parsed.meta.fields).toEqual([
      'Tarih',
      'Tür',
      'Kategori',
      'Tutar (TRY)',
      'Not',
    ]);
    expect(parsed.data[0]).toEqual({
      Tarih: '2026-12-01',
      Tür: 'Gider',
      Kategori: 'Market',
      'Tutar (TRY)': '1.249,50',
      Not: 'Haftalık market',
    });
    expect(parsed.data[1].Tür).toBe('Gelir');
    expect(parsed.data[1]['Tutar (TRY)']).toBe('85.000,00');
  });

  test('round-trips notes with delimiters, quotes and newlines', () => {
    const parsed = parseCsv(buildTransactionsCsv(transactions, categories));

    expect(parsed.data[1].Not).toBe('Özel; "alıntı" ve\nyeni satır');
  });

  test('falls back to a generic category name and uses the given currency', () => {
    const parsed = parseCsv(
      buildTransactionsCsv(transactions, categories, { currency: 'USD' })
    );

    expect(parsed.meta.fields).toContain('Tutar (USD)');
    expect(parsed.data[2].Kategori).toBe('Kategorisiz');
    expect(parsed.data[2].Not).toBe('');
  });
});
