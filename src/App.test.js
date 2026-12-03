import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import App from './App';
import { getCurrentMonthKey, monthKeyFromDateKey } from './lib/dates';
import { createSeedState } from './lib/seed';
import { loadState, saveState } from './lib/storage';

jest.setTimeout(30000);

const FIND_OPTIONS = { timeout: 8000 };

beforeEach(() => {
  window.localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('renders the dashboard with summary, charts and navigation', async () => {
  render(<App />);

  expect(
    await screen.findByRole(
      'heading',
      { name: /finansal özet/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();
  expect(screen.getByText(/bu ayın bakiyesi ₺/i)).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Nakit akışı' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Kategori dağılımı' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Bütçe özeti' })
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole('link', { name: 'İşlemler' }).length
  ).toBeGreaterThan(0);
});

test('navigates between shell pages', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'İşlemler' })[0]);

  expect(
    await screen.findByRole(
      'heading',
      { name: /tüm işlemler/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Yeni işlem' })
  ).toBeInTheDocument();
  expect(screen.getByLabelText('İşlemlerde ara')).toBeInTheDocument();
});

test('creates, edits and deletes a budget from the budgets page', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'Bütçeler' })[0]);

  expect(
    await screen.findByRole(
      'heading',
      { name: /aylık bütçeler/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Genel bütçe durumu' })
  ).toBeInTheDocument();
  expect(screen.getByText('Toplam limit')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Yeni bütçe' }));

  const createDialog = await screen.findByRole('dialog');

  fireEvent.click(
    within(createDialog).getByRole('button', { name: 'Kira' })
  );
  expect(
    within(createDialog).getByText(/son 3 ay ortalaması/i)
  ).toBeInTheDocument();

  fireEvent.change(within(createDialog).getByLabelText('Aylık limit'), {
    target: { value: '3000' },
  });
  fireEvent.click(
    within(createDialog).getByRole('button', { name: 'Bütçe ekle' })
  );

  const kiraHeading = await screen.findByRole(
    'heading',
    { name: 'Kira' },
    FIND_OPTIONS
  );
  const kiraCard = kiraHeading.closest('.glass');

  fireEvent.click(within(kiraCard).getByRole('button', { name: 'Düzenle' }));

  const editDialog = await screen.findByRole('dialog');

  expect(
    within(editDialog).getByRole('heading', { name: 'Bütçeyi düzenle' })
  ).toBeInTheDocument();

  fireEvent.change(within(editDialog).getByLabelText('Aylık limit'), {
    target: { value: '3500' },
  });
  fireEvent.click(
    within(editDialog).getByRole('button', {
      name: 'Değişiklikleri kaydet',
    })
  );

  await waitFor(() => {
    const card = screen
      .getByRole('heading', { name: 'Kira' })
      .closest('.glass');

    expect(within(card).getByText(/3\.500,00.*limit/)).toBeInTheDocument();
  });

  fireEvent.click(
    screen.getByRole('button', { name: 'Kira bütçesini sil' })
  );

  const confirmDialog = await screen.findByRole('alertdialog');

  fireEvent.click(
    within(confirmDialog).getByRole('button', { name: 'Bütçeyi sil' })
  );

  await waitFor(() =>
    expect(
      screen.queryByRole('heading', { name: 'Kira' })
    ).not.toBeInTheDocument()
  );
}, 20000);

test('shows the budgets empty state when no budgets exist', async () => {
  const state = createSeedState();
  state.budgets = [];
  saveState(state);
  window.history.pushState({}, '', '/budgets');

  render(<App />);

  expect(
    await screen.findByRole(
      'button',
      { name: /bütçeni oluştur/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();
  expect(
    screen.getByText(/kategorilerine aylık limit koyarak/i)
  ).toBeInTheDocument();
}, 20000);

test('shows the dashboard empty state when the selected month has no data', async () => {
  const state = createSeedState();
  const currentMonth = getCurrentMonthKey();

  state.transactions = state.transactions.filter(
    (transaction) => monthKeyFromDateKey(transaction.date) !== currentMonth
  );
  saveState(state);

  render(<App />);

  expect(
    await screen.findByText(
      /bu ay henüz bir hareket yok/i,
      {},
      FIND_OPTIONS
    )
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /işlemini ekle/i })
  ).toBeInTheDocument();
});

test('renders the insights page with monthly analytics', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'Analiz' })[0]);

  expect(
    await screen.findByRole(
      'heading',
      { name: /paranın hikâyesi/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();

  expect(
    screen.getByRole('heading', { name: 'Ay karşılaştırması' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Kategori sıralaması' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Haftanın günleri' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Tasarruf trendi' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Öne çıkanlar' })
  ).toBeInTheDocument();
  expect(
    screen.getByText(/daha fazla harcadın|daha az harcadın|aynı seviyede/i)
  ).toBeInTheDocument();
}, 20000);

test('shows the insights empty state when there are no transactions', async () => {
  const state = createSeedState();
  state.transactions = [];
  saveState(state);
  window.history.pushState({}, '', '/insights');

  render(<App />);

  expect(
    await screen.findByText(/analiz için veri yok/i, {}, FIND_OPTIONS)
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /işlemini ekle/i })
  ).toBeInTheDocument();
}, 20000);

