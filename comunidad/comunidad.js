/* Comunidad: quién está en línea y chat interno, para Tequio y Tlamatini Aula.
   © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez. Todos los derechos reservados.
   - Los mensajes viven en Firebase (proyecto de la cuenta de la Supervisión). El servidor de Tequio solo firma el pase de entrada de cada persona.
   - Las reglas de seguridad están en tequio/servidor/Codigo.gs (COM_REGLAS): cada quien escribe con su propio nombre y lee solo sus salas y sus directos.
   - Tequio: todos se ven en línea entre ellos. Tlamatini Aula: es voluntario; el docente elige si se muestra. Nunca se dice qué está haciendo nadie.
   - Con la pantalla apagada o en otra app, la conexión se cierra al minuto (el plan gratuito de Firebase admite 100 conexiones a la vez). */
(function () {
'use strict';
const V = '10.12.2', SDK = 'https://www.gstatic.com/firebasejs/' + V + '/', DIAS = 180, TOPE = 1000, ULT = 60;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const corto = n => String(n || '').replace(/^(Mtr[oa]\.|Profra?\.|Lic\.|Dra?\.|C\.)\s*/i, '').split(' ').slice(0, 2).join(' ');
const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const I = {
  chat: '<path d="M4 5.5h16v11H9.5L5 20v-3.5H4z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', atras: '<path d="M15 5l-7 7 7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>',
  envia: '<path d="M4 12l16-7-6 16-3-7z"/>', gente: '<circle cx="9" cy="9" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.400 1.600 6 5M16 6.200a3 3 0 010 5.600M17.500 14.400c2 .6 3.200 2.200 3.500 4.600"/>', resp: '<path d="M10 7L4 12l6 5v-3.500c5 0 8 1.500 10 5-.5-6-4-9.500-10-9.500z"/>', cara: '<circle cx="12" cy="12" r="8.5"/><path d="M8.500 14.500c1.800 2.300 5.200 2.300 7 0M9 9.500v.01M15 9.500v.01"/>', salva: '<circle cx="12" cy="12" r="8.700"/><circle cx="12" cy="12" r="3.600"/><path d="M5.900 5.900l3.500 3.500M14.600 14.600l3.500 3.500M18.100 5.900l-3.500 3.500M9.400 14.600l-3.500 3.500"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>',
  stk: '<path d="M5 4h14v9l-6 7H5zM13 20v-7h6"/>',
  borra: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>' };
const REAC = [['like', '👍', 'Me gusta'], ['amor', '❤️', 'Me encanta'], ['aplauso', '👏', 'Aplauso'], ['risa', '😂', 'Me da risa'], ['idea', '💡', 'Buena idea'], ['fuerza', '💪', 'Ánimo']];
/* Stickers: [id, texto, archivo]. Para agregar uno: imagen cuadrada en comunidad/stickers/ y su renglón aquí. No quitar los ya usados (los mensajes guardan su id). */
const STK = [['tlamatini-hola', '¡Hola!'], ['hagamos-tequio', '¡Hagamos tequio!'], ['tlamatini-animo', '¡Ánimo!'], ['juntos-se-puede', 'Juntos se puede'], ['tlamatini-idea', 'A ver, pensemos'], ['paso-a-paso', 'Paso a paso'], ['excelente', '¡Excelente!'], ['gracias', '¡Gracias!'], ['buenos-dias', '¡Buenos días!'], ['buena-idea', '¡Buena idea!'], ['de-acuerdo', 'De acuerdo'], ['buen-trabajo', '¡Buen trabajo!'], ['vamos-juntos', '¡Vamos juntos!'], ['cuente-conmigo', 'Cuente conmigo'], ['me-ayudan', '¿Me ayudan?'], ['cafecito', '¿Un cafecito?'], ['felicidades', '¡Felicidades!'], ['a-descansar', '¡A descansar!']].map(x => [x[0], x[1], x[2] || x[0] + '.svg']);
const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
const stk = id => STK.find(x => x[0] === id);
const ic = k => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

// Dibujo del botón del chat: dos globos rellenos, para que se distinga de los iconos de contorno
const GLOBOS = '<svg viewBox="0 0 28 24" width="27" height="23" aria-hidden="true"><path d="M11.500 1.500h12a3 3 0 013 3v7a3 3 0 01-3 3v3.600l-4-3.600h-8z" fill="currentColor" opacity=".45"/><path d="M4.500 6h12a3 3 0 013 3v6.500a3 3 0 01-3 3H10l-4.500 4v-4h-1a3 3 0 01-3-3V9a3 3 0 013-3z" fill="currentColor" stroke="#F2B04A" stroke-width="1.300"/><g fill="#F2B04A"><circle cx="6.300" cy="12.300" r="1.400"/><circle cx="10.500" cy="12.300" r="1.400"/><circle cx="14.700" cy="12.300" r="1.400"/></g></svg>';

let O = null, B = null, YO = null, SALAS = [], CFG = null;
let pres = { tq: {}, au: {} }, ult = {}, dir = {}, leido = null, fotos = {}, pidio = {};
let estado = 'nada';                 // nada | conectando | lista | apagado | error
let pan = null, vista = { v: 'chats' }, corta = null, msjs = [], reloj = null, borr = {}, error = '', RV = 1, reac = {}, cita = null, menu = '', charola = false, citas = {}, asesores = 0, ay = {}, capt = {}, tema = '', titulo = '';
const TEMAS = [['La plataforma', 'Tengo un problema con la plataforma: '], ['Planeación', 'Necesito apoyo con mi planeación: '], ['Protocolos PPIE', 'Tengo una duda sobre los protocolos del PPIE: '], ['Trámites y permisos', 'Tengo una duda sobre un trámite: '], ['Otro tema', '']];

/* ---------------- Conexión ---------------- */
const js = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('No se pudo cargar el chat. Revise su internet.')); }; document.head.appendChild(s); });
function motorFirebase() {
  let db = null, app = null;
  return {
    async entrar(cfg, pase) {
      if (!window.firebase || !window.firebase.database) { await js(SDK + 'firebase-app-compat.js'); await js(SDK + 'firebase-auth-compat.js'); await js(SDK + 'firebase-database-compat.js'); }
      app = window.firebase.apps.find(a => a.name === 'comunidad') || window.firebase.initializeApp(cfg, 'comunidad');
      await app.auth().setPersistence(window.firebase.auth.Auth.Persistence.NONE);   // el pase no se guarda en el dispositivo
      await app.auth().signInWithCustomToken(pase); db = app.database();
    },
    ahora: () => window.firebase.database.ServerValue.TIMESTAMP,
    id: () => db.ref('m').push().key,
    oir(ruta, cb, no) { const r = db.ref(ruta), f = r.on('value', s => cb(s.val()), e => no && no(e)); return () => r.off('value', f); },
    oirUlt(ruta, n, cb, no) { const r = db.ref(ruta).orderByChild('t').limitToLast(n), f = r.on('value', s => { const l = []; s.forEach(x => { l.push(Object.assign({ id: x.key }, x.val())); }); cb(l); }, e => no && no(e)); return () => r.off('value', f); },
    async leer(ruta) { return (await db.ref(ruta).once('value')).val(); },
    async viejos(ruta, t) { const l = []; (await db.ref(ruta).orderByChild('t').endAt(t).limitToFirst(100).once('value')).forEach(x => { l.push(x.key); }); return l; },
    poner: (ruta, v) => db.ref(ruta).set(v), varios: m => db.ref().update(m),
    presencia(ruta, v) {
      const r = db.ref(ruta), c = db.ref('.info/connected'); let si = false;
      const pon = () => { r.onDisconnect().remove().catch(() => {}); r.set(v()).catch(() => {}); };   // primero la salida, luego la entrada: van en orden
      const f = c.on('value', s => { si = s.val() === true; if (si) pon(); });
      const g = r.on('value', s => { if (si && !s.exists()) pon(); }, () => {});   // si cerró otra pestaña con la misma cuenta, sigue en línea aquí
      return () => { si = false; c.off('value', f); r.off('value', g); r.onDisconnect().cancel().catch(() => {}); return r.remove().catch(() => {}); };
    },
    soltar: () => db && db.goOffline(), retomar: () => db && db.goOnline()
  };
}

