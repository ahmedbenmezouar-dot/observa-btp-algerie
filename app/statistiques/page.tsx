'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { EntrepriseStats } from '../../types';
import {
  BarChart3,
  Building2,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Percent,
  Search,
  Users,
  Award,
  ChevronDown,
  Check,
  Printer,
  Download,
  FileSpreadsheet,
  Phone,
  FileText,
} from 'lucide-react';

export default function StatistiquesPage() {
  const { chantiers, observations, activeChantier, switchChantier } = useApp();

  const [selectedChantierFilter, setSelectedChantierFilter] = useState<string>(
    activeChantier?.id || 'ALL'
  );
  const [searchEntreprise, setSearchEntreprise] = useState<string>('');
  const [activeKpiFilter, setActiveKpiFilter] = useState<
    'REALIZATION' | 'REACTIVITY' | 'PENDING_VALIDATION' | 'URGENT_HSE' | null
  >(null);

  // Observations filtrées par chantier
  const currentObservations = useMemo(() => {
    if (selectedChantierFilter === 'ALL') {
      return observations;
    }
    return observations.filter((o) => o.chantierId === selectedChantierFilter);
  }, [observations, selectedChantierFilter]);

  // Statistiques Globales du Chantier
  const globalStats = useMemo(() => {
    const total = currentObservations.length;
    const resolved = currentObservations.filter((o) => o.status === 'VALIDEE').length;
    const pendingValidation = currentObservations.filter((o) => o.status === 'A_VALIDER').length;
    const inProgress = currentObservations.filter((o) => o.status === 'EN_COURS').length;
    const open = currentObservations.filter((o) => o.status === 'OUVERTE').length;
    const refused = currentObservations.filter((o) => o.status === 'REFUSEE').length;
    const urgentHse = currentObservations.filter(
      (o) => (o.severity === 'URGENT_HSE' || o.severity === 'ARRET_CTC') && o.status !== 'VALIDEE'
    ).length;

    // Taux de Réalisation Global (Résolues / Total)
    const realizationRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

    // Taux de Réponse Global (Résolues + En validation + En cours / Total)
    const respondedCount = resolved + pendingValidation + inProgress + refused;
    const responseRate = total > 0 ? Math.round((respondedCount / total) * 100) : 100;

    return {
      total,
      resolved,
      pendingValidation,
      inProgress,
      open,
      refused,
      urgentHse,
      realizationRate,
      responseRate,
    };
  }, [currentObservations]);

  // Statistiques Par Entreprise / Sous-Traitant
  const statsByEntreprise: EntrepriseStats[] = useMemo(() => {
    // Récupérer tous les lots des chantiers concernés
    const targetChantiers =
      selectedChantierFilter === 'ALL'
        ? chantiers
        : chantiers.filter((c) => c.id === selectedChantierFilter);

    const map: Record<string, EntrepriseStats> = {};

    targetChantiers.forEach((c) => {
      c.lots.forEach((lot) => {
        const key = lot.companyName;
        if (!map[key]) {
          map[key] = {
            companyName: lot.companyName,
            lotCode: lot.code,
            lotName: lot.name,
            managerName: lot.managerName,
            managerPhone: lot.managerPhone,
            totalAssigned: 0,
            totalResolved: 0,
            pendingValidation: 0,
            openCount: 0,
            refusedCount: 0,
            urgentHseCount: 0,
            responseRatePercent: 100,
            realizationRatePercent: 100,
            avgResolutionDays: 2.4,
          };
        }
      });
    });

    // Compter les réserves associées
    currentObservations.forEach((obs) => {
      const key = obs.assignedLotCompany;
      if (!map[key]) {
        map[key] = {
          companyName: key,
          lotCode: obs.lotCode,
          lotName: obs.lotName,
          managerName: obs.assignedContactName,
          managerPhone: obs.assignedPhone,
          totalAssigned: 0,
          totalResolved: 0,
          pendingValidation: 0,
          openCount: 0,
          refusedCount: 0,
          urgentHseCount: 0,
          responseRatePercent: 100,
          realizationRatePercent: 100,
          avgResolutionDays: 2.4,
        };
      }

      map[key].totalAssigned += 1;
      if (obs.status === 'VALIDEE') map[key].totalResolved += 1;
      else if (obs.status === 'A_VALIDER') map[key].pendingValidation += 1;
      else if (obs.status === 'REFUSEE') map[key].refusedCount += 1;
      else map[key].openCount += 1;

      if ((obs.severity === 'URGENT_HSE' || obs.severity === 'ARRET_CTC') && obs.status !== 'VALIDEE') {
        map[key].urgentHseCount += 1;
      }
    });

    // Calculer les taux de réponse et réalisation pour chaque entreprise
    return Object.values(map)
      .map((item) => {
        const total = item.totalAssigned;
        if (total === 0) {
          return {
            ...item,
            responseRatePercent: 100,
            realizationRatePercent: 100,
          };
        }

        const responded = item.totalResolved + item.pendingValidation + item.refusedCount;
        const responseRate = Math.round((responded / total) * 100);
        const realizationRate = Math.round((item.totalResolved / total) * 100);

        return {
          ...item,
          responseRatePercent: responseRate,
          realizationRatePercent: realizationRate,
        };
      })
      .filter((item) => {
        if (!searchEntreprise.trim()) return true;
        const q = searchEntreprise.toLowerCase();
        return (
          item.companyName.toLowerCase().includes(q) ||
          item.lotName.toLowerCase().includes(q) ||
          item.managerName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.totalAssigned - a.totalAssigned);
  }, [currentObservations, chantiers, selectedChantierFilter, searchEntreprise]);

  // Export CSV MOA
  const handleExportStatsCSV = () => {
    const headers = [
      'Entreprise / Sous-Traitant',
      'Responsable',
      'Telephone',
      'Lot Code',
      'Corps d Etat',
      'Reserves Total Assignees',
      'Reserves Levees & Cloturees',
      'En Attente Validation MOE',
      'Urgences HSE & CTC',
      'Taux de Reponse (%)',
      'Taux de Realisation (%)',
      'Statut Efficacite',
    ];

    const rows = statsByEntreprise.map((item) => [
      `"${item.companyName.replace(/"/g, '""')}"`,
      `"${item.managerName.replace(/"/g, '""')}"`,
      `"${item.managerPhone}"`,
      item.lotCode,
      `"${item.lotName.replace(/"/g, '""')}"`,
      item.totalAssigned,
      item.totalResolved,
      item.pendingValidation,
      item.urgentHseCount,
      `${item.responseRatePercent}%`,
      `${item.realizationRatePercent}%`,
      item.realizationRatePercent >= 75
        ? 'Tres Reactif'
        : item.realizationRatePercent >= 40
        ? 'En Cours'
        : 'Retard',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `observa_stats_moa_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* 1. Header & Switcher de Chantier */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" />
              <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
                Statistiques & Taux de Performance BTP
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
              Analyse détaillée par chantier et par entreprise (Taux de réponse & Taux de réalisation)
            </p>
          </div>

          {/* Sélecteur de Chantier */}
          <div className="relative min-w-[260px]">
            <select
              value={selectedChantierFilter}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedChantierFilter(val);
                if (val !== 'ALL') switchChantier(val);
              }}
              className="w-full h-11 pl-9 pr-8 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-display font-extrabold text-xs cursor-pointer focus:outline-none appearance-none"
            >
              <option value="ALL">🌐 Vue Globale Tous Chantiers ({chantiers.length})</option>
              {chantiers.map((c) => (
                <option key={c.id} value={c.id}>
                  🏗️ {c.name} ({c.wilayaNumber})
                </option>
              ))}
            </select>
            <Building2 className="w-4 h-4 text-primary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Barre d'Export MOA Intégrée */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              <span>Exports pour le Maître d'Ouvrage (MOA) :</span>
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => window.print()}
              className="h-9 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              title="Imprimer ou enregistrer la fiche statistique en PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Imprimer / PDF MOA</span>
            </button>
            <button
              onClick={handleExportStatsCSV}
              className="h-9 px-3 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              title="Exporter le tableau de bord sous format Excel / CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Synthèse Excel / CSV</span>
            </button>
            <Link
              href="/export"
              className="h-9 px-3.5 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
              title="Accéder au générateur complet de Procès-Verbal et Rapport MOA"
            >
              <FileText className="w-3.5 h-3.5 text-white" />
              <span>PV Réunion Complet MOA</span>
            </Link>
          </div>
        </div>

        {/* 2. KPIs Majeurs de Réalisation & Réponse (Cliquables pour afficher le détail) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Taux de Réalisation */}
          <button
            type="button"
            onClick={() =>
              setActiveKpiFilter(activeKpiFilter === 'REALIZATION' ? null : 'REALIZATION')
            }
            className={`p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border-2 text-left transition-all cursor-pointer active:scale-[0.98] space-y-1 ${
              activeKpiFilter === 'REALIZATION'
                ? 'border-emerald-600 ring-2 ring-emerald-400/50 shadow-md'
                : 'border-emerald-500/40 hover:border-emerald-500 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-bold text-xs">
              <span>Taux de Réalisation</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display font-black text-2xl text-emerald-700 dark:text-emerald-400">
              {globalStats.realizationRate}%
            </div>
            <div className="text-[10px] text-emerald-800/80 dark:text-emerald-300/80 font-semibold flex items-center justify-between gap-1">
              <span>{globalStats.resolved} / {globalStats.total} réserves clôturées</span>
              <span className="underline font-bold shrink-0">
                {activeKpiFilter === 'REALIZATION' ? 'Masquer' : 'Voir'}
              </span>
            </div>
          </button>

          {/* Taux de Réponse Sous-traitants */}
          <button
            type="button"
            onClick={() =>
              setActiveKpiFilter(activeKpiFilter === 'REACTIVITY' ? null : 'REACTIVITY')
            }
            className={`p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border-2 text-left transition-all cursor-pointer active:scale-[0.98] space-y-1 ${
              activeKpiFilter === 'REACTIVITY'
                ? 'border-blue-600 ring-2 ring-blue-400/50 shadow-md'
                : 'border-blue-500/40 hover:border-blue-500 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between text-blue-800 dark:text-blue-300 font-bold text-xs">
              <span>Taux de Réactivité</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display font-black text-2xl text-blue-700 dark:text-blue-400">
              {globalStats.responseRate}%
            </div>
            <div className="text-[10px] text-blue-800/80 dark:text-blue-300/80 font-semibold flex items-center justify-between gap-1">
              <span>Sous-traitants ayant pris en charge</span>
              <span className="underline font-bold shrink-0">
                {activeKpiFilter === 'REACTIVITY' ? 'Masquer' : 'Voir'}
              </span>
            </div>
          </button>

          {/* Réserves en attente validation MOE */}
          <button
            type="button"
            onClick={() =>
              setActiveKpiFilter(
                activeKpiFilter === 'PENDING_VALIDATION' ? null : 'PENDING_VALIDATION'
              )
            }
            className={`p-4 rounded-xl bg-orange-50 dark:bg-orange-950/40 border-2 text-left transition-all cursor-pointer active:scale-[0.98] space-y-1 ${
              activeKpiFilter === 'PENDING_VALIDATION'
                ? 'border-orange-500 ring-2 ring-orange-400/50 shadow-md'
                : 'border-orange-400/40 hover:border-orange-500 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between text-orange-800 dark:text-orange-300 font-bold text-xs">
              <span>À Valider (Levées)</span>
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <div className="font-display font-black text-2xl text-orange-600 dark:text-orange-400">
              {globalStats.pendingValidation}
            </div>
            <div className="text-[10px] text-orange-800/80 dark:text-orange-300/80 font-semibold flex items-center justify-between gap-1">
              <span>Photo soumise par l'entreprise</span>
              <span className="underline font-bold shrink-0">
                {activeKpiFilter === 'PENDING_VALIDATION' ? 'Masquer' : 'Voir'}
              </span>
            </div>
          </button>

          {/* Alertes HSE / CTC Non Levées */}
          <button
            type="button"
            onClick={() =>
              setActiveKpiFilter(activeKpiFilter === 'URGENT_HSE' ? null : 'URGENT_HSE')
            }
            className={`p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border-2 text-left transition-all cursor-pointer active:scale-[0.98] space-y-1 ${
              activeKpiFilter === 'URGENT_HSE'
                ? 'border-red-600 ring-2 ring-red-400/50 shadow-md'
                : 'border-red-500/40 hover:border-red-500 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between text-red-800 dark:text-red-300 font-bold text-xs">
              <span>Urgences HSE / CTC</span>
              <ShieldAlert className="w-4 h-4 text-red-600" />
            </div>
            <div className="font-display font-black text-2xl text-red-600 dark:text-red-400">
              {globalStats.urgentHse}
            </div>
            <div className="text-[10px] text-red-800/80 dark:text-red-300/80 font-semibold flex items-center justify-between gap-1">
              <span>Blocages de coulage / Sécurité</span>
              <span className="underline font-bold shrink-0">
                {activeKpiFilter === 'URGENT_HSE' ? 'Masquer' : 'Voir'}
              </span>
            </div>
          </button>
        </div>

        {/* Panneau Dynamique Détaillé au clic sur un bloc KPI */}
        {activeKpiFilter && (() => {
          const kpiConfig = {
            REALIZATION: {
              title: 'Réserves Clôturées & Validées',
              accent: 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20',
              badge: 'bg-emerald-600 text-white',
              items: currentObservations.filter((o) => o.status === 'VALIDEE'),
            },
            REACTIVITY: {
              title: 'Réserves Prises en Charge par les Sous-traitants',
              accent: 'border-blue-300 bg-blue-50/50 dark:bg-blue-950/20',
              badge: 'bg-blue-600 text-white',
              items: currentObservations.filter((o) => o.status !== 'OUVERTE'),
            },
            PENDING_VALIDATION: {
              title: 'Levées en Attente de Validation MOE / CTC',
              accent: 'border-orange-300 bg-orange-50/50 dark:bg-orange-950/20',
              badge: 'bg-orange-600 text-white',
              items: currentObservations.filter((o) => o.status === 'A_VALIDER'),
            },
            URGENT_HSE: {
              title: 'Urgences HSE & Arrêts de Coulage CTC Actifs',
              accent: 'border-red-300 bg-red-50/50 dark:bg-red-950/20',
              badge: 'bg-red-600 text-white',
              items: currentObservations.filter(
                (o) => (o.severity === 'URGENT_HSE' || o.severity === 'ARRET_CTC') && o.status !== 'VALIDEE'
              ),
            },
          }[activeKpiFilter];

          return (
            <div className={`p-4 rounded-xl border-2 space-y-3 animate-fadeIn ${kpiConfig.accent}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${kpiConfig.badge}`}>
                    {kpiConfig.items.length}
                  </span>
                  <h3 className="font-display font-extrabold text-sm text-slate-900 dark:text-white">
                    {kpiConfig.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/observations"
                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <span>Ouvrir le Journal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveKpiFilter(null)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                  >
                    Fermer ✕
                  </button>
                </div>
              </div>

              {kpiConfig.items.length === 0 ? (
                <div className="p-4 bg-white/80 dark:bg-slate-900/60 rounded-xl text-center space-y-2">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Aucune réserve correspondante pour ce périmètre.
                  </p>
                  {selectedChantierFilter !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => setSelectedChantierFilter('ALL')}
                      className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors"
                    >
                      🌐 Afficher tous les chantiers ({observations.length} réserves)
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {kpiConfig.items.map((obs) => (
                    <Link
                      key={obs.id}
                      href={`/observations/${obs.id}`}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-primary shadow-2xs flex flex-col justify-between gap-2 transition-all group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-black text-primary">
                          #{obs.code}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold text-slate-700 dark:text-slate-300 uppercase">
                          {obs.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-primary line-clamp-2">
                        {obs.title}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="truncate">
                          Lot {obs.lotCode} • {obs.assignedLotCompany}
                        </span>
                        <span className="font-semibold shrink-0 ml-2">
                          {obs.location.bloc} / {obs.location.etage}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* 3. Tableau de Bord de Performance par Entreprise */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <span>Classement & Taux de Réalisation par Entreprise ({statsByEntreprise.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mesure de l'efficacité et du respect des délais de levée pour chaque sous-traitant
            </p>
          </div>

          {/* Recherche Entreprise */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchEntreprise}
              onChange={(e) => setSearchEntreprise(e.target.value)}
              placeholder="Rechercher entreprise, lot..."
              className="w-full h-10 pl-9 pr-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
            />
          </div>
        </div>

        {/* 1. Tableau Plein Écran (Desktop) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                <th className="p-3.5">Entreprise / Sous-Traitant</th>
                <th className="p-3.5">Corps d'État (Lot)</th>
                <th className="p-3.5 text-center">Assignées</th>
                <th className="p-3.5 text-center">Levées ✓</th>
                <th className="p-3.5 text-center">Taux Réponse</th>
                <th className="p-3.5 text-center">Taux Réalisation</th>
                <th className="p-3.5 text-center">Statut Efficacité</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {statsByEntreprise.map((item, idx) => {
                const isGood = item.realizationRatePercent >= 75;
                const isAverage =
                  item.realizationRatePercent >= 40 && item.realizationRatePercent < 75;
                const isLate = item.realizationRatePercent < 40;

                return (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    {/* Nom Entreprise */}
                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {item.companyName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                        {item.managerName} ({item.managerPhone})
                      </div>
                    </td>

                    {/* Lot */}
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-[11px]">
                        Lot {item.lotCode}
                      </span>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate max-w-[180px] mt-0.5">
                        {item.lotName}
                      </div>
                    </td>

                    {/* Total assigné */}
                    <td className="p-3.5 text-center font-bold text-slate-900 dark:text-white text-sm">
                      {item.totalAssigned}
                    </td>

                    {/* Total résolu */}
                    <td className="p-3.5 text-center">
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        {item.totalResolved}
                      </span>
                      {item.pendingValidation > 0 && (
                        <span className="block text-[10px] text-orange-500 font-bold">
                          +{item.pendingValidation} à valider
                        </span>
                      )}
                    </td>

                    {/* Taux de Réponse */}
                    <td className="p-3.5 text-center">
                      <div className="font-extrabold text-blue-600 dark:text-blue-400 text-sm">
                        {item.responseRatePercent}%
                      </div>
                      <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mt-1 overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${item.responseRatePercent}%` }}
                        />
                      </div>
                    </td>

                    {/* Taux de Réalisation */}
                    <td className="p-3.5 text-center">
                      <div
                        className={`font-black text-base ${
                          isGood
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : isAverage
                            ? 'text-amber-500'
                            : 'text-red-500'
                        }`}
                      >
                        {item.realizationRatePercent}%
                      </div>
                      <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mt-1 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isGood ? 'bg-emerald-500' : isAverage ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${item.realizationRatePercent}%` }}
                        />
                      </div>
                    </td>

                    {/* Statut Efficacité */}
                    <td className="p-3.5 text-center">
                      {isGood && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 text-[10px] font-black uppercase inline-flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>Très Réactif</span>
                        </span>
                      )}
                      {isAverage && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 text-[10px] font-black uppercase inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>En Cours</span>
                        </span>
                      )}
                      {isLate && (
                        <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 text-[10px] font-black uppercase inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Retard Levée</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 2. Vue Cartes Optimisée pour Mobile (Lecture Facile sans Défilement Horizontal) */}
        <div className="md:hidden space-y-3.5">
          {statsByEntreprise.map((item, idx) => {
            const isGood = item.realizationRatePercent >= 75;
            const isAverage =
              item.realizationRatePercent >= 40 && item.realizationRatePercent < 75;
            const isLate = item.realizationRatePercent < 40;

            return (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-3 shadow-xs"
              >
                {/* Entête Entreprise & Lot */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                      {item.companyName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-primary shrink-0" />
                      <span>{item.managerName}</span>
                      <span className="text-[10px]">({item.managerPhone})</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-black text-[10px] uppercase shrink-0">
                    Lot {item.lotCode}
                  </span>
                </div>

                {/* Nom du lot */}
                <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Corps d'état</span>
                  <span className="truncate max-w-[200px] text-right font-bold">{item.lotName}</span>
                </div>

                {/* Métriques Réserves & Statut en 3 Chiffres */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-750">
                    <div className="text-[10px] text-slate-400 font-black uppercase">Assignées</div>
                    <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {item.totalAssigned}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-750">
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase">
                      Levées ✓
                    </div>
                    <div className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {item.totalResolved}
                    </div>
                    {item.pendingValidation > 0 && (
                      <div className="text-[9px] text-orange-500 font-bold">
                        +{item.pendingValidation} à valider
                      </div>
                    )}
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-750 flex flex-col justify-center">
                    <div className="text-[10px] text-slate-400 font-black uppercase">Efficacité</div>
                    <div className="mt-1">
                      {isGood && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[9px] font-black uppercase">
                          Très Réactif
                        </span>
                      )}
                      {isAverage && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[9px] font-black uppercase">
                          En Cours
                        </span>
                      )}
                      {isLate && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 text-[9px] font-black uppercase">
                          Retard
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Barres de Taux : Réponse & Réalisation */}
                <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/60 dark:border-slate-750 space-y-2.5">
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Taux de Réponse
                      </span>
                      <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                        {item.responseRatePercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${item.responseRatePercent}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        Taux de Réalisation
                      </span>
                      <span
                        className={`text-xs font-black ${
                          isGood
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : isAverage
                            ? 'text-amber-500'
                            : 'text-red-500'
                        }`}
                      >
                        {item.realizationRatePercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isGood ? 'bg-emerald-500' : isAverage ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${item.realizationRatePercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
