// La app se mudó a https://ritmo.cesarn8n.duckdns.org — este service worker borra la versión vieja del celular.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ritmo-')).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => c.navigate('https://ritmo.cesarn8n.duckdns.org/'));
  })());
});
