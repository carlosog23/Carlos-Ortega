/* Dudas que el asistente no pudo resolver.
   · La Supervisión las ve y contesta en Herramientas (y en Inicio, «Requiere su atención»). La respuesta le llega a la persona dentro de su app y, si se deja marcada la casilla, el asistente la aprende.
   · Direcciones y ATP reciben aquí mismo, en el ayudante, la respuesta de las suyas. */
let DUD = null;
const dudNuevas = () => (DUD || []).filter(x => x.estado === 'nueva');
async function dudCargar() { if (!esAdmin()) return; if (cfg.demo) { if (!DUD) DUD = dudDemo(); return dudPintar(); }
  try { DUD = (await api('dudas', {})).dudas || []; } catch (e) { const c = $('#dud'); if (c) c.innerHTML = '<h2>Dudas del asistente</h2><p class="peq mudo" style="margin:6px 0 0">' + (/desconocida/i.test(e.message) ? 'Aparecerán en cuanto se actualice el servidor.' : 'No se pudo cargar: ' + esc(e.message)) + '</p>'; return; }
  dudPintar(); }
const dudApp = x => x.app === 'aula' ? 'Tlamatini Aula' : 'Tequio';
function dudPintar() { const c = $('#dud'); if (!c || !DUD) return; const N = dudNuevas(), H = DUD.filter(x => x.estado === 'contestada'), todas = vista.dudTodas;
  c.innerHTML = `<div class="med-top"><div><h2>Dudas del asistente${N.length ? ` <span class="chip aviso">${N.length} por contestar</span>` : ''}</h2><div class="peq mudo">Lo que el personal preguntó y el asistente no pudo resolver · solo lo ve la Supervisión</div></div>
      ${H.length ? `<button class="boton sec" id="dud-todas">${todas ? 'Ocultar las contestadas' : 'Ver contestadas (' + H.length + ')'}</button>` : ''}</div>
    ${N.map(x => `<div class="dud-f"><div class="peq mudo"><b style="color:var(--tinta)">${esc(x.nombre)}</b>${x.escuela ? ' · ' + esc(x.escuela) : ''} · ${dudApp(x)} · ${esc(fechaCorta(String(x.fecha).slice(0, 10)))}</div>
      <p class="dud-p">${esc(x.pregunta)}</p>${x.contexto ? `<details class="peq mudo"><summary>Dónde estaba</summary>${esc(x.contexto)}</details>` : ''}
      <label for="dud-r-${x.id}" class="peq" style="display:block;font-weight:700;margin:10px 0 4px">Su respuesta</label><textarea id="dud-r-${x.id}" rows="3" maxlength="2000" placeholder="Escríbala o díctela como si se la dijera a la persona"></textarea>
      <label class="dud-g"><input type="checkbox" id="dud-g-${x.id}" checked><span>Enseñársela al asistente, para que la conteste solo la próxima vez <small class="mudo">(sin datos personales)</small></span></label>
      <div class="acciones" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="boton" data-dudok="${x.id}">Enviar respuesta</button><button class="boton sec" data-dudno="${x.id}">Quitar de la lista</button></div></div>`).join('') || '<p style="margin:10px 0 0">No hay dudas por contestar.</p>'}
    ${todas ? H.map(x => `<div class="dud-f"><div class="peq mudo">${esc(x.nombre)}${x.escuela ? ' · ' + esc(x.escuela) : ''} · ${dudApp(x)} · ${esc(fechaCorta(String(x.fecha).slice(0, 10)))}</div><p class="dud-p">${esc(x.resumen || x.pregunta)}</p><p style="margin:0;white-space:pre-line"><b>Usted contestó:</b> ${esc(x.respuesta)}</p>${x.general === 'si' ? '<span class="chip ok">El asistente ya la sabe</span>' : ''}</div>`).join('') : ''}`;
  if ($('#dud-todas')) $('#dud-todas').onclick = () => { vista.dudTodas = !todas; dudPintar(); };
  const hacer = async (b, d, t) => { b.disabled = true; try { if (cfg.demo) { const x = DUD.find(y => y.id === d.id); x.estado = d.descartar ? 'descartada' : 'contestada'; x.respuesta = d.respuesta || ''; x.general = d.general === false ? '' : 'si'; } else DUD = (await api('dudaContestar', d)).dudas; dudPintar(); aviso(t, 'ok'); } catch (e) { b.disabled = false; aviso(esc(e.message), 'mal'); } };
  c.querySelectorAll('[data-dudok]').forEach(b => b.onclick = () => { const id = b.dataset.dudok, r = $('#dud-r-' + id).value.trim(); if (r.length < 2) return aviso('Escriba la respuesta.', 'mal'); hacer(b, { id, respuesta: r, general: $('#dud-g-' + id).checked }, 'Respuesta enviada. La persona la verá dentro de su app.'); });
  c.querySelectorAll('[data-dudno]').forEach(b => b.onclick = () => { if (confirm('¿Quitar esta duda de la lista sin contestarla?')) hacer(b, { id: b.dataset.dudno, descartar: true }, 'Se quitó de la lista.'); }); }
