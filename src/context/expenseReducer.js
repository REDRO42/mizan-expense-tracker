import {
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
} from '../data/categories';

const PROTECTED_CATEGORY_IDS = new Set([
  EXPENSE_FALLBACK_CATEGORY_ID,
  INCOME_FALLBACK_CATEGORY_ID,
]);

export function expenseReducer(state, action) {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };

    case 'UPDATE_TRANSACTION': {
      const { id, changes } = action.payload;
      return {
        ...state,
        transactions: state.transactions.map((transaction) =>
          transaction.id === id
            ? { ...transaction, ...changes, id: transaction.id }
            : transaction
        ),
      };
    }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(
          (transaction) => transaction.id !== action.payload
        ),
      };

    case 'RESTORE_TRANSACTION': {
      const transaction = action.payload;

      if (state.transactions.some((item) => item.id === transaction.id)) {
        return state;
      }

      return {
        ...state,
        transactions: [transaction, ...state.transactions],
      };
    }

    case 'IMPORT_TRANSACTIONS': {
      const existingIds = new Set(
        state.transactions.map((transaction) => transaction.id)
      );
      const incoming = action.payload.filter(
        (transaction) => !existingIds.has(transaction.id)
      );

      if (incoming.length === 0) return state;

      return {
        ...state,
        transactions: [...incoming, ...state.transactions],
      };
    }

    case 'ADD_CATEGORY':
      return {
        ...state,
        categories: [...state.categories, action.payload],
      };

    case 'UPDATE_CATEGORY': {
      const { id, changes } = action.payload;
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === id
            ? {
                ...category,
                ...changes,
                id: category.id,
                type: category.type,
                isSystem: category.isSystem,
              }
            : category
        ),
      };
    }

    case 'DELETE_CATEGORY': {
      const { id, fallbackCategoryId, updatedAt } = action.payload;
      const category = state.categories.find((item) => item.id === id);

      if (!category || PROTECTED_CATEGORY_IDS.has(category.id)) return state;

      return {
        ...state,
        categories: state.categories.filter((item) => item.id !== id),
        transactions: state.transactions.map((transaction) =>
          transaction.categoryId === id
            ? {
                ...transaction,
                categoryId: fallbackCategoryId,
                updatedAt: updatedAt ?? transaction.updatedAt,
              }
            : transaction
        ),
        budgets: state.budgets.filter((budget) => budget.categoryId !== id),
      };
    }

    case 'UPSERT_BUDGET': {
      const budget = action.payload;
      const exists = state.budgets.some(
        (item) => item.categoryId === budget.categoryId
      );

      return {
        ...state,
        budgets: exists
          ? state.budgets.map((item) =>
              item.categoryId === budget.categoryId ? budget : item
            )
          : [...state.budgets, budget],
      };
    }

    case 'DELETE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.filter(
          (budget) => budget.categoryId !== action.payload.categoryId
        ),
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'IMPORT_STATE':
    case 'RESET_STATE':
      return action.payload;

    default:
      return state;
  }
}
