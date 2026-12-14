// La raíz ahora sirve el visor. Este service worker reemplaza al de la PWA anterior:
// borra sus cachés y se desinstala para que el visor se cargue siempre desde la red.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
