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
} from 'lucide-react';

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
}

export default function AnnuairePage() {
  const { activeChantier, chantiers, switchChantier } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Gestion des statuts d'invitation persistés par chantier
  const [invitationMap, setInvitationMap] = useState<Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }>>({});

  // Modale Envoi Groupé
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkChannel, setBulkChannel] = useState<'SMS' | 'WHATSAPP' | 'EMAIL'>('SMS');
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [bulkSuccessMessage, setBulkSuccessMessage] = useState('');

  // Modale Invitation Individuelle
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('SOUS_TRAITANT');
  const [inviteCompany, setInviteCompany] = useState('');
  const [invitePhone, setInvitePhone] = useState('+213 ');
  const [inviteSuccess, setInviteSuccess] = useState(false);

  // Charger les statuts d'invitation depuis localStorage
  useEffect(() => {
    if (!activeChantier) return;
    const storageKey = `observa_invitations_${activeChantier.id}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setInvitationMap(JSON.parse(saved));
      } catch {
        setInvitationMap({});
      }
    } else {
      // Données initiales réalistes pour chaque chantier
      const defaults: Record<string, { status: InvitationStatus; sentDate?: string; channel?: 'SMS' | 'WHATSAPP' | 'EMAIL' }> = {
        'int-moe': { status: 'ACTIF', sentDate: '2026-11-20', channel: 'EMAIL' },
        'int-ctc': { status: 'ACTIF', sentDate: '2026-11-22', channel: 'SMS' },
        'int-bet': { status: 'EN_ATTENTE', sentDate: '2026-11-27', channel: 'WHATSAPP' },
        'int-hse': { status: 'ACTIF', sentDate: '2026-11-15', channel: 'SMS' },
      };
      setInvitationMap(defaults);
      localStorage.setItem(storageKey, JSON.stringify(defaults));
    }
  }, [activeChantier?.id]);

  const saveInvitationMap = (newMap: typeof invitationMap) => {
    if (!activeChantier) return;
    setInvitationMap(newMap);
    localStorage.setItem(`observa_invitations_${activeChantier.id}`, JSON.stringify(newMap));
  };

  // Liste des intervenants du chantier actif
  const intervenants: IntervenantWithInvite[] = useMemo(() => {
    if (!activeChantier) return [];

    const baseList = [
      {
        id: 'int-moe',
        name: 'Ing. Amina Bouzid',
        role: 'Maîtrise d’Œuvre (MOE)',
        company: activeChantier.moeName || 'Cabinet ARCHI-DZ',
        phone: '+213 560 45 67 89',
        email: 'amina.bouzid@archi-dz.com',
        type: 'MOE',
        icon: Ruler,
      },
      {
        id: 'int-ctc',
        name: 'Farid Khelil',
        role: 'Contrôleur Technique Agréé',
        company: activeChantier.ctcBureau || 'CTC Centre Agence Bab Ezzouar',
        phone: '+213 770 33 22 11',
        email: 'f.khelil@ctc-centre.dz',
        type: 'CTC',
        icon: ShieldCheck,
      },
      {
        id: 'int-bet',
        name: 'Mustapha Djerba',
        role: 'Ingénieur Calculs & Fondations',
        company: activeChantier.betBureau || 'BET Safir Ingénierie',
        phone: '+213 552 11 22 33',
        email: 'm.djerba@bet-safir.dz',
        type: 'BET',
        icon: ShieldCheck,
      },
      {
        id: 'int-hse',
        name: activeChantier.hseManager || 'Abdelkader Zenati',
        role: 'Responsable Sécurité & HSE',
        company: 'Direction HSE Chantier',
        phone: '+213 661 22 33 44',
        email: 'hse@btp-alger.dz',
        type: 'HSE',
        icon: HardHat,
      },
      ...activeChantier.lots.map((lot) => ({
        id: `int-lot-${lot.id}`,
        name: lot.managerName,
        role: `Chef de Lot ${lot.code} - ${lot.name}`,
        company: lot.companyName,
        phone: lot.managerPhone,
        email: `contact@${lot.companyName.toLowerCase().replace(/[^a-z]/g, '')}.dz`,
        type: 'SOUS_TRAITANT',
        icon: Building2,
      })),
    ];

    return baseList.map((item) => {
      const inviteData = invitationMap[item.id] || { status: 'NON_INVITE' as InvitationStatus };
      return {
        ...item,
        status: inviteData.status,
        sentDate: inviteData.sentDate,
        channel: inviteData.channel,
      };
    });
  }, [activeChantier, invitationMap]);

  // Filtrage
  const filtered = useMemo(() => {
    return intervenants.filter((i) => {
      const matchSearch =
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.phone.includes(searchQuery);

      const matchStatus = filterStatus === 'ALL' || i.status === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [intervenants, searchQuery, filterStatus]);

  // Compteurs
  const activeCount = intervenants.filter((i) => i.status === 'ACTIF').length;
  const pendingCount = intervenants.filter((i) => i.status === 'EN_ATTENTE').length;
  const uninvitedCount = intervenants.filter((i) => i.status === 'NON_INVITE').length;

  // Sélection pour envoi groupé
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllUninvited = () => {
    const uninvitedIds = intervenants
      .filter((i) => i.status === 'NON_INVITE' || i.status === 'EN_ATTENTE')
      .map((i) => i.id);
    setSelectedIds(uninvitedIds);
  };

  const handleOpenBulkModal = () => {
    if (selectedIds.length === 0) {
      handleSelectAllUninvited();
    }
    setBulkSuccessMessage('');
    setIsBulkModalOpen(true);
  };

  // Envoi groupé d'invitations
  const handleSendBulkInvitations = () => {
    if (selectedIds.length === 0) return;

    setIsSendingBulk(true);
    setTimeout(() => {
      const newMap = { ...invitationMap };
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

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* 1. Header & Switcher de Chantier */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
                Annuaire & Gestion des Accès Chantier
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-xs font-black">
                {intervenants.length} membres
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Diffusion des invitations en groupe et suivi des statuts d'accès par chantier
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Bouton Envoi Groupé */}
            <button
              onClick={handleOpenBulkModal}
              className="h-11 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <Send className="w-4 h-4" />
              <span>Envoyer Invitations en Groupe</span>
            </button>

            {/* Ajouter un intervenant */}
            <button
              onClick={() => setIsInviteOpen(true)}
              className="h-11 px-3.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Nouveau</span>
            </button>
          </div>
        </div>

        {/* Sélecteur de Chantier Actif pour gérer les invitations chantier par chantier */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Chantier en cours de gestion :
              </span>
              <select
                value={activeChantier?.id || ''}
                onChange={(e) => switchChantier(e.target.value)}
                className="bg-transparent font-display font-extrabold text-sm text-slate-900 cursor-pointer focus:outline-none"
              >
                {chantiers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.wilaya} • Wilaya {c.wilayaNumber})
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
              placeholder="Rechercher intervenant, entreprise, téléphone, corps d’état..."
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
              Tous ({intervenants.length})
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
        <div className="flex items-center justify-between text-xs pt-1 px-1 text-slate-600">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="select-all"
              checked={selectedIds.length === intervenants.length && intervenants.length > 0}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedIds(intervenants.map((i) => i.id));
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

          <button
            onClick={handleSelectAllUninvited}
            className="text-primary font-bold hover:underline"
          >
            Sélectionner uniquement les non-invités / en attente ({uninvitedCount + pendingCount})
          </button>
        </div>
      </div>

      {/* 3. Grille des Cartes Intervenants avec Statuts et Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedIds.includes(item.id);

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl p-4 border-2 shadow-industrial flex flex-col justify-between gap-4 transition-all ${
                isSelected ? 'border-primary bg-orange-50/20 shadow-md' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* En-tête de la carte avec checkbox & statut */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelect(item.id)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer accent-orange-500 mt-1"
                  />
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-extrabold text-sm text-slate-900 truncate">
                      {item.name}
                    </h3>
                    <div className="text-[11px] font-bold text-primary truncate">
                      {item.role}
                    </div>
                  </div>
                </div>

                {/* Badge Statut */}
                <div className="shrink-0">
                  {renderStatusBadge(item.status, item.sentDate, item.channel)}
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
                {item.sentDate && (
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-200">
                    <span>Dernier envoi :</span>
                    <span>{item.sentDate} via {item.channel || 'SMS'}</span>
                  </div>
                )}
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
                    <span>Inviter sur ce Chantier (SMS)</span>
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
                    <span>Accès Actif • Notifié sur les réserves</span>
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

      {/* --- 4. MODALE ENVOI D'INVITATIONS EN GROUPE --- */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-primary flex items-center justify-center">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900">
                    Diffusion Groupée des Invitations
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chantier : <strong className="text-slate-800">{activeChantier?.name}</strong>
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

            {bulkSuccessMessage ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="font-extrabold text-sm">{bulkSuccessMessage}</div>
                <div className="text-xs text-emerald-700">Mise à jour immédiate des statuts d'accès.</div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* 1. Résumé des destinataires sélectionnés */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold uppercase text-[10px] text-slate-500">
                      Destinataires ciblés :
                    </span>
                    <span className="font-extrabold px-2 py-0.5 rounded-full bg-primary text-white text-[10px]">
                      {selectedIds.length} sélectionné(s)
                    </span>
                  </div>
                  <div className="max-h-24 overflow-y-auto space-y-1 pt-1 text-[11px]">
                    {intervenants
                      .filter((i) => selectedIds.includes(i.id))
                      .map((i) => (
                        <div key={i.id} className="flex justify-between text-slate-700">
                          <span className="font-semibold">{i.name} ({i.role})</span>
                          <span className="font-mono text-slate-500">{i.phone}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* 2. Choix du canal d'envoi */}
                <div className="space-y-1.5">
                  <label className="font-extrabold uppercase text-[10px] text-slate-600 block">
                    Canal de transmission en Algérie :
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkChannel('SMS')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'SMS'
                          ? 'border-primary bg-orange-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Smartphone className="w-5 h-5 text-primary mb-1" />
                      <span>SMS Direct DZ</span>
                      <span className="text-[9px] text-slate-400">Mobilis/Djezzy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBulkChannel('WHATSAPP')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'WHATSAPP'
                          ? 'border-emerald-600 bg-emerald-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <MessageSquare className="w-5 h-5 text-emerald-600 mb-1" />
                      <span>WhatsApp Pro</span>
                      <span className="text-[9px] text-slate-400">Lien interactif</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBulkChannel('EMAIL')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                        bulkChannel === 'EMAIL'
                          ? 'border-blue-600 bg-blue-50/60 font-bold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Mail className="w-5 h-5 text-blue-600 mb-1" />
                      <span>Email Officiel</span>
                      <span className="text-[9px] text-slate-400">Convocation PV</span>
                    </button>
                  </div>
                </div>

                {/* 3. Aperçu du message personnalisé */}
                <div className="space-y-1">
                  <label className="font-extrabold uppercase text-[10px] text-slate-600 block">
                    Aperçu du message transmis :
                  </label>
                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] leading-relaxed">
                    « [OBSERVA BTP] Bonjour. Vous êtes assigné au suivi des réserves sur le chantier <strong className="text-orange-400">{activeChantier?.name}</strong> ({activeChantier?.wilaya} {activeChantier?.wilayaNumber}). Cliquez sur ce lien pour accéder à votre espace terrain : <span className="underline text-blue-400">https://observa.dz/app?ref={activeChantier?.code}</span> »
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBulkModalOpen(false)}
                    className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    disabled={isSendingBulk || selectedIds.length === 0}
                    onClick={handleSendBulkInvitations}
                    className="flex-2 h-12 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-xs shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    {isSendingBulk ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Envoi en cours sur les réseaux...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Diffuser à {selectedIds.length} intervenant(s)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- 5. MODALE AJOUT NOUVEL INTERVENANT --- */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 border border-slate-200 space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-900">
              Ajouter & Inviter un Intervenant
            </h3>
            <p className="text-xs text-slate-500">
              L'intervenant recevra un SMS d'invitation immédiat pour ce chantier.
            </p>

            {inviteSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-2 text-xs font-bold">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <div>Intervenant ajouté et invitation envoyée !</div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInviteSuccess(true);
                  setTimeout(() => {
                    setInviteSuccess(false);
                    setIsInviteOpen(false);
                    setInviteName('');
                    setInviteCompany('');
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

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Numéro de Téléphone Mobile (+213...) *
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
                    Confirmer & Inviter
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
