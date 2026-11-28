'use client';

import React, { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { compressImage } from '../../../lib/image-utils';
import {
  ObservationStatus,
  ObservationSeverity,
  ActionHistory,
  PhotoRecord,
} from '../../../types';
import {
  ArrowLeft,
  AlertOctagon,
  Clock,
  CheckCircle2,
  XCircle,
  Camera,
  MapPin,
  Building,
  User,
  Send,
  MessageSquare,
  ShieldAlert,
  FileText,
  FileCheck,
  AlertTriangle,
  ZoomIn,
  Check,
  X,
  Sparkles,
} from 'lucide-react';

export default function ObservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const obsId = params.id as string;

  const {
    observations,
    updateObservation,
    currentUser,
    activeChantier,
    setIsRoleModalOpen,
  } = useApp();

  const observation = observations.find((o) => o.id === obsId);

  // Modales
  const [isRefusalModalOpen, setIsRefusalModalOpen] = useState(false);
  const [refusalReason, setRefusalReason] = useState(
    'Ce lot n’est pas sous la responsabilité de notre entreprise'
  );
  const [isMoeModalOpen, setIsMoeModalOpen] = useState(false);
  const [moeDecision, setMoeDecision] = useState<'VALIDER' | 'MAINTENIR' | 'OS' | 'DEROGATION'>('VALIDER');
  const [moeInstruction, setMoeInstruction] = useState('');
  const [moeDeadline, setMoeDeadline] = useState('48h');

  // Photo de levée
  const [isUploadingResolution, setIsUploadingResolution] = useState(false);
  const resolutionInputRef = useRef<HTMLInputElement>(null);

  // Commentaire libre
  const [commentText, setCommentText] = useState('');

  // Zoom photo
  const [activePhotoZoom, setActivePhotoZoom] = useState<string | null>(null);

  if (!observation) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-4 max-w-lg mx-auto">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="font-display font-bold text-lg text-slate-900">
          Observation introuvable
        </h2>
        <p className="text-xs text-slate-500">
          Cette fiche d’observation n’existe pas ou a été déplacée.
        </p>
        <button
          onClick={() => router.push('/observations')}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Retour aux observations
        </button>
      </div>
    );
  }

  // --- ACTIONS EXÉCUTANT / SOUS-TRAITANT ---
  const handleContractorAccept = () => {
    const newAction: ActionHistory = {
      id: `act-${Date.now()}`,
      observationId: observation.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorCompany: currentUser.company,
      type: 'ACCEPTATION',
      timestamp: new Date().toISOString(),
      comment: 'Prise en charge acceptée par l’équipe terrain. Travaux en cours.',
    };

    const updated = {
      ...observation,
      status: 'EN_COURS' as ObservationStatus,
      updatedAt: new Date().toISOString(),
      actions: [...observation.actions, newAction],
    };

    updateObservation(updated);
  };

  const handleContractorFinish = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingResolution(true);
    try {
      const { dataUrl } = await compressImage(file);
      const resolutionPhoto: PhotoRecord = {
        id: `photo-res-${Date.now()}`,
        url: dataUrl,
        caption: `Photo de levée de réserve soumise par ${currentUser.name}`,
        timestamp: new Date().toISOString(),
        authorName: currentUser.name,
        isResolution: true,
      };

      const newAction: ActionHistory = {
        id: `act-${Date.now()}`,
        observationId: observation.id,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        authorCompany: currentUser.company,
        type: 'SOUMISSION_LEVEE',
        timestamp: new Date().toISOString(),
        comment: 'Travaux de levée achevés avec preuve photographique. Soumis pour visa MOE/CTC.',
        photoUrl: dataUrl,
      };

      const updated = {
        ...observation,
        status: 'A_VALIDER' as ObservationStatus,
        updatedAt: new Date().toISOString(),
        photos: [...observation.photos, resolutionPhoto],
        actions: [...observation.actions, newAction],
      };

      updateObservation(updated);
    } catch (err) {
      console.error('Erreur compression photo levée', err);
    } finally {
      setIsUploadingResolution(false);
    }
  };

  const handleContractorRefuse = () => {
    const newAction: ActionHistory = {
      id: `act-${Date.now()}`,
      observationId: observation.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorCompany: currentUser.company,
      type: 'REFUS_CONTESTATION',
      timestamp: new Date().toISOString(),
      comment: `Contestation / Blocage : ${refusalReason}`,
    };

    const updated = {
      ...observation,
      status: 'REFUSEE' as ObservationStatus,
      updatedAt: new Date().toISOString(),
      actions: [...observation.actions, newAction],
    };

    updateObservation(updated);
    setIsRefusalModalOpen(false);
  };

  // --- ACTIONS DÉCISION MOE ---
  const handleMoeSubmitDecision = () => {
    let nextStatus: ObservationStatus = observation.status;
    let commentMsg = '';

    if (moeDecision === 'VALIDER') {
      nextStatus = 'VALIDEE';
      commentMsg = `Levée de réserve validée et clôturée par la Maîtrise d’Œuvre. ${moeInstruction || 'Conforme aux prescriptions.'}`;
    } else if (moeDecision === 'MAINTENIR') {
      nextStatus = 'EN_COURS';
      commentMsg = `Réserve maintenue. Reprise sous ${moeDeadline} imposée. Consigne : ${moeInstruction || 'Travail non satisfaisant à reprendre.'}`;
    } else if (moeDecision === 'OS') {
      nextStatus = 'ORDRE_SERVICE';
      commentMsg = `Émission d’un Ordre de Service (OS) exécutoire avec mise en demeure et pénalités. Note : ${moeInstruction}`;
    } else if (moeDecision === 'DEROGATION') {
      nextStatus = 'VALIDEE';
      commentMsg = `Dérogation technique exceptionnelle accordée après avis BET. Réserve clôturée avec tolérance. ${moeInstruction}`;
    }

    const newAction: ActionHistory = {
      id: `act-${Date.now()}`,
      observationId: observation.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorCompany: currentUser.company,
      type:
        moeDecision === 'VALIDER'
          ? 'VALIDATION_MOE'
          : moeDecision === 'DEROGATION'
          ? 'DEROGATION'
          : moeDecision === 'OS'
          ? 'ORDRE_SERVICE'
          : 'COMMENTAIRE',
      timestamp: new Date().toISOString(),
      comment: commentMsg,
      deadline: moeDeadline,
    };

    const updated = {
      ...observation,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      actions: [...observation.actions, newAction],
    };

    updateObservation(updated);
    setIsMoeModalOpen(false);
    setMoeInstruction('');
  };

  // Ajout commentaire libre
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newAction: ActionHistory = {
      id: `act-${Date.now()}`,
      observationId: observation.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorCompany: currentUser.company,
      type: 'COMMENTAIRE',
      timestamp: new Date().toISOString(),
      comment: commentText.trim(),
    };

    const updated = {
      ...observation,
      updatedAt: new Date().toISOString(),
      actions: [...observation.actions, newAction],
    };

    updateObservation(updated);
    setCommentText('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 animate-fadeIn">
      {/* 1. Header Navigation */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-extrabold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux réserves</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRoleModalOpen(true)}
            className="text-[11px] font-bold text-primary bg-orange-50 border border-orange-200 px-2.5 py-1.5 rounded-lg"
          >
            Vue en tant que : <span className="font-extrabold">{currentUser.role}</span> (Changer)
          </button>
        </div>
      </div>

      {/* 2. Observation Header Card */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-2xl font-black text-primary tracking-tight">
                #{observation.code}
              </span>
              {observation.severity === 'ARRET_CTC' && (
                <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-extrabold text-xs uppercase flex items-center gap-1.5 animate-pulse">
                  <AlertOctagon className="w-4 h-4" />
                  <span>Arrêt CTC Immédiat</span>
                </span>
              )}
              {observation.severity === 'URGENT_HSE' && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-extrabold text-xs uppercase flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Urgent HSE</span>
                </span>
              )}
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-black uppercase">
                {observation.status}
              </span>
            </div>
            <div className="text-[11px] font-extrabold uppercase text-amber-700 tracking-wider">
              LOT {observation.lotCode} • {observation.lotName}
            </div>
            <h1 className="font-display font-extrabold text-xl text-slate-900 leading-tight mt-1">
              {observation.title}
            </h1>
          </div>
        </div>

        {/* Localisation Métadonnées */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Bâtiment / Bloc
            </span>
            <span className="font-extrabold text-slate-800 truncate block">
              {observation.location.bloc}
            </span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Niveau / Étage
            </span>
            <span className="font-extrabold text-slate-800 truncate block">
              {observation.location.etage}
            </span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Zone / Local
            </span>
            <span className="font-extrabold text-slate-800 truncate block">
              {observation.location.zone}
            </span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Repère Plan
            </span>
            <span className="font-extrabold text-slate-800 truncate block">
              {observation.location.repere || 'Non précisé'}
            </span>
          </div>
        </div>

        {/* Entreprise Assignée & Contact */}
        <div className="p-3.5 bg-orange-50/70 border border-orange-200 rounded-xl flex items-center justify-between gap-3 text-xs">
          <div>
            <div className="text-[10px] uppercase font-extrabold text-orange-900">
              Entreprise Responsable
            </div>
            <div className="font-extrabold text-slate-900 text-sm">
              {observation.assignedLotCompany}
            </div>
            <div className="text-slate-600 font-semibold">
              Contact : {observation.assignedContactName} ({observation.assignedPhone})
            </div>
          </div>
          <a
            href={`tel:${observation.assignedPhone}`}
            className="h-10 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
          >
            Appeler
          </a>
        </div>

        {/* Descriptif technique */}
        <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <span className="font-bold text-slate-900 block mb-1">
            Constat Technique :
          </span>
          {observation.description}
        </div>
      </section>

      {/* 3. Galerie Photos avec Annotations */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900">
              Preuves Visuelles ({observation.photos.length})
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-semibold">
            Cliquez pour agrandir
          </span>
        </div>

        {/* Photo principale */}
        {observation.photos.length > 0 && (
          <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 group">
            <img
              src={observation.photos[0].url}
              alt="Photo de réserve"
              className="w-full h-full object-cover"
            />
            {observation.photos[0].pinCoordinates && (
              <div
                className="absolute flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${observation.photos[0].pinCoordinates.x}%`,
                  top: `${observation.photos[0].pinCoordinates.y}%`,
                }}
              >
                <span className="absolute inline-flex h-10 w-10 rounded-full bg-red-600 opacity-50 animate-ping" />
                <div className="relative w-8 h-8 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-white shadow-lg font-bold text-xs">
                  !
                </div>
                <div className="absolute top-10 whitespace-nowrap bg-slate-900/90 text-white text-[10px] font-extrabold px-2 py-0.5 rounded shadow">
                  {observation.photos[0].pinCoordinates.label}
                </div>
              </div>
            )}

            <button
              onClick={() => setActivePhotoZoom(observation.photos[0].url)}
              className="absolute bottom-3 right-3 p-2 bg-slate-900/80 text-white rounded-lg backdrop-blur-xs hover:bg-slate-900 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Miniatures supplémentaires */}
        {observation.photos.length > 1 && (
          <div className="grid grid-cols-4 gap-2 pt-1">
            {observation.photos.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setActivePhotoZoom(p.url)}
                className="relative aspect-square rounded-lg overflow-hidden border-2 border-slate-200 hover:border-primary transition-all text-left"
              >
                <img
                  src={p.url}
                  alt="Miniature"
                  className="w-full h-full object-cover"
                />
                {p.isResolution && (
                  <span className="absolute bottom-1 left-1 right-1 px-1 py-0.5 bg-emerald-600 text-white text-[9px] font-black rounded uppercase text-center">
                    Levée
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 4. BARRE D'ACTIONS EXÉCUTANT / SOUS-TRAITANT */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900 uppercase tracking-tight">
              Actions Exécutant & Entreprise
            </h2>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            Sous-traitant
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Accepter */}
          <button
            onClick={handleContractorAccept}
            disabled={observation.status === 'EN_COURS' || observation.status === 'VALIDEE'}
            className="min-h-[56px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 active:scale-[0.98] text-white font-display font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>ACCEPTER PRISE EN CHARGE</span>
          </button>

          {/* Terminé + Photo de levée */}
          <button
            onClick={() => resolutionInputRef.current?.click()}
            disabled={observation.status === 'VALIDEE'}
            className="min-h-[56px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-[0.98] text-white font-display font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <Camera className="w-5 h-5 text-blue-200" />
            <span>
              {isUploadingResolution ? 'Chargement...' : 'TERMINÉ + PHOTO LEVÉE'}
            </span>
          </button>
          <input
            type="file"
            ref={resolutionInputRef}
            onChange={handleContractorFinish}
            accept="image/*"
            className="hidden"
          />

          {/* Refuser / Bloqué */}
          <button
            onClick={() => setIsRefusalModalOpen(true)}
            disabled={observation.status === 'VALIDEE' || observation.status === 'REFUSEE'}
            className="min-h-[56px] px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 active:scale-[0.98] text-white font-display font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <XCircle className="w-5 h-5" />
            <span>REFUSER / BLOQUÉ</span>
          </button>
        </div>
      </section>

      {/* 5. BARRE DE DÉCISION MOE / CONTRÔLE CTC */}
      <section className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl space-y-4 border border-slate-800">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary text-white text-[10px] font-black uppercase">
              Arbitrage
            </span>
            <h2 className="font-display font-extrabold text-base text-white uppercase tracking-tight">
              Décision Maîtrise d’Œuvre (MOE) & CTC
            </h2>
          </div>
          <button
            onClick={() => setIsMoeModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold active:scale-95 transition-all shadow-md"
          >
            Trancher / Décider
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <button
            onClick={() => {
              setMoeDecision('VALIDER');
              setIsMoeModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-800/80 hover:bg-emerald-950/60 border border-slate-700 text-left transition-all"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1" />
            <div className="font-extrabold text-white">Valider & Clôturer</div>
            <div className="text-[10px] text-slate-400">Levée conforme</div>
          </button>

          <button
            onClick={() => {
              setMoeDecision('MAINTENIR');
              setIsMoeModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-800/80 hover:bg-red-950/60 border border-slate-700 text-left transition-all"
          >
            <Clock className="w-5 h-5 text-amber-400 mb-1" />
            <div className="font-extrabold text-white">Maintenir Réserve</div>
            <div className="text-[10px] text-slate-400">Reprise sous 48h</div>
          </button>

          <button
            onClick={() => {
              setMoeDecision('OS');
              setIsMoeModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-800/80 hover:bg-orange-950/60 border border-slate-700 text-left transition-all"
          >
            <FileText className="w-5 h-5 text-orange-400 mb-1" />
            <div className="font-extrabold text-white">Émettre un OS</div>
            <div className="text-[10px] text-slate-400">Ordre de Service</div>
          </button>

          <button
            onClick={() => {
              setMoeDecision('DEROGATION');
              setIsMoeModalOpen(true);
            }}
            className="p-3 rounded-xl bg-slate-800/80 hover:bg-blue-950/60 border border-slate-700 text-left transition-all"
          >
            <FileCheck className="w-5 h-5 text-blue-400 mb-1" />
            <div className="font-extrabold text-white">Dérogation BET</div>
            <div className="text-[10px] text-slate-400">Tolérance admise</div>
          </button>
        </div>
      </section>

      {/* 6. Fil de Discussion & Audit Trail Chronologique */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h2 className="font-display font-extrabold text-base text-slate-900">
            Historique Chronologique & Échanges ({observation.actions.length})
          </h2>
        </div>

        {/* Timeline des actions */}
        <div className="space-y-4 pl-2 border-l-2 border-slate-200 ml-3">
          {observation.actions.map((act) => (
            <div key={act.id} className="relative pl-6 space-y-1">
              <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-primary border-2 border-white shadow-xs" />
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900">
                  {act.authorName} ({act.authorRole}) • {act.authorCompany}
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date(act.timestamp).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="font-bold text-primary mr-1">
                  [{act.type}] :
                </span>
                {act.comment || 'Action enregistrée.'}
              </div>
              {act.photoUrl && (
                <div className="w-24 h-24 rounded-lg overflow-hidden border border-slate-200 mt-2">
                  <img
                    src={act.photoUrl}
                    alt="Preuve"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input d'ajout de note */}
        <form onSubmit={handleAddComment} className="pt-3 flex gap-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Ajouter une remarque technique, une précision ou une consigne..."
            className="flex-1 h-11 px-3.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Envoyer</span>
          </button>
        </form>
      </section>

      {/* --- MODALE DE CONTESTATION / REFUS --- */}
      {isRefusalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-extrabold text-base text-slate-900">
                  Motif de Refus / Blocage
                </h3>
              </div>
              <button
                onClick={() => setIsRefusalModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Le refus d’une réserve de sécurité ou CTC est consigné dans le journal et notifié à la MOE.
            </p>

            <div className="space-y-2 text-xs">
              {[
                'Ce lot n’est pas sous la responsabilité de notre entreprise',
                'Zone inaccessible / danger grave pour nos ouvriers',
                'Attente plan modificatif BET visé par le CTC',
                'Matériel ou commande bloquée en douane / approvisionnement',
              ].map((reason) => (
                <label
                  key={reason}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="refusal_reason"
                    checked={refusalReason === reason}
                    onChange={() => setRefusalReason(reason)}
                    className="accent-red-600"
                  />
                  <span className="font-semibold text-slate-800">{reason}</span>
                </label>
              ))}
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => setIsRefusalModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Annuler
              </button>
              <button
                onClick={handleContractorRefuse}
                className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs"
              >
                Confirmer Refus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE DÉCISION EXÉCUTOIRE MOE --- */}
      {isMoeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-primary text-white text-[10px] font-black uppercase">
                  MOE
                </span>
                <h3 className="font-display font-extrabold text-lg text-slate-900">
                  Formulaire de Décision Exécutoire
                </h3>
              </div>
              <button
                onClick={() => setIsMoeModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Choix de décision */}
            <div className="space-y-2">
              <label className="font-extrabold text-xs text-slate-700 uppercase">
                1. Décision Tranchée :
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setMoeDecision('VALIDER')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    moeDecision === 'VALIDER'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-1" />
                  <div>Valider & Clôturer</div>
                </button>

                <button
                  type="button"
                  onClick={() => setMoeDecision('MAINTENIR')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    moeDecision === 'MAINTENIR'
                      ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <Clock className="w-4 h-4 text-amber-600 mb-1" />
                  <div>Maintenir Réserve</div>
                </button>

                <button
                  type="button"
                  onClick={() => setMoeDecision('OS')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    moeDecision === 'OS'
                      ? 'border-orange-600 bg-orange-50 text-orange-900 font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <FileText className="w-4 h-4 text-orange-600 mb-1" />
                  <div>Émettre un OS</div>
                </button>

                <button
                  type="button"
                  onClick={() => setMoeDecision('DEROGATION')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    moeDecision === 'DEROGATION'
                      ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <FileCheck className="w-4 h-4 text-blue-600 mb-1" />
                  <div>Dérogation BET</div>
                </button>
              </div>
            </div>

            {/* Délai imposé */}
            <div className="space-y-1.5">
              <label className="font-extrabold text-xs text-slate-700 uppercase">
                2. Délai Impératif Accordé :
              </label>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {['Immédiat', '24h', '48h', '7 jours'].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setMoeDeadline(d)}
                    className={`h-10 rounded-lg font-bold border transition-all ${
                      moeDeadline === d
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Consigne écrite */}
            <div className="space-y-1.5">
              <label className="font-extrabold text-xs text-slate-700 uppercase">
                3. Consigne Technique Exécutoire :
              </label>
              <textarea
                rows={3}
                value={moeInstruction}
                onChange={(e) => setMoeInstruction(e.target.value)}
                placeholder="Indiquez la prescription technique obligatoire, le visa du BET ou le délai de pénalité..."
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => setIsMoeModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Annuler
              </button>
              <button
                onClick={handleMoeSubmitDecision}
                className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs shadow-md"
              >
                Signer & Publier Décision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODALE ZOOM PHOTO --- */}
      {activePhotoZoom && (
        <div
          onClick={() => setActivePhotoZoom(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-pointer animate-fadeIn"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={activePhotoZoom}
              alt="Photo agrandie"
              className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl"
            />
            <button
              onClick={() => setActivePhotoZoom(null)}
              className="absolute top-2 right-2 p-2 bg-slate-900/80 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
