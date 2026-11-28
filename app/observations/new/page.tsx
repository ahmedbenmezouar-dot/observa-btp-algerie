'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { compressImage } from '../../../lib/image-utils';
import { addToOfflineQueue } from '../../../lib/storage';
import { Observation, ObservationSeverity, PhotoRecord } from '../../../types';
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
  } = useApp();

  const chantierIdParam = searchParams.get('chantierId');
  const targetChantier =
    chantiers.find((c) => c.id === chantierIdParam) || activeChantier || chantiers[0];

  // État du formulaire
  const [selectedLotId, setSelectedLotId] = useState<string>(
    targetChantier?.lots[0]?.id || ''
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bloc, setBloc] = useState('Bâtiment B');
  const [etage, setEtage] = useState('R+2');
  const [zone, setZone] = useState('Voile périphérique V12');
  const [repere, setRepere] = useState('Axe 4-C / Poteau P8');
  const [severity, setSeverity] = useState<ObservationSeverity>('ARRET_CTC');

  // Photos
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dictée vocale
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNoteDuration, setVoiceNoteDuration] = useState<string>('');

  // Suggestions rapides pour le terrain
  const quickTemplates = [
    {
      title: 'Écartement ferraillage non conforme au plan BET Ind. C',
      desc: 'Mesure relevée à 22 cm au lieu de 15 cm. Risque pour le ferraillage de traction.',
      sev: 'ARRET_CTC' as ObservationSeverity,
    },
    {
      title: 'Absence de protection antichute sur trémie',
      desc: 'Trémie non couverte sans lisses rigides ni plinthes d’arrêt. Risque mortel.',
      sev: 'URGENT_HSE' as ObservationSeverity,
    },
    {
      title: 'Fourreaux électriques non obturés / traversée d’eau',
      desc: 'Infiltration d’eau sous tableau TGBT général. Nécessite calfeutrement coupe-feu.',
      sev: 'SOUS_24H' as ObservationSeverity,
    },
    {
      title: 'Nid de cailloux important au pied de poteau',
      desc: 'Reprise urgente au mortier de résine structural R4 avant poursuite du coulage.',
      sev: 'SOUS_48H' as ObservationSeverity,
    },
  ];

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

  // Dictée vocale avec support Web Speech API ou mémos tactiques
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

  const selectedLot = targetChantier?.lots.find((l) => l.id === selectedLotId);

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
    <div className="max-w-2xl mx-auto pb-24 space-y-5 animate-fadeIn">
      {/* Header Fiche Rapide */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl text-slate-900 leading-tight">
              Nouvelle Réserve Terrain
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {targetChantier?.name} • Wilaya {targetChantier?.wilayaNumber}
              </span>
            </div>
          </div>
        </div>

        {isOffline && (
          <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold flex items-center gap-1">
            <WifiOff className="w-3.5 h-3.5" />
            <span>File Locale</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Sélection Directe du Lot (Boutons Géants pour gants de chantier) */}
        <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <span>1. Choisir le Corps d’État / Lot</span>
            </span>
            <span className="text-[10px] font-extrabold bg-orange-100 text-primary px-2 py-0.5 rounded uppercase">
              Requis
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {targetChantier?.lots.map((lot) => {
              const isSelected = selectedLotId === lot.id;
              return (
                <button
                  type="button"
                  key={lot.id}
                  onClick={() => setSelectedLotId(lot.id)}
                  className={`min-h-[58px] p-3 rounded-xl border-2 text-left flex items-center justify-between transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'border-primary bg-orange-50/60 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-lg flex items-center justify-center font-display font-extrabold text-base shrink-0 ${
                        isSelected
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {lot.code}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-slate-900 truncate">
                        {lot.name}
                      </div>
                      <div className="text-xs text-slate-500 font-semibold truncate">
                        {lot.companyName} • {lot.managerName}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 font-black" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Constat Rapide (Photo Caméra + Dictée Vocale) */}
        <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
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
              className="min-h-[76px] p-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-95 text-white flex flex-col items-center justify-center gap-1.5 shadow-md transition-all text-center"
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
                  : 'bg-orange-50 border-primary text-slate-900 hover:bg-orange-100'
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
            <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{compressionStats}</span>
            </div>
          )}

          {/* Miniatures des photos capturées */}
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {photos.map((p, idx) => (
                <div
                  key={p.id}
                  className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-xs group"
                >
                  <img
                    src={p.url}
                    alt="Photo réserve"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Modèles Rapides de Réserves Terrain (1-Click) */}
        <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Modèles Rapides Fréquents</span>
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              Gain de temps
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {quickTemplates.map((tmpl, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => {
                  setTitle(tmpl.title);
                  setDescription(tmpl.desc);
                  setSeverity(tmpl.sev);
                }}
                className="shrink-0 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left max-w-[240px] text-xs transition-all active:scale-95"
              >
                <div className="font-extrabold text-slate-900 truncate">
                  {tmpl.title}
                </div>
                <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                  {tmpl.desc}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Degré d'Urgence / Délai CTC */}
        <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>3. Délai de Levée & Urgence CTC</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400">
              Échéance
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Arrêt CTC */}
            <button
              type="button"
              onClick={() => setSeverity('ARRET_CTC')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'ARRET_CTC'
                  ? 'border-red-600 bg-red-600 text-white shadow-sm'
                  : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
              }`}
            >
              <AlertOctagon className="w-5 h-5 mb-1" />
              <span className="font-extrabold text-xs uppercase">Arrêt CTC</span>
              <span className="text-[10px] opacity-80">Immédiat</span>
            </button>

            {/* HSE */}
            <button
              type="button"
              onClick={() => setSeverity('URGENT_HSE')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'URGENT_HSE'
                  ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                  : 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100'
              }`}
            >
              <Clock className="w-5 h-5 mb-1" />
              <span className="font-extrabold text-xs uppercase">Sécurité HSE</span>
              <span className="text-[10px] opacity-80">Sous 24h</span>
            </button>

            {/* 48H */}
            <button
              type="button"
              onClick={() => setSeverity('SOUS_48H')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'SOUS_48H'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-5 h-5 mb-1" />
              <span className="font-extrabold text-xs uppercase">48 Heures</span>
              <span className="text-[10px] opacity-80">Reprise</span>
            </button>

            {/* Standard */}
            <button
              type="button"
              onClick={() => setSeverity('STANDARD')}
              className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                severity === 'STANDARD'
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-5 h-5 mb-1" />
              <span className="font-extrabold text-xs uppercase">Standard</span>
              <span className="text-[10px] opacity-80">Fin de lot</span>
            </button>
          </div>
        </section>

        {/* 5. Localisation & Description */}
        <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-industrial space-y-3">
          <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span>4. Localisation & Descriptif</span>
          </span>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Bâtiment / Bloc
              </label>
              <input
                type="text"
                value={bloc}
                onChange={(e) => setBloc(e.target.value)}
                placeholder="Ex: Bâtiment B"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Étage / Niveau
              </label>
              <input
                type="text"
                value={etage}
                onChange={(e) => setEtage(e.target.value)}
                placeholder="Ex: R+2, Sous-sol"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Zone / Pièce
              </label>
              <input
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="Ex: Voile V12, Cage escalier"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Repère Plan / Axe
              </label>
              <input
                type="text"
                value={repere}
                onChange={(e) => setRepere(e.target.value)}
                placeholder="Ex: Axe 4-C / Poteau P8"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary font-semibold"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="font-bold text-xs text-slate-700 block mb-1">
              Titre court de l'observation *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Non-conformité ferraillage voile V12..."
              className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary font-bold text-sm"
            />
          </div>

          <div>
            <label className="font-bold text-xs text-slate-700 block mb-1">
              Instructions & Détails techniques
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Précisez les mesures constatées, les actions requises et les références de plans..."
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold leading-relaxed"
            />
          </div>
        </section>

        {/* Barre d'Action Fixe Basse (Dock tactique) */}
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl flex flex-col items-center">
          <div className="w-full max-w-2xl">
            <button
              type="submit"
              className="w-full h-14 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-base rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-transform uppercase tracking-wider"
            >
              <Send className="w-5 h-5" />
              <span>PUBLIER OBSERVATION</span>
            </button>
            <p className="text-[11px] text-slate-500 font-semibold text-center mt-1.5">
              {isOffline
                ? 'Mode hors-ligne actif • Mise en attente locale sécurisée'
                : `Notifie immédiatement le responsable ${selectedLot?.companyName || 'de lot'}`}
            </p>
          </div>
        </div>
      </form>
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

