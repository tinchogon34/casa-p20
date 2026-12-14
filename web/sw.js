// Service worker de Casa P20: la página va primero a la red (para ver siempre la última versión)
// y si no hay conexión usa la copia guardada; three.js y los íconos se sirven desde la caché.
const C = 'casa-p20-v1';
const PRE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (new URL(r.url).pathname.startsWith('/visor/')) return; // el visor va siempre a la red y no toca la caché de la casa
  const page = r.mode === 'navigate' || new URL(r.url).pathname.endsWith('/index.html');
  if (page) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; })
      .catch(() => caches.match('./', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok && (r.url.startsWith(self.location.origin) || r.url.includes('cdn.jsdelivr.net'))) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  })));
});
