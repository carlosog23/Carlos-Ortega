'use strict';
/* =========================================================
   TEQUIO · Programa analítico: seguimiento en cada CTE (segunda etapa, servidor v169)
   © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez.
   Por sesión y grado o fase: contenidos trabajados, qué funcionó, qué se ajusta y qué apoyo hace falta. En multigrado se registra junto.
   Lo captura la dirección; el docente puede mandar lo de su grado desde Tlamatini Aula (es opcional). La Supervisión comenta por sesión.
   No cuenta en el avance de la escuela ni manda correos.
   ========================================================= */
const PAS_E = { si: ['Trabajado', 'ok'], proc: ['En proceso', 'aviso'], ret: ['Se retoma', 'terra'] };
const PAS_G = ['1', '2', '3', '4', '5', '6'], PAS_ORD = ['', '1.ª', '2.ª', '3.ª', '4.ª', '5.ª', '6.ª', '7.ª', '8.ª'];
const pasNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
/* Grados de «Fase 3 · 1.°», «Fases 3 y 4», «1.° y 2.°»… (igual que pasDeFase_ del servidor). Sin dato: todos. */
function pasDeFase(t) {
  t = pasNorm(t); const re = /fases?\s*[3-5](\s*(,|y|e|-|a)\s*[3-5](?!\s*[.°º]))*/g, F = t.match(re) || [], r = t.replace(re, ' '), un = l => [...new Set(l)].sort();
  const g = (r.match(/[1-6]/g) || []).concat(['primer', 'segund', 'tercer', 'cuart', 'quint', 'sext'].map((x, i) => r.includes(x) ? String(i + 1) : '').filter(Boolean));
  if (g.length) return un(g);
  const f = F.join(' ').match(/[3-5]/g) || []; return f.length ? un(f.flatMap(x => [String(x * 2 - 5), String(x * 2 - 4)])) : PAS_G;
}
const pasGr = l => l.length === 6 ? 'Toda la escuela' : l.map(g => g + '.°').join(', ').replace(/, ([^,]*)$/, ' y $1');
const pasClave = r => pasNorm(r.fase) + '|' + pasNorm(r.cont);
const pasRegs = (cct, n) => PAN.seg.filter(x => x.cct === cct && x.origen !== 'sup' && (!n || x.ses === n)).sort((a, b) => a.ses - b.ses || a.grados.join().localeCompare(b.grados.join()) || String(a.actualizado).localeCompare(String(b.actualizado)));
const pasSup = (cct, n) => (PAN.seg.find(x => x.cct === cct && x.origen === 'sup' && x.ses === n) || {}).rub || {};
const pasCon = (cct, n) => PAS_G.filter(g => pasRegs(cct, n).some(x => x.grados.includes(g)));
/* La sesión que toca: la próxima, o la que acaba de pasar (hasta 14 días después se sigue capturando) */
function pasActual() { const d = new Date(hoy() + 'T12:00:00'); d.setDate(d.getDate() - 14); const lim = d.toLocaleDateString('en-CA'), l = PAN.ses.filter(s => !s.f || s.f >= lim); return (l[0] || PAN.ses[PAN.ses.length - 1] || { n: 0 }).n; }
const pasFecha = n => { const s = PAN.ses.find(x => x.n === n); return s && s.f ? fechaCorta(s.f) : ''; };
/* Cómo va cada contenido priorizado: lo último que se dijo de él; si dos grados difieren en la misma sesión, queda lo que falta */
function pasAvance(cct, hasta) {
  const x = panF(cct, 'co'), L = panVac(x) ? [] : x.datos.f, m = {}, peso = { si: 1, proc: 2, ret: 3 };
  pasRegs(cct).filter(r => !hasta || r.ses <= hasta).forEach(r => (r.datos.c || []).forEach(c => { const k = pasClave(c), a = m[k]; if (!a || a.ses < r.ses || peso[c.e] > peso[a.e]) m[k] = { e: c.e, ses: r.ses }; }));
  return L.map(r => ({ r, v: m[pasClave(r)] || null }));
}
const pasPon = x => { PAN.seg = PAN.seg.filter(y => y.id !== x.id).concat([x]); };
const pasRe = () => { const y = window.scrollY; vAnalitico(); window.scrollTo(0, y); };
const pasTabs = () => `<div class="pan-op" style="margin-bottom:14px">${[['prog', 'El programa'], ['cte', 'Seguimiento en el CTE']].map(([k, t]) => `<button data-pntab="${k}" aria-pressed="${(vista.panTab || 'prog') === k}">${t}</button>`).join('')}</div>`;
const pasTabsOn = () => $$('[data-pntab]').forEach(b => b.onclick = () => { vista.panTab = b.dataset.pntab; vAnalitico(); });

