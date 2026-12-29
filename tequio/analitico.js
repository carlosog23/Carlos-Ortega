'use strict';
/* =========================================================
   TEQUIO · Programa analítico de las escuelas (servidor v169). El seguimiento en cada CTE está en analitico-cte.js
   © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez.
   Seis apartados (los acordados en la 1.ª sesión del CTZ 2026-2027). La dirección lo captura; la Supervisión lo acompaña.
   - Parte del documento que la escuela ya tiene (visita a distancia o su carpeta del Drive) o de uno que suba.
   - Para quien no lo tiene: propuesta con sus resultados y su PMC, para que el colectivo la revise.
   - Contenidos y PDA: se eligen del programa oficial (formatos-ppie/formatos/pda.json).
   - Lo ven las escuelas y los ATP hasta que la Supervisión lo abre (S.yo.pan). No cuenta en el avance de la escuela ni manda correos.
   ========================================================= */
const PAN_VER = 169;
let PAN = null, PAN_BANCO = null;
const PAN_S = [
  ['dx', 'Diagnóstico socioeducativo', 'Cómo es la comunidad, las familias y la escuela; qué muestran los resultados de los alumnos y qué problemáticas atenderá primero el colectivo.'],
  ['ic', 'Integración curricular', 'Qué campos formativos y ejes articuladores se trabajarán y cómo responden a esas problemáticas.'],
  ['cx', 'Contextualización', 'Cómo se adaptan los contenidos nacionales a su realidad y qué temas propios de la comunidad se agregan.'],
  ['co', 'Incorporación de contenidos', 'Los contenidos y PDA que se priorizan en cada fase o grado, con el ajuste que le hace su escuela.'],
  ['se', 'Secuenciación y temporalidad', 'En qué orden y en qué meses se trabajarán los proyectos y contenidos.'],
  ['or', 'Orientaciones', 'Cómo se trabajará y se evaluará: metodologías, evaluación formativa, inclusión, recursos y participación de las familias.']];
const PAN_CAMPOS = ['Lenguajes', 'Saberes y Pensamiento Científico', 'Ética, Naturaleza y Sociedades', 'De lo Humano y lo Comunitario'];
const PAN_EST = { '': ['Por completar', ''], revisar: ['Por revisar', 'aviso'], listo: ['Listo', 'ok'] };
const PAN_SUP = { bien: ['Va bien', 'ok'], acomp: ['Requiere acompañamiento', 'aviso'] };
const panTabla = k => k === 'co' || k === 'se';
const panF = (cct, k) => PAN.filas.find(x => x.cct === cct && x.sec === k) || null;
const panVac = x => !x || !x.datos || (!String(x.datos.t || '').trim() && !(x.datos.f || []).length);
const panEst = (cct, k) => { const x = panF(cct, k); return panVac(x) ? '' : x.estado === 'listo' ? 'listo' : 'revisar'; };
const panCta = cct => { const r = { listo: 0, revisar: 0, '': 0, acomp: 0 }; PAN_S.forEach(([k]) => { r[panEst(cct, k)]++; const x = panF(cct, k); if (x && x.rub && x.rub.e === 'acomp') r.acomp++; }); return r; };
const panPon = l => (Array.isArray(l) ? l : [l]).forEach(x => { PAN.filas = PAN.filas.filter(y => y.id !== x.id).concat([x]); });

(function () {
  const st = document.createElement('style');
  st.textContent = `
.pan-pts{display:flex;gap:5px}.pan-pt{width:26px;height:26px;border-radius:8px;display:grid;place-content:center;font-size:13px;font-weight:700;background:var(--arena-2);color:var(--gris)}
.pan-pt.revisar{background:var(--aviso-f);color:#8A5A0B}.pan-pt.listo{background:var(--ok-f);color:var(--ok)}
.pan-sec{padding:16px 18px;margin-bottom:12px}.pan-sec h2{font-size:18.5px;margin:0}
.pan-cab{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.pan-cab h2{flex:1 1 220px}
.pan-guia{font-size:14px;color:var(--gris);margin:4px 0 0}
.pan-tx{white-space:pre-line;font-size:15px;line-height:1.55;margin:12px 0 0;overflow-wrap:anywhere}
.pan-tx.corto{max-height:9.4em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.pan-ren{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:10px 0;border-top:1px solid var(--borde);font-size:14.5px;line-height:1.45}
.pan-ren b{font-weight:600}.pan-ren .ayuda{margin-top:3px}
.pan-g{font-size:13px;font-weight:700;color:var(--terra-d);padding:14px 0 4px}
.pan-sup{border-left:4px solid var(--ok);background:var(--ok-f);border-radius:0 10px 10px 0;padding:9px 12px;margin-top:12px;font-size:14.5px;white-space:pre-line}.pan-sup.acomp{border-color:#E0A526;background:var(--aviso-f)}
.pan-pie{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.pan-ed textarea{width:100%;min-height:46vh;border:1px solid var(--borde);border-radius:10px;padding:12px;font:inherit;line-height:1.5;resize:vertical}
.pan-of{border:1px solid var(--borde);border-radius:10px;padding:10px 12px;margin-top:8px;display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;font-size:14.5px;cursor:pointer}.pan-of input{width:20px;height:20px;margin-top:2px}
.pan-ini{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.pan-ini>div{border:1px solid var(--borde);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px}.pan-ini p{margin:0;font-size:14.5px;flex:1}
.pan-op{display:flex;gap:8px;flex-wrap:wrap}.pan-op button{font:inherit;font-weight:600;border:1.5px solid var(--borde);border-radius:999px;background:var(--papel);padding:8px 14px;cursor:pointer;color:inherit}.pan-op button[aria-pressed=true]{border-color:var(--indigo);background:var(--indigo);color:#fff}`;
  document.head.appendChild(st);
})();

