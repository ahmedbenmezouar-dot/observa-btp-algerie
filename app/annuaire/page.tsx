'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  Smartphone,
  ChevronDown,
  RefreshCw,
  Sparkles,
  Share2,
  ClipboardPaste,
  FileText,
  MapPin,
  Key,
  Copy,
  ExternalLink,
  QrCode,
} from 'lucide-react';
import ChantierInviteModal from '../../components/ChantierInviteModal';

export type InvitationStatus = 'ACTIF' | 'EN_ATTENTE' | 'NON_INVITE';

interface IntervenantWithInvite {
  id: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  email: string;
  type: string;
  status: InvitationStatus;
  sentDate?: string;
  channel?: 'SMS' | 'WHATSAPP' | 'EMAIL';
  icon: any;
  chantierId: string;
  chantierName: string;
  chantierWilaya: string;
}

export default function AnnuairePage() {
  const { activeChantier, chantiers, switchChantier } = useApp();

  const [selectedChantierFilter, setSelectedChantierFilter] = useState<string>(activeChantier?.id || 'ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Gestion des statuts d'invitation persistés par chantier
  const [invitationMap, setInvitationMap] = useState<Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }>>({});

  // Membres personnalisés ajoutés via import express ou formulaire
  const [customMembers, setCustomMembers] = useState<IntervenantWithInvite[]>([]);

  // Modale Envoi Groupé
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkModalTab, setBulkModalTab] = useState<'SELECT' | 'PASTE'>('SELECT');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkChannel, setBulkChannel] = useState<'SMS' | 'WHATSAPP' | 'EMAIL'>('SMS');
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [bulkSuccessMessage, setBulkSuccessMessage] = useState('');

  // Saisie en masse (Pasting multiple emails / phone numbers)
  const [bulkPasteText, setBulkPasteText] = useState('');
  const [bulkPasteDefaultRole, setBulkPasteDefaultRole] = useState('SOUS_TRAITANT');
  const [bulkPasteDefaultCompany, setBulkPasteDefaultCompany] = useState('Entreprise Partenaire');

  // Modale Invitation Individuelle
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('SOUS_TRAITANT');
  const [inviteCompany, setInviteCompany] = useState('');
  const [invitePhone, setInvitePhone] = useState('+213 ');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteChannel, setInviteChannel] = useState<'SMS' | 'EMAIL' | 'WHATSAPP'>('EMAIL');
  const [inviteSuccess, setInviteSuccess] = useState(false);

  // Modale officielle d'invitation avec Code Unique, Email HTML BTP et QR Code
  const [isOfficialInviteModalOpen, setIsOfficialInviteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Synchroniser le filtre avec le chantier actif
  useEffect(() => {
    if (activeChantier) {
      setSelectedChantierFilter(activeChantier.id);
    }
  }, [activeChantier?.id]);

  // Charger les statuts et membres personnalisés depuis localStorage
  useEffect(() => {
    if (!activeChantier) return;
    const storageKey = `observa_invitations_${activeChantier.id}`;
    const customKey = `observa_custom_members_${activeChantier.id}`;

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setInvitationMap(JSON.parse(saved));
      } catch {
        setInvitationMap({});
      }
    } else {
      const defaults: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = {
        'int-moe': { status: 'ACTIF', sentDate: '2026-11-20', channel: 'EMAIL' },
        'int-ctc': { status: 'ACTIF', sentDate: '2026-11-22', channel: 'SMS' },
        'int-bet': { status: 'EN_ATTENTE', sentDate: '2026-11-27', channel: 'WHATSAPP' },
        'int-hse': { status: 'ACTIF', sentDate: '2026-11-15', channel: 'SMS' },
      };
      setInvitationMap(defaults);
      localStorage.setItem(storageKey, JSON.stringify(defaults));
    }

    const savedCustom = localStorage.getItem(customKey);
    if (savedCustom) {
      try {
        setCustomMembers(JSON.parse(savedCustom));
      } catch {
        setCustomMembers([]);
      }
    } else {
      setCustomMembers([]);
    }
  }, [activeChantier?.id]);

  const saveInvitationMap = (newMap: typeof invitationMap) => {
    if (!activeChantier) return;
    setInvitationMap(newMap);
    localStorage.setItem(`observa_invitations_${activeChantier.id}`, JSON.stringify(newMap));
  };

  const saveCustomMembers = (newMembers: IntervenantWithInvite[]) => {
    if (!activeChantier) return;
    setCustomMembers(newMembers);
    localStorage.setItem(`observa_custom_members_${activeChantier.id}`, JSON.stringify(newMembers));
  };

  // Liste complète des intervenants avec LE NOM DU CHANTIER AUQUEL ILS SONT INVITÉS
  const allIntervenants: IntervenantWithInvite[] = useMemo(() => {
    let result: IntervenantWithInvite[] = [];

    // Générer pour tous les chantiers ou le chantier actif
    chantiers.forEach((chantier) => {
      const siteName = chantier.name;
      const siteWilaya = `${chantier.wilaya} (${chantier.wilayaNumber})`;

      const siteMembers: IntervenantWithInvite[] = [
        {
          id: `int-moe-${chantier.id}`,
          name: chantier.moeName.includes('ARCHI') ? 'Ing. Amina Bouzid' : 'Cabinet d’Architecture MOE',
          role: 'Maîtrise d’Œuvre (MOE)',
          company: chantier.moeName,
          phone: '+213 560 45 67 89',
          email: 'moe@archi-dz.com',
          type: 'MOE',
          icon: Ruler,
          chantierId: chantier.id,
          chantierName: siteName,
          chantierWilaya: siteWilaya,
          status: 'ACTIF',
          sentDate: '2026-11-20',
          channel: 'EMAIL',
        },
        {
          id: `int-ctc-${chantier.id}`,
          name: 'Farid Khelil (Ingénieur CTC)',
          role: 'Contrôleur Technique Agréé',
          company: chantier.ctcBureau,
          phone: '+213 770 33 22 11',
          email: 'ctc@ctc-dz.org',
          type: 'CTC',
          icon: ShieldCheck,
          chantierId: chantier.id,
          chantierName: siteName,
          chantierWilaya: siteWilaya,
          status: 'ACTIF',
          sentDate: '2026-11-22',
          channel: 'SMS',
        },
        {
          id: `int-bet-${chantier.id}`,
          name: 'Mustapha Djerba',
          role: 'Ingénieur Calculs & Fondations',
          company: chantier.betBureau,
          phone: '+213 552 11 22 33',
          email: 'bet@structures-dz.com',
          type: 'BET',
          icon: ShieldCheck,
          chantierId: chantier.id,
          chantierName: siteName,
          chantierWilaya: siteWilaya,
          status: 'EN_ATTENTE',
          sentDate: '2026-11-27',
          channel: 'WHATSAPP',
        },
        {
          id: `int-hse-${chantier.id}`,
          name: chantier.hseManager,
          role: 'Responsable Sécurité & HSE',
          company: 'Direction HSE Chantier',
          phone: '+213 661 22 33 44',
          email: 'hse@btp-alger.dz',
          type: 'HSE',
          icon: HardHat,
          chantierId: chantier.id,
          chantierName: siteName,
          chantierWilaya: siteWilaya,
          status: 'ACTIF',
          sentDate: '2026-11-15',
          channel: 'SMS',
        },
        ...chantier.lots.map((lot, idx) => ({
          id: `int-lot-${chantier.id}-${lot.id}`,
          name: lot.managerName,
          role: `Chef de Lot ${lot.code} - ${lot.name}`,
          company: lot.companyName,
          phone: lot.managerPhone,
          email: `contact@${lot.companyName.toLowerCase().replace(/[^a-z]/g, '')}.dz`,
          type: 'SOUS_TRAITANT',
          icon: Building2,
          chantierId: chantier.id,
          chantierName: siteName,
          chantierWilaya: siteWilaya,
          status: idx === 0 ? ('EN_ATTENTE' as InvitationStatus) : ('NON_INVITE' as InvitationStatus),
          sentDate: idx === 0 ? '2026-11-27' : undefined,
          channel: idx === 0 ? ('SMS' as const) : undefined,
        })),
      ];

      // Mettre à jour avec les états de stockage local si c'est le chantier actif
      if (activeChantier && chantier.id === activeChantier.id) {
        siteMembers.forEach((m) => {
          // Si statut personnalisé enregistré
          const originalId = m.id.replace(`-${chantier.id}`, '');
          if (invitationMap[originalId]) {
            m.status = invitationMap[originalId].status;
            m.sentDate = invitationMap[originalId].sentDate;
            m.channel = invitationMap[originalId].channel;
          }
        });

        // Ajouter les membres créés manuellement ou collés
        customMembers.forEach((cm) => {
          siteMembers.push({
            ...cm,
            chantierId: chantier.id,
            chantierName: siteName,
            chantierWilaya: siteWilaya,
          });
        });
      }

      result = [...result, ...siteMembers];
    });

    return result;
  }, [chantiers, activeChantier, invitationMap, customMembers]);

  // Filtrer selon le chantier sélectionné
  const currentChantierIntervenants = useMemo(() => {
    if (selectedChantierFilter === 'ALL') {
      return allIntervenants;
    }
    return allIntervenants.filter((i) => i.chantierId === selectedChantierFilter);
  }, [allIntervenants, selectedChantierFilter]);

  // Filtrage par texte de recherche et statut
  const filtered = useMemo(() => {
    return currentChantierIntervenants.filter((i) => {
      const matchSearch =
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.phone.includes(searchQuery) ||
        i.chantierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.chantierWilaya.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = filterStatus === 'ALL' || i.status === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [currentChantierIntervenants, searchQuery, filterStatus]);

  // Compteurs
  const activeCount = currentChantierIntervenants.filter((i) => i.status === 'ACTIF').length;
  const pendingCount = currentChantierIntervenants.filter((i) => i.status === 'EN_ATTENTE').length;
  const uninvitedCount = currentChantierIntervenants.filter((i) => i.status === 'NON_INVITE').length;

  // Analyse des numéros et emails collés en masse
  const parsedPastedItems = useMemo(() => {
    if (!bulkPasteText.trim()) return [];
    const tokens = bulkPasteText
      .split(/[\n,;\t]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 3);

    return tokens.map((token, idx) => {
      const isEmail = token.includes('@');
      let cleanPhone = token;
      if (!isEmail) {
        cleanPhone = token.replace(/[^0-9+]/g, '');
        if (cleanPhone.startsWith('0')) {
          cleanPhone = '+213 ' + cleanPhone.slice(1);
        } else if (cleanPhone.startsWith('213')) {
          cleanPhone = '+' + cleanPhone;
        }
      }

      return {
        id: `pasted-${idx}`,
        raw: token,
        isEmail,
        value: cleanPhone,
      };
    });
  }, [bulkPasteText]);

  // Sélection pour envoi groupé
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllUninvited = () => {
    const uninvitedIds = currentChantierIntervenants
      .filter((i) => i.status === 'NON_INVITE' || i.status === 'EN_ATTENTE')
      .map((i) => i.id);
    setSelectedIds(uninvitedIds);
  };

  const handleOpenBulkModal = (tab: 'SELECT' | 'PASTE' = 'SELECT') => {
    setBulkModalTab(tab);
    if (tab === 'SELECT' && selectedIds.length === 0) {
      handleSelectAllUninvited();
    }
    setBulkSuccessMessage('');
    setIsBulkModalOpen(true);
  };

  // Envoi groupé d'invitations (Membres sélectionnés)
  const handleSendBulkInvitations = () => {
    if (selectedIds.length === 0) return;

    setIsSendingBulk(true);
    setTimeout(() => {
      const newMap: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = { ...invitationMap };
      const today = new Date().toISOString().slice(0, 10);

      selectedIds.forEach((id) => {
        newMap[id] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: bulkChannel,
        };
      });

      saveInvitationMap(newMap);
      setIsSendingBulk(false);
      setBulkSuccessMessage(
        `✓ ${selectedIds.length} invitation(s) diffusée(s) avec succès via ${bulkChannel} sur le réseau !`
      );

      setTimeout(() => {
        setIsBulkModalOpen(false);
        setSelectedIds([]);
        setBulkSuccessMessage('');
      }, 1600);
    }, 1200);
  };

  // Envoi groupé depuis la liste collée (Import Express de numéros/emails)
  const handleImportAndSendPasted = () => {
    if (parsedPastedItems.length === 0) return;

    setIsSendingBulk(true);
    setTimeout(() => {
      const today = new Date().toISOString().slice(0, 10);
      const newAddedMembers: IntervenantWithInvite[] = [];
      const newMap: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = { ...invitationMap };

      parsedPastedItems.forEach((item, index) => {
        const customId = `custom-import-${Date.now()}-${index}`;
        const memberName = item.isEmail
          ? item.value.split('@')[0]
          : `Intervenant ${item.value.slice(-4)}`;

        const targetChantierObj =
          chantiers.find((c) => c.id === selectedChantierFilter) || activeChantier || chantiers[0];

        const newMember: IntervenantWithInvite = {
          id: customId,
          name: memberName,
          role: bulkPasteDefaultRole === 'SOUS_TRAITANT' ? 'Sous-traitant / Équipe terrain' : 'Collaborateur Chantier',
          company: bulkPasteDefaultCompany || 'Entreprise Partenaire',
          phone: item.isEmail ? '+213 550 00 00 00' : item.value,
          email: item.isEmail ? item.value : `contact.${index}@btp.dz`,
          type: bulkPasteDefaultRole,
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: item.isEmail ? 'EMAIL' : bulkChannel,
          icon: Building2,
          chantierId: targetChantierObj.id,
          chantierName: targetChantierObj.name,
          chantierWilaya: `${targetChantierObj.wilaya} (${targetChantierObj.wilayaNumber})`,
        };

        newAddedMembers.push(newMember);
        newMap[customId] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: item.isEmail ? 'EMAIL' : bulkChannel,
        };
      });

      saveCustomMembers([...customMembers, ...newAddedMembers]);
      saveInvitationMap(newMap);
      setIsSendingBulk(false);
      setBulkSuccessMessage(
        `✓ ${parsedPastedItems.length} contact(s) rattaché(s) au chantier et invité(s) en groupe avec succès !`
      );

      setTimeout(() => {
        setIsBulkModalOpen(false);
        setBulkPasteText('');
        setBulkSuccessMessage('');
      }, 1600);
    }, 1300);
  };

  // Action individuelle : envoyer ou relancer
  const handleIndividualInvite = (id: string, channel: 'SMS' | 'WHATSAPP' | 'EMAIL' = 'SMS') => {
    const newMap: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = {
      ...invitationMap,
      [id]: {
        status: 'EN_ATTENTE',
        sentDate: new Date().toISOString().slice(0, 10),
        channel,
      },
    };
    saveInvitationMap(newMap);
  };

  // Action individuelle : simuler l'activation du compte
  const handleSimulateActivation = (id: string) => {
    const newMap: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = {
      ...invitationMap,
      [id]: {
        status: 'ACTIF',
        sentDate: new Date().toISOString().slice(0, 10),
        channel: 'SMS',
      },
    };
    saveInvitationMap(newMap);
  };

  // Rendu du badge de statut
  const renderStatusBadge = (status: InvitationStatus, sentDate?: string, channel?: string) => {
    switch (status) {
      case 'ACTIF':
        return (
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase flex items-center gap-1.5 shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Compte Actif</span>
          </span>
        );
      case 'EN_ATTENTE':
        return (
          <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 text-[10px] font-black uppercase flex items-center gap-1.5 animate-pulse">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>En Attente {channel ? `(${channel})` : ''}</span>
          </span>
        );
      case 'NON_INVITE':
      default:
        return (
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold uppercase flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
            <span>Non Invité</span>
          </span>
        );
    }
  };

  const activeChantierObj =
    chantiers.find((c) => c.id === selectedChantierFilter) || activeChantier;

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* 1. Header & Switcher de Chantier */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
                Annuaire & Chantiers Assignés
              </h1>
            </div>
            {/* Groupe de compteurs amélioré & lisible sur mobile */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-extrabold whitespace-nowrap shadow-xs">
                <Users className="w-3.5 h-3.5 text-orange-400" />
                <span>{currentChantierIntervenants.length} personnes</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold whitespace-nowrap">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{currentChantierIntervenants.filter((i) => i.status === 'ACTIF').length} actifs</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>{currentChantierIntervenants.filter((i) => i.status === 'EN_ATTENTE').length} en attente</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold whitespace-nowrap">
                <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentChantierIntervenants.filter((i) => i.status === 'NON_INVITE').length} à inviter</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold">
              Affichage du nom de chantier d'affectation pour chaque intervenant invité
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Bouton Invitation Officielle & Code Unique */}
            <button
              onClick={() => setIsOfficialInviteModalOpen(true)}
              className="h-11 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <Mail className="w-4 h-4" />
              <span>Invitation & Code Chantier</span>
            </button>

            {/* Bouton Envoi Groupé */}
            <button
              onClick={() => handleOpenBulkModal('SELECT')}
              className="h-11 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <Send className="w-4 h-4" />
              <span>Inviter en Groupe</span>
            </button>

            {/* Bouton Coller des numéros/emails */}
            <button
              onClick={() => handleOpenBulkModal('PASTE')}
              className="h-11 px-3.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <ClipboardPaste className="w-4 h-4 text-orange-400" />
              <span>Coller Numéros / Emails</span>
            </button>

            {/* Ajouter un intervenant */}
            <button
              onClick={() => setIsInviteOpen(true)}
              className="h-11 px-3.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Formulaire</span>
            </button>
          </div>
        </div>

        {/* BANDEAU OFFICIEL : CODE UNIQUE & LIEN D'ACCÈS DU CHANTIER */}
        {activeChantierObj && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 via-white to-amber-50/50 border-2 border-orange-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-orange-600 text-white font-black text-[10px] uppercase tracking-wider">
                  Code Unique Chantier
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {activeChantierObj.name} ({activeChantierObj.wilaya})
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Transmettez ce code unique ou le lien d’invitation pour que vos sous-traitants, BET ou CTC accèdent au chantier (avec ou sans compte préalable).
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-primary/40 font-mono font-black text-xs text-primary shadow-xs">
                <Key className="w-3.5 h-3.5 text-primary" />
                <span>{activeChantierObj.inviteCode || activeChantierObj.code}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(activeChantierObj.inviteCode || activeChantierObj.code);
                  showToast(`✓ Code ${activeChantierObj.inviteCode || activeChantierObj.code} copié !`);
                }}
                className="h-9 px-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1 shadow-2xs"
                title="Copier le code"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copier Code</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/rejoindre?code=${activeChantierObj.inviteCode || activeChantierObj.code}`;
                  navigator.clipboard.writeText(url);
                  showToast('✓ Lien direct d’invitation copié !');
                }}
                className="h-9 px-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1 shadow-2xs"
                title="Copier le lien direct vers /rejoindre"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                <span>Copier Lien</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOfficialInviteModalOpen(true)}
                className="h-9 px-3 bg-primary hover:bg-primary-hover text-white font-black text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Email & QR Code</span>
              </button>
            </div>
          </div>
        )}

        {/* Sélecteur de Chantier : Permet de basculer d'un chantier à l'autre ou voir "Tous les chantiers" */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Filtrer par Chantier d’affectation :
              </span>
              <select
                value={selectedChantierFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedChantierFilter(val);
                  if (val !== 'ALL') switchChantier(val);
                }}
                className="bg-transparent font-display font-extrabold text-sm text-slate-900 cursor-pointer focus:outline-none"
              >
                <option value="ALL">🌐 Tous les Chantiers Réunis en Algérie ({allIntervenants.length} intervenants)</option>
                {chantiers.map((c) => (
                  <option key={c.id} value={c.id}>
                    🏗️ {c.name} ({c.wilaya} • Wilaya {c.wilayaNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Synthèse des Statuts d'Invitation */}
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">
              {activeCount} Actif(s)
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-extrabold text-[11px]">
              {pendingCount} En attente
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-extrabold text-[11px]">
              {uninvitedCount} Non invité(s)
            </span>
          </div>
        </div>
      </div>

      {/* 2. Barre de Recherche et Filtres de Statut */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom d'intervenant, nom du chantier, entreprise, téléphone..."
              className="w-full h-11 pl-10 pr-4 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilterStatus('ALL')}
              className={`h-9 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
                filterStatus === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tous ({currentChantierIntervenants.length})
            </button>
            <button
              onClick={() => setFilterStatus('ACTIF')}
              className={`h-9 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
                filterStatus === 'ACTIF'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              Actifs ({activeCount})
            </button>
            <button
              onClick={() => setFilterStatus('EN_ATTENTE')}
              className={`h-9 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
                filterStatus === 'EN_ATTENTE'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              En Attente ({pendingCount})
            </button>
            <button
              onClick={() => setFilterStatus('NON_INVITE')}
              className={`h-9 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
                filterStatus === 'NON_INVITE'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              Non Invités ({uninvitedCount})
            </button>
          </div>
        </div>

        {/* Barre de sélection rapide pour envoi en masse */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs pt-1 px-1 gap-2 text-slate-600">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="select-all"
              checked={selectedIds.length === currentChantierIntervenants.length && currentChantierIntervenants.length > 0}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedIds(currentChantierIntervenants.map((i) => i.id));
                } else {
                  setSelectedIds([]);
                }
              }}
              className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer accent-orange-500"
            />
            <label htmlFor="select-all" className="cursor-pointer font-bold">
              Sélectionner tout ({selectedIds.length} sélectionné(s))
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSelectAllUninvited}
              className="text-primary font-bold hover:underline"
            >
              Cibler uniquement les non-invités ({uninvitedCount})
            </button>
            <button
              onClick={() => handleOpenBulkModal('PASTE')}
              className="text-slate-900 font-extrabold bg-orange-100 hover:bg-orange-200 px-2 py-0.5 rounded-lg flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Coller une liste</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Grille des Cartes Intervenants avec AFFICHAGE DU NOM DU CHANTIER */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedIds.includes(item.id);

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl p-4 border-2 shadow-industrial flex flex-col justify-between gap-3.5 transition-all overflow-hidden ${
                isSelected ? 'border-primary bg-orange-50/20 shadow-md' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-2.5 min-w-0">
                {/* En-tête de la carte avec checkbox & statut */}
                <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 min-w-0">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(item.id)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer accent-orange-500 mt-1 shrink-0"
                    />
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-extrabold text-sm text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <div className="text-[11px] font-bold text-primary leading-snug break-words line-clamp-2">
                        {item.role}
                      </div>
                    </div>
                  </div>

                  {/* Badge Statut */}
                  <div className="shrink-0">
                    {renderStatusBadge(item.status, item.sentDate, item.channel)}
                  </div>
                </div>

                {/* BADGE MIS EN VALEUR : NOM DU CHANTIER AUQUEL LA PERSONNE EST INVITÉE */}
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs">
                  <Building2 className="w-4 h-4 text-primary shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-orange-800 block leading-tight">
                      Chantier d'affectation :
                    </span>
                    <span className="font-extrabold text-slate-900 truncate block leading-tight">
                      {item.chantierName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold block">
                      {item.chantierWilaya}
                    </span>
                  </div>
                </div>

                {/* Détails Entreprise & Coordonnées */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Organisme :</span>
                    <span className="font-bold text-slate-900 truncate max-w-[170px]">
                      {item.company}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Téléphone :</span>
                    <span className="font-mono font-bold text-slate-800">{item.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Email :</span>
                    <span className="font-mono text-slate-700 truncate max-w-[180px]">{item.email}</span>
                  </div>
                  {item.sentDate && (
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-200">
                      <span>Dernier envoi :</span>
                      <span>{item.sentDate} via {item.channel || 'SMS'}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Boutons d'Action (Appel direct + Gestion Invitation) */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                {/* Actions appel et email */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href={`tel:${item.phone}`}
                    className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    <span>Appeler</span>
                  </a>

                  <a
                    href={`https://wa.me/${item.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Bouton d'action spécifique d'invitation */}
                {item.status === 'NON_INVITE' && (
                  <button
                    onClick={() => handleIndividualInvite(item.id, 'SMS')}
                    className="w-full h-9 bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Inviter sur {item.chantierName.split(' ')[0]}</span>
                  </button>
                )}

                {item.status === 'EN_ATTENTE' && (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => handleIndividualInvite(item.id, 'WHATSAPP')}
                      className="h-9 px-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold rounded-xl flex items-center justify-center gap-1 text-[11px] transition-all"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Relancer</span>
                    </button>
                    <button
                      onClick={() => handleSimulateActivation(item.id)}
                      className="h-9 px-2 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold rounded-xl flex items-center justify-center gap-1 text-[11px] transition-all"
                      title="Simule la première connexion de l'ouvrier"
                    >
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Activer Compte</span>
                    </button>
                  </div>
                )}

                {item.status === 'ACTIF' && (
                  <div className="w-full h-8 px-2 bg-emerald-50 text-emerald-800 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Accès Actif sur {item.chantierName.split(' ')[0]}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-display font-bold text-base text-slate-900">
            Aucun intervenant ne correspond à vos filtres
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Changez les termes de votre recherche ou sélectionnez "Tous les statuts".
          </p>
        </div>
      )}

      {/* --- 4. MODALE ENVOI D'INVITATIONS EN GROUPE (AVEC ONGLET IMPORT EXPRESS DE NUMÉROS/EMAILS ET NOM DU CHANTIER) --- */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl p-6 border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-primary flex items-center justify-center">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900">
                    Invitations Groupées Chantier
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chantier cible : <strong className="text-orange-600">{activeChantierObj?.name}</strong> ({activeChantierObj?.wilaya})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBulkModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Deux Onglets dans la modale : Sélectionner l'équipe existante OU Coller une liste */}
            <div className="flex border-b border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setBulkModalTab('SELECT')}
                className={`flex-1 py-2.5 font-display font-bold border-b-2 text-center transition-all ${
                  bulkModalTab === 'SELECT'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                1. Équipe Actuelle ({selectedIds.length} sélectionnés)
              </button>
              <button
                type="button"
                onClick={() => setBulkModalTab('PASTE')}
                className={`flex-1 py-2.5 font-display font-bold border-b-2 text-center transition-all flex items-center justify-center gap-1.5 ${
                  bulkModalTab === 'PASTE'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ClipboardPaste className="w-4 h-4" />
                <span>2. Coller Numéros / Emails</span>
              </button>
            </div>

            {bulkSuccessMessage ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="font-extrabold text-sm">{bulkSuccessMessage}</div>
                <div className="text-xs text-emerald-700">Mise à jour immédiate des statuts d'accès.</div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* ONGLET 1 : Sélection de l'équipe existante */}
                {bulkModalTab === 'SELECT' && (
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold uppercase text-[10px] text-slate-500">
                          Membres ciblés pour {activeChantierObj?.name} :
                        </span>
                        <span className="font-extrabold px-2 py-0.5 rounded-full bg-primary text-white text-[10px]">
                          {selectedIds.length} sélectionné(s)
                        </span>
                      </div>
                      <div className="max-h-28 overflow-y-auto space-y-1 pt-1 text-[11px]">
                        {currentChantierIntervenants
                          .filter((i) => selectedIds.includes(i.id))
                          .map((i) => (
                            <div key={i.id} className="flex justify-between text-slate-700 bg-white p-1.5 rounded border border-slate-100">
                              <span className="font-semibold">{i.name} ({i.role})</span>
                              <span className="font-mono text-slate-500">{i.phone}</span>
                            </div>
                          ))}
                        {selectedIds.length === 0 && (
                          <div className="text-slate-400 italic text-center py-2">
                            Aucun membre sélectionné. Cochez les cases dans la liste ou utilisez le bouton "Cibler non-invités".
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ONGLET 2 : Coller / Saisir des Numéros ou Emails en Masse */}
                {bulkModalTab === 'PASTE' && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="font-extrabold text-slate-800 uppercase text-[11px] block">
                        Collez vos numéros de téléphone ou adresses email :
                      </label>
                      <p className="text-[11px] text-slate-500">
                        Ils seront rattachés directement au chantier : <strong className="text-orange-600">{activeChantierObj?.name}</strong>.
                      </p>
                      <textarea
                        rows={4}
                        value={bulkPasteText}
                        onChange={(e) => setBulkPasteText(e.target.value)}
                        placeholder="Exemple :&#10;0550 12 34 56&#10;0661 88 99 00&#10;0770 33 22 11&#10;sous-traitant@batigec.dz"
                        className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>

                    {/* Détection en temps réel */}
                    {parsedPastedItems.length > 0 && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-emerald-900 font-extrabold text-xs">
                          <span>✓ {parsedPastedItems.length} contact(s) valide(s) à inviter sur {activeChantierObj?.name} :</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                          {parsedPastedItems.map((item, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-white border border-emerald-300 rounded text-emerald-800 text-[10px] font-mono font-bold"
                            >
                              {item.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Attribution Rôle & Entreprise pour ce lot importé */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Rôle par défaut
                        </label>
                        <select
                          value={bulkPasteDefaultRole}
                          onChange={(e) => setBulkPasteDefaultRole(e.target.value)}
                          className="w-full h-9 px-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold"
                        >
                          <option value="SOUS_TRAITANT">Sous-traitant / Ouvrier de lot</option>
                          <option value="CHEF_CHANTIER">Chef de chantier / Conducteur</option>
                          <option value="CTC_BET">Contrôleur CTC / Bureau d’études</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Entreprise / Groupe
                        </label>
                        <input
                          type="text"
                          value={bulkPasteDefaultCompany}
                          onChange={(e) => setBulkPasteDefaultCompany(e.target.value)}
                          placeholder="Ex: Équipes BTP Alger"
                          className="w-full h-9 px-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Choix du canal d'envoi */}
                <div className="space-y-1.5 pt-1">
                  <label className="font-extrabold uppercase text-[10px] text-slate-600 block">
                    Canal de transmission en Algérie :
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkChannel('SMS')}
                      className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'SMS'
                          ? 'border-primary bg-orange-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-primary mb-1" />
                      <span>SMS Direct DZ</span>
                      <span className="text-[9px] text-slate-400">Mobilis/Djezzy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBulkChannel('WHATSAPP')}
                      className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'WHATSAPP'
                          ? 'border-emerald-600 bg-emerald-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600 mb-1" />
                      <span>WhatsApp Pro</span>
                      <span className="text-[9px] text-slate-400">Lien direct</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBulkChannel('EMAIL')}
                      className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'EMAIL'
                          ? 'border-blue-600 bg-blue-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-blue-600 mb-1" />
                      <span>Email Officiel</span>
                      <span className="text-[9px] text-slate-400">Accès PV</span>
                    </button>
                  </div>
                </div>

                {/* Boutons d'Action selon l'onglet actif */}
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBulkModalOpen(false)}
                    className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Annuler
                  </button>

                  {bulkModalTab === 'SELECT' ? (
                    <button
                      type="button"
                      disabled={isSendingBulk || selectedIds.length === 0}
                      onClick={handleSendBulkInvitations}
                      className="flex-2 h-12 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-xs shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSendingBulk ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Diffusion en cours...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Diffuser à {selectedIds.length} intervenant(s)</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isSendingBulk || parsedPastedItems.length === 0}
                      onClick={handleImportAndSendPasted}
                      className="flex-2 h-12 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-display font-extrabold text-xs shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSendingBulk ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Import & Envoi...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-orange-400" />
                          <span>Rattacher à {activeChantierObj?.name.split(' ')[0]} & Diffuser ({parsedPastedItems.length})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- 5. MODALE AJOUT NOUVEL INTERVENANT INDIVIDUEL --- */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 border border-slate-200 space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-900">
              Ajouter & Inviter un Intervenant
            </h3>
            <p className="text-xs text-slate-500">
              Rattaché au chantier : <strong className="text-orange-600">{activeChantierObj?.name}</strong>.
            </p>

            {inviteSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-2 text-xs font-bold">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <div>Intervenant rattaché au chantier et invitation envoyée !</div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const targetChantierObj =
                    chantiers.find((c) => c.id === selectedChantierFilter) || activeChantier || chantiers[0];

                  const newCustomId = `custom-single-${Date.now()}`;
                  const finalEmail = inviteEmail.trim()
                    ? inviteEmail.trim()
                    : `contact@${inviteCompany.toLowerCase().replace(/[^a-z]/g, '') || 'intervenant'}.dz`;

                  const newMember: IntervenantWithInvite = {
                    id: newCustomId,
                    name: inviteName,
                    role: inviteRole === 'SOUS_TRAITANT' ? 'Sous-traitant / Chef de Lot' : inviteRole,
                    company: inviteCompany,
                    phone: invitePhone,
                    email: finalEmail,
                    type: inviteRole,
                    status: 'EN_ATTENTE',
                    sentDate: new Date().toISOString().slice(0, 10),
                    channel: inviteChannel,
                    icon: Building2,
                    chantierId: targetChantierObj.id,
                    chantierName: targetChantierObj.name,
                    chantierWilaya: `${targetChantierObj.wilaya} (${targetChantierObj.wilayaNumber})`,
                  };

                  saveCustomMembers([...customMembers, newMember]);
                  const newMap: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = {
                    ...invitationMap,
                    [newCustomId]: {
                      status: 'EN_ATTENTE',
                      sentDate: new Date().toISOString().slice(0, 10),
                      channel: inviteChannel,
                    },
                  };
                  saveInvitationMap(newMap);

                  setInviteSuccess(true);
                  setTimeout(() => {
                    setInviteSuccess(false);
                    setIsInviteOpen(false);
                    setInviteName('');
                    setInviteCompany('');
                    setInvitePhone('+213 ');
                    setInviteEmail('');
                  }, 1200);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Nom & Prénom *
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
                    Entreprise / Raison Sociale *
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteCompany}
                    onChange={(e) => setInviteCompany(e.target.value)}
                    placeholder="Ex: EURL Alger Peinture & Finitions"
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                {/* Email Pro Field */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Adresse Email Pro {inviteChannel === 'EMAIL' ? '*' : '(Optionnelle)'}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required={inviteChannel === 'EMAIL'}
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Ex: ingenieur@archi-dz.com"
                      className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Numéro de Téléphone Mobile (+213...) {inviteChannel === 'SMS' ? '*' : '(Optionnel)'}
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required={inviteChannel === 'SMS'}
                      value={invitePhone}
                      onChange={(e) => setInvitePhone(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                    />
                    <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                {/* Canal d'invitation */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Canal d'envoi de l'invitation :
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setInviteChannel('EMAIL')}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                        inviteChannel === 'EMAIL'
                          ? 'border-blue-600 bg-blue-50/80 font-bold text-blue-900 shadow-xs'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-blue-600 mb-0.5" />
                      <span className="text-[11px]">Par Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInviteChannel('SMS')}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                        inviteChannel === 'SMS'
                          ? 'border-primary bg-orange-50/80 font-bold text-orange-950 shadow-xs'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-primary mb-0.5" />
                      <span className="text-[11px]">Par SMS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInviteChannel('WHATSAPP')}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                        inviteChannel === 'WHATSAPP'
                          ? 'border-emerald-600 bg-emerald-50/80 font-bold text-emerald-950 shadow-xs'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600 mb-0.5" />
                      <span className="text-[11px]">WhatsApp</span>
                    </button>
                  </div>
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
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Inviter via {inviteChannel}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- 6. NOUVELLE MODALE OFFICIELLE INVITATION & CODE UNIQUE CHANTIER --- */}
      {activeChantierObj && (
        <ChantierInviteModal
          isOpen={isOfficialInviteModalOpen}
          onClose={() => setIsOfficialInviteModalOpen(false)}
          chantier={activeChantierObj}
          onInviteSent={(inv) => {
            showToast(`✓ Invitation transmise à ${inv.email} pour le chantier ${inv.chantierName} !`);
          }}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 shadow-2xl text-xs font-bold flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