(function () {
  const st = document.createElement('style');
  st.textContent = `
.pas-ses{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.pas-ses button{font:inherit;border:1.5px solid var(--borde);background:var(--papel);border-radius:12px;padding:8px 14px;cursor:pointer;color:inherit;text-align:left;line-height:1.25}.pas-ses b{display:block}.pas-ses span{font-size:13.5px;color:var(--gris)}
.pas-ses button[aria-pressed=true]{border-color:var(--indigo);box-shadow:inset 0 0 0 1px var(--indigo);background:#EDF1F9}
.pas-gr{display:flex;gap:6px;flex-wrap:wrap}.pas-gr span{min-width:38px;height:34px;padding:0 8px;border-radius:9px;display:grid;place-content:center;font-weight:700;background:var(--arena-2);color:var(--gris)}.pas-gr .si{background:var(--ok-f);color:var(--ok)}
.pas-reg{padding:16px 18px;margin-bottom:12px}.pas-reg h3{font-size:18px;flex:1 1 180px}
.pas-l{margin:8px 0 0;padding:0;list-style:none}.pas-l li{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;padding:7px 0;border-top:1px solid var(--borde);font-size:14.5px;line-height:1.4}
.pas-d{margin:10px 0 0;font-size:15px;white-space:pre-line;overflow-wrap:anywhere}.pas-d b{display:block;font-size:13.5px;color:var(--terra-d)}
.pas-c{border-top:1px solid var(--borde);padding:10px 0}.pas-c p{margin:0 0 7px;font-size:14.5px;line-height:1.4}.pas-c .pan-op button{padding:6px 12px;font-size:14px}
.pas-lista{max-height:38vh;overflow:auto;border:1px solid var(--borde);border-radius:10px;padding:0 12px}.pas-lista .pas-c:first-child{border-top:0}
.pas-barra{height:10px;border-radius:99px;background:var(--arena-2);overflow:hidden;display:flex;margin-top:8px}.pas-barra i{display:block;height:100%}
td.pas-n{text-align:center}`;
  document.head.appendChild(st);
})();

