import React, { useState } from 'react';
import { Calculator, SlidersHorizontal, Plus } from 'lucide-react';
import { CurrencyCode, Jar } from '../types/finance';
import { METHOD_BENEFITS, METHOD_PRINCIPLES } from '../data/defaults';
import { formatCurrency } from '../utils/format';

interface MethodGuideViewProps {
  jars: Jar[];
  currency: CurrencyCode;
  onOpenJarEditor: () => void;
  onOpenNewIncome: () => void;
}

export const MethodGuideView: React.FC<MethodGuideViewProps> = ({
  jars,
  currency,
  onOpenJarEditor,
  onOpenNewIncome,
}) => {
  const [simAmount, setSimAmount] = useState('3000');
  const numericSim = parseFloat(simAmount.replace(',', '.')) || 0;

  return (
    <div className="space-y-10">
      {/* Editorial Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#1E2E50]">
        <img
          src="/src/assets/images/hero_finance_backdrop_1796673228394.jpg"
          alt="Fondo editorial del método financiero"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="hero-cobalt-violet relative px-6 py-10 sm:px-10 sm:py-12">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-cyan-200/90">
            Fundamentos · Los Secretos de la Mente Millonaria
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-5xl font-bold text-white max-w-3xl">
            El Método de los <span className="brand-gradient-text">6 Tarros</span> de T. Harv Eker
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-200">
            Un sistema práctico de administración personal que divide cada ingreso neto en seis cuentas con un propósito definido. Su principio central es directo: el hábito de administrar bien tu dinero es más determinante que la cantidad con la que empiezas.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenNewIncome}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-xl brand-cta-gradient px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Aplicar a un ingreso</span>
            </button>
            <button
              type="button"
              onClick={onOpenJarEditor}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-cyan-300/50 bg-[#081124]/70 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#081124] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              <span>Adaptar nombres y porcentajes</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Income Distribution Simulator */}
      <section className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#1E2E50]">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Simulador en vivo</span>
            </div>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-white">
              Calcula cómo se reparte tu ingreso mensual
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Escribe un monto de ingreso y observa el cálculo exacto usando tus nombres y porcentajes actuales.
            </p>
          </div>

          <div className="w-full lg:w-72">
            <label htmlFor="sim-income" className="block text-xs font-medium text-slate-300 mb-1.5">
              Ingreso neto a simular ({currency})
            </label>
            <input
              id="sim-income"
              type="number"
              min="0"
              step="any"
              value={simAmount}
              onChange={(e) => setSimAmount(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-cyan-400/50 bg-[#081124] px-4 font-mono text-lg font-bold text-white tabular-nums focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jars.map((jar) => {
            const share = Math.round(((numericSim * jar.percentage) / 100) * 100) / 100;
            return (
              <div
                key={jar.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#1E2E50] bg-[#081124] px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{jar.name}</p>
                  <p className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums">
                    Tu ajuste: {jar.percentage}% · Base: {jar.defaultPercentage}%
                  </p>
                </div>
                <span className="font-mono text-base font-bold text-cyan-300 tabular-nums shrink-0">
                  {formatCurrency(share, currency)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* What each jar does (synced with user's editable names & %) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white">
              Qué representa cada uno de los 6 tarros
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Cada tarro cumple una función psicológica y financiera complementaria.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenJarEditor}
            className="text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors self-start sm:self-auto"
          >
            Editar nombres o porcentajes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jars.map((jar, idx) => (
            <article
              key={jar.id}
              className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-5 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-base font-semibold text-white">
                  <span className="font-mono text-cyan-300 mr-2">0{idx + 1}.</span>
                  {jar.name}
                </h3>
                <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums shrink-0">
                  {jar.percentage}%
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-[#081124] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.min(100, jar.percentage)}%`, backgroundColor: jar.color }}
                />
              </div>
              <p className="text-sm leading-relaxed text-slate-300">{jar.description}</p>
              <p className="text-xs text-slate-400">
                Fórmula original de T. Harv Eker: <span className="font-mono">{jar.defaultPercentage}%</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="space-y-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white">
            Beneficios clave de aplicar este método
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Por qué miles de personas adoptan los 6 tarros frente a presupuestos rígidos que suelen abandonarse.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {METHOD_BENEFITS.map((benefit) => (
            <div
              key={benefit.number}
              className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-5"
            >
              <span className="font-mono text-xs font-semibold text-cyan-300">
                {benefit.number}.
              </span>
              <h3 className="mt-1.5 text-base font-semibold text-white leading-snug">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Practical Golden Rules */}
      <section className="rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-6 sm:p-8">
        <h2 className="font-editorial text-2xl font-bold text-white">
          Cuatro reglas prácticas para empezar hoy
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {METHOD_PRINCIPLES.map((rule, idx) => (
            <div key={rule.title} className="border-t border-[#1E2E50] pt-4">
              <h3 className="text-sm sm:text-base font-semibold text-white">
                <span className="font-mono text-violet-300 mr-2">0{idx + 1}.</span>
                {rule.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{rule.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
