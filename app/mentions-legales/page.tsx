'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building, 
  FileCheck2, 
  ShieldAlert, 
  Scale, 
  HardHat, 
  FileSpreadsheet, 
  Award,
  CheckCircle,
  MapPin,
  Mail,
  Phone
} from 'lucide-react';

export default function MentionsLegalesPage() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header Réglementaire */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 md:p-8 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider border border-blue-400/30">
            <Building className="w-3.5 h-3.5" />
            Répertoire Officiel du Commerce & de la Construction Algérienne
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Mentions Légales & Conformité BTP CTC Algérie
          </h1>
          <p className="text-blue-100/90 text-sm md:text-base leading-relaxed max-w-3xl">
            Informations institutionnelles de l'éditeur SaaS et conformité aux règlements techniques du bâtiment en Algérie (DTR, RPA 99 version 2003, contrôle technique de la construction CTC et garanties légales).
          </p>
        </div>
      </div>

      {/* Cartes Identité Fiscale & Commerciale */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-base">
            <Building className="w-5 h-5" />
            <h3>Éditeur de la Solution Logicielle</h3>
          </div>
          <div className="space-y-2 text-xs md:text-sm text-slate-700 dark:text-slate-300">
            <p><strong>Raison Sociale :</strong> SARL OBSERVA TECHNOLOGIES ALGÉRIE</p>
            <p><strong>Capital Social :</strong> 25 000 000 DZD entièrement libéré</p>
            <p><strong>Siège Social :</strong> Boulevard de l'ALN, Les Sources, Bir Mourad Raïs, Wilaya d'Alger (16)</p>
            <p><strong>Registre de Commerce (RC) :</strong> 16/00-0984521B23 (Centre National du Registre de Commerce CNRC)</p>
            <p><strong>Numéro d'Identification Fiscale (NIF) :</strong> 002316098452163</p>
            <p><strong>Numéro d'Identification Statistique (NIS) :</strong> 002316090014589</p>
            <p><strong>Article d'Imposition (AI) :</strong> 16250894512</p>
          </div>
        </div>

        <div className="bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-base">
            <HardHat className="w-5 h-5" />
            <h3>Hébergement & Souveraineté Numérique</h3>
          </div>
          <div className="space-y-2 text-xs md:text-sm text-slate-700 dark:text-slate-300">
            <p><strong>Infrastructure Cloud :</strong> Base de Données PostgreSQL Serverless haute résilience (branche production chiffrée).</p>
            <p><strong>Conformité Géographique :</strong> Réplication des sauvegardes et conformité à la souveraineté des données de chantier algériennes.</p>
            <p><strong>Disponibilité de Service (SLA) :</strong> 99.9% avec mode hors-ligne complet (offline-first PWA) adapté aux zones blanches de chantiers.</p>
            <p><strong>Directeur de Publication :</strong> Ing. Hadj Omar Belkacem</p>
            <p><strong>Contact Support BTP :</strong> support@observa-btp.dz • +213 (0) 560 12 34 56</p>
          </div>
        </div>
      </div>

      {/* Normes Techniques de Construction Algérienne */}
      <div className="bg-white dark:bg-card-dark rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 text-slate-700 dark:text-slate-300 text-sm md:text-base">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-3">
          <Award className="w-5 h-5 text-amber-500" />
          <h2>Référentiel des Normes CTC & Documents Techniques Réglementaires (DTR)</h2>
        </div>
        <p className="leading-relaxed">
          OBSERVA BTP Algérie intègre nativement la nomenclature officielle des 18 corps d'état du bâtiment, conformément aux décrets exécutifs et règles parasismiques en vigueur en Algérie :
        </p>

        <div className="grid md:grid-cols-3 gap-4 text-xs md:text-sm">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <CheckCircle className="w-4 h-4" /> RPA 99 version 2003
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              Règles Parasismiques Algériennes : classification des réserves structurelles, ferraillage, nœuds poutres-poteaux et voiles béton armé (Zones sismiques I, IIa, IIb, III).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
              <CheckCircle className="w-4 h-4" /> CBA 93 & DTR BC 2.33
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              Règles de conception et de calcul des structures en béton armé et règles de calcul des fondations superficielles et profondes avec validation géotechnique BET.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" /> DTR E 4.1 & DTR E 6.1
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              Travaux d'étanchéité des toitures-terrasses et façades (essais d'eau obligatoires) et plomberie sanitaire/évacuation des eaux pluviales et usées.
            </p>
          </div>
        </div>

        {/* Cadre de la Garantie Décennale */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border-l-4 border-amber-500 p-4 rounded-r-xl space-y-2 text-xs md:text-sm text-amber-900 dark:text-amber-200">
          <p className="font-bold flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4" />
            Responsabilité Décennale & PVs Contradictoires (Article 554 du Code Civil Algérien)
          </p>
          <p>
            L'architecte et l'entrepreneur répondent solidairement pendant dix (10) ans de la ruine totale ou partielle des édifices ou autres ouvrages importants. Les procès-verbaux de levée de réserves édités par OBSERVA constituent des éléments de preuve contradictoires horodatés opposables aux assurances chantiers (police Tous Risques Chantier TRC et Décennale obligatoire).
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <Link 
          href="/" 
          className="px-4 py-2 text-xs md:text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
        >
          ← Retour à l'accueil
        </Link>
        <div className="flex flex-wrap gap-2 text-xs md:text-sm">
          <Link href="/protection-donnees" className="px-3 py-2 rounded-lg text-blue-600 dark:text-blue-400 hover:underline">
            Protection Données (Loi 18-07)
          </Link>
          <Link href="/cgu" className="px-3 py-2 rounded-lg text-blue-600 dark:text-blue-400 hover:underline">
            Conditions Générales (CGU/CGV)
          </Link>
          <Link href="/contact" className="px-3 py-2 rounded-lg font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-colors">
            Nous Contacter
          </Link>
        </div>
      </div>
    </div>
  );
}
