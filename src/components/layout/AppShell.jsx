import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Toaster, toast } from 'sonner';
import { useExpenses } from '../../hooks/useExpenses';
import TransactionDialog from '../transactions/TransactionDialog';
import MobileFab from './MobileFab';
import MobileNav from './MobileNav';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const PAGE_TITLES = {
  '/': 'Genel Bakış',
  '/transactions': 'İşlemler',
  '/budgets': 'Bütçeler',
  '/insights': 'Analiz',
  '/settings': 'Ayarlar',
};

export default function AppShell({ children }) {
  const { pathname } = useLocation();
  const { storageNotice, dismissStorageNotice } = useExpenses();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const pageTitle = PAGE_TITLES[pathname];
    document.title = pageTitle
      ? `${pageTitle} · Mizan`
      : 'Mizan — Kişisel Finans Paneli';
  }, [pathname]);

  useEffect(() => {
    if (!storageNotice) return;

    const isLoadError = storageNotice === 'load-error';

    toast.error(
      isLoadError ? 'Kayıtlı veriler okunamadı' : 'Değişiklikler kaydedilemedi',
      {
        id: 'storage-notice',
        description: isLoadError
          ? 'Bozuk kayıtlar atlandı ve örnek veriler yüklendi.'
          : 'Tarayıcı depolaması dolu veya gizli mod açık olabilir.',
        duration: 12000,
        onDismiss: dismissStorageNotice,
        onAutoClose: dismissStorageNotice,
      }
    );
  }, [storageNotice, dismissStorageNotice]);

  return (
    <div className="relative min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-elevated focus:px-4 focus:py-2 focus:text-sm focus:text-ink focus:ring-2 focus:ring-accent"
      >
        İçeriğe geç
      </a>

      <Sidebar />

      <div className="md:pl-[76px] xl:pl-[248px]">
        <Topbar />

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-6 outline-none sm:px-6 md:pb-14 xl:px-8 xl:pt-8"
        >
          {children}
        </main>

        <footer className="mx-auto hidden w-full max-w-[1440px] items-center justify-between gap-4 px-8 pb-8 text-[10px] text-faint md:flex">
          <span>Mizan · Paranın net görünümü</span>
          <span>Verilerin yalnızca bu tarayıcıda saklanır.</span>
        </footer>
      </div>

      <MobileNav />
      <MobileFab />
      <TransactionDialog />

      <Toaster
        position="bottom-right"
        theme="dark"
        closeButton
        offset={20}
        mobileOffset={{ bottom: 84, right: 16 }}
        toastOptions={{
          classNames: {
            toast:
              '!rounded-2xl !border !border-white/10 !bg-elevated/95 !text-ink !shadow-[0_24px_70px_rgba(0,0,0,0.55)] !backdrop-blur-2xl',
            title: '!text-sm !font-semibold !tracking-tight',
            description: '!text-[11px] !leading-relaxed !text-muted',
            actionButton:
              '!rounded-lg !bg-accent !px-3 !text-[11px] !font-semibold !text-[#04120D]',
            cancelButton:
              '!rounded-lg !bg-white/10 !text-[11px] !font-medium !text-ink',
            closeButton: '!border-white/10 !bg-elevated !text-muted',
          },
        }}
      />
    </div>
  );
}
