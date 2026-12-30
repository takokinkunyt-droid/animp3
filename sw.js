// Keeps the app itself (not the songs, those live in IndexedDB) for use without a network.
const NAME = 'animp3-4e06287a99', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('animp3-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { // newest page if the network answers quickly, else the kept one
    e.respondWith((async () => {
      const c = await caches.open(NAME), kept = await c.match('./');
      const net = fetch(u.href, {cache: 'no-cache', credentials: 'same-origin'}).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
      if (!kept) return net;
      return Promise.race([net.then(r => r.ok ? r : kept).catch(() => kept), new Promise(y => setTimeout(() => y(kept), 2500))]);
    })());
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
