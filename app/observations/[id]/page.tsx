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
  Bell,
  Printer,
  ArrowRight,
  RefreshCw,
  UserCheck,
  Share2,
} from 'lucide-react';

const WhatsAppIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
  </svg>
);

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

  const defaultFallbackLots = [
    { id: 'lot-01', code: '01', name: 'Terrassement, Fondations & Béton Armé', companyName: 'SARL BTP El Moustakbal', managerName: 'Karim Mansouri', managerPhone: '+213 661 88 99 00' },
    { id: 'lot-02', code: '02', name: 'Maçonnerie, Briques & Cloisonnement', companyName: 'EURL Bat-Briques DZ', managerName: 'Farid Hamidi', managerPhone: '+213 550 11 22 33' },
    { id: 'lot-03', code: '03', name: 'Étanchéité Terrasses & Isolations', companyName: 'EURL Bat-Protect DZ', managerName: 'Samir Larbi', managerPhone: '+213 771 99 00 11' },
    { id: 'lot-04', code: '04', name: 'Électricité Courants Forts / Faibles', companyName: 'EURL Electro-Alger Câblage', managerName: 'Nabil Toumi', managerPhone: '+213 550 44 33 22' },
    { id: 'lot-05', code: '05', name: 'Plomberie Sanitaire, Évacuation & CVC', companyName: 'SARL Hydro-Fluides Algérie', managerName: 'Tariq Benali', managerPhone: '+213 660 77 11 22' },
    { id: 'lot-06', code: '06', name: 'Revêtements Sols & Murs (Faïence)', companyName: 'EURL Céramique Tipaza', managerName: 'Amine Kaci', managerPhone: '+213 662 33 44 55' },
    { id: 'lot-07', code: '07', name: 'Menuiserie Aluminium / PVC', companyName: 'SARL Vitr-Alu Mitidja', managerName: 'Yacine Belkacem', managerPhone: '+213 770 12 34 56' },
    { id: 'lot-08', code: '08', name: 'Voirie & Réseaux Divers (VRD)', companyName: 'SARL Aménagement VRD Centre', managerName: 'Mourad Cherif', managerPhone: '+213 555 88 77 66' },
  ];

  const allLots = (activeChantier?.lots && activeChantier.lots.length > 0)
    ? activeChantier.lots
    : defaultFallbackLots;

  // Modales
  const [isRefusalModalOpen, setIsRefusalModalOpen] = useState(false);
  const [refusalReason, setRefusalReason] = useState(
    'Ce lot n’est pas sous la responsabilité de notre entreprise'
  );
  const [isMoeModalOpen, setIsMoeModalOpen] = useState(false);
  const [moeDecision, setMoeDecision] = useState<'VALIDER' | 'MAINTENIR' | 'OS' | 'DEROGATION' | 'REASSIGNER' | 'ANNULER'>('VALIDER');
  const [selectedReassignLotId, setSelectedReassignLotId] = useState('');
  const [moeInstruction, setMoeInstruction] = useState('');
  const [moeDeadline, setMoeDeadline] = useState('48h');
  const [reminderSent, setReminderSent] = useState(false);

  const handleMoeSendReminder = () => {
    if (!observation) return;
    const newAction: ActionHistory = {
      id: `act-${Date.now()}`,
      observationId: observation.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorCompany: currentUser.company,
      type: 'RELANCE_MOE',
      timestamp: new Date().toISOString(),
      comment: `Rappel formel émis par ${currentUser.name} (${currentUser.roleLabel}) : Merci de respecter le délai d'intervention technique.`,
    };

    const updated = {
      ...observation,
      updatedAt: new Date().toISOString(),
      actions: [...observation.actions, newAction],
    };

    updateObservation(updated);
    setReminderSent(true);
    setTimeout(() => setReminderSent(false), 2500);
  };

  // Générateur de lien WhatsApp BTP
  const getWhatsAppUrl = (type: 'STANDARD' | 'RELANCE' | 'OS' | 'PV' = 'STANDARD') => {
    if (!observation) return '#';
    let phone = observation.assignedPhone || '';
    let cleaned = phone.replace(/[\s\+\-\.]/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '213' + cleaned.substring(1);
    } else if (!cleaned.startsWith('213') && cleaned.length === 9) {
      cleaned = '213' + cleaned;
    }

    let intro = '';
    if (type === 'RELANCE') {
      intro = `🚨 *RELANCE FORMELLE D'URGENCE CHANTIER*\n⚠️ *Merci de traiter cette réserve sans délai !*\n\n`;
    } else if (type === 'OS') {
      intro = `🛑 *ORDRE DE SERVICE EXÉCUTOIRE (OS)*\n⚖️ *Mise en demeure avec astreinte et pénalités de retard*\n\n`;
    } else if (type === 'PV') {
      intro = `✅ *PROCÈS-VERBAL DE LEVÉE DE RÉSERVE VALIDÉ*\n🏆 *Travaux certifiés conformes par la Maîtrise d’Œuvre (MOE) & CTC*\n\n`;
    } else {
      intro = `🏗️ *NOTIFICATION DE RÉSERVE CHANTIER BTP*\n\n`;
    }

    const currentUrl = typeof window !== 'undefined' ? window.location.href : `http://localhost:3005/observations/${observation.id}`;

    const message = `${intro}*Chantier :* ${activeChantier?.name || 'Chantier BTP Algérie'}
*Référence :* #${observation.code}
*Corps d'État :* ${observation.lotCode} - ${observation.lotName}
*Entreprise :* ${observation.assignedLotCompany}
*Responsable :* ${observation.assignedContactName} (${observation.assignedPhone})
*Localisation :* ${observation.location.bloc} • ${observation.location.etage} • ${observation.location.zone} ${observation.location.repere ? `(${observation.location.repere})` : ''}
*Gravité :* ${observation.severity}
*Statut :* ${observation.status}
*Délai contractuel :* ${observation.deadlineDate || 'Sous 48h'}

*Intitulé :*
${observation.title}

*Instructions techniques :*
${observation.description}

*Émis par :* ${observation.createdByName} (${observation.createdByCompany})
🔗 *Accès direct à la fiche & levée photo :*
${currentUrl}`;

    return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
  };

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
    let updatedLotInfo = {};

    if (moeDecision === 'VALIDER') {
      nextStatus = 'VALIDEE';
      commentMsg = `Levée de réserve validée et clôturée par la Maîtrise d’Œuvre. ${moeInstruction || 'Conforme aux prescriptions.'}`;
    } else if (moeDecision === 'MAINTENIR') {
      nextStatus = 'EN_COURS';
      commentMsg = `Réserve maintenue. Reprise sous ${moeDeadline} imposée. Consigne : ${moeInstruction || 'Travail non satisfaisant à reprendre.'}`;
    } else if (moeDecision === 'OS') {
      nextStatus = 'ORDRE_SERVICE';
      commentMsg = `Rejet de contestation : Ordre de Service (OS) exécutoire émis avec mise en demeure et pénalités de retard. Note : ${moeInstruction || 'Exécution immédiate imposée.'}`;
    } else if (moeDecision === 'DEROGATION') {
      nextStatus = 'VALIDEE';
      commentMsg = `Dérogation technique exceptionnelle accordée après avis BET. Réserve clôturée avec tolérance. ${moeInstruction}`;
    } else if (moeDecision === 'ANNULER') {
      nextStatus = 'ANNULEE';
      commentMsg = `Contestation acceptée par la Maîtrise d'Œuvre. Réserve annulée et classée sans suite (dégage la responsabilité du sous-traitant). Motif : ${moeInstruction || 'Constat caduc ou intervention hors lot.'}`;
    } else if (moeDecision === 'REASSIGNER') {
      const targetLot = allLots.find((l) => l.id === selectedReassignLotId) || allLots[0];
      if (targetLot) {
        nextStatus = 'OUVERTE';
        commentMsg = `Réserve réassignée au Lot ${targetLot.code} (${targetLot.name}) • Entreprise ${targetLot.companyName} suite à arbitrage MOE. Responsable : ${targetLot.managerName} (${targetLot.managerPhone}). Note : ${moeInstruction || 'Erreur d’imputation rectifiée.'}`;
        updatedLotInfo = {
          lotId: targetLot.id,
          lotCode: targetLot.code,
          lotName: targetLot.name,
          assignedLotCompany: targetLot.companyName,
          assignedContactName: targetLot.managerName,
          assignedPhone: targetLot.managerPhone,
        };
      }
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
          : moeDecision === 'REASSIGNER'
          ? 'REASSIGNATION'
          : moeDecision === 'ANNULER'
          ? 'ANNULATION'
          : 'COMMENTAIRE',
      timestamp: new Date().toISOString(),
      comment: commentMsg,
      deadline: moeDecision === 'OS' || moeDecision === 'MAINTENIR' ? moeDeadline : undefined,
    };

    const updated = {
      ...observation,
      ...updatedLotInfo,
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
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-extrabold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-xs whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Retour aux réserves</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* BOUTON WHATSAPP */}
          <a
            href={getWhatsAppUrl('STANDARD')}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-black text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 px-3 py-2 rounded-xl shadow-xs transition-all whitespace-nowrap shrink-0"
            title="Notifier le sous-traitant sur WhatsApp"
          >
            <WhatsAppIcon className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Envoyer WhatsApp</span>
          </a>

          <button
            onClick={() => setIsRoleModalOpen(true)}
            className="text-[11px] font-bold text-primary bg-orange-50 border border-orange-200 px-2.5 py-2 rounded-xl whitespace-nowrap"
          >
            Vue en tant que : <span className="font-extrabold">{currentUser.role}</span> (Changer)
          </button>
        </div>
      </div>

      {/* 2. Observation Header Card */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="min-w-0 w-full">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xl sm:text-2xl font-black text-primary tracking-tight whitespace-nowrap shrink-0">
                #{observation.code}
              </span>
              {observation.severity === 'ARRET_CTC' && (
                <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-extrabold text-xs uppercase flex items-center gap-1.5 animate-pulse whitespace-nowrap shrink-0">
                  <AlertOctagon className="w-4 h-4 shrink-0" />
                  <span>Arrêt CTC Immédiat</span>
                </span>
              )}
              {observation.severity === 'URGENT_HSE' && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-extrabold text-xs uppercase flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Urgent HSE</span>
                </span>
              )}
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-black uppercase whitespace-nowrap shrink-0">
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
        <div className="p-3.5 bg-orange-50/70 border border-orange-200 rounded-xl flex flex-col gap-3 text-xs">
          <div className="space-y-0.5 min-w-0">
            <div className="text-[10px] uppercase font-extrabold text-orange-900 whitespace-nowrap">
              Entreprise Responsable
            </div>
            <div className="font-extrabold text-slate-900 text-sm break-words">
              {observation.assignedLotCompany}
            </div>
            <div className="text-slate-600 font-semibold break-words">
              Contact : {observation.assignedContactName} ({observation.assignedPhone})
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-orange-200/70">
            <a
              href={`tel:${observation.assignedPhone}`}
              className="h-10 px-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all whitespace-nowrap"
            >
              Appeler
            </a>
            <a
              href={getWhatsAppUrl('STANDARD')}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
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

      {/* STEPPER DU CYCLE DE VIE DE LA RÉSERVE */}
      <section className="bg-white rounded-2xl p-4 border border-slate-200 shadow-industrial">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
            Cycle de vie & Avancement
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
            observation.status === 'VALIDEE'
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              : observation.status === 'A_VALIDER'
              ? 'bg-blue-100 text-blue-800 border border-blue-300 animate-pulse'
              : observation.status === 'EN_COURS'
              ? 'bg-amber-100 text-amber-800 border border-amber-300'
              : observation.status === 'REFUSEE'
              ? 'bg-red-100 text-red-800 border border-red-300'
              : observation.status === 'ANNULEE'
              ? 'bg-slate-200 text-slate-700 border border-slate-400'
              : 'bg-slate-100 text-slate-700 border border-slate-300'
          }`}>
            {observation.status === 'VALIDEE'
              ? '✓ Clôturée & Levée'
              : observation.status === 'A_VALIDER'
              ? '⏳ En Attente Visa MOE'
              : observation.status === 'EN_COURS'
              ? '⚡ Travaux en cours'
              : observation.status === 'REFUSEE'
              ? '⚠️ Contestée / Arbitrage'
              : observation.status === 'ORDRE_SERVICE'
              ? '🚨 Sous Ordre de Service'
              : observation.status === 'ANNULEE'
              ? '✕ Annulée / Sans suite'
              : '📢 Nouvelle Réserve Émise'}
          </span>
        </div>

        {/* Stepper visuel 4 étapes */}
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {/* Étape 1 : Émise */}
          <div className="space-y-1">
            <div className={`h-2 rounded-full transition-all ${
              observation.status !== 'REFUSEE' ? 'bg-primary' : 'bg-slate-300'
            }`} />
            <span className="block text-[10px] font-extrabold text-slate-800 uppercase">1. Émise</span>
            <span className="block text-[9px] text-slate-400">Constat MOE</span>
          </div>

          {/* Étape 2 : En cours */}
          <div className="space-y-1">
            <div className={`h-2 rounded-full transition-all ${
              observation.status === 'EN_COURS' || observation.status === 'ORDRE_SERVICE' || observation.status === 'A_VALIDER' || observation.status === 'VALIDEE'
                ? 'bg-amber-500'
                : 'bg-slate-200'
            }`} />
            <span className={`block text-[10px] font-extrabold uppercase ${
              observation.status === 'EN_COURS' || observation.status === 'ORDRE_SERVICE'
                ? 'text-amber-600'
                : 'text-slate-600'
            }`}>2. Prise en charge</span>
            <span className="block text-[9px] text-slate-400">Sous-traitant</span>
          </div>

          {/* Étape 3 : Soumise à validation */}
          <div className="space-y-1">
            <div className={`h-2 rounded-full transition-all ${
              observation.status === 'A_VALIDER' || observation.status === 'VALIDEE'
                ? 'bg-blue-600'
                : 'bg-slate-200'
            }`} />
            <span className={`block text-[10px] font-extrabold uppercase ${
              observation.status === 'A_VALIDER'
                ? 'text-blue-600'
                : 'text-slate-600'
            }`}>3. Levée</span>
            <span className="block text-[9px] text-slate-400">Photo fournie</span>
          </div>

          {/* Étape 4 : Clôturée */}
          <div className="space-y-1">
            <div className={`h-2 rounded-full transition-all ${
              observation.status === 'VALIDEE'
                ? 'bg-emerald-600'
                : 'bg-slate-200'
            }`} />
            <span className={`block text-[10px] font-extrabold uppercase ${
              observation.status === 'VALIDEE'
                ? 'text-emerald-600'
                : 'text-slate-600'
            }`}>4. Clôture</span>
            <span className="block text-[9px] text-slate-400">Visa MOE/CTC</span>
          </div>
        </div>
      </section>

      {/* 4. ACTIONS EXÉCUTANT / SOUS-TRAITANT (Conditionnées selon le statut) */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-industrial space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900 uppercase tracking-tight">
              Espace Exécutant & Sous-Traitant
            </h2>
          </div>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
            {observation.lotName} • {observation.assignedLotCompany}
          </span>
        </div>

        {/* STATUT 1 : NOUVELLE OBSERVATION (OUVERTE) */}
        {observation.status === 'OUVERTE' && (
          <div className="space-y-3">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Nouvelle réserve assignée à votre entreprise</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Veuillez accepter la prise en charge pour planifier l’intervention ou contester si la responsabilité incombe à un autre corps d’état.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Choix 1 : Accepter */}
              <button
                onClick={handleContractorAccept}
                className="min-h-[52px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-display font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>1. ACCEPTER LA PRISE EN CHARGE</span>
              </button>

              {/* Choix 2 : Refuser / Contester */}
              <button
                onClick={() => setIsRefusalModalOpen(true)}
                className="min-h-[52px] px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-display font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
              >
                <XCircle className="w-5 h-5" />
                <span>2. REFUSER / CONTESTER CETTE RÉSERVE</span>
              </button>
            </div>
          </div>
        )}

        {/* STATUT 2 : TRAVAUX EN COURS (EN_COURS ou ORDRE_SERVICE) */}
        {(observation.status === 'EN_COURS' || observation.status === 'ORDRE_SERVICE') && (
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Intervention en cours sur chantier</p>
                <p className="text-[11px] text-blue-800 mt-0.5">
                  Une fois les travaux de reprise exécutés selon les normes, prenez la photo de levée. Si vous rencontrez une anomalie terrain, signalez-la.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Choix 1 : Terminé + Photo de levée */}
              <button
                onClick={() => resolutionInputRef.current?.click()}
                className="min-h-[52px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-display font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
              >
                <Camera className="w-5 h-5 text-blue-200" />
                <span>
                  {isUploadingResolution ? 'Compression photo...' : 'DÉCLARER TERMINÉ + PHOTO LEVÉE'}
                </span>
              </button>
              <input
                type="file"
                ref={resolutionInputRef}
                onChange={handleContractorFinish}
                accept="image/*"
                className="hidden"
              />

              {/* Choix 2 : Signaler un blocage / problème */}
              <button
                onClick={() => setIsRefusalModalOpen(true)}
                className="min-h-[52px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wide"
              >
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>SIGNALER UN BLOCAGE / PROBLÈME</span>
              </button>
            </div>
          </div>
        )}

        {/* STATUT 3 : EN ATTENTE DE VALIDATION MOE (A_VALIDER) */}
        {observation.status === 'A_VALIDER' && (
          <div className="space-y-3">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-emerald-950">
                  Levée déclarée avec preuve photo transmise ✓
                </p>
                <p className="text-[11px] text-emerald-800 mt-1">
                  Votre photo de levée a été envoyée avec succès. Elle est actuellement examinée par la Maîtrise d’Œuvre (MOE) et le bureau de contrôle CTC pour validation définitive.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => resolutionInputRef.current?.click()}
                className="text-xs font-bold text-slate-600 hover:text-primary flex items-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 transition-all"
              >
                <Camera className="w-4 h-4 text-slate-400" />
                <span>+ Ajouter une autre photo complémentaire</span>
              </button>
              <input
                type="file"
                ref={resolutionInputRef}
                onChange={handleContractorFinish}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* STATUT 4 : RÉSERVE CONTESTÉE / REFUSÉE (REFUSEE) */}
        {observation.status === 'REFUSEE' && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-red-950">
                Réserve contestée par votre entreprise
              </p>
              <p className="text-[11px] text-red-800 mt-1">
                Votre motif de contestation a été transmis au Maître d’Œuvre pour arbitrage. Vous serez notifié de la décision finale.
              </p>
            </div>
          </div>
        )}

        {/* STATUT 5 : VALIDÉE / CLÔTURÉE (VALIDEE) */}
        {observation.status === 'VALIDEE' && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="font-extrabold text-emerald-950">
                  Réserve officiellement levée et clôturée
                </p>
                <p className="text-[11px] text-emerald-800">
                  Travaux certifiés conformes aux règles de l’art et aux exigences CTC/BET.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STATUT 6 : CONTESTATION ACCEPTÉE / ANNULÉE (ANNULEE) */}
        {observation.status === 'ANNULEE' && (
          <div className="p-4 bg-slate-100 border border-slate-300 rounded-xl text-xs text-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-slate-600 shrink-0" />
              <div>
                <p className="font-extrabold text-slate-950">
                  Contestation acceptée • Réserve annulée et classée sans suite
                </p>
                <p className="text-[11px] text-slate-600">
                  Le Maître d’Œuvre a validé votre motif de contestation. Votre entreprise est entièrement déchargée de cette réserve.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. DÉCISION DONNEUR D'ORDRE (MOE, BET & CTC) (Conditionnée selon le statut) */}
      <section className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl space-y-4 border border-slate-800">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary text-white text-[10px] font-black uppercase">
              Donneur d’Ordre
            </span>
            <h2 className="font-display font-extrabold text-base text-white uppercase tracking-tight">
              Arbitrage Maîtrise d’Œuvre (MOE) & Contrôle CTC
            </h2>
          </div>
          {observation.status === 'VALIDEE' ? (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-black uppercase">
              Certifié Conforme ✓
            </span>
          ) : (
            <button
              onClick={() => {
                if (observation.status === 'REFUSEE') setMoeDecision('OS');
                else if (observation.status === 'A_VALIDER') setMoeDecision('VALIDER');
                else setMoeDecision('OS');
                setIsMoeModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold active:scale-95 transition-all shadow-md"
            >
              Trancher / Décider
            </button>
          )}
        </div>

        {/* CAS A : STATUT OUVERTE (En attente de prise en charge par l'entreprise) */}
        {observation.status === 'OUVERTE' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              L’observation a été notifiée au sous-traitant. En tant que MOE, vous pouvez émettre un rappel ou imposer un ordre de service immédiat :
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleMoeSendReminder}
                disabled={reminderSent}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>Relance d'Urgence</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Notification instantanée</div>
                </div>
                {reminderSent && <span className="text-[10px] font-bold text-emerald-400">Envoyé !</span>}
              </button>

              <a
                href={getWhatsAppUrl('RELANCE')}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-left transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                    <span>Relance WhatsApp</span>
                  </div>
                  <div className="text-[10px] text-emerald-300 mt-0.5">Message direct au sous-traitant</div>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-400 group-hover:translate-x-0.5 transition-transform">Ouvrir ➔</span>
              </a>

              <button
                onClick={() => {
                  setMoeDecision('OS');
                  setIsMoeModalOpen(true);
                }}
                className="p-3 rounded-xl bg-slate-800 hover:bg-orange-950/60 border border-slate-700 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-orange-400" />
                    <span>Émettre un OS</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Injonction sous astreinte</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* CAS B : STATUT EN_COURS ou ORDRE_SERVICE (Travaux en cours de réalisation) */}
        {(observation.status === 'EN_COURS' || observation.status === 'ORDRE_SERVICE') && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              Le sous-traitant a pris en charge la reprise. Suivez l’avancement ou relancez en cas de retard sur le délai imparti :
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleMoeSendReminder}
                disabled={reminderSent}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>Relance Délai</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Rappel échéance</div>
                </div>
                {reminderSent && <span className="text-[10px] font-bold text-emerald-400">Envoyé !</span>}
              </button>

              <a
                href={getWhatsAppUrl('RELANCE')}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-left transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                    <span>Relance WhatsApp</span>
                  </div>
                  <div className="text-[10px] text-emerald-300 mt-0.5">Rappel direct sur mobile</div>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-400 group-hover:translate-x-0.5 transition-transform">Ouvrir ➔</span>
              </a>

              <button
                onClick={() => {
                  setMoeDecision('OS');
                  setIsMoeModalOpen(true);
                }}
                className="p-3 rounded-xl bg-slate-800 hover:bg-orange-950/60 border border-slate-700 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-white text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-orange-400" />
                    <span>Mettre en Demeure (OS)</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Formaliser au journal</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* CAS C : STATUT A_VALIDER (L'entreprise a soumis la photo de levée -> Le MOE doit trancher) */}
        {observation.status === 'A_VALIDER' && (
          <div className="space-y-3">
            <div className="p-3 bg-blue-950/60 border border-blue-500/40 rounded-xl text-xs text-blue-200">
              <span className="font-black text-white">Action requise : </span>
              L’entreprise a fourni la preuve photographique de la levée. Veuillez examiner le résultat et prononcer la décision :
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {/* Choix 1 : Valider */}
              <button
                onClick={() => {
                  setMoeDecision('VALIDER');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-600/50 text-left transition-all group"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Valider & Clôturer</div>
                <div className="text-[10px] text-emerald-300">Levée conforme aux normes</div>
              </button>

              {/* Choix 2 : Refuser */}
              <button
                onClick={() => {
                  setMoeDecision('MAINTENIR');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-600/50 text-left transition-all group"
              >
                <Clock className="w-5 h-5 text-red-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Refuser la Levée</div>
                <div className="text-[10px] text-red-300">Reprise sous 24/48h requise</div>
              </button>

              {/* Choix 3 : Dérogation */}
              <button
                onClick={() => {
                  setMoeDecision('DEROGATION');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-blue-950/70 hover:bg-blue-900 border border-blue-600/50 text-left transition-all group"
              >
                <FileCheck className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Dérogation BET</div>
                <div className="text-[10px] text-blue-300">Tolérance technique admise</div>
              </button>
            </div>
          </div>
        )}

        {/* CAS D : STATUT REFUSEE (L'entreprise a contesté -> Arbitrage MOE) */}
        {observation.status === 'REFUSEE' && (
          <div className="space-y-3">
            <div className="p-3.5 bg-red-950/60 border border-red-500/40 rounded-xl text-xs text-red-200 space-y-1">
              <div className="flex items-center gap-2 font-black text-white">
                <AlertOctagon className="w-4 h-4 text-red-400" />
                <span>Arbitrage suite à contestation du sous-traitant :</span>
              </div>
              <p className="text-[11px] text-red-300">
                L’entreprise a refusé la prise en charge. En tant que Maître d’Œuvre (MOE), tranchez directement selon la réalité du chantier :
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {/* Option 1 : Passer directement en OS exécutoire */}
              <button
                onClick={() => {
                  setMoeDecision('OS');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-orange-950/60 hover:bg-orange-900 border border-orange-600/50 text-left transition-all group"
              >
                <FileText className="w-5 h-5 text-orange-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Rejeter Refus & Passer en OS</div>
                <div className="text-[10px] text-orange-300">Injonction exécutoire immédiate avec astreinte</div>
              </button>

              {/* Option 2 : Réassigner à la bonne entreprise */}
              <button
                onClick={() => {
                  setMoeDecision('REASSIGNER');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-blue-950/60 hover:bg-blue-900 border border-blue-600/50 text-left transition-all group"
              >
                <RefreshCw className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Réassigner à la Bonne Entreprise</div>
                <div className="text-[10px] text-blue-300">Transférer la réserve au bon Corps d’État</div>
              </button>

              {/* Option 3 : Accepter contestation et annuler la réserve */}
              <button
                onClick={() => {
                  setMoeDecision('ANNULER');
                  setIsMoeModalOpen(true);
                }}
                className="p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left transition-all group"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <div className="font-black text-white">Accepter Contestation (Annuler Réserve)</div>
                <div className="text-[10px] text-slate-300">Non imputable à l’entreprise : décharge totale</div>
              </button>
            </div>
          </div>
        )}

        {/* CAS E : STATUT VALIDEE (Réserve officiellement clôturée) */}
        {observation.status === 'VALIDEE' && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-200">
            <div>
              <p className="font-extrabold text-white">Procès-Verbal de Levée Disponible</p>
              <p className="text-[11px] text-emerald-300">Ce constat fait foi pour la réception provisoire et le décompte général définitif (DGD).</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={getWhatsAppUrl('PV')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Partager PV WhatsApp</span>
              </a>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-white text-slate-900 font-extrabold text-xs flex items-center gap-2 shadow-sm hover:bg-slate-100 transition-all shrink-0"
              >
                <Printer className="w-4 h-4 text-slate-700" />
                <span>Imprimer le PV</span>
              </button>
            </div>
          </div>
        )}

        {/* CAS F : STATUT ANNULEE (Réserve annulée suite à contestation) */}
        {observation.status === 'ANNULEE' && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300">
            <div>
              <p className="font-extrabold text-white">Réserve Annulée et Classée sans Suite</p>
              <p className="text-[11px] text-slate-400 mt-0.5">La contestation du sous-traitant a été jugée recevable par la Maîtrise d’Œuvre. Aucune pénalité applicable.</p>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 text-xs font-bold shrink-0">
              Dossier Classé Sans Suite
            </span>
          </div>
        )}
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

            {/* Choix de décision adaptés au contexte de la réserve */}
            <div className="space-y-2">
              <label className="font-extrabold text-xs text-slate-700 uppercase">
                1. Décision Tranchée :
              </label>

              {/* CAS 1 : Réserve contestée par le sous-traitant (REFUSEE) */}
              {observation.status === 'REFUSEE' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setMoeDecision('OS')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'OS'
                        ? 'border-orange-600 bg-orange-50 text-orange-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-orange-600 mb-1" />
                    <div className="font-black">Rejeter Refus & Passer en OS</div>
                    <div className="text-[10px] text-slate-400">Imposer travaux sous astreinte</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('REASSIGNER')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'REASSIGNER'
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className="w-4 h-4 text-blue-600 mb-1" />
                    <div className="font-black">Réassigner l’Entreprise</div>
                    <div className="text-[10px] text-slate-400">Transférer au bon lot</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('ANNULER')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'ANNULER'
                        ? 'border-slate-800 bg-slate-100 text-slate-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <XCircle className="w-4 h-4 text-slate-600 mb-1" />
                    <div className="font-black">Accepter Contestation</div>
                    <div className="text-[10px] text-slate-400">Annuler sans travaux</div>
                  </button>
                </div>
              ) : observation.status === 'A_VALIDER' ? (
                /* CAS 2 : Levée déclarée avec photo en attente de visa (A_VALIDER) */
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setMoeDecision('VALIDER')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'VALIDER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-1" />
                    <div className="font-black">Valider & Clôturer Levée</div>
                    <div className="text-[10px] text-slate-400">Travaux conformes certifiés</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('MAINTENIR')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'MAINTENIR'
                        ? 'border-red-600 bg-red-50 text-red-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Clock className="w-4 h-4 text-red-600 mb-1" />
                    <div className="font-black">Refuser la Levée</div>
                    <div className="text-[10px] text-slate-400">Reprise sous 24h/48h requise</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('DEROGATION')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'DEROGATION'
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FileCheck className="w-4 h-4 text-blue-600 mb-1" />
                    <div className="font-black">Dérogation BET</div>
                    <div className="text-[10px] text-slate-400">Tolérance technique admise</div>
                  </button>
                </div>
              ) : (
                /* CAS 3 : Réserve ouverte ou en cours (OUVERTE / EN_COURS) */
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setMoeDecision('OS')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'OS'
                        ? 'border-orange-600 bg-orange-50 text-orange-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-orange-600 mb-1" />
                    <div className="font-black">Émettre un OS</div>
                    <div className="text-[10px] text-slate-400">Injonction sous astreinte</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('REASSIGNER')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'REASSIGNER'
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className="w-4 h-4 text-blue-600 mb-1" />
                    <div className="font-black">Réassigner l’Entreprise</div>
                    <div className="text-[10px] text-slate-400">Changer de corps d’état</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoeDecision('ANNULER')}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      moeDecision === 'ANNULER'
                        ? 'border-slate-800 bg-slate-100 text-slate-900 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <XCircle className="w-4 h-4 text-slate-600 mb-1" />
                    <div className="font-black">Annuler la Réserve</div>
                    <div className="text-[10px] text-slate-400">Constat erroné ou doublon</div>
                  </button>
                </div>
              )}
            </div>

            {/* Si REASSIGNER : Sélection du nouveau lot et entreprise */}
            {moeDecision === 'REASSIGNER' && (
              <div className="space-y-2 p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl animate-fadeIn">
                <label className="font-extrabold text-xs text-blue-950 flex items-center gap-1.5 uppercase">
                  <Building className="w-4 h-4 text-blue-600" />
                  <span>Sélectionner la nouvelle entreprise responsable :</span>
                </label>
                <select
                  value={selectedReassignLotId || observation.lotId}
                  onChange={(e) => setSelectedReassignLotId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-blue-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {allLots.map((lot) => (
                    <option key={lot.id} value={lot.id}>
                      Lot {lot.code} : {lot.name} — {lot.companyName} ({lot.managerName})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-blue-800">
                  La réserve sera transférée à ce corps d’état et replacée au statut « Ouverte » pour prise en charge.
                </p>
              </div>
            )}

            {/* Délai imposé (affiché uniquement si OS ou MAINTENIR) */}
            {(moeDecision === 'OS' || moeDecision === 'MAINTENIR') && (
              <div className="space-y-1.5 animate-fadeIn">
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
            )}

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
