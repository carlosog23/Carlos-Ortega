/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Ohtli. Cuenta, historial de estudio y avance en todos los dispositivos.
   Firebase (proyecto gratuito ohtli-examen, cuenta del Mtro. Carlos). La clave de abajo identifica al proyecto y es pública por diseño;
   lo que protege los datos son las reglas (reglas.json): cada quien solo puede leer y escribir lo suyo.
   Sin cuenta, todo se queda en el dispositivo. Con cuenta, el avance se une renglón por renglón: gana lo más reciente y nunca se pierde una sesión.
   La sincronización va por peticiones sueltas (no deja una conexión abierta) para no gastar el límite de 100 conectados, que es para las salas. */
"use strict";
const FB = { apiKey: "AIzaSyBli36NhuxtUOzQFn0A2eFh1Va8ZUnwdwQ", authDomain: "ohtli-examen.firebaseapp.com", databaseURL: "https://ohtli-examen-default-rtdb.firebaseio.com", projectId: "ohtli-examen", appId: "1:620413246396:web:fe9637f391e2c138d829b9" };
const BD = window.BD_PRUEBA || FB.databaseURL, SDK = "https://www.gstatic.com/firebasejs/10.12.2/firebase-", jsP = {};
const js = u => jsP[u] = jsP[u] || new Promise((ok, no) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); delete jsP[u]; no(new Error("red")); }; document.head.append(s); });
async function acceso() { await js(SDK + "app-compat.js"); await js(SDK + "auth-compat.js"); if (!firebase.apps.length) firebase.initializeApp(FB); const a = firebase.auth(); a.languageCode = "es"; await (acceso.l = acceso.l || new Promise(ok => { const f = a.onAuthStateChanged(() => { f(); ok(); }); })); return a; }
const conCorreo = u => u && !u.isAnonymous ? { uid: u.uid, c: u.email } : null;
const AUT = window.AUT_PRUEBA || {
  quien: async () => conCorreo((await acceso()).currentUser),
  entrar: async (c, p) => conCorreo((await (await acceso()).signInWithEmailAndPassword(c, p)).user),
  crear: async (c, p) => conCorreo((await (await acceso()).createUserWithEmailAndPassword(c, p)).user),
  olvido: async c => (await acceso()).sendPasswordResetEmail(c), salir: async () => (await acceso()).signOut(),
  pase: async () => { const u = (await acceso()).currentUser; if (!u) throw new Error("sesion"); return u.getIdToken(); },
  comprobar: async p => { const u = (await acceso()).currentUser; await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, p)); },
  borrar: async () => (await acceso()).currentUser.delete()
};
/* ---------- Unir el avance de varios dispositivos ----------
   Cada dato es un renglón: r_ reactivo, t_ tarjeta, d_ respuestas de un día en un dispositivo, h_ práctica, s_ simulacro, g_ sala, p_ preferencias */
