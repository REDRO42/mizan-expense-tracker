import { useId } from 'react';
import clsx from 'clsx';
import { TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMonthLabel, formatMonthShortLabel } from '../../lib/dates';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';
import { Card } from '../ui/Card';
import EmptyState from '../ui/EmptyState';

function formatSignedCurrency(amountMinor, options) {
  const formatted = formatCurrency(Math.abs(amountMinor), options);
  return amountMinor < 0 ? `−${formatted}` : formatted;
}

function SavingsTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;

  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="min-w-[190px] rounded-xl border border-white/10 bg-elevated/95 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
        {point.fullLabel}
      </p>

      <div className="mt-2.5 flex items-center justify-between gap-4 text-[11px]">
        <span className="flex items-center gap-1.5 text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-income" />
          Gelir
        </span>
        <span className="tabular font-semibold text-ink">
          {formatCurrency(point.income, { currency })}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-4 text-[11px]">
        <span className="flex items-center gap-1.5 text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-expense" />
          Gider
        </span>
        <span className="tabular font-semibold text-ink">
          {formatCurrency(point.expense, { currency })}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-2 text-[11px]">
        <span className="text-muted">Net</span>
        <span
          className={clsx(
            'tabular font-bold',
            point.balance >= 0 ? 'text-income' : 'text-expense'
          )}
        >
          {formatSignedCurrency(point.balance, { currency })}
        </span>
      </div>
    </div>
  );
}

export default function SavingsTrend({ series = [], currency }) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const positiveGradientId = `savings-positive-${safeId}`;
  const negativeGradientId = `savings-negative-${safeId}`;

  const activeMonths = series.filter((month) => month.count > 0);
  const hasEnoughData = activeMonths.length >= 2;

  const data = series.map((month) => ({
    ...month,
    label: formatMonthShortLabel(month.monthKey),
    fullLabel: formatMonthLabel(month.monthKey),
    positive: Math.max(month.balance, 0),
    negative: Math.min(month.balance, 0),
  }));

  const totalNet = series.reduce((total, month) => total + month.balance, 0);
  const positiveMonths = activeMonths.filter((month) => month.balance > 0).length;
  const hasPositive = data.some((month) => month.positive > 0);
  const hasNegative = data.some((month) => month.negative < 0);

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Tasarruf trendi
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            6 aylık gelir − gider dengesi
          </p>
        </div>

        <Badge variant="neutral">6 ay</Badge>
      </div>

      {!hasEnoughData ? (
        <div className="flex flex-1 items-center justify-center px-5 py-5 sm:px-6">
          <EmptyState
            icon={TrendingUp}
            title="Trend için yeterli veri yok"
            description="Tasarruf eğrisini görmek için en az 2 aylık gelir ve gider kaydı gerekir."
            className="py-6"
          />
        </div>
      ) : (
        <>
          <div
            className="relative min-h-[220px] flex-1 px-1 pb-1 pt-4 sm:px-2"
            role="img"
            aria-label="Son 6 ayın gelir eksi gider tasarruf trendi"
          >
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id={positiveGradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#34D399" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id={negativeGradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#FB7185" stopOpacity={0} />
                      <stop offset="100%" stopColor="#FB7185" stopOpacity={0.32} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 7"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    tick={{ fill: '#5D6678', fontSize: 10 }}
                  />
                  <YAxis
                    width={46}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={4}
                    tick={{ fill: '#5D6678', fontSize: 9 }}
                    tickFormatter={(value) =>
                      formatSignedCurrency(value, {
                        currency,
                        compact: true,
                      })
                    }
                  />

                  <ReferenceLine
                    y={0}
                    stroke="rgba(255,255,255,0.18)"
                    strokeDasharray="3 5"
                  />

                  <Tooltip
                    content={<SavingsTooltip currency={currency} />}
                    cursor={{
                      stroke: 'rgba(255,255,255,0.16)',
                      strokeDasharray: '3 5',
                    }}
                    wrapperStyle={{ outline: 'none' }}
                  />

                  {hasPositive && (
                    <Area
                      type="monotone"
                      dataKey="positive"
                      baseValue={0}
                      stroke="#34D399"
                      strokeWidth={2}
                      fill={`url(#${positiveGradientId})`}
                      fillOpacity={1}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0, fill: '#34D399' }}
                      isAnimationActive={false}
                    />
                  )}
                  {hasNegative && (
                    <Area
                      type="monotone"
                      dataKey="negative"
                      baseValue={0}
                      stroke="#FB7185"
                      strokeWidth={2}
                      fill={`url(#${negativeGradientId})`}
                      fillOpacity={1}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0, fill: '#FB7185' }}
                      isAnimationActive={false}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
                6 aylık net
              </p>
              <p
                className={clsx(
                  'tabular mt-1 truncate text-[13px] font-semibold',
                  totalNet >= 0 ? 'text-accent' : 'text-expense'
                )}
              >
                {formatSignedCurrency(totalNet, { currency })}
              </p>
            </div>

            <div className="min-w-0 text-right">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
                Pozitif ay
              </p>
              <p className="tabular mt-1 text-[13px] font-semibold text-ink">
                {positiveMonths} / {activeMonths.length}
              </p>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
