/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Tlami Preescolar · Avisos del jardín.
   Bitácora compartida del jardín: la dirección o administración registra cada aviso (una llamada, un mensaje, alguien que pasa),
   lo manda por WhatsApp a la maestra y marca cuando ella confirma. Se guarda en el Google Drive DEL JARDÍN (servidor/Codigo.gs),
   con folio y hora del servidor; nada se borra. Cada maestra puede tener su enlace para ver sus avisos y confirmar. */
"use strict";

const AV_MEDIOS = ["Llamada", "Mensaje", "En persona", "Nota escrita"];
const AV_PARENT = ["Mamá", "Papá", "Abuela", "Abuelo", "Tutor(a)", "Otro familiar", "Otra persona"];
const AV_ASUNTOS = ["Está enfermo(a)", "No asistirá", "Llegará tarde", "Lo recoge otra persona", "Se retira temprano", "Medicamento o cuidado especial", "Se lastimó en casa", "Cambio de datos o teléfono", "Otro"];
const AV_PUESTOS = ["Docente", "Directora", "Administrativa", "Intendente"];
// La función de cada persona (también convierte nombres anteriores: Maestra → Docente, Administrativo → Administrativa…)
function avFun(p) { const x = String((p && p.puesto) || "").toLowerCase();
  return /maestr|docente|educador/.test(x) ? "Docente" : /direct/.test(x) ? "Directora" : /administr|secretar/.test(x) ? "Administrativa" : /intend|apoyo|conserj|limpieza/.test(x) ? "Intendente" : (p && p.puesto) || ""; }
// Directora y Administrativa registran y envían avisos; Docente e Intendente los reciben y confirman
const avRolDe = (fun, actual) => actual === "direccion" ? "direccion" : fun === "Directora" || fun === "Administrativa" ? "admin" : fun === "Intendente" ? "apoyo" : "docente";
const avQuien = id => { const p = avPer(id); return p.nombre + (avFun(p) ? " (" + avFun(p) + ")" : ""); };
const AV = { cfg: ls.get("sala", null), d: null, carga: false, err: "", tab: "nuevo", f: null, nuevo: null, sel: null, filtro: "todos", q: "", pers: null, inst: false, extra: null, enlaceDir: null };
const avF0 = () => ({ medio: "Llamada", deQuien: "", parentesco: "Mamá", telefono: "", alumno: "", grupo: "", asunto: "", detalle: "", para: [] });
AV.f = avF0();
const avRegistra = () => AV.d && (AV.d.yo.rol === "direccion" || AV.d.yo.rol === "admin");
const avPer = id => (AV.d && AV.d.personal.find(p => p.id === id)) || { nombre: "(sin nombre)" };

/* ---------- Enlace de sala: #sala=ID~token (ID = la parte de la dirección del servidor de Google) ---------- */
function avUrl(id) { return "https://script.google.com/macros/s/" + id + "/exec"; }
function avIdDe(url) { const m = String(url || "").match(/\/macros\/s\/([A-Za-z0-9_-]{20,})\//); return m ? m[1] : ""; }
function avEnlace(tok) { return location.href.split("#")[0].split("?")[0] + "#sala=" + avIdDe(AV.cfg.url) + "~" + tok; }
function avLeerHash() {
  const m = location.hash.match(/sala=([A-Za-z0-9_-]{20,})~([A-Za-z0-9]{20,})/); if (!m) return false;
  AV.cfg = { url: avUrl(m[1]), tok: m[2] }; ls.set("sala", AV.cfg); AV.d = null;
  history.replaceState(null, "", location.pathname + location.search); return true;
}

/* ---------- Servidor del jardín ---------- */
async function avPost(accion, datos, url) {
  if (CLT.demo) return avDemo(accion, datos || {});
  if (navigator.onLine === false) throw new Error("No hay internet en este momento.");
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(url || AV.cfg.url, { method: "POST", redirect: "follow", signal: ctl.signal, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion, tok: AV.cfg && AV.cfg.tok, datos: datos || {} }) });
    let j; try { j = await r.json(); } catch (e) { throw new Error("La bitácora del jardín no respondió bien. Revise que la dirección termine en /exec y que el acceso sea «Cualquier usuario»."); }
    if (!j.ok) { const e = new Error(j.mensaje || "No se pudo completar."); e.acceso = j.error === "acceso"; throw e; }
    return j;
  } catch (e) { if (e.name === "AbortError") throw new Error("La bitácora tardó demasiado. Intente de nuevo."); if (/Failed to fetch|NetworkError|Load failed/i.test(e.message)) throw new Error("No se pudo conectar con la bitácora del jardín. Revise su internet."); throw e; }
  finally { clearTimeout(tm); }
}
async function avCargar() {
  if (!AV.cfg || AV.carga) return; AV.carga = true; AV.err = "";
  try { AV.d = await avPost("estado"); if (!avRegistra() && AV.tab !== "bitacora") AV.tab = "bitacora"; }
  catch (e) { AV.err = e.message; if (e.acceso) AV.d = null; }
  AV.carga = false; if (CLT.vista === "avisos") pintar();
}
async function avAccion(accion, datos, msg) {
  espera("Guardando en la bitácora del jardín…");
  try { const r = await avPost(accion, datos); AV.d = await avPost("estado"); finEspera(); if (msg) toast(msg); pintar(); return r; }
  catch (e) { finEspera(); toast(e.message, 6000); return null; }
}

/* ---------- Fechas y WhatsApp ---------- */
function avFecha(s, corta) { const d = new Date(String(s).replace(" ", "T")); if (isNaN(d)) return s || "";
  return d.toLocaleDateString("es-MX", corta ? { day: "numeric", month: "short" } : { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + " · " + d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }); }
function avWaUrl(tel, txt) { const t = String(tel || "").replace(/\D/g, ""); return "https://wa.me/" + (t.length === 10 ? "52" + t : t) + "?text=" + encodeURIComponent(txt); }
function avTexto(a) {
  return [`*Aviso · ${AV.d.jardin.nombre || escuela()}*`, `Folio ${String(a.folio).padStart(4, "0")} · ${avFecha(a.fecha)}`, "",
    `*${a.asunto || "Aviso"}*`, a.alumno ? `Alumno(a): ${a.alumno}${a.grupo ? " (" + a.grupo + ")" : ""}` : "",
    `${a.medio}${a.deQuien ? " de " + a.deQuien : ""}${a.parentesco ? " (" + a.parentesco.toLowerCase() + ")" : ""}${a.telefono ? " · Tel. " + a.telefono : ""}`,
    a.detalle ? "\n" + a.detalle : "", "", `Registró: ${a.registro ? avQuien(a.registro) : a.registroNombre}`, "", "Por favor responda *RECIBIDO* a este mensaje."].filter(x => x !== "").join("\n").replace(/\n{3,}/g, "\n\n");
}
// Abre WhatsApp (debe ser en el mismo toque) y registra el envío
function avEnviar(a, pid) {
  const p = avPer(pid); if (!p.telefono) return toast("Esa persona no tiene teléfono. Agréguelo en Personal.");
  window.open(avWaUrl(p.telefono, avTexto(a)), "_blank");
  avPost("avisoEnviado", { id: a.id, persona: pid }).then(() => avPost("estado")).then(d => { AV.d = d; if (CLT.vista === "avisos") pintar(); }).catch(e => toast(e.message, 5000));
}
const avEventos = (a, pid, ev) => (a.historial || []).filter(h => h.persona === pid && h.evento.indexOf(ev) === 0);

