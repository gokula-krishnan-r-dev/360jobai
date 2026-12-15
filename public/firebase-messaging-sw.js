// Firebase Cloud Messaging background service worker — disabled.
// Push notifications have been removed. This file is kept as a placeholder
// so the service worker registration in index.html does not 404.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', () => self.clients.claim());
