// OBSERVA BTP Algérie — Service Worker PWA & Notifications Push
const CACHE_NAME = 'observa-btp-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Réception d'une notification Push (même application fermée)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'OBSERVA BTP Algérie',
    body: 'Nouvelle mise à jour sur votre chantier.',
    url: '/observations',
    tag: 'observa-general',
    severity: 'STANDARD',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text();
    }
  }

  const isUrgent =
    payload.severity === 'ARRET_CTC' || payload.severity === 'URGENT_HSE';

  const options = {
    body: payload.body,
    tag: payload.tag || 'observa-notif',
    renotify: true,
    requireInteraction: isUrgent,
    vibrate: isUrgent ? [300, 120, 300, 120, 400] : [180, 80, 180],
    data: {
      url: payload.url || '/observations',
      severity: payload.severity || 'STANDARD',
    },
    actions: [
      { action: 'open', title: 'Voir la réserve' },
      { action: 'close', title: 'Fermer' },
    ],
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

// Ouverture directe de la bonne page au clic sur la notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'close') return;

  const targetUrl = (event.notification.data && event.notification.data.url) || '/observations';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
