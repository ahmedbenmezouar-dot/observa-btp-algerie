-- ==============================================================================
-- OBSERVA BTP ALGÉRIE • SCHÉMA OFFICIEL SUPABASE POSTGRESQL
-- Plateforme SaaS de Suivi de Chantier & Levée de Réserves Conforme CTC Algérie
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. ENUMS
-- ==============================================================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM (
    'SUPER_ADMIN',
    'ADMIN',
    'CHEF_CHANTIER',
    'MOE',
    'CTC_BET',
    'SOUS_TRAITANT'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE programme_type AS ENUM (
    'AADL',
    'LPP',
    'PROMOTION_PRIVEE',
    'EQUIPEMENT_PUBLIC',
    'INDUSTRIEL',
    'VILLA_INDIVIDUELLE',
    'VRD_LOTISSEMENT'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE observation_severity AS ENUM (
    'ARRET_CTC',
    'URGENT_HSE',
    'SOUS_24H',
    'SOUS_48H',
    'STANDARD'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE observation_status AS ENUM (
    'OUVERTE',
    'EN_COURS',
    'CORRIGEE',
    'VALIDEE',
    'REJETEE',
    'CONTESTEE'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE invitation_status AS ENUM (
    'EN_ATTENTE',
    'ACCEPTEE',
    'EXPIREE'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM (
    'PAYEE',
    'EN_ATTENTE',
    'ANNULEE'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 3. TABLES PRINCIPALES
-- ==============================================================================

-- A. ORGANISATIONS (Tenants Multi-Entreprises)
CREATE TABLE IF NOT EXISTS organisations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nom VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL, -- PROMOTEUR_IMMOBILIER, ENTREPRISE_TCE, etc.
  wilaya_siege VARCHAR(100) NOT NULL,
  nif VARCHAR(50) NOT NULL,
  rc VARCHAR(50) NOT NULL,
  directeur_nom VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_tel VARCHAR(50) NOT NULL,
  plan_abonnement VARCHAR(100) NOT NULL DEFAULT 'PRO_ENTREPRISE',
  statut VARCHAR(50) NOT NULL DEFAULT 'ACTIF', -- ACTIF, EN_ESSAI, SUSPENDU, EN_ATTENTE_PAIEMENT
  chantiers_alloues INT NOT NULL DEFAULT 5,
  chantiers_utilises INT NOT NULL DEFAULT 0,
  utilisateurs_alloues INT NOT NULL DEFAULT 25,
  utilisateurs_actifs INT NOT NULL DEFAULT 1,
  module_promotion_actif BOOLEAN NOT NULL DEFAULT TRUE,
  stockage_utilise_go NUMERIC(10, 2) DEFAULT 0.1,
  stockage_max_go INT DEFAULT 50,
  date_inscription DATE NOT NULL DEFAULT CURRENT_DATE,
  date_expiration DATE DEFAULT '2027-12-31',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- B. UTILISATEURS / PROFILS (Profiles)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organisation_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50) NOT NULL,
  company VARCHAR(255) NOT NULL,
  wilaya VARCHAR(100) NOT NULL DEFAULT 'Alger (16)',
  role user_role NOT NULL DEFAULT 'CHEF_CHANTIER',
  role_label VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  nif VARCHAR(50),
  rc VARCHAR(50),
  assigned_lot_id VARCHAR(100),
  notifications_enabled BOOLEAN DEFAULT TRUE,
  permissions TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- C. CHANTIERS (Projets de construction)
CREATE TABLE IF NOT EXISTS chantiers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organisation_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
  code VARCHAR(50) NOT NULL UNIQUE, -- Ex: CH-ALG-01
  invite_code VARCHAR(50) NOT NULL UNIQUE, -- Ex: OBS-ALG-1601
  name VARCHAR(255) NOT NULL,
  programme_type programme_type NOT NULL DEFAULT 'PROMOTION_PRIVEE',
  wilaya VARCHAR(100) NOT NULL,
  wilaya_number VARCHAR(10) NOT NULL, -- 16, 31, 25...
  commune VARCHAR(255) NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  moe_name VARCHAR(255) NOT NULL,
  ctc_bureau VARCHAR(255) NOT NULL,
  bet_bureau VARCHAR(255) NOT NULL,
  hse_manager VARCHAR(255) NOT NULL,
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  status VARCHAR(50) NOT NULL DEFAULT 'ACTIF', -- ACTIF, EN_PREPARATION, LIVRE
  active_observations_count INT DEFAULT 0,
  urgent_hse_count INT DEFAULT 0,
  start_date DATE,
  duration_months INT DEFAULT 12,
  estimated_end_date DATE,
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- D. CORPS D'ÉTAT & LOTS TECHNIQUES (Lots)
CREATE TABLE IF NOT EXISTS lots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chantier_id UUID NOT NULL REFERENCES chantiers(id) ON DELETE CASCADE,
  code VARCHAR(20) NOT NULL, -- 01, 02...
  name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  manager_name VARCHAR(255) NOT NULL,
  manager_phone VARCHAR(50) NOT NULL,
  color VARCHAR(50) DEFAULT '#F97316',
  total_observations INT DEFAULT 0,
  open_observations INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- E. OBSERVATIONS & RÉSERVES TERRAIN
CREATE TABLE IF NOT EXISTS observations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(50) NOT NULL, -- Ex: OBS-2026-042
  chantier_id UUID NOT NULL REFERENCES chantiers(id) ON DELETE CASCADE,
  lot_id UUID REFERENCES lots(id) ON DELETE SET NULL,
  lot_name VARCHAR(255) NOT NULL,
  lot_code VARCHAR(20) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  location_bloc VARCHAR(100) NOT NULL,
  location_etage VARCHAR(100) NOT NULL,
  location_zone VARCHAR(100) NOT NULL,
  location_repere VARCHAR(255),
  location_plan_name VARCHAR(255),
  location_plan_url TEXT,
  severity observation_severity NOT NULL DEFAULT 'STANDARD',
  status observation_status NOT NULL DEFAULT 'OUVERTE',
  created_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_by_name VARCHAR(255) NOT NULL,
  created_by_role user_role NOT NULL,
  created_by_company VARCHAR(255) NOT NULL,
  assigned_lot_company VARCHAR(255) NOT NULL,
  assigned_contact_name VARCHAR(255) NOT NULL,
  assigned_phone VARCHAR(50) NOT NULL,
  deadline_date DATE NOT NULL,
  voice_note_duration VARCHAR(50),
  voice_note_transcript TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- F. PHOTOS DES OBSERVATIONS
CREATE TABLE IF NOT EXISTS observation_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  observation_id UUID NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  author VARCHAR(255) NOT NULL,
  caption VARCHAR(255),
  is_before_fix BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- G. HISTORIQUE DES ACTIONS & VISAS (ActionHistory)
CREATE TABLE IF NOT EXISTS observation_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  observation_id UUID NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  author_name VARCHAR(255) NOT NULL,
  author_role user_role NOT NULL,
  author_company VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- CREATION, SOUMISSION_LEVEE, VALIDATION_MOE, etc.
  comment TEXT,
  photo_url TEXT,
  deadline DATE,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- H. JOURNAL DE CHANTIER QUOTIDIEN
CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chantier_id UUID NOT NULL REFERENCES chantiers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weather VARCHAR(50) NOT NULL DEFAULT 'ENSOLEILLE', -- ENSOLEILLE, PLUIE, VENTEUX, CHALEUR_EXTREME
  temperature VARCHAR(20) DEFAULT '24°C',
  workforce_count INT NOT NULL DEFAULT 0,
  active_lots_count INT NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  safety_incident BOOLEAN DEFAULT FALSE,
  incident_details TEXT,
  ctc_visit BOOLEAN DEFAULT FALSE,
  ctc_remarks TEXT,
  created_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- I. INVITATIONS DE CHANTIER (Email & Code Unique)
CREATE TABLE IF NOT EXISTS chantier_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chantier_id UUID NOT NULL REFERENCES chantiers(id) ON DELETE CASCADE,
  chantier_name VARCHAR(255) NOT NULL,
  chantier_code VARCHAR(50) NOT NULL,
  invite_code VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  role_label VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  assigned_lot_id VARCHAR(100),
  assigned_lot_name VARCHAR(255),
  inviter_name VARCHAR(255) NOT NULL,
  inviter_company VARCHAR(255) NOT NULL,
  status invitation_status NOT NULL DEFAULT 'EN_ATTENTE',
  token VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ
);

-- J. FACTURATION & PAIEMENTS SAAS (Conformité fiscale Algérie TVA 19%)
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  numero VARCHAR(50) NOT NULL UNIQUE, -- FACT-2026/11-089
  organisation_nom VARCHAR(255) NOT NULL,
  periode VARCHAR(100) NOT NULL,
  montant_ht NUMERIC(12, 2) NOT NULL,
  tva_19 NUMERIC(12, 2) NOT NULL,
  montant_ttc NUMERIC(12, 2) NOT NULL,
  date_emission DATE NOT NULL,
  date_echeance DATE NOT NULL,
  mode_reglement VARCHAR(50) NOT NULL, -- VIREMENT_BEA, CHEQUE, CIB_EDAHABIA
  statut invoice_status NOT NULL DEFAULT 'PAYEE',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- K. LOGS D'AUDIT SÉCURITÉ (PlatformAuditLog)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auteur_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  auteur_nom VARCHAR(255) NOT NULL,
  action VARCHAR(255) NOT NULL,
  categorie VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(50) DEFAULT '127.0.0.1',
  statut VARCHAR(50) DEFAULT 'SUCCES',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 4. INDEX DE PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_chantiers_invite_code ON chantiers(invite_code);
CREATE INDEX IF NOT EXISTS idx_chantiers_wilaya ON chantiers(wilaya_number);
CREATE INDEX IF NOT EXISTS idx_observations_chantier ON observations(chantier_id);
CREATE INDEX IF NOT EXISTS idx_observations_status ON observations(status);
CREATE INDEX IF NOT EXISTS idx_observations_severity ON observations(severity);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON chantier_invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_invite_code ON chantier_invitations(invite_code);
CREATE INDEX IF NOT EXISTS idx_lots_chantier ON lots(chantier_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_org ON profiles(organisation_id);

-- ==============================================================================
-- 5. ROW LEVEL SECURITY (RLS) & POLITIQUES DE PROTECTION
-- ==============================================================================
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chantiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE observation_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE observation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE chantier_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Politiques Permissives de Lecture Publique / Authentifiée pour le Chantier
CREATE POLICY "Accès public aux chantiers par code" ON chantiers FOR SELECT USING (true);
CREATE POLICY "Accès public aux profils" ON profiles FOR SELECT USING (true);
CREATE POLICY "Accès aux observations du chantier" ON observations FOR ALL USING (true);
CREATE POLICY "Accès aux photos d'observations" ON observation_photos FOR ALL USING (true);
CREATE POLICY "Accès aux actions d'observations" ON observation_actions FOR ALL USING (true);
CREATE POLICY "Accès aux lots du chantier" ON lots FOR ALL USING (true);
CREATE POLICY "Accès aux invitations" ON chantier_invitations FOR ALL USING (true);
CREATE POLICY "Accès aux entrées de journal" ON journal_entries FOR ALL USING (true);
CREATE POLICY "Accès organisations" ON organisations FOR ALL USING (true);
CREATE POLICY "Accès factures" ON invoices FOR ALL USING (true);
CREATE POLICY "Accès audit" ON audit_logs FOR ALL USING (true);
