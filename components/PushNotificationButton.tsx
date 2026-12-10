'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, BellOff, BellRing, Send, CheckCircle2, Smartphone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  isPushSupported,
  isIOSDevice,
  isStandalonePWA,
  getExistingPushSubscription,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  sendTestPushNotification,
} from '../lib/push-notifications';

export default function PushNotificationButton() {
  const { currentUser, activeChantier } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);
  const [needsIOSInstall, setNeedsIOSInstall] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkStatus = async () => {
      const canPush = isPushSupported();
      setSupported(canPush);
      setNeedsIOSInstall(isIOSDevice() && !isStandalonePWA());
      if (canPush) {
        const sub = await getExistingPushSubscription();
        setIsSubscribed(!!sub);
      }
    };
    checkStatus();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleSubscription = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    if (isSubscribed) {
      const res = await unsubscribeFromPushNotifications();
      if (res.success) setIsSubscribed(false);
      setStatusMessage(res.message);
    } else {
      const res = await subscribeToPushNotifications({
        userId: currentUser.id,
        userEmail: currentUser.email,
        userRole: currentUser.role,
        chantierId: activeChantier?.id,
      });
      if (res.success) setIsSubscribed(true);
      setStatusMessage(res.message);
    }
    setIsLoading(false);
  };

  const handleSendTest = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    const res = await sendTestPushNotification();
    setStatusMessage(res.message);
    setIsLoading(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-all active:scale-95 ${
          isSubscribed
            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
        }`}
        title={isSubscribed ? 'Notifications Push PWA actives' : 'Activer les Notifications Push PWA'}
      >
        {isSubscribed ? (
          <BellRing className="w-4 h-4" />
        ) : (
          <Bell className="w-4 h-4" />
        )}
        <span
          className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
            isSubscribed ? 'bg-emerald-500' : 'bg-orange-500 animate-pulse'
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 z-50 animate-fadeIn space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-primary" />
              <span className="font-display font-extrabold text-xs text-slate-900 dark:text-white">
                Notifications Push PWA
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Recevez les alertes <strong>Arrêt CTC</strong>, <strong>Urgences HSE</strong> et <strong>Levées de réserves</strong> directement sur votre téléphone ou PC, même application fermée (0 % de frais).
          </p>

          {needsIOSInstall && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>iPhone / iPad :</strong> touchez <em>Partager → Sur l'écran d'accueil</em> puis ouvrez l'icône OBSERVA pour activer les notifications.
              </span>
            </div>
          )}

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300">Statut appareil :</span>
            {isSubscribed ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-extrabold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Activé
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-500 font-bold text-[11px]">
                <BellOff className="w-3.5 h-3.5" />
                Désactivé
              </span>
            )}
          </div>

          {statusMessage && (
            <div className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-[11px] font-bold text-orange-800 dark:text-orange-200">
              {statusMessage}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={isLoading || (!supported && !needsIOSInstall)}
              onClick={handleToggleSubscription}
              className={`w-full h-10 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 ${
                isSubscribed
                  ? 'bg-slate-100 dark:bg-slate-800 hover:bg-red-50 text-slate-700 dark:text-slate-300 hover:text-red-600 border border-slate-200 dark:border-slate-700'
                  : 'bg-primary hover:bg-primary-hover text-white shadow-sm'
              }`}
            >
              {isSubscribed ? (
                <>
                  <BellOff className="w-4 h-4" />
                  <span>{isLoading ? 'Traitement...' : 'Désactiver sur cet appareil'}</span>
                </>
              ) : (
                <>
                  <BellRing className="w-4 h-4" />
                  <span>{isLoading ? 'Activation...' : 'Activer les Notifications Push'}</span>
                </>
              )}
            </button>

            {isSubscribed && (
              <button
                type="button"
                disabled={isLoading}
                onClick={handleSendTest}
                className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Envoyer une Notification Test</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
