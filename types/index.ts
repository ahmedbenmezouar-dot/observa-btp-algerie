export type UserRole = 
  | 'CHEF_CHANTIER' // Chef de chantier / Conducteur de travaux
  | 'SOUS_TRAITANT' // Exécutant / Sous-traitant de lot
  | 'MOE'           // Maîtrise d'œuvre / Architecte / Ingénieur
  | 'CTC_BET'       // Contrôle technique CTC / Bureau d'études BET / HSE
  | 'ADMIN'         // Direction de travaux / Admin Entreprise
  | 'SUPER_ADMIN';  // Super Administrateur Global Plateforme SaaS BTP

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  company: string;
  phone: string;
  email: string;
  wilaya: string;
  avatar?: string;
  assignedLotId?: string;
  // Facturation & Organisation
  nif?: string; // Numéro d'Identification Fiscale
  rc?: string;  // Registre de Commerce
  address?: string;
  notificationsEnabled?: boolean;
}

export type SubscriptionPlanTier = 'CHANTIER_STARTER' | 'PRO_ENTREPRISE' | 'CORPORATE_NATIONAL';

export interface SubscriptionInfo {
  tier: SubscriptionPlanTier;
  planName: string;
  priceDZD: number; // en Dinars Algériens DZD
  billingCycle: 'MENSUEL' | 'ANNUEL';
  status: 'ACTIF' | 'EN_RENOUVELLEMENT' | 'EXPIRE';
  startDate: string;
  renewalDate: string;
  maxChantiers: number;
  currentChantiersCount: number;
  maxUsers: number;
  currentUsersCount: number;
  features: string[];
  invoices: {
    id: string;
    invoiceNumber: string;
    date: string;
    amountDZD: number;
    paymentMethod: 'CIB_EDAHABIA' | 'VIREMENT_BANCAIRE' | 'CHEQUE_BANC';
    status: 'PAYEE' | 'EN_ATTENTE';
    pdfUrl?: string;
  }[];
}

export type ObservationSeverity = 
  | 'ARRET_CTC'    // Arrêt immédiat CTC (Sécurité / Stabilité)
  | 'URGENT_HSE'   // Urgence vitale sécurité chantier
  | 'SOUS_24H'     // Avant coulage ou étape critique sous 24h
  | 'SOUS_48H'     // Reprise normale sous 48h
  | 'STANDARD';    // Réserve de finition / Levée standard

export type ObservationStatus = 
  | 'OUVERTE'      // Créée, en attente de prise en charge
  | 'EN_COURS'     // Acceptée par le sous-traitant
  | 'A_VALIDER'    // Travaux réalisés + photo levée soumise
  | 'VALIDEE'      // Validée par MOE / CTC (fermée)
  | 'REFUSEE'      // Refusée / Contestée par le sous-traitant
  | 'ORDRE_SERVICE' // Escaladée en Ordre de Service (OS) par MOE
  | 'ANNULEE';     // Annulée / Classée sans suite après contestation acceptée

export interface PhotoRecord {
  id: string;
  url: string;
  caption?: string;
  timestamp: string;
  authorName: string;
  isResolution?: boolean; // Vrai si photo de levée de réserve
  pinCoordinates?: { x: number; y: number; label: string };
}

export interface ActionHistory {
  id: string;
  observationId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorCompany: string;
  type: 
    | 'CREATION'
    | 'ACCEPTATION'
    | 'SOUMISSION_LEVEE'
    | 'VALIDATION_MOE'
    | 'REFUS_CONTESTATION'
    | 'ORDRE_SERVICE'
    | 'COMMENTAIRE'
    | 'RELANCE_MOE'
    | 'DEROGATION'
    | 'REASSIGNATION'
    | 'ANNULATION';
  timestamp: string;
  comment?: string;
  photoUrl?: string;
  deadline?: string;
}

