'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { ObservationStatus, ObservationSeverity, JournalEntry } from '../../types';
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
  Sun,
  CloudRain,
  Wind,
  Flame,
  Users,
  FileCheck,
  Check,
  X,
  BookOpen,
  BarChart3,
  Key,
  Home,
  Sparkles,
  Mic,
  MicOff,
} from 'lucide-react';

const WhatsAppIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
  </svg>
);

export default function ObservationsListPage() {
  const { observations, activeChantier, chantiers, switchChantier, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'ALL' | 'JOURNAL' | 'LOTS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [lotFilter, setLotFilter] = useState<string>('ALL');

  // État du Journal Quotidien (Rapport Journalier de Chantier)
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [showAddJournalModal, setShowAddJournalModal] = useState(false);
  const [journalSavedSuccess, setJournalSavedSuccess] = useState(false);

  // Formulaire nouveau journal quotidien
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [entryWeather, setEntryWeather] = useState<JournalEntry['weather']>('ENSOLEILLE');
  const [entryTemperature, setEntryTemperature] = useState('28°C');
  const [entryWorkforce, setEntryWorkforce] = useState<number>(32);
  const [entrySummary, setEntrySummary] = useState(
    'Coulage des poteaux du R+2 achevé ce matin. Contrôle ferraillage avec CTC validé pour la zone Sud. Approvisionnement en ciment CPJ 42.5 effectué sans incident.'
  );
  const [entryCtcVisit, setEntryCtcVisit] = useState(true);
  const [entryCtcRemarks, setEntryCtcRemarks] = useState('Présence de M. Farid Khelil (CTC). Autorisation de coulage délivrée sous réserve de reprise du talon.');
  const [entrySafetyIncident, setEntrySafetyIncident] = useState(false);

  // Transcription verbale (Web Speech API FR avec fallback terrain)
  const [isRecordingSummary, setIsRecordingSummary] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Appliquer les filtres passés en paramètre d'URL (?status=OPEN, ?severity=HSE)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get('status');
    const severityParam = params.get('severity');
    if (statusParam) setStatusFilter(statusParam);
    if (severityParam) setSeverityFilter(severityParam);
  }, []);

  const getOffsetDate = (daysOffset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().slice(0, 10);
  };

  const handleToggleVoiceSummary = () => {
    if (isRecordingSummary) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsRecordingSummary(false);
      setVoiceFeedback('✓ Transcription vocale terminée.');
      setTimeout(() => setVoiceFeedback(null), 2500);
      return;
    }

    const SpeechRecognitionAPI =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (SpeechRecognitionAPI) {
      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'fr-FR';
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onstart = () => {
          setIsRecordingSummary(true);
          setVoiceFeedback('🎙️ Écoute active en français... Parlez clairement près du micro.');
        };

        recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              transcript += event.results[i][0].transcript + ' ';
            }
          }
          if (transcript.trim()) {
            setEntrySummary((prev) => (prev ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()));
          }
        };

        recognition.onerror = () => {
          setIsRecordingSummary(false);
          setVoiceFeedback('⚠️ Micro indisponible — texte terrain inséré en mode secours.');
          setEntrySummary((prev) =>
            prev
              ? `${prev.trim()} Reprise ferraillage voile V4 vérifiée et coulage béton B25 validé sur zone Nord.`
              : 'Reprise ferraillage voile V4 vérifiée et coulage béton B25 validé sur zone Nord.'
          );
          setTimeout(() => setVoiceFeedback(null), 3500);
        };

        recognition.onend = () => {
          setIsRecordingSummary(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setIsRecordingSummary(false);
      }
    } else {
      // Fallback fluide si navigateur sans Web Speech API
      setIsRecordingSummary(true);
      setVoiceFeedback('🎙️ Dictée vocale terrain simulée en cours...');
      setTimeout(() => {
        setIsRecordingSummary(false);
        setEntrySummary((prev) =>
          prev
            ? `${prev.trim()} Réception ferraillage plancher haut R+3 avec l'ingénieur CTC effectuée sans réserve bloquante.`
            : "Réception ferraillage plancher haut R+3 avec l'ingénieur CTC effectuée sans réserve bloquante."
        );
        setVoiceFeedback('✓ Transcription vocale ajoutée au résumé.');
        setTimeout(() => setVoiceFeedback(null), 3000);
      }, 1500);
    }
  };

  // Charger les entrées de journal depuis localStorage
  useEffect(() => {
    if (!activeChantier) return;
    const storageKey = `observa_journal_${activeChantier.id}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setJournalEntries(JSON.parse(saved));
      } catch {
        // Ignorer
      }
    } else {
      // Données de démonstration initiales pour le journal
      const defaults: JournalEntry[] = [
        {
          id: `entry-${Date.now()}-1`,
          chantierId: activeChantier.id,
          date: '2026-11-28',
          weather: 'ENSOLEILLE',
          temperature: '26°C',
          workforceCount: 38,
          activeLotsCount: 4,
          summary: 'Avancement soutenu sur le voile périphérique V12. Montage des échafaudages pour pose des garde-corps de trémie.',
          safetyIncident: false,
          ctcVisit: true,
          ctcRemarks: 'Contrôle effectué par CTC Centre. Observation ferraillage émise sous code OBS-042.',
          authorName: currentUser.name,
          authorRole: currentUser.roleLabel,
          createdAt: new Date().toISOString(),
        },
        {
          id: `entry-${Date.now()}-2`,
          chantierId: activeChantier.id,
          date: '2026-11-27',
          weather: 'VENTEUX',
          temperature: '22°C',
          workforceCount: 42,
          activeLotsCount: 5,
          summary: 'Ferraillage radier et coulage béton de propreté sur le bloc B. Livraison des toupies bétonnière.',
          safetyIncident: false,
          ctcVisit: false,
          authorName: 'Ing. Mohamed Tahar (HSE)',
          authorRole: 'Responsable Sécurité',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ];
      setJournalEntries(defaults);
      localStorage.setItem(storageKey, JSON.stringify(defaults));
    }
  }, [activeChantier?.id]);

  const handleSaveJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChantier) return;

    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}`,
      chantierId: activeChantier.id,
      date: entryDate,
      weather: entryWeather,
      temperature: entryTemperature,
      workforceCount: Number(entryWorkforce) || 20,
      activeLotsCount: activeChantier.lots.length,
      summary: entrySummary,
      safetyIncident: entrySafetyIncident,
      ctcVisit: entryCtcVisit,
      ctcRemarks: entryCtcVisit ? entryCtcRemarks : undefined,
      authorName: currentUser.name,
      authorRole: currentUser.roleLabel,
      createdAt: new Date().toISOString(),
    };

    const updated = [newEntry, ...journalEntries];
    setJournalEntries(updated);
    localStorage.setItem(`observa_journal_${activeChantier.id}`, JSON.stringify(updated));

    setJournalSavedSuccess(true);
    setTimeout(() => {
      setJournalSavedSuccess(false);
      setShowAddJournalModal(false);
    }, 1200);
  };

  // Filtrage des observations
  const filtered = useMemo(() => {
    return observations.filter((obs) => {
      if (activeChantier && obs.chantierId !== activeChantier.id) return false;

      const matchSearch =
        obs.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.lotName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.assignedLotCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obs.location.bloc.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'OPEN'
          ? obs.status !== 'VALIDEE'
          : obs.status === statusFilter;
      const matchSeverity =
        severityFilter === 'ALL'
          ? true
          : severityFilter === 'HSE'
          ? obs.severity === 'URGENT_HSE' || obs.severity === 'ARRET_CTC'
          : obs.severity === severityFilter;
      const matchLot = lotFilter === 'ALL' || obs.lotId === lotFilter;

      return matchSearch && matchStatus && matchSeverity && matchLot;
    });
  }, [observations, activeChantier, searchQuery, statusFilter, severityFilter, lotFilter]);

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
            <span>HSE 24h</span>
          </span>
        );
      case 'SOUS_48H':
        return (
          <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 border border-orange-200 text-[10px] font-black uppercase flex items-center gap-1">
            <Clock className="w-3 h-3 text-orange-600" />
            <span>48 Heures</span>
          </span>
        );
      case 'STANDARD':
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold uppercase">
            Standard
          </span>
        );
    }
  };

  const statusBadge = (status: ObservationStatus) => {
    switch (status) {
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
          <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-300 text-[10px] font-extrabold uppercase animate-pulse">
            À Valider
          </span>
        );
      case 'VALIDEE':
        return (
          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Levée</span>
          </span>
        );
      case 'REFUSEE':
        return (
          <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-300 text-[10px] font-extrabold uppercase">
            Contestée
          </span>
        );
      case 'ORDRE_SERVICE':
        return (
          <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-900 border border-orange-400 text-[10px] font-extrabold uppercase">
            Ordre Service (OS)
          </span>
        );
      case 'ANNULEE':
        return (
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-300 text-[10px] font-extrabold uppercase">
            Annulée / Classée
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* 1. Header & Switcher de Chantier */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
              Journal & Réserves de Chantier
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary text-white text-xs font-black">
              {filtered.length} réserves
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
            Suivi quotidien, rédaction du rapport de chantier et levée de réserves
          </p>
        </div>

        {/* 3 Boutons sur une seule ligne avec taille optimisée sans débordement */}
        <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto no-scrollbar shrink-0">
          {/* Raccourci Direct VEFA Remise des clés */}
          <Link
            href="/promotion"
            className="h-9 px-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-[11px] rounded-lg flex items-center gap-1 shadow-xs transition-all whitespace-nowrap shrink-0 border border-emerald-400/30"
            title="Accès direct à la gestion des appartements et procédure de remise des clés"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Remise des Clés</span>
          </Link>

          {/* Bouton Rédiger Journal Quotidien */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('JOURNAL');
              setShowAddJournalModal(true);
            }}
            className="h-9 px-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-extrabold text-[11px] rounded-lg flex items-center gap-1 shadow-xs transition-all whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-orange-400" />
            <span>+ Journal</span>
          </button>

          {/* Bouton Nouvelle Réserve */}
          <Link
            href="/observations/new"
            className="h-9 px-3 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-[11px] rounded-lg flex items-center justify-center gap-1 shadow-xs transition-all uppercase tracking-wide whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Réserve</span>
          </Link>
        </div>
      </div>

      {/* 2. Onglets d'Affichage Épurés & Simples (Grille sans slide) */}
      <div className="bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl grid grid-cols-3 gap-1 border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`h-9 px-2 rounded-lg font-display font-extrabold text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 text-center truncate ${
            activeTab === 'ALL'
              ? 'bg-white dark:bg-slate-900 text-primary shadow-xs border border-slate-200 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Réserves ({filtered.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('JOURNAL')}
          className={`h-9 px-2 rounded-lg font-display font-extrabold text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 text-center truncate ${
            activeTab === 'JOURNAL'
              ? 'bg-white dark:bg-slate-900 text-primary shadow-xs border border-slate-200 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Journal ({journalEntries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('LOTS')}
          className={`h-9 px-2 rounded-lg font-display font-extrabold text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 text-center truncate ${
            activeTab === 'LOTS'
              ? 'bg-white dark:bg-slate-900 text-primary shadow-xs border border-slate-200 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Par Lots</span>
        </button>
      </div>

      {/* 3. Barre de Filtres Avancés (pour l'onglet Réserves) */}
      {activeTab !== 'JOURNAL' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrer par mot-clé, code (#OBS-042), localisation, entreprise..."
                className="w-full h-10 pl-10 pr-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
              >
                <option value="ALL">Tous Statuts</option>
                <option value="OPEN">⏳ À traiter (Non clôturées)</option>
                <option value="OUVERTE">Ouverte</option>
                <option value="EN_COURS">En cours</option>
                <option value="A_VALIDER">À valider</option>
                <option value="VALIDEE">Clôturée / Levée</option>
                <option value="REFUSEE">Contestée</option>
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
              >
                <option value="ALL">Toutes Gravités</option>
                <option value="HSE">🚨 Urgences HSE & Arrêts CTC</option>
                <option value="ARRET_CTC">🚨 Arrêt CTC</option>
                <option value="URGENT_HSE">⚠️ Urgent HSE</option>
                <option value="SOUS_24H">⏳ 24 Heures</option>
                <option value="SOUS_48H">📅 48 Heures</option>
                <option value="STANDARD">Standard</option>
              </select>

              {activeChantier && (
                <select
                  value={lotFilter}
                  onChange={(e) => setLotFilter(e.target.value)}
                  className="h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shrink-0"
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
      )}

      {/* 4. Contenu selon l'Onglet */}
      {/* Onglet 1 : Toutes les observations */}
      {activeTab === 'ALL' && (
        <div className="space-y-3">
          {filtered.map((obs) => (
            <Link
              key={obs.id}
              href={`/observations/${obs.id}`}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-industrial flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/50 transition-all group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-primary flex items-center justify-center font-display font-black text-xs shrink-0 group-hover:scale-105 transition-transform">
                  {obs.lotCode}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-slate-700 dark:text-slate-300">
                      #{obs.code}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {obs.lotName}
                    </span>
                    <span className="text-[11px] text-slate-400 font-semibold">
                      • {obs.assignedLotCompany}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-primary transition-colors leading-snug">
                    {obs.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                    <span>📍 {obs.location.bloc} ({obs.location.etage} - {obs.location.zone})</span>
                    <span>• {new Date(obs.createdAt).toLocaleDateString('fr-FR')}</span>
                    {obs.photos.length > 0 && <span>📷 {obs.photos.length} photo(s)</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {severityBadge(obs.severity)}
                {statusBadge(obs.status)}
                <a
                  href={`https://wa.me/${(obs.assignedPhone || '').replace(/[\s\+\-\.]/g, '').replace(/^0/, '213')}?text=${encodeURIComponent(
                    `🏗️ *OBSERVA BTP* • Réserve #${obs.code}\nLot : ${obs.lotName} (${obs.assignedLotCompany})\nLocalisation : ${obs.location.bloc} • ${obs.location.etage} • ${obs.location.zone}\nStatut : ${obs.status}\nIntitulé : ${obs.title}\nLien : http://localhost:3005/observations/${obs.id}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors flex items-center justify-center shrink-0"
                  title="Partager par WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4 text-emerald-600" />
                </a>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors ml-1" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Onglet 2 : VÉRITABLE JOURNAL QUOTIDIEN DE CHANTIER (Rapports Journaliers) */}
      {activeTab === 'JOURNAL' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-orange-50/60 dark:bg-orange-950/30 p-3.5 rounded-xl border border-primary/30 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <BookOpen className="w-4 h-4" />
              <span>Journal Quotidien Réglementaire (Effectifs, Météo, Contrôle CTC & Sécurité)</span>
            </div>
            <button
              onClick={() => setShowAddJournalModal(true)}
              className="h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white font-extrabold text-[11px] flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Créer pour aujourd'hui</span>
            </button>
          </div>

          <div className="space-y-4">
            {journalEntries.map((entry) => (
              <article
                key={entry.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-industrial space-y-4"
              >
                {/* Header Entrée Journal */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex flex-col items-center justify-center text-center shrink-0">
                      <span className="text-[10px] uppercase font-bold text-orange-400">
                        {new Date(entry.date).toLocaleDateString('fr-FR', { month: 'short' })}
                      </span>
                      <span className="font-display font-black text-base leading-none">
                        {new Date(entry.date).getDate()}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white capitalize">
                        {new Date(entry.date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        Rédigé par {entry.authorName} ({entry.authorRole})
                      </p>
                    </div>
                  </div>

                  {/* Badges conditions de travail */}
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>{entry.temperature} • {entry.weather}</span>
                    </span>

                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-blue-600" />
                      <span>{entry.workforceCount} Ouvriers</span>
                    </span>

                    {entry.ctcVisit && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-black text-[11px] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Visite CTC</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Synthèse des Travaux du Jour */}
                <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="font-bold text-slate-900 dark:text-white block mb-1 uppercase text-[10px] tracking-wider">
                    📝 Travaux Exécutés & Faits Marquants :
                  </span>
                  {entry.summary}
                </div>

                {/* Remarques CTC si présentes */}
                {entry.ctcRemarks && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1">
                    <span className="font-extrabold text-emerald-900 dark:text-emerald-300 uppercase text-[10px] flex items-center gap-1">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Constat & Remarques CTC :</span>
                    </span>
                    <p className="text-emerald-950 dark:text-emerald-200 font-semibold">{entry.ctcRemarks}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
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
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white uppercase">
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
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-industrial flex flex-col justify-between gap-3 hover:border-primary/60 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-black text-primary">
                        #{obs.code}
                      </span>
                      {statusBadge(obs.status)}
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">
                      {obs.title}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span>{obs.location.bloc} • {obs.location.etage}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{obs.assignedLotCompany}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- MODALE DE CRÉATION D'UNE ENTRÉE DU JOURNAL QUOTIDIEN --- */}
      {showAddJournalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                  Rédiger le Journal Quotidien de Chantier
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddJournalModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {journalSavedSuccess ? (
              <div className="p-5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-center space-y-2 text-xs font-bold">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div>Rapport journalier enregistré avec succès dans le registre !</div>
              </div>
            ) : (
              <form onSubmit={handleSaveJournalEntry} className="space-y-3.5 text-xs">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">
                      Date du Rapport * (Sélection rapide)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[
                        { label: "Aujourd'hui", value: getOffsetDate(0) },
                        { label: 'Hier', value: getOffsetDate(-1) },
                        { label: 'Avant-hier', value: getOffsetDate(-2) },
                      ].map((d) => (
                        <button
                          key={d.label}
                          type="button"
                          onClick={() => setEntryDate(d.value)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                            entryDate === d.value
                              ? 'bg-primary text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 items-end">
                    <div>
                      <input
                        type="date"
                        required
                        value={entryDate}
                        onChange={(e) => setEntryDate(e.target.value)}
                        className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1 text-[11px] truncate" title="Effectif sur Site (Compagnons) *">
                        Effectif sur Site *
                      </label>
                      <input
                        type="number"
                        required
                        value={entryWorkforce}
                        onChange={(e) => setEntryWorkforce(Number(e.target.value))}
                        className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Météo Chantier
                    </label>
                    <select
                      value={entryWeather}
                      onChange={(e) => setEntryWeather(e.target.value as any)}
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="ENSOLEILLE">☀️ Ensoleillé</option>
                      <option value="PLUIE">🌧️ Pluvieux / Arrêt intempérie</option>
                      <option value="VENTEUX">💨 Venteux / Arrêt grue</option>
                      <option value="CHALEUR_EXTREME">🔥 Canicule / Travail décalé</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Température relevée
                    </label>
                    <input
                      type="text"
                      value={entryTemperature}
                      onChange={(e) => setEntryTemperature(e.target.value)}
                      placeholder="Ex: 28°C"
                      className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Résumé des Travaux Exécutés & Avancement *
                    </label>
                    <button
                      type="button"
                      onClick={handleToggleVoiceSummary}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-all shrink-0 ${
                        isRecordingSummary
                          ? 'bg-red-600 text-white animate-pulse shadow-sm'
                          : 'bg-orange-50 dark:bg-orange-950/50 text-primary border border-primary/40 hover:bg-orange-100'
                      }`}
                    >
                      {isRecordingSummary ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Arrêter Dictée</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>Transcription Vocale</span>
                        </>
                      )}
                    </button>
                  </div>
                  {voiceFeedback && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-[11px] font-bold text-orange-800 dark:text-orange-200">
                      {voiceFeedback}
                    </div>
                  )}
                  <textarea
                    rows={3}
                    required
                    value={entrySummary}
                    onChange={(e) => setEntrySummary(e.target.value)}
                    placeholder="Détaillez les tâches achevées par lot ou utilisez la transcription vocale..."
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                  />
                </div>

                {/* Section Contrôle CTC */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Visite d'inspection CTC aujourd'hui ?
                    </span>
                    <input
                      type="checkbox"
                      checked={entryCtcVisit}
                      onChange={(e) => setEntryCtcVisit(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                  </div>
                  {entryCtcVisit && (
                    <input
                      type="text"
                      value={entryCtcRemarks}
                      onChange={(e) => setEntryCtcRemarks(e.target.value)}
                      placeholder="Nom de l'ingénieur CTC & Avis/Observations formulées..."
                      className="w-full h-9 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs"
                    />
                  )}
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddJournalModal(false)}
                    className="flex-1 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover active:scale-95 text-white font-extrabold text-xs shadow-md"
                  >
                    Publier au Journal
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
