import { useContext } from 'react';
import { ExpenseContext } from '../context/ExpenseProvider';

export function useExpenses() {
  const context = useContext(ExpenseContext);

  if (!context) {
    throw new Error('useExpenses, ExpenseProvider içinde kullanılmalıdır.');
  }

  return context;
}
