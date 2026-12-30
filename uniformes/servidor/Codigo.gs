/** Uniformes Molineytors · guarda la lista de los jugadores.
 *  Proyecto personal del Mtro. Carlos (cuenta carlosog23@gmail.com), aparte de los servidores de la Zona 050.
 *  Solo usa las propiedades del propio script: no toca Gmail, Drive ni hojas. */
const CLAVE = 'PON_AQUI_LA_CLAVE'; // la real va solo en el proyecto de Apps Script, nunca en el repositorio
const TALLAS = ['CH', 'M', 'G', 'XG', '2XG', '3XG'];
const MAXIMO = 40;

function doGet() { return salida_({ ok: true, lista: lista_() }); }

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(15000);
    const d = JSON.parse(e.postData.contents);
    const p = PropertiesService.getScriptProperties();
    const id = /^[a-z0-9]{8,24}$/.test(d.id || '') ? d.id : '';
    const llave = /^[a-z0-9]{8,40}$/.test(d.llave || '') ? d.llave : '';
    if (!id) throw new Error('Faltan datos.');
    const previo = JSON.parse(p.getProperty('j_' + id) || 'null');
    const admin = CLAVE !== 'PON_AQUI_LA_' + 'CLAVE' && d.clave === CLAVE;
    if (previo && !admin && previo.llave !== llave) throw new Error('Ese renglón lo llenó otra persona.');

    if (d.accion === 'borrar') {
      p.deleteProperty('j_' + id);
    } else if (d.accion === 'guardar') {
      const nombre = String(d.nombre || '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 14);
      const numero = String(d.numero || '').trim();
      if (!nombre) throw new Error('Falta el nombre.');
      if (!/^\d{1,2}$/.test(numero)) throw new Error('El número va del 0 al 99.');
      if (TALLAS.indexOf(d.camiseta) < 0 || TALLAS.indexOf(d.short) < 0) throw new Error('Faltan las tallas.');
      const todos = lista_();
      const otro = todos.filter(j => j.id !== id && j.numero === numero)[0];
      if (otro) throw new Error('El ' + numero + ' ya lo tiene ' + otro.nombre + '. Escoja otro.');
      if (!previo && (!llave || todos.length >= MAXIMO)) throw new Error('La lista ya está llena.');
      p.setProperty('j_' + id, JSON.stringify({ nombre: nombre, numero: numero, camiseta: d.camiseta, short: d.short,
        t: previo ? previo.t : Date.now(), llave: previo ? previo.llave : llave }));
    } else throw new Error('Acción desconocida.');
    return salida_({ ok: true, lista: lista_() });
  } catch (err) {
    return salida_({ ok: false, error: String(err.message || err), lista: lista_() });
  } finally { candado.releaseLock(); }
}

function lista_() {
  const t = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(t).filter(k => k.indexOf('j_') === 0).map(k => {
    const j = JSON.parse(t[k]);
    return { id: k.slice(2), nombre: j.nombre, numero: j.numero, camiseta: j.camiseta, short: j.short, t: j.t };
  }).sort((a, b) => a.t - b.t);
}
function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
