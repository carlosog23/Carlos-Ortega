/**
 * Profesores en servicio BC · Servidor de noticias
 * ------------------------------------------------------------
 * Google Apps Script, en la cuenta personal de Google del dueño.
 *  - Junta noticias del magisterio dos veces al día (Bing Noticias, con foto
 *    y enlace directo, y Google Noticias).
 *  - Nada se publica solo: un administrador aprueba cada nota.
 *  - Administradores entran con su correo y un código que les llega.
 *  - El dueño (la cuenta que ejecuta instalar) da de alta y de baja
 *    administradores, retira notas publicadas y elimina.
 *
 * Instalación: ver profesores/instalacion.html
 * Propiedades del script (opcionales): GEMINI_KEY, GEMINI_MODELO.
 * Nunca escribir claves ni correos en este archivo: el repositorio es público.
 */

const NOMBRE = 'Profesores en servicio BC';
const PAGINA = 'https://carlosog23.github.io/Carlos-Ortega/profesores/';
const VERSION_SERVIDOR = 2;
const P = PropertiesService.getScriptProperties();
const CACHE = CacheService.getScriptCache();

const COLS = {
  Notas: ['id', 'estado', 'tipo', 'seccion', 'ambito', 'titulo', 'resumen', 'fuente', 'url', 'fecha', 'ingreso',
          'limite', 'veredicto', 'destacada', 'imagen', 'revisor', 'revisado', 'clave', 'puntos', 'origen', 'extracto'],
  Administradores: ['correo', 'nombre', 'rol', 'activo', 'alta'],
  Sesiones: ['token', 'correo', 'vence'],
  'Bitácora': ['fecha', 'correo', 'accion', 'id', 'detalle']
};

const SECCIONES = ['sep', 'usicamm', 'salario', 'issste', 'sindical', 'convocatorias', 'politica', 'general'];
const VEREDICTOS = ['Cierto', 'Falso', 'Engañoso', 'Parcialmente cierto', 'Sin confirmar'];

/* Búsquedas diarias (últimos días) en Bing Noticias y Google Noticias. */
const BUSQUEDAS = [
  'maestros "Baja California"', 'docentes "Baja California"', '"Secretaría de Educación" "Baja California"',
  'ISEP "Baja California"', 'magisterio Baja California', 'SNTE "sección 2"', 'SNTE "sección 37"',
  'escuelas Tijuana', 'escuelas Mexicali', 'escuelas Ensenada', 'escuelas "San Quintín"',
  'SEP maestros', 'SEP docentes', 'USICAMM', 'USICAMM admisión promoción', 'calendario escolar SEP',
  'ISSSTE maestros', 'FOVISSSTE', 'PENSIONISSSTE', 'pensiones docentes', 'salario maestros aumento',
  'SNTE', 'CNTE maestros', 'Nueva Escuela Mexicana', 'libros de texto gratuitos', 'convocatoria docentes'
];

const RE_BC = /baja california(?! sur)|\bbc\b|tijuana|mexicali|ensenada|tecate|rosarito|san quint[ií]n|camal[uú]|\bisep\b|secci[oó]n 2\b|secci[oó]n 37\b/i;
const RE_MAGISTERIO = /maestr|docent|profesor|magisteri|educaci[oó]n|educativ|escuel|\bsep\b|usicamm|issste|fovissste|pensi|\bsnte\b|\bcnte\b|plantel|alumn|estudiant|ciclo escolar|clases|normal(es|ista)|libros de texto|\bisep\b|supervis/i;
const RE_FUERA = /universidad|\bunam\b|\bipn\b|f[uú]tbol|liga mx|\bnba\b|\bnfl\b|hor[oó]scopo|loter[ií]a|receta/i;
const REGLAS = [
  ['convocatorias', /convocatori|registro|inscripci|preinscrip|\bbeca|plazo|fecha l[ií]mite|requisitos/i],
  ['usicamm', /usicamm|admisi[oó]n|promoci[oó]n|horizontal|vertical|plazas?\b|basificaci|carrera (de las maestras|docente|magisterial)/i],
  ['issste', /issste|fovissste|pensi|jubila|afore|vivienda|cr[eé]dito hipotecario/i],
  ['salario', /salari|aument|incremento|quincena|aguinaldo|\bbono|prestaci|pago|adeudo|retenci|impuesto|\bisr\b/i],
  ['sindical', /\bsnte\b|\bcnte\b|sindica|secci[oó]n \d+|paro|huelga|marcha|plant[oó]n/i],
  ['sep', /\bsep\b|calendario|ciclo escolar|vacaciones|regreso a clases|suspensi[oó]n de clases|libros de texto|nueva escuela mexicana|\bnem\b|consejo t[eé]cnico|\bcte\b/i],
  ['politica', /reforma|\bley\b|congreso|diputad|senad|presupuesto|iniciativa|gobernador|secretari[oa] de educaci[oó]n/i]
];

