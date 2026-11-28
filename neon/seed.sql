-- ==============================================================================
-- OBSERVA BTP ALGÉRIE • DONNÉES DE DÉPART POUR NEON POSTGRESQL
-- Insertion des entreprises, chantiers modèles et factures BTP Algérie
-- UUID valides hexadécimaux 128-bit
-- ==============================================================================

-- 1. ORGANISATIONS (Tenants)
INSERT INTO organisations (id, nom, type, wilaya_siege, nif, rc, directeur_nom, contact_email, contact_tel, plan_abonnement, statut, chantiers_alloues, chantiers_utilises, utilisateurs_alloues, utilisateurs_actifs, module_promotion_actif)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'SARL Promotion Immobilière Les Oliviers', 'PROMOTEUR_IMMOBILIER', 'Alger (16)', '001616098765432', '16/00-0987654B20', 'Hadj Omar Belkacem', 'direction@lesoliviers-immo.dz', '+213 560 12 34 56', 'CORPORATE_NATIONAL', 'ACTIF', 10, 4, 50, 28, true),
  ('a2222222-2222-2222-2222-222222222222', 'Entreprise Générale BTP Alger & Centre', 'ENTREPRISE_TCE', 'Alger (16)', '001622334455667', '16/00-1234567B19', 'M. Rachid Hamidi', 'direction@btp-alger.dz', '+213 550 98 76 54', 'PRO_ENTREPRISE', 'ACTIF', 5, 3, 25, 19, false),
  ('a3333333-3333-3333-3333-333333333333', 'Cabinet d’Architecture & BET ARCHI-DZ', 'BUREAU_ETUDES_BET', 'Oran (31)', '003111223344556', '31/00-0456789A21', 'Arch. Karim Mansouri', 'contact@archi-dz.com', '+213 561 22 33 44', 'PRO_ENTREPRISE', 'ACTIF', 8, 5, 30, 14, true),
  ('a4444444-4444-4444-4444-444444444444', 'CTC Centre - Organisme National de Contrôle', 'CTC_ORGANISME', 'Alger (16)', '000016000111222', '16/00-0001234E15', 'Dr. Farid Khelil', 'contact@ctc-centre.dz', '+213 23 80 10 20', 'CORPORATE_NATIONAL', 'ACTIF', 100, 42, 200, 86, true)
ON CONFLICT (id) DO NOTHING;

