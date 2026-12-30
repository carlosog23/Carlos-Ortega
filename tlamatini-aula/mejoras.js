/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Mejoras de diciembre de 2026. Solo lo carga tlamatini-aula/index.html (Aula Preescolar y Aula Especial no lo usan),
   así que aula.js, que comparten las tres apps, no se toca: aquí se agregan vistas y se envuelven las del inicio, ajustes y planeación.
   · Inicio ordenado: tarjeta «Hoy», avisos opcionales de uno en uno y puertas agrupadas (día, seguimiento, escuela).
   · Respaldo: recordatorio cada 7 días y «Respaldar ahora» (compartir a Drive, WhatsApp o correo; si no se puede, se descarga).
   · Apariencia: tema oscuro y tamaño de letra (se guardan en «aula-pref», fuera de los datos del docente).
   · Las preguntas de USICAMM (≈400 KB) se cargan solo al abrir «Mi actualización profesional» o si tiene activas las preguntas diarias.
   · Nuevas: calendario escolar, toma de lectura, alerta de faltas frecuentes, mensajes a familias, herramientas para proyectar,
     rúbricas específicas con Tlami, bitácora de clase, CTE y PMC, horario semanal.
   Todo se guarda en el dispositivo, dentro de D (mjLec, mjBit, mjHor, mjCte), y viaja en el respaldo. */
"use strict";

Object.assign(ICONOS, {
  msj: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  bita: '<path d="M5 4h11l3 3v13H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>', horario: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M9 9v12M15 9v12"/>',
  cte: '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M7 20c0-3 2-6 5-6s5 3 5 6M2 19c0-2 1-4 3-4M22 19c0-2-1-4-3-4"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', lect: '<path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z"/><path d="M15 9h2M15 12h2"/>',
  ruido: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>', equipo: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'
});

