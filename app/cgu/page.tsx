'use client';

import React from 'react';
import Link from 'next/link';
import { 
  FileText, 
  CreditCard, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  Users, 
  Building,
  CheckCircle2
} from 'lucide-react';

export default function CGUPage() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white p-6 md:p-8 rounded-2xl shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold uppercase tracking-wider border border-purple-400/30">
          <FileText className="w-3.5 h-3.5" />
          Contrat SaaS BTP & VEFA en Algérie
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          Conditions Générales d'Utilisation & de Vente (CGU / CGV)
        </h1>
        <p className="text-purple-100/90 text-sm md:text-base leading-relaxed max-w-3xl">
          Règles d'accès au service, quotas chantiers et utilisateurs, conformité fiscale algérienne (TVA 19%, factures proforma et définitives avec NIF/NIS) et clauses de responsabilité BTP.
        </p>
      </div>

      {/* Contenu des articles */}
      <div className="bg-white dark:bg-card-dark rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-8 text-slate-700 dark:text-slate-300 text-sm md:text-base leading-relaxed">
        
        {/* Article 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Building className="w-5 h-5 text-purple-500" />
            Article 1 : Objet & Souscription aux Packs Professionnels
          </h2>
          <p>
            Les présentes CGU/CGV régissent l'accès et l'utilisation de la plateforme OBSERVA BTP Algérie par les personnes morales (Promoteurs immobiliers, Entreprises Générales de Bâtiment, Bureaux d'Études BET, Organismes de Contrôle CTC) ainsi que leurs sous-traitants agréés.
          </p>
          <div className="grid md:grid-cols-3 gap-3 pt-2 text-xs md:text-sm">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="block text-slate-900 dark:text-slate-100 mb-1">Pack Starter Chantier</strong>
              45 000 DZD / mois HT (Jusqu'à 2 chantiers actifs et 10 utilisateurs). Idéal artisans et petites PME de réalisation.
            </div>
            <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40">
              <strong className="block text-purple-900 dark:text-purple-200 mb-1">Pack Pro Entreprise TCE</strong>
              120 000 DZD / mois HT (Jusqu'à 5 chantiers, 25 intervenants, module VEFA et réserves acquéreurs inclus).
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="block text-slate-900 dark:text-slate-100 mb-1">Corporate National Illimité</strong>
              250 000 DZD / mois HT (Chantiers illimités sur les 58 Wilayas, support technique dédié 24/7 et SLA 99.9%).
            </div>
          </div>
        </section>

        {/* Article 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <CreditCard className="w-5 h-5 text-purple-500" />
            Article 2 : Facturation, Fisc Algérien & Modes de Règlement
          </h2>
          <p>
            Les tarifs sont stipulés en Dinars Algériens (DZD) Hors Taxes. Conformément au Code des Taxes sur le Chiffre d'Affaires en Algérie, une Taxe sur la Valeur Ajoutée (TVA) de <strong>19%</strong> est systématiquement appliquée :
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs md:text-sm text-slate-600 dark:text-slate-400">
            <li>Émission d'une facture proforma préalable pour engagement des bons de commande entreprise.</li>
            <li>Règlement par <strong>Virement bancaire</strong> (comptes BEA, BNA, CPA, BDL, Al Baraka ou BADR), par <strong>Chèque barré certifié</strong> ou par carte interbancaire <strong>CIB / Edahabia</strong>.</li>
            <li>Délivrance d'une facture fiscale définitive comportant obligatoirement le NIF, NIS, RC et l'Article d'Imposition des parties.</li>
          </ul>
        </section>

        {/* Article 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Users className="w-5 h-5 text-purple-500" />
            Article 3 : Code Unique de Chantier & Responsabilité des Visas
          </h2>
          <p>
            L'accès aux chantiers s'effectue via un <strong>Code d'Identification Unique</strong> (ex: <code className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-purple-600">OBS-ALG-1601</code>) ou invitation électronique.
          </p>
          <div className="space-y-2 text-xs md:text-sm">
            <div className="flex gap-2 items-start">
              <CheckCircle2 className="w-4 h-4 text-purple-500 mt-1 shrink-0" />
              <span>Chaque intervenant (Chef de chantier, MOE, BET, CTC) est juridiquement responsable des observations signalées et des visas de levée validés sous son profil.</span>
            </div>
            <div className="flex gap-2 items-start">
              <CheckCircle2 className="w-4 h-4 text-purple-500 mt-1 shrink-0" />
              <span>Les photos contradictoires d'anomalies sont horodatées et non falsifiables, servant de registre légal des réserves de chantier.</span>
            </div>
          </div>
        </section>

        {/* Article 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <AlertCircle className="w-5 h-5 text-purple-500" />
            Article 4 : Droit Applicable & Juridiction Compétente
          </h2>
          <p>
            Les présentes conditions sont soumises au droit algérien. En cas de litige non résolu à l'amiable dans un délai de trente (30) jours, compétence expresse est attribuée au <strong>Tribunal de Commerce d'Alger (Cour d'Alger)</strong>.
          </p>
        </section>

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
          <Link href="/protection-donnees" className="px-3 py-2 rounded-lg text-purple-600 dark:text-purple-400 hover:underline">
            Protection des Données (Loi 18-07)
          </Link>
          <Link href="/mentions-legales" className="px-3 py-2 rounded-lg text-purple-600 dark:text-purple-400 hover:underline">
            Mentions Légales & CTC
          </Link>
          <Link href="/contact" className="px-3 py-2 rounded-lg font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm transition-colors">
            Nous Contacter
          </Link>
        </div>
      </div>
    </div>
  );
}
