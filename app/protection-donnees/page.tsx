'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Lock, 
  FileText, 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  Scale, 
  HardHat, 
  Database,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

export default function ProtectionDonneesPage() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* En-tête officiel */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-6 md:p-8 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/5 rounded-full pointer-events-none blur-2xl"></div>
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
            <Scale className="w-3.5 h-3.5" />
            Conformité République Algérienne Démocratique et Populaire
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Protection des Données à Caractère Personnel
          </h1>
          <p className="text-emerald-100/90 text-sm md:text-base leading-relaxed max-w-3xl">
            Politique de confidentialité et de traitement des données conforme à la <strong className="text-white">Loi n° 18-07 du 10 juin 2018</strong> relative à la protection des personnes physiques dans le traitement des données à caractère personnel et aux préconisations de l'<strong>ANPDP</strong> (Autorité Nationale de Protection des Données à Caractère Personnel).
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs text-emerald-200">
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg border border-white/10">
              <Building2 className="w-4 h-4 text-emerald-400" /> Registre ANPDP Algérie
            </span>
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg border border-white/10">
              <Database className="w-4 h-4 text-emerald-400" /> Hébergement souverain & Cloud certifié
            </span>
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg border border-white/10">
              <Lock className="w-4 h-4 text-emerald-400" /> Chiffrement AES-256 & TLS 1.3
            </span>
          </div>
        </div>
      </div>

      {/* Sommaire interactif rapide */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { title: '1. Cadre Légal 18-07', desc: 'Fondement juridique DZ', href: '#cadre-legal' },
          { title: '2. Données Collectées', desc: 'Chantiers, photos, comptes', href: '#donnees' },
          { title: '3. Vos Droits (ANPDP)', desc: 'Accès, rectification, opposition', href: '#droits' },
          { title: '4. DPO & Contact', desc: 'Délégué aux données Alger', href: '#dpo' },
        ].map((item, idx) => (
          <a
            key={idx}
            href={item.href}
            className="p-3.5 bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all shadow-sm hover:shadow-md group"
          >
            <p className="font-bold text-xs md:text-sm text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 flex items-center justify-between">
              {item.title}
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{item.desc}</p>
          </a>
        ))}
      </div>

      {/* Corps du document légal */}
      <div className="bg-white dark:bg-card-dark rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm md:text-base">
        
        {/* Section 1 */}
        <section id="cadre-legal" className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-2">
            <Scale className="w-5 h-5" />
            <h2>Article 1 : Cadre Législatif & Champ d'Application</h2>
          </div>
          <p>
            La présente politique s'applique à la plateforme <strong>OBSERVA BTP Algérie</strong> (éditée par la SARL OBSERVA TECHNOLOGIES ALGÉRIE, société de droit algérien immatriculée au Registre de Commerce d'Alger).
          </p>
          <p>
            Conformément aux dispositions de la <strong>Loi n° 18-07 du 25 Ramadhan 1439 correspondant au 10 juin 2018</strong>, OBSERVA garantit le respect de la vie privée, de l'honneur et des données personnelles de l'ensemble des utilisateurs (Maîtres d'Ouvrage, Entreprises de Réalisation TCE, Bureaux d'Études BET, Ingénieurs Contrôleurs CTC, Sous-traitants et Acquéreurs VEFA).
          </p>
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-r-xl text-xs md:text-sm text-emerald-900 dark:text-emerald-200">
            <strong>Déclaration préalable ANPDP :</strong> Les traitements automatisés mis en œuvre par OBSERVA BTP font l'objet d'une déclaration et demande d'autorisation auprès de l'Autorité Nationale de Protection des Données à Caractère Personnel (ANPDP - Alger).
          </div>
        </section>

        {/* Section 2 */}
        <section id="donnees" className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-2">
            <Database className="w-5 h-5" />
            <h2>Article 2 : Données Recueillies sur les Chantiers BTP</h2>
          </div>
          <p>
            Dans le cadre exclusif de la gestion technique, du suivi de réserves et de la conformité aux normes parasismiques (RPA 99 v2003 / CTC), OBSERVA traite uniquement les données strictement nécessaires :
          </p>
          <ul className="grid md:grid-cols-2 gap-3 pt-2 text-xs md:text-sm">
            <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100 block mb-1">Identité & Profil Professionnel</strong>
              Nom, prénom, raison sociale, rôle (Chef de chantier, MOE, Contrôleur CTC), téléphone mobile algérien (+213), email professionnel.
            </li>
            <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100 block mb-1">Données Techniques de Chantier</strong>
              Nomenclature des lots techniques, localisation des réserves (bloc, étage, trémie), photos contradictoires d'anomalies, visas horodatés.
            </li>
            <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100 block mb-1">Identifiants Légaux Entreprise</strong>
              Numéro d'Identification Fiscale (NIF), Numéro d'Immatriculation Statistique (NIS), Registre de Commerce (RC), Article d'Imposition.
            </li>
            <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-slate-100 block mb-1">Journal & Horodatage Législatif</strong>
              Traces de connexion, adresses IP des signataires des procès-verbaux (PV de réception provisoire et levée définitive).
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section id="droits" className="space-y-3">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-2">
            <ShieldCheck className="w-5 h-5" />
            <h2>Article 3 : Droits des Personnes (Articles 32 à 37 de la Loi 18-07)</h2>
          </div>
          <p>
            Tout intervenant dispose des droits fondamentaux reconnus par la législation algérienne :
          </p>
          <div className="space-y-2 pt-1 text-xs md:text-sm">
            <div className="flex gap-3 items-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <div><strong>Droit d'accès (Art. 34) :</strong> Obtenir la confirmation que vos données professionnelles sont traitées et en obtenir copie intégrale.</div>
            </div>
            <div className="flex gap-3 items-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <div><strong>Droit de rectification (Art. 35) :</strong> Mettre à jour immédiatement vos informations (changement d'ingénieur de suivi, téléphone d'astreinte HSE).</div>
            </div>
            <div className="flex gap-3 items-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <div><strong>Droit d'effacement & Délais de conservation :</strong> Les données de réserves sont conservées pendant la durée de la garantie décennale algérienne (Article 554 du Code Civil algérien), après quoi elles sont anonymisées.</div>
            </div>
            <div className="flex gap-3 items-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
              <div><strong>Droit d'opposition (Art. 36) :</strong> S'opposer pour des motifs légitimes au traitement de certaines données non obligatoires.</div>
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section id="dpo" className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-2">
            <Mail className="w-5 h-5" />
            <h2>Article 4 : Délégué à la Protection des Données (DPO) & Réclamations</h2>
          </div>
          <p>
            Pour exercer vos droits ou pour toute question relative au traitement de vos données BTP, vous pouvez contacter notre Délégué à la Protection des Données (DPO) désigné auprès de l'ANPDP :
          </p>
          <div className="grid md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs md:text-sm">
            <div className="space-y-2">
              <p className="font-bold text-slate-900 dark:text-slate-100">Cellule Protection des Données OBSERVA</p>
              <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Mail className="w-4 h-4 text-emerald-500" /> dpo@observa-btp.dz
              </p>
              <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Phone className="w-4 h-4 text-emerald-500" /> +213 (0) 23 80 15 20
              </p>
              <p className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                <MapPin className="w-4 h-4 text-emerald-500 mt-0.5" /> Cyberparc de Sidi Abdellah, Bâtiment Numérique, Wilaya d'Alger (16)
              </p>
            </div>
            <div className="space-y-2 md:border-l md:border-slate-200 md:dark:border-slate-800 md:pl-4">
              <p className="font-bold text-slate-900 dark:text-slate-100">Recours Autorité Nationale (ANPDP)</p>
              <p className="text-slate-600 dark:text-slate-400 text-xs">
                En cas de désaccord persistant, vous avez le droit de saisir l'Autorité Nationale de Protection des Données à Caractère Personnel :
              </p>
              <p className="text-xs text-slate-500">
                Site officiel : <a href="https://www.anpdp.dz" target="_blank" rel="noopener noreferrer" className="text-emerald-600 underline inline-flex items-center gap-1">www.anpdp.dz <ExternalLink className="w-3 h-3" /></a>
              </p>
            </div>
          </div>
        </section>

      </div>

      {/* Boutons de navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <Link 
          href="/" 
          className="px-4 py-2 text-xs md:text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
        >
          ← Retour à l'accueil
        </Link>
        <div className="flex flex-wrap gap-2 text-xs md:text-sm">
          <Link href="/mentions-legales" className="px-3 py-2 rounded-lg text-emerald-600 dark:text-emerald-400 hover:underline">
            Mentions Légales & CTC
          </Link>
          <Link href="/cgu" className="px-3 py-2 rounded-lg text-emerald-600 dark:text-emerald-400 hover:underline">
            Conditions Générales (CGU)
          </Link>
          <Link href="/contact" className="px-3 py-2 rounded-lg font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition-colors">
            Nous Contacter
          </Link>
        </div>
      </div>
    </div>
  );
}
