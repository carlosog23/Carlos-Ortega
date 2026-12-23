/* Red de mi escuela: usa la red cuando hay y guarda copia para abrir sin internet en las escuelas */
const VERSION = "red-escolar-2026-12-23a";
const BASE = ["./", "motor.js", "app.js", "manifest.webmanifest", "icono-192.png", "icono-512.png", "firma-autor.svg", "../zona050/img/isep.png", "../zona050/img/zona050.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("red-escolar-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const mismo = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, mismo ? { cache: "no-cache" } : undefined).then(r => { if (r.ok || r.type === "opaque") { const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