/* ==================== Instalación ==================== */

function instalar() {
  let id = P.getProperty('SHEET_ID');
  let libro;
  if (id) { try { libro = SpreadsheetApp.openById(id); } catch (e) { libro = null; } }
  if (!libro) {
    libro = SpreadsheetApp.create(NOMBRE + ' · Noticias');
    P.setProperty('SHEET_ID', libro.getId());
  }
  Object.keys(COLS).forEach(function (n) {
    let h = libro.getSheetByName(n);
    if (!h) h = libro.insertSheet(n);
    h.getRange(1, 1, 1, COLS[n].length).setValues([COLS[n]]).setFontWeight('bold');
    h.setFrozenRows(1);
  });
  const sobrante = libro.getSheetByName('Hoja 1') || libro.getSheetByName('Sheet1');
  if (sobrante && libro.getSheets().length > 1) libro.deleteSheet(sobrante);

  // El dueño es la cuenta que ejecuta instalar().
  if (!P.getProperty('DUENO')) P.setProperty('DUENO', String(Session.getEffectiveUser().getEmail()).toLowerCase());
  const dueno = P.getProperty('DUENO');
  if (!leer_('Administradores').some(function (a) { return String(a.correo).toLowerCase() === dueno; })) {
    agregar_('Administradores', { correo: dueno, nombre: 'Mtro. Carlos Gabriel Ortega Gutiérrez', rol: 'dueno', activo: true, alta: new Date() });
  }

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'recolectar') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('recolectar').timeBased().atHour(6).everyDays(1).inTimezone('America/Tijuana').create();
  ScriptApp.newTrigger('recolectar').timeBased().atHour(14).everyDays(1).inTimezone('America/Tijuana').create();

  const n = recolectar();
  Logger.log('Listo. Hoja: ' + libro.getUrl());
  Logger.log('Notas nuevas en la bandeja: ' + n);
  Logger.log('Ahora publique el servidor: Implementar → Nueva implementación → Aplicación web.');
}

/** Prueba rápida: muestra cuántas notas hay en cada estado. */
function revisar() {
  const notas = leer_('Notas');
  const c = {};
  notas.forEach(function (x) { c[x.estado] = (c[x.estado] || 0) + 1; });
  Logger.log(JSON.stringify(c));
  Logger.log('Administradores: ' + leer_('Administradores').map(function (a) { return a.correo + ' (' + a.rol + ')'; }).join(', '));
  Logger.log('IA: ' + (P.getProperty('GEMINI_KEY') ? 'con clave' : 'sin clave (opcional)'));
}

/* ==================== Hoja de cálculo ==================== */

function libro_() {
  const id = P.getProperty('SHEET_ID');
  if (!id) throw new Error('Falta ejecutar instalar().');
  return SpreadsheetApp.openById(id);
}
function hoja_(n) { return libro_().getSheetByName(n); }

function leer_(n) {
  const h = hoja_(n);
  const ult = h.getLastRow();
  if (ult < 2) return [];
  const cols = COLS[n];
  return h.getRange(2, 1, ult - 1, cols.length).getValues().map(function (f, i) {
    const o = { _fila: i + 2 };
    cols.forEach(function (c, j) { o[c] = f[j]; });
    return o;
  });
}
function fila_(n, o) { return COLS[n].map(function (c) { return o[c] === undefined || o[c] === null ? '' : o[c]; }); }
function agregar_(n, o) { hoja_(n).appendRow(fila_(n, o)); }
function agregarVarios_(n, lista) {
  if (!lista.length) return;
  const h = hoja_(n);
  h.getRange(h.getLastRow() + 1, 1, lista.length, COLS[n].length).setValues(lista.map(function (o) { return fila_(n, o); }));
}
function actualizar_(n, o) { hoja_(n).getRange(o._fila, 1, 1, COLS[n].length).setValues([fila_(n, o)]); }
function bitacora_(correo, accion, id, detalle) {
  try { agregar_('Bitácora', { fecha: new Date(), correo: correo, accion: accion, id: id || '', detalle: String(detalle || '').slice(0, 300) }); } catch (e) {}
}
function limpiarCachePublica_() { CACHE.remove('publicas'); }

