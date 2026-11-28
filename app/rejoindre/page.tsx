'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { findChantierByInviteCode, findInvitationByTokenOrCode } from '../../lib/storage';
import { Chantier, ChantierInvitation, UserRole } from '../../types';
import {
  Building2,
  Key,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
  MapPin,
  HardHat,
  Users,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
  QrCode,
  FileText,
  Mail,
  Phone,
  Briefcase,
  ChevronRight,
} from 'lucide-react';

function RejoindreChantierContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currentUser, switchUser, allUsers, joinChantierByCode, registerAndJoinChantier, chantiers } = useApp();

  const codeParam = searchParams.get('code') || '';
  const tokenParam = searchParams.get('token') || '';

  const [inputCode, setInputCode] = useState(codeParam);
  const [matchedChantier, setMatchedChantier] = useState<Chantier | null>(null);
  const [matchedInvite, setMatchedInvite] = useState<ChantierInvitation | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Mode actif : 'DEJA_COMPTE' | 'NOUVEAU_COMPTE'
  const [activeTab, setActiveTab] = useState<'DEJA_COMPTE' | 'NOUVEAU_COMPTE'>('DEJA_COMPTE');

  // Formulaire Nouvel Utilisateur (1ère inscription)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+213 ');
  const [regCompany, setRegCompany] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('SOUS_TRAITANT');
  const [regPassword, setRegPassword] = useState('');

  // Copie de code
  const [copied, setCopied] = useState(false);

  // Recherche du chantier au chargement ou lors de la saisie
  useEffect(() => {
    const codeToSearch = inputCode.trim() || codeParam.trim();
    if (codeToSearch) {
      const found = findChantierByInviteCode(codeToSearch);
      if (found) {
        setMatchedChantier(found);
        setErrorMessage(null);
      } else {
        setMatchedChantier(null);
        if (codeToSearch.length >= 4) {
          setErrorMessage(`Aucun chantier trouvé pour le code "${codeToSearch}".`);
        }
      }
    } else {
      setMatchedChantier(null);
      setErrorMessage(null);
    }

    if (tokenParam) {
      const inv = findInvitationByTokenOrCode(tokenParam);
      if (inv) {
        setMatchedInvite(inv);
        setRegEmail(inv.email);
        setRegName(inv.name);
        setRegCompany(inv.companyName);
        setRegRole(inv.role);
        if (inv.phone) setRegPhone(inv.phone);
        setActiveTab('NOUVEAU_COMPTE');
      }
    }
  }, [inputCode, codeParam, tokenParam]);

  // Action : Rejoindre avec le compte connecté
  const handleJoinWithExistingAccount = () => {
    if (!matchedChantier) return;
    const res = joinChantierByCode(matchedChantier.inviteCode || matchedChantier.code);
    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        router.push('/observations');
      }, 1500);
    } else {
      setErrorMessage(res.message);
    }
  };

  // Action : Inscription et adhésion directe
  const handleRegisterAndJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedChantier) {
      setErrorMessage('Veuillez entrer un code de chantier valide.');
      return;
    }
    if (!regName.trim() || !regEmail.trim()) {
      setErrorMessage('Veuillez renseigner votre nom et votre adresse email.');
      return;
    }

    const res = registerAndJoinChantier(
      {
        name: regName,
        email: regEmail,
        phone: regPhone,
        company: regCompany || 'Entreprise Partenaire',
        role: regRole,
        wilaya: matchedChantier.wilaya,
      },
      matchedChantier.inviteCode || matchedChantier.code
    );

    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        router.push('/observations');
      }, 1800);
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* En-tête de la Page */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-primary text-xs font-black uppercase tracking-wider">
            <Key className="w-3.5 h-3.5" />
            <span>Accès Sécurisé Chantier BTP</span>
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Rejoindre un Chantier
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Entrez votre Code d'Identification Unique reçu par Email, SMS ou scannez le QR Code pour accéder au registre de chantier.
          </p>
        </div>

        {/* Message de Succès */}
        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-3 animate-fadeIn shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-black">{successMessage}</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                Redirection automatique vers le registre des réserves...
              </div>
            </div>
          </div>
        )}

        {/* Message d'Erreur */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 text-xs font-bold flex items-center gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* CHAMP DE SAISIE DU CODE UNIQUE */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <label className="font-black text-xs text-slate-800 dark:text-slate-200 block mb-1.5 uppercase tracking-wider">
              Code d'Identification Unique du Chantier :
            </label>
            <div className="relative">
              <Key className="w-5 h-5 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="Ex : OBS-ALG-1601 ou OBS-SDA-1602"
                className="w-full h-12 pl-11 pr-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 rounded-2xl text-sm sm:text-base font-black tracking-wider uppercase focus:border-primary focus:ring-0 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Boutons d'Exemples / Tests Rapides */}
          <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500">
            <span className="font-bold">Chantiers Démo :</span>
            {chantiers.slice(0, 3).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setInputCode(c.inviteCode || c.code)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono font-bold transition-colors"
              >
                {c.inviteCode || c.code}
              </button>
            ))}
          </div>
        </div>

        {/* SI CHANTIER TROUVÉ : FICHE D'IDENTITÉ & PARCOURS ADHÉSION */}
        {matchedChantier && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border-2 border-primary/40 shadow-lg space-y-5 animate-fadeIn">
            {/* Badge & Fiche Chantier Identifié */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 via-white to-orange-50/30 dark:from-slate-850 dark:via-slate-900 dark:to-orange-950/20 border border-orange-200 dark:border-orange-800/60 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-primary text-white text-[10px] font-black uppercase tracking-wider">
                      Chantier Vérifié ✓
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Wilaya {matchedChantier.wilayaNumber} ({matchedChantier.wilaya})
                    </span>
                  </div>
                  <h2 className="font-display font-black text-lg text-slate-900 dark:text-white leading-snug">
                    {matchedChantier.name}
                  </h2>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono font-black text-xs text-primary bg-white dark:bg-slate-800 px-2.5 py-1 rounded-xl border border-orange-200 dark:border-orange-800">
                    {matchedChantier.inviteCode || matchedChantier.code}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-orange-100 dark:border-orange-950 font-medium">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">Maître d’Ouvrage :</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 truncate block">
                    {matchedChantier.clientName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">Contrôle CTC / BET :</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 truncate block">
                    {matchedChantier.ctcBureau}
                  </span>
                </div>
              </div>
            </div>

            {/* SÉLECTEUR D'ONGLETS : DÉJÀ UN COMPTE OU PREMIÈRE INSCRIPTION */}
            <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('DEJA_COMPTE')}
                className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'DEJA_COMPTE'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-black'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LogIn className="w-4 h-4 text-primary" />
                <span>J’ai déjà un compte</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('NOUVEAU_COMPTE')}
                className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'NOUVEAU_COMPTE'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-black'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserPlus className="w-4 h-4 text-emerald-600" />
                <span>1ère Inscription (Sans compte)</span>
              </button>
            </div>

            {/* CAS 1 : UTILISATEUR DÉJÀ CONNECTÉ OU AYANT UN COMPTE */}
            {activeTab === 'DEJA_COMPTE' && (
              <div className="space-y-4 pt-1">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">Compte actuellement connecté :</span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-black uppercase">
                      {currentUser.roleLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'}
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-primary"
                    />
                    <div>
                      <div className="font-display font-black text-sm text-slate-900 dark:text-white">
                        {currentUser.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {currentUser.company} • {currentUser.email}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bouton de confirmation rapide */}
                <button
                  type="button"
                  onClick={handleJoinWithExistingAccount}
                  className="w-full h-12 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Rejoindre Immédiatement ce Chantier</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Sélecteur rapide d'un autre compte existant */}
                <div className="pt-2 text-center">
                  <p className="text-[11px] text-slate-400 mb-2">Ou changer de compte enregistré :</p>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {allUsers.slice(0, 4).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => switchUser(u.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                          u.id === currentUser.id
                            ? 'bg-purple-100 dark:bg-purple-950 border-purple-400 text-purple-800 dark:text-purple-300'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {u.name.split(' ')[0]} ({u.role.slice(0, 4)})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CAS 2 : 1ÈRE INSCRIPTION (NOUVEAU COMPTE PARTICIPANT) */}
            {activeTab === 'NOUVEAU_COMPTE' && (
              <form onSubmit={handleRegisterAndJoin} className="space-y-3.5 pt-1 text-xs">
                {matchedInvite && (
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300 font-medium">
                    ✉️ Vous avez été invité nominativement par <strong>{matchedInvite.inviterCompany}</strong> en tant que <strong>{matchedInvite.roleLabel}</strong>.
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nom & Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex: Ing. Farid Bensalem, M. Karim Hadj"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Email professionnel *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="farid.b@entreprise.dz"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Numéro Téléphone Mobile *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+213 550 12 34 56"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Entreprise / BET / Organisme
                    </label>
                    <input
                      type="text"
                      value={regCompany}
                      onChange={(e) => setRegCompany(e.target.value)}
                      placeholder="Ex: SARL Hydro-BTP, Cabinet ARCHI"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Votre Rôle sur ce Chantier *
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as any)}
                      className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-white"
                    >
                      <option value="SOUS_TRAITANT">Sous-traitant de lot technique</option>
                      <option value="CHEF_CHANTIER">Conducteur / Chef de Chantier</option>
                      <option value="MOE">Architecte / Maîtrise d’Œuvre (MOE)</option>
                      <option value="CTC_BET">Contrôleur CTC / HSE / BET</option>
                      <option value="ADMIN">Direction de Travaux / Client</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Créer un Mot de passe d'accès *
                  </label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-12 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] mt-2"
                >
                  <UserPlus className="w-5 h-5" />
                  <span>Créer Mon Compte & Accéder au Chantier</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* GUIDES ET PROCÉDURES VISUELLES BTP */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-display font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Comment ça marche sur OBSERVA BTP Algérie ?</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-1">
              <span className="w-6 h-6 rounded-full bg-primary text-white font-black flex items-center justify-center text-xs">
                1
              </span>
              <div className="font-black text-slate-800 dark:text-slate-200">Code Unique</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Le chef de projet ou promoteur vous transmet le code d'accès sécurisé ou un QR code de chantier.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-1">
              <span className="w-6 h-6 rounded-full bg-primary text-white font-black flex items-center justify-center text-xs">
                2
              </span>
              <div className="font-black text-slate-800 dark:text-slate-200">Connexion Immédiate</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Les utilisateurs déjà inscrits se rattachent en 1 clic ; les nouveaux participants créent leur profil instantanément.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 space-y-1">
              <span className="w-6 h-6 rounded-full bg-primary text-white font-black flex items-center justify-center text-xs">
                3
              </span>
              <div className="font-black text-slate-800 dark:text-slate-200">Suivi Terrain</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Vous accédez aux réserves de votre lot, aux PVs contradictoires CTC et au journal quotidien du chantier.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RejoindreChantierPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm font-bold text-slate-500">Chargement...</div>}>
      <RejoindreChantierContent />
    </Suspense>
  );
}
