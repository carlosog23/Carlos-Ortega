/* Tlamatini Aula · trabajador de servicio: instalar la app y usarla sin internet. Al publicar cambios, subir VERSION. */
const VERSION = "aula-2026-12-31b";
const BASE = "aula-base-" + VERSION, EXTRA = "aula-extra";
/* Las preguntas de USICAMM (estudio-*.js) ya no se cargan al abrir la app, pero se guardan aquí para que funcionen sin internet. */
const NUCLEO = ["./", "alumno.js?v=2026-12-31b", "../tequio/img/escuelas/colores.js?v=2026-12-27a", "escuela.js?v=2026-12-27a", "../tequio/img/zona050-menu.webp", "../ayuda/manual.js?v=2026-12-31b", "../ayuda/asistente.js?v=2026-12-26a", "tarjetas-lector.js?v=2026-12-27a", "tarjetas.js?v=2026-12-27a", "tablero.js?v=2026-12-27a", "anio.js?v=2026-12-27a", "drive.js?v=2026-12-31b", "analitico.js?v=2026-12-29a", "proyectos.js?v=2026-12-26d", "../formatos-ppie/dictado.js?v=2026-11-25a", "index.html", "perfil.js?v=2026-12-31b", "inicio2.js?v=2026-12-31b", "niveles.js?v=2026-12-31a", "apoyos.js?v=2026-12-31a", "aula.js?v=2026-12-31b", "examenes.js?v=2026-12-07a", "estudio-banco.js?v=2026-12-29a", "estudio-banco2.js?v=2026-12-24a", "estudio-banco3.js?v=2026-12-04a", "estudio-banco4.js?v=2026-12-04a", "estudio-banco5.js?v=2026-12-04a", "estudio-gen.js?v=2026-12-04a", "estudio-docs.js?v=2026-12-04a", "estudio.js?v=2026-12-04a", "expediente.js?v=2026-12-04a", "avance.js?v=2026-12-31a", "materiales.js?v=2026-12-05a", "cap.js?v=2026-12-04a", "ppie-datos.js?v=2026-12-04a", "ppie.js?v=2026-11-28a", "notas.js?v=2026-11-27a", "lluvia.js?v=2026-12-04b", "cuaderno.js?v=2026-12-05b", "clima.js?v=2026-12-05a", "herramientas.js?v=2026-12-07a", "mejoras.js?v=2026-12-31b", "puntos.js?v=2026-12-04a", "obsequio.js?v=2026-12-13d", "foto.js?v=2026-12-21a", "../comunidad/comunidad.js?v=2026-12-21f", "comunidad-aula.js?v=2026-12-21b", "resultados.js?v=2026-12-26c", "documentos.js?v=2026-12-29a", "estilos.js?v=2026-12-20b", "libros-indice.js?v=2026-12-20c", "libros.js?v=2026-12-20c", "libros-estado.json", "img/obsequio-tv.jpg", "../formatos-ppie/img/zona050.png", "dinamicas.js?v=2026-12-04a", "dinamicas-sec.js?v=2026-12-04a", "qrcode.min.js", "manifest.webmanifest", "img/aula-icono.svg", "img/aula-icono-180.png", "img/aula-icono-192.png", "img/aula-icono-512.png",
  "../formatos-ppie/formatos/pda.json", "../formatos-ppie/formatos/pda-sec.json", "../formatos-ppie/formatos/calendario.json", "../formatos-ppie/img/isep.png", "../formatos-ppie/firma-autor.svg", "../formatos-ppie/vinculo.js?v=2026-11-21a"];
self.addEventListener("install", e => { e.waitUntil(caches.open(BASE).then(c => Promise.all(NUCLEO.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("aula-base-") && n !== BASE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url);
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(u.hostname)) return;
  if (/acceso\.json$/.test(u.pathname)) return;
  /* Archivos con versión (aula.js?v=…): si ya están guardados, se usan sin preguntar a internet; la app abre igual de rápido con o sin señal.
     Al cambiar un archivo, se cambia su ?v= en index.html y aquí, y se sube VERSION: así se descarga el nuevo. */
  if (u.origin === location.origin && u.searchParams.has("v") && /\.js$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(x => x || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(BASE).then(y => y.put(r, c)); } return res; })));
    return; }
  const pagina = r.mode === "navigate" || (/\.(html|js|json|webmanifest)$/.test(u.pathname) && u.origin === location.origin && !u.pathname.includes("/lib/"));
  if (pagina) { e.respondWith(new Promise(listo => { let ya = false; const dar = x => { if (!ya && x) { ya = true; listo(x); } };
    const copia = () => caches.match(r, { ignoreSearch: true }).then(x => x || (r.mode === "navigate" ? caches.match("index.html") : undefined));
    const t = setTimeout(() => copia().then(dar), 3000);
    fetch(r, { cache: "no-cache" }).then(res => { if (res.ok) { const c = res.clone(); caches.open(BASE).then(x => x.put(r, c)); } clearTimeout(t); dar(res); })
      .catch(() => { clearTimeout(t); copia().then(x => dar(x || Response.error())); }); })); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(EXTRA).then(y => y.put(r, c)); } return res; })));
});