export interface Observation {
  id: string;
  code: string; // Ex: OBS-2025-042
  chantierId: string;
  lotId: string;
  lotName: string;
  lotCode: string;
  title: string;
  description: string;
  location: {
    bloc: string;     // Ex: "Bâtiment B", "Bloc 3"
    etage: string;    // Ex: "R+2", "Sous-sol", "Terrasse"
    zone: string;     // Ex: "Trémie C4", "Façade Sud", "Local TGBT"
    repere?: string;  // Ex: "Axe D-4 / Poutre P14"
    planPdfName?: string; // Nom du plan d'architecte / BET rattaché (ex: "Plan_Coffrage_Niveau_R2_IndC.pdf")
    planPdfUrl?: string;
  };
  severity: ObservationSeverity;
  status: ObservationStatus;
  createdById: string;
  createdByName: string;
  createdByRole: UserRole;
  createdByCompany: string;
  assignedLotCompany: string;
  assignedContactName: string;
  assignedPhone: string;
  deadlineDate: string;
  createdAt: string;
  updatedAt: string;
  photos: PhotoRecord[];
  voiceNote?: {
    duration: string;
    transcript: string;
  };
  actions: ActionHistory[];
  isOfflineSyncPending?: boolean;
}

export interface Lot {
  id: string;
  code: string; // "01", "02", "03"...
  name: string; // "Gros Œuvre & Béton", "Électricité CFO/CFA"
  companyName: string;
  managerName: string;
  managerPhone: string;
  color: string;
  totalObservations?: number;
  openObservations?: number;
}

export interface Chantier {
  id: string;
  code: string; // Ex: "CH-ALG-01"
  name: string;
  programmeType: 'AADL' | 'LPP' | 'PROMOTION_PRIVEE' | 'EQUIPEMENT_PUBLIC' | 'INDUSTRIEL' | 'VILLA_INDIVIDUELLE' | 'VRD_LOTISSEMENT';
  wilaya: string;
  wilayaNumber: string; // Ex: "16", "31", "25"
  commune: string;
  clientName: string; // Maître d'ouvrage (ex: "AADL", "ENPI Alger", "SARL Immo-Djazair")
  moeName: string;    // Maître d'œuvre (ex: "Cabinet ARCHI-DZ")
  ctcBureau: string;  // CTC (ex: "CTC Centre Agence Bab Ezzouar")
  betBureau: string;  // BET (ex: "BET Safir Ingénierie")
  hseManager: string; // Responsable Sécurité HSE
  progressPercent: number; // 0 - 100
  status: 'ACTIF' | 'EN_PREPARATION' | 'LIVRE';
  activeObservationsCount: number;
  urgentHseCount: number;
  lots: Lot[];
  createdAt: string;
  // Planning & Médias
  startDate?: string;
  durationMonths?: number;
  estimatedEndDate?: string;
  coverImage?: string;
  // Code d'Identification Unique Chantier pour adhésion & invitations
  inviteCode?: string; // Ex: "OBS-ALG-1601"
}

export interface ChantierInvitation {
  id: string;
  chantierId: string;
  chantierName: string;
  chantierCode: string;
  inviteCode: string;
  email: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  companyName: string;
  phone?: string;
  assignedLotId?: string;
  assignedLotName?: string;
  inviterName: string;
  inviterCompany: string;
  createdAt: string;
  status: 'EN_ATTENTE' | 'ACCEPTEE' | 'EXPIREE';
  token: string;
}

export interface OfflineQueueItem {
  id: string;
  type: 'CREATE_OBSERVATION' | 'UPDATE_STATUS' | 'ADD_ACTION' | 'CREATE_CHANTIER';
  payload: any;
  timestamp: string;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
}

export interface JournalEntry {
  id: string;
  chantierId: string;
  date: string; // YYYY-MM-DD
  weather: 'ENSOLEILLE' | 'PLUIE' | 'VENTEUX' | 'CHALEUR_EXTREME';
  temperature: string;
  workforceCount: number; // Nombre d'ouvriers / compagnons présents
  activeLotsCount: number;
  summary: string;
  safetyIncident: boolean;
  incidentDetails?: string;
  ctcVisit: boolean;
  ctcRemarks?: string;
  authorName: string;
  authorRole: string;
  photos?: string[];
  createdAt: string;
}

export interface EntrepriseStats {
  companyName: string;
  lotCode: string;
  lotName: string;
  managerName: string;
  managerPhone: string;
  totalAssigned: number;
  totalResolved: number;
  pendingValidation: number;
  openCount: number;
  refusedCount: number;
  urgentHseCount: number;
  responseRatePercent: number;    // Taux de réponse (%)
  realizationRatePercent: number; // Taux de réalisation / levée (%)
  avgResolutionDays: number;
}

