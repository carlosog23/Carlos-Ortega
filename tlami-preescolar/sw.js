/* Tlami Preescolar · trabajador de servicio: instalar la app y abrirla sin internet (las guardadas se ven sin internet). Al publicar cambios, subir VERSION. */
const VERSION = "tlpre-2026-12-02i";
const BASE = "tlpre-base-" + VERSION;
const NUCLEO = ["./", "index.html", "evaluacion.js?v=2026-12-02b", "avisos.js?v=2026-12-02d", "../tlamatini-aula/evalpre.js?v=2026-11-22g", "manifest.webmanifest", "firma-autor.svg", "img/icono.svg", "img/icono-180.png", "img/icono-192.png", "img/icono-512.png", "img/jardin-sarita-muro.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(BASE).then(c => Promise.all(NUCLEO.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("tlpre-base-") && n !== BASE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url);
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  if (/acceso\.json$/.test(u.pathname)) return;
  if (r.mode === "navigate" || /\.(html|webmanifest)$/.test(u.pathname)) {
    e.respondWith(fetch(r, { cache: "no-cache" }).then(res => { if (res.ok) { const c = res.clone(); caches.open(BASE).then(x => x.put(r.mode === "navigate" ? "index.html" : r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match("index.html")))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(BASE).then(y => y.put(r, c)); } return res; })));
});
