'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, ClipboardList, Plus, Users, FileSpreadsheet } from 'lucide-react';

export default function MobileDock() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Chantiers', href: '/', icon: Building2 },
    { label: 'Réserves', href: '/observations', icon: ClipboardList },
    { label: 'Nouvelle', href: '/observations/new', icon: Plus, isAction: true },
    { label: 'Annuaire', href: '/annuaire', icon: Users },
    { label: 'Export MOA', href: '/export', icon: FileSpreadsheet },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-safe transition-colors duration-200">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.isAction) {
            return (
              <div key={item.label} className="relative -top-3">
                <Link
                  href={item.href}
                  className="w-14 h-14 rounded-2xl bg-primary hover:bg-primary-hover active:scale-95 text-white flex items-center justify-center shadow-lg border-2 border-white dark:border-slate-800 transition-transform group"
                  aria-label="Créer une nouvelle observation terrain"
                >
                  <Plus className="w-8 h-8 font-black group-hover:rotate-90 transition-transform duration-200" />
                </Link>
              </div>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors min-h-[44px] ${
                isActive
                  ? 'text-primary font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] font-semibold tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