/* ---------- Vistas ---------- */
function vAvisos() {
  const vol = `<button class="volver" data-ir="inicio"><svg><use href="#i-izq"/></svg>Inicio</button>`;
  if (!AV.cfg) return vol + vAvIntro();
  if (!AV.d) { if (!AV.carga && !AV.err) setTimeout(avCargar, 0);
    return vol + (AV.err ? `<section class="tarjeta"><div class="aviso rojo"><svg><use href="#i-aviso"/></svg><div>${esc(AV.err)}</div></div><div class="botones"><button class="btn n" id="avReint">Intentar de nuevo</button><button class="btn" id="avSalir">Usar otro enlace</button></div></section>`
      : `<section class="tarjeta cargando"><img class="tlami" src="img/icono.svg" alt=""><h2>Abriendo la bitácora del jardín…</h2><div class="puntos"><span></span><span></span><span></span></div></section>`); }
  const d = AV.d, reg = avRegistra(), pend = d.avisos.filter(a => a.estado !== "anulado" && a.estado !== "confirmado").length;
  let h = vol + `<section class="tarjeta av-cab"><div><b>${esc(d.jardin.nombre)}</b><span>${esc(d.yo.nombre)} · ${esc(avFun(d.yo))}</span></div><button class="btn chico" id="avAct"><svg><use href="#i-otra"/></svg>Actualizar</button></section>`;
  if (AV.enlaceDir) h += `<div class="aviso noche"><svg><use href="#i-candado"/></svg><div><b>Guarde su enlace de dirección.</b> Con él entra a la bitácora desde otro celular o computadora. No lo comparta.<div class="botones" style="margin-top:8px"><button class="btn chico n" id="avDirCop">Copiar mi enlace</button><button class="btn chico" id="avDirOk">Ya lo guardé</button></div></div></div>`;
  if (reg) h += `<nav class="nav sub" aria-label="Avisos">${[["nuevo", "Nuevo aviso"], ["bitacora", "Bitácora" + (pend ? ` <span class="badge">${pend}</span>` : "")], ["personal", "Personal"]].map(([k, n]) => `<button class="btn chico${AV.tab === k ? " n" : ""}" data-avt="${k}" aria-pressed="${AV.tab === k}">${n}</button>`).join("")}</nav>`;
  const tab = reg ? AV.tab : "bitacora";
  if (tab === "nuevo") h += AV.nuevo ? vAvListo() : vAvNuevo();
  else if (tab === "personal") h += vAvPersonal();
  else h += AV.sel ? vAvDetalle() : vAvBitacora();
  return h;
}

function vAvIntro() {
  if (AV.inst) return vAvInstalar();
  return `<section class="tarjeta">
    <div class="paso"><span class="num" style="background:var(--jade)">✉</span><div><h2>Avisos del jardín</h2><p>Una bitácora compartida de los avisos que llegan a la dirección: cada llamada o mensaje queda registrado con folio, fecha y hora, se envía por WhatsApp a la maestra y se marca cuando confirma. Así hay evidencia de quién avisó, qué dijo y a quién se le comunicó.</p></div></div>
    <ul class="lista-v"><li>Se guarda en el <b>Google Drive del jardín</b>, no en el celular.</li><li>Nada se borra: si algo se corrige o se anula, queda quién y cuándo.</li><li>Dirección y administrativos registran; cada maestra puede ver sus avisos y confirmar.</li></ul>
  </section>
  <section class="tarjeta"><h2 style="font-size:20px">¿Ya tiene su enlace?</h2><p class="peq mudo" style="margin:4px 0 8px">Si la dirección se lo mandó, ábralo desde el mensaje, o péguelo aquí.</p>
    <input type="text" id="avPega" placeholder="Pegue su enlace"><div class="botones" style="margin-top:8px"><button class="btn n" id="avEntrar">Entrar</button></div></section>
  <section class="tarjeta"><h2 style="font-size:20px">Soy la dirección y es la primera vez</h2><p class="peq mudo" style="margin:4px 0 10px">Se instala una sola vez, con la cuenta de Google del jardín (unos 10 minutos).</p><button class="btn p g" id="avInst"><svg><use href="#i-prep"/></svg>Instalar la bitácora del jardín</button></section>`;
}
function vAvInstalar() {
  const paso = (n, t, c) => `<li><b>${t}</b>${c ? `<div class="peq">${c}</div>` : ""}</li>`;
  return `<section class="tarjeta"><h2 style="font-size:22px">Instalar la bitácora del jardín</h2><p class="peq mudo" style="margin:4px 0 10px">Hágalo desde una computadora, con la cuenta de Google <b>del jardín</b> (la que quiera que guarde la bitácora).</p>
    <ol class="inst-lista">
      ${paso(1, "Copie el código de la bitácora", `<button class="btn chico n" id="avCopCod" style="margin-top:6px"><svg><use href="#i-comp"/></svg>Copiar el código</button>`)}
      ${paso(2, "Abra script.google.com", `Entre a <b>script.google.com</b> con la cuenta del jardín y pulse <b>«Nuevo proyecto»</b>. Póngale de nombre «Bitácora de avisos».`)}
      ${paso(3, "Pegue el código", `Borre lo que aparece en el editor, pegue el código (Ctrl+V) y pulse el ícono de <b>guardar</b> 💾.`)}
      ${paso(4, "Publíquelo", `Botón azul <b>«Implementar» → «Nueva implementación»</b>. En el engrane ⚙ elija <b>«Aplicación web»</b>. Ejecutar como: <b>«Yo»</b>. Quién tiene acceso: <b>«Cualquier usuario»</b>. Pulse <b>«Implementar»</b>.`)}
      ${paso(5, "Autorice", `Pulse <b>«Autorizar acceso»</b>, elija la cuenta del jardín. Si aparece «Google no verificó esta app», pulse <b>«Configuración avanzada» → «Ir a Bitácora de avisos»</b> → <b>«Permitir»</b>. Es su propio código, en su propia cuenta.`)}
      ${paso(6, "Copie la dirección", `Copie la <b>«URL de la aplicación web»</b> (termina en <b>/exec</b>) y péguela abajo.`)}
    </ol>
    <label class="et" for="avUrl">Dirección de la aplicación web</label><input type="text" id="avUrl" placeholder="https://script.google.com/macros/s/…/exec">
    <label class="et" for="avJar">Nombre del jardín</label><input type="text" id="avJar" value="${esc(escuela())}">
    <label class="et" for="avCct">Clave (C.C.T.)</label><input type="text" id="avCct" value="${/sarita\s+muro/i.test(escuela()) ? "02DJN0126L" : ""}" maxlength="12">
    <label class="et" for="avDir">Nombre de la directora</label><input type="text" id="avDir" value="${esc(PERFIL.nombre || (/sarita\s+muro/i.test(escuela()) ? "Mtra. Meliza Ávila Márquez" : ""))}">
    <label class="et" for="avTel">Su WhatsApp <span class="mudo" style="font-weight:400">(10 dígitos, opcional)</span></label><input type="text" id="avTel" inputmode="tel" maxlength="14">
    <div class="botones" style="margin-top:14px"><button class="btn" id="avInstNo">Cancelar</button><button class="btn p" id="avInstOk">Terminar la instalación</button></div>
  </section>`;
}