/* ==================== Recolección ==================== */

function normal_(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
}
function clave_(t) { return normal_(t).split(' ').filter(function (w) { return w.length > 2; }).slice(0, 12).join(' '); }

function clasificar_(texto) {
  let seccion = 'general';
  for (let i = 0; i < REGLAS.length; i++) { if (REGLAS[i][1].test(texto)) { seccion = REGLAS[i][0]; break; } }
  const ambito = RE_BC.test(texto) ? 'bc' : 'nacional';
  let puntos = 0;
  if (ambito === 'bc') puntos += 3;
  if (/maestr|docent|profesor|magisteri/i.test(texto)) puntos += 2;
  if (seccion !== 'general') puntos += 1;
  if (/convocatori|fecha l[ií]mite|registro/i.test(texto)) puntos += 1;
  return { seccion: seccion, ambito: ambito, puntos: puntos, tipo: seccion === 'convocatorias' ? 'convocatoria' : 'noticia' };
}

/** Lee las notas de una búsqueda. Bing trae foto, extracto y enlace directo; Google solo título. */
function leerFuente_(fuente, q) {
  const url = fuente === 'bing'
    ? 'https://www.bing.com/news/search?q=' + encodeURIComponent(q) + '&format=rss&setlang=es-MX&cc=MX&qft=' + encodeURIComponent('interval="7"')
    : 'https://news.google.com/rss/search?q=' + encodeURIComponent(q + ' when:3d') + '&hl=es-419&gl=MX&ceid=MX:es-419';
  let items;
  try {
    const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (r.getResponseCode() !== 200) return [];
    items = XmlService.parse(r.getContentText()).getRootElement().getChild('channel').getChildren('item');
  } catch (e) { return []; }
  return items.slice(0, 20).map(function (it) {
    const o = { titulo: it.getChildText('title') || '', link: it.getChildText('link') || '', fecha: new Date(it.getChildText('pubDate')), fuente: '', imagen: '', extracto: '' };
    it.getChildren().forEach(function (c) {
      const n = c.getName();
      if (n === 'source' || n === 'Source') o.fuente = c.getText();
      else if (n === 'Image') o.imagen = c.getText();
      else if (n === 'description' && fuente === 'bing') o.extracto = decodificar_(c.getText()).replace(/<[^>]+>/g, '').trim();
    });
    o.link = decodificar_(o.link); o.imagen = decodificar_(o.imagen);
    if (fuente === 'bing') {
      const m = o.link.match(/[?&]url=([^&]+)/i);
      if (m) { try { o.link = decodeURIComponent(m[1]); } catch (e) {} }
      if (o.imagen) o.imagen = o.imagen.replace(/^http:/, 'https:') + '&w=1200&h=675&c=14';
    } else if (o.fuente && o.titulo.slice(-(o.fuente.length + 3)) === ' - ' + o.fuente) {
      o.titulo = o.titulo.slice(0, -(o.fuente.length + 3));
    }
    o.titulo = decodificar_(o.titulo).trim();
    return o;
  });
}