/* ---------------- utilidades ---------------- */
const mjFinde = k => { const d = dF(k).getDay(); return d === 0 || d === 6; };
const mjHabil = k => !mjFinde(k) && !sinClase(k);
const mjDias = (a, b) => Math.round((dF(b) - dF(a)) / 864e5);
const mjEnDias = n => n < 0 ? "en curso" : n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`;
const mjSuma = (k, n) => { const d = dF(k); d.setDate(d.getDate() + n); return iso(d); };
const mjSigHabil = k => { for (let i = 1; i < 40; i++) { const x = mjSuma(k, i); if (mjHabil(x)) return x; } return ""; };
const mjFLarga = k => k ? `${DSEM_L[dF(k).getDay()]} ${fLarga(k)}` : "";
const mjTrimHoy = () => { const k = hoy(), L = TRIMS(); return L.find(t => k >= t.ini && k <= t.fin) || L.filter(t => t.ini <= k).slice(-1)[0] || L[0]; };
const mjGrado = (g, a) => { const x = (a && a.g) || (g && g.grados[0]) || 0; return esSec(g) ? 6 + x : x; };
const mjCopiar = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copiado. Péguelo donde lo necesite.")).catch(() => toast("No se pudo copiar. Mantenga presionado el texto para copiarlo."));
function mjBeep(n = 3) { try { const A = new (window.AudioContext || window.webkitAudioContext)(); for (let i = 0; i < n; i++) { const o = A.createOscillator(), v = A.createGain(), t = A.currentTime + i * .38; o.frequency.value = 880; o.connect(v); v.connect(A.destination); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(.45, t + .02); v.gain.exponentialRampToValueAtTime(.0001, t + .32); o.start(t); o.stop(t + .34); } setTimeout(() => A.close(), n * 420 + 300); } catch (e) {} }
const mjBaraja = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------------- apariencia: tema y tamaño de letra ---------------- */
const mjPref = () => LS("aula-pref") || {};
function mjAplicarPref() { const p = mjPref(), h = document.documentElement, osc = p.tema === "oscuro" || ((p.tema || "auto") === "auto" &&matchMedia("(prefers-color-scheme: dark)").matches);
  h.dataset.tema = osc ? "oscuro" : "claro"; h.dataset.letra = p.letra || "n"; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = osc ? "#141A24" : "#1F3A6B"; }
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", mjAplicarPref); } catch (e) {}
function mjGuardarPref(k, v) { const p = mjPref(); p[k] = v; try { localStorage.setItem("aula-pref", JSON.stringify(p)); } catch (e) {} mjAplicarPref(); }

/* ---------------- preguntas de USICAMM: carga diferida ---------------- */
const MJ_EST = ["estudio-banco.js", "estudio-banco2.js", "estudio-banco3.js", "estudio-banco4.js", "estudio-banco5.js", "estudio-gen.js", "estudio-docs.js", "estudio.js"].map(f => f + (/banco\.js/.test(f) ? "?v=2026-12-29a" : /banco2\.js/.test(f) ? "?v=2026-12-24a" : "?v=2026-12-04a"));
let mjEstP = null;
function mjEstCargar() { return mjEstP || (mjEstP = MJ_EST.reduce((p, f) => p.then(() => cargarJS(f)), Promise.resolve()).catch(e => { mjEstP = null; throw e; })); }
if (!VISTAS.estudio) {
  VISTAS.estudio = () => barra("Tlamatini Aula", "Mi actualización profesional") + `<main class="wrap mt"><section class="card"><p>Abriendo sus preguntas de estudio…</p><div class="prog"><i class="anim" style="width:100%"></i></div></section></main>`;
  ENLAZAR.estudio = () => mjEstCargar().then(() => { if (S.v === "estudio") re(); }).catch(() => toast("No se pudieron abrir las preguntas. Revise su internet e intente de nuevo.", 4000));
}

/* ---------------- respaldo ---------------- */
const mjTieneDatos = () => D.planes.length || D.grupos.some(g => (g.alumnos || []).length) || Object.keys(D.asis || {}).length || D.fotos.length;
function mjRespMarcar() { D.cfg.mjResp = hoy(); delete D.cfg.mjRespLuego; guardar(); }
async function mjRespArchivo() { const F = {}; for (const id of [...D.fotos.map(f => f.id), ...(D.avr || []).flatMap(r => r.fotos || [])]) { const u = await fotoGet(id); if (u) F[id] = u; }
  return new File([JSON.stringify(Object.assign({}, D, { __fotos: F }))], `respaldo-tlamatini-aula-${hoy()}.json`, { type: "application/json" }); }
async function mjRespaldar() { toast("Preparando su respaldo…"); let f; try { f = await mjRespArchivo(); } catch (e) { return toast("No se pudo preparar el respaldo."); }
  const listo = msg => { mjRespMarcar(); toast(msg, 5000); if (S.v === "inicio" || S.v === "ajustes") re(); };
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Respaldo de Tlamatini Aula", text: "Respaldo de Tlamatini Aula del " + fLarga(hoy()) + "." }); return listo("<b>Respaldo listo.</b> Que quede en su Drive o en su correo, no solo en este celular."); } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  listo("<b>Respaldo descargado.</b> Súbalo a su Drive o mándeselo por correo para no perderlo."); }
function mjRespAviso() { if (!mjTieneDatos()) return ""; const u = D.cfg.mjResp, k = hoy(); if (D.cfg.mjRespLuego && k < D.cfg.mjRespLuego) return ""; const n = u ? mjDias(u, k) : null; if (n != null && n < 7) return "";
  return `<section class="card mj-av" id="mjAvResp" style="--c:#24427A"><h3>${ic("escudo", 18)} ${u ? `Su último respaldo fue hace ${n} días` : "Aún no ha respaldado sus datos"}</h3><p class="small">Todo lo de Tlamatini Aula vive solo en este dispositivo. Si se pierde, se daña o cambia de celular, sin respaldo se pierde el trabajo del ciclo: listas, planeaciones, evaluaciones y evidencias.</p>
    <div class="fila mt"><button class="btn p s" id="mjRA">${ic("escudo", 16)} Respaldar ahora</button><button class="btn s" id="mjRL">En 3 días</button></div></section>`; }

/* ---------------- faltas frecuentes ---------------- */
function mjAusencias(g) { if (!g) return []; const A = D.asis[g.id] || {}, k = hoy(), mes = k.slice(0, 7), ks = Object.keys(A).filter(x => x <= k && listaTomada(A[x])).sort();
  return activos(g).map(a => { let seg = 0; for (let i = ks.length - 1; i >= 0; i--) { if (marcaDe(A[ks[i]], a.id) === "F") seg++; else break; }
    const km = ks.filter(x => x.startsWith(mes)), fm = km.filter(x => marcaDe(A[x], a.id) === "F").length, pct = km.length ? fm / km.length : 0;
    return { a, seg, fm, nm: km.length, pct, riesgo: seg >= 3 || (km.length >= 5 && pct >= .2) }; }).filter(x => x.riesgo).sort((x, y) => y.seg - x.seg || y.pct - x.pct); }
const mjMesHoy = () => MES_L[+hoy().slice(5, 7) - 1];
const mjFaltasTxt = x => [x.seg >= 2 ? `${x.seg} faltas seguidas` : "", x.fm ? `faltó ${x.fm} de ${x.nm} días en ${mjMesHoy()}` : ""].filter(Boolean).join(" · ");
const mjFaltasFam = x => x.seg >= 2 ? `${x.seg} días seguidos${x.fm > x.seg ? ` (${x.fm} días en lo que va de ${mjMesHoy()})` : ""}` : `${x.fm} ${x.fm === 1 ? "día" : "días"} en lo que va de ${mjMesHoy()}`;
function mjAusAviso(g) { const L = mjAusencias(g); if (!L.length) return ""; const v = (D.cfg.mjAusVisto || {})[g.id]; if (v && hoy() < v) return "";
  return `<section class="card mj-av" id="mjAvAus" style="--c:#C2362B"><h3>${ic("alerta", 18)} ${L.length === 1 ? "Un alumno falta con frecuencia" : `${L.length} alumnos faltan con frecuencia`}</h3>
    <p class="small">${L.slice(0, 3).map(x => `<b>${esc(corto(x.a.nombre))}</b> (${esc(mjFaltasTxt(x))})`).join(", ")}${L.length > 3 ? " y más" : ""}. Un mensaje a tiempo a la familia ayuda a prevenir el abandono escolar.</p>
    <div class="fila mt"><button class="btn p s" id="mjAA">Ver y avisar a las familias</button><button class="btn s" id="mjAL">Ya lo atendí</button></div></section>`; }
VISTAS.mjAusentes = () => { const g = gAct(), L = mjAusencias(g);
  return barra("Seguimiento", "Faltas frecuentes") + `<main class="wrap"><p class="small muted mt">Se marca a quien lleva <b>3 o más faltas seguidas</b> o falta en <b>20 % o más</b> de los días con lista del mes. Las faltas justificadas no cuentan.</p>
   <div class="lista mt">${L.map(x => `<div class="it"><span class="av" style="background:var(--rojo-s);color:var(--rojo)">${ic("alerta", 18)}</span><span class="tx"><b>${esc(x.a.nombre)}</b><small>${esc(mjFaltasTxt(x))}</small></span><button class="btn s" data-mjm="${x.a.id}">${ic("msj", 16)} Mensaje</button></div>`).join("") || `<div class="vacio">Ningún alumno tiene faltas frecuentes. ¡Muy bien!</div>`}</div>
   <section class="card mt"><h3>Si las faltas siguen</h3><p class="small">Platique con la familia y avise a su director(a). Si hay señales de riesgo para el alumno, active el protocolo de protección escolar (PPIE).</p><div class="fila mt"><button class="btn s" id="mjAs">${ic("agenda", 16)} Asistencia del mes</button>${VISTAS.ppie ? `<button class="btn s" id="mjPp">Protocolo PPIE</button>` : ""}</div></section></main>`; };
ENLAZAR.mjAusentes = () => { $$("[data-mjm]").forEach(b => b.onclick = () => ir("mjFamilias", { aid: b.dataset.mjm, tpl: "faltas" })); $("#mjAs").onclick = () => ir("asistencia"); $("#mjPp") && ($("#mjPp").onclick = () => ir("ppie")); };

/* ---------------- calendario escolar ---------------- */
const mjTipoEv = t => /consejo t[eé]cnico/i.test(t) ? "cte" : /vacaciones/i.test(t) ? "vac" : /suspensi[oó]n/i.test(t) ? "sus" : /evaluaci[oó]n|boleta/i.test(t) ? "eva" : "ev";
const MJ_TIPOS = { cte: ["Consejo Técnico", "#6B3F7A"], vac: ["Vacaciones", "#1F6F8B"], sus: ["Sin clases", "#C2362B"], eva: ["Evaluación", "#C98A0B"], ev: ["Fecha cívica u otra", "#1E8E5A"], tri: ["Trimestre", "#24427A"] };
function mjEventos() { const C = CAL || { vacaciones: [], eventos: [] }, L = [];
  (C.vacaciones || []).forEach(([a, b, t]) => L.push({ a, b, t, tipo: "vac" })); (C.eventos || []).forEach(([a, b, t]) => L.push({ a, b, t, tipo: mjTipoEv(t) }));
  TRIMS().forEach(T => { L.push({ a: T.ini, b: T.ini, t: "Inicia el " + T.n.toLowerCase(), tipo: "tri" }); L.push({ a: T.fin, b: T.fin, t: "Termina el " + T.n.toLowerCase(), tipo: "tri" }); });
  return L.sort((x, y) => x.a.localeCompare(y.a)); }
/* próximas fechas; se omiten las suspensiones que caen dentro de vacaciones y las fechas cívicas de más de una semana */
const mjProximos = dias => { const k = hoy(), lim = mjSuma(k, dias), E = mjEventos(), vac = E.filter(e => e.tipo === "vac");
  return E.filter(e => e.b >= k && e.a <= lim && (e.tipo !== "ev" || e.a <= mjSuma(k, 7)) && !(e.tipo === "sus" && vac.some(v => e.a >= v.a && e.b <= v.b))); };
function mjTipoDia(k) { const L = mjEventos().filter(e => e.tipo !== "tri" && k >= e.a && k <= e.b); for (const t of ["cte", "vac", "sus", "eva", "ev"]) { const e = L.find(x => x.tipo === t); if (e) return e; } return null; }
VISTAS.mjCalendario = () => { const C = CAL, k = hoy();
  if (!C || !C.inicio) return barra("Escuela", "Calendario escolar") + `<main class="wrap mt"><section class="card"><p>Abriendo el calendario…</p><div class="prog"><i class="anim" style="width:100%"></i></div></section></main>`;
  const meses = []; for (let d = dF(C.inicio.slice(0, 8) + "01"); iso(d) <= C.fin; d.setMonth(d.getMonth() + 1)) meses.push(iso(d).slice(0, 7));
  const ym = S.mes || (meses.includes(k.slice(0, 7)) ? k.slice(0, 7) : meses[0]), [y, m] = ym.split("-").map(Number), off = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
  const celdas = []; for (let i = 0; i < off; i++) celdas.push(`<span></span>`);
  for (let i = 1; i <= n; i++) { const kk = `${ym}-${String(i).padStart(2, "0")}`, e = mjTipoDia(kk), fin = mjFinde(kk); celdas.push(`<span class="mj-d ${fin ? "fin" : ""} ${kk === k ? "hoy" : ""}" ${e ? `style="--c:${MJ_TIPOS[e.tipo][1]}" title="${esc(e.t)}"` : ""}><b>${i}</b>${e && !fin ? `<i></i>` : ""}</span>`); }
  const delMes = mjEventos().filter(e => e.a.slice(0, 7) <= ym && e.b.slice(0, 7) >= ym), prox = mjProximos(30).slice(0, 5);
  const ev = e => `<div class="mj-ev" style="--c:${MJ_TIPOS[e.tipo][1]}"><span class="mj-evf">${fCorta(e.a)}${e.b !== e.a ? `<br><small>al ${fCorta(e.b)}</small>` : ""}</span><span class="tx"><b>${esc(e.t)}</b><small>${MJ_TIPOS[e.tipo][0]}${e.a >= k ? " · " + mjEnDias(mjDias(k, e.a)) : e.b >= k ? " · en curso" : ""}</small></span></div>`;
  return barra("Escuela", "Calendario escolar " + esc(C.ciclo || "")) + `<main class="wrap">
   ${prox.length ? `<h2 class="sec-t">Lo que viene<small>Próximos 30 días</small></h2><section class="card">${prox.map(ev).join("")}</section>` : ""}
   <h2 class="sec-t">Por mes</h2><div class="chips mj-meses">${meses.map(x => `<button class="chip" data-mes="${x}" aria-pressed="${x === ym}">${MES[+x.slice(5) - 1]}${x.slice(5) === "01" || x === meses[0] ? " " + x.slice(2, 4) : ""}</button>`).join("")}</div>
   <section class="card mt"><h3>${MES_L[m - 1][0].toUpperCase() + MES_L[m - 1].slice(1)} ${y}</h3><div class="mj-cal">${["L", "M", "M", "J", "V", "S", "D"].map(x => `<span class="mj-dh">${x}</span>`).join("")}${celdas.join("")}</div>
    <div class="leyenda mt">${Object.entries(MJ_TIPOS).filter(([t]) => t !== "tri").map(([, v]) => `<span><i style="background:${v[1]}"></i>${v[0]}</span>`).join("")}</div>
    <div class="mt">${delMes.map(ev).join("") || `<p class="small muted">Sin fechas especiales este mes.</p>`}</div></section>
   <p class="small muted mt">${esc(C.fuente || "Calendario escolar oficial")}.${C.imagen ? ` <a href="${esc(C.imagen)}" target="_blank" rel="noopener">Ver la imagen oficial</a>.` : ""} Los trimestres son los que usa la app para la evaluación.</p></main>`; };
ENLAZAR.mjCalendario = () => { if (!CAL || !CAL.inicio) { calendario().then(() => { if (S.v === "mjCalendario") re(); }); return; } $$("[data-mes]").forEach(b => b.onclick = () => { S.mes = b.dataset.mes; re(); }); const on = $(".mj-meses [aria-pressed=true]"); on && on.scrollIntoView({ block: "nearest", inline: "center" }); };

/* ---------------- horario semanal ---------------- */
const MJ_FR = [["08:00", "09:00"], ["09:00", "10:00"], ["10:00", "10:30"], ["10:30", "11:30"], ["11:30", "12:30"]];
const mjHor = g => { D.mjHor = D.mjHor || {}; return D.mjHor[g.id] = D.mjHor[g.id] || { fr: MJ_FR.map(x => x.slice()), c: { "2-1": "Recreo", "2-2": "Recreo", "2-3": "Recreo", "2-4": "Recreo", "2-5": "Recreo" } }; };
const mjHorTiene = g => !!(g && D.mjHor && D.mjHor[g.id] && Object.entries(D.mjHor[g.id].c).some(([, t]) => t && !/^recreo$/i.test(t)));
function mjHorAhora(g) { if (!mjHorTiene(g)) return null; const H = D.mjHor[g.id], d = new Date().getDay(); if (d < 1 || d > 5) return null; const t = new Date().toTimeString().slice(0, 5);
  const L = H.fr.map((f, i) => ({ f, t: H.c[`${i}-${d}`] || "" })).filter(x => x.t); const a = L.find(x => t >= x.f[0] && t < x.f[1]), s = L.find(x => x.f[0] > t);
  if (!a && !s) return { t: "Por hoy terminaron sus clases", s: "" }; return { t: a ? `Ahora: ${a.t}` : `A las ${s.f[0]}: ${s.t}`, s: a && s ? `Sigue a las ${s.f[0]}: ${s.t}` : a ? `Hasta las ${a.f[1]}` : "" }; }
VISTAS.mjHorario = () => { const g = gAct(), H = mjHor(g), dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
  return barra("Para el día", "Horario semanal", `<button class="btn s" id="hoI">${ic("impr", 16)} Imprimir</button>`) + `<main class="wrap"><p class="small muted mt">${esc(grNom(g))}. Escriba en cada casilla lo que da a esa hora. Se guarda solo. Con su horario, la tarjeta «Hoy» del inicio le dice qué sigue.</p>
   <datalist id="hoDl">${areasDe(g).concat(["Recreo", "Educación Física", "Inglés", "Artes", "Lectura", "Proyecto", "Honores a la bandera", "Tutoría"]).map(x => `<option value="${esc(x)}">`).join("")}</datalist>
   <div class="tabla-c mt"><table class="tabla mj-hor"><thead><tr><th>Hora</th>${dias.map(d => `<th>${d}</th>`).join("")}<th></th></tr></thead><tbody>
   ${H.fr.map((f, i) => `<tr><td class="mj-hh"><input type="time" data-hf="${i}-0" value="${f[0]}"><input type="time" data-hf="${i}-1" value="${f[1]}"></td>${[1, 2, 3, 4, 5].map(d => `<td><input list="hoDl" data-hc="${i}-${d}" value="${esc(H.c[`${i}-${d}`] || "")}"></td>`).join("")}<td><button class="obs-b" data-hx="${i}" aria-label="Quitar renglón">${ic("basura", 16)}</button></td></tr>`).join("")}</tbody></table></div>
   <div class="fila mt"><button class="btn s" id="hoM">${ic("mas", 16)} Agregar renglón</button></div></main>`; };
ENLAZAR.mjHorario = () => { const g = gAct(), H = mjHor(g);
  $$("[data-hf]").forEach(x => x.onchange = () => { const [i, j] = x.dataset.hf.split("-").map(Number); H.fr[i][j] = x.value; guardar(); });
  $$("[data-hc]").forEach(x => x.onchange = () => { H.c[x.dataset.hc] = x.value.trim(); guardar(); });
  $$("[data-hx]").forEach(b => b.onclick = async () => { const i = +b.dataset.hx; if (!(await confirmar("Se quitará ese renglón del horario.", "Quitar"))) return; H.fr.splice(i, 1); const c = {}; Object.entries(H.c).forEach(([k, v]) => { const [r, d] = k.split("-").map(Number); if (r !== i) c[`${r > i ? r - 1 : r}-${d}`] = v; }); H.c = c; guardar(); re(); });
  $("#hoM").onclick = () => { const u = H.fr[H.fr.length - 1] || ["07:00", "08:00"], h = (+u[1].slice(0, 2) + 1) % 24; H.fr.push([u[1], String(h).padStart(2, "0") + u[1].slice(2)]); guardar(); re(); };
  $("#hoI").onclick = () => imprimir(`<div class="doc">${encabezado(g, "Horario semanal")}<div class="datos"><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Docente:</b> ${esc(yo().nombre)}</span><span><b>Ciclo:</b> ${esc((CAL && CAL.ciclo) || "")}</span></div>
    <table><thead><tr><th>Hora</th>${["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"].map(d => `<th class="c">${d}</th>`).join("")}</tr></thead><tbody>${H.fr.map((f, i) => `<tr><td>${f[0]}–${f[1]}</td>${[1, 2, 3, 4, 5].map(d => `<td class="c">${esc(H.c[`${i}-${d}`] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, true); };

/* ---------------- bitácora de clase ---------------- */
const mjBits = g => (D.mjBit || []).filter(b => b.gid === (g && g.id)).sort((x, y) => y.f.localeCompare(x.f));
function mjBitForm(g, b) { const nuevo = !b; b = b || { id: uid(), gid: g.id, f: hoy(), ses: "", bien: "", cambio: "", apoyo: [], nota: "" }; const ap = new Set(b.apoyo || []);
  const sesDe = f => D.planes.filter(p => p.gid === g.id).flatMap(p => p.sesiones.map((s, i) => ({ p, s, i }))).filter(x => x.s.fecha === f);
  const opts = f => `<option value="">Sin sesión de planeación</option>${sesDe(f).map(x => `<option value="${x.p.id}|${x.i}" ${b.ses === x.p.id + "|" + x.i ? "selected" : ""}>${esc(x.p.titulo)} · sesión ${x.i + 1}</option>`).join("")}`;
  dlg(`<h3>${nuevo ? "Bitácora de clase" : "Editar bitácora"}</h3><p class="small muted mb">Dos minutos al terminar el día. Le sirve para ajustar la siguiente clase, para las boletas y como evidencia en la visita.</p>
   <div class="dos"><label class="campo"><span>Fecha</span><input type="date" id="biF" value="${b.f}"></label><label class="campo"><span>Sesión</span><select id="biS">${opts(b.f)}</select></label></div>
   <label class="campo"><span>¿Qué funcionó?</span><textarea id="biB" class="area" style="min-height:80px">${esc(b.bien)}</textarea></label>
   <label class="campo"><span>¿Qué cambiaría o retomaría mañana?</span><textarea id="biC" class="area" style="min-height:80px">${esc(b.cambio)}</textarea></label>
   ${activos(g).length ? `<div class="campo"><span>¿Quién necesita apoyo?</span><div class="chips" id="biA">${activos(g).map(a => `<button type="button" class="chip" data-ba="${a.id}" aria-pressed="${ap.has(a.id)}">${esc(corto(a.nombre))}</button>`).join("")}</div></div>` : ""}
   <label class="campo"><span>Nota (opcional)</span><input id="biN" value="${esc(b.nota)}"></label>
   <div class="fila fin">${nuevo ? "" : `<button class="btn r" id="biX" style="margin-right:auto">${ic("basura", 16)}</button>`}<button class="btn" id="biNo">Cancelar</button><button class="btn p" id="biOk">${ic("check", 16)} Guardar</button></div>`, v => {
    v.querySelector("#biF").onchange = e => { v.querySelector("#biS").innerHTML = opts(e.target.value); };
    v.querySelectorAll("[data-ba]").forEach(x => x.onclick = () => { const id = x.dataset.ba; ap.has(id) ? ap.delete(id) : ap.add(id); x.setAttribute("aria-pressed", ap.has(id)); });
    v.querySelector("#biNo").onclick = cerrarDlg;
    v.querySelector("#biX") && (v.querySelector("#biX").onclick = async () => { if (!(await confirmar("Se borrará esta entrada de la bitácora.", "Borrar"))) return; D.mjBit = D.mjBit.filter(x => x.id !== b.id); guardar(); re(); });
    v.querySelector("#biOk").onclick = () => { Object.assign(b, { f: v.querySelector("#biF").value || hoy(), ses: v.querySelector("#biS").value, bien: v.querySelector("#biB").value.trim(), cambio: v.querySelector("#biC").value.trim(), apoyo: [...ap], nota: v.querySelector("#biN").value.trim() });
      if (!b.bien && !b.cambio && !b.apoyo.length && !b.nota) return toast("Escriba al menos una idea.");
      D.mjBit = D.mjBit || []; if (nuevo) D.mjBit.push(b); guardar(); cerrarDlg(); re(); toast("Bitácora guardada."); }; }); }
const mjSesTxt = s => { if (!s) return ""; const [pid, i] = s.split("|"), p = plDe(pid); return p ? `${p.titulo} · sesión ${+i + 1}` : ""; };
VISTAS.mjBitacora = () => { const g = gAct(), L = mjBits(g), nom = id => { const a = (g.alumnos || []).find(x => x.id === id); return a ? corto(a.nombre) : ""; };
  const cuenta = {}; L.filter(b => b.f >= mjSuma(hoy(), -30)).forEach(b => (b.apoyo || []).forEach(id => cuenta[id] = (cuenta[id] || 0) + 1)); const top = Object.entries(cuenta).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]);
  return barra("Para el día", "Bitácora de clase", `<button class="btn s" id="biI">${ic("impr", 16)} Imprimir</button>`) + `<main class="wrap"><div class="fila mt"><button class="btn p" id="biM">${ic("mas", 16)} Escribir la de hoy</button></div>
   ${top.length ? `<div class="aviso mt">${ic("alerta", 18)}<span>En el último mes anotó varias veces que necesitan apoyo: ${top.slice(0, 5).map(([id, n]) => `<b>${esc(nom(id))}</b> (${n})`).join(", ")}.</span></div>` : ""}
   <div class="lista mt">${L.map(b => `<button class="it btnit" data-bi="${b.id}"><span class="av" style="font-size:13px;line-height:1">${dF(b.f).getDate()}<br>${MES[dF(b.f).getMonth()]}</span><span class="tx"><b>${esc(b.bien || b.cambio || b.nota || "Sin texto")}</b><small>${[mjSesTxt(b.ses), b.cambio && b.bien ? "Cambiaría: " + b.cambio : "", (b.apoyo || []).length ? "Apoyo: " + b.apoyo.map(nom).filter(Boolean).join(", ") : ""].filter(Boolean).map(esc).join(" · ")}</small></span>${ic("lapiz", 16)}</button>`).join("") || `<div class="vacio">Aún no hay entradas. Al terminar la clase, anote qué funcionó y quién necesita apoyo.</div>`}</div></main>`; };
