import { useState } from 'react';
import { Download, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 active:scale-95 text-sky-900 font-bold text-xs sm:text-sm border border-sky-300 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4 text-sky-700 shrink-0" />
        <span>Bližnjica na zaslon</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 active:scale-95 text-sky-900 font-bold text-xs sm:text-sm border border-sky-300 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 text-sky-700 shrink-0" />
          <span>Ikona na zaslon</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-slate-900 shadow-2xl p-6 text-center flex flex-col gap-3">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Dodaj ikono na domači zaslon
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                1. Tapnite gumb <strong className="inline-flex items-center gap-1 text-slate-900"><Share className="w-3.5 h-3.5 inline" /> Deli</strong> v spodnji vrstici Safarija.<br />
                2. Izberite <strong>Dodaj na domači zaslon</strong> za bližnjico z ikono.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[44px] mt-1 w-full rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 cursor-pointer"
              >
                Razumem
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
