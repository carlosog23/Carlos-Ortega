/* Novedades · Tlamatini y Tequio
   Muestra lo nuevo de cada versión. Las entradas se escriben en novedades/novedades.json (la más reciente primero).
   Uso: Novedades.iniciar({ app: "tlamatini", nombre: "Tlamatini", color: "#2B3A67" });  →  avisa una sola vez lo que no se ha visto.
        Novedades.abrir();  →  muestra la lista completa. */
(function () {
  const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/novedades\.js.*$/, "") : "../novedades/";
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  let CFG = { app: "", nombre: "", color: "#2B3A67" }, DATOS = null;

  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mes = f => { const m = /^(\d{4})-(\d{2})/.exec(f || ""); return m ? MESES[+m[2] - 1].replace(/^./, c => c.toUpperCase()) + " de " + m[1] : ""; };
  const visto = () => { try { return localStorage.getItem("nov-visto-" + CFG.app) || ""; } catch (e) { return ""; } };
  const marcar = id => { try { localStorage.setItem("nov-visto-" + CFG.app, id); } catch (e) {} };

  async function cargar() {
    if (DATOS) return DATOS;
    try { const r = await fetch(BASE + "novedades.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw 0; const j = await r.json(); DATOS = j[CFG.app] || []; }
    catch (e) { DATOS = []; }
    return DATOS;
  }

  function estilos() {
    if (document.getElementById("nov-css")) return;
    const s = document.createElement("style"); s.id = "nov-css";
    s.textContent = `
.nov-velo{position:fixed;inset:0;background:rgba(20,22,34,.45);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;animation:novIn .18s ease}
.nov-caja{background:#FFFDF8;color:#2E2A26;border-radius:18px;max-width:560px;width:100%;max-height:86vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.3);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
.nov-cab{padding:18px 20px 14px;color:#fff;display:flex;align-items:center;gap:12px}
.nov-cab b{font-size:18px;display:block}.nov-cab span{opacity:.85;font-size:13px}
.nov-cab .nov-ico{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:20px;flex:none}
.nov-lista{overflow:auto;padding:6px 20px 8px}
.nov-it{padding:14px 0;border-bottom:1px solid #EFE6D8}.nov-it:last-child{border-bottom:0}
.nov-it h4{margin:0 0 4px;font-size:15.5px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.nov-nuevo{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#fff;background:#B5562F;border-radius:999px;padding:2px 8px}
.nov-it p{margin:0;color:#4A4038}.nov-meta{font-size:12.5px;color:#8A7B69;margin-top:4px}
.nov-pie{padding:12px 20px 16px;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #EFE6D8}
.nov-pie button{border:0;border-radius:10px;padding:9px 16px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.nov-sec{background:#F3ECE1;color:#2E2A26}
@keyframes novIn{from{opacity:0}to{opacity:1}}
@media print{.nov-velo{display:none}}`;
    document.head.appendChild(s);
  }

  function mostrar(lista, soloNuevas) {
    if (!lista.length) return;
    estilos();
    const ultimoVisto = visto();
    const v = document.createElement("div"); v.className = "nov-velo"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Novedades");
    const titulo = soloNuevas ? "Lo nuevo en " + CFG.nombre : "Novedades de " + CFG.nombre;
    v.innerHTML = `<div class="nov-caja"><div class="nov-cab" style="background:${esc(CFG.color)}"><div class="nov-ico" aria-hidden="true">✦</div><div><b>${esc(titulo)}</b><span>${soloNuevas ? "Esto cambió desde su última visita" : "Las mejoras más recientes, de la más nueva a la más antigua"}</span></div></div>
      <div class="nov-lista">${lista.map(n => `<div class="nov-it"><h4>${esc(n.titulo)}${!ultimoVisto || n.id > ultimoVisto ? '<span class="nov-nuevo">Nuevo</span>' : ""}</h4><p>${esc(n.texto)}</p><div class="nov-meta">${esc(mes(n.fecha))}${n.donde ? " · Dónde: " + esc(n.donde) : ""}</div></div>`).join("")}</div>
      <div class="nov-pie">${soloNuevas ? '<button type="button" class="nov-sec" data-todo>Ver todas</button>' : ""}<button type="button" data-ok style="background:${esc(CFG.color)};color:#fff">Entendido</button></div></div>`;
    const cerrar = () => { marcar(DATOS[0].id); v.remove(); document.removeEventListener("keydown", tecla); };
    const tecla = e => { if (e.key === "Escape") cerrar(); };
    v.addEventListener("click", e => { if (e.target === v) cerrar(); });
    v.querySelector("[data-ok]").onclick = cerrar;
    const todo = v.querySelector("[data-todo]"); if (todo) todo.onclick = () => { v.remove(); document.removeEventListener("keydown", tecla); mostrar(DATOS, false); };
    document.addEventListener("keydown", tecla);
    document.body.appendChild(v);
    v.querySelector("[data-ok]").focus();
  }

  window.Novedades = {
    async iniciar(cfg) {
      CFG = Object.assign(CFG, cfg || {});
      const l = await cargar(); if (!l.length) return;
      const u = visto();
      const nuevas = u ? l.filter(n => n.id > u) : l.slice(0, 3);
      /* una ventana a la vez: si hay otra abierta (algo por capturar, un aviso), las novedades esperan a que se cierre */
      if (nuevas.length) { let libre = 0; const espera = () => { if (document.querySelector("#velo,.velo,.nov-velo,.nt-velo") || document.hidden) libre = 0; else libre++; if (libre >= 2) return mostrar(nuevas.slice(0, 5), true); setTimeout(espera, 900); }; setTimeout(espera, 1200); }
    },
    async abrir(cfg) {
      if (cfg) CFG = Object.assign(CFG, cfg);
      const l = await cargar(); if (l.length) mostrar(l, false);
    }
  };
})();
