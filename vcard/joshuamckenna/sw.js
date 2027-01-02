// Offline support for the card only (scope: this folder).
// Network first, so edits show up right away; the saved copy is used when the
// network is missing or slow. To retire it, replace this file with a worker
// that calls self.registration.unregister(); deleting it is not enough.
const CACHE = "card-v1";
const FILES = [
  "./", "./card.css", "./card.js", "./photo.jpeg", "./cover-wide.avif",
  "./fonts/lato-900.woff2", "./qr-link.svg", "./qr-contact.svg", "./joshuamckenna.vcf",
  "./topo.svg",
];
const WAIT_MS = 2500;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) =>
    c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("card-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const saved = FILES.some((f) => new URL(f, self.registration.scope).pathname === url.pathname);
  if (e.request.method !== "GET" || url.origin !== location.origin || !saved) return;

  const fresh = fetch(e.request).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(url.pathname, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));

  e.respondWith((async () => {
    const copy = await caches.match(url.pathname, { cacheName: CACHE });
    if (!copy) return fresh;
    const slow = new Promise((done) => setTimeout(done, WAIT_MS, copy));
    return Promise.race([fresh.then((res) => (res.ok ? res : copy), () => copy), slow]);
  })());
});
