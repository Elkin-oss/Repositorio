import { useState } from 'react';
import { BookOpen, Layers, Plus, ReceiptText, Tags } from 'lucide-react';
import { AppView, Transaction, TransactionType } from './types/finance';
import { useFinanceStore } from './hooks/useFinanceStore';
import { JarsDashboardView } from './components/JarsDashboardView';
import { LedgerView } from './components/LedgerView';
import { CategoriesTagsView } from './components/CategoriesTagsView';
import { MethodGuideView } from './components/MethodGuideView';
import { TransactionModal } from './components/TransactionModal';
import { JarEditorModal } from './components/JarEditorModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const NAV_ITEMS: Array<{ id: AppView; label: string; shortLabel: string; icon: typeof Layers }> = [
  { id: 'tarros', label: 'Tarros', shortLabel: 'Tarros', icon: Layers },
  { id: 'diario', label: 'Libro Diario', shortLabel: 'Diario', icon: ReceiptText },
  { id: 'categorias', label: 'Categorías', shortLabel: 'Categorías', icon: Tags },
  { id: 'metodo', label: 'Método', shortLabel: 'Método', icon: BookOpen },
];

export default function App() {
  const {
    state,
    jarSummaries,
    totals,
    updateJars,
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
  } = useFinanceStore();

  const [activeView, setActiveView] = useState<AppView>('tarros');

  // Shared ledger filters so clicking a jar/tag or quick search jumps cleanly to Libro Diario
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerJarFilter, setLedgerJarFilter] = useState('');
  const [ledgerTagFilter, setLedgerTagFilter] = useState('');

  // Modal states
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txInitialType, setTxInitialType] = useState<TransactionType>('income');
  const [txInitialJarId, setTxInitialJarId] = useState<string | undefined>(undefined);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [jarEditorOpen, setJarEditorOpen] = useState(false);
  const [focusJarId, setFocusJarId] = useState<string | null>(null);

  const openNewTransaction = (type: TransactionType = 'income', jarId?: string) => {
    setEditingTx(null);
    setTxInitialType(type);
    setTxInitialJarId(jarId);
    setTxModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxInitialType(tx.type);
    setTxInitialJarId(tx.jarId);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id' | 'createdAt'>,
    editingId?: string
  ) => {
    if (editingId) {
      updateTransaction(editingId, txData);
    } else {
      addTransaction(txData);
    }
  };

  const openJarEditor = (jarId?: string) => {
    setFocusJarId(jarId ?? null);
    setJarEditorOpen(true);
  };

  const handleSearchInLedger = (query: string) => {
    setLedgerSearch(query);
    setActiveView('diario');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterLedgerByJar = (jarId: string) => {
    setLedgerJarFilter(jarId);
    setLedgerTagFilter('');
    setActiveView('diario');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterLedgerByTag = (tagId: string) => {
    setLedgerTagFilter(tagId);
    setLedgerJarFilter('');
    setActiveView('diario');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#060E1F] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 exact zones (Wordmark — 4 single-line links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 border-b border-[#1A2847] bg-[#081124]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('tarros')}
            className="font-editorial text-xl sm:text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
          >
            Seis Tarros
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links (Desktop) */}
          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-cyan-400'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <button
            type="button"
            onClick={() => openNewTransaction('income')}
            className="inline-flex items-center gap-1.5 min-h-[40px] md:min-h-[42px] rounded-xl brand-cta-gradient px-3.5 md:px-4 py-2 text-xs md:text-sm font-semibold text-white shadow-md shadow-blue-950/40 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Movimiento</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-6 pb-24 md:py-8">
        {activeView === 'tarros' && (
          <JarsDashboardView
            jarSummaries={jarSummaries}
            totals={totals}
            transactions={state.transactions}
            categories={state.categories}
            tags={state.tags}
            currency={state.currency}
            onChangeCurrency={setCurrency}
            onOpenNewTransaction={openNewTransaction}
            onOpenJarEditor={openJarEditor}
            onSearchInLedger={handleSearchInLedger}
            onFilterLedgerByJar={handleFilterLedgerByJar}
            onNavigateMethod={() => navigateTo('metodo')}
            onNavigateLedger={() => navigateTo('diario')}
          />
        )}

        {activeView === 'diario' && (
          <LedgerView
            transactions={state.transactions}
            jars={state.jars}
            categories={state.categories}
            tags={state.tags}
            currency={state.currency}
            searchQuery={ledgerSearch}
            onSearchQueryChange={setLedgerSearch}
            selectedJarFilter={ledgerJarFilter}
            onSelectedJarFilterChange={setLedgerJarFilter}
            selectedTagFilter={ledgerTagFilter}
            onSelectedTagFilterChange={setLedgerTagFilter}
            onOpenNewTransaction={openNewTransaction}
            onEditTransaction={openEditTransaction}
            onDeleteTransaction={deleteTransaction}
            onExportJSON={exportBackupJSON}
            onImportJSON={importBackupJSON}
            onClearTransactions={clearTransactions}
            onResetSampleData={resetWithSampleData}
          />
        )}

        {activeView === 'categorias' && (
          <CategoriesTagsView
            categories={state.categories}
            tags={state.tags}
            jars={state.jars}
            transactions={state.transactions}
            onAddCategory={addCategory}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
            onAddTag={addTag}
            onUpdateTag={updateTag}
            onDeleteTag={deleteTag}
            onFilterLedgerByTag={handleFilterLedgerByTag}
          />
        )}

        {activeView === 'metodo' && (
          <MethodGuideView
            jars={state.jars}
            currency={state.currency}
            onOpenJarEditor={() => openJarEditor()}
            onOpenNewIncome={() => openNewTransaction('income')}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#1A2847] bg-[#060E1F]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-xs text-slate-400">
          <span>Seis Tarros · Finanzas personales basadas en el método de T. Harv Eker</span>
          <span>Almacenamiento privado en tu dispositivo</span>
        </div>
      </footer>

      {/* Ergonomic Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#1A2847] bg-[#081124]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                  isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <TransactionModal
        isOpen={txModalOpen}
        jars={state.jars}
        categories={state.categories}
        tags={state.tags}
        currency={state.currency}
        initialType={txInitialType}
        initialJarId={txInitialJarId}
        editingTransaction={editingTx}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTransaction}
        onQuickAddCategory={addCategory}
        onQuickAddTag={addTag}
      />

      <JarEditorModal
        isOpen={jarEditorOpen}
        jars={state.jars}
        focusJarId={focusJarId}
        onClose={() => setJarEditorOpen(false)}
        onSave={updateJars}
      />

      <OfflineIndicator />
    </div>
  );
}
