/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Ohtli. Estudio en binas y equipos: cada quien desde su dispositivo, en vivo.
   Salas en Firebase (proyecto gratuito aparte, cuenta del Mtro. Carlos). La clave de abajo identifica al proyecto y es pública por diseño:
   lo que protege los datos son las reglas (reglas-sala.json). Solo se guarda el nombre que escribe cada quien, sus respuestas y sus razones.
   Fases: l = sala de espera, a = cada quien contesta, b = el equipo no coincide y se pone de acuerdo, c = respuesta y explicación, z = final. */
"use strict";
const FB = { apiKey: "AIzaSyAS1rVJHiIJ1jAM2GdjahWZap3QPmEx-_c", authDomain: "temachtiani-792a0.firebaseapp.com", databaseURL: "https://temachtiani-792a0-default-rtdb.firebaseio.com", projectId: "temachtiani-792a0", appId: "1:784425006808:web:c67962b2c1639381a289ad" };
const RED = window.RED_PRUEBA || (() => {
  const SDK = "https://www.gstatic.com/firebasejs/10.12.2/firebase-"; let db, dif = 0;
  const js = u => new Promise((ok, no) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("red")); }; document.head.append(s); });
  return {
    async entrar() {
      if (!window.firebase || !firebase.database) for (const m of ["app", "auth", "database"]) await js(SDK + m + "-compat.js");
      if (!firebase.apps.length) firebase.initializeApp(FB);
      const a = firebase.auth(), ya = await new Promise(ok => { const f = a.onAuthStateChanged(x => { f(); ok(x); }); }), u = ya || (await a.signInAnonymously()).user;
      if (!db) { db = firebase.database(); db.ref(".info/serverTimeOffset").on("value", s => dif = s.val() || 0); } else db.goOnline();
      return u.uid;
    },
    leer: async r => (await db.ref(r).once("value")).val(), poner: (r, v) => db.ref(r).set(v),
    oir(r, cb, no) { const x = db.ref(r), f = x.on("value", s => cb(s.val()), no); return () => x.off("value", f); },
    presencia(r, cb) { const c = db.ref(".info/connected"), x = db.ref(r), f = c.on("value", s => { cb(!!s.val()); if (s.val()) { x.onDisconnect().set(false).catch(() => {}); x.set(true).catch(() => {}); } }); return () => { c.off("value", f); x.onDisconnect().cancel().catch(() => {}); }; },
    ahora: () => Date.now() + dif, sello: () => firebase.database.ServerValue.TIMESTAMP, soltar: () => db && db.goOffline()
  };
})();
const NOM_E = ["Jaguar", "Águila", "Venado", "Colibrí", "Tortuga", "Coyote", "Quetzal", "Conejo"], MAXP = 40;
let S = null, CF = { mo: "b", a: [], n: 10, s: 160, ne: 2, part: true, com: false }, invitado = "", avisoG = "", ocupado = false, elG = null, borrador = "", llaveG = "";
{ const m = location.hash.match(/sala=([A-Za-z2-9]{5})/); if (m) { invitado = m[1].toUpperCase(); history.replaceState(null, "", location.pathname + location.search); } }
/* ---- Cuentas de la sala ---- */
const gente = () => Object.entries((S.d || {}).p || {}).map(([u, x]) => ({ u, ...x })).sort((a, b) => a.t - b.t || (a.u < b.u ? -1 : 1));
const jug = () => gente().filter(x => x.g >= 0), del = g => jug().filter(x => x.g === g), grupos = () => [...new Set(jug().map(x => x.g))].sort((a, b) => a - b);
const nomG = g => S.d.m.mo === "b" ? `Bina ${g + 1}` : `Equipo ${NOM_E[g] || g + 1}`, yoG = () => ((S.d.p || {})[S.u] || { g: -1 }).g;
const voto = (i, u) => (((S.d.r || {})["i" + i] || {})[u]) || {}, ef = v => v.b ?? v.a;
const ids = () => S.d.m.q.split(","), preg = i => porId[ids()[i]], orden = i => mezcla([0, 1, 2], azar(huella(S.c + i)));
const eleccion = (i, g) => del(g).map(x => ef(voto(i, x.u))).filter(k => k !== undefined), coinciden = l => new Set(l).size < 2;
/* La respuesta del equipo es la que tiene más votos; si hay empate, no hay respuesta */
function respG(i, g) { const c = [0, 0, 0]; for (const k of eleccion(i, g)) c[k]++; const m = Math.max(...c); return m && c.filter(x => x === m).length === 1 ? c.indexOf(m) : null; }
const guia = () => { const p = gente(), h = p.find(x => x.u === S.d.m.h && x.x); return (h || p.find(x => x.x) || {}).u; }, soyGuia = () => guia() === S.u;
const hechas = () => { const e = S.d.e; return e.f === "z" || e.f === "c" ? e.i + 1 : e.i; };
const tabla = () => { const a = S.d.m.ini, b = hechas(); return grupos().map(g => { let ok = 0, sub = 0; for (let i = a; i < b; i++) if (respG(i, g) === 0) { ok++; if (del(g).some(x => voto(i, x.u).a > 0)) sub++; } return { g, ok, sub, n: b - a }; }).sort((x, y) => y.ok - x.ok || x.g - y.g); };
/* ---- Mover la sala: lo hace una sola persona, la guía (quien la creó o, si se desconecta, quien lleve más tiempo) ---- */
const fase = (f, i, seg) => RED.poner(`salas/${S.c}/e`, { f, i, d: seg ? Math.round(RED.ahora() + seg * 1000) : 0 }).catch(() => {});
function cerrarA() { const e = S.d.e; fase(grupos().some(g => !coinciden(eleccion(e.i, g))) ? "b" : "c", e.i, S.d.m.s && Math.max(90, S.d.m.s)); }
function avanza() {
  if (!S || !S.d || !S.d.e || !soyGuia()) return; const e = S.d.e, vence = e.d && RED.ahora() > e.d + 700, act = jug().filter(x => x.x);
  if (e.f === "a" && (vence || act.length && act.every(x => voto(e.i, x.u).a !== undefined))) cerrarA();
  else if (e.f === "b" && (vence || grupos().every(g => coinciden(eleccion(e.i, g))))) fase("c", e.i);
}
const seguirG = () => { const i = S.d.e.i + 1; i < ids().length ? fase("a", i, S.d.m.s) : fase("z", i - 1); };
/* ---- Entrar y salir ---- */
const fallo = e => { avisoG = e.message === "red" || /network|disconnect/i.test(e.message + e.code) ? "No hay conexión. Para estudiar con otras personas se necesita internet." : e.message && e.message.startsWith("!") ? e.message.slice(1) : "No se pudo conectar. Intenta de nuevo en un momento."; };
const limite = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("!La conexión tarda demasiado. Revisa tu internet e intenta de nuevo.")), 20000))]);
async function conSala(f) { if (ocupado) return; ocupado = true; avisoG = ""; grupo(); try { await limite(f()); } catch (e) { fallo(e); } ocupado = false; if (!S) { RED.soltar(); if (vista === "grupo") grupo(); } }
function lugar(p, m) { const l = Object.values(p || {}).filter(x => x.g >= 0), c = g => l.filter(x => x.g === g).length; if (m.mo === "b") { let g = 0; while (c(g) >= 2) g++; return Math.min(g, 19); } let g = 0; for (let k = 1; k < m.ne; k++) if (c(k) < c(g)) g = k; return g; }
async function abrir(c, u, dirige) {
  const d = await RED.leer("salas/" + c); if (!d || !d.m) throw new Error("!No encontré la sala " + c + ". Revisa el código con quien la creó.");
  const p = d.p || {}, ya = p[u]; if (!ya && Object.keys(p).length >= MAXP) throw new Error("!Esta sala ya está llena (40 personas).");
  await RED.poner(`salas/${c}/p/${u}`, { n: E.nom, g: ya ? ya.g : dirige ? -1 : lugar(p, d.m), x: true, t: ya ? ya.t : Math.round(RED.ahora()) });
  if (!d.e) await RED.poner(`salas/${c}/e`, { f: "l", i: 0, d: 0 });
  S = { c, u, d: null, red: true, vio: new Set(E.sala && E.sala.c === c ? E.sala.v : []) }; E.sala = { c, v: [...S.vio] }; guardar(); llaveG = "";
  const o = [RED.presencia(`salas/${c}/p/${u}/x`, k => { if (S) { S.red = k; pintaSala(); } }), RED.oir("salas/" + c, v => { if (!S) return; if (!v || !v.m || !v.e || !(v.p || {})[u]) { if (S.d) { cerrarSala(); avisoG = "La sala se cerró."; ir("grupo"); } return; } S.d = v; cuenta(); avanza(); pintaSala(); }, () => {})];
  const t = setInterval(() => { avanza(); relojG(); }, 1000); S.off = () => { o.forEach(f => f()); clearInterval(t); }; ir("sala");
}
const crear = () => conSala(async () => {
  const u = await RED.entrar();
  for (const x of E.mias || []) if (Date.now() - x[1] > 72e6) RED.poner("salas/" + x[0], null).catch(() => {});
  E.mias = (E.mias || []).filter(x => Date.now() - x[1] <= 72e6);
  for (let k = 0; k < 5; k++) {
    const c = Array.from({ length: 5 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
    if (await RED.leer(`salas/${c}/m/h`)) continue;
    await RED.poner(`salas/${c}/m`, { h: u, mo: CF.mo, q: surtir().join(), ini: 0, s: CF.s, ne: CF.mo === "b" ? 1 : CF.ne, t: RED.sello() });
    E.mias.push([c, Date.now()]); guardar(); return abrir(c, u, !CF.part);
  }
  throw new Error("x");
});
const unirse = c => conSala(async () => abrir(c, await RED.entrar(), false));
function surtir(fuera = []) { const as = CF.a.length ? CF.a : SUB, f = new Set(fuera), l = as.flatMap(a => escoger((CF.com ? REACTIVOS.filter(q => !q.n) : delNivel()).filter(q => q.a === a && !f.has(q.id)), Math.ceil(CF.n / as.length))); return mezcla(l).slice(0, CF.n).map(q => q.id); }
function cerrarSala() { if (S && S.off) S.off(); S = null; E.sala = null; guardar(); setTimeout(() => { if (!S) RED.soltar(); }, 1500); }
function salir() { const s = S; if (!s) return; const enEspera = s.d && s.d.e.f === "l"; s.off(); RED.poner(enEspera ? `salas/${s.c}/p/${s.u}` : `salas/${s.c}/p/${s.u}/x`, enEspera ? null : false).catch(() => {}); s.off = null; cerrarSala(); avisoG = ""; ir("grupo"); }
/* Lo que contesté yo, antes de platicarlo, cuenta en mi avance personal */
function cuenta() {
  const e = S.d.e; if (e.f !== "c" && e.f !== "z") return; const v = voto(e.i, S.u).a, q = preg(e.i);
  if (!S.vio.has(e.i)) { S.vio.add(e.i); if (q && v !== undefined) anotar(q.id, v === 0); E.sala = { c: S.c, v: [...S.vio] }; guardar(); }
  if (e.f === "z" && yoG() >= 0 && !S.vio.has("z" + S.d.m.ini)) { S.vio.add("z" + S.d.m.ini); const t = tabla().find(x => x.g === yoG()); E.g = [...(E.g || []), { d: hoy(), mo: S.d.m.mo, n: t.n, ok: t.ok, con: del(yoG()).filter(x => x.u !== S.u).map(x => x.n).join(", ").slice(0, 80) }].slice(-12); E.sala = { c: S.c, v: [...S.vio] }; guardar(); }
}
/* ---------- Pantallas ---------- */
const chips = (k, l, v) => `<div class="ch">${l.map(([x, t]) => `<button type="button" data-cf="${k}:${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join("")}</div>`;
const tarjetasModo = () => `<div class="modos">${[["i", "Individual", "A tu ritmo, con repaso de tus errores", '<circle cx="24" cy="15" r="7"/><path d="M10 42c1-10 7-15 14-15s13 5 14 15"/>'], ["b", "Binas", "Dos personas que se ponen de acuerdo", '<circle cx="15" cy="17" r="6"/><circle cx="33" cy="17" r="6"/><path d="M4 41c1-9 5-13 11-13 4 0 7 2 9 5 2-3 5-5 9-5 6 0 10 4 11 13"/>'], ["e", "Equipos", "De 3 a 40 personas en una misma sala", '<circle cx="24" cy="13" r="6"/><circle cx="9" cy="21" r="4.500"/><circle cx="39" cy="21" r="4.500"/><path d="M13 41c1-11 5-16 11-16s10 5 11 16M2 39c0-6 3-9 7-9M46 39c0-6-3-9-7-9"/>']].map(([k, t, d, s]) => `<button type="button" data-modo="${k}"><svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg><span><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>`;
const avisoSala = () => S ? `<div class="nota"><b>Estás en la sala ${S.c}</b><p>Tus compañeros te esperan.</p><button type="button" class="p" data-a="volverSala">Volver a la sala</button></div>` : E.sala ? `<div class="nota"><b>Dejaste una sala abierta: ${E.sala.c}</b><p>Si tu equipo sigue ahí, puedes regresar.</p><div class="row"><button type="button" class="p" data-a="retomarSala">Regresar</button><button type="button" data-a="olvidarSala">Ya no</button></div></div>` : "";
function grupo() {
  if (S) return ir("sala"); vista = "grupo"; clearInterval(reloj);
  const nom = `<label class="cam"><b>Tu nombre</b><input id="gn" maxlength="24" autocomplete="given-name" value="${esc(E.nom || "")}" placeholder="Como te conocen en tu equipo"></label>`, av = avisoG ? `<p class="nota" role="alert"><b>${esc(avisoG)}</b></p>` : "", esp = ocupado ? "disabled" : "";
  if (invitado) return pinta(`<h1>Te invitaron a estudiar</h1><p>Sala <b>${invitado}</b></p>${av}${nom}<button type="button" class="p" style="width:100%" data-a="unir" ${esp}>${ocupado ? "Entrando…" : "Entrar a la sala"}</button><p class="s mut">Los demás verán tu nombre y tus respuestas.</p><button type="button" class="l" data-a="noInv">Entrar a otra sala o crear una</button>`);
  const b = CF.mo === "b";
  pinta(`<button type="button" class="l" data-ir="practicar">Volver</button><h1>Estudiar con otras personas</h1><p>Cada quien contesta desde su dispositivo. Si no coinciden, platican y se ponen de acuerdo antes de ver la respuesta.</p>${avisoSala()}${av}${nom}
  <section class="hoy"><h2>Entrar a una sala</h2><p>Escribe el código que te compartieron.</p><div class="row cod"><input id="gc" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Código de la sala" placeholder="ABC23"><button type="button" class="y" data-a="unir" ${esp}>${ocupado ? "Un momento…" : "Entrar"}</button></div></section>
  <section><h2>Crear una sala</h2><h3 style="margin-top:14px">Modalidad</h3>${chips("mo", [["b", "Binas"], ["e", "Equipos"]], CF.mo)}
  <p class="s mut">${b ? "Funciona con una sola bina o con muchas a la vez: la app forma las parejas conforme van entrando." : "Los equipos contestan lo mismo y se comparan al final. Con un solo equipo, todos trabajan juntos."}</p>
  ${b ? "" : `<h3>Cuántos equipos</h3>${chips("ne", [1, 2, 3, 4, 5, 6, 8].map(x => [x, x]), CF.ne)}`}
  <h3>Temas</h3><div class="ch"><button type="button" data-cf="a:" aria-pressed="${!CF.a.length}">Todos</button>${SUB.map(a => `<button type="button" data-cf="a:${a}" aria-pressed="${CF.a.includes(a)}">${TEMAS[a].t}</button>`).join("")}</div>
  <h3>Cuántas preguntas</h3>${chips("n", [5, 10, 20, 30, 45, 90].map(x => [x, x]), CF.n)}
  <h3>Tiempo por pregunta</h3>${chips("s", [[0, "Sin límite"], [90, "1 min 30 s"], [160, "2 min 40 s, como el examen"]], CF.s)}
  <h3>Preguntas</h3>${chips("com", [[false, `De ${NIVELES[E.nivel].toLowerCase()}`], [true, "Comunes a todos los niveles"]], CF.com)}
  <h3>Tu papel</h3>${chips("part", [[true, "También contesto"], [false, "Solo dirijo"]], CF.part)}
  <button type="button" class="p" style="width:100%" data-a="crearSala" ${esp}>${ocupado ? "Creando…" : "Crear sala"}</button></section>
  <p class="s mut">Se necesita internet. La sala guarda el nombre que escribas, tus respuestas y las razones que envíes; las ven quienes tienen el código.</p>`);
}
const lee = () => { const n = $("#gn"); if (n) { E.nom = n.value.replace(/\s+/g, " ").trim().slice(0, 24); guardar(); } };
const conNombre = f => { lee(); if (E.nom) return f(); avisoG = "Escribe tu nombre para que tu equipo sepa quién eres."; grupo(); $("#gn").focus(); };
const liga = () => location.origin + location.pathname + "#sala=" + S.c;
const lista = l => l.map(x => `<span class="per${x.x ? "" : " aus"}">${esc(x.n)}${x.u === S.u ? " (tú)" : ""}${x.x ? "" : ", sin conexión"}</span>`).join("");
const QRS = {}, qrSvg = t => { if (QRS[t] === undefined) try { const m = new QRCode(document.createElement("div"), { text: t, correctLevel: QRCode.CorrectLevel.M })._oQRCode.modules, n = m.length + 4; QRS[t] = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#15231f" d="${m.map((f, y) => f.map((k, x) => k ? `M${x + 2} ${y + 2}h1v1h-1z` : "").join("")).join("")}"/></svg>`; } catch (e) { QRS[t] = ""; } return QRS[t]; };
function posiciones(fin) { const t = tabla(); return t.length ? `<table><tr><th>${S.d.m.mo === "b" ? "Bina" : "Equipo"}</th><th>Aciertos</th></tr>${t.map(x => `<tr${x.g === yoG() ? ' class="mio"' : ""}><td><b>${nomG(x.g)}</b><br><span class="s mut">${del(x.g).map(y => esc(y.n)).join(", ")}</span></td><td>${x.ok} de ${x.n}</td></tr>`).join("")}</table>` : ""; }
function sala() { if (!S) return grupo(); vista = "sala"; llaveG = ""; pintaSala(); }
function pintaSala() {
  if (!S || vista !== "sala") return; if (!S.d) return pinta(`<h1>Entrando a la sala ${S.c}…</h1>`);
  const e = S.d.e, k = e.f + e.i, igual = k === llaveG, y = scrollY, txt = $("#gz"), foco = txt && document.activeElement === txt, cur = foco && txt.selectionStart;
  if (!igual) { elG = null; borrador = ""; } else if (txt) borrador = txt.value; llaveG = k;
  const red = S.red ? "" : '<p class="nota" role="status"><b>Se perdió la conexión.</b> Estoy intentando regresar a la sala.</p>';
  pinta(red + ({ l: salaEspera, a: salaPreg, b: salaPreg, c: salaPreg, z: salaFin })[e.f](e), false);
  document.body.classList.toggle("examen", e.f !== "l" && e.f !== "z"); $("#top").hidden = e.f !== "l" && e.f !== "z";
  if (igual) scrollTo(0, y); const n = $("#gz"); if (n) { n.value = borrador; if (foco) { n.focus({ preventScroll: true }); n.setSelectionRange(cur, cur); } } relojG();
}
function salaEspera() {
  const m = S.d.m, b = m.mo === "b", dir = gente().filter(x => x.g < 0), gs = b ? grupos() : Array.from({ length: m.ne }, (_, i) => i), mg = yoG(), sola = b && del(mg).length === 1, n = ids().length;
  return `<h1>Sala de ${b ? "binas" : "equipos"}</h1><div class="clave"><div><span class="s">Código</span><strong>${S.c}</strong></div><div class="qr" aria-label="Código QR para entrar">${qrSvg(liga())}</div></div>
  <div class="row"><a class="bt y" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Vamos a estudiar juntos para el examen de admisión. Entra a mi sala de Ohtli: ${liga()} (código ${S.c})`)}">Invitar por WhatsApp</a><button type="button" data-a="copiarSala">Copiar enlace</button></div>
  <p class="s mut">${n} preguntas, ${m.s ? `${Math.floor(m.s / 60)} min ${m.s % 60} s cada una` : "sin límite de tiempo"}.</p>
  <section><h2>Quiénes están (${gente().length})</h2>${dir.length ? `<p><b>Dirige:</b> ${dir.map(x => esc(x.n)).join(", ")}</p>` : ""}
  ${gs.map(g => `<div class="fila"><div class="row"><h3>${nomG(g)}</h3>${mg >= 0 && mg !== g && del(g).length < (b ? 3 : 10) ? `<button type="button" class="l" data-cg="${g}">Pasarme aquí</button>` : ""}</div><div class="pers">${lista(del(g)) || '<span class="mut">Todavía no hay nadie</span>'}</div>${b && del(g).length === 1 ? '<p class="s mut">Falta su pareja.</p>' : ""}</div>`).join("")}
  ${b && mg >= 0 && !sola ? '<button type="button" class="l" data-a="otraBina">Formar otra bina</button>' : ""}</section>
  ${soyGuia() ? `<button type="button" class="p" style="width:100%" data-a="empezarSala" ${jug().length ? "" : "disabled"}>Empezar</button>${jug().length < 2 ? '<p class="s mut">Puedes esperar a que entren los demás. Quien llegue tarde también puede entrar.</p>' : ""}` : `<p class="nota">Empieza cuando ${esc((gente().find(x => x.u === guia()) || {}).n || "quien creó la sala")} lo indique.</p>`}
  <button type="button" class="l" data-a="salirSala">Salir de la sala</button>`;
}
function salaPreg(e) {
  const m = S.d.m, q = preg(e.i), g = yoG(), yo = voto(e.i, S.u), o = orden(e.i), n = ids().length - m.ini, pos = e.i - m.ini, gu = soyGuia(), eq = g >= 0 ? del(g) : [];
  const cab = `<div class="barra" style="margin:-22px calc(50% - 50vw) 0"><div class="in"><span><b>${pos + 1}</b> de ${n}</span><span class="reloj" id="rg" role="timer"></span><button type="button" class="l s" data-a="salirSala">Salir</button></div><div class="av"><i style="width:${pos / n * 100}%"></i></div></div><p class="s mut" style="margin-top:14px">${g >= 0 ? nomG(g) + (q ? " · " + TEMAS[q.a].t : "") : "Diriges esta sala"}</p>`;
  if (!q) return cab + '<p class="nota"><b>Tu app necesita actualizarse.</b> Cierra esta página y vuelve a abrirla para ver esta pregunta.</p>' + (gu ? `<button type="button" class="p" data-a="seguirSala">Siguiente</button>` : "");
  const base = cab + `<div class="caso">${caso(q.p)}</div>`, cerrar = t => gu ? `<button type="button" class="l" data-a="cerrarPreg">${t}</button>` : "";
  const botones = (sel, at, extra) => `<div class="op" role="group" aria-label="Opciones">${o.map((k, i) => `<button type="button" data-${at}="${k}" aria-pressed="${sel === k}"><span class="b">${LET[i]}</span><span>${esc(q.o[k])}${extra ? extra(k) : ""}</span></button>`).join("")}</div>`;
  const plana = extra => `<div class="op">${o.map((k, i) => `<div class="pl"><span class="b">${LET[i]}</span><span>${esc(q.o[k])}${extra ? extra(k) : ""}</span></div>`).join("")}</div>`;
  if (e.f === "a") {
    const act = jug().filter(x => x.x), faltan = act.filter(x => voto(e.i, x.u).a === undefined);
    if (g < 0) return base + plana() + `<p class="nota"><b>Han contestado ${act.length - faltan.length} de ${act.length}</b></p>` + cerrar("Cerrar la pregunta");
    if (yo.a === undefined) return base + botones(elG, "ga") + `<button type="button" class="p" style="width:100%" data-a="contestarSala" ${elG === null ? "disabled" : ""}>Contestar</button><p class="s mut" style="text-align:center">Primero contesta por tu cuenta.</p>` + cerrar("Cerrar la pregunta para todos");
    return base + plana(k => k === yo.a ? "<small><b class='tu'>Tu respuesta</b></small>" : "") + `<p class="nota" role="status"><b>Ya contestaste.</b> ${faltan.length ? "Falta" + (faltan.length > 1 ? "n" : "") + " " + (faltan.length > 4 ? faltan.length + " personas" : faltan.map(x => esc(x.n)).join(", ")) + "." : ""}</p>` + cerrar("No esperar más");
  }
  if (e.f === "b") {
    const quien = k => { const l = eq.filter(x => ef(voto(e.i, x.u)) === k); return l.length ? `<span class="pers">${lista(l)}</span>` : ""; }, pend = grupos().filter(x => !coinciden(eleccion(e.i, x)));
    if (g < 0) return base + plana() + `<p class="nota"><b>Se están poniendo de acuerdo:</b> ${pend.map(nomG).join(", ")}</p>` + cerrar("Ver la respuesta");
    if (coinciden(eq.map(x => ef(voto(e.i, x.u))).filter(k => k !== undefined))) return base + plana(quien) + `<p class="nota" role="status"><b>Ustedes ya coinciden.</b> Esperen a ${pend.length ? pend.map(nomG).join(", ") : "los demás"}.</p>` + cerrar("No esperar más");
    const rz = eq.filter(x => voto(e.i, x.u).z);
    return base + `<div class="nota acu"><b>No coinciden. Platíquenlo.</b><p>Cada quien explique por qué eligió su opción. Si te convencen, cambia tu respuesta. En caso de empate no suman.</p></div>` + botones(ef(yo), "gb", quien)
      + `${rz.length ? `<div class="raz">${rz.map(x => `<p><b>${esc(x.n)}:</b> ${esc(voto(e.i, x.u).z)}</p>`).join("")}</div>` : ""}<label class="cam"><b>¿No están juntos? Escribe tu razón</b><input id="gz" maxlength="200" autocomplete="off"></label><button type="button" data-a="razonSala">Enviar mi razón</button><br>` + cerrar("Ver la respuesta sin acuerdo");
  }
  const rg = g >= 0 ? respG(e.i, g) : null, solo = grupos().length === 1, ult = e.i + 1 >= ids().length, cont = eq.filter(x => ef(voto(e.i, x.u)) !== undefined).length;
  const dice = g < 0 ? "" : `<div class="nota ${rg === 0 ? "si" : "no"}" role="status"><b>${rg === 0 ? (eq.length > 1 ? "¡Acertaron!" : "¡Acertaste!") : rg === null ? (cont ? "Empate: esta no suma" : "Sin respuesta") : (eq.length > 1 ? "Esta vez no" : "Esta vez no acertaste")}</b>${rg === 0 && eq.some(x => voto(e.i, x.u).a > 0) ? "<p>Platicarlo les sirvió: al principio no todos la tenían.</p>" : ""}</div>`;
  return cab + dice + `<div class="caso">${caso(q.p)}</div>` + opciones(q, o, g < 0 ? null : ef(yo) ?? null, true) + `<p class="s"><b>Dónde leerlo:</b> ${esc(q.fu)}</p>` + (solo ? "" : `<section><h3>Cómo van</h3>${posiciones()}</section>`)
    + (gu || solo && g >= 0 ? `<button type="button" class="p" style="width:100%" data-a="seguirSala">${ult ? "Ver resultados" : "Siguiente pregunta"}</button>` : `<p class="nota">Sigue cuando ${esc((gente().find(x => x.u === guia()) || {}).n || "quien dirige")} avance.</p>`);
}
function salaFin() {
  const m = S.d.m, g = yoG(), t = tabla(), mio = t.find(x => x.g === g), l = []; let yo = 0, yn = 0; const pa = {};
  for (let i = m.ini; i <= S.d.e.i; i++) { const q = preg(i); if (!q) continue; const a = voto(i, S.u).a, bien = g >= 0 ? respG(i, g) === 0 : false; if (a !== undefined) { yn++; if (a === 0) yo++; } if (g >= 0) { const z = pa[q.a] = pa[q.a] || [0, 0]; z[1]++; if (bien) z[0]++; } if (g >= 0 && !bien) l.push(i); if (g < 0 && t.length && t.filter(x => respG(i, x.g) === 0).length <= t.length / 2) l.push(i); }
  const baja = Object.entries(pa).filter(x => x[1][0] < x[1][1]).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])[0];
  return `${mio ? `<h1>${mio.ok} de ${mio.n} aciertos</h1><p>${nomG(g)}: ${del(g).map(x => esc(x.n)).join(", ")}</p>${mio.sub ? `<p class="nota si"><b>Platicar les dio ${s1(mio.sub, "acierto", "aciertos")}</b> que no todos tenían al principio.</p>` : ""}<p>Por tu cuenta, antes de platicar: <b>${yo} de ${yn}</b>.</p>` : "<h1>Resultados de la sala</h1>"}
  ${t.length > 1 || g < 0 ? `<section><h2>${m.mo === "b" ? "Binas" : "Equipos"}</h2>${posiciones(true)}</section>` : ""}
  ${baja ? `<div class="nota"><b>Conviene repasar</b><p>Su tema más bajo fue «${TEMAS[baja[0]].t}».</p><button type="button" class="y" data-tema="${baja[0]}">Estudiarlo</button></div>` : ""}
  ${l.length ? `<section><h2>${g < 0 ? "Las que más costaron" : "Para comentar"}</h2>${l.map(i => { const q = preg(i), p = q.p.split("\n")[0]; return `<details class="fila" style="padding:4px 0"><summary>${esc(p.slice(0, 110))}${p.length > 110 ? "…" : ""}</summary><div class="caso" style="font-size:17px">${caso(q.p)}</div>${opciones(q, orden(i), g < 0 ? null : ef(voto(i, S.u)) ?? null, true)}<p class="s"><b>Dónde leerlo:</b> ${esc(q.fu)}</p></details>`; }).join("")}</section>` : ""}
  <div class="row" style="margin-top:22px">${S.u === m.h ? '<button type="button" class="p" data-a="otraRonda">Otra ronda, mismas personas</button>' : ""}<button type="button" data-a="salirSala">Salir de la sala</button></div>${S.u === m.h ? "" : '<p class="s mut">Si quien creó la sala inicia otra ronda, entrarás en automático.</p>'}`;
}
function relojG() { const r = $("#rg"); if (!r || !S || !S.d) return; const e = S.d.e; if (!e.d || e.f === "c") return r.textContent = ""; const s = Math.max(0, Math.ceil((e.d - RED.ahora()) / 1000)); r.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; r.classList.toggle("poco", s <= 15); }
/* ---------- Botones ---------- */
const mio = (k, v) => { const i = S.d.e.i, x = { ...voto(i, S.u), [k]: v }; return RED.poner(`salas/${S.c}/r/i${i}/${S.u}`, x).catch(() => {}); };
Object.assign(ACC, {
  crearSala: () => conNombre(crear), unir: () => { const c = invitado || ($("#gc").value || "").toUpperCase().replace(/[^A-Z2-9]/g, ""); if (c.length !== 5) { lee(); avisoG = "El código tiene cinco letras o números."; return grupo(); } conNombre(() => { invitado = invitado || ""; return unirse(c).then(() => { if (S) invitado = ""; }); }); },
  noInv: () => { lee(); invitado = ""; avisoG = ""; grupo(); }, volverSala: () => ir("sala"), retomarSala: () => { const c = E.sala.c; E.nom ? unirse(c) : (invitado = c, grupo()); }, olvidarSala: () => { E.sala = null; guardar(); ir(vista); },
  empezarSala: () => fase("a", S.d.m.ini, S.d.m.s), contestarSala: () => { if (elG !== null) mio("a", elG); }, cerrarPreg: () => S.d.e.f === "a" ? cerrarA() : fase("c", S.d.e.i), seguirSala: () => seguirG(),
  razonSala: () => { const t = $("#gz").value.trim(); if (t) { $("#gz").value = borrador = ""; mio("z", t); } }, salirSala: () => { if (S.d && "abc".includes(S.d.e.f) && !confirm("¿Salir de la sala? Tu equipo seguirá sin ti. Puedes volver con el mismo código.")) return; salir(); },
  copiarSala: async () => { const b = document.querySelector("[data-a=copiarSala]"); try { await navigator.clipboard.writeText(liga()); b.textContent = "Enlace copiado"; } catch (e) { prompt("Copia este enlace:", liga()); } },
  otraBina: () => { let g = 0; while (del(g).length) g++; if (g < 20) RED.poner(`salas/${S.c}/p/${S.u}/g`, g); },
  otraRonda: async () => { const ya = ids(), nv = surtir(ya); if (nv.length < 5 || ya.length + nv.length > 600) { alert("Ya usaron casi todas las preguntas de estos temas. Crea una sala nueva para seguir."); return; } const ini = ya.length; await RED.poner(`salas/${S.c}/m`, { ...S.d.m, q: [...ya, ...nv].join(), ini }); fase("a", ini, S.d.m.s); }
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.modo) { if (d.modo === "i") return ir("individual"); lee(); CF.mo = d.modo; avisoG = ""; ir("grupo"); }
  else if (d.cf) { lee(); const [k, v] = d.cf.split(":"), y = scrollY, c = ($("#gc") || {}).value; if (k === "a") CF.a = !v ? [] : CF.a.includes(v) ? CF.a.filter(x => x !== v) : [...CF.a, v]; else CF[k] = k === "mo" ? v : v === "true" ? true : v === "false" ? false : +v; grupo(); if (c) $("#gc").value = c; scrollTo(0, y); }
  else if (d.cg) RED.poner(`salas/${S.c}/p/${S.u}/g`, +d.cg);
  else if (d.ga) { elG = +d.ga; V.querySelectorAll("[data-ga]").forEach(x => x.setAttribute("aria-pressed", x === b)); V.querySelector("[data-a=contestarSala]").disabled = false; }
  else if (d.gb) mio("b", +d.gb);
});
document.addEventListener("keydown", ev => { if (ev.key !== "Enter") return; if (ev.target.id === "gc") ACC.unir(); if (ev.target.id === "gz") ACC.razonSala(); });
PANT.grupo = grupo; PANT.sala = sala;
if (invitado && E.nivel) ir("grupo"); else ir("inicio");
