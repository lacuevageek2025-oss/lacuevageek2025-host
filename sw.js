const CACHE_NAME = 'lacuevageek2025-host-v1';

// Archivos base del portal (ajusta si cambias nombres)
const CORE_ASSETS = [
  './',
  './index.html',
  './Logo.png',
  './WobKot/wobkot-main/index.html',
  './GamerHack.github.io-main/index.html',
  './WebKitty/WebKitty-main/index.html',
  './Relapse%20Exploit%20main%20(PS5)%20Supported%20firmware%207.00%20through%2013.60/index.html',
  './PS5%20Host-Elnino%20%28FW%2014.22%20%26%2014.23%29/elnino-main/index.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // addAll falla entero si un solo sub-index no existe; con allSettled cachea lo disponible
      await Promise.allSettled(
        CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      // Si ya está en caché, responde al instante (ideal offline) y actualiza en segundo plano
      return cachedResponse || networkFetch;
    })
  );
});