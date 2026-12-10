'use client';

/**
 * Helper client pour les Notifications Push PWA (Android, iOS 16.4+ installé, Desktop)
 */

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function isIOSDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!isPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.error('Erreur enregistrement Service Worker:', err);
    return null;
  }
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (!reg) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeToPushNotifications(meta: {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  chantierId?: string;
}): Promise<{ success: boolean; message: string; subscription?: PushSubscription }> {
  if (!isPushSupported()) {
    if (isIOSDevice() && !isStandalonePWA()) {
      return {
        success: false,
        message:
          "Sur iPhone/iPad, ajoutez d'abord l'app sur l'écran d'accueil (Partager → Sur l'écran d'accueil) puis ouvrez l'icône.",
      };
    }
    return {
      success: false,
      message: 'Ce navigateur ne supporte pas les notifications Push PWA.',
    };
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) {
    return {
      success: false,
      message: 'Clé publique VAPID manquante dans la configuration.',
    };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        success: false,
        message: 'Permission refusée. Autorisez les notifications dans les réglages du navigateur.',
      };
    }

    const reg = await registerPushServiceWorker();
    if (!reg) {
      return {
        success: false,
        message: 'Impossible d’enregistrer le Service Worker PWA.',
      };
    }

    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedKey.buffer as ArrayBuffer,
      });
    }

    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        ...meta,
      }),
    });

    if (!res.ok) {
      return {
        success: false,
        message: 'Erreur lors de la sauvegarde de votre abonnement Push.',
      };
    }

    return {
      success: true,
      message: '✓ Notifications Push activées ! Vous recevrez les alertes CTC & HSE.',
      subscription,
    };
  } catch (err: any) {
    console.error('Erreur subscribeToPushNotifications:', err);
    return {
      success: false,
      message: err?.message || 'Erreur lors de l’activation des notifications.',
    };
  }
}

export async function unsubscribeFromPushNotifications(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    const subscription = await getExistingPushSubscription();
    if (subscription) {
      const endpoint = subscription.endpoint;
      await subscription.unsubscribe();
      await fetch('/api/push/subscribe', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint }),
      });
    }
    return { success: true, message: 'Notifications Push désactivées.' };
  } catch {
    return { success: false, message: 'Erreur lors de la désactivation.' };
  }
}

export async function sendTestPushNotification(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    const subscription = await getExistingPushSubscription();
    if (!subscription) {
      return {
        success: false,
        message: 'Activez d’abord les notifications Push avant de tester.',
      };
    }

    const res = await fetch('/api/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '🚨 Alerte Test — OBSERVA BTP Algérie',
        message:
          'Les notifications Push PWA fonctionnent parfaitement ! Vous recevrez les urgences HSE & CTC en temps réel.',
        url: '/observations',
        severity: 'URGENT_HSE',
        targetEndpoint: subscription.toJSON(),
      }),
    });

    if (!res.ok) {
      return { success: false, message: 'Échec de l’envoi de la notification test.' };
    }

    return { success: true, message: '✓ Notification test envoyée sur cet appareil !' };
  } catch {
    return { success: false, message: 'Impossible d’envoyer la notification test.' };
  }
}

export async function triggerObservationPush(payload: {
  title: string;
  message: string;
  url: string;
  severity?: string;
  chantierId?: string;
}): Promise<void> {
  try {
    await fetch('/api/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non bloquant en mode hors-ligne terrain
  }
}