ENLAZAR.mjBitacora = () => { const g = gAct(); $("#biM").onclick = () => { const b = mjBits(g).find(x => x.f === hoy()); mjBitForm(g, b || null); }; $$("[data-bi]").forEach(x => x.onclick = () => mjBitForm(g, D.mjBit.find(b => b.id === x.dataset.bi)));
  $("#biI").onclick = () => { const L = mjBits(g).slice().reverse(), nom = id => { const a = (g.alumnos || []).find(x => x.id === id); return a ? a.nombre : ""; };
    imprimir(`<div class="doc">${encabezado(g, "Bitácora de clase")}<div class="datos"><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Docente:</b> ${esc(yo().nombre)}</span><span><b>Entradas:</b> ${L.length}</span></div>
     <table><thead><tr><th>Fecha</th><th>Sesión</th><th>Qué funcionó</th><th>Qué cambiaría</th><th>Necesitan apoyo</th></tr></thead><tbody>${L.map(b => `<tr><td>${fCorta(b.f)}</td><td>${esc(mjSesTxt(b.ses))}</td><td>${esc(b.bien)}</td><td>${esc(b.cambio)}${b.nota ? `<br><i>${esc(b.nota)}</i>` : ""}</td><td>${(b.apoyo || []).map(nom).map(esc).join(", ")}</td></tr>`).join("")}</tbody></table></div>`, true); }; };

/* ---------------- toma de lectura ---------------- */
const MJ_PPM = { 1: [35, 59], 2: [60, 84], 3: [85, 99], 4: [100, 114], 5: [115, 124], 6: [125, 134], 7: [135, 144], 8: [145, 154], 9: [155, 160] };
const MJ_FLU = ["Silabea o lee palabra por palabra", "Agrupa palabras, con pausas e interrupciones", "Lee con fluidez, con algunas pausas", "Lee con fluidez, ritmo y entonación"];
const MJ_COMP = ["No recupera lo que leyó", "Recupera algunas ideas sueltas", "Recupera las ideas principales", "Explica las ideas con sus palabras e infiere"];
function mjNivPPM(ppm, gr) { const r = MJ_PPM[gr]; if (!r || ppm == null) return null; return ppm < r[0] * .8 ? [1, "Requiere apoyo", "#C2362B"] : ppm < r[0] ? [2, "Se acerca al estándar", "#C98A0B"] : ppm <= r[1] ? [3, "En el estándar", "#1E8E5A"] : [4, "Avanzado", "#24427A"]; }
const mjLecs = (g, a) => (D.mjLec || []).filter(x => x.gid === g.id && (!a || x.aid === a.id)).sort((x, y) => x.f.localeCompare(y.f));
const mjLecUlt = (g, a) => mjLecs(g, a).slice(-1)[0] || null;
const mjLecBadge = (g, a, x) => { if (!x) return `<span class="tag g">Sin tomar</span>`; const n = mjNivPPM(x.ppm, mjGrado(g, a)); return `<span class="mj-ppm" style="--c:${n ? n[2] : "#6A5C4C"}"><b>${x.ppm}</b> ppm${n ? ` · ${n[1]}` : ""}</span>`; };
VISTAS.mjLectura = () => { const g = gAct(), al = activos(g), mes = hoy().slice(0, 7), ult = al.map(a => [a, mjLecUlt(g, a)]), esteMes = ult.filter(([, x]) => x && x.f.startsWith(mes)).length, apoyo = ult.filter(([a, x]) => x && (mjNivPPM(x.ppm, mjGrado(g, a)) || [9])[0] === 1).length;
  return barra("Seguimiento", "Toma de lectura", al.length ? `<button class="btn s" id="leI">${ic("impr", 16)} Imprimir</button>` : "") + `<main class="wrap">
   <section class="card mt"><h3>Cómo se toma</h3><p class="small">Pida al alumno que lea en voz alta, durante <b>un minuto</b>, un texto de su grado que no haya leído. Cuente las palabras que leyó y los errores (omisiones, cambios o palabras mal leídas). Al final hágale 2 o 3 preguntas sobre lo que leyó.</p>
    <p class="small muted mt">Se compara con la velocidad de referencia de los Estándares Nacionales de Habilidad Lectora (SEP). Es una guía para dar apoyo a tiempo, no una calificación.</p></section>
   ${al.length ? `<div class="kpis mt"><div class="kpi"><b>${esteMes}</b><span>Tomadas este mes</span></div><div class="kpi"><b>${al.length - esteMes}</b><span>Faltan este mes</span></div><div class="kpi"><b>${apoyo}</b><span>Requieren apoyo</span></div><div class="kpi"><b>${(D.mjLec || []).filter(x => x.gid === g.id).length}</b><span>Tomas en el ciclo</span></div></div>
    <div class="fila mt"><button class="btn p" id="leT">${ic("play", 16)} Tomar lectura a todo el grupo</button></div>
    <div class="lista mt">${ult.map(([a, x]) => `<button class="it btnit" data-le="${a.id}"><span class="av">${ic("lect", 18)}</span><span class="tx"><b>${esc(a.nombre)}</b><small>${g.grados.length > 1 && a.g ? a.g + ".° · " : ""}${x ? fCorta(x.f) + (mjLecs(g, a).length > 1 ? ` · ${mjLecs(g, a).length} tomas` : "") : "Aún sin tomar"}</small></span>${mjLecBadge(g, a, x)}</button>`).join("")}</div>`
    : `<div class="vacio mt">Registre a sus alumnos en «Mi grupo» para tomarles lectura.</div>`}</main>`; };
ENLAZAR.mjLectura = () => { const g = gAct(); $$("[data-le]").forEach(b => b.onclick = () => ir("mjLecToma", { aid: b.dataset.le }));
  $("#leT") && ($("#leT").onclick = () => { const mes = hoy().slice(0, 7), a = activos(g).find(a => !mjLecs(g, a).some(x => x.f.startsWith(mes))) || activos(g)[0]; ir("mjLecToma", { aid: a.id, seq: true }); });
  $("#leI") && ($("#leI").onclick = () => { const al = activos(g);
    imprimir(`<div class="doc">${encabezado(g, "Seguimiento de la lectura")}<div class="datos"><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Docente:</b> ${esc(yo().nombre)}</span><span><b>Fecha:</b> ${fCorta(hoy())}</span></div>
     <table><thead><tr><th class="c">No.</th><th>Alumno(a)</th><th class="c">Grado</th><th class="c">Referencia (ppm)</th><th>Tomas (fecha · palabras por minuto)</th><th class="c">Fluidez</th><th class="c">Comprensión</th><th>Nivel</th></tr></thead><tbody>
     ${al.map((a, i) => { const L = mjLecs(g, a), x = L.slice(-1)[0], gr = mjGrado(g, a), r = MJ_PPM[gr], n = x ? mjNivPPM(x.ppm, gr) : null; return `<tr><td class="c">${i + 1}</td><td>${esc(a.nombre)}</td><td class="c">${gEsc(gr)}</td><td class="c">${r ? r[0] + "–" + r[1] : ""}</td><td>${L.slice(-4).map(y => `${fCorta(y.f)} · <b>${y.ppm}</b>`).join("<br>")}</td><td class="c">${x && x.flu ? x.flu + " de 4" : ""}</td><td class="c">${x && x.comp ? x.comp + " de 4" : ""}</td><td>${n ? n[1] : ""}</td></tr>`; }).join("")}</tbody></table>
     <p class="nota">Palabras correctas por minuto, comparadas con la velocidad de referencia de los Estándares Nacionales de Habilidad Lectora (SEP) para cada grado. Fluidez y comprensión: 1 requiere apoyo, 4 nivel avanzado.</p>
     <table class="firmas"><tr><td>${esc(yo().nombre)}<br>Docente del grupo</td><td>${esc(dirTxt(g))}<br>Dirección de la escuela</td></tr></table></div>`, true); }); };
let mjLT = null;
VISTAS.mjLecToma = () => { const g = gAct(), a = (g.alumnos || []).find(x => x.id === S.aid); if (!a) return VISTAS.mjLectura(); const gr = mjGrado(g, a), r = MJ_PPM[gr], L = mjLecs(g, a);
  const niv = (id, T) => `<div class="mj-niv" id="${id}">${T.map((t, i) => `<button type="button" data-n="${i + 1}" aria-pressed="false"><b>${i + 1}</b><small>${t}</small></button>`).join("")}</div>`;
  return barra("Toma de lectura", esc(a.nombre)) + `<main class="wrap">
   <p class="small muted mt">${gEsc(gr)} · referencia ${r ? `de <b>${r[0]} a ${r[1]}</b> palabras por minuto` : "no disponible para este grado"}${S.seq ? ` · tomando a todo el grupo` : ""}</p>
   <section class="card mt mj-lt"><div class="mj-reloj" id="ltReloj">1:00</div><div class="fila" style="justify-content:center"><button class="btn m" id="ltGo">${ic("play", 18)} Empezar el minuto</button></div><p class="small muted" style="text-align:center;margin-top:8px">Al terminar suena un aviso. Si el alumno termina antes, toque «Detener».</p></section>
   <section class="card mt"><label class="campo"><span>Texto que leyó (opcional)</span><input id="ltTit" placeholder="Ej. «El ajolote», libro Múltiples lenguajes, pág. 42"></label>
    <div class="tres"><label class="campo"><span>Segundos</span><input id="ltSeg" type="number" inputmode="numeric" min="5" max="600" value="60"></label><label class="campo"><span>Palabras leídas</span><input id="ltPal" type="number" inputmode="numeric" min="0"></label><label class="campo"><span>Errores</span><input id="ltErr" type="number" inputmode="numeric" min="0" value="0"></label></div>
    <div class="mj-res" id="ltRes">Escriba las palabras leídas.</div></section>
   <section class="card mt"><h3>Fluidez</h3>${niv("ltFlu", MJ_FLU)}<h3 class="mt">Comprensión</h3>${niv("ltComp", MJ_COMP)}<label class="campo mt"><span>Nota (opcional)</span><input id="ltNota" placeholder="Ej. confunde la b y la d; lee muy bajito"></label></section>
   <div class="fila fin mt">${S.seq ? `<button class="btn" id="ltSalta">Saltar a otro alumno</button>` : ""}<button class="btn p" id="ltOk">${ic("check", 16)} ${S.seq ? "Guardar y seguir" : "Guardar"}</button></div>
   ${L.length ? `<h2 class="sec-t">Tomas anteriores</h2><div class="tabla-c"><table class="tabla"><thead><tr><th>Fecha</th><th class="c">ppm</th><th class="c">Fluidez</th><th class="c">Comprensión</th><th>Texto y nota</th><th></th></tr></thead><tbody>${L.slice().reverse().map(x => { const n = mjNivPPM(x.ppm, gr); return `<tr><td>${fCorta(x.f)}</td><td class="c"><b style="color:${n ? n[2] : "inherit"}">${x.ppm}</b></td><td class="c">${x.flu || "—"}</td><td class="c">${x.comp || "—"}</td><td class="small">${esc([x.tit, x.nota].filter(Boolean).join(" · "))}</td><td><button class="lnk" data-ltx="${x.id}">Borrar</button></td></tr>`; }).join("")}</tbody></table></div>` : ""}</main>`; };
