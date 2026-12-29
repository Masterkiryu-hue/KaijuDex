const CACHE_NAME = "kaijudex-v3.5-gallery-2";
const APP_SHELL = [
  "./", "./index.html", "./manifest.webmanifest", "./assets/styles.css",
  "./assets/data.js", "./assets/gallery-data.js", "./assets/app.js", "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png", "./assets/icons/kaijudex.svg",
  "./assets/images/gallery/gallery-film.svg", "./assets/images/gallery/gallery-comics.svg",
  "./assets/images/gallery/gallery-games.svg", "./assets/images/gallery/gallery-fanart.svg",
  "./assets/images/kaiju/godzilla-1954.jpg", "./assets/images/kaiju/mothra-1961.png",
  "./assets/images/kaiju/anguirus-1955.jpg", "./assets/images/kaiju/rodan-1956.png",
  "./assets/images/gallery/godzilla/godzilla-1954-still.jpg",
  "./assets/images/gallery/godzilla/godzilla-atomic-ray-1956.png",
  "./assets/images/gallery/anguirus/anguirus-1955-still.jpg",
  "./assets/images/brand/kaijudex-logo.jpeg", "./assets/images/cover/kaijudex-portada.jpeg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("kaijudex-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => event.request.mode === "navigate" ? caches.match("./index.html") : Response.error())));
});



