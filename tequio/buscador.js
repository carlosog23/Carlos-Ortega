/* Tequio · Buscador general y barra de abajo (dic 2026)
   Busca en lo que ya está en pantalla (S), sin mandar nada al servidor; el personal se trae una vez, si la persona tiene esa sección.
   Cada quien encuentra solo lo que su enlace ya le deja ver. */
const busN = t => String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const BUS = { q: '', mas: {}, foco: null, per: '' };
const busHay = t => pestanas().some(x => x[0] === t);
function busIr(tab, pon) {
  busCerrar(true); vista.buscar = ''; ayuIr('tab:' + tab);
  if (pon) { pon(); pintar(); } window.scrollTo(0, 0);
}
/* Cada grupo: [nombre, ícono, lista de { t: título, s: detalle, k: texto donde se busca, f: qué hace, a: accesos }] */
function busFuentes() {
  const d = esDirector(), G = [], fch = f => f ? fechaCorta(String(f).slice(0, 10)) : '';
  if (!d) G.push(['Escuelas', 'i-inicio', directores().filter(c => c.cct && c.activo !== false).map(c => ({ t: c.escuela, s: [conMtro(c.nombre), c.municipio].filter(Boolean).join(' · '), k: [c.escuela, c.cct, c.nombre, c.municipio].join(' '),
    f: () => busHay('acuerdos') ? busIr('acuerdos', () => { vista.acuEsc = c.cct; }) : busIr('directorio', () => { vista.buscar = c.escuela; }),
    a: [['acuerdos', 'Pendientes', () => { vista.acuEsc = c.cct; }], ['personal', 'Personal', () => { vista.perF = { modo: 'escuela', cct: c.cct, mun: '', org: '', turno: '', est: 'activos', doble: false, sinClave: false, inc: false, q: '' }; }],
      ['sisat', 'SisAT', () => { const v = sisV(); v.nivel = 'escuela'; v.cct = c.cct; v.grado = ''; v.grupo = ''; }], ['directorio', 'Contacto', () => { vista.buscar = c.escuela; }]].filter(a => busHay(a[0])) }))]);
  const per = [], vistos = {};
  if (Array.isArray(S.trb) && busHay('personal')) S.trb.filter(t => t.estado !== 'baja').forEach(t => { const pz = perActivas(t), n = [t.nombre, t.paterno, t.materno].filter(Boolean).join(' '); vistos[busN(n)] = 1;
    per.push({ t: n, s: [...new Set(pz.map(p => [p.funcion, perCentro(p.cct).escuela].filter(Boolean).join(' · ')))].slice(0, 2).join(' / '), k: [n, perNombre(t), pz.map(p => [p.funcion, p.grupo, perCentro(p.cct).escuela].join(' ')).join(' ')].join(' '), f: () => busIr('personal', null) || setTimeout(() => perFicha(t.id), 60) }); });
  if (busHay('directorio')) S.dir.filter(c => c.nombre && c.activo !== false && !vistos[busN(c.nombre)]).forEach(c => per.push({ t: conMtro(c.nombre), s: [c.cargo, c.escuela].filter(Boolean).join(' · '), k: [c.nombre, c.cargo, c.escuela].join(' '), f: () => busIr('directorio', () => { vista.buscar = c.nombre; }) }));
  G.push(['Personas', 'i-dir', per]);
  G.push(['Ir a la sección', 'i-der', ayuCatalogo().map(x => ({ t: x.t, s: String(x.d || '').split(/[:.(]/).slice(x.d && /^[^:]{0,40}:/.test(x.d) ? 1 : 0)[0].trim().slice(0, 110).replace(/^./, c => c.toUpperCase()), k: x.t, k2: x.d, f: () => busIr(x.tab) }))]);
  if (S.acu) { const re = {}; (S.reu || []).forEach(r => { re[r.id] = r; }); const toca = x => !d || !(x.escuelas || []).length || x.escuelas.includes(miCct());
    G.push(['Acuerdos y tareas', 'i-chk', S.acu.filter(x => re[x.reunionId] && toca(x)).sort((a, b) => String(b.limite).localeCompare(String(a.limite))).map(x => ({ t: cortoAcu(x.texto), s: [x.limite ? (limiteVencido(x) ? 'Venció ' : 'Vence ') + fch(x.limite) : '', reuTitulo(re[x.reunionId])].filter(Boolean).join(' · '), k: x.texto + ' ' + reuTitulo(re[x.reunionId]), f: () => { busCerrar(true); d ? iniDetalle(x.id) : busAcuerdo(x); } }))]); }
  if (!d && Array.isArray(S.ofi) && busHay('oficios')) G.push(['Oficios', 'i-lapiz', S.ofi.map(o => ({ t: o.asunto || 'Sin asunto', s: [o.folio, o.destNombre, fch(o.fecha)].filter(Boolean).join(' · '), k: [o.folio, o.asunto, o.destNombre, o.destCargo, o.referencia].join(' '), f: () => busIr('oficios', () => { vista.ofiEdit = o.id; vista.ofiBorrador = null; }) }))]);
  if (S.evi && busHay('evidencias')) { const l = d ? S.evi.filter(e => e.cct === miCct() && e.ruta).map(e => ({ r: e.ruta, n: nArch(e) })) : columnasEvi().map(c => ({ r: c.ruta }));
    G.push(['Carpetas de evidencias', 'i-carpeta', l.map(e => { const p = e.r.split('/'); return { t: sinNum(p[p.length - 1]), s: [p.length > 1 ? sinNum(p[p.length - 2]) : '', e.n === undefined ? '' : e.n ? plural(e.n, 'archivo', 'archivos') : 'Vacía'].filter(Boolean).join(' · '), k: e.r, f: () => busIr('evidencias') }; })]); }
  G.push(['Agenda', 'i-cal', S.act.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).map(a => ({ t: a.titulo, s: [fch(a.fecha), a.lugar].filter(Boolean).join(' · '), k: [a.titulo, a.lugar, a.descripcion].join(' '), f: () => { busCerrar(true); detalleActividad(a.id); } }))]);
  if (esAdmin() && Array.isArray(S.prm) && busHay('permisos')) G.push(['Permisos y facilidades', 'i-reloj', S.prm.filter(p => p.activo !== false && p.activo !== 'false').map(p => ({ t: nombreCorto(p.nombre), s: [p.clase === 'facilidad' ? p.subtipo || 'Facilidad' : 'Permiso económico', fch(p.inicio)].join(' · '), k: [p.nombre, p.clase, p.subtipo, p.motivo].join(' '), f: () => busIr('permisos', () => { vista.prmPer = p.persona; }) }))]);
  if (Array.isArray(S.dep)) G.push(['Autoridades y dependencias', 'i-dir', S.dep.map(x => ({ t: x.dependencia, s: [x.nombre, x.municipio].filter(Boolean).join(' · '), k: [x.dependencia, x.area, x.nombre, x.cargo, x.municipio].join(' '), f: () => { busCerrar(true); busDependencia(x); } }))]);
  return G;
}
function busResultados(q) {
  const ps = busN(q).split(/\s+/).filter(Boolean); if (!ps.length) return [];
  const pts = x => { const t = busN(x.t), k = busN(x.k); let n = 0;
    for (const p of ps) { const w = p.length > 4 ? p.replace(/(es|s)$/, '') : p;   // «permisos» también encuentra «permiso»
      if (t.startsWith(w)) n += 6; else if (new RegExp('(^|[^a-z0-9ñ])' + w.replace(/[^a-z0-9ñ]/g, '\\$&')).test(t)) n += 4; else if (t.includes(w)) n += 2; else if (k.includes(w)) n += 1.5; else if (x.k2 && busN(x.k2).includes(w)) n += .5; else return 0; }
    return n; };
  return BUS.g.map(([g, i, l], n) => { let r = l.map(x => [pts(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
    if (g === 'Ir a la sección' && r.length && r[0][0] >= 2) r = r.filter(x => x[0] >= 2); return { g, i, n, l: r.map(x => x[1]), top: r.length ? r[0][0] : 0 }; })
    .filter(x => x.l.length).sort((a, b) => (b.top >= 4) - (a.top >= 4) || a.n - b.n);
}
function busPinta() {
  const c = $('#busR'); if (!c) return; const q = BUS.q.trim(), R = busResultados(q);
  const pista = BUS.per === 'trae' ? '<p class="bus-n" role="status">Trayendo la lista del personal…</p>' : BUS.per === 'mal' ? '<p class="bus-n">No se pudo consultar al personal. Lo demás sí aparece.</p>' : '';
  BUS.f = [];
  const fn = f => BUS.f.push(f) - 1;
  if (!q) { c.innerHTML = `<p class="bus-n">Escriba una escuela, un nombre, un acuerdo${esDirector() ? '' : ', un oficio'} o lo que necesita hacer.</p><div class="bus-ch">${(esDirector() ? ['boletas', 'permiso', 'lista de asistencia', 'libro de bancos'] : ['permisos', 'oficio', 'atletismo', 'SisAT']).map(x => `<button type="button" data-busq="${x}">${x}</button>`).join('')}</div>${pista}`; }
  else c.innerHTML = (R.length ? R.map(x => { const tope = BUS.mas[x.g] ? 40 : 4; return `<section><h3>${x.g}</h3>${x.l.slice(0, tope).map(y => `<div class="bus-f"><button type="button" class="bus-i" data-busf="${fn(y.f)}">${ico(x.i)}<span><b>${esc(y.t)}</b>${y.s ? `<small>${esc(y.s)}</small>` : ''}</span></button>${y.a && y.a.length ? `<div class="bus-a">${y.a.map(a => `<button type="button" data-busf="${fn(() => busIr(a[0], a[2]))}" aria-label="${esc(a[1] + ' de ' + y.t)}">${a[1]}</button>`).join('')}</div>` : ''}</div>`).join('')}${x.l.length > tope ? `<button type="button" class="bus-m" data-busm="${esc(x.g)}">Ver ${Math.min(x.l.length, 40) - tope} más</button>` : ''}</section>`; }).join('')
    : `<p class="bus-n">No encontré «${esc(q)}».${BUS.per === 'trae' ? '' : ' Pruebe con otra palabra o pregúntele al ayudante.'}</p>${BUS.per === 'trae' ? '' : '<button type="button" class="boton sec" id="busAyu">Preguntarle al ayudante</button>'}`) + pista;
  c.querySelectorAll('[data-busf]').forEach(b => b.onclick = () => BUS.f[+b.dataset.busf]());
  c.querySelectorAll('[data-busm]').forEach(b => b.onclick = () => { BUS.mas[b.dataset.busm] = 1; busPinta(); });
  c.querySelectorAll('[data-busq]').forEach(b => b.onclick = () => { $('#busQ').value = BUS.q = b.dataset.busq; busPinta(); $('#busQ').focus(); });
  if ($('#busAyu')) $('#busAyu').onclick = () => { busCerrar(true); ayuAbrir(); $('#ayuQ').value = q; };
}
function busAbrir() {
  if (!S || $('#busPan')) return;
  BUS.foco = document.activeElement; BUS.q = ''; BUS.mas = {}; BUS.g = busFuentes();
  $('#marco') && $('#marco').classList.remove('lat-abierta'); if ($('#ayuPan') && !$('#ayuPan').hidden) ayuCerrar();
  const p = document.createElement('div'); p.id = 'busPan'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Buscar en Tequio');
  p.innerHTML = `<div class="bus-c"><div class="bus-e">${ico('i-buscar')}<input id="busQ" type="search" placeholder="Buscar en Tequio" aria-label="Buscar en Tequio" autocomplete="off" enterkeyhint="search"><button type="button" id="busX">Cerrar</button></div><div id="busR" aria-live="polite"></div></div>`;
  document.body.appendChild(p); document.body.style.overflow = 'hidden'; busPinta();
  const q = $('#busQ'); let t; q.focus();
  setTimeout(() => { const a = document.activeElement; if ($('#busPan') && (!a || a === document.body)) q.focus(); }, 120);   // el micrófono envuelve el campo y le quita el foco
  q.oninput = () => { clearTimeout(t); t = setTimeout(() => { BUS.q = q.value; BUS.mas = {}; busPinta(); }, 90); };
  $('#busX').onclick = () => busCerrar(); p.onclick = e => { if (e.target === p) busCerrar(); };
  p.onkeydown = e => {
    if (e.key === 'Enter' && e.target === q) { e.preventDefault(); clearTimeout(t); BUS.q = q.value; busPinta(); const b = p.querySelector('.bus-i'); if (b) b.click(); return; }
    const L = [...p.querySelectorAll('input,button')], i = L.indexOf(document.activeElement);
    if (e.key === 'Tab') { if (e.shiftKey && i === 0) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && i === L.length - 1) { e.preventDefault(); L[0].focus(); } }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const I = [q, ...p.querySelectorAll('.bus-i')], j = I.indexOf(document.activeElement), s = I[Math.max(0, Math.min(I.length - 1, j + (e.key === 'ArrowDown' ? 1 : -1)))]; e.preventDefault(); s && s.focus(); }
  };
  if (!Array.isArray(S.trb) && busHay('personal') && !(S.prov && S.sinRed)) { BUS.per = 'trae'; busPinta();
    perCargar().then(() => { BUS.per = Array.isArray(S.trb) ? '' : 'mal'; if ($('#busPan')) { BUS.g = busFuentes(); busPinta(); } }); }
}
function busCerrar(sinFoco) {
  const p = $('#busPan'); if (!p) return; p.remove(); document.body.style.overflow = '';
  if (!sinFoco && BUS.foco && BUS.foco.isConnected) BUS.foco.focus();
}
/* Un acuerdo, visto por la Supervisión y los ATP: qué dice y a qué escuelas les falta */
function busAcuerdo(x) {
  const r = (S.reu || []).find(y => y.id === x.reunionId), L = directores().filter(c => c.activo !== false && (!(x.escuelas || []).length || x.escuelas.includes(c.cct)));
  const falta = L.filter(c => { const m = (S.cum || []).find(y => y.acuerdoId === x.id && y.cct === c.cct); return !m || !['hecho', 'no_aplica'].includes(m.estado); });
  modal(esc(cortoAcu(x.texto)), `<p style="margin-top:0">${esc(x.texto)}</p>${x.nota ? `<p class="peq">${esc(x.nota)}</p>` : ''}<p class="peq mudo">${r ? esc(reuTitulo(r)) : ''}${x.limite ? ` · ${limiteVencido(x) ? 'Venció' : 'Vence'} el ${fechaCorta(x.limite)}` : ''}</p>
    <h3 style="font-size:17px;margin:14px 0 6px">${falta.length ? `${falta.length === 1 ? 'Le falta' : 'Les falta'} a ${falta.length} de ${L.length}` : 'Cumplido en todas las escuelas'}</h3>
    <div class="ini-cho">${falta.map(c => `<button type="button" class="boton sec chico" data-busc="${esc(c.cct)}">${esc(c.escuela)}</button>`).join('')}</div>`, '<button class="boton sec" id="bus-ok">Cerrar</button>');
  $('#bus-ok').onclick = cerrarModal;
  $$('[data-busc]').forEach(b => b.onclick = () => { cerrarModal(); busIr('acuerdos', () => { vista.acuEsc = b.dataset.busc; }); });
}
function busDependencia(x) {
  const tel = String(x.telefono || '').replace(/[^\d+]/g, ''), f = (k, v) => v ? `<p style="margin:0 0 10px"><span class="peq mudo">${k}</span><br>${v}</p>` : '';
  modal(esc(x.dependencia), f('Titular', esc([x.tratamiento, x.nombre].filter(Boolean).join(' '))) + f('Cargo', esc(x.cargo)) + f('Área', esc(x.area)) + f('Municipio', esc(x.municipio)) + f('Teléfono', x.telefono ? (tel.length >= 10 ? `<a href="tel:${esc(tel.slice(0, 13))}">${esc(x.telefono)}</a>` : esc(x.telefono)) : '') + f('Correo', x.correo ? `<a href="mailto:${esc(x.correo)}">${esc(x.correo)}</a>` : '') + f('Domicilio', esc(x.domicilio)), '<button class="boton sec" id="bus-ok">Cerrar</button>');
  $('#bus-ok').onclick = cerrarModal;
}
/* Barra de abajo (celular y tableta): lo de todos los días, siempre en el mismo lugar. Va debajo de las ventanas, nunca encima. */
function pieBarra() {
  const d = esDirector(), it = [d || esAdmin() ? ['inicio', 'Inicio', 'i-inicio'] : ['agenda', 'Agenda', 'i-cal'], d ? ['acuerdos', 'Mi escuela', 'i-chk'] : ['acuerdos', 'Acuerdos', 'i-chk']].filter(x => busHay(x[0]));
  return `<nav class="tq-pie" aria-label="Accesos principales">${it.map(([t, n, i]) => `<button type="button" data-tab="${t}" ${vista.tab === t ? 'aria-current="page"' : ''}>${ico(i)}<span>${n}</span></button>`).join('')}
    <button type="button" class="pb" onclick="busAbrir()">${ico('i-buscar')}<span>Buscar</span></button><button type="button" onclick="ayuAbrir()">${ico('i-ayuda')}<span>Ayuda</span></button>
    <button type="button" class="pm" onclick="document.getElementById('marco').classList.toggle('lat-abierta')">${ico('i-menu')}<span>Menú</span></button></nav>`;
}
const busBoton = () => `<button type="button" class="lat-bus" onclick="busAbrir()">${ico('i-buscar')}<span>Buscar en Tequio</span></button>`;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#busPan')) { e.preventDefault(); return busCerrar(); } if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && S && $('#lateral') && !$('#velo')) { e.preventDefault(); busAbrir(); } });
