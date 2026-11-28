'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Building2, UserCheck, Bell, ChevronDown, ShieldAlert, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { currentUser, activeChantier, setIsRoleModalOpen, chantiers, switchChantier } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        {/* Logo & Marque */}
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-display font-extrabold text-xl shadow-md group-hover:bg-primary-hover transition-colors">
              DZ
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-lg text-slate-900 dark:text-white tracking-tight leading-none">
                OBSERVA<span className="text-primary font-bold text-xs ml-1">BTP</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Algérie • Réserves & Suivi
              </span>
            </div>
          </Link>

          {/* Sélecteur de Chantier Rapide (Desktop & Tablet) */}
          <div className="hidden md:flex items-center pl-4 ml-4 border-l border-slate-200 dark:border-slate-800">
            <div className="relative">
              <select
                value={activeChantier?.id || ''}
                onChange={(e) => switchChantier(e.target.value)}
                className="h-10 pl-9 pr-8 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-900 dark:text-slate-100 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer max-w-[260px] truncate"
              >
                {chantiers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.wilayaNumber})
                  </option>
                ))}
              </select>
              <Building2 className="w-4 h-4 text-primary absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Profil Actif & Changement de Rôle */}
        <div className="flex items-center gap-2">
          {/* Badge Alertes HSE actives */}
          {activeChantier && activeChantier.urgentHseCount > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-bold">
              <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 animate-pulse" />
              <span>{activeChantier.urgentHseCount} Urgent HSE / CTC</span>
            </div>
          )}

          {/* Bouton Bascule Jour / Nuit */}
          <ThemeToggle />

          {/* Lien Statistiques */}
          <Link
            href="/statistiques"
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center justify-center"
            title="Statistiques de réalisation et de réponse par entreprise"
          >
            <BarChart3 className="w-4 h-4 text-primary" />
          </Link>

          {/* Lien Profil & Abonnement */}
          <Link
            href="/profil"
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center justify-center"
            title="Gérer mon Profil & Abonnement BTP"
          >
            <UserCheck className="w-4 h-4 text-primary" />
          </Link>

          {/* Bouton Rôle Actif */}
          <button
            onClick={() => setIsRoleModalOpen(true)}
            className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-300 dark:border-slate-700 active:scale-95 transition-all text-left"
            title="Cliquer pour changer de rôle de démonstration"
          >
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/40"
              />
              <span className="absolute -bottom-1 -right-1 px-1 py-0.2 bg-slate-800 dark:bg-slate-700 text-white text-[8px] font-black rounded uppercase">
                {currentUser.role.substring(0, 3)}
              </span>
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
                {currentUser.name}
              </span>
              <span className="text-[10px] font-bold text-primary uppercase">
                {currentUser.roleLabel}
              </span>
            </div>
            <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded shadow-xs hidden sm:inline-block">
              Changer Rôle
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
