import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-400/50 bg-[#0D1830] text-cyan-200 hover:bg-[#132344] hover:border-cyan-300 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
          compact ? 'min-h-[40px] px-3 py-1.5 text-xs font-medium' : 'min-h-[44px] px-4 py-2 text-sm font-medium'
        }`}
      >
        <Download className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <span>Instalar App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040914]/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#1E2E50] bg-[#0D1830] p-6 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="font-editorial text-xl font-bold text-white">
                  Instalar en tu teléfono
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Úsala a pantalla completa y sin conexión como una app nativa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">01.</span>
                  <span>
                    Abre este enlace en <strong>Safari</strong> (si vienes desde WhatsApp, toca el ícono de brújula para abrir en Safari).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">02.</span>
                  <span className="inline-flex flex-wrap items-center gap-1">
                    Toca el botón <strong>Compartir</strong> <Share className="inline h-4 w-4 text-cyan-300" /> en la barra inferior.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">03.</span>
                  <span>
                    Desliza hacia abajo, selecciona <strong>Agregar a inicio</strong> y pulsa <strong>Agregar</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">01.</span>
                  <span>
                    Si abriste el enlace dentro de WhatsApp, toca el menú <strong>⋮</strong> arriba y elige <strong>Abrir en Chrome</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">02.</span>
                  <span>
                    En Chrome, toca el menú <strong>⋮</strong> (arriba a la derecha) y selecciona <strong>Instalar aplicación</strong> o <strong>Agregar a la pantalla principal</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-300 font-semibold">03.</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone className="h-4 w-4 shrink-0 text-cyan-300" />
                    <span>Confirma en <strong>Instalar</strong> y el ícono aparecerá en tu inicio.</span>
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl brand-cta-gradient px-4 py-2.5 text-sm font-semibold text-white transition-opacity"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
