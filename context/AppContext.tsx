'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Chantier, Observation, ChantierInvitation } from '../types';
import { MOCK_USERS } from '../lib/mock-data';
import { isNeonConfigured } from '../lib/neon';
import {
  fetchChantiers as fetchNeonChantiers,
  fetchObservations as fetchNeonObservations,
  syncChantierToNeon,
  syncObservationToNeon,
  syncInvitationToNeon,
} from '../lib/neon-service';
import { triggerObservationPush } from '../lib/push-notifications';
import {
  initializeStorage,
  getStoredChantiers,
  getStoredObservations,
  getCurrentUser,
  setCurrentUser as persistCurrentUser,
  getActiveChantierId,
  setActiveChantierId as persistActiveChantierId,
  isDeviceOffline,
  isSimulatedOffline,
  setSimulatedOffline,
  getOfflineQueue,
  processOfflineSyncQueue,
  saveObservation as persistObservation,
  saveChantier as persistChantier,
  findChantierByInviteCode,
  findInvitationByTokenOrCode,
  saveInvitation,
  getStoredInvitations,
  getRegisteredUsers,
  registerNewUser,
} from '../lib/storage';

interface AppContextType {
  currentUser: UserProfile;
  switchUser: (userId: string) => void;
  allUsers: UserProfile[];
  chantiers: Chantier[];
  activeChantier: Chantier | undefined;
  switchChantier: (chantierId: string) => void;
  observations: Observation[];
  activeChantierObservations: Observation[];
  isOffline: boolean;
  toggleOfflineSimulation: () => void;
  pendingSyncCount: number;
  triggerSync: () => void;
  addObservation: (obs: Observation) => void;
  updateObservation: (obs: Observation) => void;
  addChantier: (chantier: Chantier) => void;
  refreshData: () => void;
  isRoleModalOpen: boolean;
  setIsRoleModalOpen: (open: boolean) => void;
  joinChantierByCode: (code: string) => { success: boolean; chantier?: Chantier; message: string };
  registerAndJoinChantier: (
    userData: { name: string; email: string; phone: string; company: string; role: any; wilaya?: string },
    code: string
  ) => { success: boolean; chantier?: Chantier; user?: UserProfile; message: string };
  sendChantierInvitation: (
    data: Omit<ChantierInvitation, 'id' | 'createdAt' | 'status' | 'token'>
  ) => ChantierInvitation;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<UserProfile>(MOCK_USERS[0]);
  const [chantiers, setChantiers] = useState<Chantier[]>([]);
  const [activeChantierId, setActiveChantierIdState] = useState<string>('');
  const [observations, setObservations] = useState<Observation[]>([]);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState<boolean>(false);

  const refreshData = () => {
    const loadedChantiers = getStoredChantiers();
    const loadedObservations = getStoredObservations();
    const user = getCurrentUser();
    const activeId = getActiveChantierId();
    const queue = getOfflineQueue();

    setChantiers(loadedChantiers);
    setObservations(loadedObservations);
    setCurrentUserState(user);
    setActiveChantierIdState(activeId);
    setPendingSyncCount(queue.length);
    setIsOffline(isDeviceOffline());

    // Si Neon PostgreSQL est configuré et qu'on est en ligne, rafraîchir en tâche de fond
    if (isNeonConfigured() && !isDeviceOffline()) {
      fetchNeonChantiers().then(remoteChantiers => {
        if (remoteChantiers && remoteChantiers.length > 0) {
          setChantiers(remoteChantiers);
        }
      }).catch(err => console.warn('Neon sync chantiers:', err));

      fetchNeonObservations().then(remoteObservations => {
        if (remoteObservations && remoteObservations.length > 0) {
          setObservations(remoteObservations);
        }
      }).catch(err => console.warn('Neon sync observations:', err));
    }
  };

