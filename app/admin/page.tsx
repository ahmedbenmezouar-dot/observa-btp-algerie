'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
  Mail,
  Send,
  Phone,
  Layers,
  HelpCircle,
} from 'lucide-react';
import * as XLSX from 'xlsx';

// Structure d'un Lot Technique
interface LotTechniqueReferentiel {
  code: string;
  nom: string;
  norme: string;
}

// Structure d'un Forfait / Plan d'Abonnement
interface SubscriptionPlanConfig {
  id: string;
  tier: SubscriptionPlanTier;
  name: string;
  badge: string;
  priceDZD: number;
  period: string;
  maxChantiers: number;
  maxUsers: number;
  popular?: boolean;
  features: string[];
}

const INITIAL_LOTS: LotTechniqueReferentiel[] = [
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
];

const INITIAL_PLANS: SubscriptionPlanConfig[] = [
  {
    id: 'plan-starter',
    tier: 'CHANTIER_STARTER',
    name: 'Pack Starter Chantier',
    badge: 'Artisans & PME',
    priceDZD: 45000,
    period: '/ mois',
    maxChantiers: 2,
    maxUsers: 10,
    features: ['Jusqu’à 2 Chantiers actifs', '10 Utilisateurs & Sous-traitants', 'Réserves terrain & Exports PDF'],
  },
  {
    id: 'plan-pro',
    tier: 'PRO_ENTREPRISE',
    name: 'Pack Pro Entreprise TCE',
    badge: 'Le + Choisi en Algérie',
    priceDZD: 120000,
    period: '/ mois',
    maxChantiers: 5,
    maxUsers: 25,
    popular: true,
    features: [
      'Jusqu’à 5 Chantiers en simultané',
      '25 Utilisateurs (Conducteurs, BET, CTC)',
      'Module Promotion Immobilière (VEFA) inclus',
      'Exports PVs contradictoires personnalisés',
    ],
  },
  {
    id: 'plan-corporate',
    tier: 'CORPORATE_NATIONAL',
    name: 'Corporate National Illimité',
    badge: 'Grands Comptes / Promoteurs',
    priceDZD: 250000,
    period: '/ mois',
    maxChantiers: 999,
    maxUsers: 999,
    features: [
      'Chantiers illimités sur 58 Wilayas',
      'Utilisateurs illimités',
      'Multi-agences nationales & Direction Générale',
      'Sauvegarde Cloud dédiée en Algérie & SLA 99.9%',
    ],
  },
];

// Structure d'une permission système
interface SystemPermissionDef {
  id: string;
  label: string;
  category: 'SUPER_ADMIN' | 'PROJET' | 'TERRAIN' | 'CONTROLE';
  description: string;
}

const SYSTEM_PERMISSIONS: SystemPermissionDef[] = [
  { id: 'SUPER_ADMIN_ROOT', label: 'Accès Console Super Admin (/admin)', category: 'SUPER_ADMIN', description: 'Contrôle complet de la plateforme, gestion des Wilayas et serveurs' },
  { id: 'MULTI_TENANT_MGMT', label: 'Validation & Gestion des Entreprises', category: 'SUPER_ADMIN', description: 'Activation, suspension et attribution de quotas chantiers' },
  { id: 'BILLING_INVOICES', label: 'Facturation SaaS Algérie & Forfaits', category: 'SUPER_ADMIN', description: 'Gestion des packs, encaissement (BEA/CIB) et relances' },
  { id: 'USER_IMPERSONATION', label: 'Impersonation (Incarner un compte)', category: 'SUPER_ADMIN', description: 'Connexion directe sans mot de passe pour support technique' },
  { id: 'REFERENTIEL_CTC', label: 'Édition Normes CTC & 18 Lots BTP', category: 'SUPER_ADMIN', description: 'Mise à jour des règles DTR, CBA 93 et PVs contradictoires' },
  { id: 'MANAGE_CHANTIERS', label: 'Création & Configuration des Chantiers', category: 'PROJET', description: 'Paramétrage initial, corps d’état et affectation des équipes' },
  { id: 'JOURNAL_RESERVES', label: 'Rédaction Journal & Émission Réserves', category: 'TERRAIN', description: 'Saisie quotidienne, photos horodatées et météo sur site' },
  { id: 'LEVER_RESERVES', label: 'Visa & Validation de Levée de réserves', category: 'CONTROLE', description: 'Contre-visite contradictoire et signature des fiches' },
  { id: 'PROMOTION_VEFA', label: 'Module VEFA & Remise des Clés', category: 'PROJET', description: 'Suivi des acquéreurs, lots privatifs et équipements communs' },
  { id: 'EXPORTS_PDF_EXCEL', label: 'Exports PVs contradictoires & Excel', category: 'PROJET', description: 'Génération instantanée des documents officiels BTP' },
];

const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    'SUPER_ADMIN_ROOT',
    'MULTI_TENANT_MGMT',
    'BILLING_INVOICES',
    'USER_IMPERSONATION',
    'REFERENTIEL_CTC',
    'MANAGE_CHANTIERS',
    'JOURNAL_RESERVES',
    'LEVER_RESERVES',
    'PROMOTION_VEFA',
    'EXPORTS_PDF_EXCEL',
  ],
  ADMIN: [
    'MANAGE_CHANTIERS',
    'JOURNAL_RESERVES',
    'LEVER_RESERVES',
    'PROMOTION_VEFA',
    'EXPORTS_PDF_EXCEL',
  ],
  CHEF_CHANTIER: [
    'JOURNAL_RESERVES',
    'LEVER_RESERVES',
    'EXPORTS_PDF_EXCEL',
  ],
  MOE: [
    'JOURNAL_RESERVES',
    'LEVER_RESERVES',
    'EXPORTS_PDF_EXCEL',
  ],
  CTC_BET: [
    'JOURNAL_RESERVES',
    'LEVER_RESERVES',
    'EXPORTS_PDF_EXCEL',
  ],
  SOUS_TRAITANT: [
    'JOURNAL_RESERVES',
  ],
};

