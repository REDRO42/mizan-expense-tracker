import { Database, HardDrive, ShieldCheck } from 'lucide-react';
import { STORAGE_KEY } from '../../lib/storage';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';

export default function StorageCard({ state, transactions, categories, budgets }) {
  const dataRows = [
    { label: 'İşlemler', value: transactions.length },
    { label: 'Kategoriler', value: categories.length },
    { label: 'Bütçeler', value: budgets.length },
    { label: 'Şema sürümü', value: `v${state.version}` },
  ];

  return (
    <Card className="relative overflow-hidden p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-accent/[0.08] blur-[50px]"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
            <Database size={18} />
          </span>
          <Badge variant="accent" dot>
            Yalnızca bu cihaz
          </Badge>
        </div>

        <h2 className="mt-4 text-sm font-semibold tracking-tight text-ink">
          Yerel depolama
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Tüm kayıtlar tarayıcının localStorage alanında tutulur.
        </p>

        <dl className="mt-4 divide-y divide-white/[0.05]">
          {dataRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-2.5 text-[11px]"
            >
              <dt className="text-muted">{row.label}</dt>
              <dd className="tabular font-semibold text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 break-all rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2 font-mono text-[10px] text-faint">
          {STORAGE_KEY}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-accent/10 bg-accent/[0.035] p-3 text-[10px] leading-relaxed text-muted">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-accent" />
          Verilerin buluta gönderilmez. Yedek almak için aşağıdaki JSON
          dışa aktarma aracını kullanabilirsin.
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[10px] text-faint">
          <HardDrive size={12} />
          Tarayıcı depolaması temizlenirse kayıtlar da silinir.
        </p>
      </div>
    </Card>
  );
}
