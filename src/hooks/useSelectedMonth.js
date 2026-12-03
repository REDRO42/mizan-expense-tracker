import { useExpenses } from './useExpenses';

export function useSelectedMonth() {
  const { selectedMonth, setSelectedMonth } = useExpenses();
  return { selectedMonth, setSelectedMonth };
}