export default function SuperAdminPage() {
  const { currentUser, switchUser, chantiers } = useApp();

  // Onglet actif
  const [activeTab, setActiveTab] = useState<
    'VUE_ENSEMBLE' | 'ORGANISATIONS' | 'UTILISATEURS' | 'FACTURATION' | 'REFERENTIELS' | 'AUDIT'
  >('VUE_ENSEMBLE');

  // Données principales
  const [organizations, setOrganizations] = useState<TenantOrganization[]>(MOCK_ORGANIZATIONS);
  const [usersList, setUsersList] = useState<UserProfile[]>(MOCK_USERS);
  const [invoices, setInvoices] = useState<PlatformInvoiceItem[]>(MOCK_PLATFORM_INVOICES);
  const [auditLogs, setAuditLogs] = useState<PlatformAuditLog[]>(MOCK_AUDIT_LOGS);
  const [lotsList, setLotsList] = useState<LotTechniqueReferentiel[]>(INITIAL_LOTS);
  const [plansList, setPlansList] = useState<SubscriptionPlanConfig[]>(INITIAL_PLANS);

  // Charger lots et plans personnalisés au démarrage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLots = localStorage.getItem('observa_lots_techniques');
      if (savedLots) {
        try {
          const parsed = JSON.parse(savedLots);
          if (Array.isArray(parsed) && parsed.length > 0) setLotsList(parsed);
        } catch (e) {
          console.error(e);
        }
      }

      const savedPlans = localStorage.getItem('observa_subscription_plans');
      if (savedPlans) {
        try {
          const parsed = JSON.parse(savedPlans);
          if (Array.isArray(parsed) && parsed.length > 0) setPlansList(parsed);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // Filtres
  const [searchOrg, setSearchOrg] = useState('');
  const [filterOrgType, setFilterOrgType] = useState<string>('TOUS');
  const [filterBillingStatus, setFilterBillingStatus] = useState<
    'TOUS' | 'PAYANT_ACTIF' | 'GRATUIT_ESSAI' | 'EN_ATTENTE' | 'SUSPENDU'
  >('TOUS');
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
  const [orgFormStatut, setOrgFormStatut] = useState<'ACTIF' | 'EN_ESSAI' | 'SUSPENDU' | 'EN_ATTENTE_PAIEMENT'>('ACTIF');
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
  const [userFormPermissions, setUserFormPermissions] = useState<string[]>(
    DEFAULT_ROLE_PERMISSIONS['CHEF_CHANTIER']
  );

  const handleRoleChange = (role: UserRole) => {
    setUserFormRole(role);
    setUserFormPermissions(DEFAULT_ROLE_PERMISSIONS[role] || []);
  };

  // Modale Lot Technique
  const [showLotModal, setShowLotModal] = useState(false);
  const [editingLotCode, setEditingLotCode] = useState<string | null>(null);
  const [lotFormCode, setLotFormCode] = useState('');
  const [lotFormNom, setLotFormNom] = useState('');
  const [lotFormNorme, setLotFormNorme] = useState('');

  // Modale Formule / Abonnement
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planFormName, setPlanFormName] = useState('');
  const [planFormBadge, setPlanFormBadge] = useState('');
  const [planFormPrice, setPlanFormPrice] = useState(60000);
  const [planFormChantiers, setPlanFormChantiers] = useState(3);
  const [planFormUsers, setPlanFormUsers] = useState(15);
  const [planFormFeaturesText, setPlanFormFeaturesText] = useState('');
  const [planFormPopular, setPlanFormPopular] = useState(false);

  // Affichage Matrice Rôles & Permissions
  const [showPermissionsMatrix, setShowPermissionsMatrix] = useState(false);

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

  // Décompte Utilisateurs par Rôle
  const userCountsByRole = useMemo(() => {
    const counts: Record<string, number> = {
      SUPER_ADMIN: 0,
      CHEF_CHANTIER: 0,
      ADMIN: 0,
      MOE: 0,
      CTC_BET: 0,
      SOUS_TRAITANT: 0,
    };
    usersList.forEach((u) => {
      if (counts[u.role] !== undefined) counts[u.role]++;
    });
    return counts;
  }, [usersList]);

  // Décompte par Statut d'Abonnement pour les filtres
  const billingCounts = useMemo(() => {
    return {
      tous: organizations.length,
      payantActif: organizations.filter(
        (o) => o.statut === 'ACTIF' && o.planAbonnement !== 'CHANTIER_STARTER'
      ).length,
      gratuitEssai: organizations.filter(
        (o) => o.statut === 'EN_ESSAI' || o.planAbonnement === 'CHANTIER_STARTER'
      ).length,
      enAttente: organizations.filter(
        (o) => o.statut === 'EN_ATTENTE_PAIEMENT' || o.statut === 'EN_ESSAI'
      ).length,
      suspendu: organizations.filter((o) => o.statut === 'SUSPENDU').length,
    };
  }, [organizations]);

  // Filtrage Organisations
  const filteredOrgs = useMemo(() => {
    return organizations.filter((org) => {
      const matchSearch =
        org.nom.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.directeurNom.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.contactEmail.toLowerCase().includes(searchOrg.toLowerCase()) ||
        org.wilayaSiege.toLowerCase().includes(searchOrg.toLowerCase());
      const matchType = filterOrgType === 'TOUS' || org.type === filterOrgType;

      const matchBilling =
        filterBillingStatus === 'TOUS' ||
        (filterBillingStatus === 'PAYANT_ACTIF' &&
          org.statut === 'ACTIF' &&
          org.planAbonnement !== 'CHANTIER_STARTER') ||
        (filterBillingStatus === 'GRATUIT_ESSAI' &&
          (org.statut === 'EN_ESSAI' || org.planAbonnement === 'CHANTIER_STARTER')) ||
        (filterBillingStatus === 'EN_ATTENTE' &&
          (org.statut === 'EN_ATTENTE_PAIEMENT' || org.statut === 'EN_ESSAI')) ||
        (filterBillingStatus === 'SUSPENDU' && org.statut === 'SUSPENDU');

      return matchSearch && matchType && matchBilling;
    });
  }, [organizations, searchOrg, filterOrgType, filterBillingStatus]);

  // Export Excel pour gestion des abonnements, forfaits et facturation
  const handleExportSubscriptionsExcel = () => {
    try {
      // 1. Feuille Entreprises Abonnées
      const orgsData = organizations.map((org) => ({
        'Raison Sociale': org.nom,
        'Type': org.type.replace(/_/g, ' '),
        'Statut Compte': org.statut,
        'Forfait SaaS': org.planAbonnement.replace(/_/g, ' '),
        'Chantiers Utilisés': org.chantiersUtilises,
        'Chantiers Alloués (Quota)': org.chantiersAlloues,
        'Utilisateurs Actifs': org.utilisateursActifs,
        'Utilisateurs Alloués': org.utilisateursAlloues,
        'Date Inscription': org.dateInscription,
        'Date Expiration': org.dateExpiration,
        'Dirigeant': org.directeurNom,
        'Email Contact': org.contactEmail,
        'Téléphone': org.contactTel,
        'Wilaya': org.wilayaSiege,
        'NIF': org.nif,
        'RC': org.rc,
        'Module VEFA': org.modulePromotionActif ? 'OUI' : 'NON',
        'Stockage Go': org.stockageUtiliseGo,
      }));

      // 2. Feuille Forfaits & Tarifs
      const plansData = plansList.map((plan) => ({
        'Formule': plan.name,
        'Catégorie / Badge': plan.badge,
        'Prix Mensuel DZD': plan.priceDZD,
        'Chantiers Inclus': plan.maxChantiers,
        'Utilisateurs Inclus': plan.maxUsers,
        'Recommandé': plan.popular ? 'OUI' : 'NON',
        'Fonctionnalités': plan.features.join(' | '),
      }));

      // 3. Feuille Factures & Règlements
      const invoicesData = invoices.map((inv) => ({
        'N° Facture': inv.numero,
        'Date Émission': inv.dateEmission,
        'Entreprise': inv.organisationNom,
        'Période': inv.periode,
        'Montant HT DZD': inv.montantHT,
        'TVA 19% DZD': inv.montantTTC - inv.montantHT,
        'Montant TTC DZD': inv.montantTTC,
        'Mode de Règlement': inv.modeReglement.replace(/_/g, ' '),
        'Statut Paiement': inv.statut,
      }));

      const wb = XLSX.utils.book_new();
      const wsOrgs = XLSX.utils.json_to_sheet(orgsData);
      const wsPlans = XLSX.utils.json_to_sheet(plansData);
      const wsInvoices = XLSX.utils.json_to_sheet(invoicesData);

      XLSX.utils.book_append_sheet(wb, wsOrgs, 'Entreprises & Abonnés');
      XLSX.utils.book_append_sheet(wb, wsPlans, 'Packs & Tarifs BTP');
      XLSX.utils.book_append_sheet(wb, wsInvoices, 'Factures & Règlements');

      const dateStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `observa_abonnements_factures_${dateStr}.xlsx`);
      showToast('✓ Fichier Excel des abonnements téléchargé avec succès !');
    } catch (err) {
      console.error(err);
      showToast('Erreur lors de la génération du fichier Excel');
    }
  };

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

  // Validation directe d'une entreprise (depuis En Essai ou En attente vers Actif)
  const handleValidateOrg = (orgId: string) => {
    setOrganizations((prev) =>
      prev.map((org) => {
        if (org.id === orgId) {
          showToast(`✓ Organisation ${org.nom} validée et activée avec succès !`);
          return {
            ...org,
            statut: 'ACTIF' as const,
            dateExpiration: '2027-12-31',
          };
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
    setOrgFormStatut(org.statut);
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
              statut: orgFormStatut,
              chantiersAlloues: orgFormChantiers,
              utilisateursAlloues: orgFormUsers,
              modulePromotionActif: orgFormModulePromo,
            };
          }
          return org;
        })
      );
      showToast('Entreprise mise à jour avec succès');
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
        statut: orgFormStatut,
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

  // Relancer facture par Email
  const handleSendPaymentReminder = (inv: PlatformInvoiceItem) => {
    showToast(`📧 Email de relance et RIB bancaire (BEA) transmis à ${inv.organisationNom} pour ${inv.numero}`);
  };

  // Sauvegarder Lot Technique
  const handleSaveLot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotFormCode.trim() || !lotFormNom.trim()) return;

    let updated: LotTechniqueReferentiel[];
    if (editingLotCode) {
      updated = lotsList.map((lot) =>
        lot.code === editingLotCode
          ? { ...lot, code: lotFormCode.trim(), nom: lotFormNom.trim(), norme: lotFormNorme.trim() }
          : lot
      );
      showToast('Lot technique modifié avec succès');
    } else {
      updated = [
        ...lotsList,
        {
          code: lotFormCode.trim(),
          nom: lotFormNom.trim(),
          norme: lotFormNorme.trim() || 'Conforme DTR / CTC Algérie',
        },
      ];
      showToast('Nouveau lot technique ajouté au référentiel');
    }

    setLotsList(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('observa_lots_techniques', JSON.stringify(updated));
    }

    setShowLotModal(false);
    setEditingLotCode(null);
    setLotFormCode('');
    setLotFormNom('');
    setLotFormNorme('');
  };

  const handleDeleteLot = (code: string) => {
    if (confirm(`Voulez-vous supprimer le lot ${code} du référentiel ?`)) {
      const updated = lotsList.filter((l) => l.code !== code);
      setLotsList(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('observa_lots_techniques', JSON.stringify(updated));
      }
      showToast('Lot technique supprimé');
    }
  };

  // Sauvegarder Plan / Forfait d'abonnement
  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planFormName.trim()) return;

    const feats = planFormFeaturesText
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    let updated: SubscriptionPlanConfig[];
    if (editingPlanId) {
      updated = plansList.map((p) =>
        p.id === editingPlanId
          ? {
              ...p,
              name: planFormName.trim(),
              badge: planFormBadge.trim() || 'Sur mesure',
              priceDZD: planFormPrice,
              maxChantiers: planFormChantiers,
              maxUsers: planFormUsers,
              popular: planFormPopular,
              features: feats.length > 0 ? feats : p.features,
            }
          : p
      );
      showToast('Formule d’abonnement mise à jour');
    } else {
      const newPlan: SubscriptionPlanConfig = {
        id: `plan-${Date.now()}`,
        tier: 'PRO_ENTREPRISE',
        name: planFormName.trim(),
        badge: planFormBadge.trim() || 'Nouveau',
        priceDZD: planFormPrice,
        period: '/ mois',
        maxChantiers: planFormChantiers,
        maxUsers: planFormUsers,
        popular: planFormPopular,
        features: feats.length > 0 ? feats : ['Chantiers inclus', 'Accès mobile hors-ligne'],
      };
      updated = [...plansList, newPlan];
      showToast('Nouvelle formule d’abonnement ajoutée');
    }

    setPlansList(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('observa_subscription_plans', JSON.stringify(updated));
    }

    setShowPlanModal(false);
    setEditingPlanId(null);
  };

  const handleDeletePlan = (id: string) => {
    if (confirm('Voulez-vous supprimer cette formule d’abonnement ?')) {
      const updated = plansList.filter((p) => p.id !== id);
      setPlansList(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('observa_subscription_plans', JSON.stringify(updated));
      }
      showToast('Formule supprimée');
    }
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
                setOrgFormStatut('ACTIF');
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
            {usersList.length}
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
          <span>Lots ({lotsList.length})</span>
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

      {/* ONGLET 1 : VUE D'ENSEMBLE */}
      {activeTab === 'VUE_ENSEMBLE' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : GESTION DES ORGANISATIONS (ADAPTÉE SMARTPHONE & DESKTOP) */}
      {activeTab === 'ORGANISATIONS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white">
                Annuaire des Entreprises & Comptes Multi-Tenants
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gérez les abonnements, validation des comptes, quotas de chantiers autorisés et modules VEFA
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportSubscriptionsExcel}
                className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                title="Exporter toutes les entreprises et leurs abonnements au format Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span className="hidden sm:inline">Export Excel</span>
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
                  setOrgFormStatut('ACTIF');
                  setShowOrgModal(true);
                }}
                className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter Entreprise</span>
              </button>
            </div>
          </div>

          {/* Filtres par Statut d'Abonnement (Adapté Mobile sans défilement horizontal) */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setFilterBillingStatus('TOUS')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                filterBillingStatus === 'TOUS'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750'
              }`}
            >
              <span>Toutes</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20 text-[10px]">
                {billingCounts.tous}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterBillingStatus('PAYANT_ACTIF')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                filterBillingStatus === 'PAYANT_ACTIF'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
              }`}
            >
              <span>💎 Payantes Actives</span>
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-700/20 text-[10px]">
                {billingCounts.payantActif}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterBillingStatus('GRATUIT_ESSAI')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                filterBillingStatus === 'GRATUIT_ESSAI'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50'
              }`}
            >
              <span>🎁 Gratuites / Essai</span>
              <span className="px-1.5 py-0.2 rounded-full bg-amber-700/20 text-[10px]">
                {billingCounts.gratuitEssai}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterBillingStatus('EN_ATTENTE')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                filterBillingStatus === 'EN_ATTENTE'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50'
              }`}
            >
              <span>⏳ En Attente Validation</span>
              <span className="px-1.5 py-0.2 rounded-full bg-blue-700/20 text-[10px]">
                {billingCounts.enAttente}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterBillingStatus('SUSPENDU')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                filterBillingStatus === 'SUSPENDU'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50'
              }`}
            >
              <span>⛔ Suspendues</span>
              <span className="px-1.5 py-0.2 rounded-full bg-red-700/20 text-[10px]">
                {billingCounts.suspendu}
              </span>
            </button>
          </div>

          {/* Barre de Recherche et Filtres */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchOrg}
                onChange={(e) => setSearchOrg(e.target.value)}
                placeholder="Rechercher entreprise, directeur, email, Wilaya..."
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

          {/* VUE MOBILE SPÉCIALE (CARTES LISIBLES SANS DÉFILEMENT COMPLIQUÉ) */}
          <div className="block md:hidden space-y-3.5">
            {filteredOrgs.map((org) => (
              <div
                key={org.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                      {org.nom}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-[10px]">
                        {org.type.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        • {org.wilayaSiege}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shrink-0 ${
                      org.statut === 'ACTIF'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : org.statut === 'EN_ESSAI'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                    }`}
                  >
                    {org.statut.replace('_', ' ')}
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-750">
                  <div className="flex justify-between items-center pb-1.5 border-b border-slate-100 dark:border-slate-700">
                    <span className="text-slate-400 font-bold">Abonnement BTP :</span>
                    <span className="font-black text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/80 px-2 py-0.5 rounded-md text-[11px] border border-purple-200/50 dark:border-purple-800/40">
                      {org.planAbonnement === 'CHANTIER_STARTER' && 'Pack Starter Chantier'}
                      {org.planAbonnement === 'PRO_ENTREPRISE' && 'Pack Pro Entreprise TCE'}
                      {org.planAbonnement === 'CORPORATE_NATIONAL' && 'Corporate National Illimité'}
                      {!['CHANTIER_STARTER', 'PRO_ENTREPRISE', 'CORPORATE_NATIONAL'].includes(org.planAbonnement) &&
                        org.planAbonnement.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Dirigeant :</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">{org.directeurNom}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Chantiers :</span>
                    <span className="font-black text-slate-900 dark:text-white">
                      {org.chantiersUtilises} / {org.chantiersAlloues} chantiers
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Utilisateurs :</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {org.utilisateursActifs} / {org.utilisateursAlloues}
                    </span>
                  </div>
                  <div className="flex justify-between font-mono text-[11px] pt-1 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-slate-400">NIF: {org.nif}</span>
                    <span className="text-slate-400">RC: {org.rc}</span>
                  </div>
                </div>

                {/* Actions Mobiles */}
                <div className="flex items-center gap-2 pt-1">
                  {org.statut !== 'ACTIF' && (
                    <button
                      type="button"
                      onClick={() => handleValidateOrg(org.id)}
                      className="flex-1 h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Valider & Activer</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenEditOrg(org)}
                    className="flex-1 h-9 px-3 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleOrgStatut(org.id)}
                    className={`h-9 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1 ${
                      org.statut === 'ACTIF'
                        ? 'bg-red-50 text-red-700 dark:bg-red-950/60'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60'
                    }`}
                    title={org.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'}
                  >
                    {org.statut === 'ACTIF' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* VUE TABLE DESKTOP (POUR ÉCRANS LARGES) */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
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
                    </td>

                    <td className="p-3.5">
                      <span className="font-black text-xs text-purple-700 dark:text-purple-300">
                        {org.planAbonnement.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          org.statut === 'ACTIF'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {org.statut}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {org.statut !== 'ACTIF' && (
                          <button
                            type="button"
                            onClick={() => handleValidateOrg(org.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
                            title="Valider et activer l'entreprise"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Valider</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenEditOrg(org)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"
                          title="Modifier les informations et quotas"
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
                          title={org.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'}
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

      {/* ONGLET 3 : UTILISATEURS & VISION GLOBALE */}
      {activeTab === 'UTILISATEURS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" />
                <span>Vision Globale des Utilisateurs & Accès Système</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vue panoramique de l'ensemble des acteurs BTP inscrits sur la plateforme avec filtres instantanés
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPermissionsMatrix(!showPermissionsMatrix)}
                className={`h-10 px-3.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 border transition-all ${
                  showPermissionsMatrix
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                <span>{showPermissionsMatrix ? 'Masquer Permissions' : 'Rôles & Permissions'}</span>
              </button>

              <button
                onClick={() => {
                  setUserFormRole('CHEF_CHANTIER');
                  setUserFormPermissions(DEFAULT_ROLE_PERMISSIONS['CHEF_CHANTIER']);
                  setShowUserModal(true);
                }}
                className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Créer Utilisateur</span>
              </button>
            </div>
          </div>

          {/* MATRICE DÉTAILLÉE DES PERMISSIONS PAR RÔLE (SUPER ADMIN CONSOLE) */}
          {showPermissionsMatrix && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-purple-200 dark:border-purple-800 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-500" />
                  <h3 className="font-display font-black text-sm text-slate-900 dark:text-white">
                    Matrice Officielle des Rôles & Droits d'Accès BTP Algérie
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2.5 py-0.5 rounded-full">
                  6 Rôles Métier Configurés
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black text-[10px] uppercase">
                    <tr>
                      <th className="p-3">Permission Système</th>
                      <th className="p-3 text-center text-purple-700 dark:text-purple-300">👑 Super Admin</th>
                      <th className="p-3 text-center">Direction Admin</th>
                      <th className="p-3 text-center">Chef Chantier</th>
                      <th className="p-3 text-center">Architecte MOE</th>
                      <th className="p-3 text-center">Contrôleur CTC</th>
                      <th className="p-3 text-center">Sous-traitant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {SYSTEM_PERMISSIONS.map((perm) => (
                      <tr key={perm.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="p-3">
                          <div className="font-extrabold text-slate-900 dark:text-white">{perm.label}</div>
                          <div className="text-[10px] text-slate-400">{perm.description}</div>
                        </td>
                        <td className="p-3 text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-black">
                            ✓
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.ADMIN.includes(perm.id) ? (
                            <span className="text-emerald-600 font-black">✓</span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700 font-bold">—</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.CHEF_CHANTIER.includes(perm.id) ? (
                            <span className="text-emerald-600 font-black">✓</span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700 font-bold">—</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.MOE.includes(perm.id) ? (
                            <span className="text-purple-600 font-black">✓</span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700 font-bold">—</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.CTC_BET.includes(perm.id) ? (
                            <span className="text-emerald-600 font-black">✓</span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700 font-bold">—</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {DEFAULT_ROLE_PERMISSIONS.SOUS_TRAITANT.includes(perm.id) ? (
                            <span className="text-blue-600 font-black">✓</span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700 font-bold">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PILULES DE DÉCOMPTE PAR RÔLE (VISION GLOBALE) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFilterUserRole('TOUS')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'TOUS'
                  ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-slate-400">Tous Acteurs</div>
              <div className="text-base font-display font-black text-slate-900 dark:text-white">
                {usersList.length}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFilterUserRole('SUPER_ADMIN')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'SUPER_ADMIN'
                  ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-purple-600">Super Admin</div>
              <div className="text-base font-display font-black text-purple-700 dark:text-purple-300">
                {userCountsByRole.SUPER_ADMIN || 1}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFilterUserRole('CHEF_CHANTIER')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'CHEF_CHANTIER'
                  ? 'border-primary bg-orange-50/70 dark:bg-orange-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-primary">Chefs Chantier</div>
              <div className="text-base font-display font-black text-primary">
                {userCountsByRole.CHEF_CHANTIER || 1}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFilterUserRole('MOE')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'MOE'
                  ? 'border-purple-600 bg-purple-50/70 dark:bg-purple-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-purple-500">Architectes / BET</div>
              <div className="text-base font-display font-black text-purple-700 dark:text-purple-300">
                {userCountsByRole.MOE || 1}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFilterUserRole('CTC_BET')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'CTC_BET'
                  ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-emerald-600">Contrôle CTC</div>
              <div className="text-base font-display font-black text-emerald-700 dark:text-emerald-300">
                {userCountsByRole.CTC_BET || 1}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFilterUserRole('SOUS_TRAITANT')}
              className={`p-3 rounded-xl border text-left transition-all ${
                filterUserRole === 'SOUS_TRAITANT'
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850'
              }`}
            >
              <div className="text-[10px] uppercase font-bold text-blue-500">Sous-traitants</div>
              <div className="text-base font-display font-black text-blue-700 dark:text-blue-300">
                {userCountsByRole.SOUS_TRAITANT || 1}
              </div>
            </button>
          </div>

          {/* Recherche & Filtre rôle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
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

          {/* Liste des utilisateurs sous forme de cartes responsives */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => {
              const isCurrent = currentUser.id === user.id;
              const isSuper = user.role === 'SUPER_ADMIN';

              return (
                <div
                  key={user.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-sm'
                      : isSuper
                      ? 'border-purple-300 dark:border-purple-800 bg-purple-50/20'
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
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                        <span>{user.name}</span>
                        {isSuper && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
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

      {/* ONGLET 4 : FACTURATION & GESTION DES ABONNEMENTS */}
      {activeTab === 'FACTURATION' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-500" />
                <span>Facturation Algérie & Formules d'Abonnement BTP</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gestion des packs tarifaires, relances de paiement et conformité fiscale (TVA 19%, NIF, NIS, RC)
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleExportSubscriptionsExcel}
                className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                title="Exporter toutes les formules, abonnés et factures au format Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>📥 Télécharger Excel Abonnements</span>
              </button>

              <button
                onClick={() => {
                  setEditingPlanId(null);
                  setPlanFormName('');
                  setPlanFormBadge('Nouveau Pack');
                  setPlanFormPrice(60000);
                  setPlanFormChantiers(3);
                  setPlanFormUsers(15);
                  setPlanFormFeaturesText('Jusqu’à 3 Chantiers\n15 Utilisateurs\nMode hors-ligne');
                  setPlanFormPopular(false);
                  setShowPlanModal(true);
                }}
                className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>+ Créer un Forfait</span>
              </button>
            </div>
          </div>

          {/* Grille des Formules d'Abonnement (Modifiables & Créables) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plansList.map((plan) => (
              <div
                key={plan.id}
                className={`p-5 rounded-2xl border space-y-3 relative flex flex-col justify-between ${
                  plan.popular
                    ? 'border-2 border-primary bg-orange-50/40 dark:bg-orange-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-black uppercase">
                      {plan.badge}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlanId(plan.id);
                          setPlanFormName(plan.name);
                          setPlanFormBadge(plan.badge);
                          setPlanFormPrice(plan.priceDZD);
                          setPlanFormChantiers(plan.maxChantiers);
                          setPlanFormUsers(plan.maxUsers);
                          setPlanFormFeaturesText(plan.features.join('\n'));
                          setPlanFormPopular(!!plan.popular);
                          setShowPlanModal(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white"
                        title="Modifier ce forfait"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {plansList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-red-600"
                          title="Supprimer ce forfait"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {plan.name}
                  </h3>

                  <div className="text-xl font-display font-black text-slate-900 dark:text-white my-1">
                    {plan.priceDZD.toLocaleString('fr-FR')}{' '}
                    <span className="text-xs font-bold text-slate-500">DZD {plan.period}</span>
                  </div>

                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-2">
                    Max: {plan.maxChantiers} chantiers • {plan.maxUsers} utilisateurs
                  </div>

                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* VUE FACTURES MOBILE (CARTES LISIBLES) */}
          <div className="block md:hidden space-y-3.5 pt-2">
            <h3 className="font-black text-xs text-slate-400 uppercase tracking-wider">
              Factures Émises & En Attente
            </h3>

            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {inv.numero}
                    </span>
                    <div className="text-[11px] text-slate-400">{inv.dateEmission}</div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      inv.statut === 'PAYEE'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {inv.statut}
                  </span>
                </div>

                <div className="text-xs">
                  <div className="font-extrabold text-slate-800 dark:text-slate-200">{inv.organisationNom}</div>
                  <div className="text-[11px] text-slate-500">{inv.periode}</div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                  <div>
                    <div className="text-[10px] text-slate-400">Total TTC (TVA 19%)</div>
                    <div className="font-mono font-black text-sm text-slate-900 dark:text-white">
                      {inv.montantTTC.toLocaleString('fr-FR')} DZD
                    </div>
                  </div>

                  <div className="text-[10px] font-bold text-slate-500">
                    Mode : {inv.modeReglement.replace('_', ' ')}
                  </div>
                </div>

                {/* Actions Mobiles : Valider ou Relancer */}
                <div className="pt-1 flex items-center gap-2">
                  {inv.statut !== 'PAYEE' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleMarkInvoicePaid(inv.id)}
                        className="flex-1 h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Valider Paiement</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendPaymentReminder(inv)}
                        className="h-9 px-3 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-extrabold text-xs flex items-center gap-1"
                        title="Envoyer un email de relance de paiement avec RIB"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Relancer</span>
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center py-1 text-xs font-bold text-emerald-600 flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Facture Réglée</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* VUE FACTURES DESKTOP (TABLEAU) */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Numéro Facture</th>
                  <th className="p-3.5">Client & Raison Sociale</th>
                  <th className="p-3.5">Période & Prestation</th>
                  <th className="p-3.5">Total TTC</th>
                  <th className="p-3.5">Mode Règlement</th>
                  <th className="p-3.5">Statut</th>
                  <th className="p-3.5 text-right">Actions</th>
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
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMarkInvoicePaid(inv.id)}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] flex items-center gap-1 shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Valider</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendPaymentReminder(inv)}
                            className="h-8 px-2.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-bold text-[11px] flex items-center gap-1"
                            title="Envoyer une relance par email avec RIB"
                          >
                            <Send className="w-3 h-3" />
                            <span>Relancer</span>
                          </button>
                        </div>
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

      {/* ONGLET 5 : RÉFÉRENTIELS BTP & AJOUT DE LOTS TECHNIQUES */}
      {activeTab === 'REFERENTIELS' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-500" />
                <span>Référentiel des Lots Techniques & Normes CTC Algérie</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nomenclature officielle des corps d'état du bâtiment. Vous pouvez ajouter, modifier ou adapter vos propres lots.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingLotCode(null);
                setLotFormCode(`${lotsList.length + 1 < 10 ? '0' : ''}${lotsList.length + 1}`);
                setLotFormNom('');
                setLotFormNorme('');
                setShowLotModal(true);
              }}
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>+ Ajouter un Lot Technique</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {lotsList.map((lot) => (
              <div
                key={lot.code}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-750 flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-display font-black text-xs flex items-center justify-center shrink-0">
                    {lot.code}
                  </span>
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                      {lot.nom}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      Réf : {lot.norme}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLotCode(lot.code);
                      setLotFormCode(lot.code);
                      setLotFormNom(lot.nom);
                      setLotFormNorme(lot.norme);
                      setShowLotModal(true);
                    }}
                    className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                    title="Modifier ce lot"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteLot(lot.code)}
                    className="p-1.5 rounded-lg hover:bg-red-100 hover:text-red-600 text-slate-400"
                    title="Supprimer ce lot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 6 : AUDIT & SÉCURITÉ */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-purple-500" />
                <span>Journal d'Audit Système & Sécurité Cloud</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chaque action sensible (suppression de réserve, création de compte, validation PV) est horodatée
              </p>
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
                  <th className="p-3.5">Détails</th>
                  <th className="p-3.5">Origine IP</th>
                  <th className="p-3.5">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">{log.date}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white">{log.auteurNom}</td>
                    <td className="p-3.5">{log.categorie}</td>
                    <td className="p-3.5 font-bold text-slate-800 dark:text-slate-200">{log.action}</td>
                    <td className="p-3.5 text-slate-600 dark:text-slate-300 max-w-sm">{log.details}</td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-500">{log.ipAddress}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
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

      {/* MODALE CRÉATION / MODIFICATION D'UNE ENTREPRISE */}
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
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-white"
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
                    Statut du Compte *
                  </label>
                  <select
                    value={orgFormStatut}
                    onChange={(e) => setOrgFormStatut(e.target.value as any)}
                    className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="ACTIF">Actif (Validé)</option>
                    <option value="EN_ESSAI">En Essai</option>
                    <option value="SUSPENDU">Suspendu</option>
                    <option value="EN_ATTENTE_PAIEMENT">En Attente de Paiement</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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

              <div className="grid grid-cols-2 gap-3">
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
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Rôle Métier *
                  </label>
                  <select
                    value={userFormRole}
                    onChange={(e) => handleRoleChange(e.target.value as any)}
                    className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-white"
                  >
                    <option value="CHEF_CHANTIER">Chef de Chantier</option>
                    <option value="MOE">Maître d’Œuvre (Architecte / BET)</option>
                    <option value="CTC_BET">Contrôleur CTC / HSE</option>
                    <option value="SOUS_TRAITANT">Sous-traitant de lot</option>
                    <option value="ADMIN">Direction de projet / Entreprise</option>
                    <option value="SUPER_ADMIN">👑 Super Administrateur (Root)</option>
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

              {/* Encadré d'information privilèges Super Admin */}
              {userFormRole === 'SUPER_ADMIN' && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 via-purple-100/50 to-amber-50 dark:from-purple-950/50 dark:to-amber-950/30 border border-purple-200 dark:border-purple-800 space-y-1.5 shadow-xs">
                  <div className="flex items-center gap-2 font-black text-xs text-purple-900 dark:text-purple-200">
                    <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>👑 Privilèges Super Administrateur (Root Plateforme)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Cet utilisateur aura un contrôle complet sur les Wilayas, entreprises clientes, forfaits d'abonnement, validation des règlements, mise à jour des référentiels CTC et pourra s'incarner dans n'importe quel compte sans mot de passe.
                  </p>
                </div>
              )}

              {/* Section Permissions & Droits Système */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="font-black text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <span>Permissions Accordées ({userFormPermissions.length}/{SYSTEM_PERMISSIONS.length})</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (userFormPermissions.length === SYSTEM_PERMISSIONS.length) {
                        setUserFormPermissions(DEFAULT_ROLE_PERMISSIONS[userFormRole] || []);
                      } else {
                        setUserFormPermissions(SYSTEM_PERMISSIONS.map((p) => p.id));
                      }
                    }}
                    className="text-[10px] font-bold text-purple-600 hover:text-purple-700 dark:text-purple-400"
                  >
                    {userFormPermissions.length === SYSTEM_PERMISSIONS.length ? 'Rétablir défaut' : 'Tout cocher'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  {SYSTEM_PERMISSIONS.map((perm) => {
                    const isChecked = userFormPermissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`p-2 rounded-xl border text-left flex items-start gap-2 cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-slate-900 dark:text-white'
                            : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-750 text-slate-400 opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setUserFormPermissions((prev) => [...prev, perm.id]);
                            } else {
                              setUserFormPermissions((prev) => prev.filter((p) => p !== perm.id));
                            }
                          }}
                          className="mt-0.5 rounded text-purple-600 focus:ring-purple-500"
                        />
                        <div className="space-y-0.5">
                          <div className="font-bold text-[11px] leading-tight">{perm.label}</div>
                          <div className="text-[10px] text-slate-400 line-clamp-1">{perm.description}</div>
                        </div>
                      </label>
                    );
                  })}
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

      {/* MODALE AJOUT / MODIFICATION D'UN LOT TECHNIQUE */}
      {showLotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  <FileText className="w-5 h-5" />
                </span>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                  {editingLotCode ? 'Modifier le Lot Technique' : 'Ajouter un Nouveau Lot'}
                </h3>
              </div>
              <button onClick={() => setShowLotModal(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLot} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Code / Numéro du Lot *
                </label>
                <input
                  type="text"
                  required
                  value={lotFormCode}
                  onChange={(e) => setLotFormCode(e.target.value)}
                  placeholder="Ex: 16, 17, LOT-SOLAIRE..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom du Corps d'État / Lot *
                </label>
                <input
                  type="text"
                  required
                  value={lotFormNom}
                  onChange={(e) => setLotFormNom(e.target.value)}
                  placeholder="Ex: Énergie Solaire & Panneaux Photovoltaïques, Charpente Métallique..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Référence Normative / Document Technique Réglementaire (DTR)
                </label>
                <input
                  type="text"
                  value={lotFormNorme}
                  onChange={(e) => setLotFormNorme(e.target.value)}
                  placeholder="Ex: DTR C 2.44, Normes Sonelgaz & CTC Algérie..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowLotModal(false)}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer le Lot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE AJOUT / MODIFICATION D'UN FORFAIT ABONNEMENT */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  <CreditCard className="w-5 h-5" />
                </span>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                  {editingPlanId ? "Modifier la Formule d'Abonnement" : "Créer un Nouveau Forfait BTP"}
                </h3>
              </div>
              <button onClick={() => setShowPlanModal(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom du Forfait *
                </label>
                <input
                  type="text"
                  required
                  value={planFormName}
                  onChange={(e) => setPlanFormName(e.target.value)}
                  placeholder="Ex: Pack Promotion Immobilière VEFA, Pack Artisans..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Badge descriptif
                  </label>
                  <input
                    type="text"
                    value={planFormBadge}
                    onChange={(e) => setPlanFormBadge(e.target.value)}
                    placeholder="Ex: Promoteurs, Artisans..."
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Prix en Dinars (DZD) / mois *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1000}
                    value={planFormPrice}
                    onChange={(e) => setPlanFormPrice(parseInt(e.target.value) || 0)}
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-black font-mono text-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nombre Max de Chantiers
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={planFormChantiers}
                    onChange={(e) => setPlanFormChantiers(parseInt(e.target.value) || 1)}
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nombre Max d'Utilisateurs
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={planFormUsers}
                    onChange={(e) => setPlanFormUsers(parseInt(e.target.value) || 1)}
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Fonctionnalités incluses (une par ligne)
                </label>
                <textarea
                  rows={4}
                  value={planFormFeaturesText}
                  onChange={(e) => setPlanFormFeaturesText(e.target.value)}
                  placeholder="Jusqu’à X chantiers simultanés&#10;Mode hors-ligne local&#10;Exports réunions PDF"
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="checkbox-popular"
                  checked={planFormPopular}
                  onChange={(e) => setPlanFormPopular(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600"
                />
                <label htmlFor="checkbox-popular" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Mettre en avant comme "Plus Populaire"
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer Forfait</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
