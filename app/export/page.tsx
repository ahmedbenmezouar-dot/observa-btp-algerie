'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Printer,
  Download,
  FileSpreadsheet,
  Building2,
  Calendar,
  Layers,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  WifiOff,
  Smartphone,
} from 'lucide-react';

export default function ExportMeetingReportPage() {
  const {
    activeChantier,
    activeChantierObservations,
    isOffline,
    toggleOfflineSimulation,
    pendingSyncCount,
    triggerSync,
  } = useApp();

  const [lotFilter, setLotFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Filtrage
  const filtered = useMemo(() => {
    return activeChantierObservations.filter((obs) => {
      const matchLot = lotFilter === 'ALL' || obs.lotId === lotFilter;
      const matchStatus = statusFilter === 'ALL' || obs.status === statusFilter;
      return matchLot && matchStatus;
    });
  }, [activeChantierObservations, lotFilter, statusFilter]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Code',
      'Date Création',
      'Lot Code',
      'Corps d État',
      'Entreprise Responsable',
      'Titre Réserve',
      'Localisation Bloc',
      'Niveau',
      'Zone',
      'Gravité / Urgence',
      'Statut',
      'Échéance',
    ];

    const rows = filtered.map((obs) => [
      obs.code,
      new Date(obs.createdAt).toLocaleDateString('fr-FR'),
      obs.lotCode,
      `"${obs.lotName.replace(/"/g, '""')}"`,
      `"${obs.assignedLotCompany.replace(/"/g, '""')}"`,
      `"${obs.title.replace(/"/g, '""')}"`,
      `"${obs.location.bloc}"`,
      `"${obs.location.etage}"`,
      `"${obs.location.zone}"`,
      obs.severity,
      obs.status,
      new Date(obs.deadlineDate).toLocaleDateString('fr-FR'),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute(
      'download',
      `rapport_reserves_${activeChantier?.code || 'chantier'}_${dateStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* 1. Header & Actions Toolbar (Masqué à l'impression) */}
      <div className="no-print bg-white p-5 rounded-2xl border border-slate-200 shadow-industrial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              Export & Rapport de Réunion de Chantier
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Génération du bordereau officiel de réserves pour la coordination hebdomadaire
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="h-11 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exporter CSV (Excel)</span>
            </button>

            <button
              onClick={handlePrint}
              className="h-11 px-4 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer / PDF</span>
            </button>
          </div>
        </div>

        {/* Filtres pour le rapport */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500">Filtrer par Lot :</span>
            <select
              value={lotFilter}
              onChange={(e) => setLotFilter(e.target.value)}
              className="h-9 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold"
            >
              <option value="ALL">Tous les lots</option>
              {activeChantier?.lots.map((l) => (
                <option key={l.id} value={l.id}>
                  Lot {l.code} - {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500">Filtrer par Statut :</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold"
            >
              <option value="ALL">Tous statuts</option>
              <option value="OUVERTE">Non traitées (Ouvertes)</option>
              <option value="EN_COURS">En cours de reprise</option>
              <option value="A_VALIDER">À valider MOE</option>
              <option value="VALIDEE">Clôturées / Levées</option>
              <option value="REFUSEE">Contestées</option>
            </select>
          </div>

          <span className="ml-auto text-xs font-bold text-slate-500">
            {filtered.length} réserve(s) dans le rapport
          </span>
        </div>
      </div>

      {/* 2. ZONE IMPRIMABLE / FICHE RAPPORT OFFICIELLE */}
      <div className="print-page bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 text-slate-900">
        {/* En-tête officiel format BTP Algérie */}
        <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-primary">
              RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE
            </div>
            <h2 className="font-display font-black text-xl text-slate-900 mt-1 uppercase">
              Procès-Verbal & Registre des Réserves de Chantier
            </h2>
            <div className="text-xs text-slate-600 font-semibold mt-1">
              Chantier : <strong className="text-slate-900">{activeChantier?.name}</strong> • Wilaya : {activeChantier?.wilaya} ({activeChantier?.wilayaNumber})
            </div>
            <div className="text-xs text-slate-500">
              Commune : {activeChantier?.commune} • Programme : {activeChantier?.programmeType}
            </div>
          </div>

          <div className="text-left sm:text-right text-xs space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
            <div>
              Date Réunion : <strong>{new Date().toLocaleDateString('fr-FR')}</strong>
            </div>
            <div>
              Contrôle : <strong>{activeChantier?.ctcBureau}</strong>
            </div>
            <div>
              Maîtrise d’Œuvre : <strong>{activeChantier?.moeName}</strong>
            </div>
            <div>
              Maître d’Ouvrage : <strong>{activeChantier?.clientName}</strong>
            </div>
          </div>
        </div>

        {/* Synthèse Chiffrée */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-extrabold text-base text-slate-900">
              {filtered.length}
            </div>
            <div className="text-[10px] uppercase font-bold text-slate-500">
              Réserves Incluses
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200">
            <div className="font-extrabold text-base text-red-700">
              {filtered.filter((o) => o.severity === 'ARRET_CTC' || o.severity === 'URGENT_HSE').length}
            </div>
            <div className="text-[10px] uppercase font-bold text-red-600">
              Urgences CTC / HSE
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
            <div className="font-extrabold text-base text-amber-800">
              {filtered.filter((o) => o.status === 'A_VALIDER').length}
            </div>
            <div className="text-[10px] uppercase font-bold text-amber-700">
              À Visiter MOE
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="font-extrabold text-base text-emerald-800">
              {filtered.filter((o) => o.status === 'VALIDEE').length}
            </div>
            <div className="text-[10px] uppercase font-bold text-emerald-700">
              Levées Conformes
            </div>
          </div>
        </div>

        {/* Tableau Récapitulatif Détaillé */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-y border-slate-300 font-extrabold uppercase text-[10px] text-slate-700">
                <th className="py-2.5 px-3">Réf.</th>
                <th className="py-2.5 px-3">Lot & Entreprise</th>
                <th className="py-2.5 px-3">Localisation</th>
                <th className="py-2.5 px-3">Constat Technique & Prescription</th>
                <th className="py-2.5 px-3">Urgence</th>
                <th className="py-2.5 px-3">Statut</th>
                <th className="py-2.5 px-3">Échéance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((obs) => (
                <tr key={obs.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 font-mono font-black text-slate-900 whitespace-nowrap">
                    #{obs.code}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">
                      Lot {obs.lotCode}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {obs.assignedLotCompany}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-semibold text-slate-800">
                      {obs.location.bloc} ({obs.location.etage})
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {obs.location.zone}
                    </div>
                  </td>
                  <td className="py-3 px-3 min-w-[200px]">
                    <div className="font-bold text-slate-900 leading-snug">
                      {obs.title}
                    </div>
                    <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                      {obs.description}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        obs.severity === 'ARRET_CTC'
                          ? 'bg-red-100 text-red-800'
                          : obs.severity === 'URGENT_HSE'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {obs.severity}
                    </span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        obs.status === 'VALIDEE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : obs.status === 'A_VALIDER'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {obs.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] font-semibold">
                    {new Date(obs.deadlineDate).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cadre de signatures pour réunion */}
        <div className="pt-8 border-t border-slate-300 grid grid-cols-3 gap-4 text-center text-xs">
          <div className="space-y-12">
            <div className="font-bold text-slate-600 uppercase text-[10px]">
              Le Chef de Chantier / Conducteur
            </div>
            <div className="border-t border-slate-300 pt-1 text-slate-400 italic">
              Signature & Cachet
            </div>
          </div>
          <div className="space-y-12">
            <div className="font-bold text-slate-600 uppercase text-[10px]">
              La Maîtrise d’Œuvre (MOE)
            </div>
            <div className="border-t border-slate-300 pt-1 text-slate-400 italic">
              Visa & Cachet
            </div>
          </div>
          <div className="space-y-12">
            <div className="font-bold text-slate-600 uppercase text-[10px]">
              Le Bureau de Contrôle (CTC)
            </div>
            <div className="border-t border-slate-300 pt-1 text-slate-400 italic">
              Visa & Cachet
            </div>
          </div>
        </div>
      </div>

      {/* 3. SECTION GESTION DU MODE HORS-LIGNE & SYNCHRO TERRAIN (Masqué à l'impression) */}
      <section className="no-print bg-white p-5 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900">
              Diagnostic & Synchronisation Hors-Ligne
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-semibold">
            Stockage Local Sécurisé
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Cette application permet aux équipes sur chantier de créer des réserves, d'enregistrer des photos compressées et de changer les statuts même dans les zones blanches ou sans signal Mobilis / Djezzy / Ooredoo.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={toggleOfflineSimulation}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
              isOffline
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
            }`}
          >
            <WifiOff className="w-4 h-4" />
            <span>
              {isOffline ? 'Désactiver Simulation Hors-Ligne' : 'Activer Mode Hors-Ligne Test'}
            </span>
          </button>

          <button
            onClick={triggerSync}
            disabled={isOffline || pendingSyncCount === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Forcer la Synchronisation ({pendingSyncCount} en attente)</span>
          </button>
        </div>
      </section>
    </div>
  );
}
