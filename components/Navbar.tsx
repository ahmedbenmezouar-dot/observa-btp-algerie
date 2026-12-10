'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Building2, UserCheck, Bell, ChevronDown, ShieldAlert, User, CreditCard, Shield, Sparkles, Crown, Key } from 'lucide-react';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import PushNotificationButton from './PushNotificationButton';

export default function Navbar() {
  const { currentUser, activeChantier, setIsRoleModalOpen, chantiers, switchChantier } = useApp();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fermer le menu lors d'un clic extérieur
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
                Suivi Chantier & Réserves CTC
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

          {/* Raccourci vers Promotion Immobilière Standing */}
          <Link
            href="/promotion"
            className="hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-primary border border-orange-200 dark:border-orange-800 text-xs font-black hover:bg-primary hover:text-white transition-all shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Promotion VEFA</span>
          </Link>

          {/* Raccourci vers Console Super Admin */}
          <Link
            href="/admin"
            className="hidden xl:flex items-center gap-1.5 h-9 px-3 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-black hover:bg-purple-600 hover:text-white transition-all shadow-xs"
            title="Accéder à la console Super Administrateur de la plateforme OBSERVA"
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>Super Admin</span>
          </Link>

          {/* Bouton Rejoindre Chantier via Code */}
          <Link
            href="/rejoindre"
            className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-black hover:bg-emerald-600 hover:text-white transition-all shadow-xs"
            title="Rejoindre un chantier avec un Code Unique ou Lien d'invitation"
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rejoindre Chantier</span>
            <span className="sm:hidden">Rejoindre</span>
          </Link>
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

          {/* Bouton Notifications Push PWA */}
          <PushNotificationButton />

          {/* Bouton Bascule Jour / Nuit */}
          <ThemeToggle />

          {/* Menu Profil & Rôle transféré dans l'Avatar */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-300 dark:border-slate-700 active:scale-95 transition-all text-left"
              title="Menu Profil, Abonnement & Rôle"
            >
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className={`w-8 h-8 rounded-full object-cover ring-2 ${
                    currentUser.role === 'SUPER_ADMIN' ? 'ring-purple-500' : 'ring-primary/40'
                  }`}
                />
                <span
                  className={`absolute -bottom-1 -right-1 px-1 py-0.2 text-[8px] font-black rounded uppercase ${
                    currentUser.role === 'SUPER_ADMIN'
                      ? 'bg-purple-600 text-amber-300 ring-1 ring-amber-400'
                      : 'bg-slate-800 dark:bg-slate-700 text-white'
                  }`}
                >
                  {currentUser.role === 'SUPER_ADMIN' ? '👑 SUP' : currentUser.role.substring(0, 3)}
                </span>
              </div>
              <div className="hidden md:flex flex-col">
                <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
                  {currentUser.name}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase ${
                    currentUser.role === 'SUPER_ADMIN'
                      ? 'text-purple-600 dark:text-purple-400 font-black'
                      : 'text-primary'
                  }`}
                >
                  {currentUser.role === 'SUPER_ADMIN' ? '👑 ' + currentUser.roleLabel : currentUser.roleLabel}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-fadeIn space-y-1">
                {/* Entête Utilisateur */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-1">
                  <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-primary font-bold">
                    {currentUser.roleLabel}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {currentUser.email}
                  </div>
                </div>

                {/* Option 1: Gérer Profil & Abonnement BTP */}
                <Link
                  href="/profil"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-orange-50 hover:text-primary dark:hover:bg-slate-800 transition-colors"
                >
                  <CreditCard className="w-4 h-4 text-primary" />
                  <span>Mon Profil & Abonnement BTP</span>
                </Link>

                {/* Option Super Admin */}
                <Link
                  href="/admin"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>Console Super Admin (Multi-Tenants)</span>
                </Link>

                {/* Option Rejoindre Chantier */}
                <Link
                  href="/rejoindre"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                >
                  <Key className="w-4 h-4 text-emerald-600" />
                  <span>Rejoindre un Chantier (Code)</span>
                </Link>

                {/* Option 2: Changer de Rôle Démo */}
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setIsRoleModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <Shield className="w-4 h-4 text-slate-500" />
                  <span>Changer de Rôle Démo</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
