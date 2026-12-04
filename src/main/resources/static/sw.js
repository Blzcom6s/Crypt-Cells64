const CACHE_NAME = 'crypt-cells-64-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/audio.js',
  '/js/api.js',
  '/js/sensors.js',
  '/js/textures.js',
  '/js/levels.js',
  '/js/game.js',
  '/manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('/api/')) return;
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
