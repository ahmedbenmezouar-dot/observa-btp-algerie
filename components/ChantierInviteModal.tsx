'use client';

import React, { useState } from 'react';
import { Chantier, ChantierInvitation, UserRole } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Mail,
  Copy,
  Check,
  QrCode,
  Share2,
  Send,
  Building2,
  HardHat,
  Sparkles,
  ExternalLink,
  Printer,
  Phone,
  Key,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface ChantierInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  chantier: Chantier;
  onInviteSent?: (invitation: ChantierInvitation) => void;
}

export default function ChantierInviteModal({
  isOpen,
  onClose,
  chantier,
  onInviteSent,
}: ChantierInviteModalProps) {
  const { currentUser, sendChantierInvitation } = useApp();

  const [activeTab, setActiveTab] = useState<'EMAIL' | 'CODE_QR' | 'WHATSAPP_SMS'>('EMAIL');

  // Formulaire d'invitation par Email
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('+213 ');
  const [recipientCompany, setRecipientCompany] = useState('');
  const [recipientRole, setRecipientRole] = useState<UserRole>('SOUS_TRAITANT');
  const [recipientLotId, setRecipientLotId] = useState(chantier.lots?.[0]?.id || '');
  const [personalMessage, setPersonalMessage] = useState('');

  // États UI
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const inviteCode = chantier.inviteCode || chantier.code;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3005';
  const joinUrl = `${baseUrl}/rejoindre?code=${inviteCode}`;

  const selectedLot = chantier.lots?.find((l) => l.id === recipientLotId);

  const roleLabels: Record<UserRole, string> = {
    CHEF_CHANTIER: 'Chef de Chantier / Conducteur de Travaux',
    SOUS_TRAITANT: 'Sous-traitant de lot technique',
    MOE: 'Ingénieur Maître d’Œuvre (MOE / BET)',
    CTC_BET: 'Contrôleur CTC / Responsable HSE',
    ADMIN: 'Direction de Projet / Entreprise',
    SUPER_ADMIN: 'Super Administrateur Plateforme',
  };

  // Envoi de l'invitation
  const handleSendEmailInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !recipientEmail.trim()) return;

    setIsSending(true);

    setTimeout(() => {
      const invitation = sendChantierInvitation({
        chantierId: chantier.id,
        chantierName: chantier.name,
        chantierCode: chantier.code,
        inviteCode: inviteCode,
        email: recipientEmail.trim(),
        name: recipientName.trim(),
        role: recipientRole,
        roleLabel: roleLabels[recipientRole],
        companyName: recipientCompany.trim() || 'Entreprise Partenaire',
        phone: recipientPhone.trim(),
        assignedLotId: selectedLot?.id,
        assignedLotName: selectedLot?.name,
        inviterName: currentUser.name,
        inviterCompany: currentUser.company,
      });

      setIsSending(false);
      setSuccessNotice(`✓ Invitation envoyée avec succès à ${recipientEmail} !`);

      if (onInviteSent) {
        onInviteSent(invitation);
      }

      setTimeout(() => {
        setSuccessNotice(null);
        setRecipientName('');
        setRecipientEmail('');
        setRecipientCompany('');
      }, 2500);
    }, 900);
  };

  // Copier le code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Copier le lien
  const handleCopyLink = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Message WhatsApp & SMS
  const whatsappText = encodeURIComponent(
    `Salam alaykoum,\nVous êtes invité par ${currentUser.name} (${currentUser.company}) à rejoindre le chantier :\n*${chantier.name}* (Wilaya ${chantier.wilayaNumber} ${chantier.wilaya}).\n\n🔑 Votre Code Unique : *${inviteCode}*\n🔗 Cliquez ici pour vous connecter ou créer votre compte :\n${joinUrl}\n\nPlateforme OBSERVA BTP Algérie.`
  );

  const smsText = encodeURIComponent(
    `OBSERVA BTP DZ: Vous etes invite sur le chantier ${chantier.name}. Code: ${inviteCode}. Lien d'acces: ${joinUrl}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 my-auto max-h-[95vh] flex flex-col">
        {/* En-tête de la Modale */}
        <div className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-primary font-black text-[10px] uppercase tracking-wider">
                Invitation Sécurisée BTP
              </span>
              <span className="font-mono text-xs font-black text-slate-500">
                Code : {inviteCode}
              </span>
            </div>
            <h2 className="font-display font-black text-lg text-slate-900 dark:text-white leading-snug">
              Inviter un Partenaire sur le Chantier
            </h2>
            <p className="text-xs text-slate-500 truncate max-w-md">
              {chantier.name} • {chantier.wilaya} ({chantier.wilayaNumber})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Onglets de Partage */}
        <div className="px-5 shrink-0">
          <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('EMAIL')}
              className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'EMAIL'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-black'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mail className="w-4 h-4 text-primary" />
              <span>Email Spécifique Chantier</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('CODE_QR')}
              className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'CODE_QR'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-black'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <QrCode className="w-4 h-4 text-purple-600" />
              <span>Code Unique & QR Code</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('WHATSAPP_SMS')}
              className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'WHATSAPP_SMS'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-black'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp & SMS</span>
            </button>
          </div>
        </div>

        {/* Notification Succès */}
        {successNotice && (
          <div className="mx-5 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {/* CORPS DE LA MODALE SELON L'ONGLET */}
        <div className="p-5 pt-1 overflow-y-auto space-y-4 flex-1">
          {/* ================= ONGLET 1 : EMAIL SPÉCIFIQUE AU CHANTIER ================= */}
          {activeTab === 'EMAIL' && (
            <div className="space-y-4">
              <form onSubmit={handleSendEmailInvite} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nom & Prénom du destinataire *
                    </label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Ex: M. Rachid Hamidi, Ing. Bouzid"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Email de réception *
                    </label>
                    <input
                      type="email"
                      required
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="contact@entreprise-btp.dz"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Rôle Attribué sur ce Chantier *
                    </label>
                    <select
                      value={recipientRole}
                      onChange={(e) => setRecipientRole(e.target.value as any)}
                      className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                    >
                      <option value="SOUS_TRAITANT">Sous-traitant de lot</option>
                      <option value="CTC_BET">Contrôleur CTC / HSE</option>
                      <option value="MOE">Architecte / Maîtrise d’Œuvre</option>
                      <option value="CHEF_CHANTIER">Conducteur de Travaux</option>
                      <option value="ADMIN">Direction de Projet</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Entreprise / BET
                    </label>
                    <input
                      type="text"
                      value={recipientCompany}
                      onChange={(e) => setRecipientCompany(e.target.value)}
                      placeholder="Ex: SARL BTP El Moustakbal"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Lot Assigné (Optionnel)
                    </label>
                    <select
                      value={recipientLotId}
                      onChange={(e) => setRecipientLotId(e.target.value)}
                      className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                    >
                      <option value="">Tous les lots / Général</option>
                      {chantier.lots?.map((lot) => (
                        <option key={lot.id} value={lot.id}>
                          {lot.code} - {lot.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* APERÇU DIRECT DU TEMPLATE EMAIL BTP OFFICIEL */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-[11px] text-slate-500 uppercase tracking-wider">
                      Aperçu de l'Email Envoyé au Destinataire :
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">
                      Format HTML BTP DZ Conforme
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 space-y-3 font-sans text-xs">
                    {/* Header Email */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-primary text-white font-black flex items-center justify-center text-xs">
                          DZ
                        </div>
                        <span className="font-black text-slate-900 dark:text-white">
                          OBSERVA<span className="text-primary font-bold">BTP</span> Algérie
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">
                        Invitation Officielle de Chantier
                      </span>
                    </div>

                    {/* Corps Email */}
                    <div className="space-y-2 text-slate-700 dark:text-slate-300">
                      <p>
                        Bonjour <strong>{recipientName || 'Monsieur/Madame'}</strong>,
                      </p>
                      <p>
                        <strong>{currentUser.name}</strong> ({currentUser.company}) vous invite officiellement à rejoindre le registre numérique du chantier :
                      </p>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-800 space-y-1">
                        <div className="font-display font-black text-sm text-slate-900 dark:text-white">
                          🏗️ {chantier.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Wilaya : {chantier.wilaya} ({chantier.wilayaNumber}) • Rôle :{' '}
                          <strong className="text-primary">{roleLabels[recipientRole]}</strong>
                          {selectedLot ? ` • Lot : ${selectedLot.name}` : ''}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 text-center space-y-1">
                        <div className="text-[10px] uppercase font-bold text-slate-500">
                          Votre Code d'Identification Unique :
                        </div>
                        <div className="font-mono font-black text-base text-primary tracking-widest">
                          {inviteCode}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500">
                        Cliquez sur le bouton ci-dessous pour accéder directement au chantier (les personnes sans compte pourront créer leur accès en 30 secondes) :
                      </p>

                      <div className="text-center pt-1">
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-black text-xs shadow-md">
                          <span>Rejoindre le Chantier Maintenant</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Boutons d'action du formulaire */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold"
                  >
                    Fermer
                  </button>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white font-black flex items-center gap-2 shadow-md disabled:opacity-50 transition-all active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSending ? 'Envoi en cours...' : 'Envoyer l’Email d’Invitation'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= ONGLET 2 : CODE UNIQUE & QR CODE CHANTIER ================= */}
          {activeTab === 'CODE_QR' && (
            <div className="space-y-4 text-center">
              <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-4 max-w-md mx-auto">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                    Code d'Identification Unique Chantier
                  </span>
                  <div className="font-mono font-black text-2xl sm:text-3xl text-primary tracking-widest bg-white dark:bg-slate-900 py-3 px-4 rounded-2xl border-2 border-primary/40 shadow-inner flex items-center justify-center gap-2">
                    <span>{inviteCode}</span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary transition-colors"
                      title="Copier le code"
                    >
                      {copiedCode ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* QR Code Graphique Stylisé */}
                <div className="p-4 bg-white rounded-2xl border border-slate-200 inline-block shadow-sm">
                  <svg
                    className="w-44 h-44 mx-auto text-slate-900"
                    viewBox="0 0 100 100"
                    fill="currentColor"
                  >
                    {/* Motif QR Code stylisé */}
                    <rect x="5" y="5" width="26" height="26" rx="4" fill="#0F172A" />
                    <rect x="9" y="9" width="18" height="18" rx="2" fill="#FFFFFF" />
                    <rect x="13" y="13" width="10" height="10" rx="2" fill="#EA580C" />

                    <rect x="69" y="5" width="26" height="26" rx="4" fill="#0F172A" />
                    <rect x="73" y="9" width="18" height="18" rx="2" fill="#FFFFFF" />
                    <rect x="77" y="13" width="10" height="10" rx="2" fill="#EA580C" />

                    <rect x="5" y="69" width="26" height="26" rx="4" fill="#0F172A" />
                    <rect x="9" y="73" width="18" height="18" rx="2" fill="#FFFFFF" />
                    <rect x="13" y="77" width="10" height="10" rx="2" fill="#EA580C" />

                    {/* Pixels de données */}
                    <rect x="36" y="8" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="48" y="16" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="56" y="8" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="36" y="24" width="8" height="8" rx="1" fill="#0F172A" />

                    <rect x="8" y="36" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="16" y="48" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="24" y="56" width="8" height="8" rx="1" fill="#0F172A" />

                    <rect x="40" y="40" width="20" height="20" rx="4" fill="#EA580C" />
                    <rect x="44" y="44" width="12" height="12" rx="2" fill="#FFFFFF" />

                    <rect x="68" y="36" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="76" y="48" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="84" y="56" width="8" height="8" rx="1" fill="#0F172A" />

                    <rect x="36" y="68" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="48" y="76" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="56" y="84" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="68" y="80" width="8" height="8" rx="1" fill="#0F172A" />
                    <rect x="80" y="72" width="8" height="8" rx="1" fill="#0F172A" />
                  </svg>
                  <div className="text-[10px] font-bold text-slate-500 mt-1">
                    Scannez pour rejoindre le chantier
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLink ? 'Lien Copié !' : 'Copier Lien Direct'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="h-10 px-4 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Imprimer Affiche A4</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Idéal pour afficher à l'entrée de la base-vie et sur le tableau d'affichage chantier.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= ONGLET 3 : WHATSAPP & SMS ================= */}
          {activeTab === 'WHATSAPP_SMS' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="font-display font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-emerald-600" />
                  <span>Partage Instantané sur Smartphone</span>
                </div>
                <p className="text-xs text-slate-500">
                  Transmettez le lien d'accès direct et le code par message instantané aux sous-traitants et équipes terrain :
                </p>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {`Salam alaykoum,\nVous êtes invité par ${currentUser.name} (${currentUser.company}) à rejoindre le chantier :\n*${chantier.name}*\n🔑 Code d'accès : ${inviteCode}\n🔗 Lien : ${joinUrl}`}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <a
                    href={`https://api.whatsapp.com/send?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Envoyer sur WhatsApp</span>
                  </a>

                  <a
                    href={`sms:?body=${smsText}`}
                    className="h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Envoyer par SMS Direct</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