/** Busca notas nuevas y las deja en la bandeja de pendientes. Devuelve cuántas agregó. */
function recolectar() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 0;
  try {
    const notas = leer_('Notas');
    const vistas = {};
    notas.forEach(function (n) { vistas[n.clave] = 1; vistas[String(n.url)] = 1; });
    const nuevas = [];
    const hace = Date.now() - 4 * 864e5;

    ['bing', 'google'].forEach(function (fuente) {
      BUSQUEDAS.forEach(function (q) {
        leerFuente_(fuente, q).forEach(function (o) {
          const k = clave_(o.titulo);
          if (!o.titulo || !k || vistas[k] || vistas[o.link]) return;
          if (!RE_MAGISTERIO.test(o.titulo + ' ' + o.extracto) || RE_FUERA.test(o.titulo)) return;
          if (isNaN(o.fecha) || o.fecha.getTime() < hace) return;
          vistas[k] = 1; vistas[o.link] = 1;
          const c = clasificar_(o.titulo + ' ' + o.extracto + ' ' + o.fuente);
          nuevas.push({
            id: Utilities.getUuid().slice(0, 8), estado: 'pendiente', tipo: c.tipo, seccion: c.seccion, ambito: c.ambito,
            titulo: o.titulo, resumen: '', fuente: o.fuente, url: o.link, fecha: o.fecha, ingreso: new Date(),
            destacada: false, imagen: o.imagen, clave: k, puntos: c.puntos + (o.imagen ? 1 : 0), origen: 'automatico', extracto: o.extracto.slice(0, 600)
          });
        });
        Utilities.sleep(200);
      });
    });
    agregarVarios_('Notas', nuevas);
    depurar_();
    return nuevas.length;
  } finally { lock.releaseLock(); }
}

