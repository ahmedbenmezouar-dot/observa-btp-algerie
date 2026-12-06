'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { UserProfile, SubscriptionInfo, SubscriptionPlanTier } from '../../types';
import { setCurrentUser } from '../../lib/storage';
import {
  User,
  CreditCard,
  Building2,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Download,
  Sparkles,
  Zap,
  Building,
  Check,
  AlertCircle,
  FileText,
  Lock,
  ArrowRight,
  Bell,
  RefreshCw,
  Plus,
  X,
  Briefcase,
  Camera,
  Upload,
  Image as ImageIcon,
  Crown,
} from 'lucide-react';

export default function ProfilAbonnementPage() {
  const { currentUser, chantiers, refreshData, switchUser, allUsers, setIsRoleModalOpen } = useApp();

  const [activeTab, setActiveTab] = useState<'PROFIL' | 'ABONNEMENT' | 'FACTURES'>('PROFIL');

  // Profil Édition
  const [name, setName] = useState(currentUser.name);
  const [company, setCompany] = useState(currentUser.company);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [wilaya, setWilaya] = useState(currentUser.wilaya);
  const [address, setAddress] = useState('Zone Industrielle Oued Smar, Lot 44');
  const [nif, setNif] = useState('001916012345678');
  const [rc, setRc] = useState('16/00-0987654B19');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Synchronisation avec currentUser
  useEffect(() => {
    setName(currentUser.name);
    setCompany(currentUser.company);
    setEmail(currentUser.email);
    setPhone(currentUser.phone);
    setWilaya(currentUser.wilaya);
    setUserAvatar(currentUser.avatar);
  }, [currentUser]);

  // Bascule rapide vers le rôle Super Admin pour les tests
  const handleSwitchToSuperAdmin = () => {
    const superAdminUser = allUsers.find((u) => u.role === 'SUPER_ADMIN') || {
      id: 'user-superadmin-1',
      name: 'Yacine Amrani (Super Admin)',
      role: 'SUPER_ADMIN' as const,
      roleLabel: 'Super Administrateur Plateforme',
      company: 'OBSERVA BTP Algérie HQ',
      phone: '+213 560 00 00 01',
      email: 'admin@observa-btp.dz',
      wilaya: 'Alger (16)',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
    };
    switchUser(superAdminUser.id);
    setCurrentUser(superAdminUser);
    refreshData();
  };

  // Photo de profil
  const [userAvatar, setUserAvatar] = useState(currentUser.avatar);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarSuccess, setAvatarSuccess] = useState(false);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newAvatarUrl = reader.result as string;
      setUserAvatar(newAvatarUrl);
      setCurrentUser({ ...currentUser, avatar: newAvatarUrl });
      refreshData();
      setAvatarSuccess(true);
      setTimeout(() => {
        setAvatarSuccess(false);
        setShowAvatarModal(false);
      }, 1200);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPresetAvatar = (url: string) => {
    setUserAvatar(url);
    setCurrentUser({ ...currentUser, avatar: url });
    refreshData();
    setAvatarSuccess(true);
    setTimeout(() => {
      setAvatarSuccess(false);
      setShowAvatarModal(false);
    }, 1200);
  };

  // Création & Gestion d'Entreprise BTP
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyForme, setNewCompanyForme] = useState('SARL');
  const [newCompanyActivity, setNewCompanyActivity] = useState('Entreprise Générale BTP & Travaux Publics');
  const [newCompanyWilaya, setNewCompanyWilaya] = useState('Alger (16)');
  const [newCompanyAddress, setNewCompanyAddress] = useState('');
  const [newCompanyRC, setNewCompanyRC] = useState('');
  const [newCompanyNIF, setNewCompanyNIF] = useState('');
  const [newCompanyPhone, setNewCompanyPhone] = useState('+213 ');
  const [newCompanyEmail, setNewCompanyEmail] = useState('');
  const [newCompanyManager, setNewCompanyManager] = useState(currentUser.name);
  const [newCompanyLogo, setNewCompanyLogo] = useState('');
  const [createCompanySuccess, setCreateCompanySuccess] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewCompanyLogo(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;

    const fullCompanyName = `${newCompanyForme} ${newCompanyName.trim()}`;
    setCompany(fullCompanyName);
    if (newCompanyRC) setRc(newCompanyRC);
    if (newCompanyNIF) setNif(newCompanyNIF);
    if (newCompanyAddress) setAddress(newCompanyAddress);
    if (newCompanyWilaya) setWilaya(newCompanyWilaya);

    // Sauvegarde locale
    try {
      const saved = localStorage.getItem('observa_created_companies');
      const list = saved ? JSON.parse(saved) : [];
      list.push({
        name: fullCompanyName,
        forme: newCompanyForme,
        activity: newCompanyActivity,
        wilaya: newCompanyWilaya,
        address: newCompanyAddress,
        rc: newCompanyRC,
        nif: newCompanyNIF,
        phone: newCompanyPhone,
        email: newCompanyEmail,
        manager: newCompanyManager,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('observa_created_companies', JSON.stringify(list));
    } catch (err) {
      console.error(err);
    }

    setCreateCompanySuccess(true);
    setTimeout(() => {
      setCreateCompanySuccess(false);
      setShowCreateCompanyModal(false);
      setNewCompanyName('');
      setNewCompanyRC('');
      setNewCompanyNIF('');
    }, 1500);
  };

  // Abonnement État
  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    tier: 'PRO_ENTREPRISE',
    planName: 'Forfait Pro Entreprise BTP Algérie',
    priceDZD: 28000,
    billingCycle: 'MENSUEL',
    status: 'ACTIF',
    startDate: '2026-01-01',
    renewalDate: '2026-12-31',
    maxChantiers: 10,
    currentChantiersCount: chantiers.length,
    maxUsers: 50,
    currentUsersCount: 18,
    features: [
      'Jusqu’à 10 chantiers actifs simultanés en Algérie',
      'Accès illimité pour tous les sous-traitants & chefs de lot',
      'Mode hors-ligne avec synchronisation Mobilis/Djezzy 4G',
      'Registre CTC & Procès-verbaux de levée conformes',
      'Annotation photo en direct (cercles, flèches, alertes)',
      'Export PDF des réunions de chantier avec signatures',
      'Support technique prioritaire 7j/7',
    ],
    invoices: [
      {
        id: 'inv-2026-003',
        invoiceNumber: 'FAC-DZ-2026-034',
        date: '2026-11-01',
        amountDZD: 28000,
        paymentMethod: 'CIB_EDAHABIA',
        status: 'PAYEE',
      },
      {
        id: 'inv-2026-002',
        invoiceNumber: 'FAC-DZ-2026-021',
        date: '2026-10-01',
        amountDZD: 28000,
        paymentMethod: 'VIREMENT_BANCAIRE',
        status: 'PAYEE',
      },
      {
        id: 'inv-2026-001',
        invoiceNumber: 'FAC-DZ-2026-008',
        date: '2026-09-01',
        amountDZD: 28000,
        paymentMethod: 'CIB_EDAHABIA',
        status: 'PAYEE',
      },
    ],
  });

  const [selectedPlanTier, setSelectedPlanTier] = useState<SubscriptionPlanTier>('PRO_ENTREPRISE');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [paymentMethodChoice, setPaymentMethodChoice] = useState<'CIB_EDAHABIA' | 'VIREMENT_BANCAIRE'>('CIB_EDAHABIA');

  const plansList = [
    {
      tier: 'CHANTIER_STARTER' as SubscriptionPlanTier,
      name: 'Formule Chantier Starter',
      badge: 'Artisans & PME',
      priceDZD: 12000,
      period: '/mois',
      maxChantiers: 2,
      maxUsers: 10,
      features: [
        '2 Chantiers actifs simultanés',
        'Jusqu’à 10 intervenants et sous-traitants',
        'Prise de photos & dictée vocale',
        'Exports réunions PDF & CSV',
        'Mode hors-ligne local',
      ],
      color: 'border-slate-300 dark:border-slate-700',
    },
    {
      tier: 'PRO_ENTREPRISE' as SubscriptionPlanTier,
      name: 'Pro Entreprise BTP (Recommandé)',
      badge: 'Le + Choisi en Algérie',
      priceDZD: 28000,
      period: '/mois',
      maxChantiers: 10,
      maxUsers: 50,
      popular: true,
      features: [
        'Jusqu’à 10 chantiers actifs dans toutes les Wilayas',
        '50 utilisateurs (CTC, BET, MOE, Conducteurs)',
        'Annotation photo avancée (cercles, flèches, alertes)',
        'Attachement de plans d’architecte PDF',
        'Diffusion automatique des invitations par Email & SMS',
        'PV officiels certifiés pour réunions de chantier',
        'Assistance téléphonique prioritaire',
      ],
      color: 'border-primary shadow-lg ring-2 ring-primary/40',
    },
    {
      tier: 'CORPORATE_NATIONAL' as SubscriptionPlanTier,
      name: 'Grands Comptes & Promoteurs',
      badge: 'National / Illimité',
      priceDZD: 65000,
      period: '/mois',
      maxChantiers: 999,
      maxUsers: 999,
      features: [
        'Nombre illimité de chantiers (AADL, LPP, Grands projets)',
        'Utilisateurs illimités sur l’ensemble du territoire national',
        'Connexion API & intégration ERP BTP',
        'Sauvegarde Cloud dédiée en Algérie',
        'Tableaux de bord multi-chantiers pour Direction Générale',
        'Formation des équipes sur site & Responsable dédié',
      ],
      color: 'border-blue-600 dark:border-blue-500',
    },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2000);
  };

  const handleConfirmUpgrade = () => {
    const targetPlan = plansList.find((p) => p.tier === selectedPlanTier);
    if (!targetPlan) return;

    setUpgradeSuccess(true);
    setTimeout(() => {
      setSubscription((prev) => ({
        ...prev,
        tier: targetPlan.tier,
        planName: targetPlan.name,
        priceDZD: targetPlan.priceDZD,
        maxChantiers: targetPlan.maxChantiers,
        maxUsers: targetPlan.maxUsers,
        features: targetPlan.features,
      }));
      setUpgradeSuccess(false);
      setShowUpgradeModal(false);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-fadeIn">
      {/* 1. Header Profil & Abonnement */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div
              className="relative group cursor-pointer"
              onClick={() => setShowAvatarModal(true)}
              title="Cliquer pour modifier votre photo de profil"
            >
              <img
                src={userAvatar}
                alt={name}
                className="w-16 h-16 rounded-2xl object-cover ring-4 ring-primary/30 shadow-md group-hover:brightness-90 transition-all"
              />
              <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                <Camera className="w-5 h-5" />
              </div>
              <button
                type="button"
                className="absolute -bottom-1 -right-1 p-1 bg-primary hover:bg-primary-hover text-white rounded-lg shadow-sm"
                title="Modifier photo de profil"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                  {name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-black flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Compte Certifié</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                {currentUser.roleLabel} • {company} ({wilaya})
              </p>
              <button
                type="button"
                onClick={() => setShowAvatarModal(true)}
                className="text-[11px] font-bold text-primary hover:underline mt-1 flex items-center gap-1"
              >
                <Camera className="w-3 h-3" />
                <span>Modifier photo de profil</span>
              </button>
            </div>
          </div>

          {/* Badge Abonnement Actif */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="p-3 bg-orange-50/80 dark:bg-orange-950/40 border border-primary/40 rounded-xl text-left">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-wider">
                Abonnement Actuel
              </div>
              <div className="font-display font-extrabold text-sm text-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <span>{subscription.planName.split(' ')[0]} {subscription.planName.split(' ')[1]}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Onglets de Navigation : Simplifiés & Épurés */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('PROFIL')}
            className={`pb-2.5 px-3.5 text-xs font-bold transition-all relative flex items-center gap-2 shrink-0 ${
              activeTab === 'PROFIL'
                ? 'text-primary'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profil & Entreprise</span>
            {activeTab === 'PROFIL' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('ABONNEMENT')}
            className={`pb-2.5 px-3.5 text-xs font-bold transition-all relative flex items-center gap-2 shrink-0 ${
              activeTab === 'ABONNEMENT'
                ? 'text-primary'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Abonnement</span>
            <span className="px-1.5 py-0.2 rounded-full bg-orange-100 dark:bg-orange-950 text-primary text-[9px] font-black">
              Actif
            </span>
            {activeTab === 'ABONNEMENT' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('FACTURES')}
            className={`pb-2.5 px-3.5 text-xs font-bold transition-all relative flex items-center gap-2 shrink-0 ${
              activeTab === 'FACTURES'
                ? 'text-primary'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Factures ({subscription.invoices.length})</span>
            {activeTab === 'FACTURES' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>
      </div>

      {/* ================= ONGLET 1 : INFORMATIONS PROFIL & ENTREPRISE ================= */}
      {activeTab === 'PROFIL' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* BANDEAU DE TEST & BASCULE DIRECTE : RÔLE SUPER ADMIN */}
          <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 rounded-2xl p-5 border-2 border-purple-500/50 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
                <Crown className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-black text-sm text-white">
                    Mode Test : Rôle Super Administrateur Plateforme
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-300 text-[10px] font-black uppercase border border-purple-400/30">
                    Accès Racine Global
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Basculez instantanément sur le profil <strong>Super Admin</strong> pour tester la gestion multi-tenants, les quotas chantiers, la facturation en DZD et l'audit de sécurité.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {currentUser.role === 'SUPER_ADMIN' ? (
                <div className="flex items-center gap-2">
                  <span className="h-10 px-4 rounded-xl bg-purple-600 text-white font-black text-xs flex items-center gap-1.5 shadow-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Super Admin Actif ✓</span>
                  </span>
                  <Link
                    href="/admin"
                    className="h-10 px-4 rounded-xl bg-white hover:bg-slate-100 text-purple-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <span>Console Admin</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSwitchToSuperAdmin}
                  className="h-11 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-purple-600/40 transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>Activer Rôle Super Admin</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  <span>Coordonnées de l'Utilisateur & Entité BTP</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ces informations figureront sur les rapports PDF et fiches de réserves officielles
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(true)}
                  className="h-10 px-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                >
                  <Crown className="w-3.5 h-3.5 text-purple-500" />
                  <span>Changer de Rôle Démo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateCompanyModal(true)}
                  className="h-10 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Créer mon Entreprise</span>
                </button>
              </div>
            </div>

            {/* Sélecteur Rapide de Rôle pour Test & Démonstration */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-750 space-y-2">
              <label className="font-extrabold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Crown className="w-4 h-4 text-purple-600" />
                <span>Rôle Métier Actif (Sélecteur pour Tests & Évaluation)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={currentUser.id}
                  onChange={(e) => {
                    switchUser(e.target.value);
                    refreshData();
                  }}
                  className="sm:col-span-2 w-full max-w-full min-w-0 h-11 px-3 bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-800 rounded-xl text-slate-900 dark:text-white font-bold text-xs truncate"
                >
                  {allUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.role === 'SUPER_ADMIN' ? '👑 ' : ''}{u.name} • {u.roleLabel}
                    </option>
                  ))}
                </select>

                {currentUser.role === 'SUPER_ADMIN' ? (
                  <Link
                    href="/admin"
                    className="h-11 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Crown className="w-4 h-4 text-amber-300" />
                    <span>Accéder Console Admin</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleSwitchToSuperAdmin}
                    className="h-11 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Crown className="w-4 h-4 text-amber-300" />
                    <span>Devenir Super Admin</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom et Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Raison Sociale de l’Entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Professionnel (Connexion & Notifications) *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Numéro Mobile Algérie (+213...) *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold font-mono"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Wilaya de rattachement
                </label>
                <input
                  type="text"
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Adresse du Siège / Bureau de Chantier
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Informations Fiscales Algériennes pour Facturation */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
            <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <span>Identifiants Fiscaux Algériens (Pour Factures & Quittances)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Numéro d’Identification Fiscale (NIF)
                </label>
                <input
                  type="text"
                  value={nif}
                  onChange={(e) => setNif(e.target.value)}
                  placeholder="Ex: 001916012345678"
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Registre de Commerce (RC)
                </label>
                <input
                  type="text"
                  value={rc}
                  onChange={(e) => setRc(e.target.value)}
                  placeholder="Ex: 16/00-0987654B19"
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Bouton de sauvegarde */}
          <div className="flex items-center justify-between">
            {saveSuccess ? (
              <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-bold text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Modifications du profil enregistrées avec succès !</span>
              </div>
            ) : (
              <span className="text-xs text-slate-500">
                Ces informations figureront sur les rapports PDF et fiches de réserves officielles.
              </span>
            )}

            <button
              type="submit"
              className="h-12 px-6 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl shadow-md transition-all uppercase tracking-wide"
            >
              Enregistrer les Informations
            </button>
          </div>
        </form>
      )}

      {/* ================= ONGLET 2 : GESTION DE L'ABONNEMENT & TARIFS BTP ================= */}
      {activeTab === 'ABONNEMENT' && (
        <div className="space-y-6">
          {/* Carte État Actuel */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white shadow-xl space-y-4 border border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] text-orange-400 uppercase font-black tracking-widest block">
                  Abonnement BTP Entreprise en Cours
                </span>
                <h3 className="font-display font-extrabold text-xl text-white">
                  {subscription.planName}
                </h3>
              </div>

              <div className="text-right">
                <div className="font-display font-black text-2xl text-white">
                  {subscription.priceDZD.toLocaleString('fr-FR')} <span className="text-xs font-bold text-orange-400">DZD / mois</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  Renouvellement automatique le {subscription.renewalDate}
                </span>
              </div>
            </div>

            {/* Jauges d'utilisation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-bold">Chantiers Déployés :</span>
                  <span className="font-black text-orange-400">
                    {subscription.currentChantiersCount} / {subscription.maxChantiers} autorisés
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width: `${(subscription.currentChantiersCount / subscription.maxChantiers) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-bold">Intervenants & Sous-traitants :</span>
                  <span className="font-black text-emerald-400">
                    {subscription.currentUsersCount} / {subscription.maxUsers} comptes
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{
                      width: `${(subscription.currentUsersCount / subscription.maxUsers) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Grille des Formules BTP Algérie */}
          <div className="space-y-3">
            <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-white">
              Nos Formules Adaptées aux Chantiers en Algérie (PME, Promoteurs, Grands Comptes)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plansList.map((plan) => {
                const isCurrent = subscription.tier === plan.tier;
                return (
                  <div
                    key={plan.tier}
                    className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 flex flex-col justify-between transition-all relative ${
                      isCurrent
                        ? 'border-primary ring-2 ring-primary/30 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                        {plan.badge}
                      </span>
                    )}

                    <div className="space-y-3">
                      <div>
                        <h4 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                          {plan.name}
                        </h4>
                        <div className="font-display font-black text-2xl text-slate-900 dark:text-white mt-1">
                          {plan.priceDZD.toLocaleString('fr-FR')}{' '}
                          <span className="text-xs font-bold text-slate-500">DZD {plan.period}</span>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                        {plan.features.map((feat, i) => (
                          <div key={i} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                      {isCurrent ? (
                        <div className="w-full h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Formule Actuelle</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPlanTier(plan.tier);
                            setShowUpgradeModal(true);
                          }}
                          className="w-full h-11 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-primary active:scale-95 text-white font-extrabold text-xs transition-all uppercase tracking-wide"
                        >
                          Passer à cette offre
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= ONGLET 3 : FACTURES & PAIEMENTS DZD ================= */}
      {activeTab === 'FACTURES' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                Historique des Factures & Quittances en Dinar Algérien (DZD)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Factures acquittées avec TVA et conformes aux obligations comptables algériennes
              </p>
            </div>
            <button
              type="button"
              onClick={() => alert('Téléchargement du grand livre des factures en cours...')}
              className="h-10 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Tout Télécharger</span>
            </button>
          </div>

          <div className="space-y-2">
            {subscription.invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-black">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      Facture N° {inv.invoiceNumber}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Émise le {inv.date} • Règlement par {inv.paymentMethod === 'CIB_EDAHABIA' ? 'Carte CIB / Edahabia' : 'Virement Bancaire'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="text-right">
                    <div className="font-display font-extrabold text-slate-900 dark:text-white">
                      {inv.amountDZD.toLocaleString('fr-FR')} DZD TTC
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-black text-[10px]">
                      Acquittée ✓
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => alert(`Téléchargement de la facture ${inv.invoiceNumber} au format PDF...`)}
                    className="h-9 px-3 bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-lg border border-slate-300 dark:border-slate-600 flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALE DE CHANGEMENT D'OFFRE / PAIEMENT CIB / EDAHABIA */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
              Confirmation de Souscription & Règlement
            </h3>

            {upgradeSuccess ? (
              <div className="p-5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-center space-y-2 text-xs font-bold">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="text-sm">Votre nouvel abonnement BTP est actif !</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Votre quota de chantiers et comptes utilisateurs a été revalorisé immédiatement.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-orange-50 dark:bg-orange-950/40 rounded-xl border border-primary/30">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Nouvelle Formule :</span>
                  <div className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                    {plansList.find((p) => p.tier === selectedPlanTier)?.name}
                  </div>
                  <div className="font-bold text-primary text-sm mt-0.5">
                    {plansList.find((p) => p.tier === selectedPlanTier)?.priceDZD.toLocaleString('fr-FR')} DZD / mois
                  </div>
                </div>

                {/* Moyen de Paiement Algérien */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    Mode de Règlement Sécurisé en Algérie :
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethodChoice('CIB_EDAHABIA')}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        paymentMethodChoice === 'CIB_EDAHABIA'
                          ? 'border-primary bg-orange-50/60 dark:bg-orange-950/40 font-bold'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                        <CreditCard className="w-4 h-4 text-primary" />
                        <span>Carte CIB / Edahabia</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Satim / BaridiMob</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethodChoice('VIREMENT_BANCAIRE')}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        paymentMethodChoice === 'VIREMENT_BANCAIRE'
                          ? 'border-primary bg-orange-50/60 dark:bg-orange-950/40 font-bold'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                        <Building className="w-4 h-4 text-primary" />
                        <span>Virement BNA / CPA / BDL</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Sur facture proforma</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUpgradeModal(false)}
                    className="flex-1 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmUpgrade}
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs shadow-md"
                  >
                    Confirmer l'Abonnement
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Modal Créer Mon Entreprise */}
      {showCreateCompanyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 my-8 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950 text-primary flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                    Créer mon Entreprise BTP
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enregistrement d'une nouvelle entité BTP en Algérie
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateCompanyModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createCompanySuccess ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-center space-y-2 text-xs font-bold">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <div className="text-sm font-extrabold">Entreprise créée avec succès !</div>
                <div className="text-slate-600 dark:text-slate-300">
                  L'entreprise a été enregistrée et sélectionnée comme entité active sur votre compte.
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
                {/* 1. Logo de l'Entreprise */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                    {newCompanyLogo ? (
                      <img src={newCompanyLogo} alt="Logo" className="w-full h-full object-contain p-1" />
                    ) : (
                      <Building2 className="w-6 h-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Logo Officiel de l'Entreprise
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      Affiché sur les PV, fiches de réserves et rapports PDF
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <label className="h-7 px-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-[10px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors shadow-xs">
                        <Upload className="w-3 h-3" />
                        <span>{newCompanyLogo ? 'Changer logo' : 'Ajouter le logo'}</span>
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      </label>
                      {newCompanyLogo && (
                        <button
                          type="button"
                          onClick={() => setNewCompanyLogo('')}
                          className="h-7 px-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-bold"
                        >
                          Effacer
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Forme & Nom de l'entreprise */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Forme Juridique
                    </label>
                    <select
                      value={newCompanyForme}
                      onChange={(e) => setNewCompanyForme(e.target.value)}
                      className="w-full h-10 px-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                    >
                      <option value="SARL">SARL</option>
                      <option value="EURL">EURL</option>
                      <option value="SPA">SPA</option>
                      <option value="SNC">SNC</option>
                      <option value="ETS">ETS / Artisan</option>
                      <option value="BET">BET (Bureau)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nom de l'Entreprise *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: BTP El Moustakbal, Bat-Protect..."
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>

                {/* 3. Activité / Corps d'état */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Activité Principale / Corps d'État
                  </label>
                  <select
                    value={newCompanyActivity}
                    onChange={(e) => setNewCompanyActivity(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Maîtrise d'Œuvre (MOE / Architecte)">📐 Maîtrise d'Œuvre (MOE / Architecte & Suivi)</option>
                    <option value="Maîtrise d'Ouvrage (MOA / Promoteur)">🏛️ Maîtrise d'Ouvrage (MOA / Promoteur / Client)</option>
                    <option value="Entreprise Générale BTP & Travaux Publics">🏢 Entreprise Générale BTP & Travaux Publics</option>
                    <option value="Gros Œuvre, Fondations & Béton Armé">🧱 Gros Œuvre, Fondations & Béton Armé</option>
                    <option value="Voirie & Réseaux Divers (VRD)">🚜 Voirie & Réseaux Divers (VRD / Terrassement)</option>
                    <option value="Bureau d'Études Techniques (BET)">📐 Bureau d'Études Techniques (BET Structures & Fluides)</option>
                    <option value="Organisme de Contrôle Technique (CTC)">🔍 Organisme National de Contrôle Technique (CTC)</option>
                    <option value="Coordination Sécurité & Santé (HSE)">🛡️ Coordination Sécurité & Santé de Chantier (HSE)</option>
                    <option value="Électricité Industrielle & Bâtiment">⚡ Électricité Courants Forts / Faibles</option>
                    <option value="Plomberie Sanitaire & Climatisation CVC">💧 Plomberie Sanitaire, CVC & Gaz de Ville</option>
                    <option value="Étanchéité Terrasses & Isolations">🛡️ Étanchéité Terrasses & Isolations</option>
                    <option value="Second Œuvre & Finitions">🎨 Second Œuvre & Finitions (Peinture, Faïence, Sols)</option>
                    <option value="Menuiserie Aluminium / PVC">🚪 Menuiserie Aluminium / PVC & Double Vitrage</option>
                    <option value="Ascenseurs & Équipements">🛗 Ascenseurs & Équipements Électromécaniques</option>
                  </select>
                </div>

                {/* 4. Nom du gérant & Email professionnel de l'entreprise */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nom du Gérant / Représentant *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Mourad Brahimi"
                      value={newCompanyManager}
                      onChange={(e) => setNewCompanyManager(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Email de l'Entreprise *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="contact@elmoustakbal-btp.dz"
                      value={newCompanyEmail}
                      onChange={(e) => setNewCompanyEmail(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                    />
                  </div>
                </div>

                {/* 5. Wilaya & Téléphone */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Wilaya d'implantation
                    </label>
                    <input
                      type="text"
                      value={newCompanyWilaya}
                      onChange={(e) => setNewCompanyWilaya(e.target.value)}
                      placeholder="Ex: Alger (16), Oran (31)..."
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Téléphone Professionnel
                    </label>
                    <input
                      type="text"
                      value={newCompanyPhone}
                      onChange={(e) => setNewCompanyPhone(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold font-mono"
                    />
                  </div>
                </div>

                {/* 6. RC & NIF */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Registre de Commerce (RC)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 16/00-1234567B24"
                      value={newCompanyRC}
                      onChange={(e) => setNewCompanyRC(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Identifiant Fiscal (NIF)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 002416098765432"
                      value={newCompanyNIF}
                      onChange={(e) => setNewCompanyNIF(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                {/* 7. Adresse du Siège */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Adresse du Siège Social
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Cité 500 Logements, Bab Ezzouar, Alger"
                    value={newCompanyAddress}
                    onChange={(e) => setNewCompanyAddress(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateCompanyModal(false)}
                    className="flex-1 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs shadow-md"
                  >
                    Valider & Enregistrer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Modifier Photo de Profil */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 my-8 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950 text-primary flex items-center justify-center font-bold">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                    Modifier ma Photo de Profil
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Téléversez votre photo ou choisissez un avatar BTP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {avatarSuccess ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-center space-y-2 text-xs font-bold">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <div className="text-sm font-extrabold">Photo de profil mise à jour !</div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Aperçu Actuel */}
                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <img
                    src={userAvatar}
                    alt="Aperçu"
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-primary/40 shadow-sm"
                  />
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">{name}</div>
                    <div className="text-xs text-primary font-bold">{currentUser.roleLabel}</div>
                    <label className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Téléverser depuis mon appareil</span>
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Galerie d'Avatars Professionnels BTP Algérie */}
                <div className="space-y-2">
                  <div className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Ou choisir un avatar métier :
                  </div>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      {
                        label: 'Chef de Chantier',
                        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Sous-Traitant',
                        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Ingénieure MOE',
                        url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Ingénieur CTC',
                        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Directeur Projet',
                        url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Conducteur Travaux',
                        url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Responsable HSE',
                        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        label: 'Architecte BET',
                        url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
                      },
                    ].map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPresetAvatar(item.url)}
                        className={`group p-1 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                          userAvatar === item.url
                            ? 'border-primary bg-orange-50 dark:bg-orange-950/40'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                        title={item.label}
                      >
                        <img
                          src={item.url}
                          alt={item.label}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <span className="text-[9px] font-bold text-slate-600 dark:text-slate-400 truncate max-w-full">
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAvatarModal(false)}
                    className="w-full h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
