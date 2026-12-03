import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import TransactionForm from './TransactionForm';

const categories = [
  {
    id: 'market',
    name: 'Market',
    icon: 'ShoppingBasket',
    color: '#34D399',
    type: 'expense',
    isSystem: true,
  },
  {
    id: 'yemek',
    name: 'Yemek',
    icon: 'UtensilsCrossed',
    color: '#FBBF24',
    type: 'expense',
    isSystem: true,
  },
  {
    id: 'maas',
    name: 'Maaş',
    icon: 'Wallet',
    color: '#34D399',
    type: 'income',
    isSystem: true,
  },
];

function renderForm(overrides = {}) {
  const onSubmit = jest.fn();
  const onCancel = jest.fn();

  render(
    <TransactionForm
      categories={categories}
      currency="TRY"
      defaultDate="2026-12-01"
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...overrides}
    />
  );

  return { onSubmit, onCancel };
}

test('requires an amount and a category', async () => {
  const { onSubmit } = renderForm();

  fireEvent.click(screen.getByRole('button', { name: 'İşlem ekle' }));

  expect(await screen.findByText('Tutar girin')).toBeInTheDocument();
  expect(await screen.findByText('Kategori seçin')).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test('submits a normalized transaction in minor units', async () => {
  const { onSubmit } = renderForm();

  fireEvent.change(screen.getByLabelText('Tutar'), {
    target: { value: '1.234,56' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Market' }));
  fireEvent.change(screen.getByLabelText('Not'), {
    target: { value: 'Haftalık market' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'İşlem ekle' }));

  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0][0]).toEqual({
    type: 'expense',
    amount: 123456,
    categoryId: 'market',
    date: '2026-12-01',
    note: 'Haftalık market',
  });
});

test('switches to income categories when the type changes', () => {
  renderForm();

  fireEvent.click(screen.getByRole('button', { name: 'Gelir' }));

  expect(screen.getByRole('button', { name: 'Maaş' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Market' })).not.toBeInTheDocument();
});

test('prefills an existing transaction for editing', () => {
  renderForm({
    transaction: {
      id: 'tx-1',
      type: 'expense',
      amount: 124950,
      categoryId: 'yemek',
      date: '2026-11-28',
      note: 'Öğle yemeği',
    },
  });

  expect(screen.getByLabelText('Tutar')).toHaveValue('1.249,50');
  expect(screen.getByLabelText('Tarih')).toHaveValue('2026-11-28');
  expect(screen.getByLabelText('Not')).toHaveValue('Öğle yemeği');
  expect(screen.getByRole('button', { name: 'Yemek' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(
    screen.getByRole('button', { name: 'Değişiklikleri kaydet' })
  ).toBeInTheDocument();
});
