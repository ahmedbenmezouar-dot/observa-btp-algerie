'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Wifi, WifiOff, RefreshCw, Smartphone } from 'lucide-react';

export default function NetworkStatusBar() {
  const { isOffline, toggleOfflineSimulation, pendingSyncCount, triggerSync } = useApp();

  return (
    <div
      id="offline-banner"
      className={`w-full py-1.5 px-4 text-xs font-semibold flex items-center justify-between transition-colors z-50 ${
        isOffline
          ? 'bg-amber-600 text-white shadow-sm'
          : 'bg-slate-800 text-slate-200'
      }`}
    >
      <div className="flex items-center gap-2">
        {isOffline ? (
          <>
            <WifiOff className="w-4 h-4 text-white animate-pulse" />
            <span>
              MODE HORS-LIGNE TERRAIN (File d’attente locale active
              {pendingSyncCount > 0 ? ` • ${pendingSyncCount} en attente` : ''})
            </span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[11px] tracking-wide">
              RÉSEAU MOBILIS 4G CONNECTÉ • WILAYAS DZ
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        {pendingSyncCount > 0 && !isOffline && (
          <button
            onClick={triggerSync}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold active:scale-95 transition-all"
          >
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span>Synchroniser ({pendingSyncCount})</span>
          </button>
        )}

        <button
          onClick={toggleOfflineSimulation}
          className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-all ${
            isOffline
              ? 'bg-white text-amber-900 border-white hover:bg-amber-100'
              : 'bg-slate-700/80 text-slate-300 border-slate-600 hover:bg-slate-600'
          }`}
          title="Permet de tester le comportement sans connexion internet"
        >
          <Smartphone className="w-3 h-3" />
          <span>{isOffline ? 'Repasser En Ligne' : 'Simuler Hors-Ligne'}</span>
        </button>
      </div>
    </div>
  );
}
