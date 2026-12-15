/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;

import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';

// ── Immediate activation — new SW takes control without waiting ──────────
self.skipWaiting();
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// ── Precache all Vite build assets (injected at build time) ───────────────
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || []);

// ── SPA navigation fallback — serve index.html for all nav requests ───────
// Only applies to same-origin GET navigation requests, not API calls.
const handler = createHandlerBoundToURL('/index.html');
const navigationRoute = new NavigationRoute(handler, {
  // Never intercept auth/API/edge-function routes
  denylist: [
    /^\/auth\//,
    /^\/api\//,
    /^\/rest\//,
    /^\/functions\//,
    /\/sw\.js/,
    /\.webmanifest$/,
    /manifest\.json$/,
  ],
});
registerRoute(navigationRoute);

// ── Cache static assets: images, fonts, icons ─────────────────────────────
// Strategy: CacheFirst — static files rarely change; use cache, validate occasionally.
registerRoute(
  ({ request, url }) =>
    request.destination === 'image' && url.origin === self.location.origin,
  new CacheFirst({
    cacheName: '360jobai-images-v1',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 80, maxAgeSeconds: 30 * 24 * 60 * 60 }), // 30 days
    ],
  })
);

// ── Cache Google Fonts stylesheets ────────────────────────────────────────
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({
    cacheName: '360jobai-google-fonts-stylesheets',
    plugins: [new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 })],
  })
);
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: '360jobai-google-fonts-webfonts',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
);

// ── NEVER cache these — always network ────────────────────────────────────
// Supabase REST, Auth, Storage, Edge Functions, Realtime — all bypass cache.
// This preserves real-time data integrity and authentication state.
const NEVER_CACHE = [
  /supabase\.co/,          // all Supabase endpoints
  /\/rest\/v1\//,          // PostgREST queries
  /\/auth\/v1\//,          // Auth tokens
  /\/storage\/v1\//,       // File uploads
  /\/functions\/v1\//,     // Edge Functions (push-notify, job-push-alert, etc.)
  /\/realtime\//,          // Realtime channels
  /stripe\.com/,           // Payment
  /googleapis\.com\/maps/, // Maps
];

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Skip non-GET and never-cache URLs entirely — let browser handle them
  if (request.method !== 'GET') return;
  if (NEVER_CACHE.some(re => re.test(request.url))) return;
  // Everything else falls through to registered Workbox routes above
});

// Push notifications are handled by OneSignal via /OneSignalSDKWorker.js.
// Background push delivery is managed by the dedicated OneSignalSDKWorker file
// at /public/OneSignalSDKWorker.js — importScripts must NOT be called here
// because this Workbox SW is registered at a different scope (/sw.js).

// Handle notification click (works for both FCM background and any direct SW notification)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = (event.notification.data?.url as string) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});