  useEffect(() => {
    initializeStorage();
    refreshData();

    // Listeners for online/offline events
    const handleOnline = () => {
      setIsOffline(isSimulatedOffline());
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const switchUser = (userId: string) => {
    const target = MOCK_USERS.find(u => u.id === userId);
    if (target) {
      persistCurrentUser(target);
      setCurrentUserState(target);
    }
  };

  const switchChantier = (chantierId: string) => {
    persistActiveChantierId(chantierId);
    setActiveChantierIdState(chantierId);
  };

  const toggleOfflineSimulation = () => {
    const nextState = !isSimulatedOffline();
    setSimulatedOffline(nextState);
    setIsOffline(nextState || !navigator.onLine);
  };

  const triggerSync = () => {
    const res = processOfflineSyncQueue();
    refreshData();
    return res;
  };

  const addObservation = (obs: Observation) => {
    persistObservation(obs);
    syncObservationToNeon(obs).catch(err => console.warn('Neon sync obs error:', err));
    const prefix =
      obs.severity === 'ARRET_CTC'
        ? '🚨 ARRÊT CTC'
        : obs.severity === 'URGENT_HSE'
        ? '⚠️ URGENT HSE'
        : '📋 Nouvelle Réserve';
    triggerObservationPush({
      title: `${prefix} #${obs.code} — Lot ${obs.lotCode}`,
      message: `${obs.title} (${obs.location.bloc} • ${obs.location.etage}) — ${obs.assignedLotCompany}`,
      url: `/observations/${obs.id}`,
      severity: obs.severity,
      chantierId: obs.chantierId,
    });
    refreshData();
  };

  const updateObservation = (obs: Observation) => {
    persistObservation(obs);
    syncObservationToNeon(obs).catch(err => console.warn('Neon sync obs error:', err));
    if (obs.status === 'A_VALIDER' || obs.status === 'VALIDEE' || obs.status === 'ORDRE_SERVICE') {
      const statusLabel =
        obs.status === 'A_VALIDER'
          ? '📸 Levée soumise à validation'
          : obs.status === 'VALIDEE'
          ? '✅ Réserve clôturée & validée'
          : '⚖️ Ordre de Service émis';
      triggerObservationPush({
        title: `${statusLabel} #${obs.code}`,
        message: `${obs.title} — ${obs.assignedLotCompany}`,
        url: `/observations/${obs.id}`,
        severity: obs.severity,
        chantierId: obs.chantierId,
      });
    }
    refreshData();
  };

  const addChantier = (chantier: Chantier) => {
    persistChantier(chantier);
    persistActiveChantierId(chantier.id);
    syncChantierToNeon(chantier).catch(err => console.warn('Neon sync chantier error:', err));
    refreshData();
  };

  const joinChantierByCode = (code: string): { success: boolean; chantier?: Chantier; message: string } => {
    const target = findChantierByInviteCode(code);
    if (!target) {
      return { success: false, message: `Code d'identification "${code}" introuvable ou invalide.` };
    }
    switchChantier(target.id);
    return { success: true, chantier: target, message: `✓ Vous avez rejoint le chantier ${target.name} !` };
  };

  const registerAndJoinChantier = (
    userData: { name: string; email: string; phone: string; company: string; role: any; wilaya?: string },
    code: string
  ): { success: boolean; chantier?: Chantier; user?: UserProfile; message: string } => {
    const target = findChantierByInviteCode(code);
    if (!target) {
      return { success: false, message: `Code chantier "${code}" introuvable.` };
    }

    const roleLabels: Record<string, string> = {
      CHEF_CHANTIER: 'Chef de Chantier Principal',
      MOE: 'Ingénieur Maître d’Œuvre (MOE)',
      CTC_BET: 'Ingénieur Contrôleur CTC / HSE',
      SOUS_TRAITANT: 'Sous-traitant de lot technique',
      ADMIN: 'Direction de Projet / Entreprise',
      SUPER_ADMIN: 'Super Administrateur Plateforme',
    };

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: userData.name.trim(),
      email: userData.email.trim(),
      phone: userData.phone.trim() || '+213 550 00 00 00',
      company: userData.company.trim() || 'Entreprise Partenaire',
      role: userData.role || 'SOUS_TRAITANT',
      roleLabel: roleLabels[userData.role] || 'Sous-traitant de lot',
      wilaya: userData.wilaya || target.wilaya,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
    };

    registerNewUser(newUser);
    persistCurrentUser(newUser);
    setCurrentUserState(newUser);
    switchChantier(target.id);
    refreshData();

    return {
      success: true,
      chantier: target,
      user: newUser,
      message: `✓ Compte créé avec succès ! Bienvenue sur le chantier ${target.name}.`,
    };
  };

  const sendChantierInvitation = (
    data: Omit<ChantierInvitation, 'id' | 'createdAt' | 'status' | 'token'>
  ): ChantierInvitation => {
    const invitation: ChantierInvitation = {
      ...data,
      id: `inv-${Date.now()}`,
      token: `tok_${Math.random().toString(36).substring(2, 10)}`,
      createdAt: new Date().toISOString(),
      status: 'EN_ATTENTE',
    };
    saveInvitation(invitation);
    return invitation;
  };

  const activeChantier = chantiers.find(c => c.id === activeChantierId) || chantiers[0];
  const activeChantierObservations = observations.filter(o => o.chantierId === activeChantierId);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        switchUser,
        allUsers: getRegisteredUsers(),
        chantiers,
        activeChantier,
        switchChantier,
        observations,
        activeChantierObservations,
        isOffline,
        toggleOfflineSimulation,
        pendingSyncCount,
        triggerSync,
        addObservation,
        updateObservation,
        addChantier,
        refreshData,
        isRoleModalOpen,
        setIsRoleModalOpen,
        joinChantierByCode,
        registerAndJoinChantier,
        sendChantierInvitation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp doit être utilisé au sein d’un AppProvider');
  }
  return context;
}
