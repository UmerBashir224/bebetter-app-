// The app has moved. This replaces the old service worker, clears its saved files and removes itself.
// Habits and history are in local storage, which this does not touch.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("bebetter-")).map(k => caches.delete(k)))).then(() => self.registration.unregister()));
});