function chipsAv(lista, act, attr, multi) { return `<div class="fichas">${lista.map(x => { const k = Array.isArray(x) ? x[0] : x, n = Array.isArray(x) ? x[1] : x, on = multi ? act.includes(k) : act === k; return `<button type="button" class="ficha" data-${attr}="${esc(k)}" aria-pressed="${on}">${esc(n)}</button>`; }).join("")}</div>`; }
function vAvNuevo() {
  const f = AV.f, per = AV.d.personal.filter(p => p.id !== AV.d.yo.id || true);
  return `<section class="tarjeta">
    <div class="paso"><span class="num">1</span><div><h2>¿Cómo llegó el aviso?</h2></div></div>${chipsAv(AV_MEDIOS, f.medio, "avm")}
    <label class="et" for="avQ">¿Quién avisa?</label><input type="text" id="avQ" value="${esc(f.deQuien)}" placeholder="Nombre de quien llamó o vino" maxlength="90">
    <div style="margin-top:8px">${chipsAv(AV_PARENT, f.parentesco, "avp")}</div>
    <label class="et" for="avTelA">Teléfono de quien avisa <span class="mudo" style="font-weight:400">(opcional)</span></label><input type="text" id="avTelA" inputmode="tel" value="${esc(f.telefono)}" maxlength="14">
  </section>
  <section class="tarjeta">
    <div class="paso"><span class="num">2</span><div><h2>¿De qué alumno y de qué se trata?</h2></div></div>
    <div class="dos-col"><div><label class="et" for="avAl">Alumno(a)</label><input type="text" id="avAl" value="${esc(f.alumno)}" maxlength="90"></div><div><label class="et" for="avGr">Grupo</label><input type="text" id="avGr" value="${esc(f.grupo)}" placeholder="Ej. 2.° B" maxlength="30"></div></div>
    <label class="et">Asunto</label>${chipsAv(AV_ASUNTOS, f.asunto, "ava")}
    <label class="et" for="avDet">Lo que dijo, con detalle</label><textarea id="avDet" rows="4" maxlength="3000" placeholder="Ej. Llamó a las 7:40. Dice que tiene fiebre desde anoche y lo llevará al centro de salud. Si mejora, regresa el jueves.">${esc(f.detalle)}</textarea>
  </section>
  <section class="tarjeta">
    <div class="paso"><span class="num">3</span><div><h2>¿A quién se le avisa?</h2><p>Se le enviará por WhatsApp.</p></div></div>
    ${per.length ? chipsAv(per.map(p => [p.id, p.nombre + " · " + avFun(p) + (p.grupo ? " " + p.grupo : "")]), f.para, "avd", true) : `<div class="aviso maiz"><svg><use href="#i-aviso"/></svg><div>Primero dé de alta al personal en la pestaña <b>Personal</b>.</div></div>`}
  </section>
  <button class="btn p grande" id="avReg"><svg><use href="#i-cierre"/></svg>Registrar aviso</button>`;
}
function vAvListo() {
  const a = AV.d.avisos.find(x => x.id === AV.nuevo) || null; if (!a) { AV.nuevo = null; return vAvNuevo(); }
  return `<section class="tarjeta"><div class="folio">Folio ${String(a.folio).padStart(4, "0")}</div><h2 style="font-size:22px;margin:4px 0">Aviso registrado</h2><p class="peq mudo" style="margin:0 0 12px">${esc(avFecha(a.fecha))} · quedó en la bitácora del jardín. Ahora envíelo:</p>
    ${a.para.map(pid => { const p = avPer(pid), env = avEventos(a, pid, "Enviado").length; return `<div class="dest"><div><b>${esc(p.nombre)}</b><span>${p.telefono ? esc(p.telefono) : "Sin teléfono"}${env ? " · enviado" : ""}</span></div><button class="btn chico ${env ? "" : "wa"}" data-avenv="${a.id}|${pid}" ${p.telefono ? "" : "disabled"}>${env ? "Enviar de nuevo" : "Enviar por WhatsApp"}</button></div>`; }).join("")}
    <p class="peq mudo" style="margin:10px 0 0">Cuando la maestra responda «RECIBIDO», márquelo en la <b>Bitácora</b>.</p>
    <div class="botones" style="margin-top:12px"><button class="btn n g" id="avOtro">Registrar otro aviso</button><button class="btn g" data-avver="${a.id}">Ver en la bitácora</button></div></section>`;
}
function avEstadoChip(a) { return a.estado === "anulado" ? `<span class="chip-e an">Anulado</span>` : a.estado === "confirmado" ? `<span class="chip-e ok">Confirmado</span>` : a.estado === "enviado" ? `<span class="chip-e env">Enviado · sin confirmar</span>` : `<span class="chip-e pen">Sin enviar</span>`; }
function avFiltrados() {
  const d = AV.d, q = AV.q.trim().toLowerCase(), hoy = new Date().toISOString().slice(0, 10);
  return d.avisos.filter(a => (AV.filtro === "todos" ? a.estado !== "anulado" : AV.filtro === "pend" ? a.estado === "registrado" || a.estado === "enviado" : AV.filtro === "hoy" ? String(a.fecha).slice(0, 10) === hoy : a.estado === "anulado")
    && (!q || [a.alumno, a.deQuien, a.asunto, a.detalle, a.grupo, String(a.folio), a.registroNombre, a.para.map(id => avPer(id).nombre).join(" ")].join(" ").toLowerCase().includes(q)));
}
function vAvBitacora() {
  const reg = avRegistra(), L = avFiltrados(), yo = AV.d.yo.id;
  return `<section class="tarjeta">
    <div class="fichas" style="margin-bottom:10px">${[["todos", reg ? "Todos" : "Mis avisos"], ["pend", "Sin confirmar"], ["hoy", "Hoy"], ["anul", "Anulados"]].map(([k, n]) => `<button class="ficha" data-avf="${k}" aria-pressed="${AV.filtro === k}">${n}</button>`).join("")}</div>
    <input type="search" id="avBus" placeholder="Buscar alumno, folio, quién avisó…" value="${esc(AV.q)}" style="width:100%;border:1.5px solid var(--hilo);border-radius:12px;padding:10px 12px">
    ${reg && L.length ? `<div class="botones" style="margin-top:8px"><button class="btn chico" id="avImp"><svg><use href="#i-lista"/></svg>Imprimir o guardar PDF (${L.length})</button>${AV.d.jardin.hoja ? `<a class="btn chico" href="${esc(AV.d.jardin.hoja)}" target="_blank" rel="noopener">Abrir la hoja en Drive</a>` : ""}</div>` : ""}
  </section>
  ${L.length ? L.map(a => { const conf = reg ? a.para.filter(pid => avEventos(a, pid, "Confirmó").length).length : avEventos(a, yo, "Confirmó").length;
    return `<button class="op av-item" data-avver="${a.id}"><svg class="ir"><use href="#i-der"/></svg><div class="et-op"><span>Folio ${String(a.folio).padStart(4, "0")}</span>${avEstadoChip(a)}</div>
      <h3>${esc(a.asunto || "Aviso")}${a.alumno ? " · " + esc(a.alumno) : ""}</h3><p>${esc(avFecha(a.fecha))} · ${esc(a.medio)}${a.deQuien ? " de " + esc(a.deQuien) : ""}${reg ? " · registró " + esc(a.registro ? avQuien(a.registro) : a.registroNombre) : ""}${reg ? " · para " + esc(a.para.map(id => avPer(id).nombre.split(" ").slice(0, 2).join(" ")).join(", ")) + (a.para.length > 1 ? ` (${conf}/${a.para.length} confirmaron)` : "") : ""}</p></button>`; }).join("")
    : `<section class="tarjeta vacio"><svg><use href="#i-lista"/></svg><p>${AV.d.avisos.length ? "No hay avisos con este filtro." : "Todavía no hay avisos."}</p></section>`}`;
}
function vAvDetalle() {
  const a = AV.d.avisos.find(x => x.id === AV.sel); if (!a) { AV.sel = null; return vAvBitacora(); }
  const reg = avRegistra(), yo = AV.d.yo.id, an = a.estado === "anulado";
  const dato = (k, v) => v ? `<div><b>${k}</b><span>${esc(v)}</span></div>` : "";
  return `<button class="volver" id="avVolverB"><svg><use href="#i-izq"/></svg>Bitácora</button>
  <article class="tarjeta">
    <div class="et-op" style="display:flex;gap:6px;flex-wrap:wrap"><span class="folio">Folio ${String(a.folio).padStart(4, "0")}</span>${avEstadoChip(a)}</div>
    <h2 style="font-size:24px;margin:6px 0 2px">${esc(a.asunto || "Aviso")}</h2><p class="peq mudo" style="margin:0">${esc(avFecha(a.fecha))} · registró ${esc(a.registro ? avQuien(a.registro) : a.registroNombre)}</p>
    <div class="datos" style="grid-template-columns:repeat(2,minmax(0,1fr))">${dato("Alumno(a)", [a.alumno, a.grupo].filter(Boolean).join(" · "))}${dato("Medio", a.medio)}${dato("Quién avisó", [a.deQuien, a.parentesco].filter(Boolean).join(" · "))}${dato("Teléfono", a.telefono)}</div>
    ${a.detalle ? `<div class="sec"><h3><svg><use href="#i-boca"/></svg>Lo que dijo</h3><p style="white-space:pre-wrap">${esc(a.detalle)}</p></div>` : ""}
    <div class="sec"><h3><svg><use href="#i-comp"/></svg>${reg ? "A quién se le avisó" : "Su confirmación"}</h3>
      ${(reg ? a.para : [yo]).map(pid => { const p = avPer(pid), env = avEventos(a, pid, "Enviado"), cf = avEventos(a, pid, "Confirmó");
        return `<div class="dest"><div><b>${esc(p.nombre)}</b><span>${cf.length ? "✓ Confirmó · " + esc(avFecha(cf[0].fecha, true)) : env.length ? "Enviado · " + esc(avFecha(env[env.length - 1].fecha, true)) + " · sin confirmar" : "Sin enviar"}</span></div>
          ${an ? "" : reg ? `<span class="botones" style="gap:6px">${cf.length ? "" : `<button class="btn chico" data-avcf="${pid}">Marcar que confirmó</button>`}<button class="btn chico ${env.length ? "" : "wa"}" data-avenv="${a.id}|${pid}" ${p.telefono ? "" : "disabled"}>${env.length ? "Reenviar" : "WhatsApp"}</button></span>`
            : cf.length ? "" : `<button class="btn chico n" data-avcf="${pid}">Recibido</button>`}</div>`; }).join("")}
    </div>
    <div class="sec"><h3><svg><use href="#i-reloj"/></svg>Historial</h3><ol class="hist">${(a.historial || []).map(h => `<li><span class="hf">${esc(avFecha(h.fecha, true))}</span><b>${esc(h.evento)}</b>${h.detalle && h.evento !== "Aviso registrado" ? " · " + esc(h.detalle) : ""}<span class="hp">${esc(avPorFun(h.por))}</span></li>`).join("")}</ol></div>
    ${an ? "" : `<div class="sec"><h3><svg><use href="#i-lapiz"/></svg>Agregar seguimiento</h3><textarea id="avNota" rows="2" maxlength="1500" placeholder="Ej. La mamá volvió a llamar: ya está mejor, regresa mañana."></textarea><div class="botones" style="margin-top:8px"><button class="btn chico n" id="avNotaOk">Guardar seguimiento</button>${reg ? `<button class="btn chico" id="avAnular" style="margin-left:auto;color:var(--rojo)">Anular aviso</button>` : ""}</div>
      ${AV.anular ? `<div class="crisis-caja"><b>¿Por qué se anula?</b> <span class="peq">No se borra: queda en el historial con la razón.</span><input type="text" id="avAnM" style="margin-top:8px" placeholder="Ej. Se capturó dos veces"><div class="botones" style="margin-top:8px"><button class="btn chico" id="avAnNo">Cancelar</button><button class="btn chico" id="avAnSi" style="color:var(--rojo)">Anular</button></div></div>` : ""}</div>`}
  </article>`;
}
function vAvPersonal() {
  const L = AV.d.personal, e = AV.pers;
  return `<section class="tarjeta">
    <div class="paso"><span class="num">👥</span><div><h2>Personal del jardín</h2><p>Docentes, directora, administrativa e intendente, con su función y su WhatsApp. Puede escribirlos o cargarlos de una lista (PDF o foto).</p></div></div>
    <div class="botones"><button class="btn n g" id="avPerN">+ Agregar persona</button><label class="btn g"><svg><use href="#i-gal"/></svg>Cargar de PDF o foto<input type="file" id="avPerArch" accept="image/*,.pdf,.docx" multiple hidden></label></div>
    ${e ? vAvPerForm(e) : ""}
    ${AV.extra ? `<div class="crisis-caja" style="background:var(--noche-s);border-color:#C9D5EA"><b>Tlami leyó ${AV.extra.length} personas.</b> <span class="peq">Revise y quite las que no van.</span>
      ${AV.extra.map((p, i) => `<label class="chk"><input type="checkbox" data-avx="${i}" ${p.ok ? "checked" : ""}> ${esc(p.nombre)} · <b>${esc(p.puesto || "")}</b>${p.telefono ? " · " + esc(p.telefono) : ""}${p.grupo ? " · " + esc(p.grupo) : ""}</label>`).join("")}
      <div class="botones" style="margin-top:10px"><button class="btn chico" id="avXNo">Cancelar</button><button class="btn chico n" id="avXOk">Guardar</button></div></div>` : ""}
  </section>
  ${(() => { const vist = {}, rep = []; L.forEach(p => { const k = epNorm(p.nombre); if (vist[k] && !rep.includes(p.nombre)) rep.push(p.nombre); vist[k] = 1; }); return rep.length ? `<div class="aviso maiz"><svg><use href="#i-aviso"/></svg><div><b>Personas repetidas:</b> ${rep.map(esc).join(", ")}. Abra <b>Editar</b> en la que sobra y pulse <b>Eliminar</b>.</div></div>` : ""; })()}
  <section class="tarjeta" style="padding:6px 16px">${L.map(p => `<div class="dest"><div><b>${esc(p.nombre)}</b><span><b class="fun">${esc(avFun(p) || "Sin función")}</b>${p.grupo ? " · " + esc(p.grupo) : ""}${p.telefono ? " · " + esc(p.telefono) : " · sin teléfono"}${p.rol === "direccion" || p.rol === "admin" ? " · registra avisos" : ""}${p.conEnlace ? " · con enlace" : ""}</span></div>
    <span class="botones" style="gap:6px"><button class="btn chico" data-avpe="${p.id}">Editar</button>${p.id === AV.d.yo.id && p.rol === "direccion" ? "" : `<button class="btn chico ${p.telefono ? "wa" : ""}" data-avlink="${p.id}" ${p.telefono ? "" : "disabled"}>Enviar su enlace</button>`}</span></div>`).join("")}</section>
  <p class="peq mudo">El enlace le permite a cada persona ver los avisos que se le enviaron y confirmar «Recibido» en la app. La directora y la administrativa también registran y envían avisos y ven la bitácora completa; cada aviso queda con el nombre y la función de quien lo registró y lo envió.</p>`;
}
function vAvPerForm(p) {
  const nuevo = !p.id, dir = p.rol === "direccion", fun = p.fun !== undefined ? p.fun : avFun(p);
  return `<div class="crisis-caja" style="background:var(--hoja);border-color:var(--hilo)"><b>${nuevo ? "Dar de alta" : "Editar"}</b>
    <label class="et" for="apN">Nombre completo</label><input type="text" id="apN" value="${esc(p.nombre || "")}" maxlength="90" placeholder="Ej. Mtra. Laura Gómez Ruiz">
    <label class="et">Función <span style="color:var(--rojo)">*</span></label>${dir ? `<div class="fichas"><button type="button" class="ficha" aria-pressed="true" disabled>Directora</button></div>` : chipsAv(AV_PUESTOS, fun, "app")}
    <p class="peq mudo" style="margin:6px 0 0">${fun === "Directora" || fun === "Administrativa" ? "Registra y envía avisos; todo lo que haga queda en la bitácora con su nombre." : fun === "Docente" || fun === "Intendente" ? "Recibe los avisos por WhatsApp y confirma de recibido." : "Elija la función de la persona."}</p>
    ${fun === "Docente" ? `<label class="chk"><input type="checkbox" id="apReg" ${(p.reg !== undefined ? p.reg : p.rol === "admin") ? "checked" : ""}> También registra y envía avisos (queda en la bitácora con su nombre)</label>` : ""}
    <div class="dos-col"><div><label class="et" for="apT">WhatsApp (10 dígitos)</label><input type="text" id="apT" inputmode="tel" value="${esc(p.telefono || "")}" maxlength="14"></div>${fun === "Docente" ? `<div><label class="et" for="apG">Grupo que atiende</label><input type="text" id="apG" value="${esc(p.grupo || "")}" maxlength="30" placeholder="Ej. 2.° B"></div>` : ""}</div>
    <div class="botones" style="margin-top:10px"><button class="btn chico" id="apX">Cancelar</button><button class="btn chico n" id="apOk">Guardar</button>${nuevo || dir || p.id === AV.d.yo.id ? "" : `<button class="btn chico" id="apBaja" style="margin-left:auto;color:var(--rojo)">Eliminar</button>`}</div></div>${AV.borrar ? `<div class="aviso rojo" style="margin-top:12px"><svg><use href="#i-aviso"/></svg><div><b>¿Eliminar a ${esc(p.nombre || "esta persona")}?</b> Dejará de aparecer en la app y su enlace dejará de funcionar. Los avisos que ya se le enviaron se conservan en la bitácora como evidencia.<div class="botones" style="margin-top:8px"><button class="btn chico" id="apBorNo">Cancelar</button><button class="btn chico" id="apBorSi" style="background:var(--rojo);border-color:var(--rojo);color:#fff">Sí, eliminar</button></div></div></div>` : ""}`;
}

