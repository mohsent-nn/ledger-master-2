import { useState, useEffect, useCallback } from 'react';
import { Folder, LedgerFile, Transaction } from '../lib/types';

const STORAGE_KEY = 'accounting-data';

const SEED_DATA: Folder[] = [
  {
    id: 'f1',
    name: 'Family',
    files: [
      { id: 'file1', name: 'Budget 2024', transactions: [] },
    ],
  },
  {
    id: 'f2',
    name: 'Work',
    files: [
      { id: 'file2', name: 'Clients', transactions: [] },
      { id: 'file3', name: 'Expenses', transactions: [] },
    ],
  },
];

export function useAccounting() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        setFolders(JSON.parse(data));
      } catch (e) {
        console.error('Failed to parse accounting data', e);
        setFolders(SEED_DATA);
      }
    } else {
      setFolders(SEED_DATA);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(folders));
    }
  }, [folders, isLoaded]);

  // Folder actions
  const addFolder = useCallback((name: string) => {
    setFolders(prev => [...prev, { id: Date.now().toString(), name, files: [] }]);
  }, []);

  const updateFolder = useCallback((id: string, name: string) => {
    setFolders(prev => prev.map(f => f.id === id ? { ...f, name } : f));
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
  }, []);

  // File actions
  const addFile = useCallback((folderId: string, name: string) => {
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: [...f.files, { id: Date.now().toString(), name, transactions: [] }]
    } : f));
  }, []);

  const updateFile = useCallback((folderId: string, fileId: string, name: string) => {
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: f.files.map(file => file.id === fileId ? { ...file, name } : file)
    } : f));
  }, []);

  const deleteFile = useCallback((folderId: string, fileId: string) => {
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: f.files.filter(file => file.id !== fileId)
    } : f));
  }, []);

  // Transaction actions
  const addTransaction = useCallback((folderId: string, fileId: string, t: Omit<Transaction, 'id' | 'profit'>) => {
    const newTx: Transaction = {
      ...t,
      id: Date.now().toString(),
      profit: t.income - t.expense,
    };
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: f.files.map(file => file.id === fileId ? {
        ...file,
        transactions: [...file.transactions, newTx]
      } : file)
    } : f));
  }, []);

  const updateTransaction = useCallback((folderId: string, fileId: string, txId: string, t: Omit<Transaction, 'id' | 'profit'>) => {
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: f.files.map(file => file.id === fileId ? {
        ...file,
        transactions: file.transactions.map(tx => tx.id === txId ? {
          ...tx,
          ...t,
          profit: t.income - t.expense,
        } : tx)
      } : file)
    } : f));
  }, []);

  const deleteTransaction = useCallback((folderId: string, fileId: string, txId: string) => {
    setFolders(prev => prev.map(f => f.id === folderId ? {
      ...f,
      files: f.files.map(file => file.id === fileId ? {
        ...file,
        transactions: file.transactions.filter(tx => tx.id !== txId)
      } : file)
    } : f));
  }, []);

  return {
    folders,
    isLoaded,
    addFolder,
    updateFolder,
    deleteFolder,
    addFile,
    updateFile,
    deleteFile,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
