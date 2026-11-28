'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import {
  MOCK_ORGANIZATIONS,
  MOCK_AUDIT_LOGS,
  MOCK_PLATFORM_INVOICES,
  MOCK_USERS,
} from '../../lib/mock-data';
import {
  TenantOrganization,
  PlatformAuditLog,
  PlatformInvoiceItem,
  UserProfile,
  UserRole,
  OrganizationType,
  SubscriptionPlanTier,
} from '../../types';
import {
  Building2,
  Users,
  ShieldCheck,
  CreditCard,
  FileText,
  Activity,
  HardHat,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Download,
  ExternalLink,
  ChevronRight,
  Database,
  Lock,
  Sparkles,
  BarChart3,
  Server,
  Key,
  ShieldAlert,
  ArrowUpRight,
  RefreshCw,
  Edit2,
  Trash2,
  Crown,
  Eye,
  Check,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function SuperAdminPage() {
  const { currentUser, switchUser, chantiers } = useApp();

  // Onglet actif
  const [activeTab, setActiveTab] = useState<
    'VUE_ENSEMBLE' | 'ORGANISATIONS' | 'UTILISATEURS' | 'FACTURATION' | 'REFERENTIELS' | 'AUDIT'
  >('VUE_ENSEMBLE');

  // États des données (avec persistance locale ou mocks)
  const [organizations, setOrganizations] = useState<TenantOrganization[]>(MOCK_ORGANIZATIONS);
  const [usersList, setUsersList] = useState<UserProfile[]>(MOCK_USERS);
  const [invoices, setInvoices] = useState<PlatformInvoiceItem[]>(MOCK_PLATFORM_INVOICES);
  const [auditLogs, setAuditLogs] = useState<PlatformAuditLog[]>(MOCK_AUDIT_LOGS);

  // Filtres
  const [searchOrg, setSearchOrg] = useState('');
  const [filterOrgType, setFilterOrgType] = useState<string>('TOUS');
  const [searchUser, setSearchUser] = useState('');
  const [filterUserRole, setFilterUserRole] = useState<string>('TOUS');
  const [searchInvoice, setSearchInvoice] = useState('');

  // Modale Organisation
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [editingOrgId, setEditingOrgId] = useState<string | null>(null);
  const [orgFormNom, setOrgFormNom] = useState('');
  const [orgFormType, setOrgFormType] = useState<OrganizationType>('PROMOTEUR_IMMOBILIER');
  const [orgFormWilaya, setOrgFormWilaya] = useState('Alger (16)');
  const [orgFormNif, setOrgFormNif] = useState('');
  const [orgFormRc, setOrgFormRc] = useState('');
  const [orgFormDirecteur, setOrgFormDirecteur] = useState('');
  const [orgFormEmail, setOrgFormEmail] = useState('');
  const [orgFormTel, setOrgFormTel] = useState('');
  const [orgFormPlan, setOrgFormPlan] = useState<SubscriptionPlanTier>('PRO_ENTREPRISE');
  const [orgFormChantiers, setOrgFormChantiers] = useState(5);
  const [orgFormUsers, setOrgFormUsers] = useState(25);
  const [orgFormModulePromo, setOrgFormModulePromo] = useState(true);

  // Modale Utilisateur
  const [showUserModal, setShowUserModal] = useState(false);
  const [userFormNom, setUserFormNom] = useState('');
  const [userFormEmail, setUserFormEmail] = useState('');
  const [userFormTel, setUserFormTel] = useState('');
  const [userFormCompany, setUserFormCompany] = useState('');
  const [userFormWilaya, setUserFormWilaya] = useState('Alger (16)');
  const [userFormRole, setUserFormRole] = useState<UserRole>('CHEF_CHANTIER');

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // KPIs Calculés
  const totalOrgs = organizations.length;
  const activeOrgs = organizations.filter((o) => o.statut === 'ACTIF').length;
  const totalChantiersQuota = organizations.reduce((acc, o) => acc + o.chantiersUtilises, 0);
  const totalStockageGo = organizations.reduce((acc, o) => acc + o.stockageUtiliseGo, 0).toFixed(1);
  const totalRevenueDZD = invoices
    .filter((inv) => inv.statut === 'PAYEE')
    .reduce((acc, inv) => acc + inv.montantTTC, 0);

  // Filtrage Organisations
  const filteredOrgs = useMemo(() => {
    return organizations.filter((org) => {
      const matchSearch =
        org.nom.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.directeurNom.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.contactEmail.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.wilayaSiege.toLowerCase().includes(searchOrg.toLowerCase());
      const matchType = filterOrgType === 'TOUS' || org.type === filterOrgType;
      return matchSearch && matchType;
    });
  }, [organizations, searchOrg, filterOrgType]);

  // Filtrage Utilisateurs
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
        u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
        u.company.toLowerCase().includes(searchUser.toLowerCase()) ||
        u.wilaya.toLowerCase().includes(searchUser.toLowerCase());
      const matchRole = filterUserRole === 'TOUS' || u.role === filterUserRole;
      return matchSearch && matchRole;
    });
  }, [usersList, searchUser, filterUserRole]);

  // Actions Organisations
  const handleToggleOrgStatut = (orgId: string) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          const nextStatut = org.statut === 'ACTIF' ? 'SUSPENDU' : 'ACTIF';
          showToast(`Organisation ${org.nom} passée en statut : ${nextStatut}`);
          return { ...org, statut: nextStatut };
        }
        return org;
      })
    );
  };

  const handleOpenEditOrg = (org: TenantOrganization) => {
    setEditingOrgId(org.id);
    setOrgFormNom(org.nom);
    setOrgFormType(org.type);
    setOrgFormWilaya(org.wilayaSiege);
    setOrgFormNif(org.nif);
    setOrgFormRc(org.rc);
    setOrgFormDirecteur(org.directeurNom);
    setOrgFormEmail(org.contactEmail);
    setOrgFormTel(org.contactTel);
    setOrgFormPlan(org.planAbonnement);
    setOrgFormChantiers(org.chantiersAlloues);
    setOrgFormUsers(org.utilisateursAlloues);
    setOrgFormModulePromo(org.modulePromotionActif);
    setShowOrgModal(true);
  };

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgFormNom.trim()) return;

    if (editingOrgId) {
      setOrganizations((prev) =>
        prev.map((org) => {
          if (org.id === editingOrgId) {
            return {
              ...org,
              nom: orgFormNom.trim(),
              type: orgFormType,
              wilayaSiege: orgFormWilaya,
              nif: orgFormNif.trim() || org.nif,
              rc: orgFormRc.trim() || org.rc,
              directeurNom: orgFormDirecteur.trim(),
              contactEmail: orgFormEmail.trim(),
              contactTel: orgFormTel.trim(),
              planAbonnement: orgFormPlan,
              chantiersAlloues: orgFormChantiers,
              utilisateursAlloues: orgFormUsers,
              modulePromotionActif: orgFormModulePromo,
            };
          }
          return org;
        })
      );
      showToast('Entreprise cliente mise à jour avec succès');
    } else {
      const newOrg: TenantOrganization = {
        id: `org-${Date.now()}`,
        nom: orgFormNom.trim(),
        type: orgFormType,
        wilayaSiege: orgFormWilaya,
        nif: orgFormNif.trim() || '001600000000000',
        rc: orgFormRc.trim() || '16/00-0000000B24',
        directeurNom: orgFormDirecteur.trim() || 'Direction Générale',
        contactEmail: orgFormEmail.trim(),
        contactTel: orgFormTel.trim(),
        planAbonnement: orgFormPlan,
        statut: 'ACTIF',
        chantiersAlloues: orgFormChantiers,
        chantiersUtilises: 0,
        utilisateursAlloues: orgFormUsers,
        utilisateursActifs: 1,
        modulePromotionActif: orgFormModulePromo,
        dateInscription: new Date().toISOString().slice(0, 10),
        dateExpiration: '2027-12-31',
        stockageUtiliseGo: 0.1,
        stockageMaxGo: 50,
      };
      setOrganizations((prev) => [newOrg, ...prev]);
      showToast('Nouvelle organisation cliente enregistrée');
    }

    setShowOrgModal(false);
    setEditingOrgId(null);
  };

  // Impersonation : se connecter en tant qu'un utilisateur
  const handleImpersonateUser = (user: UserProfile) => {
    switchUser(user.id);
    showToast(`Connexion activée en tant que : ${user.name} (${user.roleLabel})`);
  };

  // Ajouter Utilisateur
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userFormNom.trim() || !userFormEmail.trim()) return;

    const roleLabels: Record<UserRole, string> = {
      SUPER_ADMIN: 'Super Administrateur Plateforme',
      ADMIN: 'Directeur de Projet / Entreprise',
      CHEF_CHANTIER: 'Chef de Chantier Principal',
      MOE: 'Ingénieur Maître d’Œuvre (MOE)',
      CTC_BET: 'Ingénieur Contrôleur CTC / HSE',
      SOUS_TRAITANT: 'Sous-traitant de lot technique',
    };

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: userFormNom.trim(),
      email: userFormEmail.trim(),
      phone: userFormTel.trim() || '+213 550 00 00 00',
      company: userFormCompany.trim() || 'Entreprise Partenaire',
      wilaya: userFormWilaya,
      role: userFormRole,
      roleLabel: roleLabels[userFormRole],
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
    };

    setUsersList((prev) => [newUser, ...prev]);
    showToast(`Utilisateur ${newUser.name} créé avec succès`);
    setShowUserModal(false);
    setUserFormNom('');
    setUserFormEmail('');
    setUserFormTel('');
  };

  // Marquer facture comme payée
  const handleMarkInvoicePaid = (invId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invId) {
          showToast(`Facture ${inv.numero} marquée comme Payée (Reçu validé)`);
          return { ...inv, statut: 'PAYEE' as const };
        }
        return inv;
      })
    );
  };

  // Exporter la liste des organisations en Excel
  const handleExportOrgsExcel = () => {
    const data = organizations.map((o) => ({
      Organisation: o.nom,
      Type: o.type,
      Wilaya: o.wilayaSiege,
      Directeur: o.directeurNom,
      Email: o.contactEmail,
      Telephone: o.contactTel,
      NIF: o.nif,
      RC: o.rc,
      Formule: o.planAbonnement,
      Statut: o.statut,
      ChantiersUtilises: o.chantiersUtilises,
      ChantiersMax: o.chantiersAlloues,
      UtilisateursActifs: o.utilisateursActifs,
      UtilisateursMax: o.utilisateursAlloues,
      StockageGo: o.stockageUtiliseGo,
      ModulePromotionVEFA: o.modulePromotionActif ? 'OUI' : 'NON',
      DateExpiration: o.dateExpiration,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Organisations Clientes');
    XLSX.writeFile(wb, `observa_btp_clients_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('Export Excel des organisations téléchargé');
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-slideUp text-xs font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER SUPER ADMIN AVEC BANNIÈRE SÉCURISÉE */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 rounded-3xl p-6 md:p-8 text-white shadow-xl border border-purple-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Console Super Administrateur • Accès Racine Global</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-400 text-[11px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Multi-Tenants Algérie • Production Live</span>
              </span>
            </div>
            <h1 className="font-display font-black text-2xl md:text-3xl tracking-tight text-white">
              Gestion de la Plateforme OBSERVA BTP Algérie
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Supervision centrale des promoteurs immobiliers, bureaux d’études BET, entreprises générales TCE, quotas chantiers, facturation en Dinars Algériens (DZD) et sécurité globale.
            </p>
          </div>

          {/* Boutons d'Action Rapide */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={handleExportOrgsExcel}
              className="h-10 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs flex items-center gap-2 border border-slate-700 transition-all shadow-sm"
              title="Exporter le fichier Excel de tous les comptes clients et quotas"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export Clients (.xlsx)</span>
            </button>

            <button
              onClick={() => {
                setEditingOrgId(null);
                setOrgFormNom('');
                setOrgFormNif('');
                setOrgFormRc('');
                setOrgFormDirecteur('');
                setOrgFormEmail('');
                setOrgFormTel('');
                setShowOrgModal(true);
              }}
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter une Entreprise</span>
            </button>

            <Link
              href="/"
              className="h-10 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-extrabold text-xs flex items-center gap-2 border border-slate-700 transition-all"
            >
              <Building2 className="w-4 h-4 text-primary" />
              <span>Vue Chantier</span>
            </Link>
          </div>
        </div>
      </div>

      {/* METRIQUES CLÉS DE LA PLATEFORME (5 CARTES STATISTIQUES) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Entreprises Clientes</span>
            <Building2 className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-display font-black text-slate-900 dark:text-white">
            {totalOrgs}
          </div>
          <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
            <span>{activeOrgs} actives</span>
            <span className="text-slate-400 font-normal">• 100% cloud</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Chantiers Déployés</span>
            <HardHat className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-display font-black text-slate-900 dark:text-white">
            {totalChantiersQuota}
          </div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Sur 58 Wilayas d'Algérie
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Utilisateurs BTP</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-display font-black text-slate-900 dark:text-white">
            {usersList.length * 18}
          </div>
          <div className="text-[11px] font-bold text-blue-600">
            Chefs, BET, Architectes, CTC
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Revenus Encaissés</span>
            <CreditCard className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-display font-black text-emerald-600 dark:text-emerald-400 truncate">
            {(totalRevenueDZD / 1000).toLocaleString('fr-FR')} k
            <span className="text-xs text-slate-400 font-bold ml-1">DZD</span>
          </div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Factures réglées TTC
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Stockage Données</span>
            <Server className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-display font-black text-slate-900 dark:text-white">
            {totalStockageGo} <span className="text-xs text-slate-400 font-bold">Go</span>
          </div>
          <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Hébergé en Algérie</span>
          </div>
        </div>
      </div>

      {/* NAVIGATION PAR ONGLETS SUPER ADMIN (DESIGN GRID SANS SLIDE HORIZONTAL) */}
      <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1 text-xs font-black">
        <button
          onClick={() => setActiveTab('VUE_ENSEMBLE')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'VUE_ENSEMBLE'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Vue d'ensemble</span>
        </button>

        <button
          onClick={() => setActiveTab('ORGANISATIONS')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'ORGANISATIONS'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Entreprises ({organizations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('UTILISATEURS')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'UTILISATEURS'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Utilisateurs ({usersList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('FACTURATION')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'FACTURATION'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Licences & DZD</span>
        </button>

        <button
          onClick={() => setActiveTab('REFERENTIELS')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'REFERENTIELS'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Lots & Normes CTC</span>
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`h-11 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'AUDIT'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Audit & Sécurité</span>
        </button>
      </div>

      {/* CONTENU ONGLETS */}

      {/* ONGLET 1 : VUE D'ENSEMBLE & TABLEAU DE BORD EXÉCUTIF */}
      {activeTab === 'VUE_ENSEMBLE' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Organisations & Statuts */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                    Dernières Organisations Clientes Inscrites
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Promotions immobilières privées, Entreprises générales TCE et Bureaux d'études
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('ORGANISATIONS')}
                  className="text-xs font-black text-purple-600 hover:underline flex items-center gap-1"
                >
                  <span>Voir tout</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {organizations.slice(0, 4).map((org) => (
                  <div key={org.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 font-black text-sm flex items-center justify-center shrink-0">
                        {org.type === 'PROMOTEUR_IMMOBILIER' ? 'VEFA' : org.type === 'BUREAU_ETUDES_BET' ? 'BET' : 'BTP'}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {org.nom}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {org.wilayaSiege} • Dirigeant : {org.directeurNom}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                          {org.chantiersUtilises} / {org.chantiersAlloues} chantiers
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {org.utilisateursActifs} utilisateurs actifs
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          org.statut === 'ACTIF'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {org.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Répartition Régionale & Wilayas d'Algérie */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-display font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-500" />
                <span>Couverture Régionale Algérie</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Répartition des chantiers et résidences surveillés par Wilaya
              </p>

              <div className="space-y-3 pt-2">
                {[
                  { wilaya: 'Alger (16) - Bab Ezzouar, Hydra, Sidi Abdellah', count: 18, pct: 45, color: 'bg-primary' },
                  { wilaya: 'Oran (31) - Akid Lotfi, Es Senia, Bir El Djir', count: 10, pct: 25, color: 'bg-blue-500' },
                  { wilaya: 'Constantine (25) - Ali Mendjeli, Massinissa', count: 6, pct: 15, color: 'bg-purple-500' },
                  { wilaya: 'Blida (09) & Boumerdès (35) - Mitidja', count: 5, pct: 12, color: 'bg-emerald-500' },
                  { wilaya: 'Autres Wilayas (Sétif, Annaba, Tlemcen)', count: 3, pct: 8, color: 'bg-amber-500' },
                ].map((w, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span className="truncate pr-2">{w.wilaya}</span>
                      <span className="shrink-0">{w.count} chantiers</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${w.color}`} style={{ width: `${w.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-800 text-[11px] text-purple-900 dark:text-purple-300 leading-relaxed font-medium">
                💡 <strong>Conformité Nationale :</strong> Tous les modèles de rapports intègrent les exigences des 4 zones sismiques RPA 99 / Version 2003 du CTC.
              </div>
            </div>
          </div>

          {/* Activités Récentes du Journal d'Audit */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <span>Journal de Sécurité & Actions Récentes</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Traçabilité en temps réel des actions sensibles (Arrêts CTC, validations de PV, remises des clés)
                </p>
              </div>
              <button
                onClick={() => setActiveTab('AUDIT')}
                className="text-xs font-black text-purple-600 hover:underline flex items-center gap-1"
              >
                <span>Consulter tout le journal</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {log.action}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                        {log.categorie}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {log.details}
                    </p>
                    <div className="text-[10px] text-slate-400">
                      Par : <strong className="text-slate-700 dark:text-slate-300">{log.auteurNom}</strong> ({log.auteurRole}) • IP : {log.ipAddress}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {log.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : GESTION DES ORGANISATIONS & ENTREPRISES */}
      {activeTab === 'ORGANISATIONS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white">
                Annuaire des Entreprises & Comptes Multi-Tenants
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gérez les abonnements, quotas de chantiers autorisés, stockage et modules VEFA
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  setEditingOrgId(null);
                  setOrgFormNom('');
                  setOrgFormNif('');
                  setOrgFormRc('');
                  setOrgFormDirecteur('');
                  setOrgFormEmail('');
                  setOrgFormTel('');
                  setShowOrgModal(true);
                }}
                className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter Entreprise</span>
              </button>
            </div>
          </div>

          {/* Barre de Recherche et Filtres */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchOrg}
                onChange={(e) => setSearchOrg(e.target.value)}
                placeholder="Rechercher par raison sociale, directeur, email, Wilaya..."
                className="w-full h-10 pl-10 pr-4 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <select
                value={filterOrgType}
                onChange={(e) => setFilterOrgType(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold"
              >
                <option value="TOUS">Tous les types d'acteurs</option>
                <option value="PROMOTEUR_IMMOBILIER">Promoteurs Immobiliers (VEFA)</option>
                <option value="ENTREPRISE_TCE">Entreprises de Réalisation TCE</option>
                <option value="BUREAU_ETUDES_BET">Bureaux d’Études (BET / Archi)</option>
                <option value="CTC_ORGANISME">Organismes de Contrôle CTC</option>
                <option value="MAITRISE_OUVRAGE_PUBLIQUE">Maîtrise d’Ouvrage Publique</option>
              </select>
            </div>
          </div>

          {/* Tableau des Entreprises */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Entreprise / Raison Sociale</th>
                  <th className="p-3.5">Type & Wilaya</th>
                  <th className="p-3.5">Identifiants Fiscaux</th>
                  <th className="p-3.5">Quotas Chantiers</th>
                  <th className="p-3.5">Formule SaaS</th>
                  <th className="p-3.5">Statut</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {filteredOrgs.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 dark:text-white">
                        {org.nom}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Dirigeant : {org.directeurNom} • {org.contactEmail}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-bold text-[10px]">
                        {org.type.replace('_', ' ')}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {org.wilayaSiege}
                      </div>
                    </td>

                    <td className="p-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      <div>NIF: {org.nif}</div>
                      <div>RC: {org.rc}</div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 dark:text-white">
                        {org.chantiersUtilises} / {org.chantiersAlloues} chantiers
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {org.utilisateursActifs} / {org.utilisateursAlloues} utilisateurs
                      </div>
                      {org.modulePromotionActif && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-orange-100 dark:bg-orange-950 text-primary text-[9px] font-black">
                          Module VEFA Actif
                        </span>
                      )}
                    </td>

                    <td className="p-3.5">
                      <span className="font-black text-xs text-purple-700 dark:text-purple-300">
                        {org.planAbonnement.replace('_', ' ')}
                      </span>
                      <div className="text-[10px] text-slate-400">
                        Expire : {org.dateExpiration}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          org.statut === 'ACTIF'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        }`}
                      >
                        {org.statut}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditOrg(org)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"
                          title="Modifier les quotas et coordonnées"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleOrgStatut(org.id)}
                          className={`p-1.5 rounded-lg text-xs font-bold ${
                            org.statut === 'ACTIF'
                              ? 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/60'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60'
                          }`}
                          title={org.statut === 'ACTIF' ? 'Suspendre l’accès' : 'Réactiver l’accès'}
                        >
                          {org.statut === 'ACTIF' ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ONGLET 3 : UTILISATEURS & DROITS D'ACCÈS */}
      {activeTab === 'UTILISATEURS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white">
                Comptes Utilisateurs & Droits Système
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gérez les accès, rôles métier et testez l'expérience utilisateur via l'impersonation directe
              </p>
            </div>

            <button
              onClick={() => setShowUserModal(true)}
              className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Créer Utilisateur</span>
            </button>
          </div>

          {/* Recherche & Filtre rôle */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                placeholder="Rechercher utilisateur par nom, email, entreprise..."
                className="w-full h-10 pl-10 pr-4 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <select
                value={filterUserRole}
                onChange={(e) => setFilterUserRole(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold"
              >
                <option value="TOUS">Tous les rôles</option>
                <option value="SUPER_ADMIN">Super Administrateur</option>
                <option value="CHEF_CHANTIER">Chef de Chantier</option>
                <option value="MOE">Maître d’Œuvre (Architecte/BET)</option>
                <option value="CTC_BET">Contrôleur CTC / HSE</option>
                <option value="SOUS_TRAITANT">Sous-traitant de lot</option>
                <option value="ADMIN">Direction de projet</option>
              </select>
            </div>
          </div>

          {/* Liste des utilisateurs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => {
              const isCurrent = currentUser.id === user.id;
              return (
                <div
                  key={user.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'}
                      alt={user.name}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-400/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                        {user.name}
                      </div>
                      <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 truncate">
                        {user.roleLabel}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {user.company} • {user.wilaya}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {user.email}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleImpersonateUser(user)}
                      className={`h-8 px-3 rounded-lg text-xs font-black flex items-center gap-1 transition-all ${
                        isCurrent
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 hover:text-purple-700 text-slate-700 dark:text-slate-300'
                      }`}
                      title="Prendre le contrôle de cette session utilisateur"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isCurrent ? 'Actif ✓' : 'Incarner'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ONGLET 4 : FACTURATION & LICENCES DZD */}
      {activeTab === 'FACTURATION' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-500" />
                <span>Facturation Algérie & Licences Logicielles BTP</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Conformité fiscale algérienne (TVA 19%, NIF, NIS, RC, Article d'imposition) & Règlement par virement bancaire ou chèque
              </p>
            </div>
          </div>

          {/* Grille des offres et tarifs en Dinars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase">
                Pack Starter Chantier
              </span>
              <div className="text-xl font-display font-black text-slate-900 dark:text-white">
                45 000 <span className="text-xs font-bold text-slate-500">DZD / mois</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Jusqu'à 2 Chantiers • 10 Utilisateurs • Réserves terrain & Exports PDF
              </p>
            </div>

            <div className="p-5 rounded-2xl border-2 border-primary bg-orange-50/40 dark:bg-orange-950/20 space-y-2 relative">
              <span className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-primary text-white text-[9px] font-black uppercase">
                Plus Populaire
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase">
                Pack Pro Entreprise TCE
              </span>
              <div className="text-xl font-display font-black text-slate-900 dark:text-white">
                120 000 <span className="text-xs font-bold text-slate-500">DZD / mois</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Jusqu'à 5 Chantiers • 25 Utilisateurs • Module Promotion Immobilière inclus
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 space-y-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-200 dark:bg-purple-800 text-purple-900 dark:text-purple-200 text-[10px] font-black uppercase">
                Corporate National Illimité
              </span>
              <div className="text-xl font-display font-black text-purple-700 dark:text-purple-300">
                250 000+ <span className="text-xs font-bold text-slate-500">DZD / mois</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Chantiers illimités • Multi-agences nationales • SLA 99.9% et support dédié
              </p>
            </div>
          </div>

          {/* Tableau des Factures Plateforme */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Numéro Facture</th>
                  <th className="p-3.5">Client & Raison Sociale</th>
                  <th className="p-3.5">Période & Prestation</th>
                  <th className="p-3.5">Montant HT</th>
                  <th className="p-3.5">TVA (19%)</th>
                  <th className="p-3.5">Total TTC</th>
                  <th className="p-3.5">Mode Règlement</th>
                  <th className="p-3.5">Statut</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-white">
                      {inv.numero}
                      <div className="text-[10px] text-slate-400 font-normal">{inv.dateEmission}</div>
                    </td>

                    <td className="p-3.5 font-bold text-slate-800 dark:text-slate-200">
                      {inv.organisationNom}
                    </td>

                    <td className="p-3.5 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {inv.periode}
                    </td>

                    <td className="p-3.5 font-mono">
                      {inv.montantHT.toLocaleString('fr-FR')} DZD
                    </td>

                    <td className="p-3.5 font-mono text-slate-500">
                      {inv.tvaMontant.toLocaleString('fr-FR')} DZD
                    </td>

                    <td className="p-3.5 font-mono font-black text-slate-900 dark:text-white">
                      {inv.montantTTC.toLocaleString('fr-FR')} DZD
                    </td>

                    <td className="p-3.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      {inv.modeReglement.replace('_', ' ')}
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          inv.statut === 'PAYEE'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {inv.statut}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      {inv.statut !== 'PAYEE' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkInvoicePaid(inv.id)}
                          className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] flex items-center gap-1 shrink-0 ml-auto"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Valider Paiement</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Réglé</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ONGLET 5 : RÉFÉRENTIELS BTP & CTC NATIONAUX */}
      {activeTab === 'REFERENTIELS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-500" />
              <span>Référentiel des Lots Techniques & Normes CTC Algérie</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nomenclature officielle des 18 corps d'état du bâtiment en Algérie et modèle de PVs contradictoires
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { code: '01', nom: 'Terrassement & Fondations Spéciales', norme: 'DTR BC 2.33 / Sondages BET' },
              { code: '02', nom: 'Gros Œuvre & Béton Armé Structure', norme: 'CBA 93 & RPA 99 v2003 (CTC)' },
              { code: '03', nom: 'Maçonnerie, Cloisonnement & Brique', norme: 'DTR C 2.44 / Briques 8 & 12 trous' },
              { code: '04', nom: 'Étanchéité Terrasses & Bâche à Eau', norme: 'DTR E 4.1 / Bitume armé SBS' },
              { code: '05', nom: 'Plomberie Sanitaire & Évacuations', norme: 'DTR E 6.1 / Tuyauterie PPR & PVC' },
              { code: '06', nom: 'Électricité Courants Forts (CFO)', norme: 'NF C 15-100 & Sonelgaz DZ' },
              { code: '07', nom: 'Courants Faibles (CFA) & Interphonie', norme: 'Câblage Grade 3 & Caméras IP' },
              { code: '08', nom: 'Chauffage Central & Climatisation', norme: 'Chaudières murales & gainables' },
              { code: '09', nom: 'Menuiserie Aluminium & Double Vitrage', norme: 'Profilés à rupture thermique' },
              { code: '10', nom: 'Revêtements Sols (Porcelanato/Marbre)', norme: 'Pose collée avec jointoiement' },
              { code: '11', nom: 'Peinture, Enduits & Faux Plafonds', norme: 'Plâtre projeté & BA13 hydrofuge' },
              { code: '12', nom: 'Ascenseurs & Monte-Charges', norme: 'Certificat de Conformité CTC' },
              { code: '13', nom: 'Voirie & Réseaux Divers (VRD)', norme: 'Assainissement, ADE & Sonelgaz' },
              { code: '14', nom: 'Sécurité Incendie & Désenfumage', norme: 'Protection Civile Algérienne' },
              { code: '15', nom: 'Aménagements Extérieurs & Espaces Verts', norme: 'Clôtures et trottoirs béton' },
            ].map((lot) => (
              <div
                key={lot.code}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-750 flex items-start gap-3"
              >
                <span className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-display font-black text-xs flex items-center justify-center shrink-0">
                  {lot.code}
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                    {lot.nom}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Réf : {lot.norme}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 6 : AUDIT & SÉCURITÉ TRAÇABILITÉ */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-purple-500" />
                <span>Journal d'Audit Système & Sécurité Cloud</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chaque action sensible (suppression de réserve, création de compte, validation PV) est horodatée et signée cryptographiquement
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold">
                Sauvegarde Cloud : 28/11/2026 à 18h30 (OK)
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Date & Heure</th>
                  <th className="p-3.5">Auteur</th>
                  <th className="p-3.5">Catégorie</th>
                  <th className="p-3.5">Action Exécutée</th>
                  <th className="p-3.5">Détails & Objet</th>
                  <th className="p-3.5">Origine IP / Réseau</th>
                  <th className="p-3.5">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {log.date}
                    </td>

                    <td className="p-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{log.auteurNom}</div>
                      <div className="text-[10px] text-slate-400">{log.auteurEmail} ({log.auteurRole})</div>
                    </td>

                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                        {log.categorie}
                      </span>
                    </td>

                    <td className="p-3.5 font-bold text-slate-800 dark:text-slate-200">
                      {log.action}
                    </td>

                    <td className="p-3.5 text-slate-600 dark:text-slate-300 max-w-sm">
                      {log.details}
                    </td>

                    <td className="p-3.5 font-mono text-[11px] text-slate-500">
                      {log.ipAddress}
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          log.statut === 'SUCCES'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {log.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODALE CRÉATION / MODIFICATION D'UNE ENTREPRISE CLIENTE */}
      {showOrgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  <Building2 className="w-5 h-5" />
                </span>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                  {editingOrgId ? "Modifier l'Organisation" : "Ajouter une Entreprise Cliente (Tenant)"}
                </h3>
              </div>
              <button
                onClick={() => setShowOrgModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrg} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Raison Sociale / Nom Entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={orgFormNom}
                  onChange={(e) => setOrgFormNom(e.target.value)}
                  placeholder="Ex: SARL Promotion El Moustakbal, EURL Atlas BTP..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Type d'Acteur BTP *
                  </label>
                  <select
                    value={orgFormType}
                    onChange={(e) => setOrgFormType(e.target.value as any)}
                    className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="PROMOTEUR_IMMOBILIER">Promoteur Immobilier (VEFA)</option>
                    <option value="ENTREPRISE_TCE">Entreprise de Réalisation TCE</option>
                    <option value="BUREAU_ETUDES_BET">Bureau d’Études (BET / Archi)</option>
                    <option value="CTC_ORGANISME">Organisme de Contrôle CTC</option>
                    <option value="MAITRISE_OUVRAGE_PUBLIQUE">Maîtrise d’Ouvrage Publique</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Wilaya Siège Social *
                  </label>
                  <input
                    type="text"
                    required
                    value={orgFormWilaya}
                    onChange={(e) => setOrgFormWilaya(e.target.value)}
                    placeholder="Ex: Alger (16), Oran (31)..."
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Numéro NIF (15 chiffres)
                  </label>
                  <input
                    type="text"
                    value={orgFormNif}
                    onChange={(e) => setOrgFormNif(e.target.value)}
                    placeholder="001600000000000"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Registre de Commerce (RC)
                  </label>
                  <input
                    type="text"
                    value={orgFormRc}
                    onChange={(e) => setOrgFormRc(e.target.value)}
                    placeholder="16/00-1234567B22"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nom Dirigeant
                  </label>
                  <input
                    type="text"
                    value={orgFormDirecteur}
                    onChange={(e) => setOrgFormDirecteur(e.target.value)}
                    placeholder="M. Omar Benali"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Email Contact *
                  </label>
                  <input
                    type="email"
                    required
                    value={orgFormEmail}
                    onChange={(e) => setOrgFormEmail(e.target.value)}
                    placeholder="contact@entreprise.dz"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Téléphone (+213)
                  </label>
                  <input
                    type="tel"
                    value={orgFormTel}
                    onChange={(e) => setOrgFormTel(e.target.value)}
                    placeholder="+213 550 12 34 56"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>
              </div>

              {/* Formule & Quotas */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-750 space-y-3">
                <span className="font-black text-slate-800 dark:text-slate-200 uppercase text-[11px] block">
                  Licence & Quotas Techniques
                </span>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Plan SaaS
                    </label>
                    <select
                      value={orgFormPlan}
                      onChange={(e) => setOrgFormPlan(e.target.value as any)}
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg font-bold"
                    >
                      <option value="CHANTIER_STARTER">Starter (2 Chantiers)</option>
                      <option value="PRO_ENTREPRISE">Pro Entreprise (5 Chantiers)</option>
                      <option value="CORPORATE_NATIONAL">Corporate (Illimité)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Chantiers Max
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={orgFormChantiers}
                      onChange={(e) => setOrgFormChantiers(parseInt(e.target.value) || 1)}
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Utilisateurs Max
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={orgFormUsers}
                      onChange={(e) => setOrgFormUsers(parseInt(e.target.value) || 1)}
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg font-bold"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="checkbox-promo"
                    checked={orgFormModulePromo}
                    onChange={(e) => setOrgFormModulePromo(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <label htmlFor="checkbox-promo" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Activer le Module Spécial Promotion Immobilière (VEFA & Acquéreurs)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowOrgModal(false)}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold hover:bg-slate-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingOrgId ? 'Enregistrer Modifications' : 'Créer Entreprise'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE CRÉATION D'UTILISATEUR */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  <Users className="w-5 h-5" />
                </span>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                  Créer un Nouvel Utilisateur
                </h3>
              </div>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom & Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={userFormNom}
                  onChange={(e) => setUserFormNom(e.target.value)}
                  placeholder="Ex: Ing. Mourad Brahimi"
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Email de connexion *
                  </label>
                  <input
                    type="email"
                    required
                    value={userFormEmail}
                    onChange={(e) => setUserFormEmail(e.target.value)}
                    placeholder="mourad@btp-alger.dz"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Téléphone (+213)
                  </label>
                  <input
                    type="tel"
                    value={userFormTel}
                    onChange={(e) => setUserFormTel(e.target.value)}
                    placeholder="+213 550 12 34 56"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Rôle Métier *
                  </label>
                  <select
                    value={userFormRole}
                    onChange={(e) => setUserFormRole(e.target.value as any)}
                    className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="CHEF_CHANTIER">Chef de Chantier</option>
                    <option value="MOE">Maître d’Œuvre (Architecte / BET)</option>
                    <option value="CTC_BET">Contrôleur CTC / HSE</option>
                    <option value="SOUS_TRAITANT">Sous-traitant de lot</option>
                    <option value="ADMIN">Direction de projet</option>
                    <option value="SUPER_ADMIN">Super Administrateur</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Entreprise de rattachement
                  </label>
                  <input
                    type="text"
                    value={userFormCompany}
                    onChange={(e) => setUserFormCompany(e.target.value)}
                    placeholder="Ex: SARL Les Oliviers"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold hover:bg-slate-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Créer Utilisateur</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
