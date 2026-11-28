import { Chantier, Observation, UserProfile, OfflineQueueItem, ActionHistory, ObservationStatus, ChantierInvitation } from '../types';
import { MOCK_CHANTIERS, MOCK_OBSERVATIONS, MOCK_USERS } from './mock-data';

const STORAGE_KEYS = {
  CHANTIERS: 'observa_chantiers_v1',
  OBSERVATIONS: 'observa_observations_v1',
  CURRENT_USER: 'observa_current_user_v1',
  CURRENT_CHANTIER_ID: 'observa_current_chantier_id_v1',
  OFFLINE_QUEUE: 'observa_offline_queue_v1',
  SIMULATED_OFFLINE: 'observa_simulated_offline_v1',
  INVITATIONS: 'observa_pending_invitations_v1',
  REGISTERED_USERS: 'observa_registered_users_v1',
};

// Vérifie si on est dans l'environnement navigateur
const isBrowser = typeof window !== 'undefined';

// Initialise le localStorage avec les données de mock si vide
export function initializeStorage() {
  if (!isBrowser) return;

  if (!localStorage.getItem(STORAGE_KEYS.CHANTIERS)) {
    localStorage.setItem(STORAGE_KEYS.CHANTIERS, JSON.stringify(MOCK_CHANTIERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.OBSERVATIONS)) {
    localStorage.setItem(STORAGE_KEYS.OBSERVATIONS, JSON.stringify(MOCK_OBSERVATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(MOCK_USERS[0])); // Mourad Brahimi par défaut
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_CHANTIER_ID)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_CHANTIER_ID, MOCK_CHANTIERS[0].id);
  }
  if (!localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE)) {
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify([]));
  }
}

// Chantiers
export function getStoredChantiers(): Chantier[] {
  if (!isBrowser) return MOCK_CHANTIERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHANTIERS);
    let list: Chantier[] = raw ? JSON.parse(raw) : MOCK_CHANTIERS;
    let needsUpdate = false;
    list = list.map((c, i) => {
      if (!c.inviteCode) {
        needsUpdate = true;
        const num = c.wilayaNumber || '16';
        const suffix = String(i + 1).padStart(2, '0');
        const prefix = c.wilaya?.slice(0, 3).toUpperCase() || 'DZ';
        return { ...c, inviteCode: `OBS-${prefix}-${num}${suffix}` };
      }
      return c;
    });
    if (needsUpdate) {
      localStorage.setItem(STORAGE_KEYS.CHANTIERS, JSON.stringify(list));
    }
    return list;
  } catch {
    return MOCK_CHANTIERS;
  }
}

export function saveChantier(chantier: Chantier): void {
  if (!isBrowser) return;
  const list = getStoredChantiers();
  const existingIdx = list.findIndex(c => c.id === chantier.id);
  if (existingIdx >= 0) {
    list[existingIdx] = chantier;
  } else {
    list.unshift(chantier);
  }
  localStorage.setItem(STORAGE_KEYS.CHANTIERS, JSON.stringify(list));
}

// Invitations Chantiers
export function getStoredInvitations(): ChantierInvitation[] {
  if (!isBrowser) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVITATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveInvitation(invitation: ChantierInvitation): void {
  if (!isBrowser) return;
  const list = getStoredInvitations();
  const filtered = list.filter(i => i.id !== invitation.id);
  filtered.unshift(invitation);
  localStorage.setItem(STORAGE_KEYS.INVITATIONS, JSON.stringify(filtered));
}

export function findChantierByInviteCode(code: string): Chantier | undefined {
  const chantiers = getStoredChantiers();
  const cleanCode = code.trim().toUpperCase();
  return chantiers.find(c => 
    (c.inviteCode && c.inviteCode.toUpperCase() === cleanCode) ||
    c.code.toUpperCase() === cleanCode ||
    c.id.toLowerCase() === cleanCode.toLowerCase()
  );
}

export function findInvitationByTokenOrCode(tokenOrCode: string): ChantierInvitation | undefined {
  const invitations = getStoredInvitations();
  const clean = tokenOrCode.trim().toUpperCase();
  return invitations.find(inv => 
    inv.token === tokenOrCode || 
    inv.inviteCode.toUpperCase() === clean ||
    inv.id === tokenOrCode
  );
}

// Utilisateurs Enregistrés
export function getRegisteredUsers(): UserProfile[] {
  if (!isBrowser) return MOCK_USERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REGISTERED_USERS);
    const custom: UserProfile[] = raw ? JSON.parse(raw) : [];
    // Fusionner mock et utilisateurs enregistrés
    const all = [...custom];
    MOCK_USERS.forEach(mu => {
      if (!all.find(u => u.id === mu.id || u.email.toLowerCase() === mu.email.toLowerCase())) {
        all.push(mu);
      }
    });
    return all;
  } catch {
    return MOCK_USERS;
  }
}

