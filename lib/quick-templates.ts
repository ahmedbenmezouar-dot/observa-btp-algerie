import { ObservationSeverity } from '../types';

export interface QuickTemplateItem {
  id: string;
  lotKeywords: string[]; // Mots-clés pour matcher le lot (ex: "gros oeuvre", "beton", "electricite", "plomberie", "etancheite", "peinture", "vrd")
  title: string;
  desc: string;
  sev: ObservationSeverity;
  photoSuggestion?: string; // Conseil visuel pour la photo
}

export const TEMPLATES_BY_LOT: QuickTemplateItem[] = [
  // --- LOT GROS ŒUVRE, BÉTON ARMÉ, MAÇONNERIE ---
  {
    id: 'go-1',
    lotKeywords: ['gros', 'beton', 'fondation', 'terrassement', 'ferraillage'],
    title: 'Écartement ferraillage non conforme au plan BET Ind. C',
    desc: 'Espacement mesuré à 22 cm au lieu de 15 cm prescrit. Risque pour le ferraillage de traction.',
    sev: 'ARRET_CTC',
    photoSuggestion: 'Cadrer les armatures avec un mètre ruban en repère.',
  },
  {
    id: 'go-2',
    lotKeywords: ['gros', 'beton', 'fondation', 'poteau', 'voile'],
    title: 'Nid de cailloux et ségrégation importante au pied de poteau',
    desc: 'Béton mal vibré avec armatures apparentes. Reprise obligatoire au mortier de résine structural R4 avant décoffrage supérieur.',
    sev: 'SOUS_24H',
    photoSuggestion: 'Zoomer sur le vide de coulage et les aciers visibles.',
  },
  {
    id: 'go-3',
    lotKeywords: ['gros', 'beton', 'dalle', 'plancher'],
    title: 'Fissuration traversante sur dalle après coulage',
    desc: 'Fissures de retrait plastique constatées. Humidification insuffisante en période chaude. Nécessite expertise BET.',
    sev: 'ARRET_CTC',
    photoSuggestion: 'Tracer une flèche le long de la fissure principale.',
  },
  {
    id: 'go-4',
    lotKeywords: ['maconnerie', 'brique', 'cloison'],
    title: 'Défaut d’aplomb et harpage non conforme sur mur de briques',
    desc: 'Écart de verticalité supérieur à 15 mm sous règle de 2 m. Absence de raidisseurs BA intermédiaires.',
    sev: 'SOUS_48H',
    photoSuggestion: 'Prendre la photo avec le niveau à bulle posé contre la maçonnerie.',
  },

  // --- LOT ÉTANCHÉITÉ & ISOLATION ---
  {
    id: 'et-1',
    lotKeywords: ['etancheite', 'isolation', 'terrasse'],
    title: 'Défaut de relevé d’étanchéité acrotère < 15 cm',
    desc: 'Hauteur du relevé bitumineux insuffisante par rapport au niveau fini des dalles sur plots. Risque d’infiltration.',
    sev: 'SOUS_48H',
    photoSuggestion: 'Prendre en gros plan le solin et la costière d’acrotère.',
  },
  {
    id: 'et-2',
    lotKeywords: ['etancheite', 'isolation', 'terrasse'],
    title: 'Poche d’eau et contre-pente constatée sur toiture terrasse',
    desc: 'Pente d’évacuation vers les moignons EP inférieure à 1%. Risque de stagnation d’eau pluviale prolongée.',
    sev: 'SOUS_48H',
    photoSuggestion: 'Photographier la flaque stagnante autour de la gargouille.',
  },

  // --- LOT ÉLECTRICITÉ (CFO / CFA) ---
  {
    id: 'elec-1',
    lotKeywords: ['electricite', 'cfo', 'cfa', 'cable', 'interphonie'],
    title: 'Fourreaux électriques non obturés / traversée d’eau sous TGBT',
    desc: 'Infiltration d’humidité sous le tableau général basse tension. Nécessite calfeutrement coupe-feu et étanche immédiat.',
    sev: 'SOUS_24H',
    photoSuggestion: 'Encercler l’arrivée des gaines au bas de l’armoire.',
  },
  {
    id: 'elec-2',
    lotKeywords: ['electricite', 'cfo', 'cfa', 'cable'],
    title: 'Absence de continuité de la tresse de terre sur chemin de câbles',
    desc: 'Liaison équipotentielle non raccordée sur tronçon métallique. Risque d’électrisation non conforme normes DRE.',
    sev: 'URGENT_HSE',
    photoSuggestion: 'Pointer l’absence de cosse ou de cavalier de mise à la terre.',
  },

  // --- LOT PLOMBERIE, FLUIDES & GAZ ---
  {
    id: 'plomb-1',
    lotKeywords: ['plomberie', 'fluide', 'sanitaire', 'evacuation', 'gaz'],
    title: 'Fuite sous essai de pression réseau cuivre / multicouche',
    desc: 'Chute de pression observée à l’épreuve manométrique (3 bars perdus en 2h). Raccord à sertir défaillant.',
    sev: 'SOUS_24H',
    photoSuggestion: 'Prendre le manomètre de test et le suintement au raccord.',
  },
  {
    id: 'plomb-2',
    lotKeywords: ['plomberie', 'fluide', 'sanitaire', 'gaz'],
    title: 'Gaine gaz sans ventilation haute / basse réglementaire',
    desc: 'Non-respect des ventilations obligatoires Sonelgaz pour colonne montante de gaz naturel.',
    sev: 'ARRET_CTC',
    photoSuggestion: 'Montrer la gaine technique fermée sans grille d’aération.',
  },

  // --- LOT MENUISERIE & VITRAGE ---
  {
    id: 'menuis-1',
    lotKeywords: ['menuiserie', 'alu', 'pvc', 'vitrage', 'porte'],
    title: 'Joint d’étanchéité compriband manquant sous rejingot de fenêtre',
    desc: 'Pose du dormant aluminium sans calfeutrement silicone extérieur. Risque de pont thermique et d’infiltration en pluie battante.',
    sev: 'SOUS_48H',
    photoSuggestion: 'Zoomer sur le jeu sous la pièce d’appui de fenêtre.',
  },
  {
    id: 'menuis-2',
    lotKeywords: ['menuiserie', 'bois', 'porte'],
    title: 'Porte coupe-feu palier sans ferme-porte automatique ou frotteuse',
    desc: 'Le vantail ne se referme pas en position de sécurité incendie. Dégondage ou frottement sur carrelage.',
    sev: 'URGENT_HSE',
    photoSuggestion: 'Photographier le gond déréglé et le ferme-porte manquant.',
  },

  // --- LOT REVÊTEMENTS & FINITIONS ---
  {
    id: 'rev-1',
    lotKeywords: ['revetement', 'sol', 'faience', 'dalle', 'marbre', 'carrelage'],
    title: 'Désaffleurement et creux sous carrelage / dalle de sol',
    desc: 'Sonorité creuse au choc sur 6 carreaux du salon. Mauvais double encollage de la colle ciment.',
    sev: 'STANDARD',
    photoSuggestion: 'Marquer les carreaux creux avec une craie ou un cercle rouge.',
  },
  {
    id: 'peint-1',
    lotKeywords: ['peinture', 'enduit', 'facade'],
    title: 'Spectres de joints et cloquage sur enduit plâtre BA13',
    desc: 'Bandes à joints visibles en lumière rasante. Ratissage général nécessaire avant couche de finition.',
    sev: 'STANDARD',
    photoSuggestion: 'Prendre la photo en lumière rasante latérale.',
  },

  // --- LOT VRD, ASSAINISSEMENT & VOIRIE ---
  {
    id: 'vrd-1',
    lotKeywords: ['vrd', 'assainissement', 'voirie', 'terrassement'],
    title: 'Contre-pente sur collecteur d’eaux usées EU DN250',
    desc: 'Pente inversée de -0.5% constatée entre le regard R4 et R5. Risque d’engorgement immédiat des effluents.',
    sev: 'ARRET_CTC',
    photoSuggestion: 'Pointer le niveau optique ou la mire dans le fil d’eau du regard.',
  },
  {
    id: 'vrd-2',
    lotKeywords: ['vrd', 'voirie', 'enrobe', 'bordure'],
    title: 'Flash et affaissement de chaussée avant couche de roulement',
    desc: 'Compactage insuffisant de la couche de base en TVO. Épaisseur constatée non conforme au CCTP.',
    sev: 'SOUS_48H',
    photoSuggestion: 'Poser une règle de 3m sur l’enrobé montrant le creux.',
  },

  // --- SÉCURITÉ CHANTIER GÉNÉRALE (HSE) ---
  {
    id: 'hse-1',
    lotKeywords: ['*', 'securite', 'hse'],
    title: 'Absence de protection antichute sur trémie ou rive de plancher',
    desc: 'Trémie non couverte sans lisses rigides ni plinthes d’arrêt à 1m. Danger de chute mortelle immédiat.',
    sev: 'URGENT_HSE',
    photoSuggestion: 'Encercler le vide non protégé au bord de la dalle.',
  },
];
