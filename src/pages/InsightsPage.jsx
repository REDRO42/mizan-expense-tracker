import { useMemo } from 'react';
import { motion } from 'motion/react';
import { CalendarRange, ChartColumn, Plus } from 'lucide-react';
import InsightCards from '../components/insights/InsightCards';
import CategoryRanking from '../components/insights/CategoryRanking';
import MonthComparison from '../components/insights/MonthComparison';
import SavingsTrend from '../components/insights/SavingsTrend';
import WeekdayChart from '../components/insights/WeekdayChart';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { useExpenses } from '../hooks/useExpenses';
import {
  filterByMonth,
  getCategoryBreakdown,
  getInsights,
  getMonthComparison,
  getMonthlySeries,
  getWeekdayDistribution,
  summarize,
} from '../lib/analytics';
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getDaysInMonth,
  parseDateKey,
  shiftMonth,
} from '../lib/dates';

const ease = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease },
  },
};

export default function InsightsPage() {
  const {
    transactions,
    categories,
    settings,
    selectedMonth,
    openTransactionForm,
  } = useExpenses();

  const currency = settings.currency;
  const monthLabel = formatMonthLabel(selectedMonth);
  const previousMonth = shiftMonth(selectedMonth, -1);
  const previousMonthLabel = formatMonthLabel(previousMonth);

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
  const weekdayDistribution = useMemo(
    () => getWeekdayDistribution(transactions, selectedMonth),
    [transactions, selectedMonth]
  );
  const insights = useMemo(
    () => getInsights({ transactions, categories }, selectedMonth),
    [transactions, categories, selectedMonth]
  );

  const isCurrentMonth = selectedMonth === getCurrentMonthKey();
  const daysElapsed = new Date().getDate();
  const isPartialMonth =
    isCurrentMonth && daysElapsed < getDaysInMonth(selectedMonth);

  if (transactions.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow="Analiz"
          title="Paranın hikâyesi"
          description="Harcama alışkanlıklarını aylar, kategoriler ve günler boyunca oku."
          actions={<Badge variant="violet">{monthLabel}</Badge>}
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease }}
          className="mt-6"
        >
          <Card className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="animate-aurora pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/[0.1] blur-[85px]"
            />
            <div
              aria-hidden="true"
              className="animate-aurora-slow pointer-events-none absolute -bottom-24 -left-20 h-60 w-60 rounded-full bg-violet/[0.1] blur-[80px]"
            />

            <div className="relative">
              <EmptyState
                icon={ChartColumn}
                title="Analiz için veri yok"
                description="İlk gelir veya giderini eklediğinde ay karşılaştırması, kategori sıralaması, haftalık dağılım ve otomatik içgörüler burada oluşur."
                action={
                  <Button size="lg" onClick={() => openTransactionForm()}>
                    <Plus size={16} strokeWidth={2.5} />
                    İlk işlemini ekle
                  </Button>
                }
                className="py-16 sm:py-20"
              />
            </div>
          </Card>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Analiz"
        title="Paranın hikâyesi"
        description="Harcama alışkanlıklarını aylar, kategoriler ve günler boyunca oku."
        actions={<Badge variant="violet">{monthLabel}</Badge>}
      />

      <motion.div
        key={selectedMonth}
        variants={stagger}
        initial="hidden"
        animate="show"
        className="mt-6 space-y-4"
      >
        {monthTransactions.length === 0 && (
          <motion.div variants={staggerItem}>
            <Card className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6">
              <span
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-warning/20 bg-warning/10 text-warning"
              >
                <CalendarRange size={16} />
              </span>

              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-ink">
                  {monthLabel} için işlem yok
                </p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-faint">
                  Analizler seçili ayın kayıtlarıyla oluşur. Geçmiş ayların
                  trendini aşağıda görmeye devam edebilirsin.
                </p>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => openTransactionForm()}
                className="ml-auto"
              >
                <Plus size={13} strokeWidth={2.4} />
                İşlem ekle
              </Button>
            </Card>
          </motion.div>
        )}

        <motion.div
          variants={staggerItem}
          className="grid items-stretch gap-4 lg:grid-cols-12"
        >
          <div className="min-w-0 lg:col-span-7">
            <MonthComparison
              current={summary}
              previous={comparison.previous}
              change={comparison.expenseChange}
              monthLabel={monthLabel}
              previousMonthLabel={previousMonthLabel}
              currency={currency}
              hasPreviousExpense={comparison.previous.expense > 0}
              isPartialMonth={isPartialMonth}
              daysElapsed={daysElapsed}
            />
          </div>

          <div className="min-w-0 lg:col-span-5">
            <SavingsTrend series={monthlySeries} currency={currency} />
          </div>
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="grid items-stretch gap-4 lg:grid-cols-12"
        >
          <div className="min-w-0 lg:col-span-7">
            <CategoryRanking
              breakdown={categoryBreakdown}
              categories={categories}
              currency={currency}
              monthLabel={monthLabel}
            />
          </div>

          <div className="min-w-0 lg:col-span-5">
            <WeekdayChart
              days={weekdayDistribution}
              currency={currency}
              monthLabel={monthLabel}
            />
          </div>
        </motion.div>

        <motion.div variants={staggerItem}>
          <InsightCards
            insights={insights}
            currency={currency}
            monthLabel={monthLabel}
          />
        </motion.div>
      </motion.div>
    </>
  );
}
