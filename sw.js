// Saves the whole guide on the phone so it opens with no internet.
// VERSION changes whenever a file changes, which makes phones fetch the new copy.
const PREFIX = 'coffee-guide-';
const CACHE = PREFIX + '1fa94a4400';
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

const save = async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    save().then(() => self.skipWaiting())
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
    const page = request.mode === 'navigate';
    // Our own copy first. Mid-update it may already be gone, so then use the new version's copy.
    const names = (await caches.keys()).filter((n) => n.startsWith(PREFIX)).sort((a, b) => (b === CACHE) - (a === CACHE));
    for (const name of names) {
      const hit = await caches.match(page ? './' : request, { cacheName: name, ignoreSearch: true });
      if (hit) return hit;
    }
    const fresh = await fetch(request);
    // If the phone ever cleared the saved copy, save it again while online.
    if (page && !names.length) event.waitUntil(save().catch(() => {}));
    return fresh;
  })());
});
