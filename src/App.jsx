import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { MotionConfig, motion } from 'motion/react';
import AppShell from './components/layout/AppShell';
import PageLoader from './components/ui/PageLoader';
import { ExpenseProvider } from './context/ExpenseProvider';

const pageLoaders = {
  dashboard: () => import('./pages/DashboardPage'),
  transactions: () => import('./pages/TransactionsPage'),
  budgets: () => import('./pages/BudgetsPage'),
  insights: () => import('./pages/InsightsPage'),
  settings: () => import('./pages/SettingsPage'),
};

const DashboardPage = lazy(pageLoaders.dashboard);
const TransactionsPage = lazy(pageLoaders.transactions);
const BudgetsPage = lazy(pageLoaders.budgets);
const InsightsPage = lazy(pageLoaders.insights);
const SettingsPage = lazy(pageLoaders.settings);

const ease = [0.22, 1, 0.36, 1];

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease }}
      >
        <Routes location={location}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </Suspense>
  );
}

export default function App() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      Object.values(pageLoaders).forEach((load) => {
        load().catch(() => {});
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ExpenseProvider>
          <AppShell>
            <AnimatedRoutes />
          </AppShell>
        </ExpenseProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