function avPorFun(nombre) { const p = AV.d && AV.d.personal.find(x => x.nombre === nombre); return nombre + (p && avFun(p) ? " (" + avFun(p) + ")" : ""); }

/* ---------- Enlazar ---------- */
function enlazarAvisos() {
  const re = () => pintar();
  if ($("#avReint")) $("#avReint").onclick = () => { AV.err = ""; pintar(); };
  if ($("#avSalir")) $("#avSalir").onclick = () => { AV.cfg = null; ls.set("sala", null); AV.err = ""; pintar(); };
  if ($("#avInst")) $("#avInst").onclick = () => { AV.inst = true; re(); };
  if ($("#avInstNo")) $("#avInstNo").onclick = () => { AV.inst = false; re(); };
  if ($("#avEntrar")) $("#avEntrar").onclick = () => { const v = $("#avPega").value.trim(), m = v.match(/sala=([A-Za-z0-9_-]{20,})~([A-Za-z0-9]{20,})/); if (!m) return toast("Ese enlace no es de la bitácora. Ábralo tal como se lo enviaron."); AV.cfg = { url: avUrl(m[1]), tok: m[2] }; ls.set("sala", AV.cfg); AV.d = null; re(); };
  if ($("#avCopCod")) $("#avCopCod").onclick = async () => { try { const t = await fetch("servidor/Codigo.gs?t=" + Date.now(), { cache: "no-store" }).then(r => { if (!r.ok) throw 0; return r.text(); }); copiarTexto(t, "Código copiado. Ahora péguelo en script.google.com."); } catch (e) { toast("No se pudo copiar el código. Revise su internet."); } };
  if ($("#avInstOk")) $("#avInstOk").onclick = async () => {
    const url = $("#avUrl").value.trim(), id = avIdDe(url);
    if (!id || !/\/exec\b/.test(url)) return toast("Pegue la dirección completa que termina en /exec.", 5000);
    espera("Creando la bitácora en el Drive del jardín…");
    try { const r = await avPost("instalar", { jardin: $("#avJar").value, cct: $("#avCct").value, nombre: $("#avDir").value, telefono: $("#avTel").value }, avUrl(id));
      AV.cfg = { url: avUrl(id), tok: r.tok }; ls.set("sala", AV.cfg); AV.inst = false; AV.enlaceDir = avEnlace(r.tok); AV.tab = "personal"; AV.d = null; finEspera(); toast("¡Listo! La bitácora quedó instalada en el Drive del jardín.", 5000); re(); }
    catch (e) { finEspera(); toast(e.message, 7000); } };
  if (!AV.d) return;
  $("#avAct").onclick = () => { AV.d = null; re(); };
  if ($("#avDirCop")) $("#avDirCop").onclick = () => copiarTexto(AV.enlaceDir, "Enlace copiado. Guárdelo en un lugar seguro.");
  if ($("#avDirOk")) $("#avDirOk").onclick = () => { AV.enlaceDir = null; re(); };
  $$("[data-avt]").forEach(b => b.onclick = () => { AV.tab = b.dataset.avt; AV.sel = null; re(); });
  const f = AV.f, guarda = () => { if (!$("#avQ")) return; f.deQuien = $("#avQ").value; f.telefono = $("#avTelA").value; f.alumno = $("#avAl").value; f.grupo = $("#avGr").value; f.detalle = $("#avDet").value; };
  const uno = (attr, k) => $$(`[data-${attr}]`).forEach(b => b.onclick = () => { guarda(); f[k] = f[k] === b.dataset[attr] ? "" : b.dataset[attr]; re(); });
  uno("avm", "medio"); uno("avp", "parentesco"); uno("ava", "asunto");
  $$("[data-avd]").forEach(b => b.onclick = () => { guarda(); const id = b.dataset.avd, i = f.para.indexOf(id); if (i >= 0) f.para.splice(i, 1); else f.para.push(id); re(); });
  if ($("#avGr")) $("#avGr").onchange = () => { guarda(); const g = f.grupo.replace(/\s|\.|°/g, "").toLowerCase(); const m = AV.d.personal.find(p => p.grupo && p.grupo.replace(/\s|\.|°/g, "").toLowerCase() === g); if (m && !f.para.includes(m.id)) { f.para.push(m.id); re(); toast("Se agregó a " + m.nombre + " (atiende ese grupo)."); } };
  if ($("#avReg")) $("#avReg").onclick = async () => { guarda();
    if (!f.asunto && !f.detalle.trim()) return toast("Elija el asunto o escriba lo que dijo.");
    if (!f.para.length) return toast("Elija a quién se le avisa (paso 3).");
    const r = await avAccion("avisoNuevo", f, "Aviso registrado con folio."); if (r) { AV.nuevo = r.aviso.id; AV.f = avF0(); pintar(); scrollTo({ top: 0, behavior: "smooth" }); } };
  if ($("#avOtro")) $("#avOtro").onclick = () => { AV.nuevo = null; re(); };
  $$("[data-avenv]").forEach(b => b.onclick = () => { const [id, pid] = b.dataset.avenv.split("|"), a = AV.d.avisos.find(x => x.id === id); avEnviar(a, pid); });
  $$("[data-avver]").forEach(b => b.onclick = () => { AV.sel = b.dataset.avver; AV.tab = "bitacora"; AV.nuevo = null; AV.anular = false; re(); scrollTo({ top: 0 }); });
  $$("[data-avf]").forEach(b => b.onclick = () => { AV.filtro = b.dataset.avf; re(); });
  if ($("#avBus")) { let t; $("#avBus").oninput = e => { clearTimeout(t); t = setTimeout(() => { AV.q = e.target.value; re(); const i = $("#avBus"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); }; }
  if ($("#avImp")) $("#avImp").onclick = avImprimir;
  if ($("#avVolverB")) $("#avVolverB").onclick = () => { AV.sel = null; re(); };
  $$("[data-avcf]").forEach(b => b.onclick = () => avAccion("avisoConfirmar", { id: AV.sel, persona: b.dataset.avcf }, avRegistra() ? "Quedó marcado que confirmó." : "Gracias: quedó su confirmación."));
  if ($("#avNotaOk")) $("#avNotaOk").onclick = () => { const t = $("#avNota").value.trim(); if (!t) return toast("Escriba el seguimiento."); avAccion("avisoNota", { id: AV.sel, texto: t }, "Seguimiento guardado."); };
  if ($("#avAnular")) $("#avAnular").onclick = () => { AV.anular = true; re(); };
  if ($("#avAnNo")) $("#avAnNo").onclick = () => { AV.anular = false; re(); };
  if ($("#avAnSi")) $("#avAnSi").onclick = () => { const m = $("#avAnM").value.trim(); if (!m) return toast("Escriba por qué se anula."); AV.anular = false; avAccion("avisoAnular", { id: AV.sel, motivo: m }, "Aviso anulado; queda en el historial."); };
  // Personal
  if ($("#avPerN")) $("#avPerN").onclick = () => { AV.pers = { fun: "", rol: "docente" }; re(); };
  $$("[data-avpe]").forEach(b => b.onclick = () => { AV.pers = Object.assign({}, AV.d.personal.find(p => p.id === b.dataset.avpe)); re(); scrollTo({ top: 0, behavior: "smooth" }); });
  const perGuarda = () => { const p = AV.pers; p.nombre = $("#apN").value; p.telefono = $("#apT").value; if ($("#apG")) p.grupo = $("#apG").value; if ($("#apReg")) p.reg = $("#apReg").checked; };
  $$("[data-app]").forEach(b => b.onclick = () => { perGuarda(); AV.pers.fun = b.dataset.app; re(); });
  if ($("#apX")) $("#apX").onclick = () => { AV.pers = null; AV.borrar = false; re(); };
  if ($("#apOk")) $("#apOk").onclick = async () => { perGuarda(); const p = AV.pers, n = (p.nombre || "").trim(), fun = p.rol === "direccion" ? "Directora" : (p.fun !== undefined ? p.fun : avFun(p));
    if (!n) return toast("Escriba el nombre.");
    if (!fun) return toast("Elija la función: Docente, Directora, Administrativa o Intendente.");
    if (!p.id && AV.d.personal.some(x => epNorm(x.nombre) === epNorm(n))) return toast(n + " ya está dada de alta. Búsquela en la lista y use Editar.", 6000);
    const x = { id: p.id, nombre: n, puesto: fun, telefono: p.telefono || "", grupo: fun === "Docente" ? (p.grupo || "") : "", rol: fun === "Docente" && (p.reg !== undefined ? p.reg : p.rol === "admin") && p.rol !== "direccion" ? "admin" : avRolDe(fun, p.rol) };
    if (await avAccion("personalGuardar", { personas: [x] }, "Guardado.")) { AV.pers = null; pintar(); } };
  if ($("#apBaja")) $("#apBaja").onclick = () => { perGuarda(); AV.borrar = true; re(); };
  if ($("#apBorNo")) $("#apBorNo").onclick = () => { AV.borrar = false; re(); };
  if ($("#apBorSi")) $("#apBorSi").onclick = async () => { AV.borrar = false; if (await avAccion("personalBaja", { id: AV.pers.id }, "Se eliminó; su enlace ya no funciona.")) { AV.pers = null; pintar(); } };
  $$("[data-avlink]").forEach(b => b.onclick = () => avMandarEnlace(b.dataset.avlink));
  if ($("#avPerArch")) $("#avPerArch").onchange = e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) avLeerPersonal(fs); };
  $$("[data-avx]").forEach(c => c.onchange = () => { AV.extra[+c.dataset.avx].ok = c.checked; });
  if ($("#avXNo")) $("#avXNo").onclick = () => { AV.extra = null; re(); };
  if ($("#avXOk")) $("#avXOk").onclick = async () => { const L = AV.extra.filter(p => p.ok); if (!L.length) return toast("No marcó a nadie.");
    if (await avAccion("personalGuardar", { personas: L.map(p => ({ nombre: p.nombre, puesto: p.puesto, telefono: p.telefono, grupo: p.grupo, rol: avRolDe(p.puesto) })) }, `Se guardaron ${L.length} personas.`)) { AV.extra = null; pintar(); } };
}

