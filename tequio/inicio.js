/* ---------------- Inicio de la dirección, Inicio de la Supervisión y secciones plegables ----------------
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
    l.push({ n: espera ? 3 : v ? 0 : 1, f: x.limite, t: cortoAcu(x.texto), id: x.id, cns: /^Contestar la consulta/i.test(x.texto), s: espera ? 'Ya subió archivos · falta la revisión de su ATP' : (v ? 'Venció el ' : 'Vence el ') + fechaCorta(x.limite), obs: r && r.estado !== 'cumple' && !espera ? r.nota : '', carp: e && !espera ? e.carpetaId : '', tab: 'acuerdos' });
  });
  acuerdosDe(cct).filter(x => x.estado === 'pendiente' && x.revision && x.revision <= hasta).forEach(x =>
    l.push({ n: vencido(x) ? 0 : 1, f: x.revision, t: cortoAcu(x.texto), s: 'Acuerdo de visita · revisión ' + fechaCorta(x.revision), tab: 'acuerdos' }));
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
/* Nombre corto de un acuerdo: quita el verbo inicial y corta donde empieza la explicación. El texto completo se ve con «Ver». */
function cortoAcu(t) {
  t = String(t || '').replace(/\s+/g, ' ').trim();
  const q = t.match(/^Contestar la consulta «([^»]+)»/i); if (q) return 'Consulta: ' + q[1];
  let c = t.replace(/^Mes de \S+:\s*/i, '');
  const h = c.match(/^([^:]{8,52}):\s/), base = c;
  c = h ? h[1] : c;
  const v = c.match(/^(?:(?:subir|entregar|remitir|realizar|enviar|elaborar|integrar|conformar|tomar|contar con|tener|asegurar|conocer|utilizar|dominar|desarrollar|considerar|analizar|aplicar|compartir|llevar|dar|hacer|presentar|registrar|participar en|asistir a)(?: y | |$))+/i);
  if (v) { const r = c.slice(v[0].length).replace(/^a cada \S+ /i, '').replace(/^con el colectivo /i, '').replace(/^(el|la|los|las|un|una)\s+/i, ''); if (r.length >= 8 && !/^(que|en|de|a|por|seguimiento|a conocer)\b/i.test(r)) c = r; }
  const m = c.slice(12).search(/[,;:.(]| (?:y subir|y elaborar|y responder|y llenar|a partir de|para|generad[oa]s?|con los|con las|con corte|en que|uno por|una por|que|a madres|como guía|a la plataforma)\b/i);
  if (m >= 0) c = c.slice(0, m + 12);
  if (c.length > 58) c = c.slice(0, 58).replace(/\s+\S*$/, '').replace(/(\s+(de|del|la|el|los|las|y|a|en|con|por|para|al|un|una|que|su))+$/i, '') + '…';
  c = c.trim().replace(/[.;,]+$/, ''); if (c.length < 6) c = base.slice(0, 58);
  return c.charAt(0).toUpperCase() + c.slice(1);
}
/* El acuerdo completo, con lo que se puede hacer desde ahí */
function iniDetalle(id) {
  const x = (S.acu || []).find(a => a.id === id); if (!x) return;
  const r = (S.reu || []).find(y => y.id === x.reunionId), hayE = pestanas().some(t => t[0] === 'evidencias') && S.evi, atp = atpDe(miCct());
  modal(esc(cortoAcu(x.texto)), `<p style="margin-top:0">${esc(x.texto)}</p>${x.nota ? `<p class="peq">${esc(x.nota)}</p>` : ''}
    <p class="peq mudo">${r ? esc(reuTitulo(r)) + ' · ' : ''}${limiteVencido(x) ? 'Venció' : 'Vence'} el ${fechaCorta(x.limite)}.</p>
    <p class="peq">Cuando ya esté hecho, ${atp ? 'su ATP, ' + esc(nombreCorto(atp.nombre)) + ',' : 'la Mesa Técnica'} lo palomea.${hayE ? ' Si tiene fotos o documentos, puede subirlos aquí.' : ''}</p>`,
    `<button class="boton sec" id="id-m">Ver todos mis pendientes</button>${hayE ? '<button class="boton terra" id="id-s">Subir evidencia</button>' : ''}`);
  $('#id-m').onclick = () => { cerrarModal(); vista.tab = 'acuerdos'; pintar(); window.scrollTo(0, 0); };
  if ($('#id-s')) $('#id-s').onclick = () => { cerrarModal(); formSubir(miCct()); };
}
/* ---------------- Inicio de la Supervisión ----------------
   Lo que requiere su atención, cómo van las escuelas, accesos y fechas. La visita a distancia y las solicitudes a Tlami se piden
   en segundo plano, después de pintar; si no hay conexión, lo demás se ve igual. */
let iniSupPidio = false, iniSupFalta = false;
async function iniSupCargar() {
  if (iniSupPidio) return; iniSupPidio = true;
  if (!cfg) return;
  const real = !cfg.demo && !cfg.lectura, hay = t => pestanas().some(x => x[0] === t), ps = [];
  if (hay('distancia') && !VDD) ps.push(vdCargar());
  if (real && hay('herramientas') && !SOL) ps.push(api('solicitudes').then(r => { SOL = r.solicitudes || []; }).catch(() => {}));
  if (real && hay('herramientas') && !DUD) ps.push(api('dudas', {}).then(r => { DUD = r.dudas || []; }).catch(() => {}));
  if (!ps.length) return;
  iniSupFalta = true; await Promise.all(ps); iniSupFalta = false;
  if (S && vista.tab === 'inicio' && !$('#velo')) { const y = window.scrollY; pintar(); window.scrollTo(0, y); }
}
function iniAtencion() {
  const l = [], hay = t => pestanas().some(x => x[0] === t), pon = (n, t, s, tab, b, mas) => { if (hay(tab)) l.push({ n, t, s, tab, b: b || 'Ver', mas }); };
  const prm = (S.prm || []).filter(p => p.activo !== false && p.activo !== 'false'), nom = L => { const u = [...new Set(L.map(p => nombreCorto(p.nombre)))]; return u.slice(0, 3).join(', ') + (u.length > 3 ? ' y ' + (u.length - 3) + ' más' : ''); };
  const sol = prm.filter(p => p.estado === 'solicitado'), pre = prm.filter(p => p.estado === 'preaprobado');
  if (sol.length) pon(0, plural(sol.length, 'permiso o facilidad por responder', 'permisos o facilidades por responder'), nom(sol), 'permisos', 'Responder');
  const pen = penNuevos(), urg = pen.filter(p => p.prioridad === 'urgente').length;
  if (pen.length) pon(urg ? 0 : 1, plural(pen.length, 'mensaje sin ver en el Tablón', 'mensajes sin ver en el Tablón'), urg ? plural(urg, 'urgente', 'urgentes') : 'De la Mesa Técnica', 'pendientes');
  if (VDD && Array.isArray(VDD.lista)) {
    const env = VDD.lista.filter(vdCompleta), rg = env.filter(p => p.estado !== 'revisado' && (vdAl(p, 'seg') || vdAl(p, 'ppie'))), rt = env.filter(p => !((p.rub || {}).retro || {}).enviada), nr = rt.filter(p => p.tipo === 'director').length;
    if (rg.length) pon(0, plural(rg.length, 'visita con una situación de seguridad o PPIE', 'visitas con situaciones de seguridad o PPIE'), 'Visita a distancia · sin marcar como revisadas', 'distancia');
    if (rt.length) pon(1, plural(rt.length, 'retroalimentación por enviar', 'retroalimentaciones por enviar'), 'Visita a distancia · ' + [nr ? plural(nr, 'directivo', 'directivos') : '', rt.length - nr ? plural(rt.length - nr, 'docente', 'docentes') : ''].filter(Boolean).join(' y '), 'distancia');
  }
  if (pre.length) pon(1, plural(pre.length, 'permiso preaprobado espera la entrega en físico', 'permisos preaprobados esperan la entrega en físico'), nom(pre), 'permisos');
  if (DUD) { const n = dudNuevas(); if (n.length) pon(0, plural(n.length, 'duda del personal por contestar', 'dudas del personal por contestar'), nom(n) + ' · El asistente no la pudo resolver', 'herramientas', 'Contestar', 'dud'); }
  if (SOL) { const n = SOL.filter(x => x.estado === 'nueva'); if (n.length) pon(1, plural(n.length, 'solicitud del personal sin atender', 'solicitudes del personal sin atender'), nom(n) + ' · Solicitudes a Tlami', 'herramientas', 'Ver', 'sol'); }
  if (S.evi && S.eve) {
    const n = directores().reduce((k, c) => k + columnasEvi().filter(o => { const e = eviDe(c.cct, o.ruta); return e && (eviNuevo(c.cct, o.ruta, e) || (nArch(e) && !eveDe(c.cct, o.ruta) && !cteCol(c.cct, o.ruta))); }).length, 0);
    if (n) pon(2, plural(n, 'carpeta de evidencias por calificar', 'carpetas de evidencias por calificar'), 'Con archivos nuevos o sin semáforo', 'evidencias');
  }
  return l.sort((a, b) => a.n - b.n);
}
function vInicioSup() {
  iniSupCargar();   // antes de pintar, para avisar que falta lo de las visitas
  const hay = t => pestanas().some(x => x[0] === t), h = new Date().getHours(), at = iniAtencion(), dirs = directores().filter(c => c.cct && c.activo !== false);
  const todos = S.acu ? reuniones().flatMap(r => acuerdosReu(r.id)) : [], z = S.acu ? avance(todos, dirs.map(c => c.cct)) : null;
  const esc1 = S.acu ? dirs.map(c => ({ c, a: avance(todos, [c.cct]) })).sort((p, q) => q.a.vencidos - p.a.vencidos || p.a.pct - q.a.pct) : [], mal = esc1.filter(x => x.a.vencidos), bien = esc1.filter(x => !x.a.vencidos);
  const fechas = S.act.filter(x => x.estado === 'programada' && x.fecha >= hoy()).map(x => ({ f: x.fecha, h: x.horaInicio || '', t: x.titulo, m: horario(x) + (x.lugar ? ' · ' + x.lugar : ''), id: x.id }))
    .concat(vidProximas().map(v => ({ f: v.fecha, h: v.horaInicio || '', t: v.titulo, m: vidHorario(v) + ' · Videollamada' })))
    .sort((x, y) => (x.f + (x.h || '00')).localeCompare(y.f + (y.h || '00'))).slice(0, 4);
  const acc = [['agenda', 'i-cal', 'Agenda', 'Actividades y visitas'], ['evidencias', 'i-carpeta', 'Evidencias', 'Revisar y calificar'], ['oficios', 'i-lapiz', 'Hacer un oficio', 'Con número y firma'], ['distancia', 'i-seg', 'Visita a distancia', 'Revisar y retroalimentar'],
    ['sisat', 'i-graf', 'SisAT y EIA', 'Resultados de la zona'], ['personal', 'i-dir', 'Personal', 'Plantilla y expedientes'], ['responder', 'i-wa', 'Responder mensajes', 'Con ayuda de la IA'], ['cte', 'i-cte', 'CTE', 'Sesiones y productos']].filter(a => hay(a[0]));
  $('#vista').innerHTML = `<div class="ini-cab"><div><h1>${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}</h1><div class="mudo">${esc(miNombre())} · ${esc(ZONA.nombreNo)}</div></div>
    ${z && hay('acuerdos') ? `<button class="ini-av" data-iir="acuerdos" aria-label="Avance de la zona: ${z.pct} por ciento a la fecha. Ver el detalle"><b>${z.pct}%</b><span>avance de la<br>zona a la fecha</span></button>` : ''}</div>
  <section class="tarjeta ini-hacer"><h2>${at.length || iniSupFalta ? 'Lo que requiere su atención' : 'Está al corriente'}</h2>
    ${at.length || iniSupFalta ? '' : '<p class="peq mudo">No hay nada esperando su respuesta.</p>'}
    ${at.map(x => `<div class="ini-p n${x.n}"><div class="ini-tx"><div class="ini-t">${esc(x.t)}</div><div class="ini-s">${esc(x.s)}</div></div><button class="boton ${x.n ? 'sec' : ''}" data-iir="${x.tab}" ${x.mas ? `data-ia="${x.mas}"` : ''} aria-label="${esc(x.b + ': ' + x.t)}">${x.b}</button></div>`).join('')}
    ${iniSupFalta ? '<p class="ini-carga" role="status">Consultando la visita a distancia y las solicitudes; tarda unos segundos…</p>' : VDD && VDD.error ? '<p class="ini-carga">No se pudo consultar la visita a distancia. Lo demás está completo.</p>' : ''}</section>
  ${S.acu && hay('acuerdos') ? `<section class="tarjeta ini-hacer" style="margin-top:18px"><h2>Cómo van sus escuelas</h2>
    <p class="peq mudo">${mal.length ? plural(z.vencidos, 'tarea vencida', 'tareas vencidas') + ' en ' + plural(mal.length, 'escuela', 'escuelas') + (bien.length ? ' · ' + bien.length + ' al corriente' : '') : 'Todas al corriente a la fecha.'}</p>
    ${mal.slice(0, 4).map(iniEsc).join('')}${mal.length > 4 ? `<details class="ini-mas"><summary>Ver ${mal.length === 5 ? 'la otra' : 'las otras ' + (mal.length - 4)}</summary>${mal.slice(4).map(iniEsc).join('')}</details>` : ''}
    ${bien.length ? `<details class="ini-mas"><summary>Al corriente: ${plural(bien.length, 'escuela', 'escuelas')}</summary><div class="ini-cho">${bien.map(x => `<span>${esc(x.c.escuela)}</span>`).join('')}</div></details>` : ''}</section>` : ''}
  <h2 class="ini-h">Accesos directos</h2>
  <div class="ini-acc">${acc.map(([k, i, t, s]) => `<button data-iir="${k}">${ico(i)}<b>${t}</b><span>${s}</span></button>`).join('')}</div>
  <section class="tarjeta" style="margin-top:18px"><div class="ini-fcab"><h2>Próximas fechas</h2><button class="boton sec chico" data-iir="agenda">Ver la agenda</button></div>
    <div class="lista-act">${iniFechas(fechas, 'No hay fechas programadas.')}</div></section>`;
  $$('#vista [data-iir]').forEach(b => b.onclick = () => { const a = b.dataset.ia; vista.tab = b.dataset.iir; vista.escuela = null; vista.acuEsc = null; pintar(); const d = a && document.getElementById(a); d ? d.scrollIntoView({ block: 'start' }) : window.scrollTo(0, 0); });
  $$('#vista [data-iesc]').forEach(b => b.onclick = () => { vista.tab = 'acuerdos'; vista.acuEsc = b.dataset.iesc; vista.escuela = null; pintar(); window.scrollTo(0, 0); });
  $$('#vista [data-act]').forEach(b => b.onclick = () => detalleActividad(b.dataset.act));
}
const iniEsc = x => `<div class="ini-p n0"><div class="ini-tx"><div class="ini-t">${esc(x.c.escuela)}</div><div class="ini-s">${plural(x.a.vencidos, 'vencida', 'vencidas')}: ${esc(x.a.lv.slice(0, 2).map(o => cortoAcu(o.x.texto)).join(' · '))}${x.a.lv.length > 2 ? ' y ' + (x.a.lv.length - 2) + ' más' : ''}</div></div><button class="boton sec" data-iesc="${esc(x.c.cct)}" aria-label="Ver ${esc(x.c.escuela)}">Ver</button></div>`;
const iniFechas = (l, nada) => l.length ? l.map(x => { const d = deIso(x.f), cu = `<div class="fecha"><b>${d.getDate()}</b><span>${MESES[d.getMonth()].slice(0, 3)}</span></div><div class="cuerpo"><div class="t">${esc(x.t)}</div><div class="m"><span>${esc(x.m)}</span></div></div>`; return x.id ? `<button class="act" data-act="${esc(x.id)}">${cu}</button>` : `<div class="act" style="cursor:default">${cu}</div>`; }).join('') : `<div class="vacio peq">${nada}</div>`;
let iniPidio = false;
async function iniConsultas() {
  if (iniPidio || CNSD || cfg.demo || (S.version || 0) < CNSD_VER || !pestanas().some(t => t[0] === 'consultas')) return;
  iniPidio = true;
  try { const r = await api('cnsMias', {}); CNSD = { lista: r.cns || [] }; } catch (e) { return; }   // si falla, el Inicio queda igual
  if (vista.tab === 'inicio' && !$('#velo')) pintar();
}
function vInicio() {
  if (esAdmin()) return vInicioSup();
  const cct = miCct(), c = escuelaDe(cct);
  if (!esDirector() || !c) { vista.tab = 'agenda'; return pintar(); }
  const tabs = pestanas().map(t => t[0]), hay = t => tabs.includes(t), h = new Date().getHours();
  const pend = iniPendientes(cct), ya = pend.filter(x => x.n === 0).length, enRev = pend.filter(x => x.n === 3).length, otros = pend.length - ya - enRev, atp = atpDe(cct);
  const a = S.acu ? avance(reuniones().flatMap(r => acuerdosReu(r.id)).filter(x => aplicaA(x, cct)), [cct]) : null;
  const vacias = S.evi ? columnasEvi().filter(o => { const e = eviDe(cct, o.ruta); return e && !nArch(e) && !eveDe(cct, o.ruta) && !segmentosEvi(cct, o.ruta).length; }).length : 0;
  const fila = x => `<div class="ini-p n${x.n}"><div class="ini-tx"><div class="ini-t">${esc(x.t)}</div><div class="ini-s">${esc(x.s)}</div>${x.obs ? `<div class="ini-o"><b>Lo que falta:</b> ${esc(x.obs)}</div>` : ''}</div>
    ${x.url ? `<a class="boton" href="${esc(x.url)}" target="_blank" rel="noopener">Contestar</a>` : x.carp ? `<button class="boton" data-isub="${esc(x.carp)}">Subir</button>` : x.cns && hay('consultas') ? '<button class="boton" data-iir="consultas">Contestar</button>' : x.id ? `<button class="boton sec" data-idet="${esc(x.id)}">Ver</button>` : `<button class="boton sec" data-iir="${x.tab}">Ver</button>`}</div>`;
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
  const sal = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches', por = window.skPortada ? skPortada(c, sal, atp, a && hay('acuerdos') ? a : null) : '';   // con la imagen de su escuela (escuela.js)
  $('#vista').innerHTML = `${por || `${membrete(true)}
  <div class="ini-cab"><div><h1>${sal}</h1>
    <div class="mudo">${esc(c.escuela)}${atp ? ' · Su ATP: ' + esc(nombreCorto(atp.nombre)) : ''}</div></div>
    ${a && hay('acuerdos') ? `<button class="ini-av" data-iir="acuerdos" aria-label="Avance de su escuela: ${a.pct} por ciento a la fecha. Ver el detalle"><b>${a.pct}%</b><span>avance<br>a la fecha</span></button>` : ''}</div>`}
  <section class="tarjeta ini-hacer"><h2>${pend.length ? 'Lo que sigue por hacer' : 'Su escuela está al corriente'}</h2>
    <p class="peq mudo">${pend.length ? [ya ? plural(ya, 'vencido o por completar', 'vencidos o por completar') : '', otros ? plural(otros, 'próximo', 'próximos') : '', enRev ? plural(enRev, 'en revisión', 'en revisión') : ''].filter(Boolean).join(' · ') : 'No tiene nada vencido ni por vencer en los próximos ' + INI_DIAS + ' días. ¡Gracias por su trabajo!'}</p>
    ${pend.slice(0, INI_TOPE).map(fila).join('')}
    ${pend.length > INI_TOPE ? `<details class="ini-mas"><summary>Ver ${pend.length - INI_TOPE === 1 ? 'el otro' : 'los otros ' + (pend.length - INI_TOPE)}</summary>${pend.slice(INI_TOPE).map(fila).join('')}</details>` : ''}
    ${vacias && hay('evidencias') ? `<button class="ini-vac" data-iir="evidencias">${plural(vacias, 'carpeta de evidencias sigue vacía', 'carpetas de evidencias siguen vacías')} ›</button>` : ''}</section>
  <h2 class="ini-h">¿Qué necesita hacer?</h2>
  <div class="ini-acc">${acc.map(([k, i, t, s]) => `<button data-iacc="${k}">${ico(i)}<b>${t}</b><span>${s}</span></button>`).join('')}</div>
  <section class="tarjeta" style="margin-top:18px"><div class="ini-fcab"><h2>Próximas fechas</h2><button class="boton sec chico" data-iir="agenda">Ver la agenda</button></div>
    <div class="lista-act">${iniFechas(fechas, 'No hay fechas programadas para su escuela.')}</div></section>
  <div style="margin-top:16px">${tqInstalarAgendaHTML()}</div>`;
  const ir = t => { vista.tab = t; pintar(); window.scrollTo(0, 0); };
  $$('[data-iir]').forEach(b => b.onclick = () => ir(b.dataset.iir));
  $$('[data-idet]').forEach(b => b.onclick = () => iniDetalle(b.dataset.idet));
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
