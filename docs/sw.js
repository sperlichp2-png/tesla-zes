// Jednoduchý service worker: stránka vždy nejdřív ze sítě (aby byly vidět aktualizace),
// obrázky z mezipaměti. Bez sítě se použije poslední uložená verze.
const C = 'azs223-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const isPage = r.mode === 'navigate' || r.url.endsWith('.html') || r.url.endsWith('.webmanifest');
  if (isPage) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(C).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./'))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(C).then(x => x.put(r, c)); return res; })));
  }
});
