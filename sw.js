// Saves the whole guide on the phone so it opens with no internet.
// VERSION changes whenever a file changes, which makes phones fetch the new copy.
const PREFIX = 'coffee-guide-';
const CACHE = PREFIX + '786b7afd89';
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  // Other sites on the same address share this storage, so only remove our own old copies.
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const page = request.mode === 'navigate';
    const hit = await cache.match(page ? './' : request, { ignoreSearch: true });
    if (hit) return hit;
    const fresh = await fetch(request);
    // If the phone ever cleared the saved copy, save it again while online.
    if (page) event.waitUntil(cache.addAll(FILES).catch(() => {}));
    return fresh;
  })());
});
