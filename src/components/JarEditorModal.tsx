import React, { useEffect, useState } from 'react';
import { RotateCcw, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Jar } from '../types/finance';
import { DEFAULT_JARS, JAR_COLOR_OPTIONS } from '../data/defaults';

interface JarEditorModalProps {
  isOpen: boolean;
  jars: Jar[];
  focusJarId?: string | null;
  onClose: () => void;
  onSave: (updatedJars: Jar[]) => void;
}

export const JarEditorModal: React.FC<JarEditorModalProps> = ({
  isOpen,
  jars,
  focusJarId,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<Jar[]>(jars);

  useEffect(() => {
    if (isOpen) {
      setDraft(jars.map((j) => ({ ...j })));
    }
  }, [isOpen, jars]);

  if (!isOpen) return null;

  const totalPct = Math.round(draft.reduce((acc, j) => acc + (Number(j.percentage) || 0), 0) * 100) / 100;
  const diff = Math.round((100 - totalPct) * 100) / 100;
  const isValid =
    Math.abs(totalPct - 100) < 0.01 &&
    draft.every((j) => j.name.trim().length > 0 && j.percentage >= 0 && j.percentage <= 100);

  const handleChange = (id: string, field: keyof Jar, value: string | number) => {
    setDraft((prev) =>
      prev.map((j) => {
        if (j.id !== id) return j;
        if (field === 'percentage') {
          const num = Number(value);
          const safe = Number.isNaN(num) ? 0 : Math.max(0, Math.min(100, num));
          return { ...j, percentage: safe };
        }
        return { ...j, [field]: value };
      })
    );
  };

  const handleRestoreDefaults = () => {
    setDraft(
      draft.map((j) => {
        const def = DEFAULT_JARS.find((d) => d.id === j.id);
        return def ? { ...def } : j;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave(
      draft.map((j) => ({
        ...j,
        name: j.name.trim(),
        description: j.description.trim(),
      }))
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040914]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jar-editor-title"
    >
      <div className="flex max-h-[92vh] w-full sm:max-w-3xl flex-col rounded-t-3xl sm:rounded-2xl border border-[#1E2E50] bg-[#0D1830] shadow-2xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-center justify-between gap-4 border-b border-[#1E2E50] px-6 py-4">
          <div>
            <h2 id="jar-editor-title" className="font-editorial text-xl sm:text-2xl font-bold text-white">
              Personalizar Tarros y Porcentajes
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
              Edita el nombre, porcentaje y propósito de cada tarro. La suma total debe ser 100%.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor de tarros"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live total meter */}
        <div className="border-b border-[#1E2E50] bg-[#081124] px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              {Math.abs(diff) < 0.01 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
                  <span className="font-medium text-cyan-200">
                    Distribución exacta: <span className="font-mono tabular-nums font-semibold">100%</span>
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="font-medium text-amber-200">
                    Total actual: <span className="font-mono tabular-nums font-semibold">{totalPct}%</span>{' '}
                    ({diff > 0 ? `faltan ${diff}%` : `sobran ${Math.abs(diff)}%`})
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors min-h-[36px] px-2 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restaurar 55 / 10 / 10 / 10 / 10 / 5</span>
            </button>
          </div>

          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-[#13213E]">
            {draft.map((jar) => (
              <div
                key={jar.id}
                style={{
                  width: `${Math.min(100, jar.percentage)}%`,
                  backgroundColor: jar.color,
                }}
                className="h-full transition-all duration-150"
                title={`${jar.name}: ${jar.percentage}%`}
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {draft.map((jar, index) => (
              <div
                key={jar.id}
                className={`border-b border-[#1E2E50] pb-5 last:border-b-0 last:pb-0 ${
                  focusJarId === jar.id ? 'bg-[#122242]/60 -mx-3 px-3 py-3 rounded-xl' : ''
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-5">
                    <label
                      htmlFor={`jar-name-${jar.id}`}
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      0{index + 1}. Nombre del tarro
                    </label>
                    <input
                      id={`jar-name-${jar.id}`}
                      type="text"
                      required
                      maxLength={42}
                      value={jar.name}
                      onChange={(e) => handleChange(jar.id, 'name', e.target.value)}
                      className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor={`jar-pct-${jar.id}`}
                      className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1.5"
                    >
                      <span>Porcentaje asignado</span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        Base: {jar.defaultPercentage}%
                      </span>
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        aria-label={`Deslizador porcentaje ${jar.name}`}
                        value={jar.percentage}
                        onChange={(e) => handleChange(jar.id, 'percentage', Number(e.target.value))}
                        className="flex-1 accent-cyan-400 cursor-pointer"
                      />
                      <div className="relative w-20 shrink-0">
                        <input
                          id={`jar-pct-${jar.id}`}
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={jar.percentage}
                          onChange={(e) => handleChange(jar.id, 'percentage', e.target.value)}
                          className="w-full min-h-[44px] rounded-lg border border-[#24375E] bg-[#081124] pl-2.5 pr-6 py-2 text-right font-mono text-sm text-white tabular-nums focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                          %
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <span className="block text-xs font-medium text-slate-300 mb-1.5">
                      Color de barra
                    </span>
                    <div className="flex items-center gap-2 min-h-[44px]">
                      {JAR_COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleChange(jar.id, 'color', opt.hex)}
                          aria-label={`Color ${opt.label} para ${jar.name}`}
                          className={`h-7 w-7 rounded-full transition-transform ${
                            jar.color === opt.hex
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0D1830] scale-110'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-12">
                    <label
                      htmlFor={`jar-desc-${jar.id}`}
                      className="block text-xs font-medium text-slate-400 mb-1"
                    >
                      Descripción o regla personal
                    </label>
                    <input
                      id={`jar-desc-${jar.id}`}
                      type="text"
                      maxLength={140}
                      value={jar.description}
                      onChange={(e) => handleChange(jar.id, 'description', e.target.value)}
                      className="w-full min-h-[40px] rounded-lg border border-[#1E2E50] bg-[#081124]/80 px-3 py-1.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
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
              disabled={!isValid}
              className={`min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold text-white transition-all ${
                isValid
                  ? 'brand-cta-gradient shadow-lg shadow-blue-950/40'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
