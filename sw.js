// Damit der Rundgang nach dem ersten Besuch auch ohne Netz läuft.
// Bilder: erst aus dem Speicher. Alles andere: erst aus dem Netz, damit
// Änderungen sofort ankommen. Nach geänderten Bildern die Nummer erhöhen.
// Die Geräteunterlagen (rund 1,5 GB) kommen nie in den Speicher.
const LAGER = 'rundgang-19';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k.startsWith('rundgang-') && k !== LAGER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/unterlagen/')) return;
  const merke = a => { if (a.ok && a.status !== 206) { const b = a.clone(); caches.open(LAGER).then(c => c.put(e.request, b)); } return a; };
  e.respondWith(/\.(webp|png|avif)$/.test(u.pathname)
    ? caches.match(e.request).then(t => t || fetch(e.request).then(merke))
    : fetch(e.request).then(merke).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
