import clsx from 'clsx';
import {
  CalendarDays,
  CalendarRange,
  ChartColumn,
  ReceiptText,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatDateLabel } from '../../lib/dates';
import { formatCurrency, formatPercent } from '../../lib/format';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';
import EmptyState from '../ui/EmptyState';

const HIGHLIGHT_ORDER = [
  'biggest-expense',
  'priciest-day',
  'fastest-growing-category',
  'daily-average',
  'top-category',
];

const TONE_STYLES = {
  accent: {
    icon: 'border-accent/20 bg-accent/10 text-accent',
    glow: 'bg-accent/10',
  },
  cyan: {
    icon: 'border-accent2/20 bg-accent2/10 text-accent2',
    glow: 'bg-accent2/10',
  },
  violet: {
    icon: 'border-violet/20 bg-violet/10 text-violet',
    glow: 'bg-violet/10',
  },
  warning: {
    icon: 'border-warning/20 bg-warning/10 text-warning',
    glow: 'bg-warning/10',
  },
  expense: {
    icon: 'border-expense/20 bg-expense/10 text-expense',
    glow: 'bg-expense/10',
  },
  income: {
    icon: 'border-income/20 bg-income/10 text-income',
    glow: 'bg-income/10',
  },
  neutral: {
    icon: 'border-white/10 bg-white/[0.03] text-muted',
    glow: 'bg-white/[0.04]',
  },
};

function toCard(insight, { currency, monthLabel }) {
  switch (insight.id) {
    case 'biggest-expense': {
      const transaction = insight.transaction;

      return {
        id: insight.id,
        label: 'En büyük harcama',
        icon: ReceiptText,
        tone: 'violet',
        value: formatCurrency(transaction.amount, { currency }),
        description: `${
          insight.category?.name ?? 'Kategorisiz'
        } · ${formatDateLabel(transaction.date, { short: true })}`,
      };
    }
    case 'priciest-day':
      return {
        id: insight.id,
        label: 'En pahalı gün',
        icon: CalendarDays,
        tone: 'cyan',
        value: formatDateLabel(insight.date),
        description: `${formatCurrency(insight.total, {
          currency,
        })} · ${insight.count} işlem`,
      };
    case 'fastest-growing-category':
      return {
        id: insight.id,
        label: 'En çok artan kategori',
        icon: TrendingUp,
        tone: 'warning',
        value: insight.category?.name ?? 'Kategori',
        description: `Geçen aya göre ${formatPercent(
          insight.change
        )} artış · ${formatCurrency(insight.delta, { currency })} fazla`,
      };
    case 'daily-average':
      return {
        id: insight.id,
        label: 'Günlük ortalama',
        icon: CalendarRange,
        tone: 'accent',
        value: formatCurrency(insight.average, { currency }),
        description: `${monthLabel} · günlük gider ortalaması`,
      };
    case 'top-category':
      return {
        id: insight.id,
        label: 'En büyük kategori',
        icon: ChartColumn,
        tone: 'accent',
        value: insight.category?.name ?? 'Kategorisiz',
        description: `${formatCurrency(insight.amount, {
          currency,
        })} · toplam giderin ${formatPercent(insight.share)} payı`,
      };
    default:
      return null;
  }
}

export default function InsightCards({ insights = [], currency, monthLabel }) {
  const cards = HIGHLIGHT_ORDER.map((id) =>
    insights.find((insight) => insight.id === id)
  )
    .filter(Boolean)
    .map((insight) => toCard(insight, { currency, monthLabel }))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <section aria-labelledby="insights-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="insights-heading"
            className="text-sm font-semibold tracking-tight text-ink"
          >
            Öne çıkanlar
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            {monthLabel} verisinden otomatik çıkarımlar
          </p>
        </div>

        <Badge variant="violet">
          <Sparkles size={10} />
          Otomatik
        </Badge>
      </div>

      {cards.length === 0 ? (
        <Card className="mt-3">
          <EmptyState
            icon={Sparkles}
            title="Bu ay için içgörü yok"
            description="Birkaç gider kaydı eklediğinde en büyük harcama, en pahalı gün ve kategori artışları burada belirir."
            className="py-10"
          />
        </Card>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const tone = TONE_STYLES[card.tone] ?? TONE_STYLES.neutral;
            const Icon = card.icon;

            return (
              <Card
                key={card.id}
                interactive
                className="relative flex min-h-[132px] flex-col overflow-hidden p-4"
              >
                <div
                  aria-hidden="true"
                  className={clsx(
                    'pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full blur-[38px]',
                    tone.glow
                  )}
                />

                <div className="relative flex items-start justify-between gap-3">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                    {card.label}
                  </p>

                  <span
                    aria-hidden="true"
                    className={clsx(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-xl border',
                      tone.icon
                    )}
                  >
                    <Icon size={14} />
                  </span>
                </div>

                <p
                  className="relative mt-3 truncate text-[17px] font-bold leading-tight tracking-[-0.025em] text-ink"
                  title={card.value}
                >
                  {card.value}
                </p>
                <p className="relative mt-1.5 text-[10px] leading-relaxed text-faint">
                  {card.description}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