/* ---------------- Entrar, mostrarse, salir ---------------- */
let quitaPres = null, oye = [];
const vol = () => O.app !== 'tequio';   // en Tlamatini y Tlamatini Aula, entrar es voluntario
const dentro = () => uso().entro || uso().ayuda;   // ayuda: solo pidió ayuda, sin entrar al chat ni aparecer en línea
const esMt = () => !!(YO && YO.mt);
const uso = () => vol() ? Object.assign({ entro: false, visible: true, ayuda: false }, LS('cmu-aula') || {}) : { entro: true, visible: true };
async function entrar() {
  if (estado === 'conectando' || estado === 'lista') return;
  estado = 'conectando'; error = ''; pintar();
  try {
    const r = await O.pedir(); YO = r.yo; if (O.alSaber) O.alSaber(YO);
    if (!r.activo) { estado = 'apagado'; pintar(); return; }
    CFG = r.cfg; RV = r.reglas || 1; SALAS = r.salas || []; B = r.motor || motorFirebase();
    await B.entrar(CFG, r.pase); estado = 'lista'; escuchar(); pintar();
  } catch (e) { estado = 'error'; error = e && e.message || 'No se pudo entrar.'; pintar(); }
}
const puedeTq = () => !!(YO && YO.tq);
function escuchar() {
  soltarOidos(); const mal = () => {};
  if (YO.mini) { fotos[YO.uid] = YO.mini; B.leer('f/' + YO.uid).then(v => { if (v !== YO.mini) return B.poner('f/' + YO.uid, YO.mini); }).catch(mal); }
  mostrarse();
  if (RV > 2) {
    oye.push(B.oir('p/as', v => { asesores = Object.keys(v || {}).filter(u => u !== YO.uid).length; pintar(); }, mal));
    if (esMt()) { oye.push(B.presencia('p/as/' + YO.uid, () => B.ahora())); oye.push(B.oir('ay', v => { const antes = ay; ay = v || {}; llaman(antes); pintar(); }, mal)); }
    else oye.push(B.oir('ay/' + YO.uid, v => { ay = v ? { [YO.uid]: v } : {}; pintar(); }, mal));
  }
  oye.push(B.oir('r/' + YO.uid, v => { leido = v || {}; pintar(); }, mal));
  if (!uso().entro) return;
  if (puedeTq()) oye.push(B.oir('p/tq', v => { pres.tq = v || {}; pintar(); }, mal));
  oye.push(B.oir('p/au', v => { pres.au = v || {}; pintar(); }, mal));
  SALAS.forEach(s => oye.push(B.oir('s/' + s.id, v => { ult[s.id] = v; pintar(); }, mal)));
  oye.push(B.oir('i/' + YO.uid, v => { dir = v || {}; pintar(); }, mal));
  limpiar();
}
// A la Mesa Técnica: avisar en la computadora cuando alguien pide ayuda y Tequio está en otra pestaña
function llaman(antes) {
  const n = porAtender().filter(u => !antes[u] || antes[u].t !== ay[u].t);
  if (document.visibilityState === 'visible' || !n.length) return; if (!titulo) titulo = document.title; document.title = '(' + porAtender().length + ') Piden ayuda';
  try { if (window.Notification && Notification.permission === 'granted') { const x = ay[n[0]], a = new Notification('Piden ayuda en Tequio', { body: x.n + (x.d ? ' · ' + x.d : ''), tag: 'ayuda' }); a.onclick = () => { window.focus(); a.close(); ayuda(n[0]); }; } } catch (e) {}
}
const porAtender = () => Object.keys(ay).filter(u => u !== YO.uid && ay[u].h !== 'r' && ay[u].u === u);   // quien pidió y nadie le ha contestado
function soltarOidos() { oye.forEach(f => f()); oye = []; }
function mostrarse() {
  if (quitaPres) { quitaPres(); quitaPres = null; }
  if (!uso().visible || !uso().entro) return;
  // quien usa Tequio sale en la lista de Tequio, aunque abra Tlamatini Aula con ese enlace
  quitaPres = B.presencia((puedeTq() ? 'p/tq/' : 'p/au/') + YO.uid, () => ({ n: YO.n, c: YO.c || '', e: YO.esc || '', t: B.ahora() }));
}
async function salir() { try { if (quitaPres) await quitaPres(); quitaPres = null; await B.poner('f/' + YO.uid, null); } catch (e) {} soltarOidos(); if (corta) corta(); corta = null; B.soltar(); estado = 'nada'; pres = { tq: {}, au: {} }; }
// Los mensajes se conservan 180 días: la Supervisión limpia las salas y cada quien sus directos
async function limpiar() {
  const k = 'cmu-limpia', h = new Date().toISOString().slice(0, 10); if (LS(k) === h) return; LS(k, h);
  const t = Date.now() - DIAS * 864e5, rutas = (YO.ad ? SALAS.map(s => 'm/' + s.id).concat(Object.keys(await B.leer('ay').catch(() => null) || {}).map(u => 'm/ay-' + u)) : []).concat(Object.keys(await B.leer('i/' + YO.uid).catch(() => null) || {}).map(p => 'd/' + p));
  for (const r of rutas) try { const l = await B.viejos(r, t); if (l.length) { const m = {}; l.forEach(x => { m[r + '/' + x] = null; if (RV > 1) m['e/' + r + '/' + x] = null; if (/^m\/ay-/.test(r)) m[r.replace('m/', 'g/') + '/' + x] = null; }); await B.varios(m); } } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (estado !== 'lista') return; clearTimeout(reloj);
  if (document.visibilityState === 'visible' && titulo) { document.title = titulo; titulo = ''; }
  if (document.visibilityState === 'hidden' && esMt()) return;   // la Mesa Técnica sigue conectada para enterarse si piden ayuda
  if (document.visibilityState === 'hidden') reloj = setTimeout(() => { reloj = 0; B.soltar(); }, 60000); else { B.retomar(); if (pan) marcar(); } });

