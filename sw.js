const PREFIX = 'alpha-aniversarios-';
const CACHE = PREFIX + 'v2';
const ASSETS = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.svg'];
const paths = new Set(ASSETS.map(asset => new URL(asset, self.registration.scope).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith(PREFIX) && k !== CACHE)
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !paths.has(url.pathname)) return;
  const key = url.origin + url.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok && !response.redirected) {
        try { await cache.put(key, response.clone()); } catch (_) {}
      }
      if (response.ok) return response;
      return (await cache.match(key)) || response;
    } catch (_) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
