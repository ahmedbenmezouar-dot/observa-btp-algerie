'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';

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

  const [activeTab, setActiveTab] = useState<'MATRICE' | 'ACQUEREURS' | 'PARTIES_COMMUNES'>('MATRICE');
  const [filterBloc, setFilterBloc] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modale Fiche Logement
  const [selectedLogement, setSelectedLogement] = useState<LogementPromotion | null>(null);

  // Modale PV de Livraison Officiel
  const [showPvModal, setShowPvModal] = useState<boolean>(false);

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

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('PARTIES_COMMUNES')}
              className="h-10 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs flex items-center gap-2 border border-slate-700 transition-all"
            >
              <Droplets className="w-4 h-4 text-blue-400" />
              <span>Bâche & Équipements</span>
            </button>
            <button
              onClick={() => window.print()}
              className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer État Global</span>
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

      {/* 2. Onglets de Navigation du Module Promotion */}
      <div className="flex items-center gap-2 p-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-industrial">
        <button
          onClick={() => setActiveTab('MATRICE')}
          className={`flex-1 min-h-[44px] rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'MATRICE'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Matrice des Logements ({totalLogements})</span>
        </button>

        <button
          onClick={() => setActiveTab('ACQUEREURS')}
          className={`flex-1 min-h-[44px] rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'ACQUEREURS'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Fiches Acquéreurs & Remise des Clés</span>
        </button>

        <button
          onClick={() => setActiveTab('PARTIES_COMMUNES')}
          className={`flex-1 min-h-[44px] rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'PARTIES_COMMUNES'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Droplets className="w-4 h-4 text-blue-500" />
          <span>Parties Communes & Standing (5)</span>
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
          <div className="bg-blue-50 dark:bg-blue-950/40 p-4 rounded-2xl border border-blue-200 dark:border-blue-900 text-xs text-blue-950 dark:text-blue-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-sm text-blue-950 dark:text-blue-100">
                Équipements Techniques & Prestations de Standing Collectives
              </p>
              <p className="text-[11px] text-blue-800 dark:text-blue-300 mt-0.5">
                Une résidence de standing en Algérie repose sur l'autonomie en eau (bâche 24/7), le secours électrique ininterrompu, les ascenseurs aux normes CTC et la sécurité d’accès.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partiesCommunes.map((pc) => (
              <div
                key={pc.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-industrial space-y-3"
              >
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {pc.categorie === 'EAU_HYDROPHORE' && <Droplets className="w-5 h-5 text-blue-500" />}
                    {pc.categorie === 'GROUPE_ELECTROGENE' && <Zap className="w-5 h-5 text-amber-500" />}
                    {pc.categorie === 'ASCENSEURS' && <Building className="w-5 h-5 text-purple-500" />}
                    {pc.categorie === 'ACCUEIL_SECURITE' && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
                    {pc.categorie === 'PARKING_SOUS_SOL' && <Car className="w-5 h-5 text-slate-500" />}
                    <h3 className="font-display font-black text-sm text-slate-900 dark:text-white">
                      {pc.titre}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      pc.conforme
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {pc.conforme ? 'Conforme ✓' : 'À Réceptionner'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pc.description}
                </p>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-750 text-[11px] space-y-1">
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
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                      piece.conforme
                        ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div>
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

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        piece.conforme
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {piece.conforme ? 'Conforme' : 'À Lever'}
                    </span>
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
    </div>
  );
}
