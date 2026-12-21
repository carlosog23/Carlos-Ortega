/* ---------------- Inicio de la dirección y secciones plegables ----------------
   Lo primero que ve cada director(a): lo que sigue por hacer, accesos directos y las próximas fechas de su escuela.
   Usa los datos que Tequio ya trae; no pide nada nuevo al servidor (salvo las consultas que le tocan). */
const INI_TOPE = 5;          // pendientes a la vista; los demás, en «Ver los otros…»
const INI_DIAS = 15;         // «por vencer»: lo que vence en los próximos días

/* Todo lo que la escuela tiene por hacer, de lo más urgente a lo menos. n: 0 = vencido o por corregir, 1 = por vencer, 2 = por contestar, 3 = ya entregado, en espera de revisión */
function iniPendientes(cct) {
  const l = [], hasta = sumarDias(hoy(), INI_DIAS), rutas = [];
  if (S.acu) reuniones().flatMap(r => acuerdosReu(r.id)).filter(x => aplicaA(x, cct) && estadoDe(x.id, cct) === 'pendiente' && x.limite && x.limite <= hasta).forEach(x => {
    const v = limiteVencido(x), e = x.evidencia && S.evi ? eviDe(cct, x.evidencia) : null, r = e ? eveDe(cct, x.evidencia) : null;
    if (x.evidencia) rutas.push(normRuta(x.evidencia));
    const espera = e && nArch(e) > 0 && (!r || r.estado === 'cumple' || eviNuevo(cct, x.evidencia, e));   // ya subió: falta que la Mesa Técnica lo revise y lo palomee
    l.push({ n: espera ? 3 : v ? 0 : 1, f: x.limite, t: x.texto, s: espera ? 'Ya subió archivos · falta la revisión de su ATP' : (v ? 'Venció el ' : 'Vence el ') + fechaCorta(x.limite), obs: r && r.estado !== 'cumple' && !espera ? r.nota : '', carp: e && !espera ? e.carpetaId : '', tab: 'acuerdos' });
  });
  acuerdosDe(cct).filter(x => x.estado === 'pendiente' && x.revision && x.revision <= hasta).forEach(x =>
    l.push({ n: vencido(x) ? 0 : 1, f: x.revision, t: x.texto, s: 'Acuerdo de visita · revisión ' + fechaCorta(x.revision), tab: 'acuerdos' }));
  if (S.evi) columnasEvi().forEach(c => {
    const e = eviDe(cct, c.ruta), r = e && eveDe(cct, c.ruta), k = normRuta(c.ruta);
    if (!r || r.estado === 'cumple' || rutas.some(q => q === k || q.startsWith(k + '/'))) return;
    if (eviNuevo(cct, c.ruta, e)) return;   // ya subieron algo después de la revisión: le toca revisar a la Mesa Técnica
    l.push({ n: 0, f: '9998', t: 'Evidencia: ' + c.corto, s: r.estado === 'sin' ? 'Sin evidencia' : 'Incompleta', obs: r.nota, carp: cteCol(cct, c.ruta) ? '' : e.carpetaId, tab: cteCol(cct, c.ruta) ? 'cte' : 'evidencias' });
  });
  if (CNSD && CNSD.lista) CNSD.lista.filter(c => c.abierta && !c.contesto).forEach(c =>
    l.push({ n: c.cierre && c.cierre <= hasta ? 1 : 2, f: c.cierre || '9999', t: 'Consulta: ' + c.titulo, s: c.cierre ? 'Conteste antes del ' + fechaCorta(c.cierre) : 'Por contestar', url: c.enlace }));
  const ok = pestanas().map(t => t[0]);
  return l.filter(x => x.url || ok.includes(x.tab)).sort((a, b) => a.n - b.n || String(a.f).localeCompare(String(b.f)));
}
let iniPidio = false;
async function iniConsultas() {
  if (iniPidio || CNSD || cfg.demo || (S.version || 0) < CNSD_VER || !pestanas().some(t => t[0] === 'consultas')) return;
  iniPidio = true;
  try { const r = await api('cnsMias', {}); CNSD = { lista: r.cns || [] }; } catch (e) { return; }   // si falla, el Inicio queda igual
  if (vista.tab === 'inicio' && !$('#velo')) pintar();
}
function vInicio() {
  const cct = miCct(), c = escuelaDe(cct);
  if (!esDirector() || !c) { vista.tab = 'agenda'; return pintar(); }
  const tabs = pestanas().map(t => t[0]), hay = t => tabs.includes(t), h = new Date().getHours();
  const pend = iniPendientes(cct), ya = pend.filter(x => x.n === 0).length, enRev = pend.filter(x => x.n === 3).length, otros = pend.length - ya - enRev, atp = atpDe(cct);
  const a = S.acu ? avance(reuniones().flatMap(r => acuerdosReu(r.id)).filter(x => aplicaA(x, cct)), [cct]) : null;
  const vacias = S.evi ? columnasEvi().filter(o => { const e = eviDe(cct, o.ruta); return e && !nArch(e) && !eveDe(cct, o.ruta) && !segmentosEvi(cct, o.ruta).length; }).length : 0;
  const fila = x => `<div class="ini-p n${x.n}"><div class="ini-tx"><div class="ini-t">${esc(x.t)}</div><div class="ini-s">${esc(x.s)}</div>${x.obs ? `<div class="ini-o"><b>Lo que falta:</b> ${esc(x.obs)}</div>` : ''}</div>
    ${x.url ? `<a class="boton" href="${esc(x.url)}" target="_blank" rel="noopener">Contestar</a>` : x.carp ? `<button class="boton" data-isub="${esc(x.carp)}">Subir</button>` : `<button class="boton sec" data-iir="${x.tab}">Ver</button>`}</div>`;
  const fechas = S.act.filter(x => x.estado === 'programada' && x.fecha >= hoy() && (!(x.escuelas || []).length || x.escuelas.includes(cct))).map(x => ({ f: x.fecha, h: x.horaInicio || '', t: x.titulo, m: horario(x) + (x.lugar ? ' · ' + x.lugar : ''), id: x.id }))
    .concat(vidProximas().filter(v => vidInvitadas(v).includes(cct)).map(v => ({ f: v.fecha, h: v.horaInicio || '', t: v.titulo, m: vidHorario(v) + ' · Videollamada' })))
    .sort((x, y) => (x.f + (x.h || '00')).localeCompare(y.f + (y.h || '00'))).slice(0, 4);
  const acc = [
    S.evi && hay('evidencias') && ['subir', 'i-mas', 'Subir evidencias', 'Fotos, PDF, Word'],
    hay('cte') && ['cte', 'i-cte', 'CTE', 'Sesión, lista y productos'],
    hay('oficios') && ['oficios', 'i-lapiz', 'Hacer un oficio', 'Con el logo de su escuela'],
    hay('permisos') && ['permisos', 'i-reloj', 'Pedir un permiso', 'Permiso o facilidad'],
    hay('sisat') && ['sisat', 'i-graf', 'SisAT y EIA', 'Resultados de su escuela'],
    hay('personal') && ['personal', 'i-dir', 'Mi personal', 'Plantilla y expedientes'],
    hay('ppie') && ['ppie', 'i-pend', 'Protocolos PPIE', 'Qué hacer ante una situación'],
    hay('herramientas') && ['herramientas', 'i-tlm', 'Tlamatini', 'Formatos y documentos'],
    window.Comunidad && Comunidad.estado() !== 'apagado' && ['ayuda', 'i-tel', 'Pedir ayuda', 'A la Supervisión']
  ].filter(Boolean);
  $('#vista').innerHTML = `${membrete(true)}
  <div class="ini-cab"><div><h1>${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}</h1>
    <div class="mudo">${esc(c.escuela)}${atp ? ' · Su ATP: ' + esc(nombreCorto(atp.nombre)) : ''}</div></div>
    ${a && hay('acuerdos') ? `<button class="ini-av" data-iir="acuerdos" aria-label="Avance de su escuela: ${a.pct} por ciento a la fecha. Ver el detalle"><b>${a.pct}%</b><span>avance<br>a la fecha</span></button>` : ''}</div>
  <section class="tarjeta ini-hacer"><h2>${pend.length ? 'Lo que sigue por hacer' : 'Su escuela está al corriente'}</h2>
    <p class="peq mudo">${pend.length ? [ya ? plural(ya, 'vencido o por completar', 'vencidos o por completar') : '', otros ? plural(otros, 'próximo', 'próximos') : '', enRev ? plural(enRev, 'en revisión', 'en revisión') : ''].filter(Boolean).join(' · ') : 'No tiene nada vencido ni por vencer en los próximos ' + INI_DIAS + ' días. ¡Gracias por su trabajo!'}</p>
    ${pend.slice(0, INI_TOPE).map(fila).join('')}
    ${pend.length > INI_TOPE ? `<details class="ini-mas"><summary>Ver ${pend.length - INI_TOPE === 1 ? 'el otro' : 'los otros ' + (pend.length - INI_TOPE)}</summary>${pend.slice(INI_TOPE).map(fila).join('')}</details>` : ''}
    ${vacias && hay('evidencias') ? `<button class="ini-vac" data-iir="evidencias">${plural(vacias, 'carpeta de evidencias sigue vacía', 'carpetas de evidencias siguen vacías')} ›</button>` : ''}</section>
  <h2 class="ini-h">¿Qué necesita hacer?</h2>
  <div class="ini-acc">${acc.map(([k, i, t, s]) => `<button data-iacc="${k}">${ico(i)}<b>${t}</b><span>${s}</span></button>`).join('')}</div>
  <section class="tarjeta" style="margin-top:18px"><div class="ini-fcab"><h2>Próximas fechas</h2><button class="boton sec chico" data-iir="agenda">Ver la agenda</button></div>
    <div class="lista-act">${fechas.length ? fechas.map(x => { const d = deIso(x.f), cu = `<div class="fecha"><b>${d.getDate()}</b><span>${MESES[d.getMonth()].slice(0, 3)}</span></div><div class="cuerpo"><div class="t">${esc(x.t)}</div><div class="m"><span>${esc(x.m)}</span></div></div>`; return x.id ? `<button class="act" data-act="${esc(x.id)}">${cu}</button>` : `<div class="act" style="cursor:default">${cu}</div>`; }).join('') : '<div class="vacio peq">No hay fechas programadas para su escuela.</div>'}</div></section>
  <div style="margin-top:16px">${tqInstalarAgendaHTML()}</div>`;
  const ir = t => { vista.tab = t; pintar(); window.scrollTo(0, 0); };
  $$('[data-iir]').forEach(b => b.onclick = () => ir(b.dataset.iir));
  $$('[data-isub]').forEach(b => b.onclick = () => formSubir(cct, b.dataset.isub));
  $$('[data-iacc]').forEach(b => b.onclick = () => b.dataset.iacc === 'subir' ? formSubir(cct) : b.dataset.iacc === 'ayuda' ? Comunidad.ayuda() : ir(b.dataset.iacc));
  $$('#vista [data-act]').forEach(b => b.onclick = () => detalleActividad(b.dataset.act));
  tqInstalarAgendaEnlazar();
  iniConsultas();
}

