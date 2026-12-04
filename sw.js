const CACHE = "hired-v5";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/main.js", "js/router.js", "js/data.js", "js/store.js", "js/srs.js", "js/format.js", "js/speech.js", "js/pwa.js",
  "js/runners/js-runner.js", "js/runners/sql-runner.js",
  "js/views/calis.js", "js/views/prova.js", "js/views/kod.js", "js/views/sorular.js", "js/views/ilerleme.js", "js/views/meters.js",
  "data/questions.json", "data/code.json", "data/seed.json",
  "lib/sql-asm.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(request) {
  return fetch(request)
    .then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(request, copy));
      return res;
    })
    .catch(() => caches.match(request).then(r => r || caches.match("index.html")));
}

function cacheFirst(request) {
  return caches.match(request).then(r => r || fetch(request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(request, copy));
    return res;
  }));
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) e.respondWith(networkFirst(e.request));
  else if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) e.respondWith(cacheFirst(e.request));
});
