'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Send, 
  Clock, 
  CheckCircle, 
  HardHat, 
  MessageSquare, 
  HelpCircle,
  FileCheck
} from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    entreprise: '',
    wilaya: '16 - Alger',
    sujet: 'DEMANDE_DEMO',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white p-6 md:p-8 rounded-2xl shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold uppercase tracking-wider">
          <Building2 className="w-3.5 h-3.5" />
          Support National & Déploiement BTP Algérie
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          Contactez OBSERVA BTP Algérie
        </h1>
        <p className="text-orange-100 text-sm md:text-base leading-relaxed max-w-2xl">
          Une question sur le déploiement sur vos chantiers, la formation de vos conducteurs de travaux ou l'interfaçage avec les bureaux CTC et BET ? Nos équipes à Alger, Oran et Constantine sont à votre disposition.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Formulaire de Contact BTP */}
        <div className="lg:col-span-2 bg-white dark:bg-card-dark p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Message transmis avec succès !
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Sahha ! Notre responsable des relations BTP vous recontactera sous <strong>4 heures ouvrées</strong> pour convenir d'une démonstration ou répondre à votre demande.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-md"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <MessageSquare className="w-5 h-5 text-orange-600" />
                Formulaire de Demande d'Information & Démo
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nom & Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Ing. Mourad Brahimi"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Téléphone Professionnel (+213) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: 0550 12 34 56"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="direction@entreprise-btp.dz"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Entreprise / Raison Sociale *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: SARL Promotion El Bahia"
                    value={formData.entreprise}
                    onChange={(e) => setFormData({ ...formData, entreprise: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Wilaya du Siège / Chantier
                  </label>
                  <select
                    value={formData.wilaya}
                    onChange={(e) => setFormData({ ...formData, wilaya: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option value="16 - Alger">16 - Alger</option>
                    <option value="31 - Oran">31 - Oran</option>
                    <option value="25 - Constantine">25 - Constantine</option>
                    <option value="09 - Blida">09 - Blida</option>
                    <option value="35 - Boumerdès">35 - Boumerdès</option>
                    <option value="15 - Tizi Ouzou">15 - Tizi Ouzou</option>
                    <option value="19 - Sétif">19 - Sétif</option>
                    <option value="autre">Autre wilaya (58 wilayas couvertes)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Objet de votre demande
                  </label>
                  <select
                    value={formData.sujet}
                    onChange={(e) => setFormData({ ...formData, sujet: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option value="DEMANDE_DEMO">Démonstration personnalisée sur chantier</option>
                    <option value="DEVIS_FORFAIT">Devis & Proforma annuel (Packs BTP)</option>
                    <option value="MODULE_PROMOTION">Module Promotion Immobilière (VEFA)</option>
                    <option value="CTC_BET">Interconnexion Bureau d'Études / CTC</option>
                    <option value="SUPPORT_TECHNIQUE">Support technique & Assistance terrain</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Votre message ou détails de vos projets *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Précisez le nombre de chantiers, la localisation et vos besoins spécifiques..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-orange-500 outline-none resize-none"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Envoyer la Demande
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Coordonnées & Bureaux en Algérie */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-orange-600" />
              Siège Central Alger
            </h3>
            <div className="space-y-2.5 text-xs md:text-sm text-slate-600 dark:text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>Boulevard de l'ALN, Les Sources, Bir Mourad Raïs, Alger (16000)</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-orange-600 shrink-0" />
                <a href="tel:+213560123456" className="hover:underline font-semibold text-slate-800 dark:text-slate-200">
                  +213 (0) 560 12 34 56
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-600 shrink-0" />
                <a href="mailto:contact@observa-btp.dz" className="hover:underline">
                  contact@observa-btp.dz
                </a>
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              Horaires d'Assistance BTP
            </h3>
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p><strong>Dimanche - Jeudi :</strong> 08h00 - 18h00</p>
              <p><strong>Samedi (Astreinte Chantiers) :</strong> 09h00 - 14h00</p>
              <p className="text-amber-600 dark:text-amber-400 font-semibold pt-1">
                ⚡ Support d'urgence 24/7 pour les arrêts de chantier CTC
              </p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <p className="font-bold text-slate-900 dark:text-slate-100">Antennes Régionales en Algérie :</p>
            <p className="text-slate-600 dark:text-slate-400">• <strong>Région Ouest :</strong> Bir El Djir, Oran (31)</p>
            <p className="text-slate-600 dark:text-slate-400">• <strong>Région Est :</strong> Cité Zouaghi Slimane, Constantine (25)</p>
            <p className="text-slate-600 dark:text-slate-400">• <strong>Centre & Sud :</strong> Pôle Sidi Abdellah & Hassi Messaoud</p>
          </div>
        </div>
      </div>
    </div>
  );
}