/* ---- Secciones plegables ----
   En las pantallas largas, cada sección muestra su título y se abre al tocarla. Se aplica sobre lo ya pintado, sin cambiar
   el contenido: al imprimir sale todo. Lo que cada quien abre se respeta mientras Tequio siga abierto. */
const PLG = {
  sisat: { sel: '.tarjeta', no: /^(Diagnóstico|Conclusión)/ }, eia: { sel: '.tarjeta', no: /^(Diagnóstico|Por campo)/ },
  acuerdos: { sel: '.tarjeta', no: /^(Avance de|Avance general|Avance por escuela|Escuelas de|Pendientes de|Acuerdos de las visitas)/ },
  evidencias: { sel: '.tarjeta', no: /^(Escuela por carpeta|Carpetas de)/ },
  permisos: { sel: '.prm-h2', no: /^(Solicitudes por atender|Mis solicitudes)/ }
};
const PLG_ALTO = 330;        // las secciones cortas se quedan como están
const plgEdo = new Map();
function plegar() {
  const cf = S && PLG[vista.tab], v = $('#vista'); if (!cf || !v || document.body.classList.contains('cmp-app')) return;
  const nuevas = [];
  $$(cf.sel, v).forEach(el => {
    if (el.dataset.plg || el.tagName === 'DETAILS' || el.parentElement.closest('[data-plg]')) return;
    el.dataset.plg = '1';
    const esH = cf.sel === '.prm-h2', cab = esH ? el : el.querySelector(':scope > .seccion-t:first-child, :scope > .reunion-cab');
    if (!cab) return;
    const tit = (cab.matches('.reunion-cab') ? cab.querySelector('h2') : cab).textContent.trim();
    if (cf.no.test(tit)) return;
    const partes = [];
    if (esH) for (let n = el.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) partes.push(n);
    else partes.push(...[...el.children].filter(n => n !== cab));
    if (partes.reduce((s, n) => s + n.offsetHeight, 0) < PLG_ALTO) return;
    nuevas.push({ cab, partes, k: vista.tab + '|' + (el.id || tit.replace(/[\d(].*$/, '')) });
  });
  nuevas.forEach(({ cab, partes, k }) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'plg-b'; b.innerHTML = '<span></span>' + ico('i-der');
    const poner = ab => { partes.forEach(n => n.classList.toggle('plg-oculta', !ab)); cab.classList.toggle('plg-ab', ab); b.setAttribute('aria-expanded', ab); b.firstChild.textContent = ab ? 'Cerrar' : 'Ver'; };
    cab.classList.add('plg-cab'); cab.appendChild(b); poner(plgEdo.get(k) === true);
    cab._plg = () => { plgEdo.set(k, true); poner(true); };
    cab.addEventListener('click', e => { const t = e.target.closest('button,a,select,input'); if (t && t !== b) return; const ab = !cab.classList.contains('plg-ab'); plgEdo.set(k, ab); poner(ab); });
  });
}
document.addEventListener('DOMContentLoaded', () => { new MutationObserver(plegar).observe(document.getElementById('app'), { childList: true, subtree: true }); plegar(); });
// un enlace a una reunión («Avance por reunión») la abre además de llevar a ella
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#r-"]'); if (!a) return; const d = document.getElementById(a.getAttribute('href').slice(1)), c = d && d.querySelector('.plg-cab'); if (c && c._plg) c._plg(); });
