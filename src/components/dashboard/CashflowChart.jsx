import { useId } from 'react';
import clsx from 'clsx';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatMonthLabel,
  formatMonthShortLabel,
} from '../../lib/dates';
import { formatCurrency } from '../../lib/format';
import { Card } from '../ui/Card';

function ChartTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;

  const point = payload[0]?.payload;
  if (!point) return null;

  const net = point.income - point.expense;

  return (
    <div className="min-w-[180px] rounded-xl border border-white/10 bg-elevated/95 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
        {point.fullLabel}
      </p>

      <div className="mt-2.5 space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-income" />
            Gelir
          </span>
          <span className="tabular font-semibold text-ink">
            {formatCurrency(point.income, { currency })}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-expense" />
            Gider
          </span>
          <span className="tabular font-semibold text-ink">
            {formatCurrency(point.expense, { currency })}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-2 text-[11px]">
        <span className="text-muted">Net</span>
        <span
          className={clsx(
            'tabular font-bold',
            net >= 0 ? 'text-income' : 'text-expense'
          )}
        >
          {formatCurrency(net, { currency })}
        </span>
      </div>
    </div>
  );
}

export default function CashflowChart({
  series = [],
  currency,
  className,
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const incomeGradientId = `cashflow-income-${safeId}`;
  const expenseGradientId = `cashflow-expense-${safeId}`;

  const data = series.map((month) => ({
    ...month,
    label: formatMonthShortLabel(month.monthKey),
    fullLabel: formatMonthLabel(month.monthKey),
  }));

  return (
    <Card className={clsx('flex h-full flex-col overflow-hidden', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Nakit akışı
          </h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Son 6 ay · gelir ve gider dengesi
          </p>
        </div>

        <div className="flex items-center gap-4 text-[10px] font-medium text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-income" />
            Gelir
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-expense" />
            Gider
          </span>
        </div>
      </div>

      <div
        className="relative min-h-[250px] flex-1 px-1 pb-3 pt-5 sm:px-2"
        role="img"
        aria-label="Son 6 ayın gelir ve gider alan grafiği"
      >
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 6, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={incomeGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id={expenseGradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#FB7185" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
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
                minTickGap={12}
                tick={{ fill: '#5D6678', fontSize: 10 }}
              />
              <YAxis
                width={46}
                axisLine={false}
                tickLine={false}
                tickMargin={4}
                tick={{ fill: '#5D6678', fontSize: 9 }}
                tickFormatter={(value) =>
                  formatCurrency(value, { currency, compact: true })
                }
              />

              <Tooltip
                content={<ChartTooltip currency={currency} />}
                cursor={{
                  stroke: 'rgba(255,255,255,0.16)',
                  strokeDasharray: '3 5',
                }}
                wrapperStyle={{ outline: 'none' }}
              />

              <Area
                type="monotone"
                dataKey="expense"
                zIndex={0}
                stroke="#FB7185"
                strokeWidth={1.8}
                fill={`url(#${expenseGradientId})`}
                fillOpacity={1}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#FB7185' }}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="income"
                zIndex={0}
                stroke="#34D399"
                strokeWidth={1.8}
                fill={`url(#${incomeGradientId})`}
                fillOpacity={1}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#34D399' }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