async function panCargar() { try { PAN = (await api('panDatos', {})).pan; } catch (e) { PAN = { error: e.message }; } }
const panCab = (acc = '', vol = '') => `<div class="titulo-vista">${vol}<h1>Programa analítico</h1><div class="acciones">${acc}</div></div>`;
function vAnalitico() {
  if (!(cfg && cfg.demo) && (S.version || 0) < PAN_VER) { $('#vista').innerHTML = panCab() + '<div class="tarjeta pad">El servidor de Tequio se está actualizando. Intente de nuevo en unos minutos.</div>'; return; }
  if (!PAN) { $('#vista').innerHTML = panCab() + '<div class="tarjeta vacio">Cargando el programa analítico…</div>'; panCargar().then(() => { if (vista.tab === 'analitico') vAnalitico(); }); return; }
  if (PAN.error) { $('#vista').innerHTML = panCab() + `<div class="tarjeta pad"><p style="margin-top:0">${esc(PAN.error)}</p><button class="boton sec" id="pn-otra">Intentar de nuevo</button></div>`; $('#pn-otra').onclick = () => { PAN = null; vAnalitico(); }; return; }
  if (esDirector()) return panEscuela(miCct());
  if (vista.panEsc && PAN.escuelas.includes(vista.panEsc)) return panEscuela(vista.panEsc);
  panZona();
}

/* ---------------- Todas las escuelas ---------------- */
function panZona() {
  const escs = PAN.escuelas.map(escuelaDe).filter(Boolean).sort((a, b) => a.municipio.localeCompare(b.municipio, 'es') || a.escuela.localeCompare(b.escuela, 'es')), C = {}; escs.forEach(c => { C[c.cct] = panCta(c.cct); });
  const con = escs.filter(c => C[c.cct][''] < 6).length, com = escs.filter(c => C[c.cct].listo === 6).length, ac = escs.filter(c => C[c.cct].acomp).length;
  const fila = c => { const r = C[c.cct], ar = PAN.arch[c.cct] || [];
    return `<tr data-pnesc="${c.cct}" style="cursor:pointer"><td class="esc-col"><b>${esc(c.escuela)}</b><div class="ayuda">${esc(c.municipio)}${c.multigrado ? ' · multigrado' : ''}</div></td>
      <td><div class="pan-pts">${PAN_S.map(([k, t], i) => { const e = panEst(c.cct, k); return `<span class="pan-pt ${e}" title="${esc(t + ': ' + PAN_EST[e][0])}">${i + 1}</span>`; }).join('')}</div></td>
      <td>${r[''] === 6 ? (ar.length ? '<span class="chip aviso">Documento sin leer</span>' : '<span class="chip">Sin documento</span>') : r.listo === 6 ? '<span class="chip ok">Completo</span>' : `<span class="chip">${r.listo} de 6 listos</span>`}</td>
      <td>${r.acomp ? `<span class="chip aviso">Requiere acompañamiento</span>` : '—'}</td><td><button class="boton sec chico" data-pnesc="${c.cct}">Ver</button></td></tr>`; };
  $('#vista').innerHTML = panCab(esAdmin() ? `<button class="boton${PAN.abierto ? ' sec' : ''}" id="pn-abrir">${PAN.abierto ? 'Dejarlo solo para la Supervisión' : 'Abrirlo a las escuelas'}</button>` : '')
    + `<div class="aviso-caja">${PAN.abierto ? 'Cada dirección completa aquí el programa analítico de su escuela y usted puede dejarle comentarios.' : '<b>Por ahora solo lo ve la Supervisión.</b> Revíselo con calma: las direcciones y los ATP lo verán hasta que usted toque «Abrirlo a las escuelas».'} No cuenta en el porcentaje de avance.</div>
  ${pasTabs()}${vista.panTab === 'cte' ? pasZona(escs) : `<div class="com-cifras"><div class="com-cif"><b>${con} de ${escs.length}</b><span>escuelas con contenido</span></div><div class="com-cif"><b>${com}</b><span>completas</span></div><div class="com-cif"><b>${ac}</b><span>requieren acompañamiento</span></div></div>
  <p class="ayuda" style="margin:0 0 8px">${PAN_S.map((x, i) => `<b>${i + 1}</b> ${esc(x[1])}`).join(' · ')}. En verde: listo; en amarillo: por revisar; en gris: por completar.</p>
  <div class="tarjeta"><div class="matriz-caja"><table class="matriz"><thead><tr><th class="esc-col">Escuela</th><th>Apartados</th><th>Avance</th><th>Supervisión</th><th></th></tr></thead><tbody>${escs.map(fila).join('') || '<tr><td colspan="5" class="vacio">No hay escuelas a su cargo.</td></tr>'}</tbody></table></div></div>`}`;
  pasTabsOn();
  $$('[data-pnesc]').forEach(b => b.onclick = e => { e.stopPropagation(); vista.panEsc = b.dataset.pnesc; vAnalitico(); window.scrollTo(0, 0); });
  if ($('#pn-abrir')) $('#pn-abrir').onclick = () => { const ab = !PAN.abierto;
    modal(ab ? 'Abrirlo a las escuelas' : 'Dejarlo solo para la Supervisión', `<p style="margin:0">${ab ? 'Las 14 direcciones y los ATP verán «Programa analítico» en su menú, dentro de «CTE y PMC». Cada dirección verá solo el de su escuela, con los comentarios que usted le haya dejado. Los docentes que usan Tlamatini Aula verán, para su grado, lo que su dirección marque como listo. No se manda ningún correo.' : 'Las direcciones, los ATP y los docentes dejarán de verlo. Lo que ya capturaron no se borra.'}</p>`, `<button class="boton sec" id="pn-no">Cancelar</button><button class="boton" id="pn-si">${ab ? 'Sí, abrirlo' : 'Sí, cerrarlo'}</button>`);
    $('#pn-no').onclick = cerrarModal; $('#pn-si').onclick = () => { cerrarModal(); accion('panAbrir', { abierto: ab }, r => { PAN = r.pan; vAnalitico(); aviso(ab ? 'Listo: ya lo ven las escuelas.' : 'Listo: ahora solo lo ve la Supervisión.', 'ok'); }); }; };
}

