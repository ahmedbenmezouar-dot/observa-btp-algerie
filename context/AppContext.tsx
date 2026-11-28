'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Chantier, Observation } from '../types';
import { MOCK_USERS } from '../lib/mock-data';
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
    refreshData();
  };

  const updateObservation = (obs: Observation) => {
    persistObservation(obs);
    refreshData();
  };

  const addChantier = (chantier: Chantier) => {
    persistChantier(chantier);
    persistActiveChantierId(chantier.id);
    refreshData();
  };

  const activeChantier = chantiers.find(c => c.id === activeChantierId) || chantiers[0];
  const activeChantierObservations = observations.filter(o => o.chantierId === activeChantierId);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        switchUser,
        allUsers: MOCK_USERS,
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
