import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  CalendarDays,
  PiggyBank,
  Plus,
  ReceiptText,
  Sparkles,
  Wallet,
} from 'lucide-react';
import BalanceHero from '../components/dashboard/BalanceHero';
import BudgetOverview from '../components/dashboard/BudgetOverview';
import CashflowChart from '../components/dashboard/CashflowChart';
import CategoryDonut from '../components/dashboard/CategoryDonut';
import KpiCard from '../components/dashboard/KpiCard';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useExpenses } from '../hooks/useExpenses';
import {
  filterByMonth,
  getBudgetProgress,
  getCategoryBreakdown,
  getCategoryDonutData,
  getDailyAverage,
  getMonthComparison,
  getMonthlySeries,
  summarize,
} from '../lib/analytics';
import {
  formatFullDate,
  formatMonthLabel,
  getDaysInMonth,
  getGreeting,
  parseDateKey,
  shiftMonth,
} from '../lib/dates';
import { formatCurrency, formatPercent } from '../lib/format';

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function DashboardPage() {
  const {
    transactions,
    categories,
    budgets,
    settings,
    selectedMonth,
    openTransactionForm,
  } = useExpenses();

  const monthLabel = formatMonthLabel(selectedMonth);
  const previousMonth = shiftMonth(selectedMonth, -1);
  const headerDescription = (
    <>
      <span className="md:hidden">
        {getGreeting()}, {settings.displayName} 👋 ·{' '}
      </span>
      {formatFullDate(new Date())} · {monthLabel} verileri
    </>
  );

  const monthTransactions = useMemo(
    () => filterByMonth(transactions, selectedMonth),
    [transactions, selectedMonth]
  );
  const previousTransactions = useMemo(
    () => filterByMonth(transactions, previousMonth),
    [transactions, previousMonth]
  );

  const summary = summarize(monthTransactions);
  const comparison = getMonthComparison(monthTransactions, previousTransactions);
  const previousSummary = comparison.previous;
  const hasPrevious = previousTransactions.length > 0;

  const monthlySeries = useMemo(
    () =>
      getMonthlySeries(
        transactions,
        6,
        parseDateKey(`${selectedMonth}-01`)
      ),
    [transactions, selectedMonth]
  );

  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(monthTransactions, 'expense'),
    [monthTransactions]
  );
  const donutData = useMemo(
    () => getCategoryDonutData(categoryBreakdown, categories),
    [categoryBreakdown, categories]
  );
  const budgetProgress = useMemo(
    () => getBudgetProgress(budgets, transactions, selectedMonth),
    [budgets, transactions, selectedMonth]
  );

  const currentDailyAverage = getDailyAverage(monthTransactions, selectedMonth);
  const previousDailyAverage = getDailyAverage(
    previousTransactions,
    previousMonth
  );
  const dailyChange =
    previousDailyAverage > 0
      ? (currentDailyAverage - previousDailyAverage) / previousDailyAverage
      : null;

  const incomeCount = monthTransactions.filter(
    (transaction) => transaction.type === 'income'
  ).length;
  const expenseCount = monthTransactions.length - incomeCount;

  const incomeSeries = monthlySeries.map((month) => month.income);
  const expenseSeries = monthlySeries.map((month) => month.expense);
  const savingsSeries = monthlySeries.map((month) =>
    month.income > 0 ? (month.income - month.expense) / month.income : 0
  );
  const dailySeries = monthlySeries.map((month) => {
    const days = getDaysInMonth(month.monthKey);
    return days > 0 ? Math.round(month.expense / days) : 0;
  });

  const savingsChange =
    summary.savingsRate !== null && previousSummary.savingsRate !== null
      ? {
          value: summary.savingsRate - previousSummary.savingsRate,
          kind: 'points',
          positiveIsGood: true,
        }
      : null;

  const kpis = [
    {
      key: 'income',
      label: 'Gelir',
      value: formatCurrency(summary.income, { currency: settings.currency }),
      hint: `${incomeCount} gelir kaydı`,
      icon: Wallet,
      tone: 'income',
      change:
        hasPrevious && comparison.incomeChange !== null
          ? {
              value: comparison.incomeChange,
              kind: 'percent',
              positiveIsGood: true,
            }
          : null,
      series: incomeSeries,
      sparkTone: 'income',
    },
    {
      key: 'expense',
      label: 'Gider',
      value: formatCurrency(summary.expense, { currency: settings.currency }),
      hint: `${expenseCount} gider kaydı`,
      icon: ReceiptText,
      tone: 'expense',
      change:
        hasPrevious && comparison.expenseChange !== null
          ? {
              value: comparison.expenseChange,
              kind: 'percent',
              positiveIsGood: false,
            }
          : null,
      series: expenseSeries,
      sparkTone: 'expense',
    },
    {
      key: 'savings',
      label: 'Tasarruf oranı',
      value: formatPercent(summary.savingsRate),
      hint:
        summary.savingsRate === null
          ? 'Gelir kaydı yok'
          : 'Gelirin kalan payı',
      icon: PiggyBank,
      tone:
        summary.savingsRate !== null && summary.savingsRate < 0
          ? 'expense'
          : 'violet',
      change: savingsChange,
      series: savingsSeries,
      sparkTone:
        summary.savingsRate !== null && summary.savingsRate < 0
          ? 'expense'
          : 'violet',
    },
    {
      key: 'daily',
      label: 'Günlük ortalama',
      value: formatCurrency(currentDailyAverage, {
        currency: settings.currency,
      }),
      hint: 'Gider / gün',
      icon: CalendarDays,
      tone: 'accent',
      change:
        hasPrevious && dailyChange !== null
          ? {
              value: dailyChange,
              kind: 'percent',
              positiveIsGood: false,
            }
          : null,
      series: dailySeries,
      sparkTone: 'cyan',
    },
  ];

  if (monthTransactions.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow="Genel Bakış"
          title="Finansal özet"
          description={headerDescription}
          actions={<Badge variant="outline">Kayıt yok</Badge>}
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6"
        >
          <Card className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="animate-aurora pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/[0.12] blur-[85px]"
            />
            <div
              aria-hidden="true"
              className="animate-aurora-slow pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-violet/[0.1] blur-[80px]"
            />
            <div
              aria-hidden="true"
              className="bg-grid pointer-events-none absolute inset-0 opacity-40"
            />

            <div className="relative flex flex-col items-center px-6 py-16 text-center sm:py-24">
              <span className="grid h-16 w-16 place-items-center rounded-[22px] border border-accent/20 bg-accent/[0.08] text-accent shadow-[0_0_50px_rgba(52,211,153,0.14)]">
                <Sparkles size={26} />
              </span>

              <p className="eyebrow mt-6">{monthLabel}</p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
                Bu ay henüz bir hareket yok
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted">
                {transactions.length > 0
                  ? `${monthLabel} için ilk gelir veya giderini ekle; özet ve grafikler anında oluşsun.`
                  : 'İlk gelir veya giderini ekleyerek finansal görünümünü oluştur. Mizan verilerini yalnızca bu cihazda saklar.'}
              </p>

              <Button
                size="lg"
                onClick={() => openTransactionForm()}
                className="mt-6"
              >
                <Plus size={16} strokeWidth={2.5} />
                İlk işlemini ekle
              </Button>

              <p className="mt-4 text-[10px] text-faint">
                Veriler yalnızca bu tarayıcıda saklanır.
              </p>
            </div>
          </Card>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Genel Bakış"
        title="Finansal özet"
        description={headerDescription}
        actions={
          <Badge variant="accent" dot>
            {summary.count} kayıt
          </Badge>
        }
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="mt-6 space-y-4"
      >
        <motion.div
          variants={staggerItem}
          className="grid items-stretch gap-4 lg:grid-cols-12"
        >
          <BalanceHero
            className="lg:col-span-7"
            summary={summary}
            previousSummary={previousSummary}
            hasPrevious={hasPrevious}
            monthlySeries={monthlySeries}
            monthLabel={monthLabel}
            currency={settings.currency}
          />

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
            {kpis.map((kpi) => (
              <KpiCard
                key={kpi.key}
                label={kpi.label}
                value={kpi.value}
                hint={kpi.hint}
                icon={kpi.icon}
                tone={kpi.tone}
                change={kpi.change}
                series={kpi.series}
                sparkTone={kpi.sparkTone}
              />
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="grid items-stretch gap-4 lg:grid-cols-12"
        >
          <CashflowChart
            className="lg:col-span-7"
            series={monthlySeries}
            currency={settings.currency}
          />
          <CategoryDonut
            className="lg:col-span-5"
            segments={donutData.segments}
            total={donutData.total}
            currency={settings.currency}
          />
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="grid items-stretch gap-4 lg:grid-cols-12"
        >
          <RecentTransactions className="lg:col-span-7" limit={6} />
          <BudgetOverview
            className="lg:col-span-5"
            progress={budgetProgress}
            categories={categories}
            currency={settings.currency}
          />
        </motion.div>
      </motion.div>
    </>
  );
}
