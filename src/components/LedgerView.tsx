import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Category,
  CurrencyCode,
  Jar,
  Tag,
  Transaction,
  TransactionType,
} from '../types/finance';
import { exportTransactionsToCSV, formatCurrency, formatShortDate } from '../utils/format';

interface LedgerViewProps {
  transactions: Transaction[];
  jars: Jar[];
  categories: Category[];
  tags: Tag[];
  currency: CurrencyCode;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedJarFilter: string;
  onSelectedJarFilterChange: (jarId: string) => void;
  selectedTagFilter: string;
  onSelectedTagFilterChange: (tagId: string) => void;
  onOpenNewTransaction: (type?: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onExportJSON: () => void;
  onImportJSON: (raw: string) => { ok: boolean; error?: string };
  onClearTransactions: () => void;
  onResetSampleData: () => void;
}

export const LedgerView: React.FC<LedgerViewProps> = ({
  transactions,
  jars,
  categories,
  tags,
  currency,
  searchQuery,
  onSearchQueryChange,
  selectedJarFilter,
  onSelectedJarFilterChange,
  selectedTagFilter,
  onSelectedTagFilterChange,
  onOpenNewTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onExportJSON,
  onImportJSON,
  onClearTransactions,
  onResetSampleData,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const jarMap = useMemo(() => new Map(jars.map((j) => [j.id, j])), [jars]);
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...transactions]
      .sort((a, b) => (b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt))
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;

        if (selectedJarFilter) {
          const matchesPrimary = tx.jarId === selectedJarFilter || tx.toJarId === selectedJarFilter;
          const matchesAlloc = tx.allocations?.some((a) => a.jarId === selectedJarFilter) ?? false;
          if (!matchesPrimary && !matchesAlloc) return false;
        }

        if (categoryFilter && tx.categoryId !== categoryFilter) return false;

        if (selectedTagFilter && !tx.tagIds.includes(selectedTagFilter)) return false;

        if (dateFrom && tx.date < dateFrom) return false;
        if (dateTo && tx.date > dateTo) return false;

        if (q) {
          const cleanQ = q.replace(/^#/, '');
          const catName = tx.categoryId ? catMap.get(tx.categoryId)?.name.toLowerCase() ?? '' : '';
          const jarName = tx.jarId ? jarMap.get(tx.jarId)?.name.toLowerCase() ?? '' : '';
          const toJarName = tx.toJarId ? jarMap.get(tx.toJarId)?.name.toLowerCase() ?? '' : '';
          const txTags = tx.tagIds
            .map((id) => tagMap.get(id)?.name.toLowerCase() ?? '')
            .join(' ');
          const haystack = [
            tx.description.toLowerCase(),
            (tx.notes ?? '').toLowerCase(),
            catName,
            jarName,
            toJarName,
            txTags,
            String(tx.amount),
            tx.date,
          ].join(' ');
          if (!haystack.includes(cleanQ)) return false;
        }

        return true;
      });
  }, [
    transactions,
    typeFilter,
    selectedJarFilter,
    categoryFilter,
    selectedTagFilter,
    dateFrom,
    dateTo,
    searchQuery,
    catMap,
    jarMap,
    tagMap,
  ]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    }
    return {
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
      net: Math.round((income - expense) * 100) / 100,
    };
  }, [filtered]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    selectedJarFilter !== '' ||
    categoryFilter !== '' ||
    selectedTagFilter !== '' ||
    dateFrom !== '' ||
    dateTo !== '';

  const clearAllFilters = () => {
    onSearchQueryChange('');
    setTypeFilter('all');
    onSelectedJarFilterChange('');
    setCategoryFilter('');
    onSelectedTagFilterChange('');
    setDateFrom('');
    setDateTo('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJSON(String(reader.result ?? ''));
      setImportFeedback(
        result.ok
          ? { type: 'ok', text: 'Respaldo restaurado correctamente.' }
          : { type: 'err', text: result.error ?? 'Error al importar respaldo.' }
      );
      setTimeout(() => setImportFeedback(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Primary Utility Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
            Libro <span className="brand-gradient-text">Diario</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Consulta, filtra y busca cualquier transacción por texto, tarro, categoría, etiqueta o fecha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportTransactionsToCSV(filtered, jars, categories, tags)}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#24375E] bg-[#0D1830] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-cyan-300" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#24375E] bg-[#0D1830] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-violet-300" />
            <span>Respaldo JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-[#24375E] bg-[#0D1830] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-violet-300" />
            <span>Importar</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {importFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            importFeedback.type === 'ok'
              ? 'border-cyan-400/40 bg-cyan-950/40 text-cyan-100'
              : 'border-rose-400/40 bg-rose-950/40 text-rose-200'
          }`}
        >
          {importFeedback.text}
        </div>
      )}

      {/* High-contrast white search input matching the user's reference design */}
      <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-[#040914]/50">
        <div className="flex flex-1 items-center gap-3 px-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Buscar transacción por descripción, nota, categoría, tarro, #etiqueta o monto..."
            className="w-full min-h-[44px] bg-transparent text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onOpenNewTransaction('expense')}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] rounded-xl brand-cta-gradient px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Interactive segmented filter tabs */}
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#081124] p-1 border border-[#1E2E50]">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'income', label: 'Ingresos' },
                { id: 'expense', label: 'Gastos' },
                { id: 'transfer', label: 'Transferencias' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === tab.id
                    ? 'brand-cta-gradient text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            aria-label="Filtrar por tarro"
            value={selectedJarFilter}
            onChange={(e) => onSelectedJarFilterChange(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="">Todos los tarros</option>
            {jars.map((jar) => (
              <option key={jar.id} value={jar.id}>
                {jar.name} ({jar.percentage}%)
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por etiqueta"
            value={selectedTagFilter}
            onChange={(e) => onSelectedTagFilterChange(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="">Todas las etiquetas</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                #{tag.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Fecha desde"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          />

          <input
            type="date"
            aria-label="Fecha hasta"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Filtered Financial Summary Strip (clean unboxed metrics, tabular numerals) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#1E2E50] py-4">
        <div>
          <p className="text-xs text-slate-400">Movimientos</p>
          <p className="mt-0.5 font-mono text-lg font-semibold text-white tabular-nums">
            {filtered.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Ingresos filtrados</p>
          <p className="mt-0.5 font-mono text-lg font-semibold text-cyan-300 tabular-nums">
            +{formatCurrency(summary.income, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Gastos filtrados</p>
          <p className="mt-0.5 font-mono text-lg font-semibold text-fuchsia-300 tabular-nums">
            -{formatCurrency(summary.expense, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Balance neto</p>
          <p
            className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
              summary.net >= 0 ? 'text-white' : 'text-rose-400'
            }`}
          >
            {formatCurrency(summary.net, currency)}
          </p>
        </div>
      </div>

      {/* Ledger Table / List */}
      <div className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-medium text-white">
              {hasActiveFilters
                ? 'No se encontraron transacciones con esos criterios.'
                : 'Tu libro diario está vacío.'}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {hasActiveFilters
                ? 'Prueba ajustando el texto de búsqueda o quitando alguno de los filtros.'
                : 'Registra tu primer ingreso o gasto para ver tus tarros cobrar vida.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-[44px] rounded-xl border border-cyan-400/50 px-4 py-2 text-sm font-medium text-cyan-200 hover:bg-[#132240]"
                >
                  Mostrar todos los movimientos
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenNewTransaction('income')}
                  className="min-h-[44px] rounded-xl brand-cta-gradient px-5 py-2 text-sm font-semibold text-white"
                >
                  Registrar primer movimiento
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#1E2E50]">
            {filtered.map((tx) => {
              const cat = tx.categoryId ? catMap.get(tx.categoryId) : undefined;
              const jar = tx.jarId ? jarMap.get(tx.jarId) : undefined;
              const toJar = tx.toJarId ? jarMap.get(tx.toJarId) : undefined;
              const txTags = tx.tagIds
                .map((id) => tagMap.get(id))
                .filter((t): t is Tag => Boolean(t));

              const isAutoSplit =
                tx.type === 'income' && tx.distributionMode === 'auto' && (tx.allocations?.length ?? 0) > 0;
              const isExpanded = expandedTxId === tx.id;

              const typeText =
                tx.type === 'income'
                  ? 'Ingreso'
                  : tx.type === 'expense'
                    ? 'Gasto'
                    : 'Transferencia';

              const jarText = isAutoSplit
                ? 'Distribución en 6 tarros'
                : tx.type === 'transfer'
                  ? `${jar?.name ?? 'Origen'} → ${toJar?.name ?? 'Destino'}`
                  : jar?.name ?? 'Sin tarro';

              return (
                <div key={tx.id} className="px-4 sm:px-6 py-4 hover:bg-[#12213F]/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                          {formatShortDate(tx.date)}
                        </span>
                        <h3 className="text-sm sm:text-base font-medium text-white truncate">
                          {tx.description}
                        </h3>
                      </div>

                      {/* Clean unboxed metadata row with typographic separators */}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                        <span
                          className={
                            tx.type === 'income'
                              ? 'text-cyan-300 font-medium'
                              : tx.type === 'expense'
                                ? 'text-fuchsia-300 font-medium'
                                : 'text-indigo-300 font-medium'
                          }
                        >
                          {typeText}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-300">{jarText}</span>
                        {cat && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{cat.name}</span>
                          </>
                        )}
                        {txTags.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-cyan-200/80">
                              {txTags.map((t) => `#${t.name}`).join(' ')}
                            </span>
                          </>
                        )}
                      </div>

                      {tx.notes && (
                        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{tx.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span
                        className={`font-mono text-base sm:text-lg font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-cyan-300'
                            : tx.type === 'expense'
                              ? 'text-white'
                              : 'text-indigo-300'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatCurrency(tx.amount, currency)}
                      </span>

                      <div className="flex items-center gap-1">
                        {isAutoSplit && (
                          <button
                            type="button"
                            onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                            aria-label="Ver desglose por tarro"
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-[#162749] transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          aria-label={`Editar ${tx.description}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#162749] transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {confirmDeleteId === tx.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteTransaction(tx.id);
                                setConfirmDeleteId(null);
                              }}
                              className="min-h-[36px] rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-500"
                            >
                              Borrar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[36px] rounded-md border border-[#24375E] px-2 text-xs text-slate-300"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tx.id)}
                            aria-label={`Eliminar ${tx.description}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded breakdown of automatic 6-jar income allocation */}
                  {isAutoSplit && isExpanded && tx.allocations && (
                    <div className="mt-3 border-t border-[#1E2E50] pt-3">
                      <p className="text-xs font-medium text-slate-400 mb-2">
                        Desglose aplicado en esta fecha:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5">
                        {tx.allocations.map((alloc) => {
                          const target = jarMap.get(alloc.jarId);
                          return (
                            <div
                              key={alloc.jarId}
                              className="flex items-center justify-between text-xs py-0.5"
                            >
                              <span className="text-slate-300 truncate pr-2">
                                {target?.name ?? alloc.jarId} ({alloc.percentage}%)
                              </span>
                              <span className="font-mono text-cyan-300 tabular-nums shrink-0">
                                +{formatCurrency(alloc.amount, currency)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Data maintenance footer inside Ledger */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E2E50] bg-[#081124] px-5 py-3.5 text-xs text-slate-400">
        <span>Los datos se guardan localmente en este dispositivo para funcionar sin conexión.</span>
        <div className="flex flex-wrap items-center gap-3">
          {confirmClearAll ? (
            <div className="flex items-center gap-2">
              <span className="text-rose-300 font-medium">¿Vaciar todos los movimientos?</span>
              <button
                type="button"
                onClick={() => {
                  onClearTransactions();
                  setConfirmClearAll(false);
                }}
                className="min-h-[34px] rounded-md bg-rose-600 px-3 font-semibold text-white"
              >
                Sí, empezar en cero
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="min-h-[34px] rounded-md border border-[#24375E] px-2.5 text-slate-300"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[36px] text-slate-300 hover:text-rose-300 transition-colors"
              >
                Empezar libro desde cero
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onResetSampleData}
                className="min-h-[36px] text-slate-300 hover:text-cyan-300 transition-colors"
              >
                Restaurar datos de ejemplo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
