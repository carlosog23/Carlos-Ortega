/* Ohtli: usa la red cuando hay y guarda copia para estudiar sin internet */
const VERSION = "ohtli-2026-12-24g";
const BASE = ["./", "banco1.js", "banco2.js", "banco3.js", "banco4.js", "banco5.js", "banco6.js", "banco7.js", "cuenta.js", "grupo.js", "qrcode.min.js", "tarjetas.js", "temas.js", "motor.js", "app.js", "manifest.webmanifest", "icono-192.png", "icono-512.png", "firma-autor.svg"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(ohtli|temachtiani)-/.test(k) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || /firebaseio|firebaseapp|googleapis\.com\/v1|identitytoolkit|securetoken/.test(e.request.url)) return;
  const mismo = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, mismo ? { cache: "no-cache" } : undefined).then(r => { if (r.ok || r.type === "opaque") { const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
