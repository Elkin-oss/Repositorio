import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Category,
  CurrencyCode,
  JarBalanceSummary,
  Tag,
  Transaction,
  TransactionType,
} from '../types/finance';
import { CURRENCIES } from '../data/defaults';
import { formatCurrency, formatShortDate } from '../utils/format';
import { PWAInstallButton } from './PWAInstallButton';

interface JarsDashboardViewProps {
  jarSummaries: JarBalanceSummary[];
  totals: { totalIncome: number; totalExpense: number; netBalance: number };
  transactions: Transaction[];
  categories: Category[];
  tags: Tag[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenNewTransaction: (type: TransactionType, jarId?: string) => void;
  onOpenJarEditor: (focusJarId?: string) => void;
  onSearchInLedger: (query: string) => void;
  onFilterLedgerByJar: (jarId: string) => void;
  onNavigateMethod: () => void;
  onNavigateLedger: () => void;
}

export const JarsDashboardView: React.FC<JarsDashboardViewProps> = ({
  jarSummaries,
  totals,
  transactions,
  categories,
  tags,
  currency,
  onChangeCurrency,
  onOpenNewTransaction,
  onOpenJarEditor,
  onSearchInLedger,
  onFilterLedgerByJar,
  onNavigateMethod,
  onNavigateLedger,
}) => {
  const [quickQuery, setQuickQuery] = useState('');

  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const jarMap = new Map(jarSummaries.map((s) => [s.jar.id, s.jar.name]));
  const tagMap = new Map(tags.map((t) => [t.id, t.name]));

  const recentTransactions = transactions.slice(0, 5);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchInLedger(quickQuery);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner modeled directly after the user's cobalt-to-violet reference palette */}
      <section className="relative overflow-hidden rounded-2xl border border-[#1E2E50]">
        <img
          src="/src/assets/images/hero_finance_backdrop_1796673228394.jpg"
          alt="Fondo arquitectónico minimalista"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
        />
        <div className="hero-cobalt-violet relative px-6 py-9 sm:px-10 sm:py-12 text-center">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-cyan-200/90">
            Método de T. Harv Eker · Gestión Financiera Personal
          </p>

          <h1 className="mt-3 font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Finanzas <span className="brand-gradient-text">Seis Tarros</span>
          </h1>

          {/* Signature cyan-outlined centerpiece frame displaying live net balance */}
          <div className="mt-6 inline-flex flex-col items-center rounded-full border-2 border-cyan-300/80 bg-[#081124]/65 px-8 py-3 backdrop-blur-sm">
            <span className="text-xs text-cyan-200/90">Balance disponible total</span>
            <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
              {formatCurrency(totals.netBalance, currency)}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-200/90">
            <span>
              Ingresos:{' '}
              <strong className="font-mono font-semibold text-white tabular-nums">
                {formatCurrency(totals.totalIncome, currency)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-cyan-300/70">·</span>
            <span>
              Gastos:{' '}
              <strong className="font-mono font-semibold text-white tabular-nums">
                {formatCurrency(totals.totalExpense, currency)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-cyan-300/70">·</span>
            <span>
              <strong className="font-mono font-semibold text-white tabular-nums">
                {transactions.length}
              </strong>{' '}
              movimientos registrados
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenNewTransaction('income')}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-xl brand-cta-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#060E1F]/50 transition-transform active:scale-[0.98] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Repartir ingreso</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenJarEditor()}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-cyan-300/50 bg-[#081124]/70 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#081124] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              <span>Editar tarros y %</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Crisp White Search Bar inspired directly by the user's reference image */}
      <form
        onSubmit={handleQuickSearchSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-[#040914]/50"
      >
        <div className="flex flex-1 items-center gap-3 px-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Buscar en el libro diario por descripción, categoría, tarro o #etiqueta..."
            className="w-full min-h-[44px] bg-transparent text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-[44px] rounded-xl brand-cta-gradient px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity"
        >
          Buscar
        </button>
      </form>

      {/* Toolbar: Distribution overview + Currency selector */}
      <section aria-labelledby="jars-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="jars-heading" className="font-editorial text-2xl sm:text-3xl font-bold text-white">
              Tus 6 Tarros Financieros
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Cada ingreso automático se reparte proporcionalmente según tu configuración editable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="currency-select" className="text-xs text-slate-400">
              Moneda:
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="min-h-[40px] rounded-lg border border-[#1E2E50] bg-[#0D1830] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Segmented Proportion Strip */}
        <div className="rounded-xl border border-[#1E2E50] bg-[#0D1830] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2.5">
            <span>Fórmula activa de distribución</span>
            <button
              type="button"
              onClick={onNavigateMethod}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-medium transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Cómo funciona el método</span>
            </button>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#081124]">
            {jarSummaries.map(({ jar }) => (
              <div
                key={jar.id}
                style={{ width: `${jar.percentage}%`, backgroundColor: jar.color }}
                className="h-full border-r border-[#060E1F]/60 last:border-r-0"
                title={`${jar.name}: ${jar.percentage}%`}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            {jarSummaries.map(({ jar }) => (
              <span key={jar.id} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-xs shrink-0"
                  style={{ backgroundColor: jar.color }}
                />
                <span>{jar.name}</span>
                <span className="font-mono text-slate-400 tabular-nums">{jar.percentage}%</span>
              </span>
            ))}
          </div>
        </div>

        {/* 6-Jar Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jarSummaries.map(({ jar, balance, totalIn, totalOut, transactionCount }) => {
            const remainingRatio = totalIn > 0 ? Math.max(0, Math.min(100, (balance / totalIn) * 100)) : 0;
            const isNegative = balance < 0;

            return (
              <article
                key={jar.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-5 transition-colors hover:border-cyan-400/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">{jar.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Asignación{' '}
                        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                          {jar.percentage}%
                        </span>{' '}
                        · {transactionCount} {transactionCount === 1 ? 'movimiento' : 'movimientos'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenJarEditor(jar.id)}
                      aria-label={`Editar ${jar.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-[#132240] transition-colors shrink-0"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4">
                    <p
                      className={`font-mono text-2xl font-bold tabular-nums tracking-tight ${
                        isNegative ? 'text-rose-400' : 'text-white'
                      }`}
                    >
                      {formatCurrency(balance, currency)}
                    </p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#081124]">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${totalIn > 0 ? remainingRatio : 0}%`,
                          backgroundColor: isNegative ? '#FB7185' : jar.color,
                        }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                      <span>+{formatCurrency(totalIn, currency)}</span>
                      <span>-{formatCurrency(totalOut, currency)}</span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-400 line-clamp-2">
                    {jar.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#1E2E50] pt-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenNewTransaction('expense', jar.id)}
                    className="min-h-[40px] rounded-lg border border-[#24375E] bg-[#081124] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Registrar gasto
                  </button>
                  <button
                    type="button"
                    onClick={() => onFilterLedgerByJar(jar.id)}
                    className="inline-flex items-center gap-1 min-h-[40px] px-2 text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
                  >
                    <span>Ver diario</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent Ledger Preview */}
      <section className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#1E2E50] px-5 py-4">
          <div>
            <h2 className="font-editorial text-xl font-bold text-white">Últimos movimientos</h2>
            <p className="text-xs text-slate-400">Vista rápida del libro diario</p>
          </div>
          <button
            type="button"
            onClick={onNavigateLedger}
            className="inline-flex items-center gap-1.5 min-h-[40px] text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
          >
            <span>Abrir Libro Diario</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-slate-300">Aún no hay movimientos registrados.</p>
            <button
              type="button"
              onClick={() => onOpenNewTransaction('income')}
              className="mt-4 min-h-[44px] rounded-xl brand-cta-gradient px-5 py-2 text-sm font-semibold text-white"
            >
              Registrar primer ingreso
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#1E2E50]">
            {recentTransactions.map((tx) => {
              const catName = tx.categoryId ? catMap.get(tx.categoryId) : undefined;
              const jarLabel =
                tx.type === 'income' && tx.distributionMode === 'auto'
                  ? 'Reparto en 6 tarros'
                  : tx.type === 'transfer'
                    ? `${jarMap.get(tx.jarId ?? '') ?? ''} → ${jarMap.get(tx.toJarId ?? '') ?? ''}`
                    : jarMap.get(tx.jarId ?? '') ?? 'Sin tarro';
              const tagNames = tx.tagIds
                .map((id) => tagMap.get(id))
                .filter(Boolean)
                .map((n) => `#${n}`);

              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#12213F]/60 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        tx.type === 'income'
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : tx.type === 'expense'
                            ? 'bg-fuchsia-500/15 text-fuchsia-300'
                            : 'bg-indigo-500/15 text-indigo-300'
                      }`}
                    >
                      {tx.type === 'income' ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{tx.description}</p>
                      <p className="mt-0.5 text-xs text-slate-400 truncate">
                        {formatShortDate(tx.date)} · {jarLabel}
                        {catName ? ` · ${catName}` : ''}
                        {tagNames.length > 0 ? ` · ${tagNames.join(' ')}` : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-sm sm:text-base font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      tx.type === 'income'
                        ? 'text-cyan-300'
                        : tx.type === 'expense'
                          ? 'text-slate-100'
                          : 'text-indigo-300'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