/* ---------------- Datos ---------------- */
function enLinea() {
  const l = [], ya = {}, a = (o, g) => Object.keys(o || {}).forEach(u => { if (ya[u] || !o[u]) return; ya[u] = 1; l.push({ uid: u, n: o[u].n, c: o[u].c, e: o[u].e, g }); });
  if (puedeTq()) a(pres.tq, 'tq'); a(pres.au, 'au');
  return l.sort((x, y) => (y.uid === YO.uid) - (x.uid === YO.uid) || String(corto(x.n)).localeCompare(corto(y.n), 'es'));
}
const estaEn = u => !!(pres.tq[u] || pres.au[u]);
const nuevoEn = (id, o) => !!(o && leido && o.u !== YO.uid && o.t > (leido[id] || 0));
const sinLeer = () => estado !== 'lista' || !leido ? 0 : SALAS.filter(s => nuevoEn(s.id, ult[s.id])).length + Object.keys(dir).filter(p => nuevoEn(p, dir[p])).length;
const sinAyuda = () => estado !== 'lista' || !leido ? 0 : esMt() ? porAtender().length : nuevoEn('ay-' + YO.uid, ay[YO.uid]) ? 1 : 0;
const par = u => [YO.uid, u].sort().join('_');
function foto(u) { if (fotos[u] === undefined && !pidio[u] && B && estado === 'lista') { pidio[u] = 1; B.leer('f/' + u).then(v => { fotos[u] = v || ''; if (v) pintar(); }).catch(() => { fotos[u] = ''; }); } return fotos[u] || ''; }
const COL = ['#24427A', '#A64B2A', '#2E7D4F', '#7A4A8C', '#8A6414', '#1F6F78'];
function av(u, n, px, punto) {
  const f = foto(u), i = corto(n).split(' ').map(x => x[0] || '').join('').toUpperCase(), c = COL[[...String(u)].reduce((a, x) => a + x.charCodeAt(0), 0) % COL.length];
  return `<span class="cmu-av" style="width:${px}px;height:${px}px;font-size:${Math.round(px * .38)}px;background-color:${c}">${f && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(f) ? `<img src="${f}" alt="">` : esc(i)}${punto ? '<i></i>' : ''}</span>`;
}
const DIA = 864e5, hora = t => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
function dia(t) { const d = new Date(t), h = new Date(), k = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), n = Math.round((k(h) - k(d)) / DIA); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); }
const ligas = t => esc(t).replace(/https:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`).replace(/\n/g, '<br>');

/* ---------------- Botones de la barra ---------------- */
function barra() {
  const l = estado === 'lista' ? enLinea() : [], n = sinLeer(), ja = sinAyuda(), ver = l.filter(x => x.uid !== YO.uid);
  document.querySelectorAll('[data-cmu-barra]').forEach(el => {
    const h = (ver.length ? `<button type="button" class="cmu-pila" data-com="linea" title="En línea" aria-label="${ver.length} ${ver.length === 1 ? 'persona' : 'personas'} en línea">${ver.slice(0, 4).map(x => av(x.uid, x.n, 30)).join('')}${ver.length > 4 ? `<span class="cmu-av cmu-n">+${ver.length - 4}</span>` : ''}</button>` : '')
      + (!O || estado === 'apagado' || (esMt() && !ja) ? '' : `<button type="button" class="cmu-ch" data-com="ayuda" title="${esMt() ? 'Piden ayuda' : 'Pedir ayuda a la Supervisión'}" aria-label="${esMt() ? ja + ' piden ayuda' : 'Pedir ayuda a la Supervisión' + (ja ? ', ya le contestaron' : '')}">${ic('salva')}${ja ? `<b>${ja}</b>` : ''}</button>`)
      + (!O || estado === 'apagado' ? '' : `<button type="button" class="cmu-ch cmu-chat${n ? ' nuevo' : ''}" data-com="chats" title="Chat de la zona" aria-label="Chat${n ? ', ' + n + ' con mensajes nuevos' : ''}">${GLOBOS}<em>Chat</em>${n ? `<b>${n}</b>` : ver.length ? `<u>${ver.length}</u>` : ''}</button>`);
    if (el.dataset.h === h) return; el.dataset.h = h; el.innerHTML = h;
    el.querySelectorAll('[data-com]').forEach(b => { b.onclick = () => b.dataset.com === 'ayuda' && !esMt() ? ayuda() : abrir({ v: b.dataset.com === 'ayuda' ? 'chats' : b.dataset.com }); });
  });
  document.querySelectorAll('[data-cmu-yo]').forEach(el => { const n = YO ? YO.n : el.dataset.n || '', px = +el.dataset.px || 34, m = YO && YO.mini || el.dataset.mini || ''; if (YO || m) fotos.__yo = m;
    const h = `<button type="button" class="cmu-yo" title="Mi perfil" aria-label="Mi perfil: ${esc(n)}">${av('__yo', n, px, estado === 'lista' && uso().visible)}</button>`; if (el.dataset.h === h) return; el.dataset.h = h; el.innerHTML = h; el.firstChild.onclick = () => !O ? 0 : O.perfil ? O.perfil() : abrir({ v: 'yo' }); });
}
let cola = 0;
function pintar() { if (cola) return; cola = 1; Promise.resolve().then(() => { cola = 0; barra(); if (pan) panel(); }); }

/* ---------------- Panel ---------------- */
// Pedir ayuda: abre la conversación de esa persona con la Supervisión y la Mesa Técnica (u: solo para la Mesa, a quién atiende)
function ayuda(u, tx) {
  if (!dentro() || estado !== 'lista') return abrir({ v: 'pide', tx });
  if (RV < 3) return abrir({ v: 'chats' });
  const x = u || YO.uid; if (tx) borr['ay-' + x] = tx; tema = ''; abrir({ v: 'sala', id: 'ay-' + x, ay: x });
}
function abrir(v) {
  vista = v; cita = null; menu = ''; charola = false; reac = {}; if (!pan) { pan = document.createElement('section'); pan.id = 'comPan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Comunidad'); document.body.appendChild(pan); document.addEventListener('keydown', tecla); }
  pan.dataset.k = ''; if (v.v !== 'sala' && corta) { corta(); corta = null; }
  if (v.v === 'sala') oirSala(); if (dentro() && (estado === 'nada' || estado === 'error')) entrar(); panel();
}
function cerrar() { if (corta) corta(); corta = null; if (pan) pan.remove(); pan = null; document.removeEventListener('keydown', tecla); }
function tecla(e) { if (e.key === 'Escape') cerrar(); }
function oirSala() { if (corta) corta(); msjs = null; const s = vista; const pon = l => { if (vista !== s) return; msjs = l; marcar(); panel(); };
  if (estado !== 'lista') return; const a = B.oirUlt(ruta(s), ULT, pon, () => pon([]));
  const b = RV > 1 ? B.oir('e/' + ruta(s), v => { if (vista !== s) return; reac = v || {}; panel(); }, () => {}) : () => {}; corta = () => { a(); b(); }; }
const ruta = s => s.p ? 'd/' + s.p : 'm/' + s.id;
function marcar() { if (!pan || vista.v !== 'sala' || document.visibilityState !== 'visible' || !msjs || !msjs.length) return; const k = vista.p || vista.id, u = msjs[msjs.length - 1], x = vista.ay && ay[vista.ay], t = Math.max(u.t, x && x.t || 0); if (leido && t > (leido[k] || 0) && (u.u !== YO.uid || x && x.u !== YO.uid)) { leido[k] = t; B.poner('r/' + YO.uid + '/' + k, t).catch(() => {}); } }
const cab = (t, d, at) => `<header class="cmu-cab">${at ? `<button type="button" class="cmu-ib" data-ir="${at}" aria-label="Regresar">${ic('atras')}</button>` : ''}<div><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div><button type="button" class="cmu-ib" data-x aria-label="Cerrar">${ic('x')}</button></header>`;
const pest = () => `<nav class="cmu-pest"><button type="button" data-ir="chats" aria-current="${vista.v === 'chats'}">Conversaciones</button><button type="button" data-ir="linea" aria-current="${vista.v === 'linea'}">En línea (${enLinea().length})</button></nav>`;
function panel() {
  let h; const u = uso();
  if (vista.v === 'pide' && estado === 'lista') { const tx = vista.tx; vista = { v: 'chats' }; Promise.resolve().then(() => ayuda(null, tx)); return; }
  if (vista.v === 'pide' && !dentro()) h = cab('Pedir ayuda') + `<div class="cmu-cu cmu-inv"><h3>La Supervisión le ayuda</h3><p>Si algo de la plataforma no le funciona, o tiene una duda de cualquier otro tema, escríbalo aquí. Le contestan la Supervisión o la Mesa Técnica.</p>
      <p class="cmu-nota">Es una conversación <b>privada</b>: solo la leen usted, la Supervisión y la Mesa Técnica, con su nombre, su escuela y su foto. No entra al chat de la zona ni aparece en línea.</p><button type="button" class="cmu-b" id="comAy">Escribir a la Supervisión</button><button type="button" class="cmu-b sec" data-x>Ahora no</button></div>`;
  else if (!u.entro && !vista.ay && vista.v !== 'pide') h = cab('Comunidad') + `<div class="cmu-cu cmu-inv"><h3>Platique con sus compañeros de la zona</h3><p>Entrar es <b>voluntario</b>. Si entra, sus compañeros verán su <b>nombre, su función, su escuela y su foto de perfil</b> junto a lo que escriba.</p>
      <label class="cmu-op"><input type="checkbox" id="comVis" checked><span><b>Mostrar cuando estoy en línea</b><small>Verán su foto mientras tenga abierta la app. Lo puede cambiar cuando quiera.</small></span></label>
      <p class="cmu-nota">Nadie ve qué está haciendo: sus planeaciones, su grupo y sus notas siguen siendo solo suyos.</p><p class="cmu-nota">El chat lo administra la Supervisión, y en la sala de la zona también participan las direcciones y la Mesa Técnica. Para asuntos personales o delicados use otro medio.</p><button type="button" class="cmu-b" id="comSi">Entrar</button><button type="button" class="cmu-b sec" data-ayu>Solo necesito ayuda</button><button type="button" class="cmu-b sec" data-x>Ahora no</button></div>`;
  else if (estado === 'apagado') h = cab('Comunidad') + '<div class="cmu-cu cmu-vac">La Supervisión todavía no activa el chat. Muy pronto estará disponible.</div>';
  else if (estado === 'error') h = cab('Comunidad') + `<div class="cmu-cu cmu-vac">${esc(error)}<br><button type="button" class="cmu-b" id="comRe">Intentar de nuevo</button></div>`;
  else if (estado !== 'lista') h = cab('Comunidad') + '<div class="cmu-cu cmu-vac">Entrando…</div>';
  else if (vista.v === 'linea') h = cab('Comunidad') + pest() + `<div class="cmu-cu">${gente()}</div>`;
  else if (vista.v === 'yo') h = cab('Mi perfil', '', 'chats') + perfil();
  else if (vista.v === 'sala') return sala();
  else h = cab('Comunidad') + pest() + `<div class="cmu-cu">${chats()}</div>`;
  if (pan.dataset.k === h) return; pan.dataset.k = h; const y = (pan.querySelector('.cmu-cu') || {}).scrollTop || 0; pan.innerHTML = h; const c = pan.querySelector('.cmu-cu'); if (c) c.scrollTop = y; ligar();
}
function gente() {
  const l = enLinea(), g = (t, x) => x.length ? `<h4>${t} · ${x.length}</h4>${x.map(p => `<button type="button" class="cmu-f" ${p.uid === YO.uid ? 'data-ir="yo"' : `data-dm="${p.uid}" data-n="${esc(p.n)}"`}>${av(p.uid, p.n, 42, true)}<span><b>${esc(p.n)}${p.uid === YO.uid ? ' (usted)' : ''}</b><small>${esc([p.c, p.e].filter(Boolean).join(' · '))}</small></span></button>`).join('')}` : '';
  return (g('En Tequio', l.filter(x => x.g === 'tq')) + g('En Tlamatini', l.filter(x => x.g === 'au')) || '<div class="cmu-vac">Por ahora no hay nadie más en línea.</div>')
    + `<p class="cmu-nota">${O.app === 'tequio' ? 'En Tlamatini solo aparecen los docentes que eligieron mostrarse. ' : 'Aparecen los compañeros que eligieron mostrarse. '}Toque a una persona para escribirle.</p>`;
}
// Quienes piden ayuda, para la Mesa Técnica; o el acceso a pedirla, para los demás
function ayudas(f) {
  if (RV < 3) return '';
  if (!esMt()) { const x = ay[YO.uid]; return `<button type="button" class="cmu-f cmu-pa${nuevoEn('ay-' + YO.uid, x) ? ' nuevo' : ''}" data-ayu><span class="cmu-av cmu-sala">${ic('salva')}</span><span><b>Pedir ayuda a la Supervisión</b><small>${x && x.h !== 'r' ? (x.u === YO.uid ? 'Ya se envió. En cuanto puedan le contestan.' : 'Le contestaron. Toque para ver.') : 'La plataforma o cualquier otro tema'}</small></span></button>`; }
  const l = Object.keys(ay).filter(u => u !== YO.uid).sort((a, b) => (ay[b].u === b) - (ay[a].u === a) || ay[b].t - ay[a].t), ab = l.filter(u => ay[u].h !== 'r'), re = l.filter(u => ay[u].h === 'r');
  const fi = u => f('ay-' + u, `data-ay="${u}"`, ay[u].n, ay[u].h === 'r' ? 'Resuelto' : ay[u].u === u ? 'Espera respuesta' + (ay[u].d ? ' · ' + ay[u].d : '') : 'En atención', ay[u].h !== 'r' && ay[u].u === u ? Object.assign({ nv: 1 }, ay[u]) : { t: ay[u].t, u: YO.uid }, av(u, ay[u].n, 42, estaEn(u)));
  return `<h4>Piden ayuda${ab.length ? ' · ' + ab.length : ''}</h4>${ab.map(fi).join('') || '<p class="cmu-nota">Nadie espera respuesta.</p>'}${re.length ? `<details class="cmu-re"><summary>Resueltas (${re.length})</summary>${re.map(fi).join('')}</details>` : ''}${window.Notification && Notification.permission === 'default' ? '<button type="button" class="cmu-lk" id="comAvi">Avisarme en este equipo cuando pidan ayuda</button>' : ''}`;
}
function chats() {
  const f = (k, at, t, d, o, a) => `<button type="button" class="cmu-f${nuevoEn(k, o) || o && o.nv ? ' nuevo' : ''}" ${at}>${a}<span><b>${esc(t)}</b><small>${esc(d)}</small></span>${o && o.t ? `<time>${dia(o.t) === 'Hoy' ? hora(o.t) : dia(o.t) === 'Ayer' ? 'Ayer' : new Date(o.t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</time>` : ''}</button>`;
  const D = Object.keys(dir).map(p => Object.assign({ p }, dir[p])).sort((a, b) => b.t - a.t);
  return `${ayudas(f)}<h4>Salas</h4>${SALAS.map(s => f(s.id, `data-sala="${esc(s.id)}"`, s.t, s.d, ult[s.id], `<span class="cmu-av cmu-sala">${ic('gente')}</span>`)).join('')}
    <h4>Mensajes directos</h4>${D.map(x => f(x.p, `data-dm="${esc(x.o)}" data-n="${esc(x.n)}"`, x.n, nuevoEn(x.p, x) ? 'Mensaje nuevo' : x.u === YO.uid ? 'Usted escribió' : 'Conversación', x, av(x.o, x.n, 42, estaEn(x.o)))).join('') || '<p class="cmu-nota">Para escribirle a alguien, tóquelo en «En línea» o en un mensaje de una sala.</p>'}
    ${vol() ? `<button type="button" class="cmu-lk" data-ir="yo">Mi perfil y qué se muestra de mí</button>` : ''}`;
}
function perfil() { const u = uso(); return `<div class="cmu-cu cmu-inv"><div class="cmu-pf">${av(YO.uid, YO.n, 96)}<b>${esc(YO.n)}</b><small>${esc([YO.c, YO.esc].filter(Boolean).join(' · '))}</small></div>
  ${O.cambiarFoto ? `<button type="button" class="cmu-b sec" id="comFo">${YO.mini ? 'Cambiar mi foto' : 'Subir mi foto'}</button>` : ''}
  ${vol() ? `<label class="cmu-op"><input type="checkbox" id="comVis2" ${u.visible ? 'checked' : ''}><span><b>Mostrar cuando estoy en línea</b><small>Si lo quita, puede usar el chat sin aparecer en la lista.</small></span></label><button type="button" class="cmu-lk" id="comNo">Salir de la comunidad</button>` : ''}</div>`; }
function sala() {
  const s = vista, S = s.p ? { t: s.n, d: estaEn(s.o) ? 'En línea' : 'Mensaje directo' } : s.ay ? (esMt() && s.ay !== YO.uid ? { t: (ay[s.ay] || {}).n || 'Ayuda', d: [(ay[s.ay] || {}).c, (ay[s.ay] || {}).e].filter(Boolean).join(' · ') } : { t: 'Ayuda de la Supervisión', d: asesores ? 'Hay alguien en línea para atenderle' : 'Le contestan en cuanto se conecten' }) : SALAS.find(x => x.id === s.id) || { t: '', d: '' };
  if (pan.dataset.k !== 'sala|' + (s.p || s.id)) {
    pan.dataset.k = 'sala|' + (s.p || s.id);
    pan.innerHTML = `<div data-cab></div><div data-ayb></div><div class="cmu-ms" aria-live="polite"></div><div data-cita></div><div data-stk></div><form class="cmu-es">${RV > 1 ? `<button type="button" class="cmu-ib cmu-bs" aria-label="Stickers" title="Stickers">${ic('stk')}</button>` : ''}${s.ay ? `<label class="cmu-ib cmu-bs cmu-cam" title="Mandar una captura de pantalla"><input type="file" accept="image/*" aria-label="Mandar una captura de pantalla">${ic('cam')}</label>` : ''}<textarea rows="1" maxlength="${TOPE}" placeholder="Escriba un mensaje" aria-label="Mensaje"></textarea><button class="cmu-en" aria-label="Enviar">${ic('envia')}</button></form>
      <p class="cmu-pie">${s.p ? 'Solo lo leen ustedes dos dentro de la app.' : s.ay ? 'Lo leen quien pide ayuda, la Supervisión y la Mesa Técnica.' : 'Lo leen todos los de esta sala.'} No ${s.ay ? 'mande' : 'escriba'} datos de alumnos.</p>`;
    const fi = pan.querySelector('.cmu-cam input'); if (fi) fi.onchange = () => { const f = fi.files[0]; fi.value = ''; if (f) mandaCaptura(f); };
    const t = pan.querySelector('textarea'), k = s.p || s.id; t.value = borr[k] || ''; t.oninput = () => { borr[k] = t.value; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; };
    t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !/Mobi|Android/i.test(navigator.userAgent)) { e.preventDefault(); enviar(t); } };
    const bs = pan.querySelector('button.cmu-bs'); if (bs) bs.onclick = () => { charola = !charola; panel(); };
    pan.querySelector('form').onsubmit = e => { e.preventDefault(); enviar(t); }; if (innerWidth > 700) t.focus();
  }
  const c = pan.querySelector('[data-cab]'), hc = cab(esc(S.t), esc(S.d), 'chats'); if (c.dataset.h !== hc) { c.dataset.h = hc; c.innerHTML = hc; ligar(c); }
  if (s.ay) { const x = ay[s.ay], b = pan.querySelector('[data-ayb]'), yoP = s.ay === YO.uid;
    const hb = x ? `<div class="cmu-ay"><span>${x.h === 'r' ? 'Resuelto' : x.u === s.ay ? (yoP ? 'Enviado a la Supervisión' : 'Espera respuesta') : 'En atención'}${!yoP && x.d ? `<small>Estaba en: ${esc(x.d)}</small>` : ''}</span>${x.h === 'r' ? (yoP ? '' : '<button type="button" data-ayh="a">Reabrir</button>') : '<button type="button" data-ayh="r">Ya quedó resuelto</button>'}</div>` : msjs && !msjs.length && yoP ? `<div class="cmu-te"><b>¿En qué le ayudamos?</b><div>${TEMAS.map((t, i) => `<button type="button" data-tm="${i}" aria-pressed="${tema === t[0]}">${t[0]}</button>`).join('')}</div>${O.donde ? '<small>Junto con su mensaje se envía en qué parte de la app estaba y qué equipo usa, para ayudarle más rápido.</small>' : ''}</div>` : '';
    if ((b.dataset.h || '') !== hb) { b.dataset.h = hb; b.innerHTML = hb; ligar(b); } }
  const ci = pan.querySelector('[data-cita]'), hi = cita ? `<div class="cmu-ct"><span><b>Responde a ${esc(cita.u === YO.uid ? 'usted' : cita.n)}</b>${esc(cita.x.slice(0, 90))}</span><button type="button" class="cmu-ib" data-nocita aria-label="Quitar respuesta">${ic('x')}</button></div>` : '';
  if (ci.dataset.h !== hi) { ci.dataset.h = hi; ci.innerHTML = hi; ligar(ci); }
  const cs = pan.querySelector('[data-stk]'), hs = charola ? `<div class="cmu-sk">${STK.map(x => `<button type="button" data-stkr="${x[0]}" aria-label="${esc(x[1])}"><img src="${BASE}stickers/${x[2]}" alt="" loading="lazy"></button>`).join('')}</div>` : '';
  if ((cs.dataset.h || '') !== hs) { cs.dataset.h = hs; cs.innerHTML = hs; ligar(cs); }
  const m = pan.querySelector('.cmu-ms'); let d = '', de = '';
  const h = msjs === null ? '<div class="cmu-vac">Cargando…</div>' : !msjs.length ? `<div class="cmu-vac">${s.ay ? 'Cuente qué pasó. También puede mandar una captura de pantalla con la cámara.' : 'Todavía no hay mensajes. Escriba el primero.'}</div>` : msjs.map(x => { const nd = dia(x.t), mio = x.u === YO.uid, jun = nd === d && de === x.u; let o = nd !== d ? `<div class="cmu-d">${nd}</div>` : ''; d = nd; de = x.u;
    return o + `<div class="cmu-m${mio ? ' mio' : ''}${jun ? ' jun' : ''}">${mio || s.p ? '' : jun ? '<span class="cmu-hu"></span>' : `<button type="button" class="cmu-ab" data-dm="${x.u}" data-n="${esc(x.n)}" aria-label="Escribirle a ${esc(x.n)}">${av(x.u, x.n, 32, estaEn(x.u))}</button>`}<div class="cmu-g">${mio || s.p || jun ? '' : `<b>${esc(x.n)}</b>${x.e && !s.ay && s.id !== 'tequio' && !/^esc-/.test(s.id) ? `<small>${esc(x.e)}</small>` : ''}`}${citada(x)}${cuerpo(x)}<time>${hora(x.t)}</time>${RV > 1 ? `<button type="button" class="cmu-bo" data-rs="${x.id}" aria-label="Responder" title="Responder">${ic('resp')}</button><button type="button" class="cmu-bo" data-mn="${x.id}" aria-label="Reaccionar" title="Reaccionar">${ic('cara')}</button>` : ''}${mio || (YO.ad && !s.p) ? `<button type="button" class="cmu-bo" data-bo="${x.id}" aria-label="Borrar mensaje">${ic('borra')}</button>` : ''}${menu === '-' + x.id ? `<div class="cmu-bq">¿Borrar para todos?<button type="button" data-bsi="${x.id}">Sí, borrar</button><button type="button" data-bno>No</button></div>` : ''}${menu === x.id ? `<div class="cmu-rp">${REAC.map(r => `<button type="button" data-re="${r[0]}" data-id="${x.id}" aria-label="${r[2]}" title="${r[2]}">${r[1]}</button>`).join('')}</div>` : ''}${reacs(x)}</div></div>`; }).join('');
  if (m.dataset.h === h) return; const abajo = !m.dataset.h || m.scrollHeight - m.scrollTop - m.clientHeight < 90; m.dataset.h = h; m.innerHTML = h; ligar(m); if (abajo) m.scrollTop = m.scrollHeight;
}
const cuerpo = x => { const s = x.k && stk(x.k); return s ? `<img class="cmu-stk" src="${BASE}stickers/${s[2]}" alt="${esc(s[1])}">` : x.f ? captura(x) : `<p>${ligas(x.x)}</p>`; };
// A qué mensaje responde: solo se guarda cuál es; si lo borraron, su texto ya no aparece
function citada(x) {
  if (!x.r) return ''; const o = (msjs || []).find(m => m.id === x.r) || citas[x.r];
  if (o === undefined) { citas[x.r] = null; B.leer(ruta(vista) + '/' + x.r).then(v => { citas[x.r] = v || false; panel(); }).catch(() => {}); }
  return `<div class="cmu-qt">${o ? `<b>${esc(o.u === YO.uid ? 'Usted' : o.n)}</b>${esc(String(o.x).slice(0, 90))}` : o === false ? 'Mensaje borrado' : '…'}</div>`;
}
function reacs(x) {
  const r = reac[x.id]; if (!r) return ''; const n = {}; Object.values(r).forEach(k => { n[k] = (n[k] || 0) + 1; });
  return `<div class="cmu-rs">${REAC.filter(k => n[k[0]]).map(k => `<button type="button" data-re="${k[0]}" data-id="${x.id}" aria-pressed="${r[YO.uid] === k[0]}" aria-label="${k[2]}: ${n[k[0]]}">${k[1]} ${n[k[0]]}</button>`).join('')}</div>`;
}
// Captura de pantalla: solo en la ayuda; se guarda aparte y se borra junto con el mensaje
function captura(x) {
  const k = vista.id + '/' + x.id; if (capt[k] === undefined) { capt[k] = ''; B.leer('g/' + k).then(v => { capt[k] = v || false; panel(); }).catch(() => { capt[k] = false; panel(); }); }
  const v = capt[k]; return v && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v) ? `<button type="button" class="cmu-cp" data-cp="${esc(k)}" aria-label="Ver la captura en grande"><img src="${v}" alt="Captura de pantalla"></button>` : `<p>${v === false ? 'No se pudo abrir la captura.' : 'Cargando captura…'}</p>`;
}
async function mandaCaptura(f) {
  let u = ''; try {
    const i = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo abrir esa imagen.')); i.src = u = URL.createObjectURL(f); });
    let q = .7, l = 1280, d = ''; do { const e = Math.min(1, l / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', q); q -= .1; l -= 160; } while (d.length > 380000 && q > .25);
    if (pan) await enviar(pan.querySelector('textarea'), null, d);
  } catch (e) { avisa(e.message || 'No se pudo mandar la captura.'); } finally { if (u) URL.revokeObjectURL(u); }
}
const equipo = () => { const a = navigator.userAgent; return /iPhone|iPad/.test(a) ? 'iPhone o iPad' : /Android/.test(a) ? 'celular o tableta Android' : /Windows/.test(a) ? 'computadora Windows' : /Mac/.test(a) ? 'computadora Mac' : 'computadora'; };
let ultimo = 0;
async function enviar(t, sk, cap) {
  const x = cap ? 'Captura de pantalla' : sk ? sk[1] : t.value.trim().slice(0, TOPE), s = vista, ct = cita; if (!x || estado !== 'lista' || Date.now() - ultimo < 600) return; ultimo = Date.now();
  const id = B.id(), a = B.ahora(), m = { u: YO.uid, n: YO.n, e: YO.esc || '', x, t: a }, w = {}, k = s.p || s.id; if (!m.e) delete m.e; if (sk) m.k = sk[0]; if (ct) m.r = ct.id; if (cap) { m.f = true; w['g/' + s.id + '/' + id] = cap; capt[s.id + '/' + id] = cap; }
  if (s.p) { w['d/' + s.p + '/' + id] = m; w['i/' + YO.uid + '/' + s.p] = { o: s.o, n: s.n, t: a, u: YO.uid }; w['i/' + s.o + '/' + s.p] = { o: YO.uid, n: YO.n, t: a, u: YO.uid }; }
  else if (s.ay) {
    const v = ay[s.ay] || {}, mia = s.ay === YO.uid; w['m/' + s.id + '/' + id] = m;
    const o = { n: mia ? YO.n : v.n, c: mia ? YO.c || '' : v.c || '', e: mia ? YO.esc || '' : v.e || '', d: v.d || '', t: a, u: YO.uid, h: 'a' };
    if (mia && (!v.t || v.h === 'r')) o.d = [tema, O.donde ? O.donde() : '', equipo()].filter(Boolean).join(' · ').slice(0, 160);
    w['ay/' + s.ay] = o; tema = '';
  } else { w['m/' + s.id + '/' + id] = m; w['s/' + s.id] = { t: a, u: YO.uid }; }
  if (!sk && !cap) { t.value = ''; borr[k] = ''; t.style.height = 'auto'; } cita = null; charola = false; panel();
  try { await B.varios(w); } catch (e) { if (!sk && !cap) { if (!t.value) t.value = x; borr[k] = x; } avisa('No se pudo enviar. Revise su internet e intente de nuevo.'); }
}
function avisa(t) { const c = pan && pan.querySelector('.cmu-pie'); if (!c) return; const a = c.textContent; c.textContent = t; c.classList.add('mal'); setTimeout(() => { c.textContent = a; c.classList.remove('mal'); }, 5000); }
function dm(u, n) { if (u === YO.uid) return; abrir({ v: 'sala', p: par(u), o: u, n }); }
function ligar(r) {
  r = r || pan; const q = (s, f) => r.querySelectorAll(s).forEach(b => { b.onclick = () => f(b); }), id = (i, f) => { const b = r.querySelector('#' + i); if (b) b.onclick = f; };
  q('[data-x]', cerrar); q('[data-ir]', b => abrir({ v: b.dataset.ir })); q('[data-sala]', b => abrir({ v: 'sala', id: b.dataset.sala })); q('[data-dm]', b => dm(b.dataset.dm, b.dataset.n));
  q('[data-bo]', b => { menu = menu === '-' + b.dataset.bo ? '' : '-' + b.dataset.bo; panel(); }); q('[data-bno]', () => { menu = ''; panel(); });
  q('[data-bsi]', b => { menu = ''; B.varios(Object.assign({ [ruta(vista) + '/' + b.dataset.bsi]: null }, RV > 1 ? { ['e/' + ruta(vista) + '/' + b.dataset.bsi]: null } : {}, vista.ay ? { ['g/' + vista.id + '/' + b.dataset.bsi]: null } : {})).catch(() => avisa('No se pudo borrar.')); });
  q('[data-ayu]', () => ayuda()); q('[data-ay]', b => ayuda(b.dataset.ay));
  q('[data-tm]', b => { const x = TEMAS[+b.dataset.tm], t = pan.querySelector('textarea'); if (!t.value.trim() || TEMAS.some(y => y[1] && y[1] === t.value)) t.value = borr[vista.id] = x[1]; tema = x[0]; panel(); t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.oninput(); });
  q('[data-ayh]', b => { const x = Object.assign({}, ay[vista.ay], { h: b.dataset.ayh, u: YO.uid, t: B.ahora() }); B.poner('ay/' + vista.ay, x).catch(() => avisa('No se pudo guardar.')); });
  q('[data-cp]', b => { const v = document.createElement('div'); v.className = 'cmu-ver'; v.innerHTML = `<img src="${capt[b.dataset.cp]}" alt="Captura de pantalla"><button type="button" class="cmu-ib" aria-label="Cerrar">${ic('x')}</button>`; v.onclick = () => v.remove(); document.body.appendChild(v); });
  id('comAy', () => { LS('cmu-aula', Object.assign({}, uso(), { ayuda: true })); entrar(); panel(); });
  id('comAvi', () => Notification.requestPermission().then(() => panel()));
  q('[data-mn]', b => { menu = menu === b.dataset.mn ? '' : b.dataset.mn; panel(); });
  q('[data-rs]', b => { cita = (msjs || []).find(m => m.id === b.dataset.rs) || null; panel(); const t = pan.querySelector('textarea'); if (t) t.focus(); });
  q('[data-nocita]', () => { cita = null; panel(); });
  q('[data-stkr]', b => enviar(pan.querySelector('textarea'), stk(b.dataset.stkr)));
  q('[data-re]', b => { const i = b.dataset.id, k = b.dataset.re, ya = (reac[i] || {})[YO.uid] === k; menu = ''; panel(); B.poner('e/' + ruta(vista) + '/' + i + '/' + YO.uid, ya ? null : k).catch(() => avisa('No se pudo guardar su reacción.')); });
  id('comSi', () => { LS('cmu-aula', { entro: true, visible: r.querySelector('#comVis').checked }); if (estado === 'lista') { escuchar(); pintar(); } else entrar(); if (O.alCambiar) O.alCambiar(); });
  id('comRe', entrar); id('comFo', () => O.cambiarFoto()); id('comNo', async () => { if (!confirm('¿Salir de la comunidad? Ya no aparecerá en línea ni verá el chat. Puede volver cuando quiera.')) return; LS('cmu-aula', { entro: false, visible: true }); await salir(); cerrar(); pintar(); if (O.alCambiar) O.alCambiar(); });
  const v = r.querySelector('#comVis2'); if (v) v.onchange = () => { LS('cmu-aula', { entro: true, visible: v.checked }); mostrarse(); pintar(); };
}

/* ---------------- Demostración: todo pasa en el dispositivo ---------------- */
function motorDemo(yo, gente) {
  const D = { p: { tq: {}, au: {} }, f: {}, m: {}, s: {}, d: {}, i: {}, r: {} }, oi = []; let n = 0;
  const lee = r => r.split('/').reduce((o, k) => o == null ? null : o[k], D), pon = (r, v) => { const a = r.split('/'), k = a.pop(); let o = D; a.forEach(x => { o = o[x] = o[x] || {}; }); if (v === null) delete o[k]; else o[k] = v; };
  const avisar = () => oi.forEach(f => f()), T = () => Date.now(), msj = (s, g, x, min) => { const t = T() - min * 6e4; pon('m/' + s + '/x' + (++n), { u: g.uid, n: g.n, e: g.e, x, t }); pon('s/' + s, { t, u: g.uid }); };
  gente.forEach(g => { pon('p/' + g.g + '/' + g.uid, { n: g.n, c: g.c, e: g.e, t: T() }); });
  const q = g => gente.filter(x => x.g === g);
  msj('tequio', q('tq')[0], 'Buenos días. Ya está la guía de la siguiente sesión de CTE en su apartado.', 95); msj('tequio', q('tq')[1], 'Gracias. La reviso con mi colectivo hoy.', 80);
  msj('docentes', q('au')[0], '¿Alguien trabajó la dinámica del tendedero de palabras en 2.°?', 60); msj('docentes', q('au')[1], 'Sí, me funcionó muy bien por equipos. Les comparto cómo la organicé.', 42);
  pon('m/docentes/z1', { u: q('au')[2].uid, n: q('au')[2].n, e: q('au')[2].e, x: '¡Buena idea!', k: 'buena-idea', r: 'x4', t: T() - 30 * 6e4 }); pon('e/m/docentes/x4', { a: 'like', b: 'like', c: 'aplauso' });
  pon('r/' + yo.uid, { tequio: T() - 90 * 6e4, docentes: T() });
  if (yo.mt) { const a = q('au')[0], b = q('au')[1], y = (g, x, min, f) => pon('m/ay-' + g.uid + '/x' + (++n), { u: (f || g).uid, n: (f || g).n, x, t: T() - min * 6e4 });
    y(a, 'Buenas tardes. No me deja guardar la planeación, se queda cargando.', 12); pon('ay/' + a.uid, { n: a.n, c: a.c, e: a.e, d: 'La plataforma · Tlamatini Aula, Planeación · celular o tableta Android', t: T() - 12 * 6e4, u: a.uid, h: 'a' });
    y(b, '¿Con qué formato aviso de una comisión?', 1500); y(b, 'Con el de comisión, en Tlamatini, apartado Laboral.', 1490, q('tq')[0]); pon('ay/' + b.uid, { n: b.n, c: b.c, e: b.e, d: 'Trámites y permisos', t: T() - 1490 * 6e4, u: q('tq')[0].uid, h: 'r' });
  } else pon('p/as/' + q('tq')[0].uid, T());
  return { entrar: async () => {}, ahora: T, id: () => 'y' + (++n), async leer(r) { return lee(r); }, async viejos() { return []; }, soltar() {}, retomar() {},
    oir(r, cb) { const f = () => cb(JSON.parse(JSON.stringify(lee(r) || null))); oi.push(f); setTimeout(f, 30); return () => oi.splice(oi.indexOf(f), 1); },
    oirUlt(r, k, cb) { const f = () => cb(Object.entries(lee(r) || {}).map(([id, v]) => Object.assign({ id }, v)).sort((a, b) => a.t - b.t).slice(-k)); oi.push(f); setTimeout(f, 30); return () => oi.splice(oi.indexOf(f), 1); },
    async poner(r, v) { pon(r, v); avisar(); }, async varios(m) { Object.keys(m).forEach(k => pon(k, m[k])); avisar(); },
    presencia(r, v) { pon(r, v()); avisar(); return async () => { pon(r, null); avisar(); }; } };
}
function demo(yo) {
  const g = [['tq', 'Mtra. Laura Ejemplo', 'Mesa Técnica', ''], ['tq', 'Mtro. Mario Ejemplo', 'Dirección', 'Benito Juárez'], ['tq', 'Mtra. Rosa Ejemplo', 'Subdirección', 'Leona Vicario'], ['au', 'Mtra. Ana Ejemplo Díaz', 'Docente', 'Benito Juárez'], ['au', 'Mtro. Luis Ejemplo Mora', 'Docente', 'Leona Vicario'], ['au', 'Mtra. Inés Ejemplo Luna', 'Docente', 'Amado Nervo']]
    .map((x, i) => ({ uid: 'demo' + i + 'xxxxxxxxxxxx', g: x[0], n: x[1], c: x[2], e: x[3] }));
  const salas = [yo.tq && { id: 'tequio', t: 'Directivos y Mesa Técnica', d: 'Solo quienes usan Tequio' }, yo.esc && { id: 'esc-DEMO', t: yo.esc, d: 'Dirección y personal de la escuela' }, { id: 'docentes', t: 'Docentes de la zona', d: 'Todo el personal de la zona' }].filter(Boolean);
  return { activo: true, reglas: 3, yo, salas, cfg: {}, pase: '', motor: motorDemo(yo, g) };
}

/* ---------------- Estilos ---------------- */
const st = document.createElement('style'); st.textContent = `
.cmu-av{position:relative;display:inline-grid;place-items:center;flex:none;border-radius:50%;color:#fff;font-weight:700;font-family:inherit;line-height:1;width:42px;height:42px}.cmu-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}.cmu-av i{position:absolute;right:-1px;bottom:-1px;width:28%;height:28%;min-width:9px;min-height:9px;border-radius:50%;background:#34B36B;border:2px solid #fff}
.cmu-barra{display:inline-flex;align-items:center;gap:6px;flex:none}.cmu-pila,.cmu-ch,.cmu-yo{border:0;background:none;padding:0;cursor:pointer;color:inherit;font:inherit;display:inline-flex;align-items:center}.cmu-pila{min-height:44px;padding:0 4px}.cmu-pila .cmu-av{margin-left:-8px;box-shadow:0 0 0 2px var(--cmu-b,#fff)}.cmu-pila .cmu-av:first-child{margin-left:0}.cmu-n{width:30px;height:30px;font-size:12px;background:#5B6475}
.cmu-ch{position:relative;width:44px;height:44px;justify-content:center;border-radius:10px}.cmu-ch b,.cmu-ch u{position:absolute;top:3px;right:1px;min-width:18px;height:18px;border-radius:9px;font:700 11px/18px system-ui,sans-serif;text-align:center;text-decoration:none;color:#fff;background:#C0392B;padding:0 4px}.cmu-ch u{background:#2E8B57}.cmu-yo{min-width:44px;min-height:44px;justify-content:center}
.cmu-ch.cmu-chat{width:auto;height:44px;padding:0 14px 0 10px;gap:7px;border-radius:22px;background:#F2B04A;color:#14294F;box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 3px 10px -3px rgba(0,0,0,.45);transition:background .15s}.cmu-chat:hover{background:#FFC466}.cmu-chat:active{transform:scale(.96)}.cmu-chat em{font:800 15.5px/1 inherit;font-family:inherit;font-weight:800;font-size:15.5px;line-height:1;font-style:normal}.cmu-chat svg{flex:none}
.cmu-ch.cmu-chat b,.cmu-ch.cmu-chat u{top:-6px;right:-4px;min-width:22px;height:22px;border-radius:11px;font:800 12px/18px system-ui,sans-serif;border:2px solid #fff;box-sizing:border-box}.cmu-chat.nuevo svg{animation:cmuAviso 6s ease-in-out 1s 10;transform-origin:50% 90%}
@keyframes cmuAviso{0%,12%,100%{transform:none}2%{transform:rotate(-14deg) scale(1.12)}5%{transform:rotate(12deg) scale(1.12)}8%{transform:rotate(-7deg)}}@media (prefers-reduced-motion:reduce){.cmu-chat.nuevo svg{animation:none}}
@media (max-width:760px){.cmu-barra:not(.cmu-tira .cmu-barra) .cmu-chat{width:50px;height:46px;padding:2px 0 0;gap:2px;flex-direction:column;border-radius:14px}.cmu-barra:not(.cmu-tira .cmu-barra) .cmu-chat em{font-size:12px}.cmu-barra:not(.cmu-tira .cmu-barra) .cmu-chat svg{width:25px;height:21px}}
.cmu-barra.tlm-com .cmu-chat{width:50px;height:46px;padding:2px 0 0;gap:2px;flex-direction:column;border-radius:14px}.cmu-barra.tlm-com .cmu-chat em{font-size:12px}.cmu-barra.tlm-com .cmu-chat svg{width:25px;height:21px}
#comPan{position:fixed;top:0;right:0;bottom:0;width:min(400px,100vw);z-index:9200;display:flex;flex-direction:column;background:#FFFDF8;color:#1E2A40;box-shadow:-10px 0 40px rgba(20,28,48,.3);font-family:inherit;font-size:16px;line-height:1.4}#comPan *{box-sizing:border-box}#comPan button{font:inherit;cursor:pointer}
.cmu-cab{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;min-height:60px;background:#1F3A6B;color:#FBF6EC;border-bottom:4px solid #C2603A;flex:none}.cmu-cab div{flex:1;min-width:0}.cmu-cab b{display:block;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmu-cab small{opacity:.85;font-size:13px}.cmu-ib{width:44px;height:44px;border:0;background:none;color:inherit;display:grid;place-items:center;border-radius:10px;flex:none}
.cmu-pest{display:flex;flex:none;border-bottom:1px solid #E4D8C3}.cmu-pest button{flex:1;min-height:46px;border:0;background:none;color:#5B6475;font-weight:600!important;border-bottom:3px solid transparent}.cmu-pest [aria-current=true]{color:#1F3A6B;border-color:#C2603A}
.cmu-cu{flex:1;overflow-y:auto;padding:6px 10px 20px;overscroll-behavior:contain}.cmu-cu h4{font-size:13px;color:#8A4526;margin:14px 6px 4px;font-family:inherit}.cmu-f{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 6px;border:0;border-radius:12px;background:none;text-align:left;color:inherit}.cmu-f:hover{background:#F4EEE2}.cmu-f>span:nth-child(2){flex:1;min-width:0}.cmu-f b{display:block;font-weight:600}.cmu-f small{display:block;color:#5B6475;font-size:13.5px}.cmu-f time{color:#5B6475;font-size:12.5px;align-self:flex-start;padding-top:3px}.cmu-f.nuevo b{font-weight:800}.cmu-f.nuevo small{color:#A64B2A;font-weight:700}.cmu-f.nuevo time{color:#A64B2A;font-weight:700}
.cmu-sala{background:#E3E9F4;color:#24427A}.cmu-nota{font-size:13.5px;color:#5B6475;margin:12px 6px}.cmu-vac{padding:40px 20px;text-align:center;color:#5B6475}
.cmu-inv{padding:18px}.cmu-inv h3{margin:0 0 8px;font-size:20px;line-height:1.25}.cmu-inv p{margin:0 0 12px}.cmu-op{display:flex;gap:12px;align-items:flex-start;border:1px solid #E4D8C3;border-radius:12px;padding:12px;margin:0 0 12px;cursor:pointer}.cmu-b+.cmu-op{margin-top:14px}.cmu-op input{width:22px;height:22px;flex:none;margin:1px 0 0}.cmu-op small{display:block;color:#5B6475}
#comPan .cmu-b{display:block;width:100%;min-height:48px;border:1.5px solid #24427A;border-radius:12px;background:#24427A;color:#fff;font-weight:700;margin-top:10px}#comPan .cmu-b.sec{background:none;color:#24427A}#comPan .cmu-lk{border:0;background:none;color:#24427A;text-decoration:underline;padding:12px 6px;min-height:44px}
.cmu-pf{text-align:center;margin:6px 0 14px}.cmu-pf .cmu-av{margin-bottom:10px}.cmu-pf b,.cmu-pf small{display:block}.cmu-pf b{font-size:18px}.cmu-pf small{color:#5B6475}
.cmu-ms{flex:1;overflow-y:auto;padding:10px 12px;background:#F6F1E7;overscroll-behavior:contain}.cmu-d{text-align:center;font-size:12.5px;color:#5B6475;margin:12px 0 8px}.cmu-m{display:flex;gap:8px;margin-top:10px;align-items:flex-start}.cmu-m.jun{margin-top:3px}.cmu-m.mio{justify-content:flex-end}.cmu-ab{border:0;background:none;padding:0}.cmu-hu{width:32px;flex:none}
.cmu-g{position:relative;max-width:80%;background:#fff;border:1px solid #E4D8C3;border-radius:14px;padding:7px 12px 5px;overflow-wrap:anywhere}.cmu-m.mio .cmu-g{background:#E3E9F4;border-color:#C9D5EA}.cmu-g b{font-size:13.5px;color:#8A4526}.cmu-g small{color:#5B6475;font-size:12.5px;margin-left:6px}.cmu-g p{margin:0}.cmu-g time{font-size:11.5px;color:#5B6475}.cmu-g a{color:#24427A}#comPan .cmu-bo{border:0;background:none;color:#8a8577;padding:4px;margin:-4px 0 -6px 4px;vertical-align:middle}.cmu-bo svg{width:15px;height:15px;display:block}
.cmu-es{display:flex;gap:8px;align-items:flex-end;padding:10px 10px 4px;flex:none;border-top:1px solid #E4D8C3}.cmu-es textarea{flex:1;min-width:0;resize:none;border:1.5px solid #CFC4AE;border-radius:14px;padding:10px 12px;font:inherit;background:#fff;color:inherit;min-height:46px;max-height:120px}.cmu-en{width:48px;height:46px;border:0;border-radius:14px;background:#A64B2A;color:#fff;display:grid;place-items:center;flex:none}.cmu-pie{margin:0;padding:2px 12px 10px;font-size:12.5px;color:#5B6475;flex:none}.cmu-pie.mal{color:#B3261E;font-weight:700}
.cmu-yo:focus-visible,.cmu-ch:focus-visible,.cmu-pila:focus-visible,#comPan button:focus-visible,#comPan textarea:focus-visible{outline:3px solid #E3A63B;outline-offset:1px}
.cmu-g{min-width:96px}#comPan .cmu-g .cmu-bo{color:#6b6f78;padding:5px;margin:-3px 0 -6px 2px}.cmu-stk{display:block;width:132px;height:132px;object-fit:contain;margin:2px 0}.cmu-qt{border-left:3px solid #C2603A;background:rgba(194,96,58,.09);border-radius:0 8px 8px 0;padding:4px 8px;margin:2px 0 5px;font-size:13.5px;color:#4a5365}.cmu-qt b{display:block}
.cmu-rp,.cmu-rs{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 3px}#comPan .cmu-rp button{width:38px;height:38px;border:0;border-radius:50%;background:#F4EEE2;font-size:20px;padding:0}#comPan .cmu-rs button{min-height:28px;border:1px solid #E4D8C3;border-radius:14px;background:#fff;padding:0 8px;font-size:14px;color:inherit}#comPan .cmu-rs [aria-pressed=true]{background:#FBEFDC;border-color:#C2603A}
.cmu-bq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 3px;font-size:14px}#comPan .cmu-bq button{min-height:36px;border:1px solid #CFC4AE;border-radius:10px;background:#fff;padding:0 12px;color:inherit}#comPan .cmu-bq [data-bsi]{background:#B3261E;border-color:#B3261E;color:#fff;font-weight:700}
.cmu-ay{display:flex;align-items:center;gap:10px;padding:8px 14px;background:#FBEFDC;border-bottom:1px solid #EBD3A8;font-size:14.5px;font-weight:600}.cmu-ay span{flex:1;min-width:0}.cmu-ay small{display:block;font-weight:400;color:#5B6475}#comPan .cmu-ay button{min-height:38px;border:1px solid #3E8E5E;border-radius:10px;background:#fff;color:#2C6E46;font-weight:700;padding:0 12px;font-size:14px}
.cmu-te{padding:12px 14px;background:#FBEFDC;border-bottom:1px solid #EBD3A8}.cmu-te div{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.cmu-te small{color:#5B6475;display:block}#comPan .cmu-te button{min-height:38px;border:1px solid #CFC4AE;border-radius:19px;background:#fff;color:#1F3A6B;font-weight:600;padding:0 14px;font-size:14.5px}#comPan .cmu-te [aria-pressed=true]{background:#24427A;border-color:#24427A;color:#fff}
#comPan .cmu-pa{border:1.5px solid #E3B566;background:#FFF6E6;margin:10px 0 4px;padding:8px 10px}.cmu-re summary{cursor:pointer;padding:10px 6px;color:#5B6475;font-size:14px}.cmu-cam{position:relative;cursor:pointer;overflow:hidden}.cmu-cam input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}.cmu-es .cmu-ib+.cmu-ib{margin-left:-14px}#comPan .cmu-cp{border:0;background:none;padding:0;display:block;margin:3px 0}.cmu-cp img{max-width:100%;max-height:240px;border-radius:8px;display:block}.cmu-ver{position:fixed;inset:0;z-index:9300;background:rgba(15,20,35,.9);display:grid;place-items:center;padding:14px;color:#fff}.cmu-ver img{max-width:100%;max-height:94vh;object-fit:contain}.cmu-ver button{position:absolute;top:8px;right:8px;border:0;background:rgba(0,0,0,.4)}
.cmu-ct{display:flex;align-items:center;gap:6px;border-top:1px solid #E4D8C3;padding:4px 4px 4px 14px;font-size:14px}.cmu-ct span{flex:1;min-width:0;border-left:3px solid #C2603A;padding-left:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmu-ct b{display:block;color:#8A4526}.cmu-bs{color:#24427A!important;height:46px!important}
.cmu-sk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:10px;border-top:1px solid #E4D8C3;max-height:236px;overflow-y:auto}#comPan .cmu-sk button{border:0;background:none;padding:3px;border-radius:12px;aspect-ratio:1}#comPan .cmu-sk button:hover{background:#F4EEE2}.cmu-sk img{width:100%;height:100%;object-fit:contain;display:block}
@media print{#comPan,.cmu-barra{display:none!important}}`;
document.head.appendChild(st);

window.Comunidad = {
  iniciar(op) { O = op; if (dentro()) entrar(); else pintar(); },
  repintar() { document.querySelectorAll('[data-cmu-barra],[data-cmu-yo]').forEach(e => { e.dataset.h = ''; }); barra(); },
  ayuda: tx => ayuda(null, tx), abrir: v => abrir(v || { v: 'chats' }), cerrar, demo, uso: () => O ? uso() : null, estado: () => estado, yo: () => YO,
  ponerFoto(m) { if (!YO) return; YO.mini = m; fotos[YO.uid] = m; if (estado === 'lista') B.poner('f/' + YO.uid, m).catch(() => {}); if (pan) pan.dataset.k = ''; pintar(); }
};
})();
