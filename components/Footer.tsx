'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building2, 
  ShieldCheck, 
  Scale, 
  Mail, 
  Phone, 
  MapPin, 
  HardHat, 
  FileText,
  Lock,
  Heart
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B0F19]/90 backdrop-blur-md text-slate-600 dark:text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-8">
        
        {/* Grille principale */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 : Marque & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-600 flex items-center justify-center text-white font-black text-sm shadow-md">
                OB
              </div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-slate-100">
                OBSERVA <span className="text-orange-600 text-xs font-bold uppercase tracking-wider">BTP DZ</span>
              </span>
            </div>
            <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
              Plateforme SaaS algérienne de suivi de chantier, contrôle contradictoire des réserves et conformité aux normes parasismiques (RPA 99 v2003 / CTC Algérie).
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Serveurs Cloud Sécurisés • Algérie
            </div>
          </div>

          {/* Col 2 : Réglementation & Normes CTC */}
          <div className="space-y-2.5">
            <p className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-orange-600" /> Réglementation DZ
            </p>
            <ul className="space-y-1.5 text-[12px]">
              <li>
                <Link href="/protection-donnees" className="hover:text-orange-600 transition-colors flex items-center gap-1">
                  Protection Données (Loi 18-07 ANPDP)
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="hover:text-orange-600 transition-colors">
                  Mentions Légales & Normes CTC / RPA
                </Link>
              </li>
              <li>
                <Link href="/cgu" className="hover:text-orange-600 transition-colors">
                  Conditions Générales SaaS (CGU / CGV)
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-orange-600 transition-colors">
                  Administration & Tarifs BTP Algérie
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 : Accès & Modules */}
          <div className="space-y-2.5">
            <p className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <HardHat className="w-3.5 h-3.5 text-orange-600" /> Modules BTP
            </p>
            <ul className="space-y-1.5 text-[12px]">
              <li>
                <Link href="/rejoindre" className="hover:text-orange-600 transition-colors font-medium text-slate-800 dark:text-slate-200">
                  🔑 Rejoindre Chantier (Code Unique)
                </Link>
              </li>
              <li>
                <Link href="/promotion" className="hover:text-orange-600 transition-colors">
                  Module Promotion Immobilière (VEFA)
                </Link>
              </li>
              <li>
                <Link href="/annuaire" className="hover:text-orange-600 transition-colors">
                  Annuaire des Acteurs (CTC, BET, MOE)
                </Link>
              </li>
              <li>
                <Link href="/export" className="hover:text-orange-600 transition-colors">
                  Exports PVs & Rapports Formats CTC
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4 : Contact & Siège */}
          <div className="space-y-2.5">
            <p className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-orange-600" /> Siège & Support
            </p>
            <ul className="space-y-2 text-[12px]">
              <li className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                <span>Bir Mourad Raïs, Alger (16000)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>+213 (0) 560 12 34 56</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <Link href="/contact" className="hover:text-orange-600 transition-colors font-semibold">
                  contact@observa-btp.dz (Demande Démo)
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Barre inférieure légale */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>
            © {new Date().getFullYear()} SARL OBSERVA TECHNOLOGIES ALGÉRIE • NIF: 002316098452163 • RC: 16/00-0984521B23
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/protection-donnees" className="hover:underline">
              Loi 18-07 (ANPDP)
            </Link>
            <span>•</span>
            <Link href="/mentions-legales" className="hover:underline">
              Conformité CTC & DTR
            </Link>
            <span>•</span>
            <Link href="/cgu" className="hover:underline">
              CGU / CGV
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:underline font-bold text-orange-600 dark:text-orange-400">
              Contactez-nous
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
