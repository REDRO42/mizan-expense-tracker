import { useRef } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Card } from '../ui/Card';

export default function DataManagementCard({
  transactionCount,
  onExportJson,
  onImportJson,
  onExportCsv,
  onImportCsv,
  onRestoreSample,
  onDeleteAll,
}) {
  const jsonInputRef = useRef(null);
  const csvInputRef = useRef(null);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Veri yönetimi
            </h2>
            <Badge variant="cyan">JSON · CSV</Badge>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Yedek al, başka bir tarayıcıya taşı veya mevcut verini sıfırla.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 sm:flex-row sm:items-center">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/15 bg-accent/[0.06] text-accent">
            <FileJson size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink">JSON yedeği</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
              Tüm işlem, kategori, bütçe ve profil verisini taşır.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" size="sm" onClick={onExportJson}>
              <Download size={12} />
              <span className="sr-only">JSON yedeğini</span>
              İndir
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => jsonInputRef.current?.click()}
            >
              <Upload size={12} />
              <span className="sr-only">JSON yedeğini</span>
              Yükle
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 sm:flex-row sm:items-center">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-violet/15 bg-violet/[0.06] text-violet">
            <FileSpreadsheet size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink">CSV işlemleri</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
              Yalnızca işlemleri taşır; kategori ve bütçeler JSON ile taşınır.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onExportCsv}
              disabled={transactionCount === 0}
              title={
                transactionCount === 0
                  ? 'Dışa aktarılacak işlem yok'
                  : 'Tüm işlemleri CSV olarak indir'
              }
            >
              <Download size={12} />
              <span className="sr-only">CSV işlemlerini</span>
              İndir
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => csvInputRef.current?.click()}
            >
              <Upload size={12} />
              <span className="sr-only">CSV dosyasını</span>
              Yükle
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-white/[0.06] pt-4">
        <p className="eyebrow text-[9px] text-expense/80">Sıfırlama</p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Button
            variant="secondary"
            size="sm"
            className="justify-start sm:flex-1"
            onClick={onRestoreSample}
          >
            <RotateCcw size={12} />
            Örnek veriyi geri yükle
          </Button>
          <Button
            variant="danger"
            size="sm"
            className="justify-start sm:flex-1"
            onClick={onDeleteAll}
          >
            <Trash2 size={12} />
            Tüm verileri sil
          </Button>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-faint">
          Örnek veri mevcut kayıtların üzerine yazılır. Tüm verileri silme
          işlemi iki aşamalı onay ister.
        </p>
      </div>

      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        aria-label="JSON yedek dosyası seç"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onImportJson(file);
        }}
      />
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        aria-label="CSV dosyası seç"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onImportCsv(file);
        }}
      />
    </Card>
  );
}
