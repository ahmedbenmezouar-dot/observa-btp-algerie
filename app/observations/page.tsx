'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { ObservationStatus, ObservationSeverity } from '../../types';
import {
  ClipboardList,
  Search,
  Filter,
  Plus,
  AlertOctagon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  ChevronRight,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export default function ObservationsListPage() {
  const { observations, activeChantier, chantiers, switchChantier } = useApp();

  const [activeTab, setActiveTab] = useState<'ALL' | 'JOURNAL' | 'LOTS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [lotFilter, setLotFilter] = useState<string>('ALL');

  // Filtrage
  const filtered = useMemo(() => {
    return observations.filter((obs) => {
      // Chantier filter
      if (activeChantier && obs.chantierId !== activeChantier.id) return false;

      // Search
      const matchSearch =
        obs.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.lotName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.assignedLotCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.location.bloc.toLowerCase().includes(searchQuery.toLowerCase());

      // Status
      const matchStatus = statusFilter === 'ALL' || obs.status === statusFilter;

      // Severity
      const matchSeverity =
        severityFilter === 'ALL' || obs.severity === severityFilter;

      // Lot
      const matchLot = lotFilter === 'ALL' || obs.lotId === lotFilter;

      return matchSearch && matchStatus && matchSeverity && matchLot;
    });
  }, [observations, activeChantier, searchQuery, statusFilter, severityFilter, lotFilter]);

  // Groupement par date pour le "Journal Quotidien"
  const journalGroups = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((obs) => {
      const dateKey = new Date(obs.createdAt).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(obs);
    });
    return groups;
  }, [filtered]);

  // Groupement par lot pour l'historique par corps d'état
  const lotGroups = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((obs) => {
      const key = `${obs.lotCode} - ${obs.lotName}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(obs);
    });
    return groups;
  }, [filtered]);

  const severityBadge = (sev: ObservationSeverity) => {
    switch (sev) {
      case 'ARRET_CTC':
        return (
          <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 text-[10px] font-black uppercase flex items-center gap-1">
            <AlertOctagon className="w-3 h-3 text-red-600" />
            <span>Arrêt CTC</span>
          </span>
        );
      case 'URGENT_HSE':
        return (
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-black uppercase flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-amber-600" />
            <span>Urgent HSE</span>
          </span>
        );
      case 'SOUS_24H':
        return (
          <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 border border-orange-200 text-[10px] font-black uppercase">
            Sous 24h
          </span>
        );
      case 'SOUS_48H':
        return (
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-bold uppercase">
            Sous 48h
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">
            Standard
          </span>
        );
    }
  };

  const statusBadge = (st: ObservationStatus) => {
    switch (st) {
      case 'OUVERTE':
        return (
          <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-extrabold uppercase">
            Ouverte
          </span>
        );
      case 'EN_COURS':
        return (
          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-extrabold uppercase">
            En Cours
          </span>
        );
      case 'A_VALIDER':
        return (
          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 text-[10px] font-extrabold uppercase animate-pulse">
            À Valider
          </span>
        );
      case 'VALIDEE':
        return (
          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
            Levée / Clôturée
          </span>
        );
      case 'REFUSEE':
        return (
          <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-300 text-[10px] font-extrabold uppercase">
            Contestée
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* 1. Header & Switcher de Chantier */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              Journal des Observations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary text-white text-xs font-black">
              {filtered.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            Suivi opérationnel, levée de réserves et décisions MOE
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/observations/new"
            className="h-11 px-4 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle Observation</span>
          </Link>
        </div>
      </div>

      {/* 2. Onglets d'Affichage Unifiés */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`h-11 px-4 font-display font-bold text-xs uppercase tracking-wide border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'ALL'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Toutes les Réserves</span>
        </button>

        <button
          onClick={() => setActiveTab('JOURNAL')}
          className={`h-11 px-4 font-display font-bold text-xs uppercase tracking-wide border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'JOURNAL'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Journal Quotidien</span>
        </button>

        <button
          onClick={() => setActiveTab('LOTS')}
          className={`h-11 px-4 font-display font-bold text-xs uppercase tracking-wide border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'LOTS'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Par Corps d’État</span>
        </button>
      </div>

      {/* 3. Barre de Filtres Avancés */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer par mot-clé, code (#OBS-042), localisation, entreprise..."
              className="w-full h-10 pl-10 pr-4 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {/* Statut filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
            >
              <option value="ALL">Tous Statuts</option>
              <option value="OUVERTE">Ouverte</option>
              <option value="EN_COURS">En cours</option>
              <option value="A_VALIDER">À valider</option>
              <option value="VALIDEE">Clôturée / Levée</option>
              <option value="REFUSEE">Contestée</option>
            </select>

            {/* Gravité filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
            >
              <option value="ALL">Toutes Gravités</option>
              <option value="ARRET_CTC">🚨 Arrêt CTC</option>
              <option value="URGENT_HSE">⚠️ Urgent HSE</option>
              <option value="SOUS_24H">⏳ 24 Heures</option>
              <option value="SOUS_48H">📅 48 Heures</option>
              <option value="STANDARD">Standard</option>
            </select>

            {/* Corps d'état filter */}
            {activeChantier && (
              <select
                value={lotFilter}
                onChange={(e) => setLotFilter(e.target.value)}
                className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
              >
                <option value="ALL">Tous Lots</option>
                {activeChantier.lots.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lot {l.code} - {l.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* 4. Contenu selon l'Onglet */}
      {activeTab === 'ALL' && (
        <div className="space-y-3">
          {filtered.map((obs) => (
            <Link
              key={obs.id}
              href={`/observations/${obs.id}`}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-industrial flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/50 transition-all group"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                  <img
                    src={obs.photos[0]?.url || 'https://images.unsplash.com/photo-1541888946425-d0fbb1861593?auto=format&fit=crop&w=200&q=80'}
                    alt={obs.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-primary">
                      #{obs.code}
                    </span>
                    {severityBadge(obs.severity)}
                    {statusBadge(obs.status)}
                    <span className="text-[10px] font-bold text-slate-400">
                      • {obs.location.bloc} ({obs.location.etage})
                    </span>
                  </div>

                  <h3 className="font-display font-extrabold text-sm text-slate-900 group-hover:text-primary transition-colors leading-tight line-clamp-1">
                    {obs.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold truncate">
                    <span className="text-slate-800 font-bold">
                      Lot {obs.lotCode} : {obs.assignedLotCompany}
                    </span>
                    <span>•</span>
                    <span className="truncate">Zone : {obs.location.zone}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                <div className="text-left sm:text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Constaté par
                  </div>
                  <div className="text-xs font-bold text-slate-700">
                    {obs.createdByName}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Onglet 2 : Journal Quotidien par dates */}
      {activeTab === 'JOURNAL' && (
        <div className="space-y-6">
          {Object.entries(journalGroups).map(([dateLabel, items]) => (
            <div key={dateLabel} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <Calendar className="w-4 h-4 text-primary" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-700">
                  {dateLabel}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {items.length} constat(s)
                </span>
              </div>

              <div className="space-y-2">
                {items.map((obs) => (
                  <Link
                    key={obs.id}
                    href={`/observations/${obs.id}`}
                    className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-industrial flex items-center justify-between gap-3 hover:border-slate-300 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-black text-primary shrink-0">
                        #{obs.code}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 truncate">
                          {obs.title}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          Lot {obs.lotCode} • {obs.location.bloc} ({obs.location.zone})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {severityBadge(obs.severity)}
                      {statusBadge(obs.status)}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onglet 3 : Historique par Corps d'État */}
      {activeTab === 'LOTS' && (
        <div className="space-y-6">
          {Object.entries(lotGroups).map(([lotLabel, items]) => (
            <div key={lotLabel} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <h3 className="font-display font-bold text-sm text-slate-900 uppercase">
                    {lotLabel}
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {items.length} réserve(s)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((obs) => (
                  <Link
                    key={obs.id}
                    href={`/observations/${obs.id}`}
                    className="bg-white rounded-xl border border-slate-200 p-4 shadow-industrial flex flex-col justify-between gap-3 hover:border-primary/60 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-black text-primary">
                        #{obs.code}
                      </span>
                      {statusBadge(obs.status)}
                    </div>
                    <div className="font-bold text-sm text-slate-900 line-clamp-2">
                      {obs.title}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>{obs.location.bloc} • {obs.location.etage}</span>
                      <span className="font-bold text-slate-700">{obs.assignedLotCompany}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="font-display font-bold text-base text-slate-900">
            Aucune observation trouvée
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Aucune réserve ne correspond à ces critères. Créez-en une nouvelle avec le bouton ci-dessus.
          </p>
        </div>
      )}
    </div>
  );
}