export function registerNewUser(user: UserProfile): void {
  if (!isBrowser) return;
  const current = getRegisteredUsers();
  const filtered = current.filter(u => u.id !== user.id && u.email.toLowerCase() !== user.email.toLowerCase());
  filtered.unshift(user);
  localStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(filtered));
}

// Observations
export function getStoredObservations(): Observation[] {
  if (!isBrowser) return MOCK_OBSERVATIONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OBSERVATIONS);
    return raw ? JSON.parse(raw) : MOCK_OBSERVATIONS;
  } catch {
    return MOCK_OBSERVATIONS;
  }
}

export function getObservationById(id: string): Observation | undefined {
  const list = getStoredObservations();
  return list.find(o => o.id === id);
}

export function saveObservation(obs: Observation): void {
  if (!isBrowser) return;
  const list = getStoredObservations();
  const idx = list.findIndex(o => o.id === obs.id);
  if (idx >= 0) {
    list[idx] = obs;
  } else {
    list.unshift(obs);
  }
  localStorage.setItem(STORAGE_KEYS.OBSERVATIONS, JSON.stringify(list));

  // Mettre à jour le compteur d'observations ouvertes du chantier correspondant
  updateChantierCounts(obs.chantierId);
}

export function updateChantierCounts(chantierId: string): void {
  if (!isBrowser) return;
  const chantiers = getStoredChantiers();
  const obsList = getStoredObservations().filter(o => o.chantierId === chantierId);
  const target = chantiers.find(c => c.id === chantierId);
  if (target) {
    target.activeObservationsCount = obsList.filter(o => o.status !== 'VALIDEE').length;
    target.urgentHseCount = obsList.filter(o => 
      (o.severity === 'URGENT_HSE' || o.severity === 'ARRET_CTC') && o.status !== 'VALIDEE'
    ).length;
    localStorage.setItem(STORAGE_KEYS.CHANTIERS, JSON.stringify(chantiers));
  }
}

// Utilisateur actif & Sélection de rôle
export function getCurrentUser(): UserProfile {
  if (!isBrowser) return MOCK_USERS[0];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : MOCK_USERS[0];
  } catch {
    return MOCK_USERS[0];
  }
}

export function setCurrentUser(user: UserProfile): void {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
}

// Chantier Actif
export function getActiveChantierId(): string {
  if (!isBrowser) return MOCK_CHANTIERS[0].id;
  return localStorage.getItem(STORAGE_KEYS.CURRENT_CHANTIER_ID) || MOCK_CHANTIERS[0].id;
}

export function setActiveChantierId(chantierId: string): void {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.CURRENT_CHANTIER_ID, chantierId);
}

// Mode Hors-Ligne & Queue de Synchronisation
export function isSimulatedOffline(): boolean {
  if (!isBrowser) return false;
  return localStorage.getItem(STORAGE_KEYS.SIMULATED_OFFLINE) === 'true';
}

export function setSimulatedOffline(val: boolean): void {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.SIMULATED_OFFLINE, val ? 'true' : 'false');
}

export function isDeviceOffline(): boolean {
  if (!isBrowser) return false;
  return isSimulatedOffline() || !navigator.onLine;
}

export function getOfflineQueue(): OfflineQueueItem[] {
  if (!isBrowser) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToOfflineQueue(type: OfflineQueueItem['type'], payload: any): void {
  if (!isBrowser) return;
  const queue = getOfflineQueue();
  queue.push({
    id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type,
    payload,
    timestamp: new Date().toISOString(),
    status: 'PENDING',
  });
  localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
}

export function processOfflineSyncQueue(): { syncedCount: number; remainingCount: number } {
  if (!isBrowser) return { syncedCount: 0, remainingCount: 0 };
  const queue = getOfflineQueue();
  if (queue.length === 0) return { syncedCount: 0, remainingCount: 0 };

  const syncedCount = queue.length;
  // Simule l'envoi vers le backend serveur
  localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify([]));

  // Marquer toutes les observations en attente comme synchronisées
  const observations = getStoredObservations();
  let changed = false;
  observations.forEach(o => {
    if (o.isOfflineSyncPending) {
      o.isOfflineSyncPending = false;
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem(STORAGE_KEYS.OBSERVATIONS, JSON.stringify(observations));
  }

  return { syncedCount, remainingCount: 0 };
}