/** Intenta obtener la foto principal (og:image) de la nota original. */
function fotoDe_(url) {
  if (!url || /news\.google\./.test(url)) return '';
  try {
    const html = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText().slice(0, 200000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
    return m ? decodificar_(m[1]) : '';
  } catch (e) { return ''; }
}

/** Borra lo que ya no sirve para que la hoja no crezca: descartadas de más de 45 días
 *  y pendientes automáticas de más de 10 días que nadie revisó. Las publicadas no se tocan. */
function depurar_() {
  const h = hoja_('Notas');
  const notas = leer_('Notas');
  const ahora = Date.now();
  const borrar = notas.filter(function (n) {
    const edad = (ahora - new Date(n.ingreso).getTime()) / 864e5;
    return (n.estado === 'descartada' && edad > 45) || (n.estado === 'pendiente' && n.origen === 'automatico' && edad > 10);
  }).map(function (n) { return n._fila; }).sort(function (a, b) { return b - a; });
  borrar.forEach(function (f) { h.deleteRow(f); });
}

/* ==================== Acceso de administradores ==================== */

function admin_(correo) {
  correo = String(correo || '').trim().toLowerCase();
  return leer_('Administradores').filter(function (a) { return String(a.correo).toLowerCase() === correo && a.activo === true; })[0];
}

function pedirCodigo_(d) {
  const correo = String(d.correo || '').trim().toLowerCase();
  const a = admin_(correo);
  if (a) {
    const enviados = Number(CACHE.get('env:' + correo) || 0);
    if (enviados >= 5) return { ok: true };
    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    CACHE.put('cod:' + correo, JSON.stringify({ c: codigo, i: 0 }), 600);
    CACHE.put('env:' + correo, String(enviados + 1), 3600);
    MailApp.sendEmail({
      to: correo, name: NOMBRE,
      subject: 'Su código para entrar: ' + codigo,
      htmlBody: '<div style="font-family:Arial,sans-serif;max-width:480px;color:#1d2a3a">' +
        '<p style="font-size:13px;color:#667">' + NOMBRE + ' · Administración</p>' +
        '<p>Su código para entrar al panel de noticias es:</p>' +
        '<p style="font-size:32px;letter-spacing:6px;font-weight:bold;margin:12px 0">' + codigo + '</p>' +
        '<p>Vence en 10 minutos. Si usted no lo pidió, ignore este correo.</p></div>'
    });
  }
  return { ok: true }; // misma respuesta exista o no el correo
}

function entrar_(d) {
  const correo = String(d.correo || '').trim().toLowerCase();
  const raw = CACHE.get('cod:' + correo);
  if (!raw) return { ok: false, error: 'El código venció o no se ha pedido. Pida uno nuevo.' };
  const o = JSON.parse(raw);
  if (o.i >= 5) { CACHE.remove('cod:' + correo); return { ok: false, error: 'Demasiados intentos. Pida un código nuevo.' }; }
  if (String(d.codigo || '').trim() !== o.c) {
    o.i++; CACHE.put('cod:' + correo, JSON.stringify(o), 600);
    return { ok: false, error: 'Código incorrecto.' };
  }
  CACHE.remove('cod:' + correo);
  const a = admin_(correo);
  if (!a) return { ok: false, error: 'Este correo ya no es administrador.' };
  const token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  agregar_('Sesiones', { token: token, correo: correo, vence: new Date(Date.now() + 30 * 864e5) });
  bitacora_(correo, 'entró', '', '');
  return { ok: true, token: token, yo: { correo: correo, nombre: a.nombre, rol: a.rol } };
}

function sesion_(token) {
  if (!token) return null;
  let correo = CACHE.get('s:' + token);
  if (!correo) {
    const s = leer_('Sesiones').filter(function (x) { return x.token === token; })[0];
    if (!s || new Date(s.vence).getTime() < Date.now()) return null;
    correo = s.correo;
    CACHE.put('s:' + token, correo, 1800);
  }
  const a = admin_(correo);
  if (!a) { CACHE.remove('s:' + token); return null; }
  return { correo: String(a.correo).toLowerCase(), nombre: a.nombre, rol: a.rol };
}

function salir_(token) {
  const h = hoja_('Sesiones');
  leer_('Sesiones').filter(function (s) { return s.token === token; }).reverse().forEach(function (s) { h.deleteRow(s._fila); });
  CACHE.remove('s:' + token);
  return { ok: true };
}

/* ==================== Datos para la página ==================== */

function publica_(n) {
  return {
    id: n.id, tipo: n.tipo, seccion: n.seccion, ambito: n.ambito, titulo: n.titulo, resumen: n.resumen,
    fuente: n.fuente, url: n.url, fecha: iso_(n.fecha), publicada: iso_(n.revisado), limite: iso_(n.limite),
    veredicto: n.veredicto, destacada: n.destacada === true, imagen: n.imagen
  };
}
function iso_(v) { if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toISOString(); }

function notasPublicas_() {
  const c = CACHE.get('publicas');
  if (c) return JSON.parse(c);
  const lista = leer_('Notas').filter(function (n) { return n.estado === 'publicada'; })
    .sort(function (a, b) { return new Date(b.revisado) - new Date(a.revisado); })
    .slice(0, 400).map(publica_);
  const r = { ok: true, nombre: NOMBRE, actualizado: new Date().toISOString(), notas: lista };
  try { CACHE.put('publicas', JSON.stringify(r), 300); } catch (e) {}
  return r;
}

function sugerir_(d) {
  if (d.trampa) return { ok: true };
  const texto = String(d.texto || '').trim().slice(0, 1500);
  if (texto.length < 15) return { ok: false, error: 'Escriba un poco más, por favor.' };
  const n = Number(CACHE.get('sug') || 0);
  if (n > 40) return { ok: false, error: 'Recibimos muchas consultas en esta hora. Intente más tarde.' };
  CACHE.put('sug', String(n + 1), 3600);
  agregar_('Notas', {
    id: Utilities.getUuid().slice(0, 8), estado: 'pendiente', tipo: 'sugerencia', seccion: 'general', ambito: 'bc',
    titulo: texto.slice(0, 140), resumen: texto, fuente: 'Consulta de un lector', url: String(d.enlace || '').slice(0, 500),
    fecha: new Date(), ingreso: new Date(), destacada: false, clave: '', puntos: 5, origen: 'lector'
  });
  return { ok: true };
}

/* ==================== Panel ==================== */

function panel_(yo) {
  const notas = leer_('Notas');
  const ahora = Date.now();
  const r = { pendientes: [], publicadas: [], descartadas: [] };
  notas.forEach(function (n) {
    const o = publica_(n);
    o.estado = n.estado; o.extracto = n.extracto; o.revisor = n.revisor; o.origen = n.origen; o.puntos = Number(n.puntos) || 0; o.ingreso = iso_(n.ingreso);
    if (n.estado === 'pendiente') r.pendientes.push(o);
    else if (n.estado === 'publicada') r.publicadas.push(o);
    else if (n.estado === 'descartada' && ahora - new Date(n.revisado || n.ingreso).getTime() < 7 * 864e5) r.descartadas.push(o);
  });
  r.pendientes.sort(function (a, b) { return (b.puntos - a.puntos) || (new Date(b.fecha) - new Date(a.fecha)); });
  r.publicadas.sort(function (a, b) { return new Date(b.publicada) - new Date(a.publicada); });
  r.publicadas = r.publicadas.slice(0, 150);
  r.yo = yo;
  r.ia = !!P.getProperty('GEMINI_KEY');
  return r;
}

function buscarNota_(id) {
  const n = leer_('Notas').filter(function (x) { return x.id === id; })[0];
  if (!n) throw new Error('No encontré la nota (quizá otro administrador la cambió). Actualice el panel.');
  return n;
}

function aplicarCambios_(n, c) {
  ['titulo', 'resumen', 'fuente', 'url', 'imagen'].forEach(function (k) { if (c[k] !== undefined) n[k] = String(c[k]).trim(); });
  if (c.tipo && ['noticia', 'convocatoria', 'verificacion', 'aviso', 'sugerencia'].indexOf(c.tipo) > -1) n.tipo = c.tipo;
  if (c.seccion && SECCIONES.indexOf(c.seccion) > -1) n.seccion = c.seccion;
  if (c.ambito === 'bc' || c.ambito === 'nacional') n.ambito = c.ambito;
  if (c.fecha) n.fecha = new Date(c.fecha);
  if (c.limite !== undefined) n.limite = c.limite ? new Date(String(c.limite).slice(0, 10) + 'T12:00:00') : '';
  if (c.veredicto !== undefined) n.veredicto = VEREDICTOS.indexOf(c.veredicto) > -1 ? c.veredicto : '';
  if (c.destacada !== undefined) n.destacada = c.destacada === true;
}

function guardar_(yo, d) {
  const c = d.nota || {};
  const publicar = d.publicar === true;
  let n;
  if (c.id) n = buscarNota_(c.id);
  else n = { id: Utilities.getUuid().slice(0, 8), estado: 'pendiente', tipo: 'noticia', seccion: 'general', ambito: 'bc',
             fecha: new Date(), ingreso: new Date(), destacada: false, clave: clave_(c.titulo), puntos: 5, origen: 'manual:' + yo.correo };
  aplicarCambios_(n, c);
  if (!n.titulo) throw new Error('La nota necesita un título.');
  if (publicar) {
    if (n.tipo === 'sugerencia') throw new Error('Cambie el tipo de la nota antes de publicarla (por ejemplo, «¿Es cierto?»).');
    if (!String(n.resumen).trim()) throw new Error('Escriba un resumen antes de publicar: es lo que leen los maestros.');
    if (n.tipo === 'verificacion' && !n.veredicto) throw new Error('Elija el veredicto de la verificación.');
    if (!n.imagen) n.imagen = fotoDe_(n.url);
    if (n.estado !== 'publicada') { n.estado = 'publicada'; n.revisado = new Date(); n.revisor = yo.correo; }
  }
  if (n._fila) actualizar_('Notas', n); else agregar_('Notas', n);
  bitacora_(yo.correo, publicar ? 'publicó' : 'guardó', n.id, n.titulo);
  limpiarCachePublica_();
  return { ok: true, id: n.id };
}

function cambiarEstado_(yo, d, estado) {
  const ids = [].concat(d.ids || d.id || []);
  ids.forEach(function (id) {
    const n = buscarNota_(id);
    if (n.estado === 'publicada' && yo.rol !== 'dueno') throw new Error('Solo el dueño puede retirar notas publicadas.');
    n.estado = estado; n.revisado = new Date(); n.revisor = yo.correo;
    if (estado !== 'publicada') n.destacada = false;
    actualizar_('Notas', n);
    bitacora_(yo.correo, estado === 'descartada' ? 'descartó' : 'regresó a pendientes', id, n.titulo);
  });
  limpiarCachePublica_();
  return { ok: true };
}

function eliminar_(yo, d) {
  if (yo.rol !== 'dueno') throw new Error('Solo el dueño puede eliminar notas.');
  const n = buscarNota_(d.id);
  hoja_('Notas').deleteRow(n._fila);
  bitacora_(yo.correo, 'eliminó', d.id, n.titulo);
  limpiarCachePublica_();
  return { ok: true };
}

function destacar_(yo, d) {
  const n = buscarNota_(d.id);
  n.destacada = !(n.destacada === true);
  actualizar_('Notas', n);
  bitacora_(yo.correo, n.destacada ? 'destacó' : 'quitó de destacadas', n.id, n.titulo);
  limpiarCachePublica_();
  return { ok: true, destacada: n.destacada };
}

/** Lee título, descripción e imagen de una página para precargar una nota manual. */
function desdeEnlace_(d) {
  const url = String(d.url || '').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('Pegue un enlace completo (que empiece con https://).');
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = r.getContentText().slice(0, 300000);
  const meta = function (p) {
    const re = new RegExp('<meta[^>]+(?:property|name)=["\']' + p + '["\'][^>]*content=["\']([^"\']*)["\']', 'i');
    const re2 = new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name)=["\']' + p + '["\']', 'i');
    const m = html.match(re) || html.match(re2);
    return m ? decodificar_(m[1]) : '';
  };
  const titulo = meta('og:title') || decodificar_(((html.match(/<title[^>]*>([^<]*)/i) || [])[1] || ''));
  const resumen = meta('og:description') || meta('description');
  let fuente = meta('og:site_name');
  if (!fuente) { try { fuente = url.split('/')[2].replace(/^www\./, ''); } catch (e) { fuente = ''; } }
  const fecha = meta('article:published_time');
  const c = clasificar_(titulo + ' ' + resumen);
  return { ok: true, nota: { titulo: titulo.trim(), resumen: resumen.trim(), fuente: fuente, url: url, imagen: meta('og:image'),
    fecha: fecha || new Date().toISOString(), seccion: c.seccion, ambito: c.ambito, tipo: c.tipo } };
}
function decodificar_(s) {
  return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(n); });
}