test('updates profile name and currency from settings', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'Ayarlar' })[0]);

  expect(
    await screen.findByRole(
      'heading',
      { name: /profil ve veri/i },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Görünen ad'), {
    target: { value: 'Deniz' },
  });
  fireEvent.click(screen.getByRole('button', { name: /USD/ }));
  fireEvent.click(
    screen.getByRole('button', { name: /değişiklikleri kaydet/i })
  );

  await waitFor(
    () => {
      const saved = loadState();
      expect(saved.state.settings.displayName).toBe('Deniz');
      expect(saved.state.settings.currency).toBe('USD');
    },
    { timeout: 4000 }
  );
}, 20000);

test('adds and deletes a custom category from settings', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'Ayarlar' })[0]);

  fireEvent.click(
    await screen.findByRole(
      'button',
      { name: /yeni kategori/i },
      FIND_OPTIONS
    )
  );

  const dialog = await screen.findByRole('dialog');

  fireEvent.change(within(dialog).getByLabelText('Kategori adı'), {
    target: { value: 'Kafe' },
  });
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Kategori ekle' })
  );

  expect(
    await screen.findByRole(
      'button',
      { name: 'Kafe kategorisini düzenle' },
      FIND_OPTIONS
    )
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('button', { name: 'Kafe kategorisini sil' })
  );

  const confirmDialog = await screen.findByRole('alertdialog');

  fireEvent.click(
    within(confirmDialog).getByRole('button', { name: 'Kategoriyi sil' })
  );

  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'Kafe kategorisini düzenle' })
    ).not.toBeInTheDocument()
  );
}, 20000);

test('requires typed confirmation before deleting all data', async () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('link', { name: 'Ayarlar' })[0]);

  fireEvent.click(
    await screen.findByRole(
      'button',
      { name: 'Tüm verileri sil' },
      FIND_OPTIONS
    )
  );

  const dialog = await screen.findByRole('alertdialog');
  const confirmButton = within(dialog).getByRole('button', {
    name: 'Tüm verileri sil',
  });

  expect(confirmButton).toBeDisabled();

  fireEvent.change(within(dialog).getByLabelText(/onaylamak için/i), {
    target: { value: 'SİL' },
  });
  expect(confirmButton).toBeEnabled();

  fireEvent.click(confirmButton);

  await waitFor(
    () => {
      const saved = loadState();
      expect(saved.state.transactions).toHaveLength(0);
      expect(saved.state.budgets).toHaveLength(0);
      expect(saved.state.categories).toHaveLength(15);
    },
    { timeout: 4000 }
  );
}, 20000);
