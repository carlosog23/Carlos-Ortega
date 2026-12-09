/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · respaldo en el Google Drive del propio docente (también preescolar y educación especial).
   - El docente conecta SU cuenta de Google (opcional). La app solo puede ver los archivos que ella misma crea
     (permiso drive.file): no lee sus otros archivos. Nadie más los ve: ni la Dirección ni la Supervisión.
   - Carpeta «Tlamatini Aula · respaldos» en su Drive, un archivo por día (se reemplaza durante el día), se conservan 20.
   - Respaldo automático unos segundos después de cada cambio, mientras el permiso de Google siga vigente (≈1 hora).
   - En un dispositivo nuevo (sin datos) se ofrece «Recuperar mi respaldo de Drive».
   Usa el mismo ID de cliente de Google que Ulama (proyecto de la Supervisión; los ID de cliente son públicos). */
"use strict";
const GD_CLIENTE = "702977000979-27u9e8v3mka5hg2jl5f4rateatm173io.apps.googleusercontent.com";
const GD_PERMISOS = "openid email https://www.googleapis.com/auth/drive.file";
const GD_APP = APP_PRE ? "Tlamatini Aula Preescolar" : APP_ESP ? "Tlamatini Aula Educación Especial" : "Tlamatini Aula";
const GD_CARPETA = GD_APP + " · respaldos", GD_PREF = (APP_PRE ? "aula-pre" : APP_ESP ? "aula-esp" : "aula") + "-respaldo-";
const GD_TOKK = (APP_PRE ? "aula-pre" : APP_ESP ? "aula-esp" : "aula") + "-gd-tok";
const GD_ACTIVO = !DEMO && !CAP;
const DRV = "https://www.googleapis.com/drive/v3/files", DRV_UP = "https://www.googleapis.com/upload/drive/v3/files";
const gdCfg = () => D.cfg && D.cfg.gd && D.cfg.gd.correo ? D.cfg.gd : null;
const gdHayDatos = () => !!(D.planes.length || D.grupos.some(g => (g.alumnos || []).length) || Object.keys(D.asis || {}).length || D.fotos.length || (D.exams || []).length);

/* ---------------- permiso de Google ---------------- */
let GDT = (() => { try { const x = JSON.parse(localStorage.getItem(GD_TOKK) || "null"); return x && x.exp > Date.now() ? x : null; } catch (e) { return null; } })();
const gdVigente = () => GDT && GDT.exp > Date.now() + 60000;
/* Abre la ventana de Google. Debe llamarse desde un toque del docente. */
async function gdToken(interactivo) { if (gdVigente()) return GDT.t; if (!interactivo) throw new Error("sin-sesion");
  if (!(window.google && google.accounts && google.accounts.oauth2)) { try { await cargarJS("https://accounts.google.com/gsi/client"); } catch (e) { throw new Error("Se necesita internet para conectar con Google."); } }
  return new Promise((ok, no) => { const G = gdCfg();
    const tc = google.accounts.oauth2.initTokenClient({ client_id: GD_CLIENTE, scope: GD_PERMISOS, include_granted_scopes: true, login_hint: G ? G.correo : undefined, prompt: G ? "" : "select_account",
      callback: r => { if (r.error) return no(new Error(r.error === "access_denied" ? "cancelado" : r.error));
        if (r.scope && !/drive\.file/.test(r.scope)) return no(new Error("No se marcó el permiso de Drive. Vuelva a intentarlo y marque la casilla de Google Drive."));
        GDT = { t: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000 }; try { localStorage.setItem(GD_TOKK, JSON.stringify(GDT)); } catch (e) {} ok(r.access_token); },
      error_callback: e => no(new Error(e && e.type === "popup_failed_to_open" ? "El celular bloqueó la ventana de Google. Intente de nuevo." : "cancelado")) });
    tc.requestAccessToken(); }); }
async function gdFetch(url, op = {}, interactivo = true) { const t = await gdToken(interactivo);
  const r = await fetch(url, Object.assign({}, op, { headers: Object.assign({ Authorization: "Bearer " + t }, op.headers || {}) }));
  if (r.status === 401) { GDT = null; try { localStorage.removeItem(GD_TOKK); } catch (e) {} throw new Error("El permiso de Google venció. Toque de nuevo el botón."); }
  if (!r.ok) { let m = "error " + r.status; try { const j = await r.json(); m = (j.error && (j.error.message || j.error)) || m; } catch (e) {} throw new Error(m); }
  return r; }
