/**
 * Tlami Preescolar · Avisos del jardín (bitácora compartida)
 * © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez, en colaboración con el Jardín de Niños «Sarita Muro».
 *
 * Qué hace: guarda en una hoja de cálculo del Google Drive DEL JARDÍN los avisos que llegan a la dirección
 * (una llamada de una mamá, un mensaje, alguien que pasa a la escuela…), a quién se le enviaron por WhatsApp,
 * quién confirmó de recibido y cualquier seguimiento. Nada se borra: cada movimiento queda con fecha y hora
 * del servidor (no del celular) y con el nombre de quien lo hizo. Es la evidencia del jardín.
 *
 * Instalación (una sola vez, con la cuenta de Google del jardín):
 *  1. Entre a script.google.com → «Nuevo proyecto». Borre lo que aparece y pegue este archivo completo. Guarde.
 *  2. Implementar → Nueva implementación → tipo «Aplicación web».
 *     Ejecutar como: «Yo». Quién tiene acceso: «Cualquier usuario». → Implementar → Autorizar acceso.
 *  3. Copie la dirección que termina en /exec y péguela en la app Tlami Preescolar → Avisos del jardín.
 *  La app crea la hoja «Bitácora de avisos» en el Drive del jardín y le da a la dirección su enlace.
 *
 * Para actualizar este código más adelante: pegue el archivo nuevo, guarde y vaya a Implementar →
 * Administrar implementaciones → lápiz → Versión: «Nueva versión» → Implementar (la dirección no cambia).
 */

const VERSION_AVISOS = 1;
const ZONA_HORARIA = 'America/Tijuana';
const HOJAS = {
  Personal: ['id', 'nombre', 'puesto', 'rol', 'telefono', 'grupo', 'activo', 'tokenHash', 'alta', 'actualizado'],
  Avisos: ['folio', 'id', 'fecha', 'medio', 'deQuien', 'parentesco', 'telefono', 'alumno', 'grupo', 'asunto', 'detalle', 'para', 'registro', 'registroNombre', 'estado'],
  Historial: ['fecha', 'folio', 'avisoId', 'evento', 'persona', 'detalle', 'por']
};
// Puestos y lo que puede hacer cada quien. «direccion» y «admin» registran avisos; los demás los reciben y confirman.
const ROLES = ['direccion', 'admin', 'docente', 'apoyo'];

function doGet() { return salida_({ ok: true, servicio: 'Tlami Preescolar · Avisos del jardín', version: VERSION_AVISOS, instalada: !!prop_('HOJA_ID') }); }

function doPost(e) {
  try {
    const q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const d = q.datos || {};
    if (q.accion === 'estadoInstalacion') return salida_({ ok: true, instalada: !!prop_('HOJA_ID'), version: VERSION_AVISOS, jardin: prop_('JARDIN') || '' });
    if (q.accion === 'instalar') return conCandado_(() => salida_(Object.assign({ ok: true }, instalar_(d))));
    const yo = quien_(q.tok);
    if (!yo) return salida_({ ok: false, error: 'acceso', mensaje: 'Su enlace no es válido o fue dado de baja. Pida uno nuevo a la dirección.' });
    const f = ACCIONES[q.accion];
    if (!f) throw new Error('Solicitud no reconocida.');
    return conCandado_(() => salida_(Object.assign({ ok: true }, f(yo, d))));
  } catch (err) {
    return salida_({ ok: false, mensaje: String((err && err.message) || err) });
  }
}