function dudDemo() { return [{ id: 'dud-1', fecha: hoy() + 'T09:10:00', app: 'aula', nombre: 'Mtra. Ejemplo', escuela: 'Benito Juárez', pregunta: '¿Puedo poner dos campos formativos en la misma planeación?', contexto: 'Pantalla: Nuevo proyecto · Atiende 4.° de primaria · Android, Chrome', resumen: 'Si se pueden combinar dos campos formativos en una planeación', estado: 'nueva', respuesta: '', general: '' }]; }

/* direcciones y ATP: sus propias dudas */
const DUD_K = 'tq-dudas', dudMias = () => { try { const x = JSON.parse(localStorage.getItem(DUD_K) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }, dudGuarda = L => { try { localStorage.setItem(DUD_K, JSON.stringify(L.slice(-20))); } catch (e) {} };
function dudAnota(folio, p) { const L = dudMias(); if (folio && !L.some(x => x.id === folio)) { L.push({ id: folio, p }); dudGuarda(L); } }
function dudVistas() { const L = dudMias(), n = L.filter(x => x.r && !x.v); n.forEach(x => { x.v = 1; AYU.msgs.push({ r: 't', t: 'La Supervisión contestó su duda.\n«' + x.p + '»\n\n' + x.r }); }); if (n.length) dudGuarda(L); }
let DUD_T = 0;
async function dudRevisar() { const L = dudMias(); if (!S || !S.yo || cfg.demo || S.prov || !L.some(x => !x.r) || Date.now() - DUD_T < 12e5) return; DUD_T = Date.now();
  try { let n = 0; (await ayuPost('dudasMias', {})).dudas.forEach(x => { const d = L.find(y => y.id === x.id); if (d && x.respuesta && !d.r) { d.r = x.respuesta; n++; } }); if (n) { dudGuarda(L); aviso('La Supervisión contestó su duda. Véala en «¿Le ayudo?».', 'ok', 8000); } } catch (e) {} }
async function dudPasar(i) { const m = AYU.msgs[i], us = AYU.msgs.slice(0, i).filter(x => x.r === 'u').slice(-3).map(x => x.t).join('\n'); m.env = true; m.err2 = ''; ayuPinta();
  try { const j = await ayuPost('dudaNueva', { app: 'tequio', pregunta: us, resumen: '', contexto: 'Sección: ' + nombreLat(pestanas().find(t => t[0] === vista.tab) || ['', '']) + ' · El ayudante le había dicho: ' + String(m.t).replace(/\s+/g, ' ').slice(0, 180) }); dudAnota(j.folio, us); m.paso = true; m.pide = false; }
  catch (e) { m.err2 = /sinservidor|Failed|abort/i.test(e.message) ? 'No hay conexión en este momento. Intente más tarde.' : e.message; } m.env = false; ayuPinta(); }
document.head.insertAdjacentHTML('beforeend', '<style>.dud-f{border-top:1px solid var(--borde);padding:14px 0 12px;margin-top:12px}.dud-p{margin:6px 0;white-space:pre-line;font-size:16.5px;overflow-wrap:anywhere}.dud-f textarea{width:100%;box-sizing:border-box;font:inherit;border:1px solid var(--borde);border-radius:10px;padding:10px 12px;background:#fff;color:var(--tinta)}.dud-g{display:flex;gap:10px;align-items:flex-start;margin-top:8px;font-size:15px;cursor:pointer}.dud-g input{width:20px;height:20px;flex:none;margin:1px 0 0}</style>');
