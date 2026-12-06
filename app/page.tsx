'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import {
  Building2,
  AlertTriangle,
  ClipboardList,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Plus,
  ShieldAlert,
  MapPin,
  Clock,
  Sparkles,
  ChevronRight,
  HardHat,
  Key,
  Copy,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { chantiers, observations, currentUser, switchChantier, setIsRoleModalOpen } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState<string>('ALL');
  const [selectedProgramme, setSelectedProgramme] = useState<string>('ALL');
  const [onlyHse, setOnlyHse] = useState<boolean>(false);

  // KPIs
  const totalChantiers = chantiers.length;
  const totalOpenObservations = observations.filter(o => o.status !== 'VALIDEE').length;
  const totalUrgentHse = observations.filter(
    o => (o.severity === 'URGENT_HSE' || o.severity === 'ARRET_CTC') && o.status !== 'VALIDEE'
  ).length;
  const totalResolved = observations.filter(o => o.status === 'VALIDEE').length;
  const resolutionRate =
    observations.length > 0
      ? Math.round((totalResolved / observations.length) * 100)
      : 100;

  // Filtrage
  const filteredChantiers = useMemo(() => {
    return chantiers.filter(c => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.commune.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.wilaya.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.clientName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchWilaya = selectedWilaya === 'ALL' || c.wilayaNumber === selectedWilaya;
      const matchProgramme = selectedProgramme === 'ALL' || c.programmeType === selectedProgramme;
      const matchHse = !onlyHse || c.urgentHseCount > 0;

      return matchSearch && matchWilaya && matchProgramme && matchHse;
    });
  }, [chantiers, searchQuery, selectedWilaya, selectedProgramme, onlyHse]);

  return (
    <div className="space-y-6">
      {/* 1. Bannière Profil & Rôle Actif */}
      <section className="bg-white rounded-2xl p-4 md:p-5 border border-slate-200 shadow-industrial flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center text-primary font-bold shadow-xs shrink-0 ring-4 ring-orange-50">
            <HardHat className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-lg text-slate-900">
                {currentUser.name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-extrabold uppercase">
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold">
              {currentUser.roleLabel} • {currentUser.company} ({currentUser.wilaya})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRoleModalOpen(true)}
            className="w-full sm:w-auto h-11 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <span>Basculer de Rôle</span>
            <ChevronRight className="w-4 h-4 text-orange-400" />
          </button>
        </div>
      </section>

      {/* 1.5. BANNIÈRE CONFORMITÉ CTC & PARASISMIQUE RPA 99 */}
      <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 md:p-5 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-indigo-900/40">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 shrink-0">
            <HardHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-base text-white">
                Plateforme SaaS algérienne de suivi de chantier, contrôle contradictoire des réserves et conformité.
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase border border-emerald-500/30">
                Officiel DZ
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Suivi contradictoire des 18 corps d'état, levée des réserves sous 24h/48h, arrêts de coulage CTC et génération des PVs de réception opposables.
            </p>
          </div>
        </div>

        <Link
          href="/observations/new"
          className="h-10 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-display font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all shrink-0 active:scale-95"
        >
          <span>Nouvelle Réserve CTC</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 2. Dalles Métriques & Indicateurs Clés (KPI) — Cliquables */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Chantiers en cours */}
        <button
          type="button"
          onClick={() => {
            setSelectedWilaya('ALL');
            setSelectedProgramme('ALL');
            setOnlyHse(false);
            setSearchQuery('');
            document.getElementById('liste-chantiers')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:shadow-md active:scale-[0.98] shadow-industrial flex flex-col justify-between min-h-[105px] text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 group-hover:text-blue-600 transition-colors">
              Chantiers
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between w-full">
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-3xl text-slate-900 dark:text-white">
                {totalChantiers}
              </span>
              <span className="text-xs font-bold text-slate-500">Actifs</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        {/* Réserves Ouvertes */}
        <Link
          href="/observations?status=OPEN"
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-400 hover:shadow-md active:scale-[0.98] shadow-industrial flex flex-col justify-between min-h-[105px] text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 group-hover:text-orange-600 transition-colors">
              Réserves
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between w-full">
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-3xl text-slate-900 dark:text-white">
                {totalOpenObservations}
              </span>
              <span className="text-xs font-bold text-slate-500">À traiter</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </Link>

        {/* Urgences HSE / CTC */}
        <Link
          href="/observations?severity=HSE"
          className="bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white p-4 rounded-xl shadow-md hover:shadow-lg flex flex-col justify-between min-h-[105px] text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-red-100">
              Urgences HSE / CTC
            </span>
            <div className="w-8 h-8 rounded-lg bg-red-700 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between w-full">
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-3xl text-white">
                {totalUrgentHse}
              </span>
              <span className="text-xs font-bold text-red-100">Critiques</span>
            </div>
            <ArrowRight className="w-4 h-4 text-red-200 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </div>
        </Link>

        {/* Taux de Résolution */}
        <Link
          href="/statistiques"
          className="bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white p-4 rounded-xl shadow-md hover:shadow-lg flex flex-col justify-between min-h-[105px] text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-100">
              Taux Résolution
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between w-full">
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-3xl text-white">
                {resolutionRate}%
              </span>
              <span className="text-xs font-bold text-emerald-100">Clôturées</span>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-200 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </div>
        </Link>
      </section>

      {/* 3. Barre de Recherche et Filtres par Wilaya / Type */}
      <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Recherche */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom de chantier, commune, AADL..."
              className="w-full h-11 pl-11 pr-4 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white"
            />
          </div>

          {/* Actions Chantiers : Rejoindre ou Créer */}
          <div className="flex items-center gap-2">
            <Link
              href="/rejoindre"
              className="h-11 px-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 active:scale-95 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all whitespace-nowrap"
              title="Rejoindre un chantier avec un Code Unique d'invitation"
            >
              <Key className="w-4 h-4 text-emerald-600" />
              <span>Rejoindre via Code</span>
            </Link>

            <Link
              href="/chantiers/new"
              className="h-11 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Chantier</span>
            </Link>
          </div>
        </div>

        {/* Chips de filtres rapides */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Filtres :
          </span>

          <button
            onClick={() => setSelectedWilaya('ALL')}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedWilaya === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Toutes Wilayas
          </button>

          <button
            onClick={() => setSelectedWilaya(selectedWilaya === '16' ? 'ALL' : '16')}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedWilaya === '16'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Alger (16)
          </button>

          <button
            onClick={() => setSelectedWilaya(selectedWilaya === '31' ? 'ALL' : '31')}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedWilaya === '31'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Oran (31)
          </button>

          <button
            onClick={() => setSelectedWilaya(selectedWilaya === '25' ? 'ALL' : '25')}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedWilaya === '25'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Constantine (25)
          </button>

          <button
            onClick={() => setSelectedProgramme(selectedProgramme === 'AADL' ? 'ALL' : 'AADL')}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedProgramme === 'AADL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            AADL
          </button>

          <button
            onClick={() => setOnlyHse(!onlyHse)}
            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              onlyHse
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Alertes HSE</span>
          </button>

          {(selectedWilaya !== 'ALL' || selectedProgramme !== 'ALL' || onlyHse || searchQuery) && (
            <button
              onClick={() => {
                setSelectedWilaya('ALL');
                setSelectedProgramme('ALL');
                setOnlyHse(false);
                setSearchQuery('');
              }}
              className="h-8 px-2.5 text-xs font-bold text-slate-500 hover:text-slate-900 underline shrink-0"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </section>

      {/* 4. Liste des Projets & Chantiers */}
      <section id="liste-chantiers" className="space-y-4 scroll-mt-20">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-extrabold text-lg text-slate-900">
              Projets de Construction Actifs
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 text-xs font-black">
              {filteredChantiers.length} / {chantiers.length}
            </span>
          </div>
          <span className="text-xs text-slate-500 font-bold hidden sm:inline">
            Classés par urgence technique
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChantiers.map((chantier) => {
            return (
              <article
                key={chantier.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-industrial overflow-hidden flex flex-col hover:border-slate-300 transition-all group"
              >
                {/* Header Visuel Lumineux & Visible */}
                <div className="relative h-40 bg-slate-900 flex items-end p-4 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent z-10" />
                  
                  {/* Image de fond illustrative par projet ou image personnalisée */}
                  <img
                    src={
                      chantier.coverImage && !chantier.coverImage.includes('1590069261209')
                        ? chantier.coverImage
                        : (chantier.programmeType === 'AADL'
                        ? 'https://images.unsplash.com/photo-1541888946425-d0fbb1861593?auto=format&fit=crop&w=800&q=80'
                        : chantier.programmeType === 'VILLA_INDIVIDUELLE'
                        ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
                        : chantier.programmeType === 'VRD_LOTISSEMENT'
                        ? 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80'
                        : chantier.wilayaNumber === '31'
                        ? 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'
                        : chantier.wilayaNumber === '25'
                        ? 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
                        : 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80')
                    }
                    alt={chantier.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Badges en haut */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20">
                    <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-extrabold rounded-lg uppercase tracking-wider">
                      {chantier.wilaya} ({chantier.wilayaNumber})
                    </span>
                    {chantier.urgentHseCount > 0 && (
                      <span className="px-2 py-1 bg-red-600 text-white text-[10px] font-black rounded-lg flex items-center gap-1 shadow-sm animate-pulse">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{chantier.urgentHseCount} HSE / CTC</span>
                      </span>
                    )}
                  </div>

                  {/* Nom & Avancement */}
                  <div className="relative z-20 w-full flex items-end justify-between">
                    <div className="min-w-0 pr-2">
                      <h3 className="font-display font-extrabold text-base text-white truncate leading-tight">
                        {chantier.name}
                      </h3>
                      <p className="text-xs text-slate-300 truncate">
                        {chantier.commune}
                      </p>
                    </div>
                    <div className="bg-primary px-2.5 py-1 rounded-lg text-white font-extrabold text-xs shrink-0 shadow-sm">
                      {chantier.progressPercent}%
                    </div>
                  </div>
                </div>

                {/* Détails Corps d'état & Lots */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">
                          Maître d’ouvrage
                        </span>
                        <span className="font-bold text-slate-800 truncate block">
                          {chantier.clientName}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">
                          Contrôle CTC
                        </span>
                        <span className="font-bold text-emerald-700 truncate block">
                          {chantier.ctcBureau}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-600 font-semibold">
                        {chantier.lots.length} lots techniques actifs
                      </span>
                      <span className="font-extrabold text-orange-600">
                        {chantier.activeObservationsCount} réserves à lever
                      </span>
                    </div>

                    {/* Code Unique Chantier & Accès */}
                    <div className="flex items-center justify-between text-[11px] bg-orange-50/70 px-2.5 py-1.5 rounded-lg border border-orange-200/80 font-mono font-bold text-orange-950">
                      <span className="flex items-center gap-1 text-[10px] text-orange-700">
                        <Key className="w-3 h-3 text-primary" />
                        Code Chantier :
                      </span>
                      <span className="font-black text-primary">{chantier.inviteCode || chantier.code}</span>
                    </div>

                    {/* Planning Début & Durée */}
                    {chantier.startDate && (
                      <div className="flex items-center justify-between text-[11px] bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-600">
                        <span>📅 Début: {chantier.startDate}</span>
                        <span>⏱️ {chantier.durationMonths || 12} mois</span>
                      </div>
                    )}
                  </div>

                  {/* Actions boutons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => {
                        switchChantier(chantier.id);
                        router.push('/observations');
                      }}
                      className="flex-1 h-11 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
                    >
                      <span>Ouvrir Chantier</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/observations/new?chantierId=${chantier.id}`}
                      className="w-11 h-11 bg-orange-100 hover:bg-orange-200 active:scale-95 text-primary rounded-xl flex items-center justify-center transition-colors"
                      title="Créer une réserve directement sur ce chantier"
                    >
                      <Plus className="w-5 h-5 font-black" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredChantiers.length === 0 && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="font-display font-bold text-base text-slate-900">
              Aucun chantier ne correspond aux filtres sélectionnés
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Essayez de désactiver le filtre Wilaya ou le mot-clé de recherche pour afficher les autres chantiers.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