/* ---------------- Todas las escuelas ---------------- */
function pasZona(escs) {
  const h = hoy(), act = pasActual();
  const celda = (c, s) => { const n = pasCon(c.cct, s.n).length, e = pasSup(c.cct, s.n).e; return `<td class="pas-n">${n ? `<span class="chip ${n === 6 ? 'ok' : 'aviso'}">${n} de 6</span>` : s.f && s.f < h ? '<span class="chip">Sin registro</span>' : '<span class="mudo">—</span>'}${e === 'acomp' ? '<div class="ayuda">Acompañar</div>' : ''}</td>`; };
  const fila = c => { const A = pasAvance(c.cct), n = A.filter(x => x.v && x.v.e === 'si').length;
    return `<tr data-pnesc="${c.cct}" style="cursor:pointer"><td class="esc-col"><b>${esc(c.escuela)}</b><div class="ayuda">${esc(c.municipio)}${c.multigrado ? ' · multigrado' : ''}</div></td>${PAN.ses.map(s => celda(c, s)).join('')}<td class="pas-n">${A.length ? n + ' de ' + A.length : '—'}</td><td><button class="boton sec chico" data-pnesc="${c.cct}">Ver</button></td></tr>`; };
  const con = escs.filter(c => pasCon(c.cct, act).length).length, doc = PAN.seg.filter(x => x.origen === 'doc' && x.ses === act).length, ap = escs.flatMap(c => pasRegs(c.cct, act).filter(r => r.datos.ap).map(r => [c, r]));
  return `<div class="com-cifras"><div class="com-cif"><b>${con} de ${escs.length}</b><span>escuelas con registro en la ${PAS_ORD[act]} sesión${pasFecha(act) ? ' (' + esc(pasFecha(act)) + ')' : ''}</span></div><div class="com-cif"><b>${doc}</b><span>aportes de docentes en esa sesión</span></div><div class="com-cif"><b>${ap.length}</b><span>piden apoyo</span></div></div>
  <p class="ayuda" style="margin:0 0 8px">Cada casilla dice cuántos de los 6 grados ya tienen registro en esa sesión del CTE.</p>
  <div class="tarjeta"><div class="matriz-caja"><table class="matriz"><thead><tr><th class="esc-col">Escuela</th>${PAN.ses.map(s => `<th style="text-align:center">${PAS_ORD[s.n]}<div class="ayuda" style="font-weight:400">${s.f ? esc(fechaCorta(s.f)) : ''}</div></th>`).join('')}<th style="text-align:center">Contenidos trabajados</th><th></th></tr></thead><tbody>${escs.map(fila).join('')}</tbody></table></div></div>
  ${ap.length ? `<div class="tarjeta pas-reg" style="margin-top:14px"><h3>Apoyos que piden para esta sesión</h3><ul class="pas-l">${ap.map(([c, r]) => `<li><span><b>${esc(c.escuela)}</b> · ${esc(pasGr(r.grados))}<br>${esc(r.datos.ap)}</span></li>`).join('')}</ul></div>` : ''}`;
}

