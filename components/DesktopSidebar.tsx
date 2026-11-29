'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import {
  Building2,
  ClipboardList,
  PlusCircle,
  Users,
  FileSpreadsheet,
  AlertTriangle,
  HardHat,
  CheckCircle2,
  BarChart3,
  Sparkles,
  Crown,
  Key,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function DesktopSidebar() {
  const pathname = usePathname();
  const { activeChantier } = useApp();

  const links = [
    { label: 'Tableau de bord Chantiers', href: '/', icon: Building2 },
    { label: 'Promotion Immobilière (VEFA)', href: '/promotion', icon: Sparkles },
    { label: 'Journal des Observations', href: '/observations', icon: ClipboardList },
    { label: 'Statistiques & Performance', href: '/statistiques', icon: BarChart3 },
    { label: 'Annuaire & Intervenants', href: '/annuaire', icon: Users },
    { label: 'Rejoindre via Code', href: '/rejoindre', icon: Key, badge: 'INVIT' },
    { label: 'Rapport Réunion & Export MOA', href: '/export', icon: FileSpreadsheet },
    { label: 'Profil & Entreprise BTP', href: '/profil', icon: Users },
    { label: 'Super Admin (Console)', href: '/admin', icon: Crown, badge: 'ROOT' },
    { label: 'Nous Contacter', href: '/contact', icon: HardHat },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-100 border-r border-slate-800 shrink-0 min-h-[calc(100vh-4rem)] p-4">
      {/* Bouton Création d'Observation Proéminent */}
      <Link
        href="/observations/new"
        className="w-full h-12 mb-6 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all uppercase tracking-wide"
      >
        <PlusCircle className="w-5 h-5" />
        <span>Nouvelle Réserve</span>
      </Link>

      {/* Menu principal */}
      <div className="space-y-1 mb-8">
        <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          Navigation Principale
        </div>
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${link.badge ? 'text-amber-400' : ''}`} />
                <span>{link.label}</span>
              </div>
              {link.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-black rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Chantier Actif - Résumé latéral */}
      {activeChantier && (
        <div className="mt-auto bg-slate-800/80 rounded-xl p-3.5 border border-slate-700/80 mb-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700">
            <span className="text-[10px] uppercase font-bold tracking-wider text-primary">
              Chantier Actif
            </span>
            <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono font-bold">
              {activeChantier.wilayaNumber}
            </span>
          </div>
          <div className="font-display font-bold text-sm text-white truncate">
            {activeChantier.name}
          </div>
          <div className="text-xs text-slate-400 truncate mb-3">
            {activeChantier.commune}
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="bg-slate-900/60 p-2 rounded-lg">
              <div className="font-extrabold text-white text-base">
                {activeChantier.activeObservationsCount}
              </div>
              <div className="text-[10px] text-slate-400 uppercase">Réserves</div>
            </div>
            <div className="bg-red-950/40 p-2 rounded-lg border border-red-900/40">
              <div className="font-extrabold text-red-400 text-base">
                {activeChantier.urgentHseCount}
              </div>
              <div className="text-[10px] text-red-300 uppercase">HSE / CTC</div>
            </div>
          </div>
        </div>
      )}

      {/* Bascule Jour / Nuit Sidebar */}
      <div className="pt-2 border-t border-slate-800">
        <ThemeToggle variant="pill" className="w-full justify-center" />
      </div>
    </aside>
  );
}