const LIM = 7900;
function renglones() {
  const o = {}, j = JSON.stringify;
  for (const [k, x] of [["r_", E.r], ["t_", E.t]]) for (const i in x) o[k + i] = x[i].join();
  for (const f in E.d) for (const d in E.d[f]) o[`d_${f}_${d}`] = String(E.d[f][d]);
  for (const [k, l] of [["h_", E.h], ["s_", E.s], ["g_", E.g]]) for (const x of l) o[k + x.i] = j(x);
  for (const k of ["nivel", "nom", "sim"]) if (E.pt[k]) o["p_" + k] = j({ t: E.pt[k], v: E[k] === undefined ? null : E[k] });
  for (const k in o) if (o[k].length > LIM) delete o[k];
  return o;
}
function unir(R) {
  let cambio = false; const pon = f => { cambio = true; f(); };
  for (const k in R) try {
    const c = k[0], i = k.slice(2), v = R[k];
    if (c === "r" || c === "t") { const x = v.split(",").map(Number), y = E[c][i]; if (x.length === 5 && x.every(Number.isFinite) && (!y || (x[4] - (y[4] || 0) || x[1] - y[1]) > 0)) pon(() => E[c][i] = x); }
    else if (c === "d") { const f = i.slice(0, 10), d = i.slice(11), n = +v; if (n > ((E.d[f] || {})[d] || 0)) pon(() => (E.d[f] = E.d[f] || {})[d] = n); }
    else if (c === "p") { const x = JSON.parse(v); if (["nivel", "nom", "sim"].includes(i) && x.t > (E.pt[i] || 0) && !(i === "sim" && vista === "examen")) pon(() => { E[i] = x.v; E.pt[i] = x.t; }); }
    else if ("hsg".includes(c)) { const x = JSON.parse(v), p = E[c].findIndex(y => y.i === i); if (p < 0) pon(() => E[c].push(x)); else if (c === "h" && (x.n > E.h[p].n || x.n === E.h[p].n && x.m > E.h[p].m)) pon(() => E.h[p] = x); }
  } catch (e) { }
  for (const c of "hsg") E[c].sort((a, b) => (a.t || 0) - (b.t || 0));
  return cambio;
}
let RM = null, RMt = 0, subiendo = null, espera = 0, malo = "", CT = { v: "crear", c: "", av: "", oc: false, ver: false };
const url = async () => `${BD}/usuarios/${E.u}.json?auth=${encodeURIComponent(await AUT.pase())}`;
function sinc(traer) {
  if (!E.u || DEMO) return Promise.resolve(false); if (subiendo) return subiendo.then(() => sinc(traer));
  clearTimeout(espera); espera = 0; const dueño = E.u;
  subiendo = (async () => {
    try {
      let cambio = false; const u = await url();
      if (traer || !RM || Date.now() - RMt > 3e5) { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error("bd " + r.status); const x = await r.json() || {}; if (E.u !== dueño) return false; RM = x; RMt = Date.now(); cambio = unir(RM); }
      const loc = renglones(), dif = {}; for (const k in loc) if (loc[k] !== RM[k]) dif[k] = loc[k];
      if (Object.keys(dif).length) { const r = await fetch(u, { method: "PATCH", body: JSON.stringify(dif), keepalive: JSON.stringify(dif).length < 6e4 }); if (!r.ok) throw new Error("bd " + r.status); if (E.u !== dueño) return false; Object.assign(RM, dif); }
      E.sy = Date.now(); malo = ""; escribir(); const p = V.dataset.p; if (p && E.nivel && (cambio || p !== "inicio") && !$("details[open]") && !$("#fb")) { const y = scrollY; PANT[p](); scrollTo(0, y); } botonCuenta(); return true;
    } catch (e) { malo = e.message === "sesion" ? "sesion" : "red"; botonCuenta(); return false; }
  })(); return subiendo.finally(() => { subiendo = null; });
}
/* guardar() avisa aquí; se sube unos segundos después, junto con lo que se conteste mientras tanto */
function alGuardar() { if (E.u && !espera && !DEMO) espera = setTimeout(() => { espera = 0; sinc(); }, 5000); }
const pendiente = () => { if (!RM) return !E.sy; const l = renglones(); return Object.keys(l).some(k => l[k] !== RM[k]); };
document.addEventListener("visibilitychange", () => { if (E.u) document.hidden ? espera && sinc() : sinc(Date.now() - RMt > 6e4); });
addEventListener("online", () => E.u && sinc(true));
/* ---------- Entrar, crear, salir ---------- */
const ERR = { "invalid-email": "Ese correo no está bien escrito.", "email-already-in-use": "Ya hay una cuenta con ese correo. Entra con tu contraseña.", "weak-password": "Elige una contraseña de al menos 8 caracteres.", "too-many-requests": "Demasiados intentos. Espera unos minutos y vuelve a probar.", "network-request-failed": "No hay conexión a internet.", "user-disabled": "Esta cuenta está desactivada." };
const dice = e => { const k = String(e.code || "").replace("auth/", ""); return ERR[k] || (/credential|password|user-not-found|login/.test(k) ? "El correo o la contraseña no coinciden." : e.message === "red" ? ERR["network-request-failed"] : "No se pudo completar. Intenta de nuevo en un momento."); };
const conAvance = () => Object.keys(E.r).length + Object.keys(E.t).length + E.s.length + E.h.length + E.g.length;
const nuevo = () => { const d = E.dev; E = VACIO(); E.dev = d; RM = null; RMt = 0; };
async function trasEntrar(u) {
  if (S) salir();
  if (E.u !== u.uid) { if (E.u) nuevo(); else if (conAvance()) { CT.u = u; CT.oc = false; vista = "cuenta"; return dequien(); } }
  return ligar(u);
}
async function ligar(u) { E.u = u.uid; E.c = u.c; RM = null; escribir(); CT.u = null; CT.oc = true; cuenta(); const ok = await sinc(true); CT.oc = false; CT.av = ok ? "" : "Entraste, pero no pude traer tu avance. Lo intento de nuevo en cuanto haya conexión."; botonCuenta(); if (!E.nivel) { vista = "inicio"; return nivel(); } invitado ? ir("grupo") : ok ? ir("inicio") : cuenta(); }
async function enviarCuenta(f) {
  if (CT.oc) return; const c = f.correo.value.trim(), p = f.clave ? f.clave.value : ""; CT.c = c; CT.av = "";
  if (!/^\S+@\S+\.\S+$/.test(c)) CT.av = ERR["invalid-email"]; else if (CT.v === "crear" && p.length < 8) CT.av = ERR["weak-password"]; else if (CT.v !== "olvido" && !p) CT.av = "Escribe tu contraseña.";
  if (CT.av) return cuenta(p);
  CT.oc = true; cuenta(p);
  try { if (CT.v === "olvido") { await AUT.olvido(c); CT.oc = false; CT.v = "entrar"; CT.av = `Si hay una cuenta con ${c}, te llegará un correo para cambiar la contraseña. Revisa también el correo no deseado.`; return cuenta(); } const u = await AUT[CT.v](c, p); CT.oc = false; await trasEntrar(u); }
  catch (e) { CT.oc = false; CT.av = dice(e); if (/email-already/.test(e.code)) CT.v = "entrar"; cuenta(p); }
}
async function cerrarSesion() {
  if (S) salir(); CT.oc = true; cuenta(); const ok = await sinc(); CT.oc = false;
  if (!ok && pendiente() && !confirm("No hay conexión y parte de tu avance todavía no se guarda en tu cuenta. Si cierras sesión ahora, esa parte se pierde. ¿Cerrar de todos modos?")) return cuenta();
  try { await AUT.salir(); } catch (e) { } nuevo(); escribir(); botonCuenta(); CT = { v: "entrar", c: "", av: "", oc: false }; ir("inicio");
}
async function borrarCuenta(p) {
  CT.oc = true; CT.av = ""; cuenta();
  try { await AUT.comprobar(p); clearTimeout(espera); espera = 0; if (subiendo) await subiendo; const r = await fetch(await url(), { method: "DELETE" }); if (!r.ok) throw new Error("bd"); await AUT.borrar(); nuevo(); escribir(); botonCuenta(); CT = { v: "crear", c: "", av: "Tu cuenta y tu historial quedaron borrados.", oc: false }; vista = "cuenta"; cuenta(); }
  catch (e) { CT.oc = false; CT.bo = true; CT.av = dice(e); cuenta(); }
}
/* ---------- Pantalla de la cuenta ---------- */
const hace = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "hace un momento" : m < 60 ? `hace ${s1(m, "minuto", "minutos")}` : m < 1440 ? `hace ${s1(Math.round(m / 60), "hora", "horas")}` : `el ${new Date(t).toLocaleDateString("es-MX", { day: "numeric", month: "long" })}`; };
function botonCuenta() { const b = $("#cta"); if (b) { b.textContent = E.u ? "Mi cuenta" : "Entrar"; b.classList.toggle("ojo", !!(E.u && malo)); b.hidden = DEMO; } }
const PRIV = `<details class="fila" style="margin-top:22px"><summary>Qué se guarda y quién lo ve</summary><p>Se guarda tu correo, tu nivel, el nombre que uses en las salas, tus respuestas y tu historial de estudio. Sirve solo para que recuperes tu avance en cualquier dispositivo.</p><p>Tu contraseña la cuida Google (Firebase): nadie de esta app puede verla. Usa una distinta a la de tu correo.</p><p>Otros usuarios no pueden ver tu correo ni tu historial. En las salas, tus compañeros ven tu nombre y lo que contestas ahí.</p><p>El responsable de la app es el Mtro. Carlos Gabriel Ortega Gutiérrez, quien administra el servicio donde se guardan los datos. No se venden ni se comparten. Puedes borrar tu cuenta y todo tu historial desde aquí cuando quieras.</p></details>`;
function cuenta(clave) {
  vista = "cuenta"; const av = CT.av ? `<p class="nota" role="alert"><b>${esc(CT.av)}</b></p>` : "", oc = CT.oc ? "disabled" : "";
  if (CT.u) return dequien();
  if (E.u) return pinta(`<button type="button" class="l" data-ir="inicio">Volver</button><h1>Mi cuenta</h1><p>${esc(E.c || "")}</p>${av}
  <div class="nota ${malo ? "no" : "si"}" role="status"><b>${CT.oc || subiendo ? "Guardando tu avance…" : malo === "sesion" ? "Tu sesión se cerró en este dispositivo" : malo ? "Sin conexión con tu cuenta" : "Tu avance está guardado"}</b><p>${malo === "sesion" ? "Cierra sesión y vuelve a entrar para seguir guardando." : malo ? "Puedes seguir estudiando. Se guarda en cuanto vuelva el internet." : E.sy ? `Última vez: ${hace(E.sy)}.` : ""}</p></div>
  <p>Entra con este mismo correo en tu celular, tableta o computadora y sigue donde te quedaste.</p>
  <div class="row"><button type="button" class="p" data-ir="historial">Ver mi historial</button><button type="button" data-a="sincYa" ${oc}>Actualizar ahora</button></div>
  <section><button type="button" data-a="cerrarSes" ${oc}>Cerrar sesión</button><p class="s mut">Si la computadora no es tuya, cierra sesión al terminar. Tu avance se quita de este dispositivo y queda en tu cuenta.</p></section>
  ${PRIV}${CT.bo ? `<form id="fb" class="nota no"><b>Borrar mi cuenta y todo mi historial</b><p>No se puede deshacer. Para confirmar, escribe tu contraseña.</p><input type="email" name="correo" value="${esc(E.c || "")}" autocomplete="username" hidden><input type="password" name="clave" autocomplete="current-password" aria-label="Contraseña" required><div class="row" style="margin-top:12px"><button ${oc}>Borrar para siempre</button><button type="button" class="l" data-a="noBorrar">Mejor no</button></div></form>` : '<button type="button" class="l" data-a="siBorrar">Borrar mi cuenta</button>'}`, false);
  const cr = CT.v === "crear", ol = CT.v === "olvido";
  pinta(`<button type="button" class="l" data-ir="inicio">Volver</button><h1>${ol ? "Cambiar mi contraseña" : cr ? "Crea tu cuenta" : "Entra a tu cuenta"}</h1><p>${ol ? "Escribe tu correo y te enviamos un enlace para elegir una nueva." : cr ? "Guarda tu historial y sigue estudiando en cualquier celular, tableta o computadora." : "Tu avance aparece en este dispositivo."}</p>${av}
  <form id="fc" novalidate><label class="cam"><b>Correo electrónico</b><input type="email" name="correo" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(CT.c)}" required></label>${cr ? '<p class="s mut">Revisa que esté bien escrito: ahí te llega el enlace si olvidas tu contraseña.</p>' : ""}
  ${ol ? "" : `<label class="cam"><b>Contraseña</b><input type="${CT.ver ? "text" : "password"}" name="clave" autocomplete="${cr ? "new" : "current"}-password" minlength="${cr ? 8 : 1}" required></label><button type="button" class="l s" data-a="verClave">${CT.ver ? "Ocultar" : "Mostrar"} contraseña</button>${cr ? '<p class="s mut">Al menos 8 caracteres, distinta a la de tu correo.</p>' : ""}`}
  <button class="p" style="width:100%;margin-top:10px" ${oc}>${CT.oc ? "Un momento…" : ol ? "Enviar enlace" : cr ? "Crear cuenta" : "Entrar"}</button></form>
  <div class="row" style="margin-top:12px">${cr ? '<button type="button" class="l" data-ct="entrar">Ya tengo cuenta</button>' : '<button type="button" class="l" data-ct="crear">Crear una cuenta</button>'}${ol ? '<button type="button" class="l" data-ct="entrar">Volver a entrar</button>' : cr ? "" : '<button type="button" class="l" data-ct="olvido">Olvidé mi contraseña</button>'}</div>
  <p class="s mut">También puedes estudiar sin cuenta. En ese caso tu avance se queda solo en este dispositivo.</p>${PRIV}`, false);
  if (clave) $("#fc").clave && ($("#fc").clave.value = clave);
}
function dequien() { const n = Object.keys(E.r).length; pinta(`<h1>¿Este avance es tuyo?</h1><p>En este dispositivo hay avance guardado sin cuenta${n ? `: ${s1(n, "pregunta contestada", "preguntas contestadas")}` : ""}.</p><button type="button" class="p" style="width:100%" data-a="esMio">Sí, súmalo a mi cuenta</button><button type="button" style="width:100%;margin-top:10px" data-a="noEsMio">No es mío</button><p class="s mut">Si no es tuyo, se quita de este dispositivo y entras solo con lo de tu cuenta.</p>`); }
const avisoCuenta = () => DEMO ? "" : !E.u ? conAvance() ? `<div class="nota"><b>No pierdas tu avance</b><p>Crea una cuenta gratis y sigue en cualquier dispositivo.</p><div class="row"><button type="button" class="y" data-ir="cuenta">Crear cuenta</button><button type="button" class="l" data-a="yaTengo">Ya tengo cuenta</button></div></div>` : "" : malo === "sesion" ? `<div class="nota no"><b>Tu sesión se cerró</b><p>Tu avance nuevo se queda solo en este dispositivo.</p><button type="button" data-ir="cuenta">Revisar mi cuenta</button></div>` : "";
/* ---------- Historial ---------- */
let filH = "", nH = 12;
const totalDia = f => Object.values(E.d[f] || {}).reduce((a, b) => a + b, 0), fecha = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
function racha() { const d = new Date(); let n = 0; if (!totalDia(fecha(d))) d.setDate(d.getDate() - 1); while (totalDia(fecha(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function sesiones() { return [...E.h.map(x => ({ ...x, c: "h" })), ...E.s.map((x, k) => ({ ...x, c: "s", k })), ...E.g.map(x => ({ ...x, c: "g" }))].filter(x => !filH || x.c === filH).sort((a, b) => (b.t || 0) - (a.t || 0)); }
function historial() {
  const dias = Object.keys(E.d).filter(totalDia), tot = dias.reduce((a, f) => a + totalDia(f), 0), rs = Object.values(E.r), bien = rs.filter(x => x[3]).length, l = sesiones();
  const h = new Date(), ini = new Date(h); ini.setDate(h.getDate() - (h.getDay() + 6) % 7 - 28); const cel = []; for (let i = 0; i < 35; i++) { const d = new Date(ini); d.setDate(ini.getDate() + i); const n = totalDia(fecha(d)), fut = d > h; cel.push(`<li class="c${fut ? "f" : !n ? 0 : n < 10 ? 1 : n < 30 ? 2 : 3}${fecha(d) === hoy() ? " hoyd" : ""}"><span>${d.getDate()}</span><span class="oc">${d.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}: ${s1(n, "respuesta", "respuestas")}</span></li>`); }
  const tit = x => x.c === "s" ? `Simulacro ${SIMS[x.tipo].t.toLowerCase()}` : x.c === "g" ? `${x.mo === "b" ? "Bina" : "Equipo"}${x.con ? " con " + x.con : ""}` : x.k === "t" ? `Tarjetas: ${(TEMAS[x.a] || {}).t || ""}` : x.a ? TEMAS[x.a].t : "Práctica de varios temas";
  const cuando = x => { const [a, m, d] = x.d.split("-").map(Number), f = new Date(a, m - 1, d), ay = new Date(); ay.setDate(ay.getDate() - 1); return (x.d === hoy() ? "Hoy" : x.d === fecha(ay) ? "Ayer" : f.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })) + (x.t % 6e4 ? ", " + new Date(x.t).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }) : ""); };
  const min = x => x.c === "s" ? x.min : x.m;
  pinta(`<h1>Tu historial</h1>${avisoCuenta()}${E.u ? `<p class="s mut">${malo ? "Sin conexión: se guarda en tu cuenta cuando vuelva el internet." : `Guardado en tu cuenta${E.sy ? " " + hace(E.sy) : ""}.`}</p>` : ""}
  ${tot ? `<div class="cif"><div><strong>${racha()}</strong><span>${racha() === 1 ? "día seguido" : "días seguidos"}</span></div><div><strong>${dias.length}</strong><span>${dias.length === 1 ? "día de estudio" : "días de estudio"}</span></div><div><strong>${tot.toLocaleString("es-MX")}</strong><span>${tot === 1 ? "respuesta" : "respuestas"}</span></div></div>
  <section><h2>Últimas cinco semanas</h2><div class="sem s mut" aria-hidden="true">${"LMMJVSD".split("").map(x => `<span>${x}</span>`).join("")}</div><ol class="cal">${cel.join("")}</ol><p class="s mut ley"><i class="c1"></i>1 a 9 respuestas <i class="c2"></i>10 a 29 <i class="c3"></i>30 o más</p></section>
  <section><h2>Cómo vas por tema</h2><p>${rs.length ? `Has visto ${rs.length} preguntas distintas y en ${bien} tu última respuesta fue correcta.` : "Todavía no contestas preguntas."}</p><table><tr><th>Tema</th><th>Correctas</th></tr>${SUB.map(a => { const x = dominio(a); return `<tr><td>${TEMAS[a].t}<div class="bar" aria-hidden="true"><i style="width:${pct(x.ok, x.n)}%"></i></div></td><td>${x.v ? `${x.ok} de ${x.v} vistas` : "Sin empezar"}</td></tr>`; }).join("")}</table><p class="s mut">La barra muestra cuánto llevas del total de preguntas de cada tema.</p></section>` : `<p class="nota"><b>Aquí verás lo que vayas estudiando.</b> Empieza con una práctica corta.</p><button type="button" class="p" data-a="hoy">Empezar</button>`}
  ${E.h.length + E.s.length + E.g.length ? `<section><h2>Lo que has hecho</h2><div class="ch">${[["", "Todo"], ["h", "Práctica"], ["s", "Simulacros"], ["g", "Binas y equipos"]].map(([k, t]) => `<button type="button" data-fh="${k}" aria-pressed="${filH === k}">${t}</button>`).join("")}</div>${l.length ? l.slice(0, nH).map(x => `<div class="fila ses"><div><b>${esc(tit(x))}</b><span class="s mut">${cuando(x)}${min(x) ? `, ${s1(min(x), "minuto", "minutos")}` : ""}</span></div><div class="der"><b>${x.ok} de ${x.n}</b>${x.c === "s" && x.l && x.l.length ? `<button type="button" class="l s" data-vs="${x.k}">Ver detalle</button>` : ""}</div></div>`).join("") : '<p class="mut">Nada de este tipo todavía.</p>'}${l.length > nH ? `<button type="button" data-a="masH" style="margin-top:14px">Ver más</button>` : ""}</section>` : ""}`); V.dataset.p = "historial";
}
Object.assign(ACC, {
  sincYa: async () => { CT.av = ""; CT.oc = true; cuenta(); await sinc(true); CT.oc = false; if (vista === "cuenta") cuenta(); }, cerrarSes: cerrarSesion, siBorrar: () => { CT.bo = true; cuenta(); $("#fb").clave.focus(); }, noBorrar: () => { CT.bo = false; CT.av = ""; cuenta(); },
  verClave: () => { const f = $("#fc"), p = f.clave.value; CT.c = f.correo.value; CT.ver = !CT.ver; cuenta(p); }, yaTengo: () => { CT.v = "entrar"; CT.av = ""; cuenta(); }, esMio: () => { const u = CT.u; CT.u = null; ligar(u); }, noEsMio: () => { const u = CT.u; CT.u = null; nuevo(); ligar(u); }, masH: () => { nH += 20; const y = scrollY; historial(); scrollTo(0, y); }
});
document.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.ct) { const f = $("#fc"); if (f) CT.c = f.correo.value; CT.v = d.ct; CT.av = ""; cuenta(); } else if ("fh" in d) { filH = d.fh; nH = 12; const y = scrollY; historial(); scrollTo(0, y); } else if (d.vs) { avanceSim(E.s[+d.vs]); vista = "historial"; } });
document.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.id === "fc") enviarCuenta(ev.target); if (ev.target.id === "fb") borrarCuenta(ev.target.clave.value); });
PANT.cuenta = () => cuenta(); PANT.historial = historial;
botonCuenta(); if (E.u) sinc(true);
