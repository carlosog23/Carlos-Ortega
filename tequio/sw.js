/* Tequio · trabajador de servicio: abre de inmediato la copia guardada y revisa internet por detrás.
   Página principal: se muestra la guardada y, si hay una más nueva, queda lista; la página avisa y se actualiza sola (hayVersionNueva).
   Archivos con versión (?v=…): si ya están guardados, no se vuelven a pedir; al cambiarlos hay que subirles la versión.
   Imágenes: la guardada, y se renueva por detrás. Lo demás: primero internet y, sin conexión, la última copia.
   El servidor de Tequio (Google) nunca pasa por aquí. */
const CACHE = 'tequio-2026-12-27c', PRINCIPAL = './index.html';
const fresca = u => fetch(new Request(u, { cache: 'no-cache' }));   // pregunta si cambió; si no, casi no gasta datos
const poner = (k, r) => caches.open(CACHE).then(c => c.put(k, r));
async function renovar() { const r = await fresca(PRINCIPAL); if (r.ok) await poner(PRINCIPAL, r); return r.ok; }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(renovar().catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tequio-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => {
  if (!e.data || e.data.t !== 'revisar' || !e.ports[0]) return;
  e.waitUntil((async () => { let p = ''; try { if (await renovar()) { const r = await caches.match(PRINCIPAL); p = ((await r.text()).match(/const PUBLICACION = '([^']+)'/) || [])[1] || ''; } } catch (x) {} e.ports[0].postMessage({ rapido: true, publicacion: p }); })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* Solo la página principal se guarda como «./index.html»; las otras páginas (obsequio, consulta, hoja) se guardan con su propio nombre */
  const nav = e.request.mode === 'navigate', principal = nav && /\/tequio\/(index\.html)?$/.test(u.pathname);
  if (principal) { e.respondWith(caches.match(PRINCIPAL).then(g => { if (g) { e.waitUntil(renovar().catch(() => {})); return g; } return fetch(e.request).then(r => { if (r.ok) e.waitUntil(poner(PRINCIPAL, r.clone())); return r; }); })); return; }
  const version = u.searchParams.has('v') && /\.(js|css)$/.test(u.pathname), imagen = /\.(png|jpe?g|svg|webp|woff2)$/.test(u.pathname);
  if (!nav && (version || imagen)) { e.respondWith(caches.match(e.request).then(g => {
    const p = () => fetch(e.request).then(r => { if (r.ok) e.waitUntil(poner(e.request, r.clone())); return r; });
    if (g) { if (imagen) e.waitUntil(p().then(() => {}, () => {})); return g; } return p(); })); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !u.searchParams.has('t')) e.waitUntil(poner(e.request, r.clone())); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: nav }).then(r => r || (nav ? caches.match(PRINCIPAL) : Response.error()))));
});