/* ---------- Acciones ---------- */
const ACCIONES = {
  // Todo lo que la persona puede ver: la dirección ve todo; cada maestra, solo sus avisos
  estado: (yo) => {
    const personal = leer_('Personal').filter(p => p.activo !== 'no');
    const avisos = leer_('Avisos'), hist = leer_('Historial');
    const mios = registra_(yo) ? avisos : avisos.filter(a => lista_(a.para).indexOf(yo.id) >= 0);
    const ids = {}; mios.forEach(a => ids[a.id] = 1);
    return {
      yo: { id: yo.id, nombre: yo.nombre, puesto: yo.puesto, rol: yo.rol },
      jardin: { nombre: prop_('JARDIN'), cct: prop_('CCT'), hoja: registra_(yo) ? 'https://docs.google.com/spreadsheets/d/' + prop_('HOJA_ID') + '/edit' : '' },
      personal: personal.map(p => registra_(yo) ? { id: p.id, nombre: p.nombre, puesto: p.puesto, rol: p.rol, telefono: p.telefono, grupo: p.grupo, conEnlace: !!p.tokenHash } : { id: p.id, nombre: p.nombre, puesto: p.puesto }),
      avisos: mios.map(a => Object.assign({}, a, { para: lista_(a.para), historial: hist.filter(h => h.avisoId === a.id && (registra_(yo) || !h.persona || h.persona === yo.id || /registr|anul/i.test(h.evento))) })).reverse(),
      ahora: ahora_()
    };
  },

  // Alta o corrección del personal (varios a la vez: así se cargan los que Tlami leyó del PDF o la foto)
  personalGuardar: (yo, d) => {
    soloRegistra_(yo);
    const sh = hoja_('Personal'), l = leer_('Personal'), out = [];
    (Array.isArray(d.personas) ? d.personas : []).slice(0, 120).forEach(x => {
      const nombre = txt_(x.nombre, 90); if (!nombre) return;
      const previo = x.id ? l.find(p => p.id === x.id) : null;
      if (previo && previo.rol === 'direccion' && yo.rol !== 'direccion') throw new Error('Solo la dirección puede cambiar los datos de la dirección.');
      const rol = ROLES.indexOf(x.rol) >= 0 ? x.rol : 'docente';
      if (rol === 'direccion' && yo.rol !== 'direccion') throw new Error('Solo la dirección puede dar ese permiso.');
      const p = Object.assign(previo || { id: 'p-' + Utilities.getUuid().slice(0, 8), tokenHash: '', alta: ahora_() }, {
        nombre: nombre, puesto: txt_(x.puesto, 40) || 'Maestra', rol: rol, telefono: tel_(x.telefono), grupo: txt_(x.grupo, 30), activo: x.activo === false ? 'no' : 'si', actualizado: ahora_()
      });
      if (previo && previo.id === yo.id && p.rol !== yo.rol) p.rol = yo.rol;   // nadie se quita a sí mismo el permiso
      escribir_(sh, 'Personal', p, 'id');
      historial_('', '', previo ? 'Personal actualizado' : 'Alta de personal', '', p.nombre + ' · ' + p.puesto, yo.nombre);
      out.push(p.id);
    });
    if (!out.length) throw new Error('Escriba al menos un nombre.');
    return { ids: out };
  },

  // Baja de una persona (no se borra: deja de aparecer y su enlace deja de funcionar)
  personalBaja: (yo, d) => {
    soloRegistra_(yo);
    const l = leer_('Personal'), p = l.find(x => x.id === String(d.id || ''));
    if (!p) throw new Error('No se encontró a esa persona.');
    if (p.id === yo.id) throw new Error('No puede darse de baja a sí misma.');
    if (p.rol === 'direccion' && yo.rol !== 'direccion') throw new Error('Solo la dirección puede hacer esto.');
    p.activo = 'no'; p.tokenHash = ''; p.actualizado = ahora_();
    escribir_(hoja_('Personal'), 'Personal', p, 'id');
    historial_('', '', 'Baja de personal', p.id, p.nombre, yo.nombre);
    return { id: p.id };
  },

  // Enlace personal (para administrativos y maestras). El enlace anterior deja de funcionar.
  enlace: (yo, d) => {
    soloRegistra_(yo);
    const p = leer_('Personal').find(x => x.id === String(d.id || '') && x.activo !== 'no');
    if (!p) throw new Error('No se encontró a esa persona.');
    if (p.rol === 'direccion' && p.id !== yo.id) throw new Error('El enlace de la dirección solo lo genera la propia dirección.');
    const tok = token_();
    p.tokenHash = sha_(tok); p.actualizado = ahora_();
    escribir_(hoja_('Personal'), 'Personal', p, 'id');
    historial_('', '', 'Enlace generado', p.id, p.nombre, yo.nombre);
    return { tok: tok, nombre: p.nombre, telefono: p.telefono };
  },

  // Nuevo aviso: el servidor le pone folio consecutivo y la fecha y hora oficiales
  avisoNuevo: (yo, d) => {
    soloRegistra_(yo);
    const personal = leer_('Personal').filter(p => p.activo !== 'no');
    const para = (Array.isArray(d.para) ? d.para : []).filter(id => personal.some(p => p.id === id)).slice(0, 20);
    const detalle = txt_(d.detalle, 3000), asunto = txt_(d.asunto, 80);
    if (!asunto && !detalle) throw new Error('Escriba de qué se trata el aviso.');
    if (!para.length) throw new Error('Elija a quién va dirigido el aviso.');
    const P = PropertiesService.getScriptProperties(), folio = (parseInt(P.getProperty('FOLIO') || '0', 10) || 0) + 1;
    P.setProperty('FOLIO', String(folio));
    const a = { folio: folio, id: 'a-' + Utilities.getUuid().slice(0, 10), fecha: ahora_(), medio: txt_(d.medio, 30) || 'Llamada', deQuien: txt_(d.deQuien, 90), parentesco: txt_(d.parentesco, 40),
      telefono: tel_(d.telefono), alumno: txt_(d.alumno, 90), grupo: txt_(d.grupo, 30), asunto: asunto, detalle: detalle, para: JSON.stringify(para), registro: yo.id, registroNombre: yo.nombre, estado: 'registrado' };
    hoja_('Avisos').appendRow(HOJAS.Avisos.map(k => k === 'telefono' ? "'" + a[k] : celda_(a[k])));
    historial_(folio, a.id, 'Aviso registrado', '', [a.medio, a.asunto, a.alumno].filter(Boolean).join(' · ') + ' · para ' + para.map(id => (personal.find(p => p.id === id) || {}).nombre).join(', '), yo.nombre);
    return { aviso: Object.assign({}, a, { para: para }) };
  },

  // Quedó enviado por WhatsApp a una persona (la dirección pulsó «Enviar» para ella)
  avisoEnviado: (yo, d) => {
    soloRegistra_(yo);
    const a = aviso_(d.id), p = persona_(d.persona);
    historial_(a.folio, a.id, 'Enviado por WhatsApp', p.id, p.nombre + (p.telefono ? ' · ' + p.telefono : ''), yo.nombre);
    estado_(a, 'enviado');
    return { id: a.id };
  },

  // Confirmó de recibido: la dirección lo marca al ver su respuesta en WhatsApp, o la maestra lo confirma con su enlace
  avisoConfirmar: (yo, d) => {
    const a = aviso_(d.id), p = persona_(registra_(yo) ? d.persona : yo.id);
    if (lista_(a.para).indexOf(p.id) < 0) throw new Error('Ese aviso no está dirigido a esa persona.');
    if (leer_('Historial').some(h => h.avisoId === a.id && h.persona === p.id && h.evento.indexOf('Confirmó') === 0)) throw new Error('Ya estaba confirmado.');
    const via = registra_(yo) ? 'Confirmó por WhatsApp (lo marcó ' + yo.nombre + ')' : 'Confirmó en la app';
    historial_(a.folio, a.id, 'Confirmó de recibido', p.id, via + (d.nota ? ' · ' + txt_(d.nota, 300) : ''), yo.nombre);
    const conf = {}; leer_('Historial').forEach(h => { if (h.avisoId === a.id && h.evento.indexOf('Confirmó') === 0) conf[h.persona] = 1; });
    estado_(a, lista_(a.para).every(id => conf[id]) ? 'confirmado' : 'enviado');
    return { id: a.id };
  },

  // Seguimiento (por ejemplo: «La mamá volvió a llamar», «El alumno regresó el lunes»)
  avisoNota: (yo, d) => {
    const a = aviso_(d.id), t = txt_(d.texto, 1500);
    if (!registra_(yo) && lista_(a.para).indexOf(yo.id) < 0) throw new Error('Ese aviso no es para usted.');
    if (!t) throw new Error('Escriba el seguimiento.');
    historial_(a.folio, a.id, 'Seguimiento', registra_(yo) ? '' : yo.id, t, yo.nombre);
    return { id: a.id };
  },

  // Anular (por error de captura): no se borra, queda la razón
  avisoAnular: (yo, d) => {
    soloRegistra_(yo);
    const a = aviso_(d.id), m = txt_(d.motivo, 300);
    if (!m) throw new Error('Escriba por qué se anula.');
    historial_(a.folio, a.id, 'Aviso anulado', '', m, yo.nombre);
    estado_(a, 'anulado');
    return { id: a.id };
  }
};