// El enlace se genera y se manda en el mismo toque: la ventana de WhatsApp se abre primero y luego se llena
async function avMandarEnlace(pid) {
  const p = avPer(pid), w = window.open("about:blank", "_blank");
  try { const r = await avPost("enlace", { id: pid });
    const txt = `Hola, ${p.nombre}. Este es su enlace personal a los *Avisos del ${AV.d.jardin.nombre}* en Tlami Preescolar. Ahí verá los avisos que le enviemos y podrá confirmar «Recibido»:\n\n${avEnlace(r.tok)}\n\nEs personal; por favor no lo comparta.`;
    if (w) w.location.href = avWaUrl(p.telefono, txt); else copiarTexto(txt, "Mensaje con su enlace copiado. Péguelo en WhatsApp.");
    AV.d = await avPost("estado"); pintar(); }
  catch (e) { if (w) w.close(); toast(e.message, 6000); }
}

/* ---------- Cargar el personal de un PDF o una foto (con Tlami) ---------- */
async function avLeerPersonal(files) {
  window.DEMO = CLT.demo;
  if (CLT.demo) { AV.extra = [{ nombre: "Mtra. Rosa Elena Cruz Díaz", puesto: "Docente", telefono: "6161234567", grupo: "1.° A", ok: true }, { nombre: "Sr. Mario López Soto", puesto: "Intendente", telefono: "6167654321", grupo: "", ok: true }]; pintar(); return; }
  espera("Leyendo la lista del personal… Si es foto, puede tardar un par de minutos.");
  try {
    const imgs = files.filter(f => /^image\//.test(f.type));
    const src = imgs.length === files.length ? { text: "", images: imgs.slice(0, 3) } : await epLeer(files.find(f => !/^image\//.test(f.type)));
    const r = await epPedir('Este documento es una lista o plantilla del personal de un jardín de niños de México. Extrae a cada persona: nombre completo (con su título si lo trae: Mtra., Mtro., Profra., Lic.), función (una de "Docente", "Directora", "Administrativa" o "Intendente": educadoras, maestras y maestros son "Docente"; secretarias y auxiliares administrativos son "Administrativa"; intendencia, conserjes y personal de limpieza son "Intendente"), teléfono celular (solo dígitos, si aparece) y grupo que atiende (si aparece, por ejemplo "2.° B"). No inventes datos. Responde solo con JSON {"personas":[{"nombre":"","puesto":"","telefono":"","grupo":""}]}.', src);
    const ya = new Set(AV.d.personal.map(p => epNorm(p.nombre)));
    AV.extra = (Array.isArray(r.personas) ? r.personas : []).filter(p => p && p.nombre && !ya.has(epNorm(p.nombre))).slice(0, 80).map(p => ({ nombre: String(p.nombre).trim(), puesto: avFun(p) && AV_PUESTOS.includes(avFun(p)) ? avFun(p) : "Docente", telefono: String(p.telefono || "").replace(/\D/g, "").slice(-10), grupo: String(p.grupo || "").trim(), ok: true }));
    finEspera(); if (!AV.extra.length) { AV.extra = null; toast("No se encontraron personas nuevas en ese documento.", 5000); } pintar();
  } catch (e) { finEspera(); toast(e.message || "No se pudo leer el documento.", 6000); }
}

/* ---------- Imprimir la bitácora ---------- */
function avImprimir() {
  const L = avFiltrados(); let v = $("#impresion"); if (!v) { v = document.createElement("div"); v.id = "impresion"; document.body.appendChild(v); }
  v.innerHTML = `<header><img src="../formatos-ppie/img/isep.png" alt="ISEP">${/sarita\s+muro/i.test(AV.d.jardin.nombre) ? '<img src="img/jardin-sarita-muro.png" alt="">' : ""}<div><b>${esc(AV.d.jardin.nombre)}</b><span>Bitácora de avisos${AV.d.jardin.cct ? " · C.C.T. " + esc(AV.d.jardin.cct) : ""} · impresa el ${esc(avFecha(new Date().toISOString()))} por ${esc(AV.d.yo.nombre)}</span></div></header>
    ${L.map(a => `<section><h3>Folio ${String(a.folio).padStart(4, "0")} · ${esc(a.asunto || "Aviso")}${a.alumno ? " · " + esc(a.alumno) + (a.grupo ? " (" + esc(a.grupo) + ")" : "") : ""}</h3>
      <p>${esc(avFecha(a.fecha))} · ${esc(a.medio)}${a.deQuien ? " de " + esc(a.deQuien) : ""}${a.parentesco ? " (" + esc(a.parentesco.toLowerCase()) + ")" : ""}${a.telefono ? " · Tel. " + esc(a.telefono) : ""} · Registró: ${esc(a.registroNombre)}${a.estado === "anulado" ? " · ANULADO" : ""}</p>
      ${a.detalle ? `<p>${esc(a.detalle)}</p>` : ""}<p style="font-size:9.5pt">${(a.historial || []).map(h => esc(avFecha(h.fecha, true)) + " — " + esc(h.evento) + (h.persona ? " (" + esc(avPer(h.persona).nombre) + ")" : "") + (h.detalle && h.evento !== "Aviso registrado" ? ": " + esc(h.detalle) : "") + " · " + esc(h.por)).join("<br>")}</p></section>`).join("")}`;
  setTimeout(() => window.print(), 300);
}

/* ---------- Demostración: una bitácora de ejemplo en la memoria (no se envía nada) ---------- */
let AVD = null;
function avDemoIni() {
  const h = new Date(), f = (dd, hh) => { const x = new Date(h); x.setDate(x.getDate() - dd); x.setHours(hh, 12, 0, 0); return x.toISOString().slice(0, 19); };
  AVD = { folio: 2, personal: [{ id: "d1", nombre: "Mtra. Meliza Ávila Márquez", puesto: "Directora", rol: "direccion", telefono: "6160000001", grupo: "", conEnlace: true }, { id: "d2", nombre: "Mtra. Laura Gómez Ruiz", puesto: "Docente", rol: "docente", telefono: "6160000002", grupo: "2.° A", conEnlace: true },
      { id: "d3", nombre: "Mtra. Ana Torres Leal", puesto: "Docente", rol: "docente", telefono: "6160000003", grupo: "3.° B", conEnlace: false }, { id: "d4", nombre: "Sra. Carmen Ruiz Peña", puesto: "Administrativa", rol: "admin", telefono: "6160000004", grupo: "", conEnlace: true }],
    avisos: [{ folio: 1, id: "x1", fecha: f(1, 7), medio: "Llamada", deQuien: "Sra. Patricia Leal", parentesco: "Mamá", telefono: "6161112233", alumno: "Santiago (ejemplo)", grupo: "2.° A", asunto: "Está enfermo(a)", detalle: "Tiene fiebre desde anoche. Lo llevará al centro de salud; si mejora regresa el jueves.", para: ["d2"], registro: "d1", registroNombre: "Mtra. Meliza Ávila Márquez", estado: "confirmado",
        historial: [{ fecha: f(1, 7), evento: "Aviso registrado", persona: "", detalle: "", por: "Mtra. Meliza Ávila Márquez" }, { fecha: f(1, 7), evento: "Enviado por WhatsApp", persona: "d2", detalle: "", por: "Mtra. Meliza Ávila Márquez" }, { fecha: f(1, 8), evento: "Confirmó de recibido", persona: "d2", detalle: "Confirmó por WhatsApp", por: "Mtra. Meliza Ávila Márquez" }] },
      { folio: 2, id: "x2", fecha: f(0, 8), medio: "En persona", deQuien: "Sr. Jorge Méndez", parentesco: "Papá", telefono: "", alumno: "Valeria (ejemplo)", grupo: "3.° B", asunto: "Lo recoge otra persona", detalle: "Hoy la recoge su tía, la Sra. Lucía Méndez, con credencial.", para: ["d3"], registro: "d4", registroNombre: "Sra. Carmen Ruiz Peña", estado: "enviado",
        historial: [{ fecha: f(0, 8), evento: "Aviso registrado", persona: "", detalle: "", por: "Sra. Carmen Ruiz Peña" }, { fecha: f(0, 8), evento: "Enviado por WhatsApp", persona: "d3", detalle: "", por: "Sra. Carmen Ruiz Peña" }] }] };
}
async function avDemo(accion, d) {
  await new Promise(r => setTimeout(r, 400)); if (!AVD) avDemoIni();
  const yo = AVD.personal[0], ahora = new Date().toISOString().slice(0, 19), hist = (a, evento, persona, detalle) => a.historial.push({ fecha: ahora, evento, persona: persona || "", detalle: detalle || "", por: yo.nombre });
  const A = id => AVD.avisos.find(a => a.id === id);
  if (accion === "instalar") return { tok: "demo0000000000000000000000" };
  if (accion === "estado") return JSON.parse(JSON.stringify({ yo: { id: yo.id, nombre: yo.nombre, puesto: yo.puesto, rol: yo.rol }, jardin: { nombre: escuela() + " (ejemplo)", cct: "02DJN0126L", hoja: "" }, personal: AVD.personal, avisos: AVD.avisos.slice().reverse() }));
  if (accion === "avisoNuevo") { const a = Object.assign({}, d, { folio: ++AVD.folio, id: "x" + AVD.folio, fecha: ahora, para: d.para.slice(), registro: yo.id, registroNombre: yo.nombre, estado: "registrado", historial: [] }); hist(a, "Aviso registrado"); AVD.avisos.push(a); return { aviso: a }; }
  if (accion === "avisoEnviado") { const a = A(d.id); hist(a, "Enviado por WhatsApp", d.persona); if (a.estado === "registrado") a.estado = "enviado"; return {}; }
  if (accion === "avisoConfirmar") { const a = A(d.id); hist(a, "Confirmó de recibido", d.persona, "Confirmó por WhatsApp"); if (a.para.every(p => a.historial.some(h => h.persona === p && h.evento.indexOf("Confirmó") === 0))) a.estado = "confirmado"; return {}; }
  if (accion === "avisoNota") { hist(A(d.id), "Seguimiento", "", d.texto); return {}; }
  if (accion === "avisoAnular") { const a = A(d.id); hist(a, "Aviso anulado", "", d.motivo); a.estado = "anulado"; return {}; }
  if (accion === "personalGuardar") { d.personas.forEach(x => { const p = x.id && AVD.personal.find(y => y.id === x.id); if (p) Object.assign(p, x); else AVD.personal.push(Object.assign({ id: "d" + (AVD.personal.length + 10), conEnlace: false }, x)); }); return {}; }
  if (accion === "personalBaja") { AVD.personal = AVD.personal.filter(p => p.id !== d.id); return {}; }
  if (accion === "enlace") { const p = AVD.personal.find(x => x.id === d.id); p.conEnlace = true; return { tok: "demo1111111111111111111111" }; }
  return {};
}
