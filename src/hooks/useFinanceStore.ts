import { useEffect, useMemo, useState } from 'react';
import {
  Category,
  CurrencyCode,
  FinanceState,
  Jar,
  JarBalanceSummary,
  Tag,
  Transaction,
} from '../types/finance';
import { createInitialState, DEFAULT_JARS } from '../data/defaults';

const STORAGE_KEY = 'seistarros_finance_v1';

function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    if (!Array.isArray(parsed.jars) || parsed.jars.length === 0) {
      return createInitialState();
    }
    return {
      jars: parsed.jars,
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      currency: parsed.currency ?? 'USD',
    };
  } catch {
    return createInitialState();
  }
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on restricted storage environments
    }
  }, [state]);

  const totalPercentage = useMemo(
    () => Math.round(state.jars.reduce((acc, jar) => acc + jar.percentage, 0) * 100) / 100,
    [state.jars]
  );

  const jarSummaries: JarBalanceSummary[] = useMemo(() => {
    const map = new Map<string, { totalIn: number; totalOut: number; count: number }>();
    for (const jar of state.jars) {
      map.set(jar.id, { totalIn: 0, totalOut: 0, count: 0 });
    }

    for (const tx of state.transactions) {
      if (tx.type === 'income') {
        if (tx.distributionMode === 'auto' && tx.allocations && tx.allocations.length > 0) {
          for (const alloc of tx.allocations) {
            const entry = map.get(alloc.jarId);
            if (entry) {
              entry.totalIn += alloc.amount;
              entry.count += 1;
            }
          }
        } else if (tx.jarId) {
          const entry = map.get(tx.jarId);
          if (entry) {
            entry.totalIn += tx.amount;
            entry.count += 1;
          }
        }
      } else if (tx.type === 'expense' && tx.jarId) {
        const entry = map.get(tx.jarId);
        if (entry) {
          entry.totalOut += tx.amount;
          entry.count += 1;
        }
      } else if (tx.type === 'transfer') {
        if (tx.jarId) {
          const from = map.get(tx.jarId);
          if (from) {
            from.totalOut += tx.amount;
            from.count += 1;
          }
        }
        if (tx.toJarId) {
          const to = map.get(tx.toJarId);
          if (to) {
            to.totalIn += tx.amount;
            to.count += 1;
          }
        }
      }
    }

    return state.jars.map((jar) => {
      const entry = map.get(jar.id) ?? { totalIn: 0, totalOut: 0, count: 0 };
      const balance = Math.round((entry.totalIn - entry.totalOut) * 100) / 100;
      return {
        jar,
        balance,
        totalIn: Math.round(entry.totalIn * 100) / 100,
        totalOut: Math.round(entry.totalOut * 100) / 100,
        transactionCount: entry.count,
      };
    });
  }, [state.jars, state.transactions]);

  const totals = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    for (const tx of state.transactions) {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
    }
    const netBalance = Math.round((totalIncome - totalExpense) * 100) / 100;
    return {
      totalIncome: Math.round(totalIncome * 100) / 100,
      totalExpense: Math.round(totalExpense * 100) / 100,
      netBalance,
    };
  }, [state.transactions]);

  const updateJars = (updatedJars: Jar[]) => {
    setState((prev) => ({ ...prev, jars: updatedJars }));
  };

  const restoreDefaultJars = () => {
    setState((prev) => ({
      ...prev,
      jars: prev.jars.map((existing) => {
        const def = DEFAULT_JARS.find((d) => d.id === existing.id);
        return def ? { ...def } : existing;
      }),
    }));
  };

  const addTransaction = (txInput: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...txInput,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
  };

  const updateTransaction = (id: string, txInput: Omit<Transaction, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === id ? { ...tx, ...txInput } : tx
      ),
    }));
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  };

  const addCategory = (name: string, type: 'expense' | 'income', defaultJarId?: string): Category => {
    const newCat: Category = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      type,
      defaultJarId: defaultJarId || undefined,
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    return newCat;
  };

  const updateCategory = (id: string, updates: Partial<Omit<Category, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  };

  const deleteCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      transactions: prev.transactions.map((tx) =>
        tx.categoryId === id ? { ...tx, categoryId: undefined } : tx
      ),
    }));
  };

  const addTag = (name: string): Tag => {
    const clean = name.trim().replace(/^#/, '').toLowerCase();
    const existing = state.tags.find((t) => t.name.toLowerCase() === clean);
    if (existing) return existing;
    const newTag: Tag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: clean,
    };
    setState((prev) => ({ ...prev, tags: [...prev.tags, newTag] }));
    return newTag;
  };

  const updateTag = (id: string, name: string) => {
    const clean = name.trim().replace(/^#/, '').toLowerCase();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      tags: prev.tags.map((t) => (t.id === id ? { ...t, name: clean } : t)),
    }));
  };

  const deleteTag = (id: string) => {
    setState((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t.id !== id),
      transactions: prev.transactions.map((tx) => ({
        ...tx,
        tagIds: tx.tagIds.filter((tid) => tid !== id),
      })),
    }));
  };

  const setCurrency = (currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  };

  const clearTransactions = () => {
    setState((prev) => ({ ...prev, transactions: [] }));
  };

  const resetWithSampleData = () => {
    setState(createInitialState());
  };

  const exportBackupJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seis-tarros-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importBackupJSON = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<FinanceState>;
      if (!Array.isArray(parsed.jars) || parsed.jars.length === 0) {
        return { ok: false, error: 'El archivo no contiene una configuración válida de tarros.' };
      }
      setState({
        jars: parsed.jars,
        categories: Array.isArray(parsed.categories) ? parsed.categories : [],
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        currency: parsed.currency ?? 'USD',
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'No se pudo leer el archivo JSON de respaldo.' };
    }
  };

  return {
    state,
    totalPercentage,
    jarSummaries,
    totals,
    updateJars,
    restoreDefaultJars,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    addTag,
    updateTag,
    deleteTag,
    setCurrency,
    clearTransactions,
    resetWithSampleData,
    exportBackupJSON,
    importBackupJSON,
  };
}
