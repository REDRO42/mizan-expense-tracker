import Papa from 'papaparse';

const amountFormatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Filtrelenmiş işlemleri Türkçe başlıklı, noktalı virgül ayraçlı CSV'ye çevirir.
 * Tutarlar Excel'in Türkçe yerel ayarında sayı olarak okunabilsin diye
 * binlik nokta ve ondalık virgülle yazılır.
 */
export function buildTransactionsCsv(transactions, categories, { currency = 'TRY' } = {}) {
  const categoryById = new Map(
    categories.map((category) => [category.id, category])
  );

  const fields = ['Tarih', 'Tür', 'Kategori', `Tutar (${currency})`, 'Not'];
  const data = transactions.map((transaction) => [
    transaction.date,
    transaction.type === 'income' ? 'Gelir' : 'Gider',
    categoryById.get(transaction.categoryId)?.name ?? 'Kategorisiz',
    amountFormatter.format(transaction.amount / 100),
    transaction.note ?? '',
  ]);

  return Papa.unparse({ fields, data }, { delimiter: ';' });
}

export function downloadTransactionsCsv(
  transactions,
  categories,
  { filename = 'mizan-islemler.csv', currency = 'TRY' } = {}
) {
  const csv = buildTransactionsCsv(transactions, categories, { currency });
  const blob = new Blob([`\ufeff${csv}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
