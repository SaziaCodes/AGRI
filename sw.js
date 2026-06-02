/* ============================================================
   Smart Irrigation Dashboard — Service Worker
   Strategy: Cache-first for app shell, network-first for data.
   Version bump the CACHE_NAME whenever you deploy new assets.
   ============================================================ */

const CACHE_NAME = 'smart-irrigation-v1';

/* Files that make up the app shell.
   These are cached on install so the app works offline. */
const APP_SHELL = [
  './index.html',
  './style.css',
  './script.js',
  './manifest.webmanifest',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  /* External resources we pre-cache for offline use */
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;700&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js'
];

/* ── INSTALL ─────────────────────────────────────────────── */
self.addEventListener('install', (event) => {
  /* Skip waiting so the new SW activates immediately */
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      /* Cache the app shell.
         Use { cache: 'reload' } so we always get fresh copies on install. */
      return cache.addAll(
        APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))
      ).catch((err) => {
        /* Log but don't fail install if an external CDN asset is unavailable. */
        console.warn('[SW] Pre-cache partial failure:', err);
      });
    })
  );
});

/* ── ACTIVATE ────────────────────────────────────────────── */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      )
    ).then(() => self.clients.claim())
  );
});

/* ── FETCH ───────────────────────────────────────────────── */
self.addEventListener('fetch', (event) => {
  const { request } = event;

  /* Only handle GET requests; let others pass through. */
  if (request.method !== 'GET') return;

  /* Strategy: Cache-first → fall back to network → fall back to cached index.html */
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        /* Serve from cache immediately, then refresh cache in background */
        refreshCache(request);
        return cachedResponse;
      }

      /* Not in cache → fetch from network and cache it for next time */
      return fetch(request)
        .then((networkResponse) => {
          /* Only cache valid responses (not opaque/error) */
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => {
          /* Network failed and no cache — serve index.html as final fallback
             so navigation requests still show the app instead of a browser error. */
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
    })
  );
});

/* ── HELPERS ─────────────────────────────────────────────── */

/** Silently re-fetch a request and update the cache (stale-while-revalidate). */
function refreshCache(request) {
  fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
      }
    })
    .catch(() => { /* ignore — we already served from cache */ });
}
