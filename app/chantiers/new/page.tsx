'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../context/AppContext';
import { Chantier, Lot } from '../../../types';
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
} from 'lucide-react';

export default function NewChantierWizardPage() {
  const router = useRouter();
  const { addChantier } = useApp();

  const [step, setStep] = useState<number>(1);

  // Étape 1 : Infos Générales & Wilaya
  const [name, setName] = useState('');
  const [programmeType, setProgrammeType] = useState<Chantier['programmeType']>('PROMOTION_PRIVEE');
  const [wilaya, setWilaya] = useState('Alger');
  const [wilayaNumber, setWilayaNumber] = useState('16');
  const [commune, setCommune] = useState('Bab Ezzouar');
  const [clientName, setClientName] = useState('SARL Promotion Immobilière El Djazair');

  // Étape 2 : CTC, BET & Sécurité HSE
  const [ctcBureau, setCtcBureau] = useState('CTC Centre - Organisme National de Contrôle');
  const [betBureau, setBetBureau] = useState('BET Safir Ingénierie & Structures');
  const [moeName, setMoeName] = useState('Cabinet d’Architecture & Maîtrise d’Œuvre ARCHI-DZ');
  const [hseManager, setHseManager] = useState('Ing. Mohamed Tahar (Resp. Sécurité HSE)');

  // Étape 3 : Lots & Sous-traitants
  const [lots, setLots] = useState<Lot[]>([
    {
      id: `lot-${Date.now()}-1`,
      code: '01',
      name: 'Gros Œuvre & Béton Armé',
      companyName: 'SARL BTP El Moustakbal',
      managerName: 'Karim Mansouri',
      managerPhone: '+213 661 88 99 00',
      color: '#F97316',
      totalObservations: 0,
      openObservations: 0,
    },
    {
      id: `lot-${Date.now()}-2`,
      code: '02',
      name: 'Électricité Courants Forts / Faibles',
      companyName: 'EURL Electro-Alger Câblage',
      managerName: 'Nabil Toumi',
      managerPhone: '+213 550 44 33 22',
      color: '#2563EB',
      totalObservations: 0,
      openObservations: 0,
    },
    {
      id: `lot-${Date.now()}-3`,
      code: '03',
      name: 'Plomberie & Fluides',
      companyName: 'SARL Hydro-Fluides Algérie',
      managerName: 'Tariq Benali',
      managerPhone: '+213 660 77 11 22',
      color: '#0D9488',
      totalObservations: 0,
      openObservations: 0,
    },
  ]);

  const [newLotCode, setNewLotCode] = useState('04');
  const [newLotName, setNewLotName] = useState('Étanchéité & Isolation');
  const [newLotCompany, setNewLotCompany] = useState('EURL Bat-Protect DZ');
  const [newLotManager, setNewLotManager] = useState('Samir Larbi');
  const [newLotPhone, setNewLotPhone] = useState('+213 770 12 34 56');

  const handleAddLot = () => {
    if (!newLotName.trim() || !newLotCompany.trim()) return;
    const addedLot: Lot = {
      id: `lot-${Date.now()}`,
      code: newLotCode,
      name: newLotName,
      companyName: newLotCompany,
      managerName: newLotManager || 'Responsable de lot',
      managerPhone: newLotPhone || '+213 550 00 00 00',
      color: '#F97316',
      totalObservations: 0,
      openObservations: 0,
    };
    setLots([...lots, addedLot]);
    setNewLotName('');
    setNewLotCompany('');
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
      progressPercent: 10,
      status: 'ACTIF',
      activeObservationsCount: 0,
      urgentHseCount: 0,
      lots,
      createdAt: new Date().toISOString(),
    };

    addChantier(created);
    router.push(`/observations`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 animate-fadeIn">
      {/* Header Wizard */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : router.back())}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl text-slate-900 leading-tight">
              Création & Mise en Service Chantier
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Étape {step} sur 4 • Assistant rapide pour le BTP algérien
            </p>
          </div>
        </div>
      </div>

      {/* Stepper indicateur */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Général' },
          { num: 2, label: 'CTC & BET' },
          { num: 3, label: 'Lots' },
          { num: 4, label: 'Activer' },
        ].map((s) => (
          <div
            key={s.num}
            className={`h-2 rounded-full transition-all ${
              step >= s.num ? 'bg-primary' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {/* ÉTAPE 1 : Infos Générales & Wilaya */}
      {step === 1 && (
        <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-industrial space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-primary" />
            <h2 className="font-display font-extrabold text-base text-slate-900">
              1. Identité du Chantier & Localisation
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Nom du Projet / Opération *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Résidence Les Orangers, 800 Logements AADL..."
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Type de Programme
                </label>
                <select
                  value={programmeType}
                  onChange={(e) => setProgrammeType(e.target.value as any)}
                  className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="PROMOTION_PRIVEE">Promotion Privée</option>
                  <option value="AADL">Programme AADL</option>
                  <option value="LPP">Logement LPP / ENPI</option>
                  <option value="EQUIPEMENT_PUBLIC">Équipement Public (DEP / Ministère)</option>
                  <option value="INDUSTRIEL">Complexe Industriel</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Maître d’Ouvrage (Client)
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: AADL, ENPI, Promoteur..."
                  className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Wilaya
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
                  className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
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
                <label className="font-bold text-slate-700 block mb-1">
                  Commune / Quartier
                </label>
                <input
                  type="text"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  placeholder="Ex: Bab Ezzouar, Sidi Abdellah..."
                  className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
          >
            <span>Suivant : Contrôle CTC & BET</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* ÉTAPE 2 : CTC, BET & Sécurité HSE */}
      {step === 2 && (
        <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-industrial space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-display font-extrabold text-base text-slate-900">
              2. Organismes de Contrôle CTC, BET & HSE
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Organisme National de Contrôle Technique (CTC)
              </label>
              <input
                type="text"
                value={ctcBureau}
                onChange={(e) => setCtcBureau(e.target.value)}
                placeholder="Ex: CTC Centre Agence Bab Ezzouar, CTC Ouest..."
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Bureau d’Études Techniques (BET Structures & Fluides)
              </label>
              <input
                type="text"
                value={betBureau}
                onChange={(e) => setBetBureau(e.target.value)}
                placeholder="Ex: BET Safir Ingénierie, BET Civil..."
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Maîtrise d’Œuvre (MOE / Architecte de suivi)
              </label>
              <input
                type="text"
                value={moeName}
                onChange={(e) => setMoeName(e.target.value)}
                placeholder="Ex: Cabinet ARCHI-DZ..."
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Responsable Sécurité de Chantier (HSE)
              </label>
              <input
                type="text"
                value={hseManager}
                onChange={(e) => setHseManager(e.target.value)}
                placeholder="Ex: Ing. Abdelkader Zenati..."
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex-1 h-12 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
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

      {/* ÉTAPE 3 : Lots Techniques & Sous-traitants */}
      {step === 3 && (
        <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-industrial space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="font-display font-extrabold text-base text-slate-900">
                3. Corps d’État & Entreprises ({lots.length})
              </h2>
            </div>
          </div>

          {/* Liste des lots configurés */}
          <div className="space-y-2">
            {lots.map((lot) => (
              <div
                key={lot.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-black">
                    {lot.code}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{lot.name}</div>
                    <div className="text-slate-500">
                      {lot.companyName} • {lot.managerName} ({lot.managerPhone})
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveLot(lot.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Formulaire ajout rapide de lot */}
          <div className="p-3.5 bg-orange-50/60 border border-orange-200 rounded-xl space-y-2.5 text-xs">
            <span className="font-extrabold text-slate-900 uppercase tracking-wide block">
              + Ajouter un sous-traitant / lot
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Code (ex: 04)"
                value={newLotCode}
                onChange={(e) => setNewLotCode(e.target.value)}
                className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold"
              />
              <input
                type="text"
                placeholder="Nom du Lot (ex: Menuiserie)"
                value={newLotName}
                onChange={(e) => setNewLotName(e.target.value)}
                className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Raison Sociale Entreprise"
                value={newLotCompany}
                onChange={(e) => setNewLotCompany(e.target.value)}
                className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold"
              />
              <input
                type="text"
                placeholder="Téléphone (+213...)"
                value={newLotPhone}
                onChange={(e) => setNewLotPhone(e.target.value)}
                className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold"
              />
            </div>
            <button
              type="button"
              onClick={handleAddLot}
              className="w-full h-10 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-lg flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Insérer ce lot</span>
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex-1 h-12 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="flex-2 h-12 bg-primary hover:bg-primary-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all uppercase tracking-wide"
            >
              <span>Suivant : Mise en Service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ÉTAPE 4 : Validation & Activation Immédiate */}
      {step === 4 && (
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-industrial space-y-5 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <h2 className="font-display font-extrabold text-xl text-slate-900">
              Prêt pour l’Activation sur Chantier !
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Les fiches de réserves, le registre CTC et l’annuaire des sous-traitants sont configurés.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Chantier :</span>
              <span className="font-bold text-slate-900">{name || 'Projet Algérie'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Wilaya & Commune :</span>
              <span className="font-bold text-slate-900">{wilaya} ({wilayaNumber}) • {commune}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Contrôle CTC :</span>
              <span className="font-bold text-emerald-700">{ctcBureau}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Lots Techniques :</span>
              <span className="font-bold text-slate-900">{lots.length} entreprises affiliées</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 h-12 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
            >
              Modifier
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="flex-2 h-14 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg transition-transform uppercase tracking-wider"
            >
              <Sparkles className="w-5 h-5" />
              <span>METTRE EN SERVICE LE CHANTIER</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
