# OBSERVA BTP Algérie 🏗️🇩🇿
> **Plateforme web responsive (Mobile-First terrain & Desktop direction) de suivi des observations et levée des réserves de chantier BTP en Algérie.**

Conçue d'après le design system industriel **FieldWorks Industrial** (`#F97316` Safety Orange, `#1E293B` Deep Slate Navy, cibles tactiles min. 44px gants-friendly), l'application est adaptée aux réalités du terrain algérien (connexion réseau instable 3G/4G Mobilis, organismes de contrôle CTC, bureaux d'études BET, programmes AADL, LPP et promotions privées à Alger, Oran, Constantine, etc.).

---

## 🌟 Fonctionnalités Clés & Simplification V1

### 1. 📴 Mode Terrain Hors-Ligne & Synchronisation Automatique
- **Stockage local résilient :** Saisie d'observations, photos compressées et changements de statut enregistrés localement même sans réseau.
- **File d'attente (Sync Queue) :** Dès le retour du signal Mobilis/Djezzy/Ooredoo ou en un clic sur *"Synchroniser"*, toutes les données sont répercutées.
- **Simulateur Hors-Ligne intégré :** Bouton direct dans le bandeau supérieur pour tester instantanément le comportement en zone blanche.

### 2. 👷 Rôles BTP & Bascule Instantanée en 1 Clic
- **Chef de chantier / Conducteur de travaux :** Création express, répartition des lots, contrôle des délais.
- **Sous-traitant / Exécutant de lot :** Prise en charge (Accepter), réalisation avec photo de levée (Terminé + Photo), ou contestation motivée (Refuser / Bloqué).
- **Maîtrise d’Œuvre (MOE) & Architecte :** Validation & clôture, réouverture sous 48h, émission d'Ordre de Service (OS) contractuel, ou accord de dérogation technique.
- **Contrôle Technique (CTC) & BET :** Constat de non-conformités structurelles (ferraillage, béton, etc.) et arrêt CTC immédiat.
- **Admin / Direction :** Supervision générale et statistiques wilayas.

### 3. 📸 Saisie Ultra-Rapide Gants-Friendly (< 60 secondes)
- Gros pavés tactiles (56px à 76px) évitant les erreurs de manipulation sur chantier.
- **Compression client-side automatique des photos :** Réduction immédiate des photos de 8 Mo à ~180 Ko avant sauvegarde, permettant des transferts fiables même avec une bande passante faible.
- **Dictée vocale chantier :** Dictée directe pour consigner rapidement les anomalies.
- **Modèles de réserves fréquents :** Ferraillage non conforme au plan BET, protection trémie ascenseur, gaines techniques, nids de cailloux.

### 4. 📊 Tableau de Bord Chantier & Journal Quotidien Unifié
- Indicateurs synthétiques : Chantiers actifs, Réserves ouvertes, Alertes HSE / CTC, Taux de résolution.
- Filtrage multi-critères : Par Wilaya (Alger 16, Oran 31, Constantine 25...), par programme (AADL, LPP, Privé), par gravité et par statut.
- 3 vues complémentaires : Toutes les réserves, Journal quotidien groupé par date, et Historique par corps d'état.

### 5. 🏢 Assistant de Création de Chantier & Annuaire
- Parcours fluide en 4 étapes : Généralités & Wilaya, CTC & BET, Attribution des lots et sous-traitants, Activation immédiate.
- Annuaire du chantier avec boutons d'appels directs GSM et envoi d'invitations.

### 6. 📄 Rapport de Réunion & Exports
- **Export CSV (Excel) :** Génération immédiate des données filtrées pour les réunions de chantier hebdomadaires.
- **Rapport Imprimable / PDF :** Mise en page normée avec en-tête officiel, synthèse chiffrée, tableau récapitulatif et cadre de signatures (Chef de chantier, MOE, CTC).

---

## 🛠️ Stack Technique

- **Framework :** Next.js 14 (App Router) + React 18 + TypeScript
- **Design & Styles :** Tailwind CSS avec les tokens du design system *FieldWorks Industrial*
- **Icônes :** Lucide React
- **Gestion Hors-Ligne :** LocalStorage & IndexedDB Sync Queue + Service Worker PWA ready
- **Traitement d'Image :** HTML5 Canvas client-side compressor avec horodatage

---

## 🚀 Démarrage Rapide

```bash
# 1. Cloner le projet ou ouvrir le dossier
cd observa

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev

# 4. Ouvrir dans le navigateur
# http://localhost:3000
```

Pour compiler la version de production :
```bash
npm run build
npm run start
```

---

## 📦 Pousser le projet sur GitHub

1. Créez un nouveau dépôt vide sur votre compte GitHub (ex: `observa-btp-algerie`).
2. Dans le terminal de votre projet, exécutez les commandes suivantes :

```bash
git init
git add .
git commit -m "feat: initial commit Observa BTP Algerie responsive & offline-first"
git branch -M main
git remote add origin https://github.com/<VOTRE_NOM_UTILISATEUR>/<VOTRE_DEPOT>.git
git push -u origin main
```

---

## 🤖 Recommandations IA pour ce Projet

### 1. Pour le Développement & la Maintenance du Code
- **Modèles recommandés :** **Claude 3.7 Sonnet / Claude 3.5 Sonnet** ou **Gemini 2.5 Pro / GPT-4o** *(Niveau : Expert / Avancé)*.
- **Pourquoi :** Ces modèles maîtrisent parfaitement l'architecture Next.js App Router, le typage strict TypeScript, la gestion des états de synchronisation hors-ligne et l'intégration Tailwind CSS haute fidélité.

### 2. Pour les Fonctionnalités Intégrées dans l'Application Terrain (Futurs ajouts)
- **Modèles recommandés :** **Gemini 2.5 Flash / Flash-Lite** *(Niveau : Rapide & Multimodal / Économique)*.
- **Pourquoi :**
  - **Latence ultra-faible (< 1 seconde) :** Idéal pour un ouvrier ou conducteur de travaux sur le terrain avec réseau 3G/4G.
  - **Multimodalité native :** Capable d'analyser la photo d'un ferraillage ou d'une retombée de poutre et d'en extraire automatiquement le texte, l'anomalie et la conformité CTC.
  - **Dictée & Transcription :** Compréhension excellente des termes techniques BTP et du contexte linguistique algérien (mélange technique français / darija).