-- 2. PROFILS UTILISATEURS
INSERT INTO profiles (id, organisation_id, name, email, phone, company, wilaya, role, role_label, avatar_url)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Yacine Amrani (Super Admin)', 'admin@observa-btp.dz', '+213 560 00 00 01', 'OBSERVA BTP Algérie HQ', 'Alger (16)', 'SUPER_ADMIN', 'Super Administrateur Plateforme', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80'),
  ('22222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222', 'Mourad Brahimi', 'm.brahimi@btp-alger.dz', '+213 550 12 34 56', 'Entreprise Générale BTP Alger', 'Alger (16)', 'CHEF_CHANTIER', 'Chef de Chantier Principal', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'),
  ('33333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 'Karim Mansouri', 'k.mansouri@elmoustakbal.dz', '+213 661 88 99 00', 'SARL BTP El Moustakbal', 'Alger (16)', 'SOUS_TRAITANT', 'Sous-traitant Lot 01 - Gros Œuvre', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80'),
  ('44444444-4444-4444-4444-444444444444', 'a3333333-3333-3333-3333-333333333333', 'Ing. Amina Bouzid', 'amina.bouzid@archi-dz.com', '+213 560 45 67 89', 'Cabinet d’Architecture & BET ARCHI-DZ', 'Alger (16)', 'MOE', 'Ingénieur Maîtrise d’Œuvre (MOE)', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&q=80'),
  ('55555555-5555-5555-5555-555555555555', 'a4444444-4444-4444-4444-444444444444', 'Farid Khelil', 'f.khelil@ctc-centre.dz', '+213 770 33 22 11', 'CTC Centre - Organisme National de Contrôle', 'Alger (16)', 'CTC_BET', 'Ingénieur Contrôleur CTC / HSE', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80'),
  ('66666666-6666-6666-6666-666666666666', 'a1111111-1111-1111-1111-111111111111', 'Rachid Belkacem', 'r.belkacem@gcna.dz', '+213 555 90 00 12', 'Groupe Construction Nationale Algérie', 'Alger (16)', 'ADMIN', 'Directeur de Projet / Entreprise', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=160&q=80')
ON CONFLICT (id) DO NOTHING;

-- 3. CHANTIERS
INSERT INTO chantiers (id, organisation_id, code, invite_code, name, programme_type, wilaya, wilaya_number, commune, client_name, moe_name, ctc_bureau, bet_bureau, hse_manager, progress_percent, status, active_observations_count, urgent_hse_count, start_date, duration_months)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'CH-ALG-01', 'OBS-ALG-1601', 'Promotion El Bahia - Bab Ezzouar', 'PROMOTION_PRIVEE', 'Alger', '16', 'Bab Ezzouar (Cité 5 Juillet)', 'SARL Promotion Immobilière El Bahia', 'Cabinet d’Architecture ARCHI-DZ', 'CTC Centre - Agence Bab Ezzouar', 'BET Safir Ingénierie', 'Abdelkader Zenati (Ing. HSE)', 68, 'ACTIF', 8, 2, '2024-03-15', 18),
  ('c2222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222', 'CH-ALG-02', 'OBS-SDA-1602', '1500 Logements AADL - Sidi Abdellah', 'AADL', 'Alger', '16', 'Ville Nouvelle de Sidi Abdellah (Îlot 14)', 'Agence Nationale AADL', 'Groupement BET Urbain Centre', 'CTC Centre - Antenne Zéralda', 'BET Etudes & Fondations Alger', 'Mustapha Djerba (HSE National)', 84, 'ACTIF', 12, 3, '2023-09-01', 24),
  ('c3333333-3333-3333-3333-333333333333', 'a3333333-3333-3333-3333-333333333333', 'CH-ORN-01', 'OBS-ORN-3103', 'Résidence LPP Les Falaises - Canastel', 'LPP', 'Oran', '31', 'Oran Est (Canastel)', 'ENPI Région Ouest', 'Cabinet d’Architecture Méditerranée Oran', 'CTC Ouest - Agence Principale Oran', 'BET Ouest Structures', 'Slimane Benaissa', 32, 'ACTIF', 6, 1, '2024-06-10', 20)
ON CONFLICT (id) DO NOTHING;

-- 4. LOTS TECHNIQUES
INSERT INTO lots (id, chantier_id, code, name, company_name, manager_name, manager_phone, color, total_observations, open_observations)
VALUES
  ('b1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', '01', 'Gros Œuvre & Béton Armé', 'SARL BTP El Moustakbal', 'Karim Mansouri', '+213 661 88 99 00', '#F97316', 14, 4),
  ('b2222222-2222-2222-2222-222222222222', 'c1111111-1111-1111-1111-111111111111', '02', 'Électricité Courants Forts / Faibles', 'EURL Electro-Alger Câblage', 'Nabil Toumi', '+213 550 44 33 22', '#2563EB', 6, 2),
  ('b3333333-3333-3333-3333-333333333333', 'c1111111-1111-1111-1111-111111111111', '03', 'Plomberie Sanitaire & CVC', 'SARL Hydro-Fluides Algérie', 'Tariq Benali', '+213 660 77 11 22', '#0D9488', 5, 1),
  ('b4444444-4444-4444-4444-444444444444', 'c1111111-1111-1111-1111-111111111111', '04', 'Étanchéité & Isolation Terrasses', 'EURL Bat-Protect DZ', 'Samir Larbi', '+213 771 99 00 11', '#7C3AED', 3, 1)
ON CONFLICT (id) DO NOTHING;

-- 5. FACTURES INITIALES (DZD)
INSERT INTO invoices (id, organisation_id, numero, organisation_nom, periode, montant_ht, tva_19, montant_ttc, date_emission, date_echeance, mode_reglement, statut)
VALUES
  ('f1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'FACT-2026/11-089', 'SARL Promotion Immobilière Les Oliviers', 'Abonnement Annuel Corporate BTP & VEFA 2026/2027', 250000.00, 47500.00, 297500.00, '2026-11-01', '2026-11-30', 'VIREMENT_BEA', 'PAYEE'),
  ('f2222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222', 'FACT-2026/10-074', 'Entreprise Générale BTP Alger & Centre', 'Pack Pro Entreprise (5 Chantiers, 25 Utilisateurs)', 120000.00, 22800.00, 142800.00, '2026-10-15', '2026-11-15', 'CHEQUE', 'PAYEE'),
  ('f3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 'FACT-2026/11-092', 'EURL BTP El Moustakbal', 'Pack Chantier Starter (2 Chantiers)', 45000.00, 8550.00, 53550.00, '2026-11-20', '2026-12-05', 'CIB_EDAHABIA', 'EN_ATTENTE')
ON CONFLICT (id) DO NOTHING;