async function gdConectar() { await gdToken(true); const u = await (await gdFetch("https://www.googleapis.com/oauth2/v3/userinfo")).json();
  D.cfg.gd = Object.assign(D.cfg.gd || {}, { correo: u.email, desde: hoy() }); guardar(); return u.email; }

/* ---------------- carpeta y archivos ---------------- */
async function gdCarpeta(inter) { const G = gdCfg();
  if (G.carpeta) { try { const j = await (await gdFetch(`${DRV}/${G.carpeta}?fields=id,trashed`, {}, inter)).json(); if (!j.trashed) return G.carpeta; } catch (e) { if (/venci|sin-sesion|cancelado/.test(e.message)) throw e; } }
  const q = encodeURIComponent(`name='${GD_CARPETA}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  const l = await (await gdFetch(`${DRV}?q=${q}&fields=files(id)&orderBy=createdTime&spaces=drive`, {}, inter)).json();
  let id = l.files && l.files[0] && l.files[0].id;
  if (!id) id = (await (await gdFetch(DRV + "?fields=id", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: GD_CARPETA, mimeType: "application/vnd.google-apps.folder", description: "Respaldos de " + GD_APP + ". Solo usted los ve." }) }, inter)).json()).id;
  G.carpeta = id; guardar(); return id; }
/* Sube con «resumable» (sirve aunque el respaldo pese varios MB por las fotos). */
async function gdSubir(cuerpo, meta, idExistente, inter) {
  const ini = await gdFetch(idExistente ? `${DRV_UP}/${idExistente}?uploadType=resumable` : `${DRV_UP}?uploadType=resumable&fields=id`,
    { method: idExistente ? "PATCH" : "POST", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "application/json" }, body: JSON.stringify(idExistente ? {} : meta) }, inter);
  const loc = ini.headers.get("Location");
  if (loc) { const r = await fetch(loc, { method: "PUT", headers: { "Content-Type": "application/json" }, body: cuerpo }); if (!r.ok) throw new Error("No se pudo subir el respaldo (error " + r.status + ")."); return; }
  /* sin la dirección de subida: método sencillo */
  if (idExistente) { await gdFetch(`${DRV_UP}/${idExistente}?uploadType=media`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: cuerpo }, inter); return; }
  const b = "tlm" + uid(); await gdFetch(`${DRV_UP}?uploadType=multipart&fields=id`, { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${b}` },
    body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${cuerpo}\r\n--${b}--` }, inter); }
async function gdContenido() { const F = {}; for (const id of [...D.fotos.map(f => f.id), ...(D.avr || []).flatMap(r => r.fotos || [])]) { try { const u = await fotoGet(id); if (u) F[id] = u; } catch (e) {} }
  return JSON.stringify(Object.assign({}, D, { __fotos: F })); }
let GD_OCUPADO = false;
async function gdRespaldar(inter) { const G = gdCfg(); if (!G) throw new Error("No hay cuenta de Google conectada.");
  /* nunca se respalda un dispositivo vacío: no debe tapar el respaldo bueno del día */
  if (!gdHayDatos()) throw new Error("Este dispositivo aún no tiene datos que respaldar.");
  if (GD_OCUPADO) return; GD_OCUPADO = true;
  try { const car = await gdCarpeta(inter), nombre = `${GD_PREF}${hoy()}.json`, cuerpo = await gdContenido();
    const q = encodeURIComponent(`'${car}' in parents and name='${nombre}' and trashed=false`);
    const ex = (await (await gdFetch(`${DRV}?q=${q}&fields=files(id)`, {}, inter)).json()).files || [];
    const quien = (yo() && yo().nombre) || "";
    await gdSubir(cuerpo, { name: nombre, parents: [car], mimeType: "application/json", description: `Respaldo de ${GD_APP}${quien ? " · " + quien : ""} · ${fLarga(hoy())}` }, ex[0] && ex[0].id, inter);
    if (!ex.length) try { const qa = encodeURIComponent(`'${car}' in parents and trashed=false`);
      const todos = ((await (await gdFetch(`${DRV}?q=${qa}&orderBy=name desc&fields=files(id,name)&pageSize=100`, {}, inter)).json()).files || []).filter(f => f.name.startsWith(GD_PREF));
      for (const f of todos.slice(20)) await gdFetch(`${DRV}/${f.id}`, { method: "DELETE" }, inter); } catch (e) {}
    G.ultimo = new Date().toISOString(); G.pend = false; D.cfg.mjResp = hoy(); delete D.cfg.mjRespLuego; GD_GUARDA_SOLO = true; guardar(); GD_GUARDA_SOLO = false; }
  finally { GD_OCUPADO = false; } }
async function gdLista() { const car = await gdCarpeta(true), q = encodeURIComponent(`'${car}' in parents and trashed=false`);
  return ((await (await gdFetch(`${DRV}?q=${q}&orderBy=name desc&fields=files(id,name,modifiedTime,size)&pageSize=40`)).json()).files || []).filter(f => f.name.startsWith(GD_PREF)); }
async function gdCargar(x) { if (!x || !x.v || !Array.isArray(x.grupos)) throw new Error("Ese archivo no es un respaldo de " + GD_APP + ".");
  const F = x.__fotos || {}; delete x.__fotos; for (const [id, u] of Object.entries(F)) { FOTO[id] = u; try { await idbOp("readwrite", st => st.put(u, id)); } catch (er) {} }
  const gd = D.cfg && D.cfg.gd; D = Object.assign(VACIO(), x); D.cfg = D.cfg || {}; if (gd) D.cfg.gd = Object.assign({}, gd, { pend: false }); else delete D.cfg.gd;
  GD_GUARDA_SOLO = true; guardar(); GD_GUARDA_SOLO = false; }
/* Elegir y cargar un respaldo de Drive (pide permiso si hace falta). */
async function gdRecuperar() { try { if (!gdCfg()) { toast("Abriendo Google…"); await gdConectar(); }
    toast("Buscando sus respaldos…", 4000); const L = await gdLista();
    if (!L.length) return dlg(`<h3>No hay respaldos en ese Drive</h3><p class="mb">En <b>${esc(gdCfg().correo)}</b> no hay respaldos de ${esc(GD_APP)}.</p><p class="small muted mb">Revise que sea la misma cuenta de Google que conectó en su otro dispositivo. Si en el otro dispositivo nunca conectó Drive, ábralo allá y toque <b>Ajustes y respaldo → Conectar mi Google Drive</b>.</p><div class="fila fin"><button class="btn" id="gdOtra">Usar otra cuenta</button><button class="btn p" id="gdOk">Entendido</button></div>`, v => {
      v.querySelector("#gdOk").onclick = cerrarDlg; v.querySelector("#gdOtra").onclick = () => { cerrarDlg(); gdOlvidar(); gdRecuperar(); }; });
    dlg(`<h3>Sus respaldos en Drive</h3><p class="small muted mb">${esc(gdCfg().correo)} · el más reciente está primero.</p><div class="lista">${L.map(f => `<button class="it btnit" data-gdf="${f.id}"><span class="av">${ic("doc", 18)}</span><span class="tx"><b>${fLarga(f.name.slice(GD_PREF.length, GD_PREF.length + 10))}</b><small>Guardado ${new Date(f.modifiedTime).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })} · ${f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round((+f.size || 0) / 1024)) + " KB"}</small></span></button>`).join("")}</div><div class="fila fin mt"><button class="btn" id="gdNo">Cancelar</button></div>`, v => {
      v.querySelector("#gdNo").onclick = cerrarDlg;
      v.querySelectorAll("[data-gdf]").forEach(b => b.onclick = async () => {
        if (gdHayDatos() && !(await confirmar("Lo que hay en este dispositivo se reemplazará por el respaldo que eligió.", "Cargar respaldo"))) return;
        toast("Cargando su respaldo…", 8000);
        try { const x = await (await gdFetch(`${DRV}/${b.dataset.gdf}?alt=media`)).json(); cerrarDlg(); await gdCargar(x); S = { v: "inicio" }; PILA.length = 0; pintar(); window.scrollTo(0, 0); toast("<b>¡Listo!</b> Se cargó su respaldo de Drive.", 5000); }
        catch (e) { toast(`<b>No se pudo cargar.</b> ${esc(e.message)}`, 5000); } }); }); }
  catch (e) { toast(e.message === "cancelado" ? "No se dio permiso a Google." : `<b>No se pudo abrir su Drive.</b> ${esc(e.message)}`, 5000); } }
function gdOlvidar() { try { if (GDT && window.google) google.accounts.oauth2.revoke(GDT.t, () => {}); } catch (e) {} GDT = null; try { localStorage.removeItem(GD_TOKK); } catch (e) {} if (D.cfg) delete D.cfg.gd; guardar(); }
async function gdRespaldarAhora(btn) { if (btn) { btn.disabled = true; btn.textContent = "Respaldando…"; }
  try { if (!gdCfg()) await gdConectar(); await gdRespaldar(true); toast("<b>Respaldo guardado en su Drive.</b>", 4000); }
  catch (e) { toast(e.message === "cancelado" ? "No se dio permiso a Google." : `<b>No se pudo respaldar.</b> ${esc(e.message)}`, 5000); }
  if (["inicio", "ajustes"].includes(S.v) && !$("#velo")) re(); }

/* ---------------- respaldo automático ---------------- */
let GD_GUARDA_SOLO = false, _gdT = null;
function gdAuto() { const G = gdCfg(); if (!G || GD_GUARDA_SOLO || !gdHayDatos()) return; if (!G.pend) { G.pend = true; GD_GUARDA_SOLO = true; guardar(); GD_GUARDA_SOLO = false; }
  clearTimeout(_gdT); _gdT = setTimeout(() => { if (gdVigente() && navigator.onLine !== false) gdRespaldar(false).catch(() => {}); }, 20000); }
if (GD_ACTIVO) { const _guardar = guardar; guardar = function () { const r = _guardar.apply(this, arguments); try { gdAuto(); } catch (e) {} return r; };
  window.addEventListener("online", () => { const G = gdCfg(); if (G && G.pend && gdVigente()) gdRespaldar(false).catch(() => {}); });
  document.addEventListener("visibilitychange", () => { const G = gdCfg(); if (document.hidden && G && G.pend && gdVigente()) { clearTimeout(_gdT); gdRespaldar(false).catch(() => {}); } });
  setTimeout(() => { const G = gdCfg(); if (G && G.pend && gdVigente()) gdRespaldar(false).catch(() => {}); }, 8000); }
/* El recordatorio de 7 días («Respaldar ahora») usa Drive cuando está conectado */
if (GD_ACTIVO && typeof mjRespaldar === "function") { const _mjR = mjRespaldar; mjRespaldar = function () { return gdCfg() ? gdRespaldarAhora() : _mjR.apply(this, arguments); }; }

/* ---------------- pantallas ---------------- */
function gdAjustesHTML() { const G = gdCfg();
  if (!G) return `<section class="card mt" id="gdSec" style="border-left:5px solid #1F3A6B"><h3>${ic("subir", 18)} Respaldo en su Google Drive</h3>
    <p class="small mb">Conecte su cuenta de Google (de preferencia su correo institucional) y sus datos se respaldan solos en <b>su</b> Drive. Si cambia de celular, usa la app en la computadora o se le daña el teléfono, entra con la misma cuenta y recupera todo.</p>
    <div class="fila"><button class="btn p" id="gdCon">${ic("subir", 16)} Conectar mi Google Drive</button><button class="btn" id="gdRec">${ic("bajar", 16)} Recuperar de mi Drive</button></div>
    <p class="small muted mt">Google le pedirá permiso para «ver y administrar los archivos de Drive que use esta app». La app no ve sus otros archivos, y sus respaldos solo los ve usted.</p></section>`;
  return `<section class="card mt" id="gdSec" style="border-left:5px solid var(--jade)"><h3>${ic("subir", 18)} Respaldo en su Google Drive</h3>
    <div class="aviso v">${ic("check", 18)}<span>Conectado con <b>${esc(G.correo)}</b>. Se respalda solo en la carpeta «${esc(GD_CARPETA)}» de su Drive.</span></div>
    <p class="small mt"><b>Último respaldo en Drive:</b> ${G.ultimo ? new Date(G.ultimo).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }) : "aún no"}${G.pend ? " · <span style='color:#C98A0B'>hay cambios pendientes</span>" : ""}</p>
    <div class="fila mt"><button class="btn p" id="gdResp">${ic("subir", 16)} Respaldar ahora</button><button class="btn" id="gdRec">${ic("bajar", 16)} Recuperar de mi Drive</button><button class="btn s" id="gdDes">Desconectar</button></div>
    <p class="small muted mt">Se guarda un respaldo por día y se conservan los últimos 20. Al desconectar no se borra nada de su Drive.</p></section>`; }
function gdAjustesEnlazar() { $("#gdCon") && ($("#gdCon").onclick = async e => { e.currentTarget.disabled = true; try { const c = await gdConectar(); if (gdHayDatos()) await gdRespaldar(true); toast(`Conectado con <b>${esc(c)}</b>.${gdHayDatos() ? " Ya quedó su primer respaldo en Drive." : ""}`, 5000); } catch (er) { toast(er.message === "cancelado" ? "No se conectó la cuenta." : `<b>No se pudo conectar.</b> ${esc(er.message)}`, 5000); } re(); });
  $("#gdResp") && ($("#gdResp").onclick = e => gdRespaldarAhora(e.currentTarget));
  $("#gdRec") && ($("#gdRec").onclick = gdRecuperar);
  $("#gdDes") && ($("#gdDes").onclick = async () => { if (!(await confirmar("El respaldo automático en Drive se detiene. Sus respaldos en Drive no se borran.", "Desconectar"))) return; gdOlvidar(); re(); }); }
/* Dispositivo nuevo o cambios pendientes: aviso al inicio */
function gdInicioHTML() { const G = gdCfg();
  if (!gdHayDatos()) { if (D.cfg.gdNoPreg) return "";
    return `<section class="card mt" id="gdNuevo" style="border-left:5px solid #1F3A6B"><h3>${ic("bajar", 18)} ¿Ya usaba ${esc(GD_APP)} en otro dispositivo?</h3>
      <p class="small mb">Si respaldó en su Google Drive, recupere aquí sus grupos, alumnos, planeaciones y evidencias.</p>
      <div class="fila"><button class="btn p s" id="gdNRec">${ic("bajar", 16)} Recuperar de mi Drive</button><button class="btn s" id="gdNNo">Empiezo desde cero</button></div></section>`; }
  if (G && G.pend && (!G.ultimo || Date.now() - Date.parse(G.ultimo) > 864e5) && !gdVigente())
    return `<div class="aviso mt" id="gdPend">${ic("subir", 18)}<span style="flex:1">Tiene cambios sin respaldar en su Drive${G.ultimo ? ` (último: ${fCorta(G.ultimo.slice(0, 10))})` : ""}.</span><button class="btn s p" id="gdPR">Respaldar</button></div>`;
  return ""; }
function gdInicioEnlazar() { const m = $("#app main.wrap"); if (!m || $("#gdNuevo") || $("#gdPend")) return; const h = gdInicioHTML(); if (!h) return;
  m.insertAdjacentHTML("afterbegin", h);
  $("#gdNRec") && ($("#gdNRec").onclick = gdRecuperar);
  $("#gdNNo") && ($("#gdNNo").onclick = () => { D.cfg.gdNoPreg = true; GD_GUARDA_SOLO = true; guardar(); GD_GUARDA_SOLO = false; $("#gdNuevo").remove(); });
  $("#gdPR") && ($("#gdPR").onclick = e => gdRespaldarAhora(e.currentTarget)); }

if (GD_ACTIVO) {
  for (const v of ["inicio", "espAlta", "espInicio"]) { const prev = ENLAZAR[v]; ENLAZAR[v] = function () { prev && prev.apply(this, arguments); try { gdInicioEnlazar(); } catch (e) { console.error("Drive · inicio", e); } }; }
  const _aj = ENLAZAR.ajustes; ENLAZAR.ajustes = function () { _aj && _aj.apply(this, arguments); try {
    const yR = $("#yR"), sec = yR && yR.closest("section"); if (!sec) return; sec.insertAdjacentHTML("beforebegin", gdAjustesHTML());
    const t = sec.querySelector("h3"); if (t) t.textContent = "Respaldo en archivo"; gdAjustesEnlazar(); } catch (e) { console.error("Drive · ajustes", e); } };
  if (ACCESO_OK && ["inicio", "espAlta", "espInicio"].includes(S.v) && !$("#velo")) setTimeout(() => { try { gdInicioEnlazar(); } catch (e) {} }, 0);
}
