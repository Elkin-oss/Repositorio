import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Category, Jar, Tag, Transaction } from '../types/finance';

interface CategoriesTagsViewProps {
  categories: Category[];
  tags: Tag[];
  jars: Jar[];
  transactions: Transaction[];
  onAddCategory: (name: string, type: 'expense' | 'income', defaultJarId?: string) => void;
  onUpdateCategory: (id: string, updates: Partial<Omit<Category, 'id'>>) => void;
  onDeleteCategory: (id: string) => void;
  onAddTag: (name: string) => void;
  onUpdateTag: (id: string, name: string) => void;
  onDeleteTag: (id: string) => void;
  onFilterLedgerByTag: (tagId: string) => void;
}

export const CategoriesTagsView: React.FC<CategoriesTagsViewProps> = ({
  categories,
  tags,
  jars,
  transactions,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddTag,
  onUpdateTag,
  onDeleteTag,
  onFilterLedgerByTag,
}) => {
  // New Category form state
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<'expense' | 'income'>('expense');
  const [catJarId, setCatJarId] = useState(jars[0]?.id ?? '');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatJarId, setEditCatJarId] = useState('');
  const [catFilterTab, setCatFilterTab] = useState<'all' | 'expense' | 'income'>('all');

  // New Tag form state
  const [tagName, setTagName] = useState('');
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editTagName, setEditTagName] = useState('');

  const jarMap = useMemo(() => new Map(jars.map((j) => [j.id, j.name])), [jars]);

  const categoryUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.categoryId) {
        counts.set(tx.categoryId, (counts.get(tx.categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [transactions]);

  const tagUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tx of transactions) {
      for (const tid of tx.tagIds) {
        counts.set(tid, (counts.get(tid) ?? 0) + 1);
      }
    }
    return counts;
  }, [transactions]);

  const visibleCategories = useMemo(
    () =>
      categories.filter((c) => (catFilterTab === 'all' ? true : c.type === catFilterTab)),
    [categories, catFilterTab]
  );

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory(catName.trim(), catType, catType === 'expense' ? catJarId || undefined : undefined);
    setCatName('');
  };

  const startEditCategory = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatJarId(cat.defaultJarId ?? '');
  };

  const saveEditCategory = (id: string) => {
    if (!editCatName.trim()) return;
    onUpdateCategory(id, {
      name: editCatName.trim(),
      defaultJarId: editCatJarId || undefined,
    });
    setEditingCatId(null);
  };

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    onAddTag(tagName.trim());
    setTagName('');
  };

  const startEditTag = (tag: Tag) => {
    setEditingTagId(tag.id);
    setEditTagName(tag.name);
  };

  const saveEditTag = (id: string) => {
    if (!editTagName.trim()) return;
    onUpdateTag(id, editTagName.trim());
    setEditingTagId(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
          Categorías y <span className="brand-gradient-text">Etiquetas</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Organiza tus movimientos con categorías personalizadas (vinculables a un tarro) y etiquetas flexibles para búsquedas rápidas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Categories Column */}
        <section className="lg:col-span-7 rounded-2xl border border-[#1E2E50] bg-[#0D1830] overflow-hidden">
          <div className="border-b border-[#1E2E50] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-xl font-bold text-white">Categorías</h2>
                <p className="text-xs text-slate-400">
                  {categories.length} registradas · Asigna un tarro sugerido para agilizar gastos.
                </p>
              </div>

              <div className="inline-flex items-center gap-1 rounded-lg bg-[#081124] p-1 border border-[#1E2E50]">
                {(
                  [
                    { id: 'all', label: 'Todas' },
                    { id: 'expense', label: 'Gastos' },
                    { id: 'income', label: 'Ingresos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCatFilterTab(tab.id)}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      catFilterTab === tab.id
                        ? 'brand-cta-gradient text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Create Category Form */}
            <form onSubmit={handleCreateCategory} className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                maxLength={50}
                placeholder="Nueva categoría (ej. Salud, Mascotas, Bonos)"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="sm:col-span-5 min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />

              <select
                aria-label="Tipo de categoría"
                value={catType}
                onChange={(e) => setCatType(e.target.value as 'expense' | 'income')}
                className="sm:col-span-3 min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                <option value="expense">Gasto</option>
                <option value="income">Ingreso</option>
              </select>

              <select
                aria-label="Tarro predeterminado"
                disabled={catType === 'income'}
                value={catType === 'income' ? '' : catJarId}
                onChange={(e) => setCatJarId(e.target.value)}
                className="sm:col-span-4 min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3 text-xs sm:text-sm text-slate-100 disabled:opacity-40 focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Sin tarro sugerido</option>
                {jars.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name}
                  </option>
                ))}
              </select>

              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 min-h-[42px] rounded-lg brand-cta-gradient px-4 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Crear categoría</span>
                </button>
              </div>
            </form>
          </div>

          <ul className="divide-y divide-[#1E2E50]">
            {visibleCategories.length === 0 ? (
              <li className="px-5 py-8 text-center text-sm text-slate-400">
                No hay categorías en este filtro.
              </li>
            ) : (
              visibleCategories.map((cat) => {
                const count = categoryUsage.get(cat.id) ?? 0;
                const isEditing = editingCatId === cat.id;

                return (
                  <li key={cat.id} className="px-5 py-3.5 hover:bg-[#12213F]/50 transition-colors">
                    {isEditing ? (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="flex-1 min-h-[40px] rounded-lg border border-cyan-400/60 bg-[#081124] px-3 text-sm text-white focus:outline-none"
                        />
                        {cat.type === 'expense' && (
                          <select
                            value={editCatJarId}
                            onChange={(e) => setEditCatJarId(e.target.value)}
                            className="min-h-[40px] rounded-lg border border-[#24375E] bg-[#081124] px-2.5 text-xs text-slate-100"
                          >
                            <option value="">Sin tarro sugerido</option>
                            {jars.map((j) => (
                              <option key={j.id} value={j.id}>
                                {j.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEditCategory(cat.id)}
                            aria-label="Guardar categoría"
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            aria-label="Cancelar edición"
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{cat.name}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            <span
                              className={
                                cat.type === 'income' ? 'text-cyan-300' : 'text-fuchsia-300'
                              }
                            >
                              {cat.type === 'income' ? 'Ingreso' : 'Gasto'}
                            </span>
                            {cat.defaultJarId && jarMap.get(cat.defaultJarId) && (
                              <>
                                {' · '}
                                <span>Tarro: {jarMap.get(cat.defaultJarId)}</span>
                              </>
                            )}
                            {' · '}
                            <span className="font-mono tabular-nums">
                              {count} {count === 1 ? 'uso' : 'usos'}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            aria-label={`Editar ${cat.name}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#162749]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCategory(cat.id)}
                            aria-label={`Eliminar ${cat.name}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Tags Column */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1E2E50] bg-[#0D1830] overflow-hidden">
          <div className="border-b border-[#1E2E50] p-5">
            <h2 className="font-editorial text-xl font-bold text-white">Etiquetas</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Agrupa movimientos transversales (#efectivo, #viaje, #proyecto) sin importar el tarro.
            </p>

            <form onSubmit={handleCreateTag} className="mt-4 flex gap-2">
              <input
                type="text"
                required
                maxLength={32}
                placeholder="Nueva etiqueta (ej. deducible)"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                className="flex-1 min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg brand-cta-gradient px-4 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Crear</span>
              </button>
            </form>
          </div>

          <ul className="divide-y divide-[#1E2E50]">
            {tags.length === 0 ? (
              <li className="px-5 py-8 text-center text-sm text-slate-400">
                Crea tu primera etiqueta para clasificar transacciones.
              </li>
            ) : (
              tags.map((tag) => {
                const count = tagUsage.get(tag.id) ?? 0;
                const isEditing = editingTagId === tag.id;

                return (
                  <li key={tag.id} className="px-5 py-3.5 hover:bg-[#12213F]/50 transition-colors">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editTagName}
                          onChange={(e) => setEditTagName(e.target.value)}
                          className="flex-1 min-h-[40px] rounded-lg border border-cyan-400/60 bg-[#081124] px-3 text-sm text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => saveEditTag(tag.id)}
                          aria-label="Guardar etiqueta"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTagId(null)}
                          aria-label="Cancelar"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-cyan-200 truncate">#{tag.name}</p>
                          <p className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums">
                            {count} {count === 1 ? 'transacción' : 'transacciones'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onFilterLedgerByTag(tag.id)}
                            className="inline-flex items-center gap-1 min-h-[38px] px-2 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors"
                          >
                            <span>Filtrar</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditTag(tag)}
                            aria-label={`Renombrar #${tag.name}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#162749]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTag(tag.id)}
                            aria-label={`Eliminar #${tag.name}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
    </div>
  );
};
