export default function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Sayfa yükleniyor…</span>

      <div className="space-y-2">
        <div className="h-2.5 w-24 animate-pulse rounded-full bg-white/[0.05]" />
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="h-3 w-72 max-w-full animate-pulse rounded-full bg-white/[0.04]" />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-56 animate-pulse rounded-card border border-white/[0.05] bg-white/[0.03] lg:col-span-7" />
        <div className="h-56 animate-pulse rounded-card border border-white/[0.05] bg-white/[0.03] lg:col-span-5" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-card border border-white/[0.05] bg-white/[0.03]"
          />
        ))}
      </div>
    </div>
  );
}
