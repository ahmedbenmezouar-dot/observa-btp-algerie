'use client';

import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  variant?: 'navbar' | 'compact' | 'pill';
  className?: string;
}

export default function ThemeToggle({ variant = 'navbar', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  if (variant === 'pill') {
    return (
      <button
        onClick={toggleTheme}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-xs font-bold ${
          isDark
            ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700'
            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
        } ${className}`}
        aria-label="Basculer le mode Jour / Nuit"
        title={isDark ? 'Passer en mode Jour' : 'Passer en mode Nuit'}
      >
        {isDark ? (
          <>
            <Moon className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Mode Nuit</span>
          </>
        ) : (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Mode Jour</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`relative p-2 rounded-xl transition-all active:scale-95 flex items-center justify-center ${
        isDark
          ? 'bg-slate-800 text-amber-300 border border-slate-700 hover:bg-slate-750 hover:border-slate-600'
          : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
      } ${className}`}
      aria-label="Basculer le mode Jour / Nuit"
      title={isDark ? 'Activer le mode Jour (Chantier ensoleillé)' : 'Activer le mode Nuit (Chantier sombre / Bureau)'}
    >
      {isDark ? (
        <Moon className="w-4 h-4 text-amber-300 transition-transform duration-300 rotate-0 hover:-rotate-12 fill-amber-300/20" />
      ) : (
        <Sun className="w-4 h-4 text-amber-500 transition-transform duration-300 rotate-0 hover:rotate-45 fill-amber-500/20" />
      )}
    </button>
  );
}