/** Propone un resumen neutral con Gemini (requiere la propiedad GEMINI_KEY). El administrador siempre lo revisa. */
function resumenIA_(d) {
  const key = P.getProperty('GEMINI_KEY');
  if (!key) throw new Error('La IA no está activada. Puede escribir el resumen a mano.');
  const modelo = P.getProperty('GEMINI_MODELO') || 'gemini-2.5-flash';
  const prompt = 'Eres editor de un sitio de noticias para maestras y maestros de Baja California, México. ' +
    'Busca esta nota: «' + d.titulo + '»' + (d.fuente ? ', publicada por ' + d.fuente : '') + (d.fecha ? ' (' + String(d.fecha).slice(0, 10) + ')' : '') +
    (d.url && !/news\.google/.test(d.url) ? ', enlace: ' + d.url : '') + '. ' +
    'Escribe un resumen de 2 a 3 oraciones (máximo 70 palabras), en español de México, neutral y sin opiniones ni adjetivos, ' +
    'con los datos concretos que traiga la nota: fechas, montos, requisitos, a quién aplica. No inventes nada. ' +
    'Si no encuentras la nota o no estás seguro de su contenido, responde exactamente: SIN_DATOS';
  const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + modelo + ':generateContent?key=' + key, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.2 } })
  });
  if (r.getResponseCode() !== 200) throw new Error('La IA no respondió (' + r.getResponseCode() + '). Escriba el resumen a mano.');
  const j = JSON.parse(r.getContentText());
  const t = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  const texto = t.map(function (p) { return p.text || ''; }).join('').trim();
  if (!texto || /SIN_DATOS/.test(texto)) throw new Error('La IA no encontró la nota. Ábrala y escriba el resumen a mano.');
  return { ok: true, resumen: texto.replace(/\[\d+(,\s*\d+)*\]/g, '').trim() };
}