/* ---------------- Una escuela ---------------- */
const panFte = x => { const p = String((x && x.fuente) || '').split('|'); return p[0] === 'doc' ? 'Leído de «' + p.slice(1).join('|') + '»' : p[0] === 'base' ? 'Propuesta con ' + p[1] : ''; };
const panGrupos = l => { const g = []; l.forEach((r, i) => { const k = [r.fase, r.campo].filter(Boolean).join(' · ') || 'Sin fase'; let o = g.find(x => x.k === k); if (!o) g.push(o = { k, l: [] }); o.l.push([r, i]); }); return g; };
function panSecHTML(cct, [k, t, guia], i) {
  const x = panF(cct, k), e = panEst(cct, k), v = panVac(x), ab = (vista.panAb || {})[cct + k], rb = (x && x.rub) || {}; let c = '';
  if (!v && !panTabla(k)) { const l = x.datos.t.length > 520; c = `<div class="pan-tx${l && !ab ? ' corto' : ''}">${esc(x.datos.t)}</div>${l ? `<button class="boton sec chico" style="margin-top:8px" data-pnab="${k}">${ab ? 'Ver menos' : 'Ver todo'}</button>` : ''}`; }
  if (!v && panTabla(k)) { const L = x.datos.f, ver = ab ? L : L.slice(0, 4);
    const ren = ([r, n]) => `<div class="pan-ren"><div>${k === 'se' ? `<b>${esc(r.proy || r.cont)}</b><div class="ayuda">${esc([r.cuando, r.fase].filter(Boolean).join(' · '))}</div>${r.proy && r.cont ? `<div>${esc(r.cont)}</div>` : ''}` : `<b>${esc(r.cont || r.pda)}</b>${r.cont && r.pda ? `<div class="ayuda">${esc(r.pda)}</div>` : ''}${r.local ? `<div class="ayuda"><b>En su escuela:</b> ${esc(r.local)}</div>` : ''}`}</div><button class="icono-btn" data-pnren="${k}|${n}" aria-label="Cambiar este renglón">${ico('i-lapiz')}</button></div>`;
    c = (k === 'co' ? panGrupos(ver).map(g => `<div class="pan-g">${esc(g.k)}</div>` + g.l.map(ren).join('')).join('') : '<div style="height:8px"></div>' + ver.map((r, n) => ren([r, n])).join('')) + (L.length > 4 ? `<button class="boton sec chico" style="margin-top:8px" data-pnab="${k}">${ab ? 'Ver menos' : 'Ver los ' + L.length + ' renglones'}</button>` : ''); }
  const ed = panTabla(k) ? `${k === 'co' ? `<button class="boton sec chico" data-pnof="1">${ico('i-mas')}Elegir del programa oficial</button>` : ''}<button class="boton sec chico" data-pnren="${k}|-1">${ico('i-mas')}${k === 'co' ? 'Agregar uno propio' : 'Agregar proyecto o periodo'}</button>` : `<button class="boton sec chico" data-pned="${k}">${ico('i-lapiz')}${v ? 'Escribir' : 'Corregir'}</button>`;
  return `<div class="tarjeta pan-sec" id="pan-${k}"><div class="pan-cab"><h2>${i + 1}. ${esc(t)}</h2><span class="chip ${PAN_EST[e][1]}">${PAN_EST[e][0]}</span></div><p class="pan-guia">${esc(guia)}</p>${c}
    ${rb.e || rb.nota ? `<div class="pan-sup ${rb.e || ''}"><b>Supervisión${rb.e ? ': ' + PAN_SUP[rb.e][0] : ''}</b>${rb.nota ? '\n' + esc(rb.nota) : ''}<div class="ayuda">${esc(nombreCorto(rb.por || ''))} · ${esc(fechaCorta(String(rb.f || '').slice(0, 10)))}</div></div>` : ''}
    <div class="pan-pie">${ed}${v ? '' : e === 'listo' ? `<button class="boton sec chico" data-pnli="${k}|0">Quitar «listo»</button>` : `<button class="boton chico" data-pnli="${k}|1">${ico('i-chk')}Ya lo revisamos: listo</button>`}${esMesa() ? `<button class="boton sec chico" data-pnrv="${k}">${rb.e || rb.nota ? 'Cambiar comentario' : 'Comentar a la escuela'}</button>` : ''}</div>
    ${!v && (panFte(x) || x.actualizado) ? `<p class="ayuda" style="margin:10px 0 0">${esc([panFte(x), x.actualizado ? 'Último cambio: ' + fechaCorta(String(x.actualizado).slice(0, 10)) + (x.porNombre ? ', ' + nombreCorto(x.porNombre) : '') : ''].filter(Boolean).join(' · '))}</p>` : ''}</div>`;
}
function panEscuela(cct) {
  const r = panCta(cct), ar = PAN.arch[cct] || [], vacio = r[''] === 6, ins = PAN.ins[cct] || PAN.pmc[cct];
  const vol = esDirector() ? '' : `<button class="icono-btn" id="pn-vol" aria-label="Regresar a todas las escuelas">${ico('i-izq')}</button>`;
  const ini = `<div class="tarjeta pad" style="margin-bottom:12px"><h2 style="font-size:19px;margin:0 0 4px">¿Cómo quiere empezar?</h2><p class="peq mudo" style="margin:0 0 12px">No hay que capturar todo de nuevo. Después podrá corregir cada apartado.</p><div class="pan-ini">
    ${ar.length ? `<div><b>Con el documento que ya entregó</b><p>«${esc(ar[0].n)}» (${esc(ar[0].de.toLowerCase())}). Tequio lo lee y acomoda en los seis apartados.</p><button class="boton terra" id="pn-leer">Leer este documento</button></div>` : ''}
    <div><b>Con otro archivo</b><p>Suba su programa analítico en PDF, Word o fotos.</p><button class="boton ${ar.length ? 'sec' : 'terra'}" id="pn-sub">${ico('i-cam')}Elegir archivo</button></div>
    <div><b>Con una propuesta</b><p>${ins ? 'Tequio prepara un borrador con los resultados de la escuela y su PMC, para que el colectivo lo revise y lo complete.' : 'Estará disponible cuando la escuela tenga sus resultados publicados o su PMC en Tequio.'}</p>${ins ? '<button class="boton sec" id="pn-base">Preparar propuesta</button>' : ''}</div></div>
    <p class="ayuda" style="margin:12px 0 0">También puede escribir cada apartado directamente, aquí abajo. No incluya nombres de alumnos.</p></div>`;
  const avance = `<div class="tarjeta pad" style="margin-bottom:12px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b style="flex:1 1 200px">${r.listo} de 6 apartados listos${r.revisar ? ` · ${r.revisar} por revisar` : ''}</b><div class="pan-pts">${PAN_S.map(([k], i) => `<button class="pan-pt ${panEst(cct, k)}" style="border:0;cursor:pointer;width:34px;height:34px" data-pnir="${k}" aria-label="Ir al apartado ${i + 1}">${i + 1}</button>`).join('')}</div></div>
    ${r.revisar ? '<p class="peq mudo" style="margin:8px 0 0">Lo que está «por revisar» lo acomodó Tequio con inteligencia artificial. Léalo con su colectivo, corrija lo que haga falta y márquelo como listo.</p>' : ''}</div>`;
  const cte = vista.panTab === 'cte', donde = `<p class="peq mudo" style="margin:-6px 0 12px"><b>${esc(nombreEscuela(cct))}</b> · Ciclo ${esc(PAN.ciclo)}</p>${pasTabs()}`;
  if (cte) { $('#vista').innerHTML = panCab(pasCab(cct), vol) + donde + pasEscuela(cct); pasTabsOn(); pasCablear(cct); if ($('#pn-vol')) $('#pn-vol').onclick = () => { vista.panEsc = null; vAnalitico(); }; return; }
  $('#vista').innerHTML = panCab(vacio ? '' : `<button class="boton" id="pn-word">Descargar en Word</button><button class="boton sec" id="pn-pdf">Descargar en PDF</button>${ar.length ? '<button class="boton sec" id="pn-leer2">Volver a leer el documento</button>' : ''}<button class="boton sec" id="pn-sub">Subir otro documento</button>${r[''] && ins ? '<button class="boton sec" id="pn-base">Proponer lo que falta</button>' : ''}`, vol)
    + `${donde}${vacio ? ini : avance}` + PAN_S.map((s, i) => panSecHTML(cct, s, i)).join('');
  pasTabsOn();
  const on = (id, f) => { if ($(id)) $(id).onclick = f; }, otra = () => { const y = window.scrollY; vAnalitico(); window.scrollTo(0, y); };
  on('#pn-vol', () => { vista.panEsc = null; vAnalitico(); }); on('#pn-sub', () => panSubir(cct)); on('#pn-leer', () => panLeer(cct, {})); on('#pn-leer2', () => panLeerOtra(cct));
  on('#pn-base', () => panHacer('panBase', { cct }, 'Preparando la propuesta… puede tardar hasta dos minutos.')); on('#pn-word', () => panBajar(cct, 'word')); on('#pn-pdf', () => panBajar(cct, 'pdf'));
  $$('[data-pnir]').forEach(b => b.onclick = () => $('#pan-' + b.dataset.pnir).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $$('[data-pnab]').forEach(b => b.onclick = () => { const k = cct + b.dataset.pnab; vista.panAb = vista.panAb || {}; vista.panAb[k] = !vista.panAb[k]; otra(); });
  $$('[data-pned]').forEach(b => b.onclick = () => panEditar(cct, b.dataset.pned));
  $$('[data-pnren]').forEach(b => b.onclick = () => { const [k, n] = b.dataset.pnren.split('|'); panRenglon(cct, k, +n); });
  $$('[data-pnof]').forEach(b => b.onclick = () => panOficial(cct));
  $$('[data-pnli]').forEach(b => b.onclick = () => { const [k, l] = b.dataset.pnli.split('|'); panGuardar(cct, k, panF(cct, k).datos, l === '1'); });
  $$('[data-pnrv]').forEach(b => b.onclick = () => panComentar(cct, b.dataset.pnrv));
}

/* ---------------- Guardar, leer y proponer ---------------- */
function panGuardar(cct, k, datos, listo, base) {
  const x = panF(cct, k);
  return accion('panGuardar', { cct, sec: k, datos, listo, base: base === undefined ? (x ? x.actualizado || '' : '') : base }, r => { panPon(r.panFila); cerrarModal(); const y = window.scrollY; vAnalitico(); window.scrollTo(0, y); aviso('Guardado.', 'ok', 2500); });
}
async function panHacer(acc, d, msj) {
  cargando(true); aviso(msj, '', 120000);
  try { const r = await api(acc, d); $('#avisos') && ($('#avisos').innerHTML = ''); panPon(r.panFilas); vAnalitico(); window.scrollTo(0, 0);
    aviso(r.panFilas.length ? `Listo: se llenaron ${r.panFilas.length} apartados. Revíselos.${r.dejo && r.dejo.length ? ' Los que ya tenían contenido no se cambiaron.' : ''}${r.corto ? ' El documento es muy largo: revise que no falten contenidos.' : ''}` : 'No se cambió nada: todos los apartados ya tenían contenido.', 'ok', 9000); }
  catch (e) { $('#avisos') && ($('#avisos').innerHTML = ''); aviso(esc(e.message), 'mal', 10000); } finally { cargando(false); }
}
const panLeer = (cct, d) => panHacer('panLeer', Object.assign({ cct }, d), 'Leyendo el documento… puede tardar hasta tres minutos.');
const PAN_REEMP = `<label style="display:flex;gap:8px;align-items:flex-start;margin-top:12px"><input type="checkbox" id="pn-re" style="width:20px;height:20px;flex:none"><span>Cambiar también los apartados que ya tienen contenido. <b>Se pierden las correcciones hechas.</b></span></label>`;
function panLeerOtra(cct) {
  const l = PAN.arch[cct] || [];
  modal('Volver a leer el documento', `<div class="campo"><label class="et" for="pn-ar">Documento</label><select id="pn-ar">${l.map(a => `<option value="${esc(a.id)}">${esc(a.n)} (${esc(a.de.toLowerCase())})</option>`).join('')}</select></div><p class="peq" style="margin:0">Solo se llenan los apartados que están vacíos.</p>${PAN_REEMP}`, '<button class="boton sec" id="pn-no">Cancelar</button><button class="boton" id="pn-si">Leer</button>');
  $('#pn-no').onclick = cerrarModal; $('#pn-si').onclick = () => { const d = { archivoId: $('#pn-ar').value, reemplazar: $('#pn-re').checked }; cerrarModal(); panLeer(cct, d); };
}
function panSubir(cct) {
  const hay = panCta(cct)[''] < 6;
  modal('Subir el programa analítico', `<p class="peq" style="margin-top:0">PDF, Word (.docx) o fotos de cada hoja. Tequio lo lee y lo acomoda; usted lo revisa. Quite antes los nombres de alumnos.</p>${hay ? PAN_REEMP : ''}<label class="boton terra" style="cursor:pointer;width:100%;justify-content:center;margin-top:12px">${ico('i-cam')}Elegir archivo o fotos<input type="file" id="pn-arch" multiple accept="application/pdf,.pdf,.docx,image/*" style="display:none"></label>`, '<button class="boton sec" id="pn-no">Cancelar</button>');
  $('#pn-no').onclick = cerrarModal;
  $('#pn-arch').onchange = async e => { const f = Array.from(e.target.files || []), re = !!($('#pn-re') || {}).checked; if (!f.length) return; cerrarModal(); cargando(true); let d;
    try { d = await comPrepararArchivos(f); } catch (er) { cargando(false); return aviso(esc(er.message), 'mal', 9000); } panLeer(cct, { archivos: d.archivos, texto: d.texto, nombre: f[0].name, reemplazar: re }); };
}

/* ---------------- Editar ---------------- */
function panEditar(cct, k) {
  const s = PAN_S.find(x => x[0] === k), x = panF(cct, k), base = x ? x.actualizado || '' : '';
  modal(s[1], `<div class="pan-ed"><p class="peq mudo" style="margin-top:0">${esc(s[2])}</p><textarea id="pn-t" maxlength="14000" aria-label="${esc(s[1])}">${esc(panVac(x) ? '' : x.datos.t)}</textarea><p class="ayuda" style="margin:6px 0 0">Puede pegar texto desde Word. No escriba nombres de alumnos.</p></div>`, '<button class="boton sec" id="pn-no">Cancelar</button><button class="boton sec" id="pn-g">Guardar</button><button class="boton" id="pn-gl">Guardar y marcar listo</button>');
  $('#pn-no').onclick = cerrarModal; $('#pn-g').onclick = () => panGuardar(cct, k, { t: $('#pn-t').value }, false, base); $('#pn-gl').onclick = () => panGuardar(cct, k, { t: $('#pn-t').value }, true, base);
}
function panRenglon(cct, k, n) {
  const x = panF(cct, k), L = panVac(x) ? [] : x.datos.f.slice(), r = n >= 0 ? L[n] : {}, base = x ? x.actualizado || '' : '';
  const inp = (c, t, ar, ph) => `<div class="campo"><label class="et" for="pn-${c}">${t}</label>${ar ? `<textarea id="pn-${c}" rows="${ar}" maxlength="700">${esc(r[c] || '')}</textarea>` : `<input id="pn-${c}" maxlength="80" value="${esc(r[c] || '')}" placeholder="${ph || ''}">`}</div>`;
  const cu = k === 'co' ? inp('fase', 'Fase o grado', 0, 'Ej. Fase 3, o 1.° y 2.°') + `<div class="campo"><label class="et" for="pn-campo">Campo formativo</label><select id="pn-campo"><option value="">Elija…</option>${PAN_CAMPOS.concat(r.campo && !PAN_CAMPOS.includes(r.campo) ? [r.campo] : []).map(c => `<option${c === r.campo ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div>` + inp('cont', 'Contenido', 2) + inp('pda', 'Proceso de desarrollo de aprendizaje (PDA)', 4) + inp('local', 'Cómo lo ajustan en su escuela', 3)
    : inp('cuando', 'Cuándo', 0, 'Ej. Enero y febrero') + inp('fase', 'Fase o grado', 0, 'Ej. Fase 4, o toda la escuela') + inp('proy', 'Proyecto o tema', 2) + inp('cont', 'Contenidos que trabaja', 3);
  modal(n >= 0 ? 'Cambiar renglón' : 'Agregar', cu, `${n >= 0 ? '<button class="boton sec" id="pn-q">Quitar</button>' : ''}<button class="boton sec" id="pn-no">Cancelar</button><button class="boton" id="pn-g">Guardar</button>`);
  const manda = () => panGuardar(cct, k, { f: L }, false, base);
  $('#pn-no').onclick = cerrarModal; if ($('#pn-q')) $('#pn-q').onclick = () => { L.splice(n, 1); manda(); };
  $('#pn-g').onclick = () => { const o = { of: r.of }; (k === 'co' ? ['fase', 'campo', 'cont', 'pda', 'local'] : ['cuando', 'fase', 'proy', 'cont']).forEach(c => { o[c] = $('#pn-' + c).value.trim(); }); if (!o.cont && !o.proy) return aviso(k === 'co' ? 'Escriba el contenido.' : 'Escriba el proyecto o los contenidos.', 'aviso'); if (n >= 0) L[n] = o; else L.push(o); manda(); };
}
async function panOficial(cct) {
  if (!PAN_BANCO) { const j = await conCarga(async () => { const r = await fetch('../formatos-ppie/formatos/pda.json'); if (!r.ok) throw new Error('No se pudo abrir el programa oficial. Revise su internet.'); return r.json(); }); if (!j) return; PAN_BANCO = j; }
  const E = { g: '1', c: PAN_CAMPOS[0], sel: {} }, x = panF(cct, 'co'), base = x ? x.actualizado || '' : '', ya = panVac(x) ? [] : x.datos.f;
  modal('Elegir del programa oficial', '<div id="pn-of"></div>', '<button class="boton sec" id="pn-no">Cancelar</button><button class="boton" id="pn-g">Agregar</button>');
  const fase = g => +g < 3 ? '3' : +g < 5 ? '4' : '5';
  const pinta = () => { const L = ((PAN_BANCO.campos[E.c] || {})[fase(E.g)] || []).filter(o => o.pda && o.pda[E.g]), tiene = o => ya.some(r => r.cont === o.c && String(r.fase).includes(E.g + '.°'));
    $('#pn-of').innerHTML = `<div class="et" style="margin-bottom:6px">Grado</div><div class="pan-op">${['1', '2', '3', '4', '5', '6'].map(g => `<button data-g="${g}" aria-pressed="${E.g === g}">${g}.°</button>`).join('')}</div><div class="et" style="margin:12px 0 6px">Campo formativo</div><div class="pan-op">${PAN_CAMPOS.map(c => `<button data-c="${esc(c)}" aria-pressed="${E.c === c}">${esc(c)}</button>`).join('')}</div>
      <p class="ayuda" style="margin:12px 0 0">Marque los contenidos que priorizó el colectivo. Puede cambiar de grado o de campo sin perder lo marcado.</p>${L.map(o => { const id = E.g + '|' + E.c + '|' + o.c; return `<label class="pan-of"><input type="checkbox" data-o="${esc(id)}" ${tiene(o) ? 'checked disabled' : E.sel[id] ? 'checked' : ''}><span><b>${esc(o.c)}</b><span class="ayuda" style="display:block">${esc(o.pda[E.g])}</span>${tiene(o) ? '<span class="chip ok">Ya está</span>' : ''}</span></label>`; }).join('')}`;
    $$('#pn-of [data-g]').forEach(b => b.onclick = () => { E.g = b.dataset.g; pinta(); }); $$('#pn-of [data-c]').forEach(b => b.onclick = () => { E.c = b.dataset.c; pinta(); });
    $$('#pn-of [data-o]').forEach(b => b.onchange = () => { const [g, c, ...r] = b.dataset.o.split('|'), o = L.find(z => z.c === r.join('|')); if (b.checked) E.sel[b.dataset.o] = { fase: 'Fase ' + fase(g) + ' · ' + g + '.°', campo: c, cont: o.c, pda: o.pda[g].slice(0, 700), local: '', of: 1 }; else delete E.sel[b.dataset.o]; bot(); }); bot(); };
  const bot = () => { const n = Object.keys(E.sel).length; $('#pn-g').textContent = n ? 'Agregar ' + n : 'Agregar'; };
  pinta(); $('#pn-no').onclick = cerrarModal;
  $('#pn-g').onclick = () => { const l = Object.values(E.sel); if (!l.length) return aviso('Marque al menos un contenido.', 'aviso'); panGuardar(cct, 'co', { f: ya.concat(l).sort((a, b) => String(a.fase).localeCompare(String(b.fase), 'es') || PAN_CAMPOS.indexOf(a.campo) - PAN_CAMPOS.indexOf(b.campo)) }, false, base); };
}
function panComentar(cct, k) {
  const rb = (panF(cct, k) || {}).rub || {}; let e = rb.e || '';
  modal('Comentar: ' + PAN_S.find(x => x[0] === k)[1], `<div class="pan-op" id="pn-e">${Object.keys(PAN_SUP).map(z => `<button data-e="${z}" aria-pressed="${e === z}">${PAN_SUP[z][0]}</button>`).join('')}</div><div class="campo" style="margin-top:12px"><label class="et" for="pn-n">Comentario para la escuela</label><textarea id="pn-n" rows="6" maxlength="2000">${esc(rb.nota || '')}</textarea></div><p class="ayuda" style="margin:0">La dirección lo verá aquí mismo${PAN.abierto ? '' : ' cuando usted abra este apartado a las escuelas'}. No se manda correo.</p>`, '<button class="boton sec" id="pn-no">Cancelar</button><button class="boton" id="pn-g">Guardar</button>');
  $$('#pn-e button').forEach(b => b.onclick = () => { e = e === b.dataset.e ? '' : b.dataset.e; $$('#pn-e button').forEach(y => y.setAttribute('aria-pressed', y.dataset.e === e)); });
  $('#pn-no').onclick = cerrarModal; $('#pn-g').onclick = () => accion('panRevisar', { cct, sec: k, e, nota: $('#pn-n').value }, r => { panPon(r.panFila); cerrarModal(); const y = window.scrollY; vAnalitico(); window.scrollTo(0, y); aviso('Comentario guardado.', 'ok', 2500); });
}

/* ---------------- Descargar ---------------- */
async function panBajar(cct, tipo) {
  const B = [], c = escuelaDe(cct) || {};
  PAN_S.forEach(([k, t], i) => { const x = panF(cct, k); B.push({ t: 'h', x: (i + 1) + '. ' + t });
    if (panVac(x)) return B.push({ t: 'nota', x: 'Por completar.' });
    if (k === 'co') return panGrupos(x.datos.f).forEach(g => B.push({ t: 'sub', x: g.k, c: '#1F3A6B' }, { t: 'tabla', chica: true, anchos: [28, 42, 30], cab: ['Contenido', 'PDA', 'Ajuste de la escuela'], filas: g.l.map(([r]) => [r.cont, r.pda, r.local]) }));
    if (k === 'se') return B.push({ t: 'tabla', chica: true, anchos: [16, 16, 32, 36], cab: ['Cuándo', 'Fase o grado', 'Proyecto o tema', 'Contenidos'], filas: x.datos.f.map(r => [r.cuando, r.fase, r.proy, r.cont]) });
    let l = []; const suelta = () => { if (l.length) B.push({ t: 'lista', l }); l = []; };
    x.datos.t.split(/\n+/).map(z => z.trim()).filter(Boolean).forEach(z => { if (/^[-•*]\s+/.test(z)) l.push(esc(z.replace(/^[-•*]\s+/, ''))); else { suelta(); B.push({ t: 'p', x: esc(z) }); } }); suelta(); });
  const n = panCta(cct), I = { titulo: 'Programa analítico', nivel: nombreEscuela(cct), sub: 'C.C.T. ' + cct + ' · Ciclo escolar ' + PAN.ciclo + (c.nombre ? ' · Dirección: ' + conMtro(c.nombre) : '') + (n.listo < 6 ? ' · Documento en revisión' : ''), fecha: fechaLarga(hoy()), B, pie: ZONA.nombre + ZONA.lemaTxt + ' · Elaborado en Tequio', pieWord: 'Elaborado en Tequio' };
  const b = await conCarga(() => tipo === 'word' ? sisWordInforme(I) : sisPdfInforme(I)); if (!b) return;
  descargarBlob(b, ('Programa analítico ' + PAN.ciclo + ' ' + nombreEscuela(cct)).replace(/[\\/:*?"<>|.]+/g, ' ').trim() + (tipo === 'word' ? '.docx' : '.pdf')); aviso('Descargado.', 'ok');
}

/* ---------------- Demostración ---------------- */
(function () {
  const M = { filas: null, abierto: true }, cl = x => JSON.parse(JSON.stringify(x)), CI = () => comCiclo();
  const f = (cct, sec, datos, estado, rub, fuente) => ({ id: CI() + '|' + cct + '|' + sec, cct, sec, datos, estado, rub: rub || {}, fuente: fuente || 'doc|Programa analítico.docx', actualizado: '2026-12-18T10:00:00', porNombre: 'Dirección (demostración)' });
  const sembrar = l => { M.filas = []; l.forEach((c, i) => { if (i % 4 === 3) return;
    M.filas.push(f(c, 'dx', { t: 'La escuela atiende a familias que trabajan en el campo. Muchas cambian de domicilio durante el ciclo, lo que afecta la asistencia.\n- En lectura, 4 de cada 10 alumnos requieren apoyo.\n- En cálculo mental, los grupos de 3.° y 4.° están en desarrollo.\nProblemática principal: los alumnos leen, pero les cuesta comprender y explicar lo que leyeron.\nSegunda problemática: poca participación de las familias en las tareas.\nEl colectivo acordó atender primero la comprensión lectora, porque influye en todos los campos formativos y se puede trabajar desde cualquier asignatura.' }, 'listo'),
      f(c, 'ic', { t: 'La comprensión lectora se trabaja en los cuatro campos formativos, con los ejes «Apropiación de las culturas a través de la lectura y la escritura» y «Pensamiento crítico».' }, 'listo'),
      f(c, 'cx', { t: 'Se toman ejemplos del trabajo agrícola, el cuidado del agua y las fiestas de la comunidad.\n- Contenido propio: el agua en nuestra región.' }, i % 3 ? 'revisar' : 'listo', i % 3 === 1 ? { e: 'acomp', nota: 'Muy buen inicio. Falta decir cómo se ajusta en cada fase.', por: 'Supervisión', f: '2026-12-19T09:00:00' } : null),
      f(c, 'co', { f: [{ fase: 'Fase 3 · 1.°', campo: 'Lenguajes', cont: 'Escritura de nombres en la lengua materna.', pda: 'Escribe su nombre y lo compara con los nombres de sus compañeros.', local: 'Directorio ilustrado de las familias del grupo.', of: 1 }, { fase: 'Fase 4 · 3.°', campo: 'Lenguajes', cont: 'Comprensión de textos expositivos', pda: 'Identifica las ideas principales de un texto.', local: 'Textos sobre el cuidado del agua.' }, { fase: 'Fase 5 · 5.°', campo: 'Saberes y Pensamiento Científico', cont: 'Organización e interpretación de datos', pda: 'Lee e interpreta tablas y gráficas.', local: 'Registro del consumo de agua en casa.' }] }, 'revisar'));
    if (i % 2 === 0) M.filas.push(f(c, 'se', { f: [{ cuando: 'Enero y febrero', fase: 'Toda la escuela', proy: 'Cada gota cuenta', cont: 'Textos expositivos; tablas y gráficas' }, { cuando: 'Marzo', fase: 'Fase 3', proy: 'Mi libro de cuentos', cont: 'Narración' }] }, 'revisar'));
    if (i % 3 === 0) M.filas.push(f(c, 'or', { t: 'Trabajo por proyectos, lectura diaria de 20 minutos y evaluación formativa con listas de cotejo.' }, 'listo')); }); };
  const mias = () => cfg && cfg.dir ? ['02DPR0684N'] : directores().map(c => c.cct);
  const D = () => { if (!M.filas) sembrar(mias()); const e = mias(), a = {}, u = {}; e.forEach((c, i) => { a[c] = i % 5 === 3 ? [] : [{ id: 'd' + i, n: 'Programa analítico.docx', de: 'Visita a distancia' }]; u[c] = 1; }); return { pan: { ciclo: CI(), escuelas: e, abierto: M.abierto, arch: a, ins: u, pmc: {}, filas: cl(M.filas) } }; };
  const pon = (d, x) => { const id = CI() + '|' + d.cct + '|' + d.sec, p = M.filas.find(y => y.id === id) || f(d.cct, d.sec, {}, '', {}, ''); const o = Object.assign({}, p, x); M.filas = M.filas.filter(y => y.id !== id).concat([o]); return cl(o); };
  window.DEMO_EXTRA = Object.assign(window.DEMO_EXTRA || {}, { panDatos: () => D(), panAbrir: d => { M.abierto = !!d.abierto; return D(); },
    panGuardar: d => ({ panFila: pon(d, { datos: d.datos, estado: d.listo ? 'listo' : 'revisar', actualizado: ahora(), porNombre: (S.yo || {}).nombre || '' }) }), panRevisar: d => ({ panFila: pon(d, { rub: d.e || d.nota ? { e: d.e, nota: d.nota, por: (S.yo || {}).nombre || '', f: ahora() } : {} }) }),
    panLeer: d => { const c = d.cct, t = { dx: 'Texto leído de su documento (ejemplo).', ic: 'Campos formativos y ejes que menciona su documento (ejemplo).' }; return { panFilas: Object.keys(t).map(k => pon({ cct: c, sec: k }, { datos: { t: t[k] }, estado: 'revisar', fuente: 'doc|Programa analítico.docx' })), dejo: [] }; },
    panBase: d => ({ panFilas: [pon({ cct: d.cct, sec: 'dx' }, { datos: { t: 'Propuesta de ejemplo con los resultados de la escuela.\n[Describir la comunidad]' }, estado: 'revisar', fuente: 'base|SisAT y EIA' })], dejo: [] }) });
})();
