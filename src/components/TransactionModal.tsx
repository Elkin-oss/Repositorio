import React, { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  Category,
  CurrencyCode,
  Jar,
  Tag,
  Transaction,
  TransactionType,
} from '../types/finance';
import { formatCurrency, getTodayISO } from '../utils/format';

interface TransactionModalProps {
  isOpen: boolean;
  jars: Jar[];
  categories: Category[];
  tags: Tag[];
  currency: CurrencyCode;
  initialType?: TransactionType;
  initialJarId?: string;
  editingTransaction?: Transaction | null;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAt'>, editingId?: string) => void;
  onQuickAddCategory: (name: string, type: 'expense' | 'income', defaultJarId?: string) => Category;
  onQuickAddTag: (name: string) => Tag;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  jars,
  categories,
  tags,
  currency,
  initialType = 'expense',
  initialJarId,
  editingTransaction,
  onClose,
  onSave,
  onQuickAddCategory,
  onQuickAddTag,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [distributionMode, setDistributionMode] = useState<'auto' | 'single'>('auto');
  const [jarId, setJarId] = useState(initialJarId ?? jars[0]?.id ?? '');
  const [toJarId, setToJarId] = useState(jars[1]?.id ?? jars[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setShowNewCategory(false);
    setNewCategoryName('');
    setNewTagInput('');

    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setDescription(editingTransaction.description);
      setDate(editingTransaction.date);
      setNotes(editingTransaction.notes ?? '');
      setDistributionMode(editingTransaction.distributionMode ?? 'auto');
      setJarId(editingTransaction.jarId ?? jars[0]?.id ?? '');
      setToJarId(editingTransaction.toJarId ?? jars[1]?.id ?? jars[0]?.id ?? '');
      setCategoryId(editingTransaction.categoryId ?? '');
      setSelectedTagIds(editingTransaction.tagIds ?? []);
    } else {
      setType(initialType);
      setAmount('');
      setDescription('');
      setDate(getTodayISO());
      setNotes('');
      setDistributionMode('auto');
      const fallbackJar = initialJarId ?? jars[0]?.id ?? '';
      setJarId(fallbackJar);
      const secondJar = jars.find((j) => j.id !== fallbackJar)?.id ?? fallbackJar;
      setToJarId(secondJar);
      setCategoryId('');
      setSelectedTagIds([]);
    }
  }, [isOpen, editingTransaction, initialType, initialJarId, jars]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === (type === 'income' ? 'income' : 'expense')),
    [categories, type]
  );

  const numericAmount = parseFloat(amount.replace(',', '.')) || 0;

  const autoPreview = useMemo(() => {
    if (numericAmount <= 0) return [];
    return jars.map((jar) => ({
      jar,
      amount: Math.round(((numericAmount * jar.percentage) / 100) * 100) / 100,
    }));
  }, [numericAmount, jars]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    const chosen = categories.find((c) => c.id === nextCatId);
    if (chosen?.defaultJarId && type === 'expense') {
      setJarId(chosen.defaultJarId);
    }
  };

  const handleCreateQuickCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const catType = type === 'income' ? 'income' : 'expense';
    const created = onQuickAddCategory(trimmed, catType, catType === 'expense' ? jarId : undefined);
    setCategoryId(created.id);
    setNewCategoryName('');
    setShowNewCategory(false);
  };

  const handleCreateQuickTag = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    const created = onQuickAddTag(trimmed);
    if (!selectedTagIds.includes(created.id)) {
      setSelectedTagIds((prev) => [...prev, created.id]);
    }
    setNewTagInput('');
  };

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setError('Ingresa un monto mayor que cero.');
      return;
    }
    if (!description.trim()) {
      setError('Agrega una descripción breve para identificar el movimiento.');
      return;
    }
    if (type === 'transfer' && jarId === toJarId) {
      setError('Selecciona dos tarros distintos para realizar la transferencia.');
      return;
    }

    const base: Omit<Transaction, 'id' | 'createdAt'> = {
      date,
      type,
      amount: Math.round(numericAmount * 100) / 100,
      description: description.trim(),
      notes: notes.trim() || undefined,
      categoryId: type === 'transfer' ? undefined : categoryId || undefined,
      tagIds: selectedTagIds,
    };

    if (type === 'income') {
      if (distributionMode === 'auto') {
        base.distributionMode = 'auto';
        base.allocations = jars.map((jar) => ({
          jarId: jar.id,
          percentage: jar.percentage,
          amount: Math.round(((numericAmount * jar.percentage) / 100) * 100) / 100,
        }));
      } else {
        base.distributionMode = 'single';
        base.jarId = jarId;
      }
    } else if (type === 'expense') {
      base.jarId = jarId;
    } else {
      base.jarId = jarId;
      base.toJarId = toJarId;
    }

    onSave(base, editingTransaction?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040914]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="flex max-h-[92vh] w-full sm:max-w-xl flex-col rounded-t-3xl sm:rounded-2xl border border-[#1E2E50] bg-[#0D1830] shadow-2xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-center justify-between gap-4 border-b border-[#1E2E50] px-6 py-4">
          <h2 id="tx-modal-title" className="font-editorial text-xl font-bold text-white">
            {editingTransaction ? 'Editar movimiento' : 'Registrar movimiento'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Segmented Type Selector */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#081124] p-1 border border-[#1E2E50]">
              {(
                [
                  { id: 'income', label: 'Ingreso' },
                  { id: 'expense', label: 'Gasto' },
                  { id: 'transfer', label: 'Transferir' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setType(tab.id);
                    setCategoryId('');
                    setError('');
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    type === tab.id
                      ? 'brand-cta-gradient text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            {/* Amount & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tx-amount" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Monto ({currency})
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  step="any"
                  min="0"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 font-mono text-base font-semibold text-white tabular-nums placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>

              <div>
                <label htmlFor="tx-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Fecha
                </label>
                <input
                  id="tx-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="tx-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
                Descripción
              </label>
              <input
                id="tx-desc"
                type="text"
                required
                maxLength={100}
                placeholder={
                  type === 'income'
                    ? 'Ej. Pago quincenal, venta o honorarios'
                    : type === 'expense'
                      ? 'Ej. Mercado semanal, libro o cena'
                      : 'Ej. Rebalanceo de ahorro'
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            </div>

            {/* Jar Distribution / Selection */}
            {type === 'income' && (
              <div className="space-y-3">
                <span className="block text-xs font-medium text-slate-300">
                  Modo de distribución en los tarros
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDistributionMode('auto')}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm font-medium transition-colors ${
                      distributionMode === 'auto'
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                        : 'border-[#24375E] bg-[#081124] text-slate-300 hover:text-white'
                    }`}
                  >
                    Automática (6 tarros según %)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistributionMode('single')}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-xs sm:text-sm font-medium transition-colors ${
                      distributionMode === 'single'
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                        : 'border-[#24375E] bg-[#081124] text-slate-300 hover:text-white'
                    }`}
                  >
                    Directo a un solo tarro
                  </button>
                </div>

                {distributionMode === 'auto' ? (
                  numericAmount > 0 && (
                    <div className="rounded-xl border border-[#1E2E50] bg-[#081124] p-3.5">
                      <p className="text-xs font-medium text-slate-400 mb-2">
                        Reparto automático según tus porcentajes actuales:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5">
                        {autoPreview.map(({ jar, amount: share }) => (
                          <div key={jar.id} className="flex items-center justify-between text-xs py-0.5">
                            <span className="text-slate-300 truncate pr-2">
                              {jar.name} ({jar.percentage}%)
                            </span>
                            <span className="font-mono font-medium text-cyan-300 tabular-nums shrink-0">
                              {formatCurrency(share, currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ) : (
                  <div>
                    <label htmlFor="tx-jar-income" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Tarro destino
                    </label>
                    <select
                      id="tx-jar-income"
                      value={jarId}
                      onChange={(e) => setJarId(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      {jars.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.name} ({j.percentage}%)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {type === 'expense' && (
              <div>
                <label htmlFor="tx-jar-expense" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Descontar del tarro
                </label>
                <select
                  id="tx-jar-expense"
                  value={jarId}
                  onChange={(e) => setJarId(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {jars.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.name} ({j.percentage}%)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {type === 'transfer' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tx-jar-from" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Desde el tarro
                  </label>
                  <select
                    id="tx-jar-from"
                    value={jarId}
                    onChange={(e) => setJarId(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {jars.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="tx-jar-to" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Hacia el tarro
                  </label>
                  <select
                    id="tx-jar-to"
                    value={toJarId}
                    onChange={(e) => setToJarId(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {jars.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Category selector + Quick create */}
            {type !== 'transfer' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="tx-category" className="text-xs font-medium text-slate-300">
                    Categoría
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewCategory((prev) => !prev)}
                    className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    {showNewCategory ? 'Cancelar nueva' : '+ Nueva categoría'}
                  </button>
                </div>

                {showNewCategory ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nombre de categoría..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 min-h-[44px] rounded-lg border border-cyan-400/60 bg-[#081124] px-3 text-sm text-white placeholder-slate-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateQuickCategory}
                      className="min-h-[44px] rounded-lg bg-cyan-500/20 border border-cyan-400/50 px-4 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                    >
                      Crear
                    </button>
                  </div>
                ) : (
                  <select
                    id="tx-category"
                    value={categoryId}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="">Sin categoría</option>
                    {filteredCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Tags selector + Quick create */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                Etiquetas (selecciona o crea una nueva)
              </span>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {tags.map((tag) => {
                  const active = selectedTagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-100'
                          : 'bg-[#081124] border border-[#24375E] text-slate-300 hover:text-white'
                      }`}
                    >
                      #{tag.name}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Agregar etiqueta (ej. viaje, factura)"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateQuickTag();
                    }
                  }}
                  className="flex-1 min-h-[40px] rounded-lg border border-[#1E2E50] bg-[#081124] px-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCreateQuickTag}
                  className="inline-flex items-center gap-1 min-h-[40px] rounded-lg border border-[#24375E] bg-[#11203D] px-3 text-xs font-medium text-slate-200 hover:text-white hover:border-cyan-400/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Añadir</span>
                </button>
              </div>
            </div>

            {/* Optional Notes */}
            <div>
              <label htmlFor="tx-notes" className="block text-xs font-medium text-slate-300 mb-1.5">
                Notas adicionales (opcional)
              </label>
              <textarea
                id="tx-notes"
                rows={2}
                maxLength={240}
                placeholder="Detalles de referencia o comprobante..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#1E2E50] bg-[#081124] px-6 py-4 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-[#24375E] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#13213E] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg brand-cta-gradient px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-950/40"
            >
              {editingTransaction ? 'Guardar cambios' : 'Registrar movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
