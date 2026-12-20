/* Tensor Solutions S.A.S. — Offline-First PWA Service Worker */
const CACHE_NAME = 'tensor-solutions-pwa-v3';
const PRECACHE_URLS = [
  './',
  './index.html',
  './en/',
  './en/index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/main.css',
  './js/app.js',
  './assets/icon-color.svg',
  './assets/icon-dark.svg',
  './assets/logo-horizontal-color.svg',
  './assets/logo-horizontal-dark.svg',
  './assets/og-card.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
