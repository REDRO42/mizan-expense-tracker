import { Plus } from 'lucide-react';
import { useLocation } from 'react-router';
import { useExpenses } from '../../hooks/useExpenses';

// Ayarlar form alanlarını, işlemler ise kendi "Yeni işlem" butonunu içerir;
// yüzen buton bu ekranlarda içeriğin üstüne binmesin.
const HIDDEN_ROUTES = new Set(['/settings', '/transactions']);

export default function MobileFab() {
  const { openTransactionForm } = useExpenses();
  const { pathname } = useLocation();

  if (HIDDEN_ROUTES.has(pathname)) return null;

  return (
    <button
      type="button"
      aria-label="Yeni işlem ekle"
      onClick={() => openTransactionForm()}
      className="fixed bottom-[calc(80px+env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent-gradient text-[#04120D] shadow-[0_14px_40px_rgba(52,211,153,0.35)] transition-transform active:scale-95 md:hidden"
    >
      <Plus size={24} strokeWidth={2.5} />
    </button>
  );
}
