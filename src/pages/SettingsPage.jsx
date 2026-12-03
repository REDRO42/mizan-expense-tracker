import { useState } from 'react';
import { toast } from 'sonner';
import AboutCard from '../components/settings/AboutCard';
import CategoryDialog from '../components/settings/CategoryDialog';
import CategoryManager from '../components/settings/CategoryManager';
import CsvImportDialog from '../components/settings/CsvImportDialog';
import DataManagementCard from '../components/settings/DataManagementCard';
import DeleteAllDialog from '../components/settings/DeleteAllDialog';
import JsonImportDialog from '../components/settings/JsonImportDialog';
import ProfileCard from '../components/settings/ProfileCard';
import StorageCard from '../components/settings/StorageCard';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import {
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
} from '../data/categories';
import { useExpenses } from '../hooks/useExpenses';
import { downloadJsonBackup, parseBackupText } from '../lib/backup';
import { downloadTransactionsCsv } from '../lib/csv';
import { parseCsvText } from '../lib/csvImport';
import { toDateKey } from '../lib/dates';

const APP_VERSION = '0.1.0';
const MAX_IMPORT_SIZE = 5 * 1024 * 1024;

async function readImportFile(file) {
  if (!file) return null;

  if (file.size > MAX_IMPORT_SIZE) {
    toast.error('Dosya çok büyük', {
      description: 'İçe aktarma dosyası en fazla 5 MB olabilir.',
    });
    return null;
  }

  try {
    if (typeof file.text === 'function') {
      return await file.text();
    }

    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  } catch {
    toast.error('Dosya okunamadı', {
      description: 'Dosyaya erişilemedi. Tekrar deneyebilirsin.',
    });
    return null;
  }
}

