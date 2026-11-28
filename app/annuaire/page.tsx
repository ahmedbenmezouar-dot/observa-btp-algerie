'use client';

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  Phone,
  Mail,
  Building2,
  HardHat,
  ShieldCheck,
  Ruler,
  Plus,
  Search,
  MessageSquare,
  Check,
  UserPlus,
} from 'lucide-react';

export default function AnnuairePage() {
  const { activeChantier } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('SOUS_TRAITANT');
  const [inviteCompany, setInviteCompany] = useState('');
  const [invitePhone, setInvitePhone] = useState('+213 ');
  const [inviteSuccess, setInviteSuccess] = useState(false);

  // Liste combinée des intervenants officiels du chantier
  const intervenants = [
    {
      id: 'int-moe',
      name: 'Ing. Amina Bouzid',
      role: 'Maîtrise d’Œuvre (MOE)',
      company: activeChantier?.moeName || 'Cabinet ARCHI-DZ',
      phone: '+213 560 45 67 89',
      email: 'amina.bouzid@archi-dz.com',
      type: 'MOE',
      icon: Ruler,
    },
    {
      id: 'int-ctc',
      name: 'Farid Khelil',
      role: 'Contrôleur Technique Agréé',
      company: activeChantier?.ctcBureau || 'CTC Centre Agence Bab Ezzouar',
      phone: '+213 770 33 22 11',
      email: 'f.khelil@ctc-centre.dz',
      type: 'CTC',
      icon: ShieldCheck,
    },
    {
      id: 'int-bet',
      name: 'Mustapha Djerba',
      role: 'Ingénieur Calculs & Fondations',
      company: activeChantier?.betBureau || 'BET Safir Ingénierie',
      phone: '+213 552 11 22 33',
      email: 'm.djerba@bet-safir.dz',
      type: 'BET',
      icon: ShieldCheck,
    },
    {
      id: 'int-hse',
      name: activeChantier?.hseManager || 'Abdelkader Zenati',
      role: 'Responsable Sécurité & HSE',
      company: 'Direction HSE Chantier',
      phone: '+213 661 22 33 44',
      email: 'hse@btp-alger.dz',
      type: 'HSE',
      icon: HardHat,
    },
    ...(activeChantier?.lots.map((lot) => ({
      id: `int-lot-${lot.id}`,
      name: lot.managerName,
      role: `Chef de Lot ${lot.code} - ${lot.name}`,
      company: lot.companyName,
      phone: lot.managerPhone,
      email: `contact@${lot.companyName.toLowerCase().replace(/[^a-z]/g, '')}.dz`,
      type: 'SOUS_TRAITANT',
      icon: Building2,
    })) || []),
  ];

  const filtered = intervenants.filter((i) => {
    return (
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.role.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteSuccess(true);
    setTimeout(() => {
      setInviteSuccess(false);
      setIsInviteOpen(false);
      setInviteName('');
      setInviteCompany('');
      setInvitePhone('+213 ');
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              Annuaire & Contacts Chantier
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-xs font-black">
              {filtered.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            {activeChantier?.name} ({activeChantier?.wilaya} • Wilaya {activeChantier?.wilayaNumber})
          </p>
        </div>

        <button
          onClick={() => setIsInviteOpen(true)}
          className="h-11 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
        >
          <UserPlus className="w-4 h-4" />
          <span>Inviter un Intervenant</span>
        </button>
      </div>

      {/* Barre de Recherche */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher par nom, organisme, rôle..."
          className="w-full h-11 pl-10 pr-4 bg-white text-slate-900 placeholder:text-slate-400 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
        />
      </div>

      {/* Grille des Intervenants */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 shadow-industrial flex flex-col justify-between gap-4 hover:border-slate-300 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-sm text-slate-900 truncate">
                    {item.name}
                  </h3>
                  <div className="text-xs font-bold text-primary truncate">
                    {item.role}
                  </div>
                  <div className="text-[11px] text-slate-500 font-semibold truncate mt-0.5">
                    {item.company}
                  </div>
                </div>
              </div>

              {/* Actions Rapides d'Appel / Contact */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`tel:${item.phone}`}
                  className="h-10 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Appeler</span>
                </a>

                <a
                  href={`mailto:${item.email}`}
                  className="h-10 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale d'invitation */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 border border-slate-200 space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-900">
              Inviter un Intervenant sur ce Chantier
            </h3>
            <p className="text-xs text-slate-500">
              Envoie un accès mobile instantané par SMS / WhatsApp avec lien sécurisé.
            </p>

            {inviteSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-2 text-xs font-bold">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <div>Invitation envoyée avec succès sur le réseau !</div>
              </div>
            ) : (
              <form onSubmit={handleSendInvite} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Nom & Prénom
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Ex: Yacine Benali"
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Rôle sur le chantier
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  >
                    <option value="SOUS_TRAITANT">Sous-traitant / Chef de Lot</option>
                    <option value="CHEF_CHANTIER">Chef de Chantier</option>
                    <option value="MOE">Maîtrise d’Œuvre (MOE)</option>
                    <option value="CTC_BET">Contrôleur CTC / BET</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Entreprise / Organisme
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteCompany}
                    onChange={(e) => setInviteCompany(e.target.value)}
                    placeholder="Ex: SARL Electricité DZ"
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Numéro de Téléphone (+213...)
                  </label>
                  <input
                    type="tel"
                    required
                    value={invitePhone}
                    onChange={(e) => setInvitePhone(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsInviteOpen(false)}
                    className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs shadow-sm"
                  >
                    Envoyer Invitation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