/* ==================== Administradores (solo dueño) ==================== */

function soloDueno_(yo) { if (yo.rol !== 'dueno') throw new Error('Solo el dueño puede hacer esto.'); }

function admins_(yo) {
  soloDueno_(yo);
  return { ok: true, admins: leer_('Administradores').map(function (a) { return { correo: a.correo, nombre: a.nombre, rol: a.rol, activo: a.activo === true, alta: iso_(a.alta) }; }) };
}

function adminAlta_(yo, d) {
  soloDueno_(yo);
  const correo = String(d.correo || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new Error('Escriba un correo válido.');
  const ya = leer_('Administradores').filter(function (a) { return String(a.correo).toLowerCase() === correo; })[0];
  if (ya) { ya.activo = true; ya.nombre = d.nombre || ya.nombre; actualizar_('Administradores', ya); }
  else agregar_('Administradores', { correo: correo, nombre: String(d.nombre || '').trim(), rol: 'admin', activo: true, alta: new Date() });
  bitacora_(yo.correo, 'dio de alta a', '', correo);
  if (d.avisar) {
    try {
      MailApp.sendEmail({ to: correo, name: NOMBRE, subject: 'Lo invitaron a administrar ' + NOMBRE,
        htmlBody: '<div style="font-family:Arial,sans-serif;max-width:480px;color:#1d2a3a"><p>' + (yo.nombre || 'El dueño de la página') +
          ' lo dio de alta como administrador de <b>' + NOMBRE + '</b>.</p><p>Para entrar, abra el panel y escriba este correo; le llegará un código.</p>' +
          '<p><a href="' + PAGINA + 'admin.html" style="background:#13294b;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Abrir el panel</a></p></div>' });
    } catch (e) {}
  }
  return admins_(yo);
}

function adminBaja_(yo, d) {
  soloDueno_(yo);
  const correo = String(d.correo || '').trim().toLowerCase();
  if (correo === String(P.getProperty('DUENO')).toLowerCase()) throw new Error('No puede darse de baja al dueño.');
  const a = leer_('Administradores').filter(function (x) { return String(x.correo).toLowerCase() === correo; })[0];
  if (a) { a.activo = false; actualizar_('Administradores', a); }
  bitacora_(yo.correo, 'dio de baja a', '', correo);
  return admins_(yo);
}

function verBitacora_(yo) {
  soloDueno_(yo);
  const b = leer_('Bitácora').slice(-200).reverse().map(function (x) { return { fecha: iso_(x.fecha), correo: x.correo, accion: x.accion, id: x.id, detalle: x.detalle }; });
  return { ok: true, bitacora: b };
}

/* ==================== Entradas web ==================== */

function doGet(e) {
  const a = (e && e.parameter && e.parameter.accion) || 'notas';
  let r;
  try {
    if (a === 'notas') r = notasPublicas_();
    else if (a === 'version') r = { ok: true, version: VERSION_SERVIDOR };
    else r = { ok: false, error: 'Acción desconocida' };
  } catch (err) { r = { ok: false, error: String(err.message || err) }; }
  return salida_(r);
}

function doPost(e) {
  let r;
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const a = d.accion;
    if (a === 'sugerir') r = sugerir_(d);
    else if (a === 'pedirCodigo') r = pedirCodigo_(d);
    else if (a === 'entrar') r = entrar_(d);
    else {
      const yo = sesion_(d.token);
      if (!yo) r = { ok: false, sesion: false, error: 'Su sesión venció. Entre de nuevo.' };
      else if (a === 'recolectar') r = { ok: true, nuevas: recolectar() };
      else {
        const lock = LockService.getScriptLock();
        const escribe = ['panel', 'admins', 'bitacora', 'desdeEnlace', 'resumenIA'].indexOf(a) < 0;
        if (escribe && !lock.tryLock(20000)) throw new Error('El servidor está ocupado. Intente de nuevo en unos segundos.');
        try {
          if (a === 'panel') r = Object.assign({ ok: true }, panel_(yo));
          else if (a === 'guardar') r = guardar_(yo, d);
          else if (a === 'publicar') r = guardar_(yo, { nota: d.nota || {}, publicar: true });
          else if (a === 'descartar') r = cambiarEstado_(yo, d, 'descartada');
          else if (a === 'pendiente') r = cambiarEstado_(yo, d, 'pendiente');
          else if (a === 'eliminar') r = eliminar_(yo, d);
          else if (a === 'destacar') r = destacar_(yo, d);
          else if (a === 'desdeEnlace') r = desdeEnlace_(d);
          else if (a === 'resumenIA') r = resumenIA_(d);
          else if (a === 'admins') r = admins_(yo);
          else if (a === 'adminAlta') r = adminAlta_(yo, d);
          else if (a === 'adminBaja') r = adminBaja_(yo, d);
          else if (a === 'bitacora') r = verBitacora_(yo);
          else if (a === 'salir') r = salir_(d.token);
          else r = { ok: false, error: 'Acción desconocida' };
        } finally { if (escribe) { try { lock.releaseLock(); } catch (x) {} } }
      }
    }
  } catch (err) { r = { ok: false, error: String(err.message || err) }; }
  return salida_(r);
}

function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