// --- MODULE SPÉCIAL PROMOTION IMMOBILIÈRE (STANDING / VEFA) ---
export type StatutLogement = 
  | 'EN_FINITIONS'         // Travaux de second œuvre en cours
  | 'RESERVES_EN_COURS'    // Réserves signalées (peinture, alu, carrelage...)
  | 'PRET_A_LIVRER'        // 0 réserve, prêt pour remise des clés
  | 'CLES_REMISES';        // Clés remises, PV de livraison signé avec l'acquéreur

export interface PieceInspection {
  id: string;
  nom: string; // "Entrée & Dégagement", "Salon / Séjour", "Cuisine", "Salle de Bain", "Suite Parentale", "Chambre 1", "Balcon"
  conforme: boolean;
  reservesCount: number;
  remarques?: string;
}

export interface AcquereurPromotion {
  nom: string;
  telephone: string;
  email?: string;
  dateReservation?: string;
  dateVisitePreLivraison?: string;
  dateRemiseCles?: string;
  optionsTMA?: string[]; // "Marbre d'Alicante", "Climatisation VRV gainable", "Cuisine équipée Italienne", "Vidéophone IP"
}

export interface LogementPromotion {
  id: string;
  numero: string; // "A101", "A202", "B401", "PENTHOUSE-01"
  bloc: string;   // "Bloc A", "Bloc B"
  etage: number;  // 0 pour RDC, 1, 2, 3...
  type: 'F2' | 'F3' | 'F4' | 'F5' | 'DUPLEX' | 'PENTHOUSE';
  surfaceM2: number;
  boxParking?: string; // "Box N°12 (Sous-sol -1)"
  statut: StatutLogement;
  acquereur?: AcquereurPromotion;
  pieces: PieceInspection[];
  totalReserves: number;
  reservesLevees: number;
  compteurs?: {
    electriciteSonelgaz?: string;
    gazSonelgaz?: string;
    eauSeorAde?: string;
  };
  nombreJeuxCles?: number;
}

export interface PartieCommuneStanding {
  id: string;
  titre: string;
  categorie: 'EAU_HYDROPHORE' | 'GROUPE_ELECTROGENE' | 'ASCENSEURS' | 'ACCUEIL_SECURITE' | 'PARKING_SOUS_SOL' | 'AUTRES';
  description: string;
  conforme: boolean;
  statut: 'CONFORME' | 'A_VERIFIER' | 'EN_COURS_ESSAI';
  prestataire: string;
  dateDernierEssai: string;
  details: string;
}

// ==========================================
// TYPES SUPER ADMIN & MULTI-TENANTS BTP
// ==========================================

export type OrganizationType = 
  | 'PROMOTEUR_IMMOBILIER' 
  | 'ENTREPRISE_TCE' 
  | 'BUREAU_ETUDES_BET' 
  | 'CTC_ORGANISME' 
  | 'MAITRISE_OUVRAGE_PUBLIQUE';

export interface TenantOrganization {
  id: string;
  nom: string;
  type: OrganizationType;
  wilayaSiege: string;
  nif: string;
  rc: string;
  directeurNom: string;
  contactEmail: string;
  contactTel: string;
  planAbonnement: SubscriptionPlanTier;
  statut: 'ACTIF' | 'SUSPENDU' | 'EN_ESSAI' | 'EN_ATTENTE_PAIEMENT';
  chantiersAlloues: number;
  chantiersUtilises: number;
  utilisateursAlloues: number;
  utilisateursActifs: number;
  modulePromotionActif: boolean;
  dateInscription: string;
  dateExpiration: string;
  stockageUtiliseGo: number;
  stockageMaxGo: number;
}

export interface PlatformAuditLog {
  id: string;
  date: string;
  auteurNom: string;
  auteurEmail: string;
  auteurRole: string;
  action: string;
  categorie: 'SECURITE' | 'CHANTIER' | 'RESERVE' | 'ORGANISATION' | 'PAIEMENT';
  details: string;
  ipAddress: string;
  statut: 'SUCCES' | 'AVERTISSEMENT' | 'ECHEC';
}

export interface PlatformInvoiceItem {
  id: string;
  numero: string;
  organisationId: string;
  organisationNom: string;
  dateEmission: string;
  dateEcheance: string;
  montantHT: number;
  tvaMontant: number; // 19%
  montantTTC: number;
  modeReglement: 'VIREMENT_BEA' | 'VIREMENT_BNA' | 'VIREMENT_CPA' | 'CHEQUE' | 'CIB_EDAHABIA';
  statut: 'PAYEE' | 'EN_ATTENTE' | 'ANNULEE';
  periode: string;
}
