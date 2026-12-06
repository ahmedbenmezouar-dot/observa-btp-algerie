'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { compressImage } from '../../../lib/image-utils';
import { addToOfflineQueue } from '../../../lib/storage';
import { Observation, ObservationSeverity, PhotoRecord } from '../../../types';
import PhotoMarkupModal from '../../../components/PhotoMarkupModal';
import { TEMPLATES_BY_LOT, QuickTemplateItem } from '../../../lib/quick-templates';
import {
  Camera,
  Mic,
  MicOff,
  AlertOctagon,
  Clock,
  MapPin,
  Check,
  X,
  Upload,
  Layers,
  ArrowLeft,
  Building,
  Send,
  WifiOff,
  Sparkles,
  FileText,
  Paperclip,
  Edit3,
  Building2,
  ChevronDown,
} from 'lucide-react';

function NewObservationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    activeChantier,
    chantiers,
    currentUser,
    addObservation,
    isOffline,
    switchChantier,
  } = useApp();

  const chantierIdParam = searchParams.get('chantierId');
  const [currentChantierId, setCurrentChantierId] = useState<string>(
    chantierIdParam || activeChantier?.id || chantiers[0]?.id || ''
  );

  const targetChantier =
    chantiers.find((c) => c.id === currentChantierId) || activeChantier || chantiers[0];

  // État du formulaire
  const [selectedLotId, setSelectedLotId] = useState<string>(
    targetChantier?.lots[0]?.id || ''
  );

  useEffect(() => {
    if (targetChantier && targetChantier.lots.length > 0) {
      setSelectedLotId(targetChantier.lots[0].id);
    }
  }, [targetChantier?.id]);

  // Mode spécial Promotion Immobilière
  const isChantierPromotion = targetChantier?.programmeType === 'PROMOTION_PRIVEE';
  const [selectedAppartement, setSelectedAppartement] = useState<string>('');
  const [selectedZonePromotion, setSelectedZonePromotion] = useState<string>('LOGEMENT'); // 'LOGEMENT' | 'PARTIES_COMMUNES' | 'EXTERIEUR'

  // Liste des appartements connus (chargés depuis le localStorage ou déduits)
  const [availableLogements, setAvailableLogements] = useState<{ numero: string; bloc: string; etage: number; type: string }[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('observa_promotion_logements');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAvailableLogements(parsed.map((l: any) => ({
              numero: l.numero,
              bloc: l.bloc,
              etage: l.etage,
              type: l.type,
            })));
          }
        } catch {
          // Ignorer
        }
      }
    }
  }, []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bloc, setBloc] = useState('Bâtiment B');
  const [etage, setEtage] = useState('R+2');
  const [zone, setZone] = useState('Voile périphérique V12');
  const [repere, setRepere] = useState('Axe 4-C / Poteau P8');
  const [severity, setSeverity] = useState<ObservationSeverity>('ARRET_CTC');

  // Plan PDF
  const [planPdfFile, setPlanPdfFile] = useState<string | null>(null);
  const [planPdfName, setPlanPdfName] = useState<string>('');
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Photos & Annotation
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // État de la modale d'annotation photo
  const [annotatingPhotoIndex, setAnnotatingPhotoIndex] = useState<number | null>(null);

  // Dictée vocale
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNoteDuration, setVoiceNoteDuration] = useState<string>('');

  const selectedLot = targetChantier?.lots.find((l) => l.id === selectedLotId);

  // --- FILTRAGE INTELLIGENT DES MODÈLES SELON LE LOT SÉLECTIONNÉ & LA PHOTO ---
  const dynamicQuickTemplates = React.useMemo(() => {
    if (!selectedLot) return TEMPLATES_BY_LOT.slice(0, 4);

    const lotText = `${selectedLot.name} ${selectedLot.code}`.toLowerCase();
    
    // Trouver les modèles correspondants au corps d'état
    const matched = TEMPLATES_BY_LOT.filter((tmpl) => {
      if (tmpl.lotKeywords.includes('*')) return true; // Modèles transversaux (HSE)
      return tmpl.lotKeywords.some((kw) => lotText.includes(kw));
    });

    return matched.length > 0 ? matched : TEMPLATES_BY_LOT.slice(0, 4);
  }, [selectedLot?.id, selectedLot?.name]);

  // Gestion des photos & compression
  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsCompressing(true);
    try {
      const file = files[0];
      const { dataUrl, originalSize, compressedSize } = await compressImage(file);

      const newPhoto: PhotoRecord = {
        id: `photo-${Date.now()}`,
        url: dataUrl,
        timestamp: new Date().toISOString(),
        authorName: currentUser.name,
        caption: `Photo terrain prise à ${new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        })}`,
      };

      setPhotos((prev) => [...prev, newPhoto]);
      const savedPercent = Math.round(
        ((originalSize - compressedSize) / originalSize) * 100
      );
      setCompressionStats(
        `Compressée : ${Math.round(compressedSize / 1024)} Ko au lieu de ${Math.round(
          originalSize / 1024
        )} Ko (-${savedPercent}%)`
      );
    } catch (err) {
      console.error('Erreur compression image', err);
    } finally {
      setIsCompressing(false);
    }
  };

  // Remplacer la photo par la version annotée
  const handleSaveAnnotatedPhoto = (annotatedDataUrl: string) => {
    if (annotatingPhotoIndex === null) return;
    setPhotos((prev) => {
      const copy = [...prev];
      copy[annotatingPhotoIndex] = {
        ...copy[annotatingPhotoIndex],
        url: annotatedDataUrl,
        caption: `${copy[annotatingPhotoIndex].caption} (Annotée sur plan)`,
      };
      return copy;
    });
    setAnnotatingPhotoIndex(null);
  };

  // Attacher un plan PDF
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPlanPdfName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPlanPdfFile(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Dictée vocale
  const handleToggleVoiceMemo = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    if (
      typeof window !== 'undefined' &&
      ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
    ) {
      try {
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'fr-FR';
        recognition.continuous = false;
        recognition.interimResults = false;

        setIsRecording(true);

        recognition.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          setDescription((prev) => (prev ? `${prev} ${text}` : text));
          setIsRecording(false);
          setVoiceNoteDuration('0:18');
        };

        recognition.onerror = () => {
          simulateVoiceMemo();
        };

        recognition.start();
      } catch {
        simulateVoiceMemo();
      }
    } else {
      simulateVoiceMemo();
    }
  };

  const simulateVoiceMemo = () => {
    setIsRecording(true);
    setTimeout(() => {
      const sampleText =
        'Arrêt coulage immédiat sur le voile V12. L’espacement des armatures ne respecte pas le plan visé. Prière d’ajouter les barres manquantes avant demain 12h pour nouveau contrôle CTC.';
      setDescription((prev) => (prev ? `${prev} ${sampleText}` : sampleText));
      setIsRecording(false);
      setVoiceNoteDuration('0:24');
    }, 1800);
  };

  // Soumission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Veuillez indiquer un titre ou sélectionner un modèle rapide.');
      return;
    }

    const obsCode = `OBS-${Date.now().toString().slice(-4)}`;
    const newObs: Observation = {
      id: `obs-${Date.now()}`,
      code: obsCode,
      chantierId: targetChantier.id,
      lotId: selectedLotId || targetChantier.lots[0]?.id || 'lot-01',
      lotName: selectedLot?.name || 'Gros Œuvre & Béton Armé',
      lotCode: selectedLot?.code || '01',
      title: title.trim(),
      description: description.trim() || 'Observation technique constatée sur le terrain.',
      location: {
        bloc,
        etage,
        zone,
        repere,
        planPdfName: planPdfName || undefined,
        planPdfUrl: planPdfFile || undefined,
      },
      severity,
      status: 'OUVERTE',
      createdById: currentUser.id,
      createdByName: currentUser.name,
      createdByRole: currentUser.role,
      createdByCompany: currentUser.company,
      assignedLotCompany: selectedLot?.companyName || 'SARL BTP El Moustakbal',
      assignedContactName: selectedLot?.managerName || 'Karim Mansouri',
      assignedPhone: selectedLot?.managerPhone || '+213 661 88 99 00',
      deadlineDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photos:
        photos.length > 0
          ? photos
          : [
              {
                id: `p-${Date.now()}`,
                url: 'https://images.unsplash.com/photo-1541888946425-d0fbb1861593?auto=format&fit=crop&w=800&q=80',
                caption: 'Photo du constat initial de non-conformité',
                timestamp: new Date().toISOString(),
                authorName: currentUser.name,
              },
            ],
      actions: [
        {
          id: `act-${Date.now()}`,
          observationId: `obs-${Date.now()}`,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          authorCompany: currentUser.company,
          type: 'CREATION',
          timestamp: new Date().toISOString(),
          comment: `Créée depuis le terrain (${
            isOffline ? 'Enregistrement Hors-Ligne' : 'Connecté Mobilis'
          })`,
        },
      ],
      isOfflineSyncPending: isOffline,
    };

    if (isOffline) {
      addToOfflineQueue('CREATE_OBSERVATION', newObs);
    }

    addObservation(newObs);
    router.push(`/observations/${newObs.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto pb-28 space-y-5 animate-fadeIn">
      {/* Header Fiche avec NOM DU CHANTIER PROÉMINENT */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-extrabold text-xl text-slate-900 dark:text-white leading-tight">
                Nouvelle Réserve Terrain
              </h1>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Saisie mobile rapide pour le BTP algérien
              </span>
            </div>
          </div>

          {isOffline && (
            <span className="px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[10px] font-extrabold flex items-center gap-1">
              <WifiOff className="w-3.5 h-3.5" />
              <span>File Locale</span>
            </span>
          )}
        </div>

        {/* SÉLECTEUR & NOM DU CHANTIER EN ÉVIDENCE */}
        <div className="flex items-center gap-2.5 p-2.5 bg-orange-50/70 dark:bg-orange-950/30 border-2 border-primary/40 rounded-xl">
          <Building2 className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-[9px] uppercase font-extrabold tracking-wider text-slate-500 dark:text-slate-400 block">
              Chantier concerné par cette réserve :
            </span>
            <select
              value={currentChantierId}
              onChange={(e) => {
                const newId = e.target.value;
                setCurrentChantierId(newId);
                switchChantier(newId);
              }}
              className="w-full bg-transparent font-display font-extrabold text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer truncate"
            >
              {chantiers.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold">
                  🏗️ {c.name} — Wilaya {c.wilayaNumber} ({c.wilaya})
                </option>
              ))}
            </select>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 pointer-events-none" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Sélection Directe du Lot */}
        <section className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <span>1. Choisir le Corps d’État / Lot</span>
            </span>
            <span className="text-[10px] font-extrabold bg-orange-100 dark:bg-orange-950/60 text-primary px-2 py-0.5 rounded uppercase">
              Requis
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {targetChantier?.lots.map((lot) => {
              const isSelected = selectedLotId === lot.id;
              return (
                <button
                  type="button"
                  key={lot.id}
                  onClick={() => setSelectedLotId(lot.id)}
                  className={`w-full min-h-[58px] p-3 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all ${
                    isSelected
                      ? 'border-primary bg-orange-50/70 dark:bg-orange-950/40 shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-display font-black text-sm shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-primary text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {lot.code}
                    </span>
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                        {lot.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold truncate">
                        {lot.companyName} • {lot.managerName}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Constat Photo & Dictée Vocale avec ANNOTATION */}
        <section className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary" />
              <span>2. Constat Photo & Dictée Vocale</span>
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              Gants friendly
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Bouton Caméra Terrain */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[76px] p-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 active:scale-95 text-white flex flex-col items-center justify-center gap-1.5 shadow-md transition-all text-center"
            >
              <Camera className="w-7 h-7 text-orange-400" />
              <span className="font-display font-extrabold text-xs uppercase tracking-wide">
                {isCompressing ? 'Compression...' : 'Prendre Photo'}
              </span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoCapture}
              accept="image/*"
              capture="environment"
              className="hidden"
            />

            {/* Bouton Dictée Vocale */}
            <button
              type="button"
              onClick={handleToggleVoiceMemo}
              className={`min-h-[76px] p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 text-center ${
                isRecording
                  ? 'bg-red-50 border-red-500 text-red-600 animate-pulse'
                  : 'bg-orange-50/70 dark:bg-orange-950/30 border-primary text-slate-900 dark:text-white hover:bg-orange-100'
              }`}
            >
              {isRecording ? (
                <MicOff className="w-7 h-7 text-red-600" />
              ) : (
                <Mic className="w-7 h-7 text-primary" />
              )}
              <span className="font-display font-extrabold text-xs uppercase tracking-wide">
                {isRecording ? 'Enregistrement...' : 'Dictée Vocale DZ'}
              </span>
            </button>
          </div>

          {compressionStats && (
            <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{compressionStats}</span>
            </div>
          )}

          {/* Miniatures des photos capturées avec BOUTON ANNOTER (Cercles rouges / flèches) */}
          {photos.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                Photos capturées (cliquez sur "Annoter" pour tracer un cercle ou une flèche) :
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, idx) => (
                  <div
                    key={p.id}
                    className="relative rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 shadow-sm group bg-slate-100 dark:bg-slate-800"
                  >
                    <div className="aspect-square w-full">
                      <img
                        src={p.url}
                        alt="Photo réserve"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Bouton Annoter Photo */}
                    <div className="p-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setAnnotatingPhotoIndex(idx)}
                        className="flex-1 h-8 px-2 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 text-red-700 dark:text-red-300 font-extrabold text-[10px] rounded-lg border border-red-200 dark:border-red-800 flex items-center justify-center gap-1 transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Annoter</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-slate-500 transition-colors"
                        title="Supprimer la photo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 3. Modèles Rapides Adaptés au Lot Sélectionné & Conseils Photo */}
        <section className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Modèles Rapides Dédiés : <span className="text-primary">{selectedLot?.name}</span></span>
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded font-extrabold uppercase">
              Lié au lot choisi
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Ces modèles sont calculés spécifiquement pour le lot <strong className="text-slate-700 dark:text-slate-300">{selectedLot?.name}</strong>. Cliquez pour pré-remplir la réserve et recevoir les conseils de cadrage photo :
          </p>

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
            {dynamicQuickTemplates.map((tmpl) => (
              <button
                type="button"
                key={tmpl.id}
                onClick={() => {
                  setTitle(tmpl.title);
                  setDescription(tmpl.desc);
                  setSeverity(tmpl.sev);
                }}
                className="shrink-0 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-orange-50 dark:hover:bg-orange-950/30 border border-slate-200 dark:border-slate-700 text-left max-w-[260px] text-xs transition-all active:scale-95 group space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                    tmpl.sev === 'ARRET_CTC'
                      ? 'bg-red-100 text-red-700'
                      : tmpl.sev === 'URGENT_HSE'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {tmpl.sev.replace('_', ' ')}
                  </span>
                </div>
                <div className="font-extrabold text-slate-900 dark:text-white group-hover:text-primary truncate">
                  {tmpl.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {tmpl.desc}
                </div>
                {tmpl.photoSuggestion && (
                  <div className="pt-1 border-t border-slate-200 dark:border-slate-700/60 text-[10px] text-primary font-bold flex items-center gap-1">
                    <span>📷 Conseil photo :</span>
                    <span className="truncate">{tmpl.photoSuggestion}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* 4. Degré d'Urgence / Délai CTC */}
        <section className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>3. Délai de Levée & Urgence CTC</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400">
              Échéance
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setSeverity('ARRET_CTC')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'ARRET_CTC'
                  ? 'border-red-600 bg-red-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <AlertOctagon className="w-5 h-5 mb-1 text-red-200" />
              <span className="font-extrabold text-xs uppercase">Arrêt CTC</span>
              <span className="text-[10px] opacity-80">Immédiat</span>
            </button>

            <button
              type="button"
              onClick={() => setSeverity('URGENT_HSE')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'URGENT_HSE'
                  ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <AlertOctagon className="w-5 h-5 mb-1 text-orange-200" />
              <span className="font-extrabold text-xs uppercase">Sécurité HSE</span>
              <span className="text-[10px] opacity-80">Sous 24h</span>
            </button>

            <button
              type="button"
              onClick={() => setSeverity('SOUS_48H')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'SOUS_48H'
                  ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-5 h-5 mb-1 text-amber-200" />
              <span className="font-extrabold text-xs uppercase">48 Heures</span>
              <span className="text-[10px] opacity-80">Reprise</span>
            </button>

            <button
              type="button"
              onClick={() => setSeverity('STANDARD')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'STANDARD'
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-5 h-5 mb-1 text-blue-200" />
              <span className="font-extrabold text-xs uppercase">Standard</span>
              <span className="text-[10px] opacity-80">Fin de lot</span>
            </button>
          </div>
        </section>

        {/* 5. Localisation, Titre & ATTACHEMENT DU PLAN PDF */}
        <section className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>4. Localisation, Plan PDF & Descriptif</span>
            </span>
            {isChantierPromotion && (
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[10px] uppercase">
                Mode Promotion Immobilière
              </span>
            )}
          </div>

          {/* SÉLECTEUR SPÉCIAL POUR LES CHANTIERS DE PROMOTION IMMOBILIÈRE */}
          {isChantierPromotion ? (
            <div className="p-3.5 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-xl space-y-3">
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200 block">
                  Type d'emplacement dans la Résidence :
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedZonePromotion('LOGEMENT');
                      setZone('Séjour / Logement');
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center sm:flex-col gap-1.5 text-center transition-all ${
                      selectedZonePromotion === 'LOGEMENT'
                        ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/50'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-50/70'
                    }`}
                  >
                    <span className="text-base leading-none">🏢</span>
                    <span>Appartement (Logement)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedZonePromotion('PARTIES_COMMUNES');
                      setSelectedAppartement('');
                      setZone('Hall / Cage d’escalier');
                      setRepere('Parties Communes');
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center sm:flex-col gap-1.5 text-center transition-all ${
                      selectedZonePromotion === 'PARTIES_COMMUNES'
                        ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/50'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-50/70'
                    }`}
                  >
                    <span className="text-base leading-none">🚶</span>
                    <span>Parties Communes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedZonePromotion('EXTERIEUR');
                      setSelectedAppartement('');
                      setZone('Façades / Aménagements Extérieurs');
                      setRepere('Extérieur / Voirie');
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center sm:flex-col gap-1.5 text-center transition-all ${
                      selectedZonePromotion === 'EXTERIEUR'
                        ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/50'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-50/70'
                    }`}
                  >
                    <span className="text-base leading-none">🌳</span>
                    <span>Extérieurs & Voirie</span>
                  </button>
                </div>
              </div>

              {selectedZonePromotion === 'LOGEMENT' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div className="sm:col-span-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Choisir l'Appartement Référencé *
                    </label>
                    <select
                      value={selectedAppartement}
                      onChange={(e) => {
                        const num = e.target.value;
                        setSelectedAppartement(num);
                        const found = availableLogements.find((l) => l.numero === num);
                        if (found) {
                          setBloc(found.bloc);
                          setEtage(`Étage ${found.etage}`);
                          setRepere(`Appt ${found.numero} (${found.type})`);
                        }
                      }}
                      className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 rounded-lg text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Sélectionner l'Appt --</option>
                      {availableLogements.length > 0 ? (
                        availableLogements.map((log) => (
                          <option key={log.numero} value={log.numero}>
                            {log.numero} • {log.bloc} (Étage {log.etage} • {log.type})
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="A101">A101 • Bloc A (Étage 1 • F3)</option>
                          <option value="A102">A102 • Bloc A (Étage 1 • F4)</option>
                          <option value="A201">A201 • Bloc A (Étage 2 • F4)</option>
                          <option value="B101">B101 • Bloc B (Étage 1 • F3)</option>
                          <option value="B201">B201 • Bloc B (Étage 2 • F4)</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Pièce concernée
                    </label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="Hall d'Entrée">Hall d'Entrée</option>
                      <option value="Salon / Séjour">Salon / Séjour</option>
                      <option value="Cuisine & Séchoir">Cuisine & Séchoir</option>
                      <option value="Chambre Principale">Chambre Principale</option>
                      <option value="Chambre 2">Chambre 2</option>
                      <option value="Salle de Bain">Salle de Bain</option>
                      <option value="Sanitaires / WC">Sanitaires / WC</option>
                      <option value="Balcon / Terrasse">Balcon / Terrasse</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Bâtiment & Étage (Auto)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${bloc || 'Bloc A'} • ${etage || 'Étage 1'}`}
                      className="w-full h-10 px-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 font-bold"
                    />
                  </div>
                </div>
              )}

              {selectedZonePromotion === 'PARTIES_COMMUNES' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Équipement / Zone
                    </label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 rounded-lg font-semibold"
                    >
                      <option value="Hall d'Accueil Principal">Hall d'Accueil Principal</option>
                      <option value="Cage d'Escalier & Paliers">Cage d'Escalier & Paliers</option>
                      <option value="Ascenseurs & Machinerie">Ascenseurs & Machinerie</option>
                      <option value="Bâche à Eau & Surpresseur">Bâche à Eau & Surpresseur</option>
                      <option value="Groupe Électrogène ATS">Groupe Électrogène ATS</option>
                      <option value="Parking Sous-sol (S-1 / S-2)">Parking Sous-sol (S-1 / S-2)</option>
                      <option value="Locaux Techniques / Sonelgaz">Locaux Techniques / Sonelgaz</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Bâtiment / Bloc</label>
                    <input
                      type="text"
                      value={bloc}
                      onChange={(e) => setBloc(e.target.value)}
                      placeholder="Ex: Bloc A ou Sous-sol"
                      className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Étage / Niveau</label>
                    <input
                      type="text"
                      value={etage}
                      onChange={(e) => setEtage(e.target.value)}
                      placeholder="Ex: RDC, S-1, Toiture"
                      className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
              )}

              {selectedZonePromotion === 'EXTERIEUR' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Zone Extérieure</label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg font-semibold"
                    >
                      <option value="Façades Extérieures & Peinture">Façades Extérieures & Peinture</option>
                      <option value="Espaces Verts & Arrosage">Espaces Verts & Arrosage</option>
                      <option value="Clôture, Portails & Guérite">Clôture, Portails & Guérite</option>
                      <option value="Voirie, Enrobé & Trottoirs">Voirie, Enrobé & Trottoirs</option>
                      <option value="Éclairage Public Extérieur">Éclairage Public Extérieur</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Repère Plan / Axe</label>
                    <input
                      type="text"
                      value={repere}
                      onChange={(e) => setRepere(e.target.value)}
                      placeholder="Ex: Façade Nord, Entrée Résidence"
                      className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Bâtiment / Bloc
                </label>
                <input
                  type="text"
                  value={bloc}
                  onChange={(e) => setBloc(e.target.value)}
                  placeholder="Ex: Bâtiment B"
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Étage / Niveau
                </label>
                <input
                  type="text"
                  value={etage}
                  onChange={(e) => setEtage(e.target.value)}
                  placeholder="Ex: R+2, Sous-sol"
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Zone / Pièce
                </label>
                <input
                  type="text"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="Ex: Voile V12, Cage escalier"
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Repère Plan / Axe
                </label>
                <input
                  type="text"
                  value={repere}
                  onChange={(e) => setRepere(e.target.value)}
                  placeholder="Ex: Axe 4-C / Poteau P8"
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
                />
              </div>
            </div>
          )}

          {/* --- NOUVEAUTÉ : ATTACHEMENT DU PLAN PDF --- */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                <FileText className="w-4 h-4 text-primary" />
                <span>Plan d’Architecte / BET (Format PDF)</span>
              </label>
              <input
                type="file"
                ref={pdfInputRef}
                accept="application/pdf"
                onChange={handlePdfUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                className="h-8 px-3 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Paperclip className="w-3.5 h-3.5 text-orange-400" />
                <span>{planPdfName ? 'Changer Plan' : '+ Ajouter Plan PDF'}</span>
              </button>
            </div>

            {planPdfName ? (
              <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs">
                <div className="flex items-center gap-2 truncate">
                  <div className="w-7 h-7 rounded bg-red-100 text-red-600 flex items-center justify-center font-bold text-[10px]">
                    PDF
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white truncate">
                    {planPdfName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPlanPdfName('');
                    setPlanPdfFile(null);
                  }}
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Optionnel : joignez l’extrait du plan de coffrage, ferraillage ou réseau pour localiser exactement la non-conformité.
              </p>
            )}
          </div>

          <div className="pt-2">
            <label className="font-bold text-xs text-slate-700 dark:text-slate-300 block mb-1">
              Titre court de l'observation *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Non-conformité ferraillage voile V12..."
              className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary font-bold text-sm"
            />
          </div>

          <div>
            <label className="font-bold text-xs text-slate-700 dark:text-slate-300 block mb-1">
              Instructions & Détails techniques
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Précisez les mesures constatées, les actions requises et les références de plans..."
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold leading-relaxed"
            />
          </div>
        </section>

        {/* Barre d'Action Fixe Basse */}
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col items-center">
          <div className="w-full max-w-2xl">
            <button
              type="submit"
              className="w-full h-14 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-base rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-transform uppercase tracking-wider"
            >
              <Send className="w-5 h-5" />
              <span>PUBLIER OBSERVATION</span>
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold text-center mt-1.5">
              {isOffline
                ? 'Mode hors-ligne actif • Mise en attente locale sécurisée'
                : `Notifie immédiatement le responsable ${selectedLot?.companyName || 'de lot'}`}
            </p>
          </div>
        </div>
      </form>

      {/* MODALE D'ANNOTATION DE LA PHOTO */}
      {annotatingPhotoIndex !== null && photos[annotatingPhotoIndex] && (
        <PhotoMarkupModal
          photoUrl={photos[annotatingPhotoIndex].url}
          onSave={handleSaveAnnotatedPhoto}
          onClose={() => setAnnotatingPhotoIndex(null)}
        />
      )}
    </div>
  );
}

export default function NewObservationPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs font-bold text-slate-500">
          Chargement du formulaire observation...
        </div>
      }
    >
      <NewObservationContent />
    </Suspense>
  );
}