export default function SettingsPage() {
  const {
    state,
    settings,
    transactions,
    categories,
    budgets,
    updateSettings,
    addCategory,
    updateCategory,
    deleteCategory,
    importState,
    importTransactions,
    resetData,
    clearAllData,
  } = useExpenses();

  const [categoryDialog, setCategoryDialog] = useState({
    open: false,
    category: null,
    defaultType: 'expense',
  });
  const [pendingCategoryDelete, setPendingCategoryDelete] = useState(null);
  const [jsonDialog, setJsonDialog] = useState({
    open: false,
    fileName: '',
    result: null,
  });
  const [csvDialog, setCsvDialog] = useState({
    open: false,
    fileName: '',
    parsedData: null,
  });
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const getFallbackName = (type) => {
    const fallbackId =
      type === 'income'
        ? INCOME_FALLBACK_CATEGORY_ID
        : EXPENSE_FALLBACK_CATEGORY_ID;

    return (
      categories.find((category) => category.id === fallbackId)?.name ??
      (type === 'income' ? 'Diğer Gelir' : 'Diğer')
    );
  };

  const openNewCategory = (type) => {
    setCategoryDialog({ open: true, category: null, defaultType: type });
  };

  const openEditCategory = (category) => {
    setCategoryDialog({
      open: true,
      category,
      defaultType: category.type,
    });
  };

  const closeCategoryDialog = () => {
    setCategoryDialog({ open: false, category: null, defaultType: 'expense' });
  };

  const handleProfileSave = (values) => {
    updateSettings(values);
    toast.success('Profil güncellendi', {
      description: `${values.displayName} · ${values.currency}`,
    });
  };

  const handleCategorySubmit = (values) => {
    const editingCategory = categoryDialog.category;

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: values.name,
        icon: values.icon,
        color: values.color,
      });
      toast.success('Kategori güncellendi', {
        description: `${values.name} artık işlem formunda bu görünümle yer alıyor.`,
      });
    } else {
      addCategory(values);
      toast.success('Kategori eklendi', {
        description: `${values.name} · ${
          values.type === 'income' ? 'gelir' : 'gider'
        } kategorisi oluşturuldu.`,
      });
    }

    closeCategoryDialog();
  };

  const handleCategoryDelete = () => {
    if (!pendingCategoryDelete) return;

    const category = pendingCategoryDelete;
    const usageCount = transactions.filter(
      (transaction) => transaction.categoryId === category.id
    ).length;
    const fallbackName = getFallbackName(category.type);
    const deleted = deleteCategory(category.id);

    setPendingCategoryDelete(null);

    if (!deleted) {
      toast.error('Kategori silinemedi', {
        description: 'Korumalı bir kategoriyi silmeye çalışıyorsun.',
      });
      return;
    }

    toast.success('Kategori silindi', {
      description:
        usageCount > 0
          ? `${usageCount} işlem “${fallbackName}” kategorisine taşındı.`
          : `${category.name} kategorisi kaldırıldı.`,
    });
  };

  const handleExportJson = () => {
    downloadJsonBackup(state);
    toast.success('JSON yedeği indirildi', {
      description: `${transactions.length} işlem, ${categories.length} kategori ve ${budgets.length} bütçe yedeklendi.`,
    });
  };

  const handleImportJson = async (file) => {
    const text = await readImportFile(file);
    if (text === null) return;

    setJsonDialog({
      open: true,
      fileName: file.name,
      result: parseBackupText(text),
    });
  };

  const handleConfirmJson = () => {
    if (!jsonDialog.result?.ok) return;

    const result = importState(jsonDialog.result.state);

    if (!result.ok) {
      toast.error('Yedek geri yüklenemedi', {
        description: 'Dosya doğrulaması geçemedi. Mevcut veriler korunuyor.',
      });
      return;
    }

    setJsonDialog({ open: false, fileName: '', result: null });
    toast.success('Yedek geri yüklendi', {
      description: `${result.state.transactions.length} işlem ve ${result.state.categories.length} kategori yüklendi.`,
    });
  };

  const handleExportCsv = () => {
    if (transactions.length === 0) return;

    downloadTransactionsCsv(transactions, categories, {
      filename: `mizan-islemler-${toDateKey(new Date())}.csv`,
      currency: settings.currency,
    });

    toast.success('CSV indirildi', {
      description: `${transactions.length} işlem dışa aktarıldı.`,
    });
  };

  const handleImportCsv = async (file) => {
    const text = await readImportFile(file);
    if (text === null) return;

    setCsvDialog({
      open: true,
      fileName: file.name,
      parsedData: parseCsvText(text),
    });
  };

  const handleConfirmCsv = (importedTransactions, summary) => {
    const result = importTransactions(importedTransactions);

    if (!result.ok) {
      toast.error('CSV içe aktarılamadı', {
        description: 'Satırlardan bazıları veri şemasıyla uyuşmuyor.',
      });
      return;
    }

    setCsvDialog({ open: false, fileName: '', parsedData: null });
    toast.success(`${result.count} işlem içe aktarıldı`, {
      description:
        summary.warning > 0
          ? `${summary.warning} satır uyarıyla eklendi; eşleşmeyen kategoriler “Diğer”e taşındı.`
          : 'Yeni kayıtlar mevcut işlemlere eklendi.',
    });
  };

  const handleRestoreSample = () => {
    const seed = resetData();
    setRestoreOpen(false);

    toast.success('Örnek veriler geri yüklendi', {
      description: `${seed.transactions.length} işlem ve ${seed.budgets.length} bütçe yüklendi.`,
    });
  };

  const handleDeleteAll = () => {
    clearAllData();
    setDeleteAllOpen(false);

    toast.success('Tüm veriler silindi', {
      description: 'Varsayılan kategorilerle temiz bir başlangıç yapabilirsin.',
    });
  };

  const pendingCategoryUsage = pendingCategoryDelete
    ? transactions.filter(
        (transaction) => transaction.categoryId === pendingCategoryDelete.id
      ).length
    : 0;
  const pendingFallbackName = pendingCategoryDelete
    ? getFallbackName(pendingCategoryDelete.type)
    : 'Diğer';

  return (
    <>
      <PageHeader
        eyebrow="Ayarlar"
        title="Profil ve veri"
        description="Profilini, kategorilerini ve bu tarayıcıda saklanan verini yönet."
        actions={
          <Badge variant="accent" dot>
            Yerel profil
          </Badge>
        }
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProfileCard settings={settings} onSave={handleProfileSave} />
        </div>

        <div className="lg:col-span-5">
          <StorageCard
            state={state}
            transactions={transactions}
            categories={categories}
            budgets={budgets}
          />
        </div>

        <div className="lg:col-span-7">
          <CategoryManager
            categories={categories}
            budgets={budgets}
            transactions={transactions}
            currency={settings.currency}
            onAdd={openNewCategory}
            onEdit={openEditCategory}
            onDelete={setPendingCategoryDelete}
          />
        </div>

        <div className="lg:col-span-5">
          <DataManagementCard
            transactionCount={transactions.length}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onExportCsv={handleExportCsv}
            onImportCsv={handleImportCsv}
            onRestoreSample={() => setRestoreOpen(true)}
            onDeleteAll={() => setDeleteAllOpen(true)}
          />
        </div>

        <div className="lg:col-span-12">
          <AboutCard version={APP_VERSION} />
        </div>
      </div>

      <CategoryDialog
        open={categoryDialog.open}
        onOpenChange={(open) => {
          if (!open) closeCategoryDialog();
        }}
        category={categoryDialog.category}
        categories={categories}
        defaultType={categoryDialog.defaultType}
        onSubmit={handleCategorySubmit}
      />

      <ConfirmDialog
        open={Boolean(pendingCategoryDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingCategoryDelete(null);
        }}
        title="Kategoriyi sil?"
        description={
          pendingCategoryDelete
            ? pendingCategoryUsage > 0
              ? `“${pendingCategoryDelete.name}” silinecek. ${pendingCategoryUsage} işlem “${pendingFallbackName}” kategorisine taşınacak; varsa bütçe limiti kaldırılacak.`
              : `“${pendingCategoryDelete.name}” kategorisi silinecek. Varsa bütçe limiti kaldırılacak.`
            : ''
        }
        confirmLabel="Kategoriyi sil"
        onConfirm={handleCategoryDelete}
      />

      <ConfirmDialog
        open={restoreOpen}
        onOpenChange={setRestoreOpen}
        title="Örnek verileri geri yükle"
        description="Mevcut işlemlerin, kategorilerin ve bütçelerin örnek veriyle değiştirilecek. Profil adın ve para birimin korunur. Devam etmek istiyor musun?"
        confirmLabel="Örnek veriyi yükle"
        onConfirm={handleRestoreSample}
      />

      <JsonImportDialog
        open={jsonDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setJsonDialog({ open: false, fileName: '', result: null });
          }
        }}
        fileName={jsonDialog.fileName}
        result={jsonDialog.result}
        onConfirm={handleConfirmJson}
      />

      <CsvImportDialog
        open={csvDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setCsvDialog({ open: false, fileName: '', parsedData: null });
          }
        }}
        fileName={csvDialog.fileName}
        parsedData={csvDialog.parsedData}
        categories={categories}
        currency={settings.currency}
        onConfirm={handleConfirmCsv}
      />

      <DeleteAllDialog
        open={deleteAllOpen}
        onOpenChange={setDeleteAllOpen}
        onConfirm={handleDeleteAll}
        transactionCount={transactions.length}
        budgetCount={budgets.length}
      />
    </>
  );
}
