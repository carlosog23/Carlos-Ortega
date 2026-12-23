/* Panel de Profesores en servicio BC: permite instalarlo. Siempre pide la versión más nueva; sin internet abre la última guardada. */
const VERSION = "panel-2026-12-22b";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(["admin.html", "vistas.js", "logo.svg", "img/panel-192.png"]))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("panel-") && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // las noticias y el servidor nunca se guardan
  e.respondWith(fetch(e.request, e.request.mode === "navigate" ? { cache: "no-cache" } : {}).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(x => x.put(u.pathname, c))); }
    return r;
  }).catch(() => caches.match(u.pathname).then(r => r || Response.error())));
});
