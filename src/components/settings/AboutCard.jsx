import { Code2, Info, LockKeyhole, Sparkles } from 'lucide-react';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';

const STACK = [
  'React 19',
  'React Router 7',
  'Tailwind 3.4',
  'Recharts',
  'Radix UI',
  'Zod',
];

export default function AboutCard({ version }) {
  return (
    <Card className="relative overflow-hidden p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet/[0.09] blur-[55px]"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-violet/20 bg-violet/10 text-violet">
            <Info size={18} />
          </span>
          <Badge variant="violet">Mizan v{version}</Badge>
        </div>

        <h2 className="mt-4 text-sm font-semibold tracking-tight text-ink">
          Hakkında
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Mizan, kişisel finansını tek ekranda netleştiren yerel bir harcama
          takip uygulamasıdır. Hesap açmaz, verini buluta göndermez.
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              <LockKeyhole size={11} className="text-accent" />
              Gizlilik
            </p>
            <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
              Tüm veriler yalnızca bu tarayıcının localStorage alanında saklanır.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              <Code2 size={11} className="text-accent2" />
              Şema
            </p>
            <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
              v1 · Tutarlar kuruş cinsinden tam sayı, tarihler yerel ISO
              biçiminde.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {STACK.map((item) => (
            <Badge key={item} variant="outline">
              {item}
            </Badge>
          ))}
        </div>

        <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-faint">
          <Sparkles size={12} className="mt-0.5 shrink-0 text-violet" />
          Geliştirmede DeepSeek V4.1 Flash Free kullanıldı.
        </p>
      </div>
    </Card>
  );
}