ENLAZAR.mjLecToma = () => { const g = gAct(), a = (g.alumnos || []).find(x => x.id === S.aid); if (!a) return; const gr = mjGrado(g, a), sel = { flu: 0, comp: 0 };
  const calc = () => { const s = +val("ltSeg"), p = +val("ltPal"), e = +val("ltErr") || 0; if (!s || !p) { $("#ltRes").innerHTML = "Escriba las palabras leídas."; return null; } const ppm = Math.max(0, Math.round((p - e) * 60 / s)), n = mjNivPPM(ppm, gr); $("#ltRes").innerHTML = `<b style="color:${n ? n[2] : "inherit"}">${ppm}</b> palabras correctas por minuto${n ? ` · <b style="color:${n[2]}">${n[1]}</b>` : ""}`; return ppm; };
  ["ltSeg", "ltPal", "ltErr"].forEach(id => $("#" + id).oninput = calc);
  [["ltFlu", "flu"], ["ltComp", "comp"]].forEach(([id, k]) => $$(`#${id} button`).forEach(b => b.onclick = () => { sel[k] = +b.dataset.n; $$(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)); }));
  const parar = s => { if (mjLT) clearInterval(mjLT.int); mjLT = null; const R = $("#ltReloj"); if (!R) return; R.classList.remove("on"); $("#ltSeg").value = Math.max(1, Math.round(s)); $("#ltGo").innerHTML = `${ic("play", 18)} Volver a empezar`; calc(); $("#ltPal").focus(); };
  $("#ltGo").onclick = () => { if (mjLT) return parar((Date.now() - mjLT.t0) / 1000); const t0 = Date.now(), R = $("#ltReloj"); R.classList.add("on"); $("#ltGo").innerHTML = `${ic("pausa", 18)} Detener`;
    mjLT = { t0, int: setInterval(() => { if (!$("#ltReloj")) { clearInterval(mjLT.int); mjLT = null; return; } const s = (Date.now() - t0) / 1000, q = Math.ceil(Math.max(0, 60 - s)); R.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, "0")}`; if (s >= 60) { R.textContent = "0:00"; parar(60); mjBeep(2); } }, 200) }; };
  $$("[data-ltx]").forEach(b => b.onclick = async () => { if (!(await confirmar("Se borrará esa toma de lectura.", "Borrar"))) return; D.mjLec = D.mjLec.filter(x => x.id !== b.dataset.ltx); guardar(); re(); });
  const siguiente = () => { const mes = hoy().slice(0, 7), L = activos(g), i = L.findIndex(x => x.id === a.id), n = L.slice(i + 1).concat(L.slice(0, i)).find(x => !mjLecs(g, x).some(y => y.f.startsWith(mes)));
    if (!n) { toast("<b>¡Listo!</b> Ya tomó lectura a todo el grupo este mes.", 4000); S = { v: "mjLectura" }; return re(); } S.aid = n.id; pintar(); window.scrollTo(0, 0); };
  $("#ltSalta") && ($("#ltSalta").onclick = () => { const L = activos(g), i = L.findIndex(x => x.id === a.id); S.aid = L[(i + 1) % L.length].id; pintar(); window.scrollTo(0, 0); });
  $("#ltOk").onclick = () => { const ppm = calc(); if (ppm == null) return toast("Escriba cuántas palabras leyó."); if (mjLT) parar((Date.now() - mjLT.t0) / 1000);
    D.mjLec = D.mjLec || []; D.mjLec.push({ id: uid(), gid: g.id, aid: a.id, f: hoy(), seg: +val("ltSeg"), pal: +val("ltPal"), err: +val("ltErr") || 0, ppm, flu: sel.flu, comp: sel.comp, tit: val("ltTit").trim(), nota: val("ltNota").trim() }); guardar();
    toast(`Lectura de <b>${esc(corto(a.nombre))}</b> guardada.`); if (S.seq) siguiente(); else volver(); }; };

/* ---------------- mensajes a familias ---------------- */
const mjCargo = n => /^mtra\.?\s/i.test(n) ? "maestra" : /^mtro\.?\s/i.test(n) ? "maestro" : "docente";
const MJ_TPL = [
  { id: "faltas", n: "Faltas del alumno", al: 1, f: c => `Buen día${c.tutor ? ", " + c.tutor : ""}. Le escribe ${c.doc}, ${c.cargo} de ${c.nom} en ${c.esc}.\n\nLe comento que ${c.nom} ${c.faltas ? "ha faltado " + c.faltas : "ha faltado varios días a clases"}. Nos preocupa que se atrase en sus aprendizajes. ¿Todo está bien? Si hay algún motivo (salud, transporte o algo en casa), con gusto lo platicamos para apoyarle.\n\nQuedo al pendiente. Gracias.` },
  { id: "cita", n: "Citatorio", al: 1, campos: ["fecha", "hora", "motivo"], f: c => `Buen día${c.tutor ? ", " + c.tutor : ""}. Le escribe ${c.doc}, ${c.cargo} de ${c.nom}.\n\nLe pido de favor que se presente en la escuela ${c.esc} el ${c.fecha || "(día)"}${c.hora ? " a las " + c.hora : ""} para platicar sobre ${c.motivo || "cómo va " + c.nom + " en la escuela"}.\n\nSi no le es posible, avíseme por este medio para buscar otro horario. Gracias.` },
  { id: "trim", n: "Resultados del trimestre", al: 1, campos: ["trim"], f: c => `Buen día${c.tutor ? ", " + c.tutor : ""}. Le escribe ${c.doc}, ${c.cargo} de ${c.nom}.\n\nLe comparto cómo va ${c.nom} en el ${c.trimN}:\n${c.cals}\n\n${c.recom}\n\nGracias por su apoyo en casa.` },
  { id: "logro", n: "Felicitación", al: 1, campos: ["motivo"], f: c => `Buen día${c.tutor ? ", " + c.tutor : ""}. Le escribe ${c.doc}, ${c.cargo} de ${c.nom}.\n\nQuiero felicitar a ${c.nom}: ${c.motivo || "esta semana mostró mucho esfuerzo y avanzó en clase"}. Le agradezco su apoyo en casa; se nota. ¡Muchas felicidades! 🎉` },
  { id: "aviso", n: "Aviso al grupo", al: 0, campos: ["texto"], f: c => `Estimadas familias de ${c.grupo}:\n\n${c.texto || "(escriba aquí el aviso)"}\n\nAtentamente,\n${c.doc}` },
  { id: "material", n: "Material o tarea", al: 0, campos: ["fecha", "texto"], f: c => `Estimadas familias de ${c.grupo}:\n\nPara el ${c.fecha || "(día)"} sus hijos necesitan: ${c.texto || "(material o tarea)"}.\n\nGracias por su apoyo.\n${c.doc}` },
  { id: "reunion", n: "Reunión de familias", al: 0, campos: ["fecha", "hora", "motivo"], f: c => `Estimadas familias de ${c.grupo}:\n\nLas invito a una reunión el ${c.fecha || "(día)"}${c.hora ? " a las " + c.hora : ""} en la escuela ${c.esc}${c.motivo ? ", para tratar: " + c.motivo : ""}. Su asistencia es muy importante.\n\nAtentamente,\n${c.doc}` },
  { id: "sinclase", n: "No habrá clases", al: 0, campos: ["fecha", "motivo"], f: c => `Estimadas familias de ${c.grupo}:\n\nLes informo que el ${c.fecha || "(día)"} no habrá clases${c.motivo ? " por " + c.motivo : ""}. Las clases continúan con normalidad ${c.reanuda ? "el " + c.reanuda : "al día siguiente"}.\n\nAtentamente,\n${c.doc}` }];
const MJ_CAMPOS = { fecha: ["Fecha", "date"], hora: ["Hora", "time"], motivo: ["Motivo o detalle", "text"], texto: ["Texto del aviso", "area"], trim: ["Trimestre", "trim"] };
function mjMsgCtx(g, a, F) { const y = yo(), dn = y.nombre || "su docente", x = a && typeof expDe === "function" ? expDe(a).dat : {}, c = { doc: dn, cargo: mjCargo(dn), esc: String(g.escuela || "").replace(/\s*\(ejemplo\)/, ""), grupo: grNom(g), nom: a ? corto(a.nombre) : "", tutor: x && x.tutor ? String(x.tutor).trim() : "" };
  if (F.fecha) { c.fecha = mjFLarga(F.fecha); c.reanuda = mjFLarga(mjSigHabil(F.fecha)); } c.hora = F.hora || ""; c.motivo = (F.motivo || "").trim(); c.texto = (F.texto || "").trim();
  if (a) { const A = mjAusencias(g).find(z => z.a.id === a.id); if (A) c.faltas = mjFaltasFam(A); else { const R = D.asis[g.id] || {}, mes = hoy().slice(0, 7), n = Object.keys(R).filter(k => k.startsWith(mes) && marcaDe(R[k], a.id) === "F").length; if (n) c.faltas = mjFaltasFam({ seg: 0, fm: n }); } }
  if (a && (F.tpl === "trim")) { const T = TRIMS().find(t => t.id === F.trim) || mjTrimHoy(); c.trimN = T.n.toLowerCase(); try { const fila = filasBoleta(g, T).find(z => z.a.id === a.id);
      c.cals = areasDe(g).map(ar => `• ${ar}: ${fila && fila.cal[ar] != null ? fila.cal[ar] : "aún sin calificación"}`).join("\n") + (fila && fila.prom != null ? `\nPromedio: ${fila.prom.toFixed(1)}` : "") + (fila ? `\nFaltas: ${fila.R.falt}` : "");
      const bajos = fila ? areasDe(g).filter(ar => fila.cal[ar] != null && fila.cal[ar] <= 6) : [], hay = fila && areasDe(g).some(ar => fila.cal[ar] != null); c.recom = !hay ? "En cuanto tenga sus calificaciones se las comparto. Mientras, sigan leyendo juntos en casa." : bajos.length ? `Le pido apoyarle especialmente en ${bajos.join(" y ")}: platiquen de lo que aprende y revisen juntos sus tareas. Si quiere, podemos vernos para acordar cómo apoyarle.` : "Va por buen camino. Sigan leyendo juntos en casa y platicando de lo que aprende."; }
    catch (e) { c.cals = "(sin datos de evaluación)"; c.recom = ""; } }
  return c; }
const mjTel = a => { const t = String((a && typeof expDe === "function" ? expDe(a).dat.tel : "") || "").replace(/\D/g, ""); return t.length === 10 ? "52" + t : t.length === 12 && t.startsWith("52") ? t : ""; };
VISTAS.mjFamilias = () => { const g = gAct(), al = activos(g), F = S.mf = S.mf || { tpl: S.tpl || "aviso", aid: S.aid || "", trim: (TRIMS().filter(t => t.fin < hoy()).slice(-1)[0] || mjTrimHoy()).id }, T = MJ_TPL.find(t => t.id === F.tpl) || MJ_TPL[0];
  if (T.al && !F.aid && al[0]) F.aid = al[0].id; const a = T.al ? al.find(x => x.id === F.aid) : null, c = mjMsgCtx(g, a, F), txt = F.edit != null ? F.edit : T.f(c), tel = mjTel(a);
  return barra("Para el día", "Mensajes a familias") + `<main class="wrap"><p class="small muted mt">Elija el mensaje, revise el texto y mándelo por WhatsApp. Puede cambiar lo que quiera antes de mandarlo.</p>
   <h2 class="sec-t" style="margin-top:16px">Para una familia</h2><div class="chips">${MJ_TPL.filter(t => t.al).map(t => `<button class="chip" data-tp="${t.id}" aria-pressed="${t.id === T.id}">${t.n}</button>`).join("")}</div>
   <h2 class="sec-t" style="margin-top:16px">Para todo el grupo</h2><div class="chips">${MJ_TPL.filter(t => !t.al).map(t => `<button class="chip" data-tp="${t.id}" aria-pressed="${t.id === T.id}">${t.n}</button>`).join("")}</div>
   <section class="card mt">${T.al ? (al.length ? `<label class="campo"><span>Alumno(a)</span><select id="mfA">${al.map(x => `<option value="${x.id}" ${x.id === F.aid ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select>${a && !c.tutor ? `<small>Si registra el nombre y teléfono del tutor en el expediente del alumno, el mensaje lo saluda por su nombre y WhatsApp abre directo su chat.</small>` : ""}</label>` : `<div class="vacio">Registre a sus alumnos en «Mi grupo».</div>`) : ""}
    ${(T.campos || []).map(k => { const [lb, ty] = MJ_CAMPOS[k]; return ty === "area" ? `<label class="campo"><span>${lb}</span><textarea class="area" data-mc="${k}" style="min-height:80px">${esc(F[k] || "")}</textarea></label>` : ty === "trim" ? `<label class="campo"><span>${lb}</span><select data-mc="trim">${TRIMS().map(t => `<option value="${t.id}" ${t.id === F.trim ? "selected" : ""}>${esc(t.n)}</option>`).join("")}</select></label>` : `<label class="campo"><span>${lb}</span><input type="${ty}" data-mc="${k}" value="${esc(F[k] || "")}"></label>`; }).join("")}
    <label class="campo"><span>Mensaje ${F.edit != null ? `<button class="lnk" id="mfR" style="font-size:13px">volver al texto sugerido</button>` : ""}</span><textarea class="area" id="mfT" style="min-height:200px">${esc(txt)}</textarea></label>
    <div class="fila"><button class="btn p" id="mfW">${ic("msj", 16)} ${tel ? "Mandar por WhatsApp a la familia" : "Abrir en WhatsApp"}</button><button class="btn" id="mfC">Copiar</button>${navigator.share ? `<button class="btn" id="mfS">Compartir</button>` : ""}</div>
    ${!T.al ? `<p class="small muted mt">WhatsApp le pedirá elegir el chat: elija el grupo de familias.</p>` : ""}</section></main>`; };
ENLAZAR.mjFamilias = () => { const F = S.mf; $$("[data-tp]").forEach(b => b.onclick = () => { F.tpl = b.dataset.tp; F.edit = null; re(); });
  $("#mfA") && ($("#mfA").onchange = e => { F.aid = e.target.value; F.edit = null; re(); });
  $$("[data-mc]").forEach(x => x.onchange = () => { F[x.dataset.mc] = x.value; F.edit = null; re(); });
  $("#mfT").oninput = e => { F.edit = e.target.value; }; $("#mfR") && ($("#mfR").onclick = () => { F.edit = null; re(); });
  const g = gAct(), a = (g.alumnos || []).find(x => x.id === F.aid), T = MJ_TPL.find(t => t.id === F.tpl);
  $("#mfW").onclick = () => { const t = $("#mfT").value, tel = T && T.al ? mjTel(a) : ""; window.open(`https://wa.me/${tel}?text=${encodeURIComponent(t)}`, "_blank", "noopener"); };
  $("#mfC").onclick = () => mjCopiar($("#mfT").value); $("#mfS") && ($("#mfS").onclick = () => navigator.share({ text: $("#mfT").value }).catch(() => {})); };

/* ---------------- herramientas para proyectar en clase ---------------- */
let mjLimpiar = null;
const _mjCerrarClase = cerrarClase;
cerrarClase = function () { if (mjLimpiar) { try { mjLimpiar(); } catch (e) {} mjLimpiar = null; } _mjCerrarClase(); };
function mjProy(titulo, cuerpo, pie, alAbrir) { cerrarClase(); const c = document.createElement("div"); c.id = "clase"; c.className = "mj-proy";
  c.innerHTML = `<div class="cl-top"><span>${esc(titulo)}</span><button class="cl-x" id="clX" aria-label="Cerrar">✕</button></div><div class="cl-cuerpo mj-pc">${cuerpo}</div><div class="cl-pie">${pie}</div>`;
  document.body.appendChild(c); document.body.style.overflow = "hidden"; history.pushState({ clase: 1 }, ""); c.querySelector("#clX").onclick = () => history.back(); alAbrir && alAbrir(c); }
const mjGrChips = g => g && g.grados.length > 1 ? `<div class="chips mj-gch">${[0, ...g.grados].map(x => `<button class="chip osc" data-rg="${x}" aria-pressed="${x === 0}">${x ? x + ".°" : "Todos"}</button>`).join("")}</div>` : "";
function mjRuleta() { const g = gAct(), L = activos(g); if (!L.length) return toast("Registre a sus alumnos en «Mi grupo» para elegir al azar.");
  let gr = 0, ya = new Set(), giro = null;
  mjProy("Elegir alumno al azar", `${mjGrChips(g)}<div class="mj-big" id="rN">¿Quién sigue?</div><p class="mj-sub" id="rI">Nadie repite hasta que pasen todos.</p>`, `<button class="btn m" id="rG" style="min-width:200px">${ic("dado", 18)} Elegir</button><button class="btn sec" id="rP" hidden style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">🙋 +1 Participa</button><button class="btn sec" id="rR" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">Empezar de nuevo</button>`, c => {
    const N = c.querySelector("#rN"), I = c.querySelector("#rI"), pool = () => L.filter(a => !gr || a.g === gr), info = () => { const P = pool(); I.textContent = `Han pasado ${P.filter(a => ya.has(a.id)).length} de ${P.length}.`; };
    c.querySelectorAll("[data-rg]").forEach(b => b.onclick = () => { gr = +b.dataset.rg; c.querySelectorAll("[data-rg]").forEach(x => x.setAttribute("aria-pressed", x === b)); info(); });
    c.querySelector("#rR").onclick = () => { ya = new Set(); N.textContent = "¿Quién sigue?"; info(); };
    c.querySelector("#rG").onclick = () => { if (giro) return; let P = pool().filter(a => !ya.has(a.id)); if (!P.length) { ya = new Set([...ya].filter(id => !pool().some(a => a.id === id))); P = pool(); toast("Ya pasaron todos. Empezamos otra vuelta."); }
      const el = P[Math.floor(Math.random() * P.length)], todos = pool(); let n = 0; N.classList.add("gira");
      const paso = () => { if (n++ < 16) { N.textContent = corto(todos[Math.floor(Math.random() * todos.length)].nombre); giro = setTimeout(paso, 50 + n * 12); } else { giro = null; N.classList.remove("gira"); N.textContent = corto(el.nombre); ya.add(el.id); info(); const bp = c.querySelector("#rP"); if (bp && typeof ptRuletaPunto === "function") { bp.hidden = false; bp.onclick = () => { ptRuletaPunto(el.id); bp.hidden = true; }; } } }; c.querySelector("#rP").hidden = true; paso(); };
    mjLimpiar = () => clearTimeout(giro); info(); }); }
function mjTempo() { let total = 300, rest = 300, int = null, fin = 0;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  mjProy("Temporizador", `<div class="chips mj-gch">${[1, 2, 3, 5, 10, 15, 20].map(m => `<button class="chip osc" data-tm="${m}" aria-pressed="${m === 5}">${m} min</button>`).join("")}</div><div class="mj-reloj-g" id="tR">5:00</div><div class="prog mj-tp"><i id="tP" style="width:100%"></i></div>`,
    `<button class="btn sec" id="tMe" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">− 1 min</button><button class="btn m" id="tGo" style="min-width:180px">${ic("play", 18)} Empezar</button><button class="btn sec" id="tMa" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">+ 1 min</button>`, c => {
    const R = c.querySelector("#tR"), P = c.querySelector("#tP"), Go = c.querySelector("#tGo"), pinta = () => { R.textContent = fmt(Math.ceil(rest)); P.style.width = (total ? rest / total * 100 : 0) + "%"; R.classList.toggle("fin", rest <= 0); R.classList.toggle("poco", rest > 0 && rest <= 30); };
    const parar = () => { clearInterval(int); int = null; Go.innerHTML = `${ic("play", 18)} ${rest > 0 && rest < total ? "Seguir" : "Empezar"}`; };
    const poner = s => { parar(); total = rest = Math.max(10, s); pinta(); Go.innerHTML = `${ic("play", 18)} Empezar`; };
    Go.onclick = () => { if (int) return parar(); if (rest <= 0) rest = total; fin = Date.now() + rest * 1000; Go.innerHTML = `${ic("pausa", 18)} Pausa`; int = setInterval(() => { rest = Math.max(0, (fin - Date.now()) / 1000); pinta(); if (rest <= 0) { parar(); mjBeep(3); } }, 200); };
    c.querySelectorAll("[data-tm]").forEach(b => b.onclick = () => { c.querySelectorAll("[data-tm]").forEach(x => x.setAttribute("aria-pressed", x === b)); poner(+b.dataset.tm * 60); });
    c.querySelector("#tMe").onclick = () => { if (int) { fin -= 60000; rest = Math.max(0, rest - 60); } else poner(rest - 60); pinta(); };
    c.querySelector("#tMa").onclick = () => { if (int) { fin += 60000; rest += 60; total = Math.max(total, rest); } else poner(rest + 60); pinta(); };
    mjLimpiar = () => clearInterval(int); pinta(); }); }
function mjRuido() { let lim = 60, raf = 0, st = null, ctx = null, manual = 0;
  mjProy("Semáforo de ruido", `<div class="mj-sem" id="sS"><span></span><span></span><span></span></div><div class="mj-sub" id="sT">Encendiendo el micrófono…</div>
    <label class="mj-lim">Qué tan estricto: <input type="range" id="sL" min="30" max="85" value="${100 - lim + 15}"></label><p class="mj-sub" style="font-size:14px;opacity:.75">El sonido no se graba ni se envía: solo se mide el volumen en este aparato.</p>`, "", async c => {
    const S_ = c.querySelector("#sS"), T = c.querySelector("#sT"), col = n => { S_.dataset.n = n; T.textContent = ["¡Muy bien! Volumen adecuado", "Bajemos un poco la voz", "¡Demasiado ruido!"][n]; };
    c.querySelector("#sL").oninput = e => { lim = 115 - +e.target.value; };
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { T.textContent = "No se pudo usar el micrófono. Toque el semáforo para cambiar de color a mano."; S_.onclick = () => { manual = (manual + 1) % 3; col(manual); }; col(0); return; }
    if (!$("#sS")) { st.getTracks().forEach(t => t.stop()); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(st).connect(an); const buf = new Float32Array(an.fftSize); let lvl = 0, rojo = 0;
    const loop = () => { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-8), x = Math.max(0, Math.min(100, (db + 70) * 1.6)); lvl = lvl * .9 + x * .1;
      rojo = lvl >= lim ? rojo + 1 : Math.max(0, rojo - 2); col(rojo > 20 ? 2 : lvl >= lim - 12 ? 1 : 0); raf = requestAnimationFrame(loop); }; loop();
    mjLimpiar = () => { cancelAnimationFrame(raf); st && st.getTracks().forEach(t => t.stop()); ctx && ctx.close(); }; }); }
function mjEquipos() { const g = gAct(), L = activos(g); if (L.length < 2) return toast("Registre a sus alumnos en «Mi grupo» para formar equipos.");
  let modo = "n", k = Math.min(4, Math.max(2, Math.floor(L.length / 3))), mezcla = g.grados.length > 1;
  mjProy("Formar equipos", `<div class="fila mj-eqc"><div class="chips"><button class="chip osc" data-em="n" aria-pressed="true">Número de equipos</button><button class="chip osc" data-em="t" aria-pressed="false">Integrantes por equipo</button></div>
    <div class="mj-step"><button id="eMe" aria-label="Menos">−</button><b id="eK">${k}</b><button id="eMa" aria-label="Más">+</button></div>${g.grados.length > 1 ? `<label class="mj-lim"><input type="checkbox" id="eMz" checked> Mezclar grados en cada equipo</label>` : ""}</div><div class="mj-eqs" id="eL"></div>`,
    `<button class="btn m" id="eGo" style="min-width:200px">${ic("equipo", 18)} Formar equipos</button>`, c => {
    const K = c.querySelector("#eK"), out = c.querySelector("#eL");
    const formar = () => { const n = modo === "n" ? Math.min(k, L.length) : Math.max(1, Math.ceil(L.length / k)), E = Array.from({ length: n }, () => []);
      let orden = mjBaraja(L); if (mezcla) orden = orden.sort((a, b) => (a.g || 0) - (b.g || 0)); orden.forEach((a, i) => E[i % n].push(a));
      out.innerHTML = E.map((e, i) => `<div class="mj-eq"><b>Equipo ${i + 1}</b>${e.map(a => `<span>${esc(corto(a.nombre))}${g.grados.length > 1 && a.g ? ` <small>${a.g}.°</small>` : ""}</span>`).join("")}</div>`).join(""); };
    c.querySelectorAll("[data-em]").forEach(b => b.onclick = () => { modo = b.dataset.em; c.querySelectorAll("[data-em]").forEach(x => x.setAttribute("aria-pressed", x === b)); k = modo === "n" ? Math.min(4, L.length) : 3; K.textContent = k; });
    c.querySelector("#eMe").onclick = () => { k = Math.max(2, k - 1); K.textContent = k; }; c.querySelector("#eMa").onclick = () => { k = Math.min(modo === "n" ? L.length : Math.ceil(L.length / 2), k + 1); K.textContent = k; };
    c.querySelector("#eMz") && (c.querySelector("#eMz").onchange = e => { mezcla = e.target.checked; }); c.querySelector("#eGo").onclick = formar; formar(); }); }
VISTAS.mjClase = () => barra("Para el día", "Herramientas para la clase") + `<main class="wrap"><p class="small muted mt">Se ven en pantalla completa para proyectarlas en el pizarrón o la tele del salón. Funcionan sin internet.</p>
  <div class="puertas mt">${[["mjRuleta", "dado", "Elegir alumno al azar", "Nadie repite hasta que pasen todos", "#0F766E"], ["mjTempo", "reloj", "Temporizador", "Grande y con aviso al terminar", "#C2603A"], ["mjRuido", "ruido", "Semáforo de ruido", "Mide el volumen del salón con el micrófono", "#6B3F7A"], ["mjEquipos", "equipo", "Formar equipos", "Al azar, y en multigrado mezclando grados", "#24427A"]]
    .map(([f, i, t, s, c]) => `<button class="puerta" data-pr="${f}" style="--c:${c};--c-s:color-mix(in srgb,${c} 14%,white)"><span class="ic">${ic(i)}</span><b>${t}</b><span>${s}</span></button>`).join("")}</div></main>`;
ENLAZAR.mjClase = () => $$("[data-pr]").forEach(b => b.onclick = () => ({ mjRuleta, mjTempo, mjRuido, mjEquipos })[b.dataset.pr]());

/* ---------------- CTE y PMC ---------------- */
const MJ_AMB = ["Aprovechamiento académico y asistencia de los alumnos", "Prácticas docentes y directivas", "Formación docente", "Avance de los planes y programas", "Participación de la comunidad", "Desempeño de la autoridad escolar", "Infraestructura y equipamiento", "Carga administrativa", "Otro"];
const MJ_EST_P = [["p", "Pendiente", "#6A5C4C"], ["e", "En proceso", "#C98A0B"], ["c", "Cumplida", "#1E8E5A"]];
const mjCte = () => { const x = D.mjCte = D.mjCte || {}; x.ses = x.ses || {}; x.pemc = x.pemc || []; return x; };
function mjDatosCte(g) { const T = mjTrimHoy(), out = { T, n: activos(g).length }; try {
    const A = D.asis[g.id] || {}, ks = Object.keys(A).filter(k => k >= T.ini && k <= T.fin && listaTomada(A[k])); out.listas = ks.length;
    if (ks.length && out.n) { let p = 0, t = 0; ks.forEach(k => activos(g).forEach(a => { const v = marcaDe(A[k], a.id); if (!v) return; t++; if (v === "P" || v === "R") p++; })); out.asis = t ? Math.round(p / t * 100) : null; }
    out.aus = mjAusencias(g); out.av = typeof avResumen === "function" && typeof avAplica === "function" && avAplica(g) ? avResumen(g) : null;
    const F = filasBoleta(g, T); const ps = F.filter(x => x.prom != null); out.prom = ps.length ? ps.reduce((s, x) => s + x.prom, 0) / ps.length : null; out.bajos = F.filter(x => areasDe(g).some(c => x.cal[c] != null && x.cal[c] <= 6));
    out.lec = activos(g).map(a => { const x = mjLecUlt(g, a); return x ? (mjNivPPM(x.ppm, mjGrado(g, a)) || [0])[0] : 0; }); out.bit = mjBits(g).filter(b => b.f >= T.ini && b.f <= T.fin).length;
  } catch (e) {} return out; }
VISTAS.mjCte = () => { const g = gAct(), C = mjCte(), tab = S.ct || "ses", k = hoy(), todas = mjEventos().filter(e => e.tipo === "cte"), ses = todas.filter(e => e.b >= k).concat(todas.filter(e => e.b < k).reverse());
  const tabs = `<div class="chips mt">${[["ses", "Sesiones y acuerdos"], ["datos", "Mis datos para el CTE"], ["pemc", "PMC"]].map(([t, n]) => `<button class="chip" data-ct="${t}" aria-pressed="${t === tab}">${n}</button>`).join("")}</div>`;
  let cuerpo = "";
  if (tab === "ses") cuerpo = ses.length ? `<div class="lista mt">${ses.map(e => { const n = C.ses[e.a] || {}, prox = e.a >= k; return `<button class="it btnit" data-cs="${e.a}"><span class="av" style="background:${prox ? "#EEE3F2" : "var(--hilo2)"};color:${prox ? "#6B3F7A" : "var(--gris)"}">${ic("cte", 18)}</span><span class="tx"><b>${esc(e.t)}</b><small>${e.b !== e.a ? fCorta(e.a) + " al " + fCorta(e.b) : mjFLarga(e.a)}${prox ? " · " + mjEnDias(mjDias(k, e.a)) : " · ya pasó"}${n.acu ? " · acuerdos anotados" : ""}${n.com ? " · " + esc(n.com.slice(0, 60)) : ""}</small></span>${prox && !n.acu ? `<span class="tag m">Próxima</span>` : n.acu ? `<span class="tag">Con notas</span>` : ""}</button>`; }).join("")}</div>` : `<div class="vacio mt">El calendario escolar no trae sesiones de Consejo Técnico.</div>`;
  if (tab === "datos") { if (!g) cuerpo = `<div class="vacio mt">Registre su grupo para ver sus datos.</div>`; else { const d = mjDatosCte(g), lv = d.lec || [], cuenta = n => lv.filter(x => x === n).length;
    cuerpo = `<p class="small muted mt">${esc(grNom(g))} · ${esc(d.T.n)} (${fCorta(d.T.ini)} al ${fCorta(d.T.fin)}). Salen solos de lo que registra en la app; llévelos a la sesión para el análisis del colectivo.</p>
     <div class="kpis mt"><div class="kpi"><b>${d.n}</b><span>Alumnos</span></div><div class="kpi"><b>${d.asis == null ? "—" : d.asis + "%"}</b><span>Asistencia (${d.listas || 0} listas)</span></div><div class="kpi"><b>${d.prom == null ? "—" : d.prom.toFixed(1)}</b><span>Promedio del grupo</span></div><div class="kpi"><b>${d.av ? d.av.pct + "%" : "—"}</b><span>Avance del programa</span></div></div>
     <section class="card mt"><h3>Alumnos que requieren atención</h3>
      <p class="small"><b>Faltas frecuentes:</b> ${d.aus && d.aus.length ? d.aus.map(x => esc(corto(x.a.nombre))).join(", ") : "ninguno"}</p>
      <p class="small mt"><b>Con 6 o menos en algún ${areaTxt(g)}:</b> ${d.bajos && d.bajos.length ? d.bajos.map(x => esc(corto(x.a.nombre))).join(", ") : "ninguno o sin evaluaciones registradas"}</p>
      <p class="small mt"><b>Lectura (última toma):</b> ${lv.some(Boolean) ? `${cuenta(1)} requieren apoyo · ${cuenta(2)} se acercan al estándar · ${cuenta(3)} en el estándar · ${cuenta(4)} avanzados · ${cuenta(0)} sin tomar` : "aún sin tomas de lectura"}</p>
      <p class="small mt"><b>Bitácora:</b> ${pl(d.bit || 0, "entrada", "entradas")} en el trimestre.</p></section>
     <div class="fila mt"><button class="btn" id="ctI">${ic("impr", 16)} Imprimir mis datos</button></div>`; } }
  if (tab === "pemc") cuerpo = `<p class="small muted mt">El Programa de Mejora Continua lo acuerda el colectivo. Anote aquí los objetivos y acciones que le tocan, y marque su avance para llevarlo a cada sesión.</p>
    <div class="fila mt"><button class="btn p" id="pmN">${ic("mas", 16)} Agregar objetivo o acción</button>${C.pemc.length ? `<button class="btn" id="pmI">${ic("impr", 16)} Imprimir</button>` : ""}</div>
    ${MJ_AMB.filter(am => C.pemc.some(x => x.amb === am)).map(am => `<h2 class="sec-t">${esc(am)}</h2><div class="lista">${C.pemc.filter(x => x.amb === am).map(x => { const e = MJ_EST_P.find(z => z[0] === x.est) || MJ_EST_P[0]; return `<div class="it"><span class="tx"><b>${esc(x.obj)}</b><small>${esc([x.meta && "Meta: " + x.meta, x.acc && "Acciones: " + x.acc, x.resp && "Responsable: " + x.resp, x.plazo && "Para: " + fCorta(x.plazo)].filter(Boolean).join(" · "))}</small></span><button class="chip" data-pe="${x.id}" style="border-color:${e[2]};color:${e[2]}">${e[1]}</button><button class="obs-b" data-pd="${x.id}" aria-label="Editar">${ic("lapiz", 16)}</button></div>`; }).join("")}</div>`).join("") || `<div class="vacio mt">Aún no hay objetivos del PMC.</div>`}`;
  return barra("Escuela", "CTE y PMC") + `<main class="wrap">${tabs}${cuerpo}</main>`; };
function mjPemcForm(x) { const C = mjCte(), nuevo = !x; x = x || { id: uid(), amb: MJ_AMB[0], obj: "", meta: "", acc: "", resp: yo().nombre, plazo: "", est: "p" };
  dlg(`<h3>${nuevo ? "Objetivo del PMC" : "Editar"}</h3><label class="campo"><span>Ámbito</span><select id="pmA">${MJ_AMB.map(a => `<option ${a === x.amb ? "selected" : ""}>${esc(a)}</option>`).join("")}</select></label>
   <label class="campo"><span>Objetivo</span><textarea class="area" id="pmO" style="min-height:70px">${esc(x.obj)}</textarea></label><label class="campo"><span>Meta</span><input id="pmM" value="${esc(x.meta)}" placeholder="Ej. 90 % de los alumnos lee en el estándar de su grado"></label>
   <label class="campo"><span>Acciones</span><textarea class="area" id="pmC" style="min-height:70px">${esc(x.acc)}</textarea></label><div class="dos"><label class="campo"><span>Responsable</span><input id="pmR" value="${esc(x.resp)}"></label><label class="campo"><span>Fecha compromiso</span><input type="date" id="pmP" value="${x.plazo}"></label></div>
   <div class="fila fin">${nuevo ? "" : `<button class="btn r" id="pmX" style="margin-right:auto">${ic("basura", 16)}</button>`}<button class="btn" id="pmNo">Cancelar</button><button class="btn p" id="pmOk">Guardar</button></div>`, v => {
    v.querySelector("#pmNo").onclick = cerrarDlg; v.querySelector("#pmX") && (v.querySelector("#pmX").onclick = async () => { if (!(await confirmar("Se borrará este objetivo.", "Borrar"))) return; C.pemc = C.pemc.filter(z => z.id !== x.id); guardar(); re(); });
    v.querySelector("#pmOk").onclick = () => { const o = v.querySelector("#pmO").value.trim(); if (!o) return toast("Escriba el objetivo."); Object.assign(x, { amb: v.querySelector("#pmA").value, obj: o, meta: v.querySelector("#pmM").value.trim(), acc: v.querySelector("#pmC").value.trim(), resp: v.querySelector("#pmR").value.trim(), plazo: v.querySelector("#pmP").value }); if (nuevo) C.pemc.push(x); guardar(); cerrarDlg(); re(); }; }); }
ENLAZAR.mjCte = () => { const C = mjCte(), g = gAct(); if (!CAL || !CAL.inicio) calendario().then(() => { if (S.v === "mjCte") re(); });
  $$("[data-ct]").forEach(b => b.onclick = () => { S.ct = b.dataset.ct; re(); });
  $$("[data-cs]").forEach(b => b.onclick = () => { const f = b.dataset.cs, e = mjEventos().find(z => z.tipo === "cte" && z.a === f), n = C.ses[f] = C.ses[f] || {};
    dlg(`<h3>${esc(e ? e.t : "Sesión de CTE")}</h3><p class="small muted mb">${mjFLarga(f)}</p><label class="campo"><span>Acuerdos del colectivo</span><textarea class="area" id="csA">${esc(n.acu || "")}</textarea></label><label class="campo"><span>Mis compromisos</span><textarea class="area" id="csC" style="min-height:80px">${esc(n.com || "")}</textarea></label><div class="fila fin"><button class="btn" id="csNo">Cancelar</button><button class="btn p" id="csOk">Guardar</button></div>`, v => {
      v.querySelector("#csNo").onclick = cerrarDlg; v.querySelector("#csOk").onclick = () => { n.acu = v.querySelector("#csA").value.trim(); n.com = v.querySelector("#csC").value.trim(); guardar(); cerrarDlg(); re(); toast("Notas guardadas."); }; }); });
  $("#pmN") && ($("#pmN").onclick = () => mjPemcForm(null)); $$("[data-pd]").forEach(b => b.onclick = () => mjPemcForm(C.pemc.find(x => x.id === b.dataset.pd)));
  $$("[data-pe]").forEach(b => b.onclick = () => { const x = C.pemc.find(z => z.id === b.dataset.pe), i = MJ_EST_P.findIndex(z => z[0] === x.est); x.est = MJ_EST_P[(i + 1) % 3][0]; guardar(); re(); });
  $("#pmI") && ($("#pmI").onclick = () => imprimir(`<div class="doc">${encabezado(g, "Seguimiento del PMC")}<div class="datos"><span><b>Docente:</b> ${esc(yo().nombre)}</span><span><b>Fecha:</b> ${fCorta(hoy())}</span></div><table><thead><tr><th>Ámbito</th><th>Objetivo</th><th>Meta</th><th>Acciones</th><th>Responsable</th><th>Fecha</th><th>Avance</th></tr></thead><tbody>${C.pemc.map(x => `<tr><td>${esc(x.amb)}</td><td>${esc(x.obj)}</td><td>${esc(x.meta)}</td><td>${esc(x.acc)}</td><td>${esc(x.resp)}</td><td>${x.plazo ? fCorta(x.plazo) : ""}</td><td>${(MJ_EST_P.find(z => z[0] === x.est) || MJ_EST_P[0])[1]}</td></tr>`).join("")}</tbody></table></div>`, true));
  $("#ctI") && ($("#ctI").onclick = () => { const d = mjDatosCte(g), lv = d.lec || [], cu = n => lv.filter(x => x === n).length;
    imprimir(`<div class="doc">${encabezado(g, "Datos del grupo para el Consejo Técnico")}<div class="datos"><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Periodo:</b> ${esc(d.T.n)}</span><span><b>Docente:</b> ${esc(yo().nombre)}</span></div>
     <table><tbody><tr><th>Alumnos</th><td>${d.n}</td></tr><tr><th>Asistencia</th><td>${d.asis == null ? "Sin registros" : d.asis + "% (" + d.listas + " días con lista)"}</td></tr><tr><th>Promedio del grupo</th><td>${d.prom == null ? "Sin evaluaciones" : d.prom.toFixed(1)}</td></tr><tr><th>Avance del programa</th><td>${d.av ? `${d.av.pct}% (${d.av.ok} de ${d.av.n} contenidos)` : "—"}</td></tr>
     <tr><th>Faltas frecuentes</th><td>${d.aus && d.aus.length ? d.aus.map(x => esc(x.a.nombre) + " (" + esc(mjFaltasTxt(x)) + ")").join("<br>") : "Ninguno"}</td></tr><tr><th>Con 6 o menos en algún ${areaTxt(g)}</th><td>${d.bajos && d.bajos.length ? d.bajos.map(x => esc(x.a.nombre)).join("<br>") : "Ninguno"}</td></tr>
     <tr><th>Lectura (última toma)</th><td>${lv.some(Boolean) ? `Requieren apoyo: ${cu(1)} · Se acercan: ${cu(2)} · En el estándar: ${cu(3)} · Avanzados: ${cu(4)} · Sin tomar: ${cu(0)}` : "Sin tomas"}</td></tr></tbody></table>
     <p class="nota">Datos registrados por el docente en Tlamatini Aula al ${fLarga(hoy())}.</p></div>`); }); };

/* ---------------- rúbrica específica y lista de cotejo en la planeación ---------------- */
const _mjDemoPost = demoPost;
demoPost = async function (accion, d) { if (accion === "aulaIA" && d && d.modo === "rubrica") { await new Promise(r => setTimeout(r, 900));
    return { r: { criterios: (d.criterios || []).map(c => { const t = minus(c.c).replace(/\.$/, ""); return { gr: c.gr, c: c.c, niveles: [`${c.c.replace(/\.$/, "")} por su cuenta, explica cómo lo hizo y lo aplica en una situación de su comunidad (ejemplo).`, `${c.c.replace(/\.$/, "")} por su cuenta, con pocos errores (ejemplo).`, `Logra ${t} solo con apoyo del docente o de un compañero (ejemplo).`, `Aún no logra ${t}; necesita acompañamiento cercano y ejemplos concretos (ejemplo).`] }; }),
      cotejo: (d.criterios || []).flatMap(c => [{ gr: c.gr, t: "Participa en la actividad de " + minus(c.c).split(" ").slice(0, 5).join(" ") + "… (ejemplo)" }, { gr: c.gr, t: "Explica con sus palabras lo que hizo (ejemplo)" }]) } }; }
  return _mjDemoPost(accion, d); };
async function mjRubricaTlami(p) { const g = grDe(p.gid); tlamiEspera("Redactando lo que se observa en cada nivel de cada criterio, y una lista de cotejo…");
  try { const j = await aulaPost("aulaIA", { modo: "rubrica", nivel: nivelTxt(g), grados: g ? g.grados : [], disciplina: p.disc || "", titulo: p.titulo, campo: p.campo, contenidos: Object.values(p.contenidos || {}).join(" / "), pdas: Object.entries(p.pdas || {}).map(([gr, t]) => gr + ".°: " + t).join("\n"), producto: p.producto || "", criterios: p.criterios.map(c => ({ gr: c.gr, c: c.c })) }, 120000);
    const r = j.r || {}, C = (Array.isArray(r.criterios) ? r.criterios : []).filter(x => x && x.c && Array.isArray(x.niveles) && x.niveles.length === 4); if (!C.length) throw new Error("Tlami no devolvió la rúbrica. Intente de nuevo.");
    p.rub = { f: hoy(), crit: C.map(x => ({ gr: +x.gr || 0, c: String(x.c), n: x.niveles.map(String) })), cot: (Array.isArray(r.cotejo) ? r.cotejo : []).filter(x => x && x.t).map(x => ({ gr: +x.gr || 0, t: String(x.t) })) }; guardar(); cerrarDlg(); re(); toast("<b>Rúbrica lista.</b> Revísela y ajústela si hace falta.", 4000); }
  catch (e) { tlamiError(/No reconozco/.test(String(e.message)) ? new Error("El servidor de su zona todavía no tiene esta función. Pida a la Supervisión que actualice el servidor de Tequio.") : e); } }
const mjCotejo = p => p.rub && p.rub.cot && p.rub.cot.length ? p.rub.cot : p.criterios.map(c => ({ gr: c.gr, t: c.c }));
function mjImprimirCotejo(p) { const g = grDe(p.gid), I = mjCotejo(p), grs = [...new Set(I.map(x => x.gr))], al = g ? activos(g) : [];
  const tabla = gr => { const II = I.filter(x => x.gr === gr), AL = al.filter(a => !gr || g.grados.length < 2 || !a.g || a.g === gr); return `${grs.length > 1 ? `<h2>${gr}.° grado</h2>` : ""}<p class="nota">${II.map((x, i) => `<b>${i + 1}.</b> ${esc(x.t)}`).join("&nbsp;&nbsp; ")}</p>
    <table><thead><tr><th class="c">No.</th><th>Alumno(a)</th>${II.map((x, i) => `<th class="c">${i + 1}</th>`).join("")}<th>Observaciones</th></tr></thead><tbody>${(AL.length ? AL : Array.from({ length: 25 }, () => ({ nombre: "" }))).map((a, i) => `<tr><td class="c">${i + 1}</td><td style="min-width:150px">${esc(a.nombre)}</td>${II.map(() => `<td class="c" style="min-width:34px"></td>`).join("")}<td style="min-width:120px"></td></tr>`).join("")}</tbody></table>`; };
  imprimir(`<div class="doc">${encabezado(g, "Lista de cotejo · " + esc(p.titulo))}<div class="datos"><span><b>Grupo:</b> ${esc(g ? grNom(g) : "")}</span><span><b>${p.disc ? "Disciplina" : "Campo formativo"}:</b> ${esc(p.disc || p.campo)}</span><span><b>Fecha:</b> ____________</span></div>${grs.map(tabla).join('<div class="salto"></div>')}<p class="nota">Marque ✓ si lo logra y ✗ si aún no. Indicadores a partir de los PDA del proyecto.</p></div>`, true); }
function mjImprimirRubrica(p) { const g = grDe(p.gid), R = p.rub.crit;
  imprimir(`<div class="doc">${encabezado(g, "Rúbrica · " + esc(p.titulo))}<div class="datos"><span><b>Grupo:</b> ${esc(g ? grNom(g) : "")}</span><span><b>${p.disc ? "Disciplina" : "Campo formativo"}:</b> ${esc(p.disc || p.campo)}</span><span><b>Producto:</b> ${esc(p.producto || "")}</span></div>
   <table><thead><tr><th>Criterio</th>${NIVELES.map(n => `<th>${n[0]}</th>`).join("")}</tr></thead><tbody>${R.map(c => `<tr><td><b>${c.gr ? c.gr + ".° " : ""}</b>${esc(c.c)}</td>${c.n.map(t => `<td>${esc(t)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, true); }
function mjRubricaPlan() { const p = plDe(S.id); if (!p) return; const h = $$("h2.sec-t").find(x => /^Evaluación formativa/.test(x.textContent)), sec = h && h.nextElementSibling; if (!sec) return;
  if (p.rub && p.rub.crit && p.rub.crit.length) { h.querySelector("small") && (h.querySelector("small").textContent = `Rúbrica específica de Tlami (${fCorta(p.rub.f)}). Toque un descriptor para cambiarlo.`);
    sec.innerHTML = `<div class="tabla-c"><table class="tabla rub"><thead><tr><th>Criterio</th>${NIVELES.map(n => `<th>${n[0]}</th>`).join("")}</tr></thead><tbody>${p.rub.crit.map((c, i) => `<tr><td>${c.gr ? `<b>${c.gr}.°</b> ` : ""}${esc(c.c)}</td>${c.n.map((t, j) => `<td class="small" contenteditable="true" data-rb="${i}-${j}">${esc(t)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    sec.querySelectorAll("[data-rb]").forEach(td => td.onblur = () => { const [i, j] = td.dataset.rb.split("-").map(Number), t = td.textContent.trim(); if (t && t !== p.rub.crit[i].n[j]) { p.rub.crit[i].n[j] = t; guardar(); toast("Descriptor guardado."); } }); }
  const f = document.createElement("div"); f.className = "fila mt"; f.innerHTML = `<button class="btn s tlami-b" id="rbT">${ic("chispa", 16)} ${p.rub ? "Hacer otra rúbrica con Tlami" : "Rúbrica específica con Tlami"}</button>${p.rub ? `<button class="btn s" id="rbR">${ic("impr", 16)} Imprimir rúbrica</button><button class="btn s" id="rbQ">Volver a la rúbrica general</button>` : ""}<button class="btn s" id="rbC">${ic("impr", 16)} Lista de cotejo</button>`;
  sec.appendChild(f); $("#rbT").onclick = () => mjRubricaTlami(p); $("#rbC").onclick = () => mjImprimirCotejo(p); $("#rbR") && ($("#rbR").onclick = () => mjImprimirRubrica(p));
  $("#rbQ") && ($("#rbQ").onclick = async () => { if (!(await confirmar("Se quitará la rúbrica específica y volverá la general.", "Quitar"))) return; delete p.rub; guardar(); re(); }); }
const _mjEnlPlan = ENLAZAR.plan; ENLAZAR.plan = () => { _mjEnlPlan && _mjEnlPlan(); try { mjRubricaPlan(); } catch (e) {} };

/* ---------------- inicio: Hoy, avisos y puertas agrupadas ---------------- */
function mjHoyHTML(g) { const k = hoy(), sc = sinClase(k), fin = mjFinde(k), F = [];
  const fila = (i, c, t, s, b) => `<div class="mj-hr"><span class="mj-hi" style="--c:${c}">${ic(i, 18)}</span><span class="tx"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${b || ""}</div>`;
  if (fin || sc) { const n = mjSigHabil(k); F.push(fila("agenda", "#6A5C4C", fin ? "Hoy no hay clases" : esc(sc), n ? `Próximo día de clases: ${mjFLarga(n)}` : "")); }
  else if (g) { const r = (D.asis[g.id] || {})[k], n = activos(g).length, au = mjAusencias(g).length;
    F.push(listaTomada(r) ? fila("lista", "#1E8E5A", "Lista de hoy: tomada", `${presentes(g, k).length} de ${n} asistieron${au ? ` · <button class="lnk2" id="mjHA">${au} con faltas frecuentes</button>` : ""}`) : fila("lista", "#C98A0B", "Lista de hoy: pendiente", n ? `${n} alumnos` : "", `<button class="btn s m" id="mjHL">Pasar lista</button>`));
    const h = mjHorAhora(g); if (h) F.push(fila("horario", "#24427A", esc(h.t), esc(h.s)));
    const b = (D.mjBit || []).find(x => x.gid === g.id && x.f === k); if (b) F.push(fila("bita", "#1E8E5A", "Bitácora de hoy: escrita", esc((b.bien || b.cambio || "").slice(0, 90)))); else if (new Date().getHours() >= 11) F.push(fila("bita", "#6B3F7A", "Bitácora de hoy", "¿Qué funcionó y quién necesita apoyo? Dos minutos.", `<button class="btn s" id="mjHB">Escribir</button>`)); }
  mjProximos(21).filter(e => e.tipo !== "tri" && !(sc && e.a <= k && nrm(e.t) === nrm(sc))).slice(0, 2).forEach(e => F.push(fila(e.tipo === "cte" ? "cte" : "agenda", MJ_TIPOS[e.tipo][1], esc(e.t), `${fCorta(e.a)}${e.b !== e.a ? " al " + fCorta(e.b) : ""} · ${e.a <= k ? "en curso" : mjEnDias(mjDias(k, e.a))}`)));
  const T = TRIMS().find(t => k >= t.ini && k <= t.fin); if (T && g) { const n = mjDias(k, T.fin); if (n <= 21) F.push(fila("eval", "#6B3F7A", `El ${T.n.toLowerCase()} termina ${mjEnDias(n)}`, "Revise que estén sus evaluaciones antes de las boletas.", `<button class="btn s" id="mjHE">Evaluación</button>`)); }
  return `<section class="card mt mj-hoy"><div class="mj-hh2"><h3>Hoy</h3><button class="lnk2" id="mjHC">${ic("agenda", 14)} Calendario escolar</button></div>${F.join("") || `<p class="small muted">Todo en orden por hoy.</p>`}</section>`; }
const MJ_GRUPOS = [["dia", "Para el día", "Lo que usa en clase"], ["seg", "Seguimiento y evaluación", "Cómo van sus alumnos"], ["esc", "Escuela y desarrollo profesional", "Calendario, Consejo Técnico, visitas y su formación"]];
const MJ_ORDEN = ["planes", "documentos", "analitico", "dinamicas", "cuadernos", "mjClase", "mjPuntos", "grupo", "mjFamilias", "mjBitacora", "mjHorario", "libros", "resultados", "avance", "evaluacion", "examenes", "mjLectura", "asistencia", "herramientasT", "mjCte", "mjCalendario", "estudio", "visita", "ajustes", "tlamatini"];
const MJ_EN = { planes: "dia", documentos: "dia", analitico: "dia", dinamicas: "dia", cuadernos: "dia", mjClase: "dia", mjPuntos: "dia", grupo: "dia", mjFamilias: "dia", mjBitacora: "dia", mjHorario: "dia", libros: "dia", resultados: "seg", avance: "seg", evaluacion: "seg", examenes: "seg", mjLectura: "seg", asistencia: "seg", herramientasT: "seg", mjCte: "esc", mjCalendario: "esc", estudio: "esc", visita: "esc", ajustes: "esc", tlamatini: "esc" };
function mjPuertasHTML(g) { const nb = mjBits(g).length, pc = mjProximos(30).find(e => e.tipo === "cte"), pv = mjProximos(30).filter(e => e.tipo !== "tri")[0];
  const P = [["mjClase", "Herramientas para la clase", "Elegir alumno al azar, temporizador, semáforo de ruido y equipos", "dado", "#0F766E", "#D5F0EC"],
    ["mjPuntos", "Puntos y estímulos", "Reconozca lo positivo y llenen juntos el frasco del grupo", "chispa", "#C98A0B", "#FBEFD5"],
    ["mjFamilias", "Mensajes a familias", "Avisos, citatorios y resultados listos para WhatsApp", "msj", "#15803D", "#DCF3E3"],
    ["mjBitacora", "Bitácora de clase", nb ? `${nb} ${nb === 1 ? "entrada" : "entradas"} · qué funcionó y quién necesita apoyo` : "Qué funcionó y quién necesita apoyo, en dos minutos", "bita", "#6B3F7A", "#EEE3F2"],
    ["mjHorario", "Horario semanal", mjHorTiene(g) ? "Su horario de la semana" : "Arme el horario de su grupo", "horario", "#24427A", "#E6ECF6"],
    ["mjLectura", "Toma de lectura", "Palabras por minuto, fluidez y comprensión de cada alumno", "lect", "#A94C2A", "#F7E3D8"],
    ["mjCte", "CTE y PMC", pc ? `Próxima sesión: ${fCorta(pc.a)} · sus datos, acuerdos y PMC` : "Sus datos para el Consejo Técnico, acuerdos y PMC", "cte", "#6B3F7A", "#EEE3F2"],
    ["mjCalendario", "Calendario escolar", pv ? `${esc(pv.t)} · ${fCorta(pv.a)}` : "Días sin clases, Consejo Técnico y evaluación", "agenda", "#1F6F8B", "#DCEEF3"]];
  return P.map(([v, t, s, i, c, cs]) => `<button class="puerta" data-v="${v}" data-mj="1" style="--c:${c};--c-s:${cs}"><span class="ic">${ic(i)}</span><b>${t}</b><span>${s}</span></button>`).join(""); }
function mjInicio() { const main = $("#app main.wrap"), g = gAct(); if (!main || !main.querySelector(".portada")) return;
  const nodo = h => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  /* avisos opcionales: se muestran de uno en uno (los oficiales —suspensión, lluvia— se quedan siempre a la vista) */
  const opc = [], sec = s => { const el = main.querySelector(s); return el && el.closest("section"); };
  const aus = g && mjAusAviso(g), resp = mjRespAviso();
  if (aus) opc.push(nodo(aus)); [sec("#grOk")].forEach(x => x && opc.push(x)); if (resp) opc.push(nodo(resp)); [main.querySelector("section.lec-rec"), sec("#llIns")].forEach(x => x && opc.push(x));
  const ancla = main.querySelector("#clima") || (main.querySelector("#estB") && main.querySelector("#estB").closest("section")) || main.querySelector("h2.sec-t");
  const hoyC = nodo(mjHoyHTML(g)); ancla ? main.insertBefore(hoyC, ancla) : main.appendChild(hoyC);
  /* «Hoy en clase» o «Lo que sigue» van junto a la tarjeta Hoy */
  let tras = hoyC; $$("#app h2.sec-t").filter(h => /^(Hoy en clase|Lo que sigue)/.test(h.textContent)).forEach(h => { const l = h.nextElementSibling; tras.after(h); h.after(l); tras = l; });
  if (opc.length) { const box = document.createElement("div"); box.className = "mj-avq mt"; let i = 0; try { i = +(sessionStorage.getItem("mj-av-i") || 0) % opc.length; } catch (e) {}
    if (opc.length > 1) box.innerHTML = `<div class="mj-avh"><span>Avisos · <b id="mjAvN">${i + 1}</b> de ${opc.length}</span><button class="btn s" id="mjAvS">Siguiente ${ic("sig", 14)}</button></div>`;
    opc.forEach((el, j) => { el.classList.remove("mt"); el.hidden = j !== i; box.appendChild(el); }); tras.after(box);
    $("#mjAvS") && ($("#mjAvS").onclick = () => { opc[i].hidden = true; i = (i + 1) % opc.length; opc[i].hidden = false; $("#mjAvN").textContent = i + 1; try { sessionStorage.setItem("mj-av-i", i); } catch (e) {} }); }
  /* puertas agrupadas */
  const cont = main.querySelector(".puertas"); if (cont) { cont.insertAdjacentHTML("beforeend", mjPuertasHTML(g)); const prev = cont.previousElementSibling, S2 = {};
    MJ_GRUPOS.forEach(([k, t, s]) => { const h = document.createElement("h2"); h.className = "sec-t"; h.innerHTML = `${t}<small>${s}</small>`; const d = document.createElement("div"); d.className = "puertas"; S2[k] = [h, d]; });
    const id = el => el.dataset.v || (el.tagName === "A" ? "tlamatini" : ""), pos = el => { const n = MJ_ORDEN.indexOf(id(el)); return n < 0 ? 99 : n; };
    [...cont.children].sort((a, b) => pos(a) - pos(b)).forEach(el => S2[MJ_EN[id(el)] || "dia"][1].appendChild(el));
    const fr = document.createDocumentFragment(); MJ_GRUPOS.forEach(([k]) => { if (S2[k][1].children.length) { fr.appendChild(S2[k][0]); fr.appendChild(S2[k][1]); } });
    if (prev && prev.matches("h2.sec-t")) prev.remove(); cont.replaceWith(fr); }
  /* enlaces */
  $$(".puerta[data-mj]").forEach(b => b.onclick = () => { const v = b.dataset.v; if (VISTAS_CON_GRUPO.includes(v)) return conGrado(() => ir(v)); ir(v); });
  $("#mjHL") && ($("#mjHL").onclick = () => conGrado(() => ir("lista"))); $("#mjHB") && ($("#mjHB").onclick = () => mjBitForm(g, null)); $("#mjHE") && ($("#mjHE").onclick = () => ir("evaluacion"));
  $("#mjHC").onclick = () => ir("mjCalendario"); $("#mjHA") && ($("#mjHA").onclick = () => ir("mjAusentes"));
  $("#mjRA") && ($("#mjRA").onclick = mjRespaldar); $("#mjRL") && ($("#mjRL").onclick = () => { D.cfg.mjRespLuego = mjSuma(hoy(), 3); guardar(); re(); });
  $("#mjAA") && ($("#mjAA").onclick = () => ir("mjAusentes")); $("#mjAL") && ($("#mjAL").onclick = () => { D.cfg.mjAusVisto = D.cfg.mjAusVisto || {}; D.cfg.mjAusVisto[g.id] = mjSuma(hoy(), 7); guardar(); re(); }); }
const _mjEnlInicio = ENLAZAR.inicio; ENLAZAR.inicio = () => { _mjEnlInicio && _mjEnlInicio(); try { mjInicio(); } catch (e) { console.error("Tlamatini Aula · inicio", e); } };

/* ---------------- ajustes: apariencia y respaldo ---------------- */
const _mjEnlAjustes = ENLAZAR.ajustes; ENLAZAR.ajustes = () => { _mjEnlAjustes && _mjEnlAjustes(); try {
  const yR = $("#yR"), sec = yR && yR.closest("section"); if (!sec) return; const p = mjPref(), u = D.cfg.mjResp;
  sec.insertAdjacentHTML("beforebegin", `<section class="card mt"><h3>Apariencia</h3><div class="campo"><span>Tema</span><div class="chips">${[["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Como mi dispositivo"]].map(([v, t]) => `<button class="chip" data-mjt="${v}" aria-pressed="${(p.tema || "auto") === v}">${t}</button>`).join("")}</div></div>
    <div class="campo" style="margin-bottom:0"><span>Tamaño de letra</span><div class="chips">${[["n", "Normal"], ["g", "Grande"], ["xg", "Muy grande"]].map(([v, t]) => `<button class="chip" data-mjl="${v}" aria-pressed="${(p.letra || "n") === v}">${t}</button>`).join("")}</div></div></section>`);
  sec.querySelector("p").insertAdjacentHTML("afterend", `<p class="small mb"><b>${u ? `Último respaldo: ${mjFLarga(u)}${mjDias(u, hoy()) >= 7 ? ` (hace ${mjDias(u, hoy())} días)` : ""}.` : "Aún no ha hecho ningún respaldo."}</b></p>`);
  sec.querySelector(".fila").insertAdjacentHTML("afterbegin", `<button class="btn p" id="yRC">${ic("escudo", 16)} Respaldar y compartir</button>`); yR.innerHTML = `${ic("bajar", 16)} Solo descargar`;
  $("#yRC").onclick = mjRespaldar; yR.addEventListener("click", () => setTimeout(() => { mjRespMarcar(); re(); }, 1500));
  $$("[data-mjt]").forEach(b => b.onclick = () => { mjGuardarPref("tema", b.dataset.mjt); $$("[data-mjt]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $$("[data-mjl]").forEach(b => b.onclick = () => { mjGuardarPref("letra", b.dataset.mjl); $$("[data-mjl]").forEach(x => x.setAttribute("aria-pressed", x === b)); }); } catch (e) { console.error(e); } };

/* ---------------- arranque ---------------- */
VISTAS_CON_GRUPO.push("mjFamilias", "mjBitacora", "mjHorario", "mjLectura", "mjLecToma", "mjAusentes");
mjAplicarPref();
/* en la demostración la primera pantalla se pinta antes de cargar este archivo: se repinta para que salgan las mejoras */
if (ACCESO_OK && S.v === "inicio" && !$("#velo")) re();
calendario().then(() => { if (ACCESO_OK && ["inicio", "mjCalendario", "mjCte"].includes(S.v) && !$("#velo") && !$("#clase")) re(); });
if (D.est && D.est.on) mjEstCargar().then(() => { if (ACCESO_OK && S.v === "inicio" && !$("#velo")) re(); }).catch(() => {});
/* botones flotantes (PPIE y libreta): se esconden al bajar para no tapar las tarjetas y vuelven en cuanto se sube un poco */
(() => { let y = scrollY; addEventListener("scroll", () => { const n = scrollY, h = document.documentElement; if (Math.abs(n - y) < 8) return;
  h.classList.toggle("mj-fab-o", n > y && n > 160); y = n; }, { passive: true }); })();