/* ---------- Instalación: crea la hoja en el Drive del jardín y el enlace de la dirección ---------- */
function instalar_(d) {
  if (prop_('HOJA_ID')) throw new Error('La bitácora de este jardín ya está instalada. Pida su enlace a la dirección.');
  const jardin = txt_(d.jardin, 90), nombre = txt_(d.nombre, 90);
  if (!jardin || !nombre) throw new Error('Escriba el nombre del jardín y el de la directora.');
  const ss = SpreadsheetApp.create('Bitácora de avisos · ' + jardin);
  const primera = ss.getSheets()[0];
  Object.keys(HOJAS).forEach((n, i) => {
    const sh = i === 0 ? primera.setName(n) : ss.insertSheet(n);
    sh.getRange(1, 1, 1, HOJAS[n].length).setValues([HOJAS[n]]).setFontWeight('bold').setBackground('#1F3A6B').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    if (n === 'Historial') sh.getRange('A1').setNote('Registro de todo lo que pasa con los avisos. No se borra ni se modifica desde la app.');
  });
  ss.getSheetByName('Personal').getRange('E:E').setNumberFormat('@');
  ss.getSheetByName('Avisos').getRange('G:G').setNumberFormat('@');
  const P = PropertiesService.getScriptProperties();
  P.setProperties({ HOJA_ID: ss.getId(), JARDIN: jardin, CCT: txt_(d.cct, 12).toUpperCase(), FOLIO: '0' });
  const tok = token_();
  const dir = { id: 'p-' + Utilities.getUuid().slice(0, 8), nombre: nombre, puesto: 'Directora', rol: 'direccion', telefono: tel_(d.telefono), grupo: '', activo: 'si', tokenHash: sha_(tok), alta: ahora_(), actualizado: ahora_() };
  escribir_(ss.getSheetByName('Personal'), 'Personal', dir, 'id');
  historial_('', '', 'Bitácora instalada', dir.id, jardin, nombre);
  return { tok: tok, jardin: jardin, hoja: ss.getUrl() };
}

