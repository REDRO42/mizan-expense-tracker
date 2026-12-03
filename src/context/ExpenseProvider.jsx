import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
} from '../data/categories';
import { getMonthKey, monthKeyFromDateKey } from '../lib/dates';
import { createId } from '../lib/id';
import { createEmptyState, createSeedState } from '../lib/seed';
import { loadState, saveState } from '../lib/storage';
import { appStateSchema, transactionSchema } from '../lib/validation';
import { expenseReducer } from './expenseReducer';

export const ExpenseContext = createContext(null);

function getLatestTransactionMonth(transactions) {
  return transactions
    .map((transaction) => monthKeyFromDateKey(transaction.date))
    .sort((a, b) => b.localeCompare(a))[0] ?? getMonthKey(new Date());
}

function createBootState() {
  const result = loadState();

  if (result.state) {
    return { state: result.state, notice: null };
  }

  return {
    state: createSeedState(),
    notice:
      result.status === 'invalid' || result.status === 'error'
        ? 'load-error'
        : null,
  };
}

export function ExpenseProvider({ children }) {
  const [boot] = useState(createBootState);
  const [state, dispatch] = useReducer(expenseReducer, boot.state);
  const [storageNotice, setStorageNotice] = useState(boot.notice);
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getMonthKey(new Date())
  );
  const [transactionDialog, setTransactionDialog] = useState({
    open: false,
    transaction: null,
  });
  const transactionTriggerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!saveState(state)) {
        setStorageNotice('save-error');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [state]);

  const dismissStorageNotice = useCallback(() => {
    setStorageNotice(null);
  }, []);

  const addTransaction = useCallback((input) => {
    const timestamp = new Date().toISOString();
    const transaction = {
      id: createId('tx'),
      type: input.type,
      amount: input.amount,
      categoryId: input.categoryId,
      date: input.date,
      note: input.note ?? '',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
    return transaction;
  }, []);

  const updateTransaction = useCallback((id, changes) => {
    dispatch({
      type: 'UPDATE_TRANSACTION',
      payload: {
        id,
        changes: { ...changes, updatedAt: new Date().toISOString() },
      },
    });
  }, []);

  const deleteTransaction = useCallback((id) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  }, []);

  const restoreTransaction = useCallback((transaction) => {
    dispatch({ type: 'RESTORE_TRANSACTION', payload: transaction });
  }, []);

  const importTransactions = useCallback((transactions) => {
    const result = transactionSchema.array().safeParse(transactions);

    if (!result.success) {
      return { ok: false, issues: result.error.issues };
    }

    dispatch({ type: 'IMPORT_TRANSACTIONS', payload: result.data });

    if (result.data.length > 0) {
      setSelectedMonth(getLatestTransactionMonth(result.data));
    }

    return { ok: true, count: result.data.length };
  }, []);

  const openTransactionForm = useCallback((transaction = null) => {
    const activeElement = document.activeElement;

    transactionTriggerRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;

    setTransactionDialog({ open: true, transaction });
  }, []);

  const closeTransactionForm = useCallback(() => {
    const trigger = transactionTriggerRef.current;
    transactionTriggerRef.current = null;

    setTransactionDialog((current) => ({ ...current, open: false }));

    if (trigger?.isConnected) {
      requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const addCategory = useCallback((input) => {
    const category = {
      id: createId('cat'),
      name: input.name,
      icon: input.icon ?? 'Shapes',
      color: input.color ?? '#94A3B8',
      type: input.type,
      isSystem: false,
    };

    dispatch({ type: 'ADD_CATEGORY', payload: category });
    return category;
  }, []);

  const updateCategory = useCallback((id, changes) => {
    dispatch({ type: 'UPDATE_CATEGORY', payload: { id, changes } });
  }, []);

  const deleteCategory = useCallback(
    (id) => {
      const category = state.categories.find((item) => item.id === id);

      if (
        !category ||
        category.id === EXPENSE_FALLBACK_CATEGORY_ID ||
        category.id === INCOME_FALLBACK_CATEGORY_ID
      ) {
        return false;
      }

      dispatch({
        type: 'DELETE_CATEGORY',
        payload: {
          id,
          fallbackCategoryId:
            category.type === 'income'
              ? INCOME_FALLBACK_CATEGORY_ID
              : EXPENSE_FALLBACK_CATEGORY_ID,
          updatedAt: new Date().toISOString(),
        },
      });

      return true;
    },
    [state.categories]
  );

  const upsertBudget = useCallback(
    ({ categoryId, limit }) => {
      const existing = state.budgets.find(
        (budget) => budget.categoryId === categoryId
      );
      const budget = {
        id: existing?.id ?? `budget-${categoryId}`,
        categoryId,
        limit,
      };

      dispatch({ type: 'UPSERT_BUDGET', payload: budget });
      return budget;
    },
    [state.budgets]
  );

  const deleteBudget = useCallback((categoryId) => {
    dispatch({ type: 'DELETE_BUDGET', payload: { categoryId } });
  }, []);

  const updateSettings = useCallback((changes) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: changes });
  }, []);

  const importState = useCallback((nextState) => {
    const result = appStateSchema.safeParse(nextState);

    if (!result.success) {
      return { ok: false, issues: result.error.issues };
    }

    dispatch({ type: 'IMPORT_STATE', payload: result.data });
    setSelectedMonth(getLatestTransactionMonth(result.data.transactions));
    return { ok: true, state: result.data };
  }, []);

  const resetData = useCallback(() => {
    const seed = createSeedState();
    const nextState = {
      ...seed,
      settings: { ...state.settings },
    };

    dispatch({ type: 'RESET_STATE', payload: nextState });
    setSelectedMonth(getMonthKey(new Date()));
    return nextState;
  }, [state.settings]);

  const clearAllData = useCallback(() => {
    const emptyState = createEmptyState();
    dispatch({ type: 'RESET_STATE', payload: emptyState });
    setSelectedMonth(getMonthKey(new Date()));
    return emptyState;
  }, []);

  const value = useMemo(
    () => ({
      state,
      transactions: state.transactions,
      categories: state.categories,
      budgets: state.budgets,
      settings: state.settings,
      selectedMonth,
      setSelectedMonth,
      transactionDialog,
      openTransactionForm,
      closeTransactionForm,
      storageNotice,
      dismissStorageNotice,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      restoreTransaction,
      importTransactions,
      addCategory,
      updateCategory,
      deleteCategory,
      upsertBudget,
      deleteBudget,
      updateSettings,
      importState,
      resetData,
      clearAllData,
    }),
    [
      state,
      selectedMonth,
      transactionDialog,
      openTransactionForm,
      closeTransactionForm,
      storageNotice,
      dismissStorageNotice,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      restoreTransaction,
      importTransactions,
      addCategory,
      updateCategory,
      deleteCategory,
      upsertBudget,
      deleteBudget,
      updateSettings,
      importState,
      resetData,
      clearAllData,
    ]
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}
