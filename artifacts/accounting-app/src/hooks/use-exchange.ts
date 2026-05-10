import { useState, useEffect, useCallback } from 'react';
import { ExchangeTransaction } from '../lib/types';

const EXCHANGE_STORAGE_KEY = 'exchange-data';

export function useExchange() {
  const [transactions, setTransactions] = useState<ExchangeTransaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem(EXCHANGE_STORAGE_KEY);
    if (data) {
      try {
        setTransactions(JSON.parse(data));
      } catch {
        setTransactions([]);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(EXCHANGE_STORAGE_KEY, JSON.stringify(transactions));
    }
  }, [transactions, isLoaded]);

  const addTransaction = useCallback((tx: Omit<ExchangeTransaction, 'id'>) => {
    setTransactions(prev => [{ ...tx, id: crypto.randomUUID() }, ...prev]);
  }, []);

  const updateTransaction = useCallback((id: string, tx: Omit<ExchangeTransaction, 'id'>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...tx, id } : t));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const totalBuyIRR = transactions.filter(t => t.type === 'buy').reduce((s, t) => s + t.totalIRR, 0);
  const totalSellIRR = transactions.filter(t => t.type === 'sell').reduce((s, t) => s + t.totalIRR, 0);
  const profit = totalSellIRR - totalBuyIRR;

  return {
    transactions,
    isLoaded,
    totalBuyIRR,
    totalSellIRR,
    profit,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