/* ---------- Utilidades ---------- */
function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function conCandado_(f) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return f(); } finally { l.releaseLock(); } }
function ahora_() { return Utilities.formatDate(new Date(), ZONA_HORARIA, "yyyy-MM-dd'T'HH:mm:ss"); }
function txt_(t, n) { return String(t == null ? '' : t).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, n || 200); }
// Lo que empieza con = + - @ se guarda como texto (para que la hoja no lo tome como fórmula)
function celda_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function tel_(t) { const x = String(t == null ? '' : t).replace(/\D/g, ''); return x.length > 10 && x.indexOf('52') === 0 ? x.slice(-10) : x.slice(0, 15); }
function token_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40); }
function sha_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join(''); }
function lista_(x) { if (Array.isArray(x)) return x; try { const v = JSON.parse(x || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function libro_() { const id = prop_('HOJA_ID'); if (!id) throw new Error('La bitácora todavía no está instalada.'); return SpreadsheetApp.openById(id); }
let _LIBRO = null;
function hoja_(n) { _LIBRO = _LIBRO || libro_(); return _LIBRO.getSheetByName(n); }
function leer_(n) {
  const sh = hoja_(n), u = sh.getLastRow(); if (u < 2) return [];
  const k = HOJAS[n];
  return sh.getRange(2, 1, u - 1, k.length).getValues().map(r => { const o = {}; k.forEach((c, i) => { const v = r[i]; o[c] = v instanceof Date ? Utilities.formatDate(v, ZONA_HORARIA, "yyyy-MM-dd'T'HH:mm:ss") : String(v == null ? '' : v); }); return o; });
}
function escribir_(sh, n, o, clave) {
  const k = HOJAS[n], u = sh.getLastRow(), fila = k.map(c => c === 'telefono' && o[c] ? "'" + o[c] : celda_(o[c] == null ? '' : o[c]));
  if (u >= 2) { const ids = sh.getRange(2, k.indexOf(clave) + 1, u - 1, 1).getValues().map(r => String(r[0])); const i = ids.indexOf(String(o[clave])); if (i >= 0) { sh.getRange(i + 2, 1, 1, k.length).setValues([fila]); return; } }
  sh.appendRow(fila);
}
function historial_(folio, avisoId, evento, persona, detalle, por) { hoja_('Historial').appendRow([ahora_(), folio, avisoId, evento, persona, celda_(txt_(detalle, 1500)), celda_(txt_(por, 90))]); }
function quien_(tok) { tok = String(tok || ''); if (tok.length < 20 || !prop_('HOJA_ID')) return null; const h = sha_(tok); return leer_('Personal').find(p => p.tokenHash === h && p.activo !== 'no') || null; }
function registra_(yo) { return yo.rol === 'direccion' || yo.rol === 'admin'; }
function soloRegistra_(yo) { if (!registra_(yo)) throw new Error('Solo la dirección y el personal administrativo pueden hacer esto.'); }
function aviso_(id) { const a = leer_('Avisos').find(x => x.id === String(id || '')); if (!a) throw new Error('No se encontró el aviso.'); if (a.estado === 'anulado') throw new Error('Ese aviso fue anulado.'); return a; }
function persona_(id) { const p = leer_('Personal').find(x => x.id === String(id || '')); if (!p) throw new Error('No se encontró a esa persona.'); return p; }
function estado_(a, e) {
  const sh = hoja_('Avisos'), u = sh.getLastRow(), k = HOJAS.Avisos; if (u < 2) return;
  const ids = sh.getRange(2, k.indexOf('id') + 1, u - 1, 1).getValues().map(r => String(r[0])), i = ids.indexOf(a.id);
  if (i >= 0 && !(a.estado === 'confirmado' && e === 'enviado')) sh.getRange(i + 2, k.indexOf('estado') + 1).setValue(e);
}