/* ---------------- Una escuela ---------------- */
function pasEscuela(cct) {
  const n = PAN.ses.some(s => s.n === vista.pasSes) ? vista.pasSes : pasActual(), R = pasRegs(cct, n), G = pasCon(cct, n), A = pasAvance(cct), q = e => A.filter(x => x.v && x.v.e === e).length, rb = pasSup(cct, n);
  const reg = x => { const d = x.datos, dato = (t, v) => v ? `<div class="pas-d"><b>${t}</b>${esc(v)}</div>` : '';
    return `<div class="tarjeta pas-reg"><div class="pan-cab"><h3>${esc(pasGr(x.grados))}</h3>${x.origen === 'doc' ? '<span class="chip">Enviado por su docente</span>' : ''}</div>
      ${(d.c || []).length ? `<ul class="pas-l">${d.c.map(c => `<li><span>${esc(c.cont)}</span><span class="chip ${PAS_E[c.e][1]}">${PAS_E[c.e][0]}</span></li>`).join('')}</ul>` : ''}
      ${dato('Qué se trabajó', d.tr)}${dato('Qué funcionó', d.fu)}${dato('Qué se ajusta', d.aj)}${dato('Qué apoyo se necesita', d.ap)}
      <div class="pan-pie">${x.origen === 'dir' ? `<button class="boton sec chico" data-psed="${esc(x.id)}">${ico('i-lapiz')}Corregir</button>` : ''}<button class="boton sec chico" data-psq="${esc(x.id)}">Quitar</button></div>
      <p class="ayuda" style="margin:10px 0 0">${esc([x.porNombre ? (x.origen === 'doc' ? x.porNombre : nombreCorto(x.porNombre)) : '', fechaCorta(String(x.actualizado).slice(0, 10))].filter(Boolean).join(' · '))}</p></div>`; };
  const pc = v => A.length ? (100 * v / A.length).toFixed(1) : 0;
  return `<div class="pas-ses">${PAN.ses.map(s => `<button data-psn="${s.n}" aria-pressed="${s.n === n}"><b>${PAS_ORD[s.n]} sesión</b><span>${s.f ? esc(fechaCorta(s.f)) : 'Sin fecha'}</span></button>`).join('')}</div>
  <div class="tarjeta pad" style="margin-bottom:12px"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1 1 240px"><b>${G.length === 6 ? 'Los seis grados ya tienen registro' : G.length ? G.length + ' de 6 grados con registro' : 'Aún no hay registros en esta sesión'}</b><div class="pas-gr" style="margin-top:8px">${PAS_G.map(g => `<span class="${G.includes(g) ? 'si' : ''}">${g}.°</span>`).join('')}</div></div><button class="boton terra" id="ps-mas">${ico('i-mas')}Registrar</button></div>
    <p class="peq mudo" style="margin:10px 0 0">Puede registrar un grado, una fase o varios grados juntos. ${PAN.abierto ? 'Cada docente también puede enviar lo de su grado desde Tlamatini Aula, si así lo prefiere.' : 'Cuando usted abra este apartado, cada docente también podrá enviar lo de su grado desde Tlamatini Aula, si así lo prefiere.'}</p></div>
  ${A.length ? `<div class="tarjeta pad" style="margin-bottom:12px"><b>${q('si')} de ${A.length} contenidos del programa ya se trabajaron</b><div class="pas-barra" role="img" aria-label="Trabajados ${q('si')}, en proceso ${q('proc')}, se retoman ${q('ret')}"><i style="width:${pc(q('si'))}%;background:var(--ok)"></i><i style="width:${pc(q('proc'))}%;background:#E0A526"></i><i style="width:${pc(q('ret'))}%;background:var(--terra)"></i></div><p class="ayuda" style="margin:8px 0 0">${q('proc')} en proceso · ${q('ret')} se retoman · ${A.length - q('si') - q('proc') - q('ret')} sin registro. Suma todas las sesiones del ciclo.</p></div>` : '<div class="aviso-caja">El programa todavía no tiene contenidos en el apartado 4. Puede registrar con texto; cuando los tenga, aquí se marcará cuáles ya se trabajaron.</div>'}
  ${rb.e || rb.nota ? `<div class="pan-sup ${rb.e || ''}" style="margin:0 0 12px"><b>Supervisión${rb.e ? ': ' + PAN_SUP[rb.e][0] : ''}</b>${rb.nota ? '\n' + esc(rb.nota) : ''}<div class="ayuda">${esc(nombreCorto(rb.por || ''))} · ${esc(fechaCorta(String(rb.f || '').slice(0, 10)))}</div></div>` : ''}
  ${R.map(reg).join('')}${R.some(x => x.datos.aj) ? '<div class="tarjeta pad"><b>¿Ya acordaron los ajustes?</b><p class="peq" style="margin:4px 0 10px">Pase a su programa lo que el colectivo decidió cambiar, para que quede al día.</p><button class="boton sec" id="ps-ir">Ir a ajustar el programa</button></div>' : ''}`;
}
function pasCab(cct) {
  const n = PAN.ses.some(s => s.n === vista.pasSes) ? vista.pasSes : pasActual(), rb = pasSup(cct, n), hay = pasRegs(cct, n).length;
  return (hay ? '<button class="boton" id="ps-word">Descargar en Word</button><button class="boton sec" id="ps-pdf">Descargar en PDF</button>' : '') + (esMesa() ? `<button class="boton sec" id="ps-rv">${rb.e || rb.nota ? 'Cambiar comentario' : 'Comentar a la escuela'}</button>` : '');
}
function pasCablear(cct) {
  const n = PAN.ses.some(s => s.n === vista.pasSes) ? vista.pasSes : pasActual(), on = (id, f) => { if ($(id)) $(id).onclick = f; };
  $$('[data-psn]').forEach(b => b.onclick = () => { vista.pasSes = +b.dataset.psn; pasRe(); });
  on('#ps-mas', () => pasEditar(cct, n)); on('#ps-ir', () => { vista.panTab = 'prog'; vAnalitico(); window.scrollTo(0, 0); }); on('#ps-word', () => pasBajar(cct, n, 'word')); on('#ps-pdf', () => pasBajar(cct, n, 'pdf')); on('#ps-rv', () => pasComentar(cct, n));
  $$('[data-psed]').forEach(b => b.onclick = () => pasEditar(cct, n, PAN.seg.find(x => x.id === b.dataset.psed)));
  $$('[data-psq]').forEach(b => b.onclick = () => { const x = PAN.seg.find(y => y.id === b.dataset.psq);
    modal('Quitar registro', `<p style="margin:0">Se quitará lo de ${esc(pasGr(x.grados))} en la ${PAS_ORD[n]} sesión${x.origen === 'doc' ? ', que envió ' + esc(x.porNombre) : ''}. No se puede recuperar.</p>`, '<button class="boton sec" id="ps-no">Cancelar</button><button class="boton" id="ps-si">Quitar</button>');
    $('#ps-no').onclick = cerrarModal; $('#ps-si').onclick = () => { cerrarModal(); accion('pasQuitar', { cct, id: x.id }, r => { PAN.seg = PAN.seg.filter(y => y.id !== r.quitado); pasRe(); aviso('Registro quitado.', 'ok', 2500); }); }; });
}
function pasEditar(cct, n, x) {
  const co = panF(cct, 'co'), L = panVac(co) ? [] : co.datos.f, d = x ? x.datos : {}, E = { g: x ? x.grados.slice() : [], c: {} };
  (d.c || []).forEach(c => { E.c[pasClave(c)] = c; });
  const area = (id, t, v, max, ay) => `<div class="campo"><label class="et" for="ps-${id}">${t}</label><textarea id="ps-${id}" rows="3" maxlength="${max}" placeholder="${ay}">${esc(v || '')}</textarea></div>`;
  modal(`${x ? 'Corregir registro' : 'Registrar'} · ${PAS_ORD[n]} sesión`, `<div class="et" style="margin-bottom:6px">Grados (marque varios si trabajan juntos)</div><div class="pan-op" id="ps-g">${PAS_G.map(g => `<button data-g="${g}" aria-pressed="false">${g}.°</button>`).join('')}<button data-g="*" aria-pressed="false">Todos</button></div><div id="ps-c" style="margin:14px 0"></div>
    ${area('tr', 'Qué se trabajó', d.tr, 1500, 'Proyectos o actividades, en pocas palabras')}${area('fu', 'Qué funcionó', d.fu, 1500, 'Lo que conviene conservar')}${area('aj', 'Qué se ajusta en el programa', d.aj, 1500, 'Lo que hay que cambiar, agregar o mover')}${area('ap', 'Qué apoyo se necesita', d.ap, 1000, 'Opcional')}<p class="ayuda" style="margin:0">No escriba nombres de alumnos.</p>`,
    '<button class="boton sec" id="ps-no">Cancelar</button><button class="boton" id="ps-ok">Guardar</button>');
  const lista = () => L.filter(r => r.cont && pasDeFase(r.fase).some(g => E.g.includes(g)));
  const pinta = () => { $$('#ps-g button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === '*' ? E.g.length === 6 : E.g.includes(b.dataset.g))); const V = lista();
    $('#ps-c').innerHTML = !E.g.length ? '' : V.length ? `<div class="et" style="margin-bottom:6px">Contenidos de su programa: marque solo los que trabajaron</div><div class="pas-lista">${V.map((r, i) => { const v = (E.c[pasClave(r)] || {}).e; return `<div class="pas-c"><p>${esc(r.cont)}<span class="ayuda" style="display:block">${esc([r.fase, r.campo].filter(Boolean).join(' · '))}</span></p><div class="pan-op">${Object.keys(PAS_E).map(k => `<button data-c="${i}|${k}" aria-pressed="${v === k}">${PAS_E[k][0]}</button>`).join('')}</div></div>`; }).join('')}</div>` : L.length ? '<p class="ayuda" style="margin:0">El programa no tiene contenidos de esos grados. Descríbalo abajo.</p>' : '';
    $$('#ps-c [data-c]').forEach(b => b.onclick = () => { const [i, k] = b.dataset.c.split('|'), r = V[+i], q = pasClave(r); if ((E.c[q] || {}).e === k) delete E.c[q]; else E.c[q] = { fase: r.fase, campo: r.campo, cont: r.cont, e: k }; b.parentNode.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === b && !!E.c[q])); }); };
  $$('#ps-g button').forEach(b => b.onclick = () => { const g = b.dataset.g; E.g = g === '*' ? (E.g.length === 6 ? [] : PAS_G.slice()) : E.g.includes(g) ? E.g.filter(y => y !== g) : E.g.concat([g]).sort(); pinta(); });
  pinta(); $('#ps-no').onclick = cerrarModal;
  $('#ps-ok').onclick = () => { if (!E.g.length) return aviso('Marque al menos un grado.', 'aviso');
    /* lo que ya no está en el programa se conserva; lo de grados que se desmarcaron, no */
    const datos = { c: Object.values(E.c).filter(c => pasDeFase(c.fase).some(g => E.g.includes(g))) }; ['tr', 'fu', 'aj', 'ap'].forEach(k => { datos[k] = $('#ps-' + k).value.trim(); });
    if (!datos.c.length && !datos.tr && !datos.fu && !datos.aj && !datos.ap) return aviso('Marque un contenido o escriba qué se trabajó.', 'aviso');
    accion('pasGuardar', { cct, ses: n, id: x ? x.id : '', base: x ? x.actualizado : '', grados: E.g, datos }, r => { pasPon(r.pasFila); cerrarModal(); pasRe(); aviso('Guardado.', 'ok', 2500); }); };
}
function pasComentar(cct, n) {
  const rb = pasSup(cct, n); let e = rb.e || '';
  modal(`Comentar · ${PAS_ORD[n]} sesión`, `<div class="pan-op" id="ps-e">${Object.keys(PAN_SUP).map(z => `<button data-e="${z}" aria-pressed="${e === z}">${PAN_SUP[z][0]}</button>`).join('')}</div><div class="campo" style="margin-top:12px"><label class="et" for="ps-n">Comentario para la escuela</label><textarea id="ps-n" rows="6" maxlength="2000">${esc(rb.nota || '')}</textarea></div><p class="ayuda" style="margin:0">La dirección lo verá aquí mismo${PAN.abierto ? '' : ' cuando usted abra este apartado a las escuelas'}. No se manda correo.</p>`, '<button class="boton sec" id="ps-no">Cancelar</button><button class="boton" id="ps-ok">Guardar</button>');
  $$('#ps-e button').forEach(b => b.onclick = () => { e = e === b.dataset.e ? '' : b.dataset.e; $$('#ps-e button').forEach(y => y.setAttribute('aria-pressed', y.dataset.e === e)); });
  $('#ps-no').onclick = cerrarModal; $('#ps-ok').onclick = () => accion('pasRevisar', { cct, ses: n, e, nota: $('#ps-n').value }, r => { pasPon(r.pasFila); cerrarModal(); pasRe(); aviso('Comentario guardado.', 'ok', 2500); });
}
async function pasBajar(cct, n, tipo) {
  const c = escuelaDe(cct) || {}, B = [], A = pasAvance(cct, n), q = e => A.filter(x => x.v && x.v.e === e).length;
  if (A.length) B.push({ t: 'p', x: `<b>${q('si')} de ${A.length}</b> contenidos del programa trabajados hasta esta sesión; ${q('proc')} en proceso y ${q('ret')} se retoman.` });
  pasRegs(cct, n).forEach(r => { const d = r.datos; B.push({ t: 'h', x: pasGr(r.grados) });
    if ((d.c || []).length) B.push({ t: 'tabla', chica: true, anchos: [48, 30, 22], cab: ['Contenido', 'Campo formativo', 'Cómo va'], filas: d.c.map(y => [y.cont, y.campo, PAS_E[y.e][0]]) });
    [['Qué se trabajó', d.tr], ['Qué funcionó', d.fu], ['Qué se ajusta', d.aj], ['Qué apoyo se necesita', d.ap]].forEach(([t, v]) => { if (v) B.push({ t: 'p', x: `<b>${t}:</b> ${esc(v).replace(/\n+/g, ' ')}` }); }); });
  const I = { titulo: 'Seguimiento del programa analítico', nivel: nombreEscuela(cct), sub: 'C.C.T. ' + cct + ' · ' + PAS_ORD[n] + ' sesión del CTE' + (pasFecha(n) ? ', ' + pasFecha(n) : '') + ' · Ciclo escolar ' + PAN.ciclo + (c.nombre ? ' · Dirección: ' + conMtro(c.nombre) : ''), fecha: fechaLarga(hoy()), B, pie: ZONA.nombre + ZONA.lemaTxt + ' · Elaborado en Tequio', pieWord: 'Elaborado en Tequio' };
  const b = await conCarga(() => tipo === 'word' ? sisWordInforme(I) : sisPdfInforme(I)); if (!b) return;
  descargarBlob(b, ('Seguimiento programa analítico ' + n + 'a sesión ' + nombreEscuela(cct)).replace(/[\\/:*?"<>|.]+/g, ' ').trim() + (tipo === 'word' ? '.docx' : '.pdf')); aviso('Descargado.', 'ok');
}

/* ---------------- Demostración ---------------- */
(function () {
  let R = null; const cl = x => JSON.parse(JSON.stringify(x)), SES = [[4, '2027-01-29'], [5, '2027-02-26'], [6, '2027-04-30'], [7, '2027-05-28'], [8, '2027-06-25']].map(([n, f]) => ({ n, f }));
  const f = (id, cct, grados, datos, origen, por) => ({ id, cct, ses: 4, grados, datos, origen, rub: {}, actualizado: '2026-12-28T10:00:00', porNombre: por });
  const sembrar = es => { R = []; es.forEach((c, i) => { if (i % 4 === 3) return;
    R.push(f('pas-a' + i, c, ['1', '2'], { c: [{ fase: 'Fase 3 · 1.°', campo: 'Lenguajes', cont: 'Escritura de nombres en la lengua materna.', e: 'si' }], tr: 'Directorio ilustrado de las familias del grupo.', fu: 'Trabajar en parejas de 1.° y 2.°.', aj: 'Dedicar una semana más a la escritura de nombres.', ap: i === 0 ? 'Material para lectura inicial.' : '' }, 'dir', 'Dirección (demostración)'));
    if (i % 2 === 0) R.push(f('pas-b' + i, c, ['3'], { c: [{ fase: 'Fase 4 · 3.°', campo: 'Lenguajes', cont: 'Comprensión de textos expositivos', e: 'proc' }], tr: '', fu: 'Leer textos sobre el agua de la comunidad.', aj: '', ap: '' }, 'doc', 'Mtra. Rosa Ejemplo'));
  }); const s = es[0]; R.push(Object.assign(f('sup0', s, [], {}, 'sup', 'Supervisión'), { rub: { e: 'bien', nota: 'Buen registro. Conviene pasar el ajuste de 1.° al apartado 5 del programa.', por: 'Supervisión', f: '2026-12-28T12:00:00' } })); };
  const D = window.DEMO_EXTRA, con = g => d => { const r = g(d); if (!R) sembrar(r.pan.escuelas); r.pan.ses = cl(SES); r.pan.seg = cl(R); return r; };
  D.panDatos = con(D.panDatos); D.panAbrir = con(D.panAbrir);
  const pon = o => { R = R.filter(x => x.id !== o.id).concat([o]); return { pasFila: cl(o) }; };
  D.pasGuardar = d => pon({ id: d.id || 'pas-' + Math.random().toString(36).slice(2), cct: d.cct, ses: d.ses, grados: d.grados, datos: d.datos, origen: 'dir', rub: {}, actualizado: ahora(), porNombre: (S.yo || {}).nombre || '' });
  D.pasQuitar = d => { R = R.filter(x => x.id !== d.id); return { quitado: d.id }; };
  D.pasRevisar = d => pon({ id: (R.find(x => x.origen === 'sup' && x.cct === d.cct && x.ses === d.ses) || {}).id || 'sup' + d.cct + d.ses, cct: d.cct, ses: d.ses, grados: [], datos: {}, origen: 'sup', rub: d.e || d.nota ? { e: d.e, nota: d.nota, por: (S.yo || {}).nombre || '', f: ahora() } : {}, actualizado: ahora(), porNombre: '' });
})();
