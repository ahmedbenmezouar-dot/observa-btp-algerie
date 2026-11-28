'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import {
  LogementPromotion,
  PartieCommuneStanding,
  StatutLogement,
} from '../../types';
import {
  Building,
  Home,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Key,
  Users,
  Phone,
  Printer,
  Sparkles,
  ShieldCheck,
  FileText,
  Search,
  Filter,
  X,
  Droplets,
  Zap,
  ArrowRight,
  ChevronRight,
  Car,
  BadgeCheck,
  Layers,
  Upload,
  Download,
  FileSpreadsheet,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Edit2,
  Trash2,
} from 'lucide-react';
import * as XLSX from 'xlsx';

const WhatsAppIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
  </svg>
);

// MOCK DATA : Résidence Promotion Immobilière Haut Standing
const INITIAL_LOGEMENTS: LogementPromotion[] = [
  // Étage 6 (Attique / Penthouses)
  {
    id: 'log-601',
    numero: 'PENTHOUSE-01',
    bloc: 'Bloc A',
    etage: 6,
    type: 'PENTHOUSE',
    surfaceM2: 215,
    boxParking: 'Box Double N°01 & N°02 (S-1)',
    statut: 'CLES_REMISES',
    acquereur: {
      nom: 'Dr. Amine Zerrouki',
      telephone: '+213 661 22 33 44',
      email: 'a.zerrouki@algeria-health.dz',
      dateReservation: '15/01/2024',
      dateVisitePreLivraison: '10/10/2026',
      dateRemiseCles: '15/11/2026',
      optionsTMA: ['Marbre d’Espagne Thala', 'Cuisine Italienne Snaidero', 'Climatisation VRV Gainable Daikin', 'Visiophone IP Legrand'],
    },
    pieces: [
      { id: 'p1', nom: 'Hall Entrée & Dressing', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Grand Séjour & Terrasse Vue Mer', conforme: true, reservesCount: 0 },
      { id: 'p3', nom: 'Cuisine Équipée & Cellier', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'Suite Parentale avec Dressing & SDB', conforme: true, reservesCount: 0 },
      { id: 'p5', nom: 'Chambres Enfants (x2)', conforme: true, reservesCount: 0 },
      { id: 'p6', nom: 'Salle d’eau Invités', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 0,
    reservesLevees: 4,
    compteurs: { electriciteSonelgaz: 'E-8849201', gazSonelgaz: 'G-339201', eauSeorAde: 'W-99120' },
    nombreJeuxCles: 4,
  },
  {
    id: 'log-602',
    numero: 'PENTHOUSE-02',
    bloc: 'Bloc A',
    etage: 6,
    type: 'PENTHOUSE',
    surfaceM2: 198,
    boxParking: 'Box N°03 (S-1)',
    statut: 'PRET_A_LIVRER',
    acquereur: {
      nom: 'M. Sofiane Haddad (Dir. EURL Haddad)',
      telephone: '+213 550 88 77 66',
      email: 's.haddad@haddad-dz.com',
      dateReservation: '02/03/2024',
      dateVisitePreLivraison: '20/11/2026',
      optionsTMA: ['Marbre Blanc de Carrare', 'Volets Roulants Somfy Connectés', 'Sanitaires Suspendus Jacob Delafon'],
    },
    pieces: [
      { id: 'p1', nom: 'Hall Entrée', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Séjour & Terrasse', conforme: true, reservesCount: 0 },
      { id: 'p3', nom: 'Cuisine', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'Suite Parentale', conforme: true, reservesCount: 0 },
      { id: 'p5', nom: 'Chambre 2 & 3', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 0,
    reservesLevees: 3,
    compteurs: { electriciteSonelgaz: 'E-8849202', gazSonelgaz: 'G-339202', eauSeorAde: 'W-99121' },
    nombreJeuxCles: 3,
  },

  // Étage 5
  {
    id: 'log-501',
    numero: 'A501',
    bloc: 'Bloc A',
    etage: 5,
    type: 'F4',
    surfaceM2: 145,
    boxParking: 'Place N°11 (S-1)',
    statut: 'RESERVES_EN_COURS',
    acquereur: {
      nom: 'Mme Radia Belkacem',
      telephone: '+213 770 12 34 56',
      email: 'r.belkacem@gmail.com',
      dateReservation: '10/05/2024',
      dateVisitePreLivraison: '24/11/2026',
      optionsTMA: ['Dalle de sol Espagnole 120x60', 'Chauffage Central Radiateurs Chappée', 'Faux plafonds staff avec gorge lumineuse'],
    },
    pieces: [
      { id: 'p1', nom: 'Entrée', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Salon / Séjour', conforme: false, reservesCount: 1, remarques: 'Rayure sur baie vitrée aluminium côté sud' },
      { id: 'p3', nom: 'Cuisine', conforme: false, reservesCount: 1, remarques: 'Joint silicone sous évier à reprendre' },
      { id: 'p4', nom: 'Chambre 1 & 2', conforme: true, reservesCount: 0 },
      { id: 'p5', nom: 'Salle de bain', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 2,
    reservesLevees: 1,
    compteurs: { electriciteSonelgaz: 'E-8849501', gazSonelgaz: 'G-339501', eauSeorAde: 'W-99501' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-502',
    numero: 'A502',
    bloc: 'Bloc A',
    etage: 5,
    type: 'F3',
    surfaceM2: 98,
    boxParking: 'Place N°12 (S-1)',
    statut: 'PRET_A_LIVRER',
    acquereur: {
      nom: 'M. Karim Messaoudi',
      telephone: '+213 662 99 88 77',
      dateReservation: '18/06/2024',
      dateVisitePreLivraison: '22/11/2026',
      optionsTMA: ['Climatisation split LG Inverter', 'Porte blindée turque 1ère classe'],
    },
    pieces: [
      { id: 'p1', nom: 'Entrée', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Salon', conforme: true, reservesCount: 0 },
      { id: 'p3', nom: 'Cuisine', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'Chambres (x2)', conforme: true, reservesCount: 0 },
      { id: 'p5', nom: 'Salle d’eau', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 0,
    reservesLevees: 2,
    compteurs: { electriciteSonelgaz: 'E-8849502', gazSonelgaz: 'G-339502', eauSeorAde: 'W-99502' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-503',
    numero: 'A503',
    bloc: 'Bloc A',
    etage: 5,
    type: 'F4',
    surfaceM2: 138,
    boxParking: 'Place N°13 (S-1)',
    statut: 'EN_FINITIONS',
    acquereur: {
      nom: 'Disponible à la vente (Promoteur)',
      telephone: '+213 21 00 11 22',
      optionsTMA: ['Pack Standing Standard'],
    },
    pieces: [
      { id: 'p1', nom: 'Entrée', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Séjour', conforme: false, reservesCount: 1, remarques: 'Peinture 2ème couche en cours' },
      { id: 'p3', nom: 'Cuisine', conforme: false, reservesCount: 1, remarques: 'Faïence murale en cours de pose' },
      { id: 'p4', nom: 'Chambres', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 2,
    reservesLevees: 0,
    nombreJeuxCles: 3,
  },

  // Étage 4
  {
    id: 'log-401',
    numero: 'A401',
    bloc: 'Bloc A',
    etage: 4,
    type: 'F4',
    surfaceM2: 145,
    boxParking: 'Box N°08 (S-1)',
    statut: 'CLES_REMISES',
    acquereur: {
      nom: 'M. Nabil Bensaïd',
      telephone: '+213 555 44 33 22',
      email: 'bensaid.nabil@gmail.com',
      dateReservation: '22/01/2024',
      dateVisitePreLivraison: '12/11/2026',
      dateRemiseCles: '25/11/2026',
      optionsTMA: ['Marbre Thala Gris', 'Cuisine Équipée Allemande', 'Alarme Intégrée'],
    },
    pieces: [
      { id: 'p1', nom: 'Entrée & Salon', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Cuisine', conforme: true, reservesCount: 0 },
      { id: 'p3', nom: 'Chambres', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'SDB', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 0,
    reservesLevees: 3,
    compteurs: { electriciteSonelgaz: 'E-8849401', gazSonelgaz: 'G-339401', eauSeorAde: 'W-99401' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-402',
    numero: 'A402',
    bloc: 'Bloc A',
    etage: 4,
    type: 'F3',
    surfaceM2: 98,
    boxParking: 'Place N°14 (S-1)',
    statut: 'RESERVES_EN_COURS',
    acquereur: {
      nom: 'M. Samir Khelil',
      telephone: '+213 661 55 44 33',
      dateReservation: '08/04/2024',
      dateVisitePreLivraison: '26/11/2026',
    },
    pieces: [
      { id: 'p1', nom: 'Entrée', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Salon', conforme: false, reservesCount: 1, remarques: 'Prise RJ45 non câblée au salon' },
      { id: 'p3', nom: 'Cuisine', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'Chambre', conforme: false, reservesCount: 1, remarques: 'Poignée fenêtre oscillobattante dure' },
      { id: 'p5', nom: 'SDB', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 2,
    reservesLevees: 1,
    compteurs: { electriciteSonelgaz: 'E-8849402', gazSonelgaz: 'G-339402', eauSeorAde: 'W-99402' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-403',
    numero: 'A403',
    bloc: 'Bloc A',
    etage: 4,
    type: 'F4',
    surfaceM2: 138,
    boxParking: 'Place N°15 (S-1)',
    statut: 'PRET_A_LIVRER',
    acquereur: {
      nom: 'Mme Houda Mansour',
      telephone: '+213 771 66 55 44',
      dateReservation: '14/07/2024',
      dateVisitePreLivraison: '27/11/2026',
    },
    pieces: [
      { id: 'p1', nom: 'Entrée & Séjour', conforme: true, reservesCount: 0 },
      { id: 'p2', nom: 'Cuisine', conforme: true, reservesCount: 0 },
      { id: 'p3', nom: 'Chambres (x3)', conforme: true, reservesCount: 0 },
      { id: 'p4', nom: 'Salles d’eau (x2)', conforme: true, reservesCount: 0 },
    ],
    totalReserves: 0,
    reservesLevees: 2,
    compteurs: { electriciteSonelgaz: 'E-8849403', gazSonelgaz: 'G-339403', eauSeorAde: 'W-99403' },
    nombreJeuxCles: 3,
  },

  // Étage 1 à 3 & RDC
  {
    id: 'log-301',
    numero: 'A301',
    bloc: 'Bloc A',
    etage: 3,
    type: 'F4',
    surfaceM2: 145,
    boxParking: 'Place N°16 (S-1)',
    statut: 'PRET_A_LIVRER',
    acquereur: {
      nom: 'M. Yazid Cherif',
      telephone: '+213 550 11 99 88',
      dateReservation: '01/02/2024',
      dateVisitePreLivraison: '20/11/2026',
    },
    pieces: [{ id: 'p1', nom: 'Toutes pièces inspectées', conforme: true, reservesCount: 0 }],
    totalReserves: 0,
    reservesLevees: 3,
    compteurs: { electriciteSonelgaz: 'E-8849301', gazSonelgaz: 'G-339301', eauSeorAde: 'W-99301' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-302',
    numero: 'A302',
    bloc: 'Bloc A',
    etage: 3,
    type: 'F3',
    surfaceM2: 98,
    boxParking: 'Place N°17 (S-1)',
    statut: 'RESERVES_EN_COURS',
    acquereur: {
      nom: 'M. Othmane Taleb',
      telephone: '+213 661 44 22 11',
      dateReservation: '19/03/2024',
      dateVisitePreLivraison: '25/11/2026',
    },
    pieces: [
      { id: 'p1', nom: 'Séjour', conforme: false, reservesCount: 1, remarques: 'Cache prise TV déboîté' },
      { id: 'p2', nom: 'SDB', conforme: false, reservesCount: 1, remarques: 'Pression mitigé douche à vérifier' },
    ],
    totalReserves: 2,
    reservesLevees: 0,
    compteurs: { electriciteSonelgaz: 'E-8849302', gazSonelgaz: 'G-339302', eauSeorAde: 'W-99302' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-201',
    numero: 'A201',
    bloc: 'Bloc A',
    etage: 2,
    type: 'F4',
    surfaceM2: 145,
    boxParking: 'Place N°18 (S-1)',
    statut: 'CLES_REMISES',
    acquereur: {
      nom: 'Mme Meriem Saïdi',
      telephone: '+213 770 88 99 00',
      dateRemiseCles: '18/11/2026',
    },
    pieces: [{ id: 'p1', nom: 'Toutes pièces conformes', conforme: true, reservesCount: 0 }],
    totalReserves: 0,
    reservesLevees: 4,
    compteurs: { electriciteSonelgaz: 'E-8849201', gazSonelgaz: 'G-339201', eauSeorAde: 'W-99201' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-101',
    numero: 'A101',
    bloc: 'Bloc A',
    etage: 1,
    type: 'F4',
    surfaceM2: 145,
    boxParking: 'Place N°19 (S-1)',
    statut: 'PRET_A_LIVRER',
    acquereur: {
      nom: 'M. Lamine Boumediene',
      telephone: '+213 551 22 33 44',
      dateVisitePreLivraison: '21/11/2026',
    },
    pieces: [{ id: 'p1', nom: 'Logement réceptionné 0 réserve', conforme: true, reservesCount: 0 }],
    totalReserves: 0,
    reservesLevees: 2,
    compteurs: { electriciteSonelgaz: 'E-8849101', gazSonelgaz: 'G-339101', eauSeorAde: 'W-99101' },
    nombreJeuxCles: 3,
  },
  {
    id: 'log-001',
    numero: 'RDC-01',
    bloc: 'Bloc A',
    etage: 0,
    type: 'F3',
    surfaceM2: 110,
    boxParking: 'Box N°05 (S-1)',
    statut: 'RESERVES_EN_COURS',
    acquereur: {
      nom: 'M. Hichem Fekir',
      telephone: '+213 661 77 88 99',
      dateVisitePreLivraison: '28/11/2026',
    },
    pieces: [
      { id: 'p1', nom: 'Jardin privatif', conforme: false, reservesCount: 1, remarques: 'Évacuation regard pluvial bouché par résidus de ciment' },
    ],
    totalReserves: 1,
    reservesLevees: 1,
    compteurs: { electriciteSonelgaz: 'E-8849001', gazSonelgaz: 'G-339001', eauSeorAde: 'W-99001' },
    nombreJeuxCles: 3,
  },
];

// MOCK DATA : Parties Communes & Équipements de Standing
const INITIAL_PARTIES_COMMUNES: PartieCommuneStanding[] = [
  {
    id: 'pc-1',
    titre: 'Bâche à Eau 60 000 L & Groupe Hydrophore Triplex',
    categorie: 'EAU_HYDROPHORE',
    description: 'Cuve béton armé étanchée + 3 pompes Grundfos en cascade pour alimentation en eau potable 24h/24 garantie sous 4.5 bars.',
    conforme: true,
    statut: 'CONFORME',
    prestataire: 'SARL Hydro-Fluides Algérie',
    dateDernierEssai: '25/11/2026',
    details: 'Essai de pression statique et dynamique validé. Basculement automatique pompe de secours OK. Flotteurs électriques opérationnels.',
  },
  {
    id: 'pc-2',
    titre: 'Groupe Électrogène Insonorisé 150 kVA avec Inverseur ATS',
    categorie: 'GROUPE_ELECTROGENE',
    description: 'Secours automatique en cas de coupure Sonelgaz pour : bâche à eau, ascenseurs, éclairage secours, désenfumage.',
    conforme: true,
    statut: 'CONFORME',
    prestataire: 'EURL Electro-Alger Câblage & Perkins DZ',
    dateDernierEssai: '24/11/2026',
    details: 'Démarrage automatique en moins de 8 secondes après coupure réseau simulée. Cuve fioul 500 L remplie.',
  },
  {
    id: 'pc-3',
    titre: '2 Ascenseurs Schindler 8 Personnes (Cabine Standing Inox Brossé)',
    categorie: 'ASCENSEURS',
    description: 'Vitesse 1.6 m/s, système télé-surveillance 24/7, pesée de charge et système de rappel automatique au niveau RDC en cas d’incendie.',
    conforme: true,
    statut: 'CONFORME',
    prestataire: 'SARL Atlas Ascenseurs DZ (Agréé CTC)',
    dateDernierEssai: '22/11/2026',
    details: 'PV d’épreuve de charge et parachute validé par le bureau CTC Centre Bab Ezzouar.',
  },
  {
    id: 'pc-4',
    titre: 'Hall d’Accueil Standing en Marbre & Vidéophonie IP',
    categorie: 'ACCUEIL_SECURITE',
    description: 'Revêtement sol & mur marbre poli, porte automatique vitrée, digicode sécurisé, 12 caméras de vidéosurveillance Full HD.',
    conforme: false,
    statut: 'A_VERIFIER',
    prestataire: 'EURL Céramique & Déco Tipaza + SARL Secur-Tech',
    dateDernierEssai: '27/11/2026',
    details: 'Caméra d’angle parking niveau -1 en attente de raccordement fibre optique. Platine de rue hall opérationnelle.',
  },
  {
    id: 'pc-5',
    titre: 'Parking Sous-Sol 2 Niveaux Résine Époxy & Porte Sectionnelle',
    categorie: 'PARKING_SOUS_SOL',
    description: 'Revêtement résine époxy antidérapant haute résistance, marquage au sol places privatives, télécommandes radio sécurisées.',
    conforme: true,
    statut: 'CONFORME',
    prestataire: 'SARL BTP El Moustakbal',
    dateDernierEssai: '26/11/2026',
    details: 'Porte sectionnelle motorisée Hormann testée avec 60 cycles consécutifs. Éclairage LED avec détecteurs de présence.',
  },
];

export default function PromotionImmobilierePage() {
  const { activeChantier } = useApp();

  const [logements, setLogements] = useState<LogementPromotion[]>(INITIAL_LOGEMENTS);
  const [partiesCommunes, setPartiesCommunes] = useState<PartieCommuneStanding[]>(INITIAL_PARTIES_COMMUNES);

  // Modale Ajouter / Modifier Équipement / Partie Commune
  const [showAddPartieCommuneModal, setShowAddPartieCommuneModal] = useState(false);
  const [editingPcId, setEditingPcId] = useState<string | null>(null);
  const [newPcTitre, setNewPcTitre] = useState('');
  const [newPcCategorie, setNewPcCategorie] = useState<PartieCommuneStanding['categorie']>('EAU_HYDROPHORE');
  const [newPcDescription, setNewPcDescription] = useState('');
  const [newPcPrestataire, setNewPcPrestataire] = useState('');
  const [newPcDetails, setNewPcDetails] = useState('');

  // Charger depuis le localStorage au montage si existant
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLog = localStorage.getItem('observa_promotion_logements');
      if (savedLog) {
        try {
          const parsed = JSON.parse(savedLog);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLogements(parsed);
          }
        } catch (e) {
          console.error('Erreur lecture localStorage:', e);
        }
      }

      const savedPc = localStorage.getItem('observa_promotion_parties_communes');
      if (savedPc) {
        try {
          const parsedPc = JSON.parse(savedPc);
          if (Array.isArray(parsedPc) && parsedPc.length > 0) {
            setPartiesCommunes(parsedPc);
          }
        } catch (e) {
          console.error('Erreur lecture parties communes:', e);
        }
      }
    }
  }, []);

  // Basculer la conformité d'une partie commune
  const handleTogglePartieCommuneConformite = (id: string) => {
    setPartiesCommunes((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          const nextConforme = !item.conforme;
          return {
            ...item,
            conforme: nextConforme,
            statut: nextConforme ? ('CONFORME' as const) : ('A_VERIFIER' as const),
            dateDernierEssai: new Date().toLocaleDateString('fr-FR'),
          };
        }
        return item;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('observa_promotion_parties_communes', JSON.stringify(updated));
      }
      return updated;
    });
  };

  // Ouvrir la modale pour modifier un équipement existant
  const handleEditPartieCommune = (pc: PartieCommuneStanding) => {
    setEditingPcId(pc.id);
    setNewPcTitre(pc.titre);
    setNewPcCategorie(pc.categorie);
    setNewPcDescription(pc.description);
    setNewPcPrestataire(pc.prestataire);
    setNewPcDetails(pc.details);
    setShowAddPartieCommuneModal(true);
  };

  // Supprimer un équipement
  const handleDeletePartieCommune = (id: string) => {
    if (confirm('Voulez-vous vraiment supprimer cet équipement des parties communes ?')) {
      const updated = partiesCommunes.filter((pc) => pc.id !== id);
      setPartiesCommunes(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('observa_promotion_parties_communes', JSON.stringify(updated));
      }
    }
  };

  // Ajouter ou enregistrer les modifications d'un équipement
  const handleSavePartieCommune = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPcTitre.trim()) return;

    let updatedList: PartieCommuneStanding[];
    if (editingPcId) {
      updatedList = partiesCommunes.map((pc) => {
        if (pc.id === editingPcId) {
          return {
            ...pc,
            titre: newPcTitre.trim(),
            categorie: newPcCategorie,
            description: newPcDescription.trim() || 'Équipement collectif de standing',
            prestataire: newPcPrestataire.trim() || 'Entreprise Générale BTP',
            details: newPcDetails.trim() || pc.details,
          };
        }
        return pc;
      });
    } else {
      const newElement: PartieCommuneStanding = {
        id: `pc-${Date.now()}`,
        titre: newPcTitre.trim(),
        categorie: newPcCategorie,
        description: newPcDescription.trim() || 'Équipement collectif de standing',
        conforme: false,
        statut: 'A_VERIFIER',
        prestataire: newPcPrestataire.trim() || 'Entreprise Générale BTP',
        dateDernierEssai: new Date().toLocaleDateString('fr-FR'),
        details: newPcDetails.trim() || 'En attente d’essais techniques et validation contradictoire.',
      };
      updatedList = [...partiesCommunes, newElement];
    }

    setPartiesCommunes(updatedList);
    if (typeof window !== 'undefined') {
      localStorage.setItem('observa_promotion_parties_communes', JSON.stringify(updatedList));
    }

    setEditingPcId(null);
    setNewPcTitre('');
    setNewPcDescription('');
    setNewPcPrestataire('');
    setNewPcDetails('');
    setShowAddPartieCommuneModal(false);
  };

  const [activeTab, setActiveTab] = useState<'MATRICE' | 'ACQUEREURS' | 'PARTIES_COMMUNES'>('MATRICE');
  const [filterBloc, setFilterBloc] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modale Fiche Logement
  const [selectedLogement, setSelectedLogement] = useState<LogementPromotion | null>(null);

  // Modale PV de Livraison Officiel
  const [showPvModal, setShowPvModal] = useState<boolean>(false);

  // État Modale Import Excel / Sheets
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [importMethod, setImportMethod] = useState<'FILE' | 'PASTE' | 'SHEETS'>('FILE');
  const [pastedText, setPastedText] = useState<string>('');
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState<string>('');
  const [previewLogements, setPreviewLogements] = useState<LogementPromotion[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // Helper pour normaliser les statuts importés
  const normalizeStatut = (val: any): StatutLogement => {
    const s = String(val || '').toUpperCase().trim();
    if (s.includes('CLE') || s.includes('LIVR') || s.includes('REMIS')) return 'CLES_REMISES';
    if (s.includes('PRET') || s.includes('ZERO') || s.includes('BON')) return 'PRET_A_LIVRER';
    if (s.includes('RESERVE') || s.includes('INSTANCE') || s.includes('DEFICIT')) return 'RESERVES_EN_COURS';
    return 'EN_FINITIONS';
  };

  // Convertir des lignes brutes (JSON ou tableau) en LogementPromotion[]
  const parseRowsToLogements = (rawRows: any[]): LogementPromotion[] => {
    if (!rawRows || !rawRows.length) return [];
    
    return rawRows
      .filter((row) => {
        // Ignorer lignes vides
        const keys = Object.keys(row);
        return keys.some((k) => String(row[k] || '').trim().length > 0);
      })
      .map((row, idx) => {
        // Recherche clé insensible à la casse
        const findVal = (...aliases: string[]) => {
          for (const alias of aliases) {
            for (const k of Object.keys(row)) {
              if (k.trim().toLowerCase() === alias.toLowerCase()) {
                return row[k];
              }
            }
          }
          return undefined;
        };

        const numero = String(findVal('numero', 'num', 'logement', 'appt', 'appartement', 'n°') || `L-${idx + 1}`).trim();
        const bloc = String(findVal('bloc', 'batiment', 'bat', 'tour', 'immeuble') || 'Bloc A').trim();
        const etageRaw = findVal('etage', 'niveau', 'étage');
        const etage = !isNaN(Number(etageRaw)) ? Number(etageRaw) : (numero.match(/\d+/) ? Math.floor(Number(numero.match(/\d+/)![0]) / 100) : 1);
        const normalizeType = (t: string): 'F2' | 'F3' | 'F4' | 'F5' | 'DUPLEX' | 'PENTHOUSE' => {
          const up = t.toUpperCase().trim();
          if (up.includes('PENTHOUSE') || up.includes('PENT')) return 'PENTHOUSE';
          if (up.includes('DUPLEX')) return 'DUPLEX';
          if (up.includes('F5')) return 'F5';
          if (up.includes('F4')) return 'F4';
          if (up.includes('F2')) return 'F2';
          return 'F3';
        };

        const type = normalizeType(String(findVal('type', 'typologie', 'modele') || 'F3'));
        const surfaceRaw = findVal('surfacem2', 'surface', 'superficie', 'm2', 'sup');
        const surfaceM2 = !isNaN(Number(surfaceRaw)) ? Number(surfaceRaw) : 100;
        const boxParking = findVal('boxparking', 'box', 'parking', 'garage', 'stationnement') ? String(findVal('boxparking', 'box', 'parking', 'garage', 'stationnement')).trim() : undefined;
        const statut = normalizeStatut(findVal('statut', 'etat', 'status', 'situation'));

        // Données Acquéreur
        const nom = findVal('acquereurnom', 'acquereur', 'client', 'proprietaire', 'nom');
        const tel = findVal('acquereurtel', 'telephone', 'mobile', 'tel', 'contact');
        const email = findVal('acquereuremail', 'email', 'mail');
        const dateResa = findVal('datereservation', 'reservation', 'date_achat');
        const dateVisite = findVal('datevisite', 'visite', 'prelivraison', 'date_visite');
        const optionsTMARaw = findVal('optionstma', 'tma', 'options', 'finition');

        let acquereur = undefined;
        if (nom || tel || email) {
          acquereur = {
            nom: String(nom || 'Client Réservataire').trim(),
            telephone: tel ? String(tel).trim() : '+213 550 00 00 00',
            email: email ? String(email).trim() : undefined,
            dateReservation: dateResa ? String(dateResa).trim() : '01/06/2024',
            dateVisitePreLivraison: dateVisite ? String(dateVisite).trim() : undefined,
            optionsTMA: optionsTMARaw ? String(optionsTMARaw).split(';').map((s) => s.trim()).filter(Boolean) : undefined,
          };
        }

        const totalReservesRaw = findVal('totalreserves', 'reserves', 'nb_reserves');
        const totalReserves = !isNaN(Number(totalReservesRaw)) ? Number(totalReservesRaw) : (statut === 'RESERVES_EN_COURS' ? 2 : 0);
        const reservesLeveesRaw = findVal('reserveslevees', 'levees', 'leve');
        const reservesLevees = !isNaN(Number(reservesLeveesRaw)) ? Number(reservesLeveesRaw) : (statut === 'PRET_A_LIVRER' || statut === 'CLES_REMISES' ? 2 : 0);

        return {
          id: `log-imp-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
          numero,
          bloc,
          etage,
          type,
          surfaceM2,
          boxParking,
          statut,
          acquereur,
          pieces: [
            { id: 'p1', nom: 'Hall Entrée & Dégagement', conforme: totalReserves === 0, reservesCount: totalReserves > 0 ? 1 : 0 },
            { id: 'p2', nom: 'Salon / Séjour', conforme: true, reservesCount: 0 },
            { id: 'p3', nom: 'Cuisine & Séchoir', conforme: totalReserves <= 1, reservesCount: totalReserves > 1 ? 1 : 0 },
            { id: 'p4', nom: 'Chambres & Salle de bain', conforme: true, reservesCount: 0 },
          ],
          totalReserves,
          reservesLevees,
          compteurs: {
            electriciteSonelgaz: `E-${Math.floor(1000000 + Math.random() * 9000000)}`,
            gazSonelgaz: `G-${Math.floor(100000 + Math.random() * 900000)}`,
            eauSeorAde: `W-${Math.floor(10000 + Math.random() * 90000)}`,
          },
          nombreJeuxCles: 3,
        };
      });
  };

  // Télécharger la matrice complète actualisée en Excel (.xlsx) avec les vrais statuts
  const handleExportUpdatedExcel = () => {
    const exportData = logements.map((log) => ({
      Numero: log.numero,
      Bloc: log.bloc,
      Etage: log.etage,
      Type: log.type,
      SurfaceM2: log.surfaceM2,
      BoxParking: log.boxParking || '',
      Statut:
        log.statut === 'CLES_REMISES'
          ? 'Clés Remises (Livré)'
          : log.statut === 'PRET_A_LIVRER'
          ? 'Prêt à Livrer (0 Réserve)'
          : log.statut === 'RESERVES_EN_COURS'
          ? 'Réserves en cours de levée'
          : 'En finitions',
      CodeStatut: log.statut,
      TotalReservesActives: log.totalReserves,
      ReservesLevees: log.reservesLevees,
      PiecesNonConformes: log.pieces
        .filter((p) => !p.conforme)
        .map((p) => `${p.nom}${p.remarques ? ` (${p.remarques})` : ''}`)
        .join(' ; ') || 'Aucune (Conforme)',
      AcquereurNom: log.acquereur?.nom || '',
      AcquereurTel: log.acquereur?.telephone || '',
      AcquereurEmail: log.acquereur?.email || '',
      DateReservation: log.acquereur?.dateReservation || '',
      DateVisitePreLivraison: log.acquereur?.dateVisitePreLivraison || '',
      DateRemiseCles: log.acquereur?.dateRemiseCles || '',
      OptionsTMA: log.acquereur?.optionsTMA ? log.acquereur.optionsTMA.join(' ; ') : '',
      CompteurElectricite: log.compteurs?.electriciteSonelgaz || '',
      CompteurGaz: log.compteurs?.gazSonelgaz || '',
      CompteurEau: log.compteurs?.eauSeorAde || '',
      NombreJeuxCles: log.nombreJeuxCles || 3,
    }));

    const wsLogements = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsLogements, 'Logements & Livraisons');

    // Ajouter feuille récapitulative des Parties Communes
    const exportPcData = partiesCommunes.map((pc) => ({
      Equipement: pc.titre,
      Categorie: pc.categorie,
      Statut: pc.conforme ? 'Conforme ✓' : 'À Vérifier',
      Prestataire: pc.prestataire,
      DernierEssai: pc.dateDernierEssai,
      Description: pc.description,
      DetailsTechniques: pc.details,
    }));
    const wsPc = XLSX.utils.json_to_sheet(exportPcData);
    XLSX.utils.book_append_sheet(wb, wsPc, 'Parties Communes');

    const todayStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `matrice_promotion_a_jour_${todayStr}.xlsx`);
  };

  // 1. Télécharger un modèle Excel exemple
  const handleDownloadTemplate = () => {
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
        AcquereurEmail: 'rachid.benali@gmail.com',
        DateReservation: '15/01/2024',
        DateVisite: '20/11/2026',
        OptionsTMA: 'Dalle de sol 80x80; Chauffage central',
        TotalReserves: 0,
        ReservesLevees: 2,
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
        AcquereurEmail: 'a.zerrouki@yahoo.fr',
        DateReservation: '10/02/2024',
        DateVisite: '24/11/2026',
        OptionsTMA: 'Cuisine équipée haut standing',
        TotalReserves: 2,
        ReservesLevees: 1,
      },
      {
        Numero: 'A201',
        Bloc: 'Bloc A',
        Etage: 2,
        Type: 'F4',
        SurfaceM2: 142,
        BoxParking: 'Box N°03 (S-1)',
        Statut: 'CLES_REMISES',
        AcquereurNom: 'Dr. Kamel Haddad',
        AcquereurTel: '+213 770 99 88 77',
        AcquereurEmail: 'dr.haddad@clinique.dz',
        DateReservation: '05/01/2024',
        DateVisite: '18/11/2026',
        OptionsTMA: 'Porte blindée Turque; Sanitaire suspendu',
        TotalReserves: 0,
        ReservesLevees: 3,
      },
      {
        Numero: 'B101',
        Bloc: 'Bloc B',
        Etage: 1,
        Type: 'F3',
        SurfaceM2: 95,
        BoxParking: 'Place N°08 (S-1)',
        Statut: 'EN_FINITIONS',
        AcquereurNom: 'M. Sofiane Belkacem',
        AcquereurTel: '+213 662 33 44 55',
        AcquereurEmail: '',
        DateReservation: '20/03/2024',
        DateVisite: '',
        OptionsTMA: '',
        TotalReserves: 0,
        ReservesLevees: 0,
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Matrice Logements Promotion');
    XLSX.writeFile(wb, 'modele_promotion_immobiliere_observa.xlsx');
  };

  // 2. Traitement du fichier uploadé (.xlsx, .xls, .csv)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = wb.SheetNames[0];
        const ws = wb.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(ws);
        
        if (!rawJson || rawJson.length === 0) {
          setImportError('Le fichier semble vide ou ne contient aucune ligne valide.');
          return;
        }

        const parsed = parseRowsToLogements(rawJson);
        if (parsed.length === 0) {
          setImportError('Impossible d’identifier les colonnes (Numéro, Bloc, Type, Surface...). Téléchargez le modèle.');
          return;
        }

        setPreviewLogements(parsed);
        setImportSuccess(`${parsed.length} logement(s) détecté(s) avec succès depuis le fichier.`);
      } catch (err: any) {
        console.error(err);
        setImportError(`Erreur lors de la lecture du fichier : ${err.message || 'Format non reconnu'}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  // 3. Traitement Copier-Coller depuis Google Sheets ou Excel
  const handleParsePastedText = () => {
    setImportError(null);
    setImportSuccess(null);
    if (!pastedText.trim()) {
      setImportError('Veuillez coller le tableau copié depuis votre Google Sheets ou Excel.');
      return;
    }

    try {
      // Découper par lignes
      const lines = pastedText.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setImportError('Le texte collé doit comporter au moins une ligne d’en-tête et une ligne de données.');
        return;
      }

      // Détecter délimiteur : tabulation (\t) pour sheets/excel, sinon virgule (,) ou point-virgule (;)
      const firstLine = lines[0];
      let delimiter = '\t';
      if (firstLine.includes('\t')) delimiter = '\t';
      else if (firstLine.includes(';')) delimiter = ';';
      else if (firstLine.includes(',')) delimiter = ',';

      const headers = firstLine.split(delimiter).map((h) => h.replace(/^["']|["']$/g, '').trim());
      const rawRows = lines.slice(1).map((line) => {
        const cols = line.split(delimiter).map((c) => c.replace(/^["']|["']$/g, '').trim());
        const rowObj: any = {};
        headers.forEach((h, i) => {
          rowObj[h] = cols[i] !== undefined ? cols[i] : '';
        });
        return rowObj;
      });

      const parsed = parseRowsToLogements(rawRows);
      if (parsed.length === 0) {
        setImportError('Aucun logement n’a pu être extrait. Vérifiez les en-têtes collés.');
        return;
      }

      setPreviewLogements(parsed);
      setImportSuccess(`${parsed.length} logement(s) importé(s) depuis le presse-papier.`);
    } catch (err: any) {
      setImportError(`Erreur d'analyse : ${err.message}`);
    }
  };

  // 4. Traitement URL Google Sheets public (export CSV)
  const handleFetchGoogleSheets = async () => {
    setImportError(null);
    setImportSuccess(null);
    if (!googleSheetsUrl.trim()) {
      setImportError('Veuillez renseigner le lien de votre feuille Google Sheets.');
      return;
    }

    try {
      // Transformer le lien Google Sheets en lien d'export CSV si c'est une URL docs.google.com/spreadsheets/d/ID/edit
      let exportUrl = googleSheetsUrl.trim();
      const match = exportUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        const sheetId = match[1];
        // Chercher gid éventuel
        const gidMatch = exportUrl.match(/gid=([0-9]+)/);
        const gid = gidMatch ? gidMatch[1] : '0';
        exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
      }

      const res = await fetch(exportUrl);
      if (!res.ok) {
        throw new Error(`Google Sheets a renvoyé l'erreur HTTP ${res.status}. Assurez-vous que le lien est partagé en 'Tous les utilisateurs disposant du lien peuvent consulter'.`);
      }
      const csvText = await res.text();
      const wb = XLSX.read(csvText, { type: 'string' });
      const firstSheetName = wb.SheetNames[0];
      const ws = wb.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json(ws);

      const parsed = parseRowsToLogements(rawJson);
      if (parsed.length === 0) {
        setImportError('Le Google Sheets a été lu mais aucun logement n’a été identifié. Téléchargez le modèle Excel pour adapter vos colonnes.');
        return;
      }

      setPreviewLogements(parsed);
      setImportSuccess(`${parsed.length} logement(s) synchronisé(s) depuis votre Google Sheets.`);
    } catch (err: any) {
      console.error(err);
      setImportError(`Impossible de charger le Google Sheet en direct : ${err.message}. Conseil : Utilisez l'onglet 'Copier-Coller' (sélectionnez votre tableau sur Google Sheets, faites Ctrl+C puis collez-le ici).`);
    }
  };

  // 5. Confirmer et enregistrer l'import (Remplacement ou Ajout)
  const handleConfirmImport = (mode: 'REPLACE' | 'APPEND') => {
    if (previewLogements.length === 0) return;

    let updatedList: LogementPromotion[];
    if (mode === 'REPLACE') {
      updatedList = previewLogements;
    } else {
      // Éviter doublons sur le numéro de logement
      const existingNums = new Set(logements.map((l) => `${l.bloc}-${l.numero}`));
      const newItems = previewLogements.filter((l) => !existingNums.has(`${l.bloc}-${l.numero}`));
      updatedList = [...logements, ...newItems];
    }

    setLogements(updatedList);
    if (typeof window !== 'undefined') {
      localStorage.setItem('observa_promotion_logements', JSON.stringify(updatedList));
    }

    setShowImportModal(false);
    setPreviewLogements([]);
    setImportSuccess(null);
    setPastedText('');
    setGoogleSheetsUrl('');
  };

  // Filtrage
  const filteredLogements = logements.filter((l) => {
    if (filterBloc !== 'TOUS' && l.bloc !== filterBloc) return false;
    if (filterStatut !== 'TOUS' && l.statut !== filterStatut) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = l.numero.toLowerCase().includes(q);
      const matchNom = l.acquereur?.nom.toLowerCase().includes(q) || false;
      const matchType = l.type.toLowerCase().includes(q);
      if (!matchNum && !matchNom && !matchType) return false;
    }
    return true;
  });

  // Statistiques calculées
  const totalLogements = logements.length;
  const pretsLivrer = logements.filter((l) => l.statut === 'PRET_A_LIVRER').length;
  const reservesEnCours = logements.filter((l) => l.statut === 'RESERVES_EN_COURS').length;
  const clesRemises = logements.filter((l) => l.statut === 'CLES_REMISES').length;
  const enFinitions = logements.filter((l) => l.statut === 'EN_FINITIONS').length;
  const tauxLivraison = Math.round(((clesRemises + pretsLivrer) / totalLogements) * 100);

  // Génération WhatsApp pour inviter l'acquéreur
  const getWhatsAppAcquereurUrl = (log: LogementPromotion) => {
    if (!log.acquereur?.telephone) return '#';
    const cleanPhone = log.acquereur.telephone.replace(/[\s\+\-\.]/g, '').replace(/^0/, '213');
    const msg = `Bonjour ${log.acquereur.nom},\n\nNous avons le plaisir de vous informer que votre appartement *${log.numero} (${log.type} • ${log.surfaceM2}m²)* de la Résidence Les Oliviers est prêt pour la visite de livraison.\n\nMerci de nous contacter pour convenir de la date officielle de remise des clés et signature du PV.\n\n_Promotion Immobilière El Djazair BTP_`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  // Basculer la conformité / levée d'une réserve de pièce
  const handleTogglePieceConformite = (pieceId: string) => {
    if (!selectedLogement) return;

    const updatedPieces = selectedLogement.pieces.map((p) => {
      if (p.id === pieceId) {
        const nextConforme = !p.conforme;
        return {
          ...p,
          conforme: nextConforme,
          reservesCount: nextConforme ? 0 : 1,
          remarques: nextConforme ? undefined : (p.remarques || 'Réserve signalée lors de la visite'),
        };
      }
      return p;
    });

    const activeReserves = updatedPieces.filter((p) => !p.conforme).length;
    let nextStatut = selectedLogement.statut;
    if (activeReserves === 0) {
      if (nextStatut === 'RESERVES_EN_COURS') nextStatut = 'PRET_A_LIVRER';
    } else {
      if (nextStatut === 'PRET_A_LIVRER' || nextStatut === 'CLES_REMISES') nextStatut = 'RESERVES_EN_COURS';
    }

    const updatedLogement: LogementPromotion = {
      ...selectedLogement,
      pieces: updatedPieces,
      totalReserves: activeReserves,
      statut: nextStatut,
    };

    setSelectedLogement(updatedLogement);

    // Mettre à jour dans la liste générale et dans le localStorage
    setLogements((prev) => {
      const newList = prev.map((l) => (l.id === selectedLogement.id ? updatedLogement : l));
      if (typeof window !== 'undefined') {
        localStorage.setItem('observa_promotion_logements', JSON.stringify(newList));
      }
      return newList;
    });
  };

  // Basculer l'état d'un logement en "Clés Remises"
  const handleMarkClesRemises = (logId: string) => {
    const today = new Date().toLocaleDateString('fr-FR');
    setLogements((prev) =>
      prev.map((l) => {
        if (l.id === logId) {
          return {
            ...l,
            statut: 'CLES_REMISES',
            acquereur: l.acquereur
              ? { ...l.acquereur, dateRemiseCles: today }
              : undefined,
          };
        }
        return l;
      })
    );
    if (selectedLogement && selectedLogement.id === logId) {
      setSelectedLogement((prev) =>
        prev
          ? {
              ...prev,
              statut: 'CLES_REMISES',
              acquereur: prev.acquereur
                ? { ...prev.acquereur, dateRemiseCles: today }
                : undefined,
            }
          : null
      );
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* 1. Header du Programme Immobilier Standing */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Promotion Immobilière Privée • VEFA Standing</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px] font-bold">
                Wilaya d'Alger (16) • Bab Ezzouar / Hydra
              </span>
            </div>
            <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight">
              Résidence Les Oliviers • Suivi Logements & Livraisons
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Gestion de la pré-livraison acquéreur, levée de réserves par appartement, suivi des TMA (choix de matériaux) et remise des clés officielle.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Bouton Télécharger Excel à Jour */}
            <button
              onClick={handleExportUpdatedExcel}
              className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-md transition-all border border-emerald-400/30"
              title="Télécharger la matrice complète actualisée avec les changements de statut, réserves levées et remises des clés"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger Excel à Jour</span>
            </button>

            {/* Bouton Importer Excel / Sheets */}
            <button
              onClick={() => {
                setShowImportModal(true);
                setImportError(null);
                setImportSuccess(null);
                setPreviewLogements([]);
              }}
              className="h-10 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs flex items-center gap-2 border border-slate-700 transition-all"
              title="Importer un fichier Excel (.xlsx/.csv) ou copier/coller depuis Google Sheets"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Importer Fichier</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('section-parties-communes');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                setActiveTab('PARTIES_COMMUNES');
              }}
              className="h-10 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs flex items-center gap-2 border border-slate-700 transition-all cursor-pointer"
              title="Accéder directement aux parties communes et équipements de standing"
            >
              <Droplets className="w-4 h-4 text-blue-400" />
              <span>Bâche & Équipements</span>
            </button>

            <button
              onClick={() => window.print()}
              className="h-10 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer État</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés Promoteur */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-800/80 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Logements</span>
            <span className="text-2xl font-black text-white">{totalLogements}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">36 appartements</span>
          </div>
          <div className="bg-emerald-950/40 p-3 rounded-2xl border border-emerald-500/30">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block">Clés Remises ✓</span>
            <span className="text-2xl font-black text-emerald-300">{clesRemises}</span>
            <span className="text-[10px] text-emerald-400 block mt-0.5">PV signés</span>
          </div>
          <div className="bg-blue-950/40 p-3 rounded-2xl border border-blue-500/30">
            <span className="text-[10px] uppercase font-bold text-blue-400 block">Prêts à Livrer (0 rés.)</span>
            <span className="text-2xl font-black text-blue-300">{pretsLivrer}</span>
            <span className="text-[10px] text-blue-400 block mt-0.5">Visite OK</span>
          </div>
          <div className="bg-amber-950/40 p-3 rounded-2xl border border-amber-500/30">
            <span className="text-[10px] uppercase font-bold text-amber-400 block">Réserves en Cours</span>
            <span className="text-2xl font-black text-amber-300">{reservesEnCours}</span>
            <span className="text-[10px] text-amber-400 block mt-0.5">Reprises sous 48h</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Taux de Livrabilité</span>
            <span className="text-2xl font-black text-primary">{tauxLivraison}%</span>
            <div className="w-full bg-slate-700 h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${tauxLivraison}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Onglets de Navigation du Module Promotion (Grid adaptative sans slide horizontal) */}
      <div id="section-parties-communes" className="bg-slate-100 dark:bg-slate-800/70 p-1.5 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
        <button
          onClick={() => setActiveTab('MATRICE')}
          className={`h-11 px-2 sm:px-4 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all text-center ${
            activeTab === 'MATRICE'
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span className="truncate">Matrice Logements ({totalLogements})</span>
        </button>

        <button
          onClick={() => setActiveTab('ACQUEREURS')}
          className={`h-11 px-2 sm:px-4 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all text-center ${
            activeTab === 'ACQUEREURS'
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate">Fiches Acquéreurs & Clés</span>
        </button>

        <button
          onClick={() => setActiveTab('PARTIES_COMMUNES')}
          className={`h-11 px-2 sm:px-4 rounded-xl font-display font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all text-center ${
            activeTab === 'PARTIES_COMMUNES'
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
          }`}
        >
          <Droplets className="w-4 h-4 shrink-0 text-blue-400" />
          <span className="truncate">Parties Communes ({partiesCommunes.length})</span>
        </button>
      </div>

      {/* 3. CONTENU : ONGLET 1 - MATRICE DES LOGEMENTS */}
      {activeTab === 'MATRICE' && (
        <div className="space-y-4">
          {/* Barre de Filtres & Recherche */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-industrial flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher appt, acquéreur..."
                className="w-full h-10 pl-9 pr-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
              <select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                className="h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="TOUS">Tous les statuts ({totalLogements})</option>
                <option value="PRET_A_LIVRER">Prêt à livrer (0 réserve)</option>
                <option value="RESERVES_EN_COURS">Réserves en cours</option>
                <option value="CLES_REMISES">Clés remises & PV signé</option>
                <option value="EN_FINITIONS">En finitions</option>
              </select>

              <select
                value={filterBloc}
                onChange={(e) => setFilterBloc(e.target.value)}
                className="h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="TOUS">Tous les Blocs</option>
                <option value="Bloc A">Bloc A (Hydra)</option>
                <option value="Bloc B">Bloc B (Plein Sud)</option>
              </select>
            </div>
          </div>

          {/* Grille Matrice des Logements */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLogements.map((log) => {
              const isPret = log.statut === 'PRET_A_LIVRER';
              const isLivre = log.statut === 'CLES_REMISES';
              const isReserves = log.statut === 'RESERVES_EN_COURS';

              return (
                <div
                  key={log.id}
                  onClick={() => setSelectedLogement(log)}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border-2 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-0.5 space-y-3.5 relative overflow-hidden ${
                    isLivre
                      ? 'border-emerald-500/40 hover:border-emerald-500'
                      : isPret
                      ? 'border-blue-500/40 hover:border-blue-500'
                      : isReserves
                      ? 'border-amber-500/40 hover:border-amber-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  {/* Top Bar : N° Appt & Statut */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-display font-black text-xs text-slate-900 dark:text-white">
                        {log.etage === 0 ? 'RDC' : `R+${log.etage}`}
                      </div>
                      <div>
                        <span className="font-display font-black text-base text-slate-900 dark:text-white block leading-tight">
                          {log.numero}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 block">
                          {log.type} • {log.surfaceM2} m²
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isLivre
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : isPret
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          : isReserves
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {isLivre
                        ? '✓ Clés Remises'
                        : isPret
                        ? 'Prêt à Livrer'
                        : isReserves
                        ? `${log.totalReserves} réserves`
                        : 'En Finitions'}
                    </span>
                  </div>

                  {/* Infos Acquéreur */}
                  <div className="space-y-1 text-xs">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                      Acquéreur (Client VEFA)
                    </span>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100 truncate">
                      {log.acquereur?.nom || 'Disponible à la vente'}
                    </p>
                    {log.acquereur?.telephone && (
                      <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{log.acquereur.telephone}</span>
                      </p>
                    )}
                  </div>

                  {/* Options de standing & Box */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-primary" />
                      <span>{log.boxParking || 'Sans box'}</span>
                    </span>
                    <span className="text-primary font-bold hover:underline flex items-center gap-0.5">
                      Fiche & PV ➔
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CONTENU : ONGLET 2 - FICHES ACQUÉREURS & TABLEAU DES LIVRAISONS */}
      {activeTab === 'ACQUEREURS' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                Tableau de Pré-livraison & Remise des Clés
              </h2>
              <p className="text-xs text-slate-400">
                Suivi du calendrier de convocation des acquéreurs et levée contradictoire des réserves.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              {logements.filter((l) => l.acquereur).length} Acquéreurs confirmés
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {logements.map((log) => {
              if (!log.acquereur) return null;
              return (
                <div
                  key={log.id}
                  className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-black text-xs">
                        {log.numero}
                      </span>
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {log.acquereur.nom}
                      </span>
                      <span className="text-slate-400">• {log.type} ({log.surfaceM2}m²)</span>
                    </div>
                    <div className="text-slate-500 text-[11px] flex items-center gap-3 flex-wrap">
                      <span>📞 {log.acquereur.telephone}</span>
                      {log.acquereur.dateVisitePreLivraison && (
                        <span>📅 Visite pré-livraison : {log.acquereur.dateVisitePreLivraison}</span>
                      )}
                      {log.acquereur.dateRemiseCles && (
                        <span className="text-emerald-600 font-bold">🔑 Clés remises le : {log.acquereur.dateRemiseCles}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {/* Bouton WhatsApp direct */}
                    <a
                      href={getWhatsAppAcquereurUrl(log)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                      title="Notifier l'acquéreur sur WhatsApp"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Bouton Voir Fiche */}
                    <button
                      onClick={() => setSelectedLogement(log)}
                      className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all"
                    >
                      Détails / PV
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. CONTENU : ONGLET 3 - PARTIES COMMUNES & STANDING */}
      {activeTab === 'PARTIES_COMMUNES' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-blue-50 dark:bg-blue-950/40 p-4 rounded-2xl border border-blue-200 dark:border-blue-900 text-xs text-blue-950 dark:text-blue-200">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-sm text-blue-950 dark:text-blue-100">
                  Équipements Techniques & Prestations de Standing Collectives ({partiesCommunes.length})
                </p>
                <p className="text-[11px] text-blue-800 dark:text-blue-300 mt-0.5">
                  Cliquez sur le statut de chaque équipement pour valider les essais ou le marquer conforme.
                </p>
              </div>
            </div>

            {/* Bouton Ajouter un Équipement */}
            <button
              type="button"
              onClick={() => setShowAddPartieCommuneModal(true)}
              className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm shrink-0 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>+ Ajouter un Équipement</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partiesCommunes.map((pc) => (
              <div
                key={pc.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      {pc.categorie === 'EAU_HYDROPHORE' && <Droplets className="w-5 h-5 text-blue-500" />}
                      {pc.categorie === 'GROUPE_ELECTROGENE' && <Zap className="w-5 h-5 text-amber-500" />}
                      {pc.categorie === 'ASCENSEURS' && <Building className="w-5 h-5 text-purple-500" />}
                      {pc.categorie === 'ACCUEIL_SECURITE' && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
                      {pc.categorie === 'PARKING_SOUS_SOL' && <Car className="w-5 h-5 text-slate-500" />}
                      {pc.categorie === 'AUTRES' && <Sparkles className="w-5 h-5 text-indigo-500" />}
                      <h3 className="font-display font-black text-sm text-slate-900 dark:text-white">
                        {pc.titre}
                      </h3>
                    </div>

                    {/* Boutons d'Action : Modifier, Supprimer & Valider */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditPartieCommune(pc)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Modifier cet équipement"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePartieCommune(pc.id)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-100 hover:text-red-600 text-slate-400 transition-colors"
                        title="Supprimer cet équipement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Bouton Interactif de Confirmation / Bascule de Conformité */}
                      <button
                        type="button"
                        onClick={() => handleTogglePartieCommuneConformite(pc.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wide flex items-center gap-1.5 transition-all shadow-xs active:scale-95 ${
                          pc.conforme
                            ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                            : 'bg-amber-500 hover:bg-emerald-600 text-white'
                        }`}
                        title="Cliquer pour confirmer ou modifier le statut technique"
                      >
                        {pc.conforme ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Conforme ✓</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" />
                            <span>Confirmer / Valider</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pc.description}
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-750 text-[11px] space-y-1 mt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Prestataire :</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">{pc.prestataire}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Dernier essai technique :</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{pc.dateDernierEssai}</span>
                  </div>
                  <div className="pt-1 text-slate-600 dark:text-slate-400 font-medium border-t border-slate-200/50 dark:border-slate-700/50">
                    {pc.details}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALE AJOUT / MODIFICATION D'UN ÉQUIPEMENT DE STANDING */}
      {showAddPartieCommuneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-blue-100 text-blue-800">
                  {editingPcId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </span>
                <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                  {editingPcId ? "Modifier l'Équipement" : "Ajouter un Équipement / Partie Commune"}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowAddPartieCommuneModal(false);
                  setEditingPcId(null);
                }}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePartieCommune} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom de l'équipement *
                </label>
                <input
                  type="text"
                  required
                  value={newPcTitre}
                  onChange={(e) => setNewPcTitre(e.target.value)}
                  placeholder="Ex: Bâche à eau 100 000 L, Groupe Électrogène 250 kVA, Caméras IP..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Catégorie Technique
                  </label>
                  <select
                    value={newPcCategorie}
                    onChange={(e) => setNewPcCategorie(e.target.value as any)}
                    className="w-full h-10 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="EAU_HYDROPHORE">💧 Bâche à Eau & Pompes</option>
                    <option value="GROUPE_ELECTROGENE">⚡ Groupe Électrogène</option>
                    <option value="ASCENSEURS">🏢 Ascenseurs CTC</option>
                    <option value="ACCUEIL_SECURITE">🛡️ Hall, Sécurité & Caméras</option>
                    <option value="PARKING_SOUS_SOL">🚗 Parking & Désenfumage</option>
                    <option value="AUTRES">⚙️ Autres Équipements / Prestations</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Prestataire / Sous-traitant
                  </label>
                  <input
                    type="text"
                    value={newPcPrestataire}
                    onChange={(e) => setNewPcPrestataire(e.target.value)}
                    placeholder="Ex: SARL Electro-Plomberie DZ"
                    className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Description technique
                </label>
                <textarea
                  rows={2}
                  value={newPcDescription}
                  onChange={(e) => setNewPcDescription(e.target.value)}
                  placeholder="Capacité, puissance, normes CTC..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Détails du dernier essai / observation
                </label>
                <input
                  type="text"
                  value={newPcDetails}
                  onChange={(e) => setNewPcDetails(e.target.value)}
                  placeholder="Ex: Essais d'inversion automatique validés par le BET..."
                  className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPartieCommuneModal(false);
                    setEditingPcId(null);
                  }}
                  className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold shadow-sm transition-all"
                >
                  {editingPcId ? 'Enregistrer Modifications' : "Ajouter l'Équipement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODALE DÉTAIL LOGEMENT & CHECKLIST PIÈCE PAR PIÈCE */}
      {selectedLogement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header Modale */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-display font-black text-sm">
                  {selectedLogement.numero}
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-slate-900 dark:text-white">
                    Appartement {selectedLogement.numero} ({selectedLogement.type} • {selectedLogement.surfaceM2}m²)
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedLogement.bloc} • {selectedLogement.etage === 0 ? 'RDC' : `Niveau R+${selectedLogement.etage}`} • {selectedLogement.boxParking}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedLogement(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Fiche Acquéreur & Contact */}
            {selectedLogement.acquereur ? (
              <div className="p-4 bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/60 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400 block">
                    Acquéreur Réservataire
                  </span>
                  <p className="font-black text-base text-slate-900 dark:text-white">
                    {selectedLogement.acquereur.nom}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 font-semibold">
                    Tél : {selectedLogement.acquereur.telephone} {selectedLogement.acquereur.email && `• ${selectedLogement.acquereur.email}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${selectedLogement.acquereur.telephone}`}
                    className="h-9 px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-extrabold text-xs flex items-center gap-1.5 transition-all"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Appeler</span>
                  </a>
                  <a
                    href={getWhatsAppAcquereurUrl(selectedLogement)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs text-slate-500 text-center">
                Logement actuellement disponible à la vente
              </div>
            )}

            {/* Options TMA de standing choisies */}
            {selectedLogement.acquereur?.optionsTMA && selectedLogement.acquereur.optionsTMA.length > 0 && (
              <div className="space-y-1.5 text-xs">
                <span className="font-black text-slate-500 uppercase tracking-wide text-[10px]">
                  Options Standing & Personnalisations TMA de l’acquéreur :
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLogement.acquereur.optionsTMA.map((opt, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-[11px] border border-slate-200 dark:border-slate-700 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-primary" />
                      <span>{opt}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Check-list des pièces & Réserves */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-black text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                  Check-list d'inspection par pièce ({selectedLogement.pieces.length})
                </h4>
                <span className="text-[10px] text-slate-400">
                  {selectedLogement.totalReserves === 0 ? '✓ Aucune réserve' : `${selectedLogement.totalReserves} réserve(s)`}
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {selectedLogement.pieces.map((piece) => (
                  <div
                    key={piece.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                      piece.conforme
                        ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex-1">
                      <p className="font-extrabold flex items-center gap-1.5">
                        {piece.conforme ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <span>{piece.nom}</span>
                      </p>
                      {piece.remarques && (
                        <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 pl-5 font-semibold">
                          Réserve : {piece.remarques}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePieceConformite(piece.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wide flex items-center gap-1.5 shadow-xs transition-all active:scale-95 ${
                        piece.conforme
                          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                          : 'bg-amber-500 hover:bg-emerald-600 text-white shadow-sm'
                      }`}
                      title={piece.conforme ? "Cliquer pour signaler une réserve" : "Cliquer pour lever la réserve et rendre conforme"}
                    >
                      {piece.conforme ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Conforme ✓</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Lever la Réserve</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions & Bouton Génération PV */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <button
                onClick={() => setSelectedLogement(null)}
                className="w-full sm:w-auto h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs"
              >
                Fermer
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {selectedLogement.statut !== 'CLES_REMISES' && (
                  <button
                    onClick={() => handleMarkClesRemises(selectedLogement.id)}
                    className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <Key className="w-4 h-4" />
                    <span>Valider Remise des Clés</span>
                  </button>
                )}

                <button
                  onClick={() => setShowPvModal(true)}
                  className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Imprimer le PV Officiel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. MODALE : PROCÈS-VERBAL DE LIVRAISON & REMISE DES CLÉS OFFICIEL (Prêt à l'impression) */}
      {showPvModal && selectedLogement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-3xl bg-white text-slate-900 rounded-3xl shadow-2xl p-8 border border-slate-300 space-y-6 max-h-[92vh] overflow-y-auto print:p-0 print:border-none print:shadow-none">
            {/* Header Officiel PV */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-display font-black text-xl">
                  DZ
                </div>
                <div>
                  <h2 className="font-display font-black text-xl text-slate-900 uppercase tracking-tight">
                    Procès-Verbal de Réception & Remise des Clés
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Document officiel contradictoire Promoteur Immobilier / Acquéreur (VEFA Standing)
                  </p>
                </div>
              </div>

              <div className="text-right text-xs">
                <span className="font-mono font-bold text-slate-800 block">Réf : PV-LIV-{selectedLogement.numero}</span>
                <span className="text-slate-400 block">{new Date().toLocaleDateString('fr-FR')}</span>
              </div>
            </div>

            {/* Identifiants des parties */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-black text-primary block">Le Promoteur Immobilier</span>
                <p className="font-extrabold text-slate-900">SARL Promotion Immobilière El Djazair</p>
                <p className="text-slate-600">Résidence Les Oliviers • Bab Ezzouar / Hydra, Alger</p>
                <p className="text-slate-600">Représenté par : M. Mourad Brahimi (Chef de Projet)</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-black text-primary block">L'Acquéreur Réservataire</span>
                <p className="font-extrabold text-slate-900">{selectedLogement.acquereur?.nom || 'Client Acquéreur'}</p>
                <p className="text-slate-600">Tél : {selectedLogement.acquereur?.telephone || 'Non renseigné'}</p>
                <p className="text-slate-600">Logement : {selectedLogement.numero} ({selectedLogement.type} • {selectedLogement.surfaceM2}m²)</p>
              </div>
            </div>

            {/* Désignation du bien & Dépendances */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <span className="font-black text-slate-900 uppercase text-[10px]">Désignation du Bien Immobilier :</span>
              <p className="text-slate-700">
                Appartement de type <strong>{selectedLogement.type}</strong> situé au niveau <strong>{selectedLogement.etage === 0 ? 'RDC' : `R+${selectedLogement.etage}`}</strong> du <strong>{selectedLogement.bloc}</strong> d'une superficie habitable de <strong>{selectedLogement.surfaceM2} m²</strong>, avec dépendance privative en sous-sol : <strong>{selectedLogement.boxParking || 'Place de parking attribuée'}</strong>.
              </p>
            </div>

            {/* Relevé des Compteurs Sonelgaz & Eau */}
            <div className="space-y-1 text-xs">
              <span className="font-black text-slate-900 uppercase text-[10px]">Relevé des Index de Compteurs & Remise des Clés :</span>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 bg-slate-50 border rounded-lg">
                  <span className="text-[9px] text-slate-400 block font-bold">ÉLECTRICITÉ (Sonelgaz)</span>
                  <span className="font-mono font-extrabold text-slate-800">{selectedLogement.compteurs?.electriciteSonelgaz || '00412 kWh'}</span>
                </div>
                <div className="p-2 bg-slate-50 border rounded-lg">
                  <span className="text-[9px] text-slate-400 block font-bold">GAZ NATUREL (Sonelgaz)</span>
                  <span className="font-mono font-extrabold text-slate-800">{selectedLogement.compteurs?.gazSonelgaz || '00108 m³'}</span>
                </div>
                <div className="p-2 bg-slate-50 border rounded-lg">
                  <span className="text-[9px] text-slate-400 block font-bold">EAU POTABLE (ADE)</span>
                  <span className="font-mono font-extrabold text-slate-800">{selectedLogement.compteurs?.eauSeorAde || '00052 m³'}</span>
                </div>
                <div className="p-2 bg-slate-50 border rounded-lg">
                  <span className="text-[9px] text-slate-400 block font-bold">JEUX DE CLÉS</span>
                  <span className="font-mono font-extrabold text-primary">{selectedLogement.nombreJeuxCles || 3} jeux complets</span>
                </div>
              </div>
            </div>

            {/* Constat contradictoire */}
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-1">
              <p className="font-black">Constat Contradictoire de Parfait Achèvement :</p>
              <p className="text-[11px] text-emerald-900">
                Les parties reconnaissent avoir procédé à la visite minutieuse des lieux. Le logement est déclaré conforme aux engagements contractuels et aux plans d'exécution. Les clés du logement et l'accès au parking sous-sol sont officiellement remis ce jour à l'acquéreur.
              </p>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-200 text-xs">
              <div className="text-center space-y-12">
                <span className="font-bold text-slate-700 block">Pour le Promoteur Immobilier :</span>
                <div className="border-t border-dashed border-slate-400 pt-1 text-slate-400 text-[10px]">
                  Cachet & Signature
                </div>
              </div>
              <div className="text-center space-y-12">
                <span className="font-bold text-slate-700 block">Pour l'Acquéreur (Lu et approuvé) :</span>
                <div className="border-t border-dashed border-slate-400 pt-1 text-slate-400 text-[10px]">
                  Signature de l'Acquéreur
                </div>
              </div>
            </div>

            {/* Boutons d'action */}
            <div className="pt-4 flex items-center justify-between gap-3 print:hidden">
              <button
                onClick={() => setShowPvModal(false)}
                className="h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Fermer
              </button>

              <button
                onClick={() => window.print()}
                className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimer le Procès-Verbal Officiel (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODALE D'IMPORTATION EXCEL / GOOGLE SHEETS / CSV */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-6 my-8 border border-slate-200">
            {/* Header Modale */}
            <div className="flex items-start justify-between border-b pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                    <FileSpreadsheet className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-black text-lg text-slate-900">
                      Importer la Matrice des Logements
                    </h3>
                    <p className="text-xs text-slate-500">
                      Chargez vos appartements depuis Microsoft Excel (.xlsx/.csv) ou copiez-collez directement depuis Google Sheets.
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Télécharger le Modèle BTP & Guide Colonnes */}
            <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-slate-700 rounded-2xl space-y-3 shadow-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-black text-[10px] uppercase tracking-wider">
                      Modèle Prêt à l'Emploi
                    </span>
                    <span className="font-extrabold text-sm text-white">Gabarit Standard Promotion Immobilière</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Téléchargez le fichier Excel modèle déjà pré-rempli avec les colonnes et formules normalisées.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="h-10 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-md shrink-0 transition-all active:scale-95"
                >
                  <Download className="w-4 h-4 text-slate-950" />
                  <span>Télécharger Modèle Excel (.xlsx)</span>
                </button>
              </div>

              {/* Badges des colonnes reconnues pour clarté maximale */}
              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400 text-[10px] font-bold uppercase mr-1">Colonnes détectées :</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 font-bold border border-slate-700">Numéro / Appt</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">Bloc / Bâtiment</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">Étage</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-emerald-300 font-bold border border-slate-700">Type (F2, F3, F4, F5...)</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">SurfaceM2</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">Box Parking</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-blue-300 font-bold border border-slate-700">Acquéreur (Nom & Tél)</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-purple-300 border border-slate-700">Options TMA</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">Statut (Livré, Prêt...)</span>
              </div>
            </div>

            {/* Onglets de méthode d'importation (Design Segmenté Épuré) */}
            <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-3 gap-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setImportMethod('FILE')}
                className={`h-10 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all text-center ${
                  importMethod === 'FILE'
                    ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Fichier Excel / CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setImportMethod('PASTE')}
                className={`h-10 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all text-center ${
                  importMethod === 'PASTE'
                    ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Copier-Coller (Sheets)</span>
              </button>
              <button
                type="button"
                onClick={() => setImportMethod('SHEETS')}
                className={`h-10 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all text-center ${
                  importMethod === 'SHEETS'
                    ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Lien Google Sheets</span>
              </button>
            </div>

            {/* Contenu Méthode 1 : Fichier Excel / CSV */}
            {importMethod === 'FILE' && (
              <div className="space-y-4">
                <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50 hover:bg-emerald-50/40 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <span className="font-extrabold text-sm text-slate-800">
                    Glissez votre fichier ici ou cliquez pour parcourir
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    Formats pris en charge : Microsoft Excel (.xlsx, .xls), Fichier CSV (.csv)
                  </span>
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* Contenu Méthode 2 : Copier-Coller */}
            {importMethod === 'PASTE' && (
              <div className="space-y-3">
                <div className="text-xs text-slate-600">
                  <p>
                    Ouvrez votre fichier dans <strong>Google Sheets</strong> ou <strong>Excel</strong>, sélectionnez les cellules avec les en-têtes (ex: Numéro, Type, Surface, Acquéreur...), faites <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded font-mono text-[10px]">Ctrl+C</kbd> puis collez ci-dessous :
                  </p>
                </div>
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Collez ici les lignes (tabulations ou séparateurs)..."
                  rows={6}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleParsePastedText}
                    className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-all"
                  >
                    <span>Analyser le texte collé</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Contenu Méthode 3 : Lien Google Sheets */}
            {importMethod === 'SHEETS' && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                  <strong>Important pour Google Sheets :</strong> Dans votre feuille Google Sheets, cliquez sur <em>Partager</em> et choisissez <em>"Tous les utilisateurs disposant du lien peuvent consulter"</em>.
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Lien Google Sheets :</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={googleSheetsUrl}
                      onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                      className="flex-1 h-10 px-3 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleFetchGoogleSheets}
                      className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shrink-0 transition-all"
                    >
                      <span>Synchroniser</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Messages d'erreur ou succès */}
            {importError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{importError}</span>
              </div>
            )}

            {importSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{importSuccess}</span>
              </div>
            )}

            {/* Tableau d'aperçu avant validation */}
            {previewLogements.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                    <span>Aperçu des données détectées ({previewLogements.length} logements)</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">Vérifiez les colonnes avant import</span>
                </div>

                <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-600 text-[10px] uppercase font-bold sticky top-0">
                      <tr>
                        <th className="p-2">Logement</th>
                        <th className="p-2">Bloc</th>
                        <th className="p-2">Étage</th>
                        <th className="p-2">Type</th>
                        <th className="p-2">Surface</th>
                        <th className="p-2">Statut Détecté</th>
                        <th className="p-2">Acquéreur</th>
                        <th className="p-2">Téléphone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewLogements.slice(0, 15).map((log, i) => (
                        <tr key={i} className="hover:bg-slate-50 text-[11px]">
                          <td className="p-2 font-black text-slate-900">{log.numero}</td>
                          <td className="p-2 text-slate-600">{log.bloc}</td>
                          <td className="p-2 font-mono">{log.etage}</td>
                          <td className="p-2 font-bold">{log.type}</td>
                          <td className="p-2">{log.surfaceM2} m²</td>
                          <td className="p-2">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                              {log.statut}
                            </span>
                          </td>
                          <td className="p-2 text-slate-800 font-semibold">{log.acquereur?.nom || '—'}</td>
                          <td className="p-2 text-slate-500 font-mono text-[10px]">{log.acquereur?.telephone || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {previewLogements.length > 15 && (
                    <div className="p-2 text-center text-[10px] text-slate-400 bg-slate-50">
                      ... et {previewLogements.length - 15} autres logements
                    </div>
                  )}
                </div>

                {/* Actions de confirmation */}
                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmImport('APPEND')}
                    className="w-full sm:w-auto h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all"
                  >
                    Ajouter aux logements existants (+{previewLogements.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmImport('REPLACE')}
                    className="w-full sm:w-auto h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <Check className="w-4 h-4" />
                    <span>Remplacer toute la matrice ({previewLogements.length} logements)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Pied de page modale */}
            <div className="pt-2 flex justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="h-10 px-4 rounded-xl text-slate-500 hover:text-slate-800 font-bold text-xs"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
