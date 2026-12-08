export type CurrencyCode = 'USD' | 'COP' | 'MXN' | 'EUR' | 'PEN' | 'ARS' | 'CLP';

export type TransactionType = 'income' | 'expense' | 'transfer';

export type AppView = 'tarros' | 'diario' | 'categorias' | 'metodo';

export interface Jar {
  id: string;
  code: string;
  name: string;
  percentage: number;
  defaultPercentage: number;
  description: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
  defaultJarId?: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface JarAllocation {
  jarId: string;
  amount: number;
  percentage: number;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number;
  description: string;
  notes?: string;
  categoryId?: string;
  tagIds: string[];
  distributionMode?: 'auto' | 'single';
  jarId?: string;
  toJarId?: string;
  allocations?: JarAllocation[];
  createdAt: number;
}

export interface FinanceState {
  jars: Jar[];
  categories: Category[];
  tags: Tag[];
  transactions: Transaction[];
  currency: CurrencyCode;
}

export interface JarBalanceSummary {
  jar: Jar;
  balance: number;
  totalIn: number;
  totalOut: number;
  transactionCount: number;
}
