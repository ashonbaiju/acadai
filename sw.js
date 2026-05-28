const CACHE_NAME = 'bca-smart-cache-v1';

// Assets to cache immediately upon service worker installation
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/chart.js'
];

// INSTALLATION EVENT: Pre-cache core shell and remote CDN libraries
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching structural assets and CDN endpoints');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => {
      // Force immediate activation of the new service worker
      return self.skipWaiting();
    })
  );
});

// ACTIVATION EVENT: Erase old cache directories to prevent stale loading
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Erasing legacy cache store:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Direct the service worker to take control of all active clients immediately
      return self.clients.claim();
    })
  );
});

// FETCH INTERCEPTION EVENT: Network-First with Cache-Fallback strategy.
// Ensures user gets real-time network content when online, falling back to cache instantly offline.
self.addEventListener('fetch', (event) => {
  // Only handle HTTP/HTTPS protocols (avoid browser extensions/chrome-extension urls)
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // If request is successful, clone response and save/update it in the cache
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Network connection error/offline - pull asset from service worker cache
        console.log('[Service Worker] Network down. Serving cached asset for:', event.request.url);
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          
          // If offline and request is index.html/root navigation, fallback to index
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
