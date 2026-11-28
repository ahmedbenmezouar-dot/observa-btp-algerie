'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { Chantier, Lot } from '../../../types';
import { CHANTIER_TEMPLATES, STANDARD_ALGERIAN_LOTS } from '../../../lib/lot-templates';
import {
  Building2,
  MapPin,
  ShieldCheck,
  Layers,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Sparkles,
  Calendar,
  Clock,
  Image as ImageIcon,
  Send,
  Bookmark,
  Check,
  Smartphone,
  Mail,
  Home,
  Truck,
  Building,
  Upload,
  Camera,
  X,
  Phone,
  FileSpreadsheet,
  Download,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function NewChantierWizardPage() {
  const router = useRouter();
  const { addChantier } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<number>(1);

  // Étape 1 : Infos Générales & Wilaya
  const [name, setName] = useState('');
  const [programmeType, setProgrammeType] = useState<Chantier['programmeType']>('PROMOTION_PRIVEE');
  const [enablePromotionModule, setEnablePromotionModule] = useState<boolean>(true);
  const [nombreLogementsPromo, setNombreLogementsPromo] = useState<number>(36);
  const [nombreBlocsPromo, setNombreBlocsPromo] = useState<number>(2);
  const [wilaya, setWilaya] = useState('Alger');
  const [wilayaNumber, setWilayaNumber] = useState('16');
  const [commune, setCommune] = useState('Bab Ezzouar');
  const [clientName, setClientName] = useState('SARL Promotion Immobilière El Djazair');
  
  // Planning & Date de début & Durée & Image de couverture
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [durationMonths, setDurationMonths] = useState<number>(18);
  const [coverImage, setCoverImage] = useState<string>(
    'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=800&q=80'
  );

  // Étape 2 : CTC, BET & Sécurité HSE (avec contact & invitations directes)
  const [ctcBureau, setCtcBureau] = useState('CTC Centre - Organisme National de Contrôle');
  const [ctcContact, setCtcContact] = useState('Ing. Farid Khelil');
  const [ctcPhone, setCtcPhone] = useState('+213 770 33 22 11');
  const [ctcEmail, setCtcEmail] = useState('contact@ctc-centre.dz');
  const [inviteCtc, setInviteCtc] = useState(true);

  const [betBureau, setBetBureau] = useState('BET Safir Ingénierie & Structures');
  const [betContact, setBetContact] = useState('Mustapha Djerba');
  const [betPhone, setBetPhone] = useState('+213 552 11 22 33');
  const [betEmail, setBetEmail] = useState('contact@safir-bet.dz');
  const [inviteBet, setInviteBet] = useState(true);

  const [moeName, setMoeName] = useState('Cabinet d’Architecture & Maîtrise d’Œuvre ARCHI-DZ');
  const [moeContact, setMoeContact] = useState('Ing. Amina Bouzid');
  const [moePhone, setMoePhone] = useState('+213 560 45 67 89');
  const [moeEmail, setMoeEmail] = useState('moe@archi-dz.com');
  const [inviteMoe, setInviteMoe] = useState(true);

  const [hseManager, setHseManager] = useState('Ing. Mohamed Tahar (Resp. Sécurité HSE)');
  const [hsePhone, setHsePhone] = useState('+213 661 22 33 44');
  const [hseEmail, setHseEmail] = useState('hse@btp-alger.dz');
  const [inviteHse, setInviteHse] = useState(true);

  // Étape 3 : Lots & Sous-traitants
  const [lots, setLots] = useState<Lot[]>(() => {
    const promo = CHANTIER_TEMPLATES.PROMOTION_IMMOBILIERE.lots;
    return promo.map((l, idx) => ({
      ...l,
      id: `lot-init-${idx + 1}`,
      totalObservations: 0,
      openObservations: 0,
    }));
  });

  const [newLotCode, setNewLotCode] = useState('10');
  const [newLotName, setNewLotName] = useState(STANDARD_ALGERIAN_LOTS[0].name);
  const [newLotCompany, setNewLotCompany] = useState('');
  const [newLotManager, setNewLotManager] = useState('');
  const [newLotPhone, setNewLotPhone] = useState('+213 ');

  // Sauvegarde structure personnalisée
  const [savedStructures, setSavedStructures] = useState<{ id: string; name: string; lots: Lot[] }[]>([]);
  const [customStructureName, setCustomStructureName] = useState('');
  const [showSaveCustomModal, setShowSaveCustomModal] = useState(false);
  const [structureSavedSuccess, setStructureSavedSuccess] = useState(false);

  // Étape 4 : Invitations directes des sous-traitants
  const [autoInviteChannel, setAutoInviteChannel] = useState<'SMS' | 'EMAIL' | 'BOTH'>('EMAIL');
  const [sendDirectInvites, setSendDirectInvites] = useState(true);

  // Charger les structures sauvegardées dans le localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('observa_saved_lot_structures');
      if (saved) {
        setSavedStructures(JSON.parse(saved));
      }
    } catch {
      // Ignorer
    }
  }, []);

  // Calcul date estimée de fin
  const estimatedEndDate = React.useMemo(() => {
    if (!startDate) return '';
    const d = new Date(startDate);
    d.setMonth(d.getMonth() + (Number(durationMonths) || 12));
    return d.toISOString().slice(0, 10);
  }, [startDate, durationMonths]);

  // Gérer le téléchargement / sélection d'une image locale
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCoverImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Appliquer un template de lot prédéfini
  const applyTemplate = (templateKey: 'PROMOTION_IMMOBILIERE' | 'VILLA_MAISON' | 'VRD_LOTISSEMENT') => {
    const tmpl = CHANTIER_TEMPLATES[templateKey];
    if (!tmpl) return;

    const generatedLots: Lot[] = tmpl.lots.map((l, index) => ({
      ...l,
      id: `lot-${Date.now()}-${index}`,
      totalObservations: 0,
      openObservations: 0,
    }));

    setLots(generatedLots);
    setNewLotCode(String(generatedLots.length + 1).padStart(2, '0'));

    if (templateKey === 'VRD_LOTISSEMENT') {
      setProgrammeType('VRD_LOTISSEMENT');
      if (!name) setName('Aménagement & VRD Lotissement El Djazair');
    } else if (templateKey === 'VILLA_MAISON') {
      setProgrammeType('VILLA_INDIVIDUELLE');
      if (!name) setName('Construction Villa Contemporaine R+2');
    } else {
      setProgrammeType('PROMOTION_PRIVEE');
      if (!name) setName('Résidence Promotionnelle Haut Standing');
    }
  };

  // Sauvegarder la structure actuelle
  const handleSaveCurrentStructure = () => {
    if (!customStructureName.trim()) return;
    const newStructure = {
      id: `custom-struct-${Date.now()}`,
      name: customStructureName.trim(),
      lots: lots.map((l) => ({ ...l })),
    };
    const updated = [...savedStructures, newStructure];
    setSavedStructures(updated);
    try {
      localStorage.setItem('observa_saved_lot_structures', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setStructureSavedSuccess(true);
    setTimeout(() => {
      setStructureSavedSuccess(false);
      setShowSaveCustomModal(false);
      setCustomStructureName('');
    }, 1200);
  };

  // Charger une structure personnalisée
  const handleLoadCustomStructure = (structId: string) => {
    const found = savedStructures.find((s) => s.id === structId);
    if (!found) return;
    const loadedLots: Lot[] = found.lots.map((l, index) => ({
      ...l,
      id: `lot-loaded-${Date.now()}-${index}`,
      totalObservations: 0,
      openObservations: 0,
    }));
    setLots(loadedLots);
    setNewLotCode(String(loadedLots.length + 1).padStart(2, '0'));
  };

  const handleAddLot = () => {
    if (!newLotName.trim() || !newLotCompany.trim()) return;
    const addedLot: Lot = {
      id: `lot-${Date.now()}`,
      code: newLotCode.trim() || String(lots.length + 1).padStart(2, '0'),
      name: newLotName.trim(),
      companyName: newLotCompany.trim(),
      managerName: newLotManager.trim() || 'Responsable de lot',
      managerPhone: newLotPhone.trim() || '+213 550 00 00 00',
      color: '#F97316',
      totalObservations: 0,
      openObservations: 0,
    };
    setLots([...lots, addedLot]);
    setNewLotCompany('');
    setNewLotManager('');
    setNewLotPhone('+213 ');
    setNewLotCode(String(lots.length + 2).padStart(2, '0'));
  };

  const handleRemoveLot = (id: string) => {
    setLots(lots.filter((l) => l.id !== id));
  };

  const handleFinalSubmit = () => {
    const newChantierId = `ch-${Date.now()}`;
    const created: Chantier = {
      id: newChantierId,
      code: `CH-${wilayaNumber}-${Date.now().toString().slice(-3)}`,
      name: name.trim() || 'Nouveau Chantier BTP Alger',
      programmeType,
      wilaya,
      wilayaNumber,
      commune,
      clientName,
      moeName,
      ctcBureau,
      betBureau,
      hseManager,
      progressPercent: 5,
      status: 'ACTIF',
      activeObservationsCount: 0,
      urgentHseCount: 0,
      lots,
      createdAt: new Date().toISOString(),
      startDate,
      durationMonths,
      estimatedEndDate,
      coverImage,
    };

    addChantier(created);

    // Préremplir l'annuaire pour ce chantier avec les invitations
    try {
      const inviteMap: Record<string, { status: string; sentDate: string; channel: string }> = {};
      const today = new Date().toISOString().slice(0, 10);

      // 1. Invitations Organismes de Contrôle (CTC, BET, MOE, HSE)
      if (inviteCtc) {
        inviteMap[`int-ctc-${newChantierId}`] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: 'EMAIL',
        };
      }
      if (inviteBet) {
        inviteMap[`int-bet-${newChantierId}`] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: 'EMAIL',
        };
      }
      if (inviteMoe) {
        inviteMap[`int-moe-${newChantierId}`] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: 'EMAIL',
        };
      }
      if (inviteHse) {
        inviteMap[`int-hse-${newChantierId}`] = {
          status: 'EN_ATTENTE',
          sentDate: today,
          channel: 'SMS',
        };
      }

      // 2. Invitations Sous-traitants / Lots
      if (sendDirectInvites) {
        lots.forEach((lot) => {
          inviteMap[`int-lot-${newChantierId}-${lot.id}`] = {
            status: 'EN_ATTENTE',
            sentDate: today,
            channel: autoInviteChannel === 'BOTH' ? 'EMAIL' : autoInviteChannel,
          };
        });
      }

      localStorage.setItem(`observa_invitations_${newChantierId}`, JSON.stringify(inviteMap));

      // Si le module promotion est activé, initialiser la matrice des logements dans le localStorage
      if (programmeType === 'PROMOTION_PRIVEE' && enablePromotionModule) {
        const generatedLogements = [];
        const typesPossibles: ('F2' | 'F3' | 'F4' | 'F5')[] = ['F3', 'F4', 'F3', 'F4', 'F2', 'F5'];
        const total = Math.max(1, nombreLogementsPromo || 36);
        const blocs = Math.max(1, nombreBlocsPromo || 2);

        for (let i = 1; i <= total; i++) {
          const blocIndex = ((i - 1) % blocs) + 1;
          const blocLettre = String.fromCharCode(64 + blocIndex); // Bloc A, Bloc B...
          const etage = Math.floor((i - 1) / (blocs * 3)) + 1;
          const numLogement = `${blocLettre}${etage}0${((i - 1) % 4) + 1}`;
          const type = typesPossibles[(i - 1) % typesPossibles.length];
          const surface = type === 'F2' ? 75 : type === 'F3' ? 98 : type === 'F4' ? 138 : 165;

          generatedLogements.push({
            id: `log-${newChantierId}-${i}`,
            numero: numLogement,
            bloc: `Bloc ${blocLettre}`,
            etage,
            type,
            surfaceM2: surface,
            boxParking: `Place N°${i.toString().padStart(2, '0')} (S-1)`,
            statut: i <= 2 ? 'CLES_REMISES' : i <= 6 ? 'PRET_A_LIVRER' : 'RESERVES_EN_COURS',
            acquereur: {
              nom: `Acquéreur ${numLogement}`,
              telephone: `+213 550 ${String(10 + i).padStart(2, '0')} 00 00`,
              dateReservation: '15/01/2024',
              optionsTMA: ['Dalle de sol 60x60', 'Chauffage Central'],
            },
            pieces: [
              { id: 'p1', nom: 'Hall Entrée', conforme: true, reservesCount: 0 },
              { id: 'p2', nom: 'Séjour / Salon', conforme: i > 6 ? false : true, reservesCount: i > 6 ? 1 : 0, remarques: i > 6 ? 'Retouche peinture finition' : undefined },
              { id: 'p3', nom: 'Cuisine', conforme: true, reservesCount: 0 },
              { id: 'p4', nom: 'Chambres & SDB', conforme: true, reservesCount: 0 },
            ],
            totalReserves: i > 6 ? 1 : 0,
            reservesLevees: i > 6 ? 0 : 2,
            compteurs: {
              electriciteSonelgaz: `E-88${1000 + i}`,
              gazSonelgaz: `G-33${1000 + i}`,
              eauSeorAde: `W-99${1000 + i}`,
            },
            nombreJeuxCles: 3,
          });
        }
        localStorage.setItem('observa_promotion_logements', JSON.stringify(generatedLogements));
      }
    } catch (e) {
      console.error(e);
    }

    if (programmeType === 'PROMOTION_PRIVEE' && enablePromotionModule) {
      router.push('/promotion');
    } else {
      router.push(`/observations`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 animate-fadeIn">
      {/* Header Wizard */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : router.back())}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl text-slate-900 dark:text-white leading-tight">
              Création & Mise en Service Chantier
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
              Étape {step} sur 4 • Planning, Lots & Invitations Directes
            </p>
          </div>
        </div>
      </div>

      {/* Stepper indicateur */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Général & Planning' },
          { num: 2, label: 'CTC, BET & HSE' },
          { num: 3, label: 'Lots Techniques' },
          { num: 4, label: 'Invitations & Activer' },
        ].map((s) => (
          <div
            key={s.num}
            className={`h-2 rounded-full transition-all ${
              step >= s.num ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* ================= ÉTAPE 1 : Infos Générales, Planning & Bouton Ajouter une Image ================= */}
      {step === 1 && (
        <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Building2 className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
              1. Identité, Planning & Photo de Couverture
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            {/* Nom du Chantier */}
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Nom du Projet / Opération *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Résidence Les Orangers, 800 Logements AADL, Villa Sidi Fredj..."
                className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Type de Programme & Maître d'Ouvrage */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Type de Programme BTP
                </label>
                <select
                  value={programmeType}
                  onChange={(e) => {
                    const val = e.target.value as any;
                    setProgrammeType(val);
                    if (val === 'PROMOTION_PRIVEE') {
                      setEnablePromotionModule(true);
                    }
                  }}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="PROMOTION_PRIVEE">🏢 Promotion Immobilière Privée (Logements VEFA)</option>
                  <option value="VILLA_INDIVIDUELLE">🏡 Villa / Maison Individuelle</option>
                  <option value="VRD_LOTISSEMENT">🚜 VRD / Lotissement Urbain</option>
                  <option value="AADL">🇩🇿 Programme National AADL</option>
                  <option value="LPP">🏢 Logement LPP / ENPI</option>
                  <option value="EQUIPEMENT_PUBLIC">🏛️ Équipement Public (DEP / Hôpital / Université)</option>
                  <option value="INDUSTRIEL">🏭 Complexe Industriel & Entrepôt</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Maître d’Ouvrage (Client / Promoteur)
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: SARL Promotion El Djazair, Particulier..."
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Wilaya & Commune */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Wilaya (Algérie)
                </label>
                <select
                  value={wilayaNumber}
                  onChange={(e) => {
                    const num = e.target.value;
                    setWilayaNumber(num);
                    if (num === '16') setWilaya('Alger');
                    else if (num === '31') setWilaya('Oran');
                    else if (num === '25') setWilaya('Constantine');
                    else if (num === '15') setWilaya('Tizi Ouzou');
                    else if (num === '09') setWilaya('Blida');
                    else if (num === '19') setWilaya('Sétif');
                  }}
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="16">Alger (16)</option>
                  <option value="31">Oran (31)</option>
                  <option value="25">Constantine (25)</option>
                  <option value="15">Tizi Ouzou (15)</option>
                  <option value="09">Blida (09)</option>
                  <option value="19">Sétif (19)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Commune / Localisation Prrecise
                </label>
                <input
                  type="text"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  placeholder="Ex: Bab Ezzouar, Sidi Abdellah, Dely Ibrahim..."
                  className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* --- CONFIGURATION DU MODULE SPÉCIAL PROMOTION IMMOBILIÈRE --- */}
            {programmeType === 'PROMOTION_PRIVEE' && (
              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-xl space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-emerald-600 text-white rounded-lg">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="font-display font-extrabold text-xs text-emerald-950 dark:text-emerald-200 uppercase tracking-wide">
                        Activer le Module Spécial Promotion Immobilière & Acquéreurs
                      </h4>
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                        Matrice d’appartements, pré-livraisons, TMA, bâche à eau & PV de remise des clés
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enablePromotionModule}
                      onChange={(e) => setEnablePromotionModule(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {enablePromotionModule && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200 dark:border-emerald-900 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Nombre de Logements (Appartements) :
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={nombreLogementsPromo}
                        onChange={(e) => setNombreLogementsPromo(Number(e.target.value))}
                        className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Nombre de Blocs / Bâtiments :
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={nombreBlocsPromo}
                        onChange={(e) => setNombreBlocsPromo(Number(e.target.value))}
                        className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-3 pt-2">
                      <div className="p-3.5 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-extrabold text-xs text-white flex items-center gap-1.5">
                              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                              <span>Gabarit Excel & Google Sheets pour vos Logements</span>
                            </span>
                            <span className="text-[11px] text-slate-300 block">
                              Structure exacte des colonnes attendues pour l'import de votre résidence
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const templateData = [
                                {
                                  Numero: 'A101',
                                  Bloc: 'Bloc A',
                                  Etage: 1,
                                  Type: 'F3',
                                  SurfaceM2: 105,
                                  BoxParking: 'Place N°01 (S-1)',
                                  Statut: 'PRET_A_LIVRER',
                                  AcquereurNom: 'M. Rachid Benali',
                                  AcquereurTel: '+213 661 11 22 33',
                                  OptionsTMA: 'Dalle de sol 80x80; Chauffage central',
                                },
                                {
                                  Numero: 'A102',
                                  Bloc: 'Bloc A',
                                  Etage: 1,
                                  Type: 'F4',
                                  SurfaceM2: 135,
                                  BoxParking: 'Place N°02 (S-1)',
                                  Statut: 'RESERVES_EN_COURS',
                                  AcquereurNom: 'Mme Amel Zerrouki',
                                  AcquereurTel: '+213 550 44 55 66',
                                  OptionsTMA: 'Cuisine équipée haut standing',
                                },
                                {
                                  Numero: 'B101',
                                  Bloc: 'Bloc B',
                                  Etage: 1,
                                  Type: 'F3',
                                  SurfaceM2: 98,
                                  BoxParking: 'Place N°05 (S-1)',
                                  Statut: 'CLES_REMISES',
                                  AcquereurNom: 'Dr. Kamel Haddad',
                                  AcquereurTel: '+213 770 99 88 77',
                                  OptionsTMA: 'Porte blindée Turque',
                                },
                              ];
                              const ws = XLSX.utils.json_to_sheet(templateData);
                              const wb = XLSX.utils.book_new();
                              XLSX.utils.book_append_sheet(wb, ws, 'Logements Promotion');
                              XLSX.writeFile(wb, 'modele_promotion_immobiliere_observa.xlsx');
                            }}
                            className="h-9 px-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Télécharger Gabarit (.xlsx)</span>
                          </button>
                        </div>

                        {/* Aperçu Miniature du Tableau avec les Noms Exacts des Colonnes */}
                        <div className="rounded-lg border border-slate-700 overflow-hidden bg-slate-950/80 text-[10px]">
                          <div className="bg-slate-800 text-slate-300 font-mono px-2 py-1 border-b border-slate-700 flex items-center justify-between">
                            <span className="font-bold">Aperçu visuel des colonnes du tableau Excel / Google Sheets :</span>
                            <span className="text-[9px] text-emerald-400 font-bold">✓ 100% Compatible Sheets / Excel</span>
                          </div>
                          <div className="overflow-x-auto p-1.5">
                            <table className="w-full text-left font-mono">
                              <thead>
                                <tr className="bg-emerald-950/80 text-emerald-300 border-b border-slate-800">
                                  <th className="p-1 px-2 border-r border-slate-800">Numero</th>
                                  <th className="p-1 px-2 border-r border-slate-800">Bloc</th>
                                  <th className="p-1 px-2 border-r border-slate-800">Etage</th>
                                  <th className="p-1 px-2 border-r border-slate-800">Type</th>
                                  <th className="p-1 px-2 border-r border-slate-800">SurfaceM2</th>
                                  <th className="p-1 px-2 border-r border-slate-800">BoxParking</th>
                                  <th className="p-1 px-2 border-r border-slate-800">Statut</th>
                                  <th className="p-1 px-2 border-r border-slate-800">AcquereurNom</th>
                                  <th className="p-1 px-2">AcquereurTel</th>
                                </tr>
                              </thead>
                              <tbody className="text-slate-300 divide-y divide-slate-800/60">
                                <tr>
                                  <td className="p-1 px-2 border-r border-slate-800 font-bold text-white">A101</td>
                                  <td className="p-1 px-2 border-r border-slate-800">Bloc A</td>
                                  <td className="p-1 px-2 border-r border-slate-800">1</td>
                                  <td className="p-1 px-2 border-r border-slate-800 text-amber-300">F3</td>
                                  <td className="p-1 px-2 border-r border-slate-800">105</td>
                                  <td className="p-1 px-2 border-r border-slate-800">Place N°01</td>
                                  <td className="p-1 px-2 border-r border-slate-800 text-blue-300">PRET_A_LIVRER</td>
                                  <td className="p-1 px-2 border-r border-slate-800">M. Rachid Benali</td>
                                  <td className="p-1 px-2 text-slate-400">+213 661...</td>
                                </tr>
                                <tr>
                                  <td className="p-1 px-2 border-r border-slate-800 font-bold text-white">A102</td>
                                  <td className="p-1 px-2 border-r border-slate-800">Bloc A</td>
                                  <td className="p-1 px-2 border-r border-slate-800">1</td>
                                  <td className="p-1 px-2 border-r border-slate-800 text-amber-300">F4</td>
                                  <td className="p-1 px-2 border-r border-slate-800">135</td>
                                  <td className="p-1 px-2 border-r border-slate-800">Place N°02</td>
                                  <td className="p-1 px-2 border-r border-slate-800 text-amber-300">RESERVES_EN_COURS</td>
                                  <td className="p-1 px-2 border-r border-slate-800">Mme Amel Zerrouki</td>
                                  <td className="p-1 px-2 text-slate-400">+213 550...</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-emerald-800 dark:text-emerald-400 bg-white/70 dark:bg-slate-900/60 p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
                        💡 <strong>Matrice personnalisable :</strong> Une matrice initiale de {nombreLogementsPromo} appartements sera générée automatiquement. Vous pourrez également importer vos fichiers <strong>Excel (.xlsx)</strong> ou copier-coller depuis <strong>Google Sheets</strong> à tout moment.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Planning Chantier (Date de début + Durée) */}
            <div className="p-4 bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-primary font-display font-extrabold text-xs uppercase tracking-wide">
                <Calendar className="w-4 h-4" />
                <span>Planning Prévisionnel & Délais Contractuels</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Date de Début (ODS)
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Durée des Travaux (Mois)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="72"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Fin Estimée (Livraison)
                  </label>
                  <div className="h-10 px-3 bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                    📅 {estimatedEndDate}
                  </div>
                </div>
              </div>
            </div>

            {/* --- BOUTON AJOUTER UNE IMAGE (PAS DE CHAMP URL) --- */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                <ImageIcon className="w-4 h-4 text-primary" />
                <span>Photo de Couverture du Chantier</span>
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden border-2 border-slate-300 dark:border-slate-600 shrink-0 bg-slate-200 dark:bg-slate-700 shadow-xs relative group">
                  <img
                    src={coverImage}
                    alt="Aperçu couverture"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold">
                    Aperçu actuel
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto h-11 px-5 bg-primary hover:bg-primary-hover active:scale-95 text-white font-display font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Ajouter une Image depuis l’appareil</span>
                  </button>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sélectionnez une photo de votre galerie de téléphone ou ordinateur (JPG, PNG). Aucune saisie d’URL requise.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <span>Suivant : Contrôle CTC, BET & HSE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* ================= ÉTAPE 2 : CTC, BET & Sécurité HSE avec Possibilité d'Invitations ================= */}
      {step === 2 && (
        <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                2. Organismes de Contrôle CTC, BET & HSE (Invitations Directes)
              </h2>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Renseignez les coordonnées pour envoyer immédiatement une invitation d’accès au registre et suivi de chantier aux organismes partenaires :
          </p>

          <div className="space-y-4 text-xs">
            {/* 1. Organisme CTC */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Organisme National de Contrôle Technique (CTC)</span>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[11px] text-emerald-700 dark:text-emerald-400">
                  <input
                    type="checkbox"
                    checked={inviteCtc}
                    onChange={(e) => setInviteCtc(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Inviter le CTC</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={ctcBureau}
                  onChange={(e) => setCtcBureau(e.target.value)}
                  placeholder="Agence CTC (ex: CTC Centre Bab Ezzouar)"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                />
                <input
                  type="text"
                  value={ctcContact}
                  onChange={(e) => setCtcContact(e.target.value)}
                  placeholder="Ingénieur CTC Référent"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                />
              </div>

              {inviteCtc && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="relative">
                    <input
                      type="email"
                      value={ctcEmail}
                      onChange={(e) => setCtcEmail(e.target.value)}
                      placeholder="Email officiel CTC pour PV"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                  <div className="relative">
                    <input
                      type="tel"
                      value={ctcPhone}
                      onChange={(e) => setCtcPhone(e.target.value)}
                      placeholder="Mobile (+213...)"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                </div>
              )}
            </div>

            {/* 2. Bureau BET */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span>Bureau d’Études Techniques (BET Structures & Fluides)</span>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[11px] text-blue-700 dark:text-blue-400">
                  <input
                    type="checkbox"
                    checked={inviteBet}
                    onChange={(e) => setInviteBet(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Inviter le BET</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={betBureau}
                  onChange={(e) => setBetBureau(e.target.value)}
                  placeholder="Nom du Bureau BET"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                />
                <input
                  type="text"
                  value={betContact}
                  onChange={(e) => setBetContact(e.target.value)}
                  placeholder="Ingénieur Calculateur BET"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                />
              </div>

              {inviteBet && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="relative">
                    <input
                      type="email"
                      value={betEmail}
                      onChange={(e) => setBetEmail(e.target.value)}
                      placeholder="Email Pro BET"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                  <div className="relative">
                    <input
                      type="tel"
                      value={betPhone}
                      onChange={(e) => setBetPhone(e.target.value)}
                      placeholder="Téléphone (+213...)"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Maîtrise d'Œuvre MOE */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  <span>Maîtrise d’Œuvre (MOE / Architecte de suivi)</span>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[11px] text-purple-700 dark:text-purple-400">
                  <input
                    type="checkbox"
                    checked={inviteMoe}
                    onChange={(e) => setInviteMoe(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Inviter la MOE</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={moeName}
                  onChange={(e) => setMoeName(e.target.value)}
                  placeholder="Cabinet d’Architecture MOE"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                />
                <input
                  type="text"
                  value={moeContact}
                  onChange={(e) => setMoeContact(e.target.value)}
                  placeholder="Architecte en chef de chantier"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
                />
              </div>

              {inviteMoe && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="relative">
                    <input
                      type="email"
                      value={moeEmail}
                      onChange={(e) => setMoeEmail(e.target.value)}
                      placeholder="Email du Cabinet"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                  <div className="relative">
                    <input
                      type="tel"
                      value={moePhone}
                      onChange={(e) => setMoePhone(e.target.value)}
                      placeholder="Téléphone (+213...)"
                      className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                </div>
              )}
            </div>

            {/* 4. Responsable Sécurité HSE */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Responsable Sécurité & HSE Chantier</span>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-[11px] text-red-700 dark:text-red-400">
                  <input
                    type="checkbox"
                    checked={inviteHse}
                    onChange={(e) => setInviteHse(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Inviter le Responsable HSE</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={hseManager}
                  onChange={(e) => setHseManager(e.target.value)}
                  placeholder="Nom de l'Ingénieur HSE"
                  className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
                />
                <div className="relative">
                  <input
                    type="tel"
                    value={hsePhone}
                    onChange={(e) => setHsePhone(e.target.value)}
                    placeholder="Mobile HSE (+213...)"
                    className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                  <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                </div>
                <div className="relative">
                  <input
                    type="email"
                    value={hseEmail}
                    onChange={(e) => setHseEmail(e.target.value)}
                    placeholder="Email HSE"
                    className="w-full h-10 pl-8 pr-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex-1 h-12 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-2 h-12 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <span>Suivant : Lots & Entreprises</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ================= ÉTAPE 3 : Lots Techniques & Liste Déroulante des Lots ================= */}
      {step === 3 && (
        <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                3. Corps d’État & Entreprises ({lots.length} lots configurés)
              </h2>
            </div>

            {/* Bouton Sauvegarder ma structure */}
            <button
              type="button"
              onClick={() => setShowSaveCustomModal(true)}
              className="h-9 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all self-start sm:self-auto"
            >
              <Bookmark className="w-3.5 h-3.5 text-primary" />
              <span>Sauvegarder ma Structure de Lot</span>
            </button>
          </div>

          {/* SÉLECTEUR DE STRUCTURES / TEMPLATES TYPES (VRD, Villa, Promotion) */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <span className="font-extrabold uppercase text-[10px] text-slate-500 dark:text-slate-400 tracking-wider block">
              ⚡ Remplir automatiquement avec les lots types algériens :
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => applyTemplate('VRD_LOTISSEMENT')}
                className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-primary bg-white dark:bg-slate-800 text-left transition-all group shadow-xs"
              >
                <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                  <Truck className="w-4 h-4" />
                  <span>VRD & Voirie</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Terrassement, Assainissement, Eau, Enrobé, Sonelgaz, Fibre
                </p>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate('VILLA_MAISON')}
                className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-primary bg-white dark:bg-slate-800 text-left transition-all group shadow-xs"
              >
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs mb-1">
                  <Home className="w-4 h-4" />
                  <span>Maison / Villa</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Gros œuvre, Domotique, Planchers, Piscine, BA13, Boiserie
                </p>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate('PROMOTION_IMMOBILIERE')}
                className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-primary bg-white dark:bg-slate-800 text-left transition-all group shadow-xs"
              >
                <div className="flex items-center gap-2 text-blue-600 font-bold text-xs mb-1">
                  <Building className="w-4 h-4" />
                  <span>Promotion Immo</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Béton armé, Façades, Électricité, Ascenseurs, Sanitaire (9 lots)
                </p>
              </button>
            </div>

            {/* Structures personnalisées sauvegardées */}
            {savedStructures.length > 0 && (
              <div className="pt-2 flex items-center gap-2 flex-wrap text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Mes modèles sauvés :</span>
                {savedStructures.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleLoadCustomStructure(st.id)}
                    className="px-2.5 py-1 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 font-extrabold text-[11px] hover:bg-orange-200 border border-orange-300 dark:border-orange-800"
                  >
                    ★ {st.name} ({st.lots.length} lots)
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Liste interactive des lots */}
          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {lots.map((lot) => (
              <div
                key={lot.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-black text-xs shrink-0">
                    {lot.code}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900 dark:text-white truncate">
                      {lot.name}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 truncate text-[11px]">
                      {lot.companyName} • <span className="font-semibold text-slate-700 dark:text-slate-300">{lot.managerName}</span> ({lot.managerPhone})
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveLot(lot.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors shrink-0"
                  title="Supprimer ce lot"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Formulaire d'ajout rapide avec LA LISTE DÉROULANTE DES LOTS */}
          <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 rounded-xl space-y-2.5 text-xs">
            <span className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wide block">
              + Ajouter un autre corps d’état (depuis la liste officielle des lots)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Code"
                value={newLotCode}
                onChange={(e) => setNewLotCode(e.target.value)}
                className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
              />

              {/* LISTE DÉROULANTE OFFICIELLE DES LOTS */}
              <select
                value={newLotName}
                onChange={(e) => setNewLotName(e.target.value)}
                className="sm:col-span-3 h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold cursor-pointer"
              >
                {STANDARD_ALGERIAN_LOTS.map((lotItem) => (
                  <option key={lotItem.code} value={lotItem.name}>
                    Lot {lotItem.code} : {lotItem.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Raison Sociale Entreprise *"
                value={newLotCompany}
                onChange={(e) => setNewLotCompany(e.target.value)}
                className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
              />
              <input
                type="text"
                placeholder="Nom du Responsable"
                value={newLotManager}
                onChange={(e) => setNewLotManager(e.target.value)}
                className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
              />
              <input
                type="text"
                placeholder="Téléphone (+213...)"
                value={newLotPhone}
                onChange={(e) => setNewLotPhone(e.target.value)}
                className="h-10 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold"
              />
            </div>

            <button
              type="button"
              onClick={handleAddLot}
              className="w-full h-10 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-extrabold rounded-lg flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Insérer ce lot</span>
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex-1 h-12 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="flex-2 h-12 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <span>Suivant : Invitations & Mise en Service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ================= ÉTAPE 4 : Invitations Directes & Mise en Service ================= */}
      {step === 4 && (
        <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
              Prêt pour l’Activation du Chantier !
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Le planning est calé, les lots sont assignés et les invitations peuvent être envoyées directement aux entreprises et organismes de contrôle.
            </p>
          </div>

          {/* Synthèse Récapitulative */}
          <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">Chantier :</span>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">{name || 'Projet Algérie'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Localisation :</span>
              <span className="font-bold text-slate-900 dark:text-white">{wilaya} ({wilayaNumber}) • {commune}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Planning Contractuel :</span>
              <span className="font-mono font-bold text-primary">
                Début: {startDate} • Durée: {durationMonths} mois (Fin: {estimatedEndDate})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Contrôle CTC & BET :</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {ctcBureau} {inviteCtc ? '(Invité par Email)' : ''}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Lots & Sous-traitants :</span>
              <span className="font-bold text-slate-900 dark:text-white">{lots.length} entreprises affiliées</span>
            </div>
          </div>

          {/* Option d'Envoi Direct des Invitations */}
          <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20 border-2 border-primary/30 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-primary" />
                <span className="font-display font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wide">
                  Inviter directement les sous-traitants à l'ouverture
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendDirectInvites}
                  onChange={(e) => setSendDirectInvites(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {sendDirectInvites && (
              <div className="space-y-2 pt-2 border-t border-orange-200 dark:border-orange-900/50 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">
                  Canal de diffusion pour ces {lots.length} sous-traitants :
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoInviteChannel('EMAIL')}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                      autoInviteChannel === 'EMAIL'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-900 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Mail className="w-4 h-4 text-blue-600 mb-1" />
                    <span className="text-[11px]">Par Email Pro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoInviteChannel('SMS')}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                      autoInviteChannel === 'SMS'
                        ? 'border-primary bg-orange-50 dark:bg-orange-950/60 font-bold text-orange-950 dark:text-orange-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-primary mb-1" />
                    <span className="text-[11px]">Par SMS Direct</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoInviteChannel('BOTH')}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                      autoInviteChannel === 'BOTH'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 font-bold text-emerald-950 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-emerald-600 mb-1" />
                    <span className="text-[11px]">Email + SMS</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 h-12 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
            >
              Modifier
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="flex-2 h-14 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg transition-transform uppercase tracking-wider"
            >
              <span>Activer & {sendDirectInvites || inviteCtc ? 'Diffuser les Invitations' : 'Démarrer le Suivi'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* --- MODALE POUR SAUVEGARDER LA STRUCTURE DE LOT --- */}
      {showSaveCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
              Sauvegarder ma Structure de Lots
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enregistrez cette liste de {lots.length} lots pour la réutiliser en 1 clic sur vos futurs chantiers.
            </p>

            {structureSavedSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-center space-y-2 text-xs font-bold">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <div>Structure enregistrée avec succès dans vos modèles !</div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nom du Modèle de Lot *
                  </label>
                  <input
                    type="text"
                    value={customStructureName}
                    onChange={(e) => setCustomStructureName(e.target.value)}
                    placeholder="Ex: Ma Structure Standard Logement, Mon Lotissement..."
                    className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSaveCustomModal(false)}
                    className="flex-1 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCurrentStructure}
                    className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs shadow-sm"
                  >
                    Enregistrer le Modèle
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
