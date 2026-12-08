import { CurrencyCode, Jar, Category, Tag, Transaction } from '../types/finance';
import { CURRENCIES } from '../data/defaults';

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      minimumFractionDigits: cfg.decimals,
      maximumFractionDigits: cfg.decimals,
    }).format(amount);
  } catch {
    return `${cfg.symbol}${amount.toFixed(cfg.decimals)}`;
  }
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  jars: Jar[],
  categories: Category[],
  tags: Tag[]
): void {
  const jarMap = new Map(jars.map((j) => [j.id, j.name]));
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const tagMap = new Map(tags.map((t) => [t.id, t.name]));

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const headers = ['Fecha', 'Tipo', 'Descripción', 'Monto', 'Tarro / Distribución', 'Categoría', 'Etiquetas', 'Notas'];

  const rows = transactions.map((tx) => {
    const typeLabel =
      tx.type === 'income' ? 'Ingreso' : tx.type === 'expense' ? 'Gasto' : 'Transferencia';
    let jarLabel = '';
    if (tx.type === 'income' && tx.distributionMode === 'auto') {
      jarLabel = 'Distribución automática (6 tarros)';
    } else if (tx.type === 'transfer') {
      jarLabel = `${jarMap.get(tx.jarId ?? '') ?? ''} -> ${jarMap.get(tx.toJarId ?? '') ?? ''}`;
    } else {
      jarLabel = jarMap.get(tx.jarId ?? '') ?? '';
    }
    const catLabel = tx.categoryId ? catMap.get(tx.categoryId) ?? '' : '';
    const tagLabel = tx.tagIds
      .map((id) => tagMap.get(id))
      .filter(Boolean)
      .map((name) => `#${name}`)
      .join(' ');

    return [
      escape(tx.date),
      escape(typeLabel),
      escape(tx.description),
      String(tx.type === 'expense' ? -tx.amount : tx.amount),
      escape(jarLabel),
      escape(catLabel),
      escape(tagLabel),
      escape(tx.notes ?? ''),
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escape).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `seis-tarros-libro-diario-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
