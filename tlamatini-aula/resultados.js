/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Resultados de su grupo: el SisAT y los EIA que la escuela cargó en Tequio llegan solos al espacio de cada docente
   (su escuela, su grado y su grupo). Con ellos la app sugiere qué trabajar y Tlami los toma en cuenta al planear y preparar ejercicios.
   Lo que se guarda en el dispositivo son solo cantidades. Los nombres de los alumnos se piden al momento, solo los recibe quien tiene ese grupo
   en el padrón, no se guardan aquí y nunca se mandan a Tlami (IA). */
"use strict";
const RES_H = [["lec", "Lectura"], ["tex", "Producción de textos"], ["cal", "Cálculo mental"]];
const RES_MOD = ["proyectos", "sesion", "contexto", "guia", "dinamica", "examen", "lluvia", "lecturas", "retosMate"];   // en qué los usa Tlami
const RES_OCUPA = {};
const resAplica = g => !!g && !APP_PRE && !APP_ESP && !esSec(g) && !esPre(g) && !!(DEMO || g.cct);
const resClave = g => "aula-res-" + [String(g.cct || "").toUpperCase(), (g.grados || []).join(""), nrm(g.grupo)].join("|");
const resDe = g => { if (!resAplica(g)) return null; if (DEMO) return resDemo(g); const c = LS(resClave(g)); return c && c.r ? c.r : null; };
const resHay = r => !!r && (r.grados || []).some(x => (x.sis || []).length || x.eia);
const resPc = (n, t) => t ? Math.round(1000 * n / t) / 10 : 0;
const resN = o => (+(o || {}).ne || 0) + (+(o || {}).ed || 0) + (+(o || {}).ra || 0);
const resUsa = g => !!g && g.resIA !== false;
/* se actualiza una vez al día, al abrir la app; o cuando el docente lo pide */
async function resCargar(g, forzar) { if (DEMO || !resAplica(g) || navigator.onLine === false) return false;
  const k = resClave(g), c = LS(k); if (RES_OCUPA[k] || (!forzar && c && c.f === hoy())) return false; RES_OCUPA[k] = 1;
  try { const j = await aulaPost("aulaResultados", { cct: g.cct, grados: g.grados, grupo: g.grupo || "" }, 60000), r = { zona: j.zona, ciclo: j.ciclo, grados: j.grados || [] };
    const antes = JSON.stringify((c || {}).r || null); try { localStorage.setItem(k, JSON.stringify({ f: hoy(), r })); } catch (e) {} return antes !== JSON.stringify(r); }
  catch (e) { if (forzar) throw e; return false; } finally { delete RES_OCUPA[k]; } }

/* ---------- lo que más necesita el grupo ---------- */
function resContenidos(g, r) { r = r || resDe(g); const out = [], ya = {}; if (!r) return out;
  (r.grados || []).forEach(x => (x.analisis || []).forEach(a => (a.contenidos || []).forEach(c => { const k = x.grado + nrm(c.campo + c.cont); if (ya[k]) return; ya[k] = 1; out.push(Object.assign({}, c, { grado: String(x.grado) })); })));
  return out; }
function resProblemas(g, r) { r = r || resDe(g); const out = [], ya = {}; if (!r) return out;
  (r.grados || []).forEach(x => (x.analisis || []).forEach(a => (a.problematicas || []).forEach(p => { const k = x.grado + nrm(p.txt); if (ya[k]) return; ya[k] = 1; out.push(Object.assign({}, p, { grado: String(x.grado) })); })));
  return out; }
const resUlt = x => (x.sis || [])[(x.sis || []).length - 1] || null;
/* la habilidad del SisAT donde más alumnos requieren apoyo */
function resFoco(r) { let f = null; (r && r.grados || []).forEach(x => { const s = resUlt(x); if (s) RES_H.forEach(([h, n]) => { const t = resN(s[h]), p = resPc(+(s[h] || {}).ra || 0, t); if (t && (!f || p > f.p)) f = { h, n, p, ra: +s[h].ra || 0, t, grado: x.grado }; }); }); return f; }
/* lo que se le manda a Tlami: breve, sin nombres. campo: solo lo de ese campo formativo; grados: solo esos grados */
function resTexto(g, campo, grados) { const r = resDe(g); if (!resHay(r)) return ""; const gr = (grados && grados.length ? grados : g.grados).map(String), L = [], mg = g.grados.length > 1;
  r.grados.filter(x => gr.includes(String(x.grado))).forEach(x => { const s = resUlt(x), P = [];
    if (s) P.push(RES_H.filter(([h]) => resN(s[h])).map(([h, n]) => `${n.toLowerCase()}: ${s[h].ra || 0} de ${resN(s[h])} alumnos requieren apoyo`).join("; "));
    const C = resContenidos(g, { grados: [x] }), de = campo ? C.filter(c => nrm(c.campo) === nrm(campo)) : C;
    (de.length ? de : C).slice(0, mg ? 2 : 5).forEach(c => P.push(`${c.cont} (${c.dato}). ${c.pda}`.slice(0, 230)));
    if (P.length) L.push((mg ? x.grado + ".° grado: " : "") + P.join(" | ")); });
  return L.join(" || ").slice(0, 1800); }
/* aulaPost (aula.js) llama a esto: agrega los resultados a lo que se pide a Tlami, salvo que el docente lo haya apagado */
function resParaIA(d) { const g = gAct(); if (!d || !RES_MOD.includes(d.modo) || d.resultados != null || !resAplica(g) || !resUsa(g)) return null;
  const a = d.modo === "retosMate" ? "Saberes y pensamiento científico" : d.modo === "lecturas" ? "Lenguajes" : String(d.campo || d.area || "");
  const gr = (d.grados || (d.grado ? [d.grado] : [])).map(Number).filter(x => g.grados.includes(x)); const t = resTexto(g, CAMPOS.find(c => nrm(c) === nrm(a)) || "", gr); return t || null; }

/* ---------- tarjeta del inicio ---------- */
function resTarjeta(g) { if (!resAplica(g)) return ""; const r = resDe(g); if (!resHay(r)) return ""; const f = resFoco(r), p = resProblemas(g, r)[0], mg = g.grados.length > 1;
  return `<section class="card mt" id="resT" style="border-left:5px solid var(--maiz)"><h3>Lo que más necesita su grupo</h3>
   ${f ? `<p>En <b>${esc(f.n.toLowerCase())}</b>${mg ? ` (${f.grado}.°)` : ""}, <b>${f.ra} de ${f.t} alumnos</b> requieren apoyo según el SisAT.</p>` : p ? `<p>${esc(p.txt)}</p>` : ""}
   <p class="small muted mt" style="margin-top:6px">Sus resultados del SisAT y de los EIA ya están aquí, con sugerencias para trabajarlos.</p>
   <div class="fila mt"><button class="btn s p" id="resVer">Ver resultados y sugerencias</button></div></section>`; }
function resEnlazarInicio() { const g = gAct(); $("#resVer") && ($("#resVer").onclick = () => ir("resultados"));
  if (resAplica(g) && !DEMO && ACCESO_OK) resCargar(g).then(c => { if (c && S.v === "inicio" && !$("#velo") && gAct() === g) re(); }); }

/* ---------- la página de resultados ---------- */
const RES_COL = { ne: "#1E8E5A", ed: "#E8B04A", ra: "#B8392E" };
function resBarra(o) { const t = resN(o); if (!t) return ""; const p = { ne: resPc(+o.ne || 0, t), ed: resPc(+o.ed || 0, t), ra: resPc(+o.ra || 0, t) };
  return `<div role="img" aria-label="Nivel esperado ${o.ne}, en desarrollo ${o.ed}, requiere apoyo ${o.ra}" style="display:flex;gap:2px;height:22px;border-radius:8px;overflow:hidden">${["ne", "ed", "ra"].map(k => +o[k] ? `<i style="width:${p[k]}%;background:${RES_COL[k]};display:grid;place-items:center;font:700 13px var(--body);color:${k === "ed" ? "#2A1C04" : "#fff"}">${p[k] >= 8 ? o[k] : ""}</i>` : "").join("")}</div>`; }
function resCambio(x, h) { const L = (x.sis || []).filter(s => resN(s[h])); if (L.length < 2) return ""; const a = L[L.length - 2], b = L[L.length - 1], d = Math.round(10 * (resPc(+b[h].ra || 0, resN(b[h])) - resPc(+a[h].ra || 0, resN(a[h])))) / 10;
  return Math.abs(d) < .5 ? `<span class="tag g">Sin cambio desde el momento ${a.m}</span>` : `<span class="tag" style="${d < 0 ? "background:#DDF1E6;color:#17633F" : "background:var(--rojo-s);color:var(--rojo)"}">Requieren apoyo: ${Math.abs(d)} puntos ${d < 0 ? "menos" : "más"} que en el momento ${a.m}</span>`; }
function resNiveles(x, mg) { const s = resUlt(x), rz = (x.eia || {}).rz || {}, n = +(x.eia || {}).n || 0;
  if (!s && !x.eia) return `<section class="card mt"><h3>${mg ? x.grado + ".° grado" : "Aún no hay resultados"}</h3><p class="small muted">Todavía no aparecen en Tequio resultados del SisAT ni de los EIA de ${mg ? "este grado" : "su grupo"}. Cuando la dirección los cargue, llegarán solos aquí.</p></section>`;
  return `<section class="card mt"><h3>${mg ? x.grado + ".° grado · " : ""}${s ? "SisAT, momento " + s.m : "EIA"}</h3>
   ${x.choque ? `<p class="small mb" style="color:var(--rojo)"><b>Revise con su dirección:</b> el SisAT y los EIA de este grupo traen alumnos distintos. Es posible que los archivos de dos grupos se hayan cargado al revés en Tequio.</p>` : ""}
   ${s ? `${x.sisDe === "grado" ? `<p class="small" style="color:var(--maiz-d)">El SisAT de ${x.grado}.° se cargó sin indicar el grupo: estos datos pueden ser de todo el grado.</p>` : ""}
    <p class="small muted mb">${[["ne", "Nivel esperado"], ["ed", "En desarrollo"], ["ra", "Requiere apoyo"]].map(([k, n]) => `<span style="white-space:nowrap;margin-right:12px"><span style="color:${RES_COL[k]}">■</span> ${n}</span>`).join(" ")}</p>
    ${RES_H.map(([h, nom]) => resN(s[h]) ? `<div style="margin-top:12px"><div class="fila" style="justify-content:space-between;gap:6px;margin-bottom:5px"><b>${nom}</b><span class="small muted">${s[h].ra || 0} de ${resN(s[h])} requieren apoyo</span></div>${resBarra(s[h])}${resCambio(x, h) ? `<div style="margin-top:5px">${resCambio(x, h)}</div>` : ""}</div>` : "").join("")}` : ""}
   ${x.eia ? `<p class="${s ? "mt" : ""}"><b>EIA:</b> ${rz.r != null ? `${+rz.r || 0} de ${n} alumnos tienen rezago (la mitad o más de sus criterios en 0 o 1)${+rz.a ? `; de ellos, ${rz.a} con rezago alto` : ""}.` : `${n} alumnos contestaron.`}</p>` : s ? `<p class="small muted mt">Los EIA de este grupo aún no aparecen en Tequio.</p>` : ""}</section>`; }
VISTAS.resultados = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const r = resDe(g), mg = g.grados.length > 1, cab = barra("Resultados · " + esc(grNom(g)), "Lo que necesita su grupo", DEMO ? "" : `<button class="btn s" id="rsA">Actualizar</button>`);
  if (!resAplica(g) || (r && r.zona === false)) return cab + `<main class="wrap"><div class="vacio mt">Los resultados del SisAT y de los EIA llegan a los grupos de las escuelas que los cargan en Tequio.</div></main>`;
  if (!resHay(r)) return cab + `<main class="wrap"><div class="vacio mt" id="rsV">${r ? `Todavía no hay resultados de ${esc(grNom(g))} en Tequio. Cuando la dirección cargue el SisAT o los EIA, llegarán solos aquí. Si su grado o grupo están mal, corríjalos en «Mi grupo».` : navigator.onLine === false ? "Conéctese a internet una vez para traer los resultados de su grupo." : "Buscando los resultados de su grupo…"}</div></main>`;
  const C = resContenidos(g, r), P = resProblemas(g, r), A = [].concat(...r.grados.map(x => (x.analisis || []).map(a => ({ a, gr: x.grado })))), Ln = A.filter(x => (x.a.lineas || []).length), at = A.filter(x => x.a.atencion);
  return cab + `<main class="wrap">
   ${r.grados.map(x => resNiveles(x, mg)).join("")}
   ${P.length ? `<h2 class="sec-t">En qué enfocarse primero</h2><div class="lista">${P.slice(0, mg ? 8 : 5).map((p, i) => `<div class="it" style="align-items:flex-start"><span class="av" style="background:var(--maiz-s);color:var(--maiz-d)">${i + 1}</span><span class="tx">${esc(p.txt)}<small>${mg ? p.grado + ".° · " : ""}${esc([p.campo, p.fuente].filter(Boolean).join(" · "))}</small></span></div>`).join("")}</div>` : ""}
   ${C.length ? `<h2 class="sec-t">Qué trabajar<small>Son sugerencias: usted decide cuáles usar y cuándo.</small></h2>${C.map((c, i) => `<section class="card mt" style="margin-top:10px"><div class="fila" style="gap:6px;margin-bottom:6px">${mg ? `<span class="tag a">${c.grado}.°</span>` : ""}<span class="tag">${esc(c.campo)}</span></div><b>${esc(c.cont)}</b><p class="small" style="margin-top:4px">${esc(c.pda)}</p><p class="small muted" style="margin-top:4px">${esc(c.dato)}</p>
     <div class="fila mt"><button class="btn s p" data-rp="${i}">Planear con esto</button>${resEjercicio(c) ? `<button class="btn s" data-re="${i}">${resEjercicio(c)[1]}</button>` : ""}</div></section>`).join("")}` : ""}
   ${Ln.length ? `<h2 class="sec-t">Actividades sugeridas</h2>${Ln.map(x => x.a.lineas.map(l => `<details class="card mt" style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;min-height:32px">${mg ? x.gr + ".° · " : ""}${esc(l.titulo)}</summary>${l.por ? `<p class="small mt">${esc(l.por)}</p>` : ""}${(l.act || []).length ? `<p class="small mt"><b>Actividades</b></p><ul class="small">${l.act.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${(l.avance || []).length ? `<p class="small mt"><b>Cómo saber si avanzan</b></p><ul class="small">${l.avance.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${l.libros ? `<p class="small mt"><b>Libros de texto:</b> ${esc(l.libros)}</p>` : ""}</details>`).join("")).join("")}` : ""}
   ${at.length ? `<section class="card mt"><h3>Alumnos que requieren más atención</h3>${at.map(x => `<p class="small">${mg ? `<b>${x.gr}.°:</b> ` : ""}${esc(x.a.atencion)}</p>`).join("")}</section>` : ""}
   ${resAlumnosHTML(g, r)}
   <section class="card mt"><h3>Tlami y estos resultados</h3><label class="rev-chk"><input type="checkbox" id="rsU" ${resUsa(g) ? "checked" : ""}> Que Tlami los tome en cuenta al planear y preparar ejercicios, exámenes, lecturas y cuadernillos</label>
    <p class="small muted mt">Tlami recibe solo cantidades y contenidos, nunca nombres. Los resultados vienen de lo que su escuela cargó en Tequio; lo que usted haga con ellos aquí no se comparte con nadie.</p></section></main>`; };
const _pintarRes = pintar; pintar = function () { if (S.v !== "resultados") RES_AL = null; return _pintarRes.apply(this, arguments); };   // al salir de la página se borran los nombres de la memoria
ENLAZAR.resultados = () => { const g = gAct(); if (!g) return; const C = resContenidos(g), act = async f => { try { const c = await resCargar(g, f); if (S.v === "resultados" && (c || f)) re(); if (f) toast("Resultados actualizados."); } catch (e) { toast(esc(e.message), 5000); const v = $("#rsV"); if (v && !resDe(g)) v.innerHTML = "No se pudieron traer los resultados: " + esc(e.message); } };
  $("#rsA") && ($("#rsA").onclick = () => act(true)); if (!DEMO) act(!resDe(g));
  $("#rsU") && ($("#rsU").onchange = e => { g.resIA = e.target.checked; guardar(); toast(g.resIA ? "Tlami tomará en cuenta los resultados." : "Tlami ya no usará los resultados."); });
  resAlumnosCablear(g); $$("[data-rp]").forEach(b => b.onclick = () => resPlanear(g, C[+b.dataset.rp])); $$("[data-re]").forEach(b => b.onclick = () => { const c = C[+b.dataset.re], e = resEjercicio(c); e && e[2](g, c); }); };

/* ---------- alumnos del grupo: solo en memoria, mientras la página está abierta ---------- */
let RES_AL = null;   // { k, grados, todos }
const RES_EIA = { alto: "Rezago alto", rezago: "Rezago", riesgo: "En riesgo" };
const resPeso = a => ["lec", "tex", "cal"].reduce((s, h) => s + (a[h] === "ra" ? 3 : a[h] === "ed" ? .3 : 0), 0) + ({ alto: 3, rezago: 2, riesgo: .6 }[a.eia] || 0);
const resApoyo = a => ["lec", "tex", "cal"].some(h => a[h] === "ra") || a.eia === "alto" || a.eia === "rezago";
function resAlumnosHTML(g, r) { const L = RES_AL && RES_AL.k === resClave(g) ? RES_AL : null, mg = g.grados.length > 1;
  if (!L) return `<section class="card mt" id="rsAl"><h3>Sus alumnos</h3><p class="small">Vea quiénes necesitan apoyo y en qué.</p><div class="fila mt"><button class="btn p" id="rsAv">Ver alumnos</button></div><p class="small muted mt" id="rsAe">Solo usted ve esta lista. No se guarda en el dispositivo. No comparta su enlace personal: con él se ven estos nombres.</p></section>`;
  const tag = (t, f) => `<span class="tag" style="${f ? "background:var(--rojo-s);color:var(--rojo)" : "background:var(--maiz-s);color:var(--maiz-d)"}">${t}</span>`;
  return `<section class="card mt" id="rsAl"><div class="fila" style="justify-content:space-between;gap:8px"><h3 style="margin:0">Sus alumnos</h3><button class="btn s" id="rsAo">Ocultar</button></div>
   ${L.grados.map(x => { const T = x.alumnos.slice().sort((a, b) => resPeso(b) - resPeso(a) || a.n.localeCompare(b.n, "es")), V = L.todos ? T : T.filter(resApoyo);
     return `<div class="mt">${mg ? `<b>${x.grado}.° grado</b>` : ""}<p class="small muted">${T.length ? `${T.filter(resApoyo).length} de ${T.length} requieren apoyo en algo.` : x.choque ? "El SisAT y los EIA de este grupo traen alumnos distintos. Por cuidado no se muestran los nombres hasta que su dirección revise los archivos en Tequio." : "No hay lista de alumnos de este grado en Tequio."}${x.parcial ? " Un archivo se cargó sin indicar el grupo, por eso faltan algunos datos." : ""}</p>
      <div class="lista">${V.map(a => `<div class="it" style="align-items:flex-start"><span class="tx">${esc(a.n)}<span style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">${RES_H.filter(([h]) => a[h] === "ra").map(([, n]) => tag(n, 1)).join("")}${RES_EIA[a.eia] ? tag("EIA: " + RES_EIA[a.eia].toLowerCase(), a.eia !== "riesgo") : ""}${resApoyo(a) ? "" : `<span class="small muted">Sin alerta</span>`}</span></span></div>`).join("")}</div></div>`; }).join("")}
   <p class="small muted mt">En rojo: requiere apoyo en el SisAT o tiene rezago en los EIA. Es un punto de partida; lo que usted observa en clase cuenta más.</p>
   <div class="fila mt"><button class="btn s" id="rsAt">${L.todos ? "Ver solo quienes requieren apoyo" : "Ver todo el grupo"}</button></div></section>`; }
function resAlumnosCablear(g) { const pinta = () => { const el = $("#rsAl"); if (!el) return; el.outerHTML = resAlumnosHTML(g); resAlumnosCablear(g); };
  $("#rsAo") && ($("#rsAo").onclick = () => { RES_AL = null; pinta(); }); $("#rsAt") && ($("#rsAt").onclick = () => { RES_AL.todos = !RES_AL.todos; pinta(); });
  const b = $("#rsAv"); if (b) b.onclick = async () => { b.disabled = true; b.textContent = "Buscando…";
    try { const j = DEMO ? resAlumnosDemo(g) : await aulaPost("aulaAlumnos", { cct: g.cct, grados: g.grados, grupo: g.grupo || "" }, 60000); if (!(j.grados || []).length) throw new Error("El grado de este grupo no coincide con el que tiene en el padrón. Corríjalo en «Mi grupo» o pida a su dirección que lo revise.");
      RES_AL = { k: resClave(g), grados: j.grados }; pinta(); }
    catch (e) { b.disabled = false; b.textContent = "Ver alumnos"; const p = $("#rsAe"); if (p) { p.textContent = navigator.onLine === false ? "Para ver los nombres necesita internet." : e.message; p.style.color = "var(--rojo)"; } } }; }
function resAlumnosDemo(g) { const N = (g.alumnos || []).map(a => [a.ap, a.n].filter(Boolean).join(" ") || a.nombre || "").filter(Boolean), L = N.length ? N : ["Alumno Ejemplo Uno", "Alumna Ejemplo Dos", "Alumno Ejemplo Tres", "Alumna Ejemplo Cuatro"], nv = ["ra", "ed", "ne", "ed", "ne"], e = ["alto", "ok", "rezago", "ok", "riesgo"];
  return { grados: g.grados.map((gr, j) => ({ grado: String(gr), alumnos: L.filter((x, i) => i % g.grados.length === j).map((n, i) => Object.assign({ n, eia: e[i % 5] }, gr === 1 ? {} : { lec: nv[(i + 1) % 5], tex: nv[(i + 2) % 5], cal: nv[i % 5] })) })) }; }

/* ---------- del resultado a la acción ---------- */
/* Contenido del Programa Sintético que corresponde a lo que salió bajo. Si no es claro, no se elige ninguno: lo hace el docente */
const RES_EQ = [[/fracci|decimal/, /suma y resta/], [/tablas|multiplic|divisi|suma repetida/, /multiplicacion y division/], [/suma|resta|cuanto falta|complemento/, /suma y resta/], [/valor posicional|conteo|series/, /estudio de los numeros/], [/operaciones combinadas/, /multiplicacion y division/]];
const resPal = t => nrm(t).replace(/[^a-z0-9ñ ]/g, " ").split(" ").filter(x => x.length > 3 && !/^(para|como|entre|desde|sobre|otros|otras|tales|ellos)$/.test(x));
function resBuscar(L, c) { const a = nrm(c.cont).replace(/\.$/, ""); let i = L.findIndex(x => nrm(x.c).replace(/\.$/, "") === a); if (i >= 0) return i;
  if (/^qu[eé] trabajar/i.test(c.pda || "")) { if (nrm(c.campo).indexOf("saberes") < 0) return -1; const e = RES_EQ.find(x => x[0].test(a)); return e ? L.findIndex(x => e[1].test(nrm(x.c))) : -1; }
  const A = resPal(c.cont); let mej = -1, pm = 0; L.forEach((x, k) => { const B = resPal(x.c), n = A.filter(w => B.includes(w)).length, p = n / Math.max(1, Math.min(A.length, B.length)); if (n >= 2 && p > pm) { pm = p; mej = k; } }); return pm >= .6 ? mej : -1; }
function resPrior(g, pda, campo, f) { const L = PDA_TXT(pda, campo, f), m = {}; resContenidos(g).filter(c => nrm(c.campo) === nrm(campo) && faseDe(+c.grado) === +f).forEach(c => { const i = resBuscar(L, c); if (i >= 0 && !m[i]) m[i] = c; }); return m; }
async function resPlanear(g, c) { const campo = CAMPOS.find(x => nrm(x) === nrm(c.campo)) || "", pda = await programa(), P = { campo, sel: {}, metodo: "", escenario: "aula", ejes: [], titulo: "", proposito: "", ini: diasHabiles(hoy(), 1)[0] || hoy(), n: 5, min: 50, producto: "", res: { cont: c.cont, pda: c.pda, dato: c.dato, grado: c.grado } };
  if (pda && campo) { const f = faseDe(+c.grado), i = resBuscar(PDA_TXT(pda, campo, f), c); if (i >= 0) P.sel[f] = i; }
  ir("planNueva", { P }); setTimeout(() => { const x = $$("[data-ct]").find(r => r.checked), l = x && x.closest(".cont-l"), c = x && x.closest(".cont"); if (l && c) l.scrollTop = c.offsetTop - l.offsetTop - 8; }, 350); }
/* etiqueta en la lista de contenidos y aviso al planear */
const resTag = (g, pda, campo, f, i) => { if (!resAplica(g) || !resHay(resDe(g))) return ""; const c = resPrior(g, pda, campo, f)[i]; return c ? ` <span class="tag m">Su grupo lo necesita</span>` : ""; };
function resPlanCard(g, P) { if (!resAplica(g)) return ""; const r = resDe(g); if (!resHay(r)) return ""; const mg = g.grados.length > 1, C = P.campo ? resContenidos(g, r).filter(c => nrm(c.campo) === nrm(P.campo)).slice(0, mg ? 4 : 3) : [], f = resFoco(r);
  return `<section class="card mt" style="border-left:5px solid var(--maiz)"><h3>Según los resultados de su grupo</h3>
   ${P.res ? `<p><b>Quiere trabajar:</b> ${esc(P.res.cont)}${mg ? ` (${P.res.grado}.°)` : ""}.</p><p class="small muted">${esc(P.res.pda)}</p>${Object.keys(P.sel).length ? "" : `<p class="small mt">Puede trabajarlo dentro de cualquier contenido de ${esc(P.campo)}: elija abajo el que mejor le acomode.</p>`}`
    : P.campo ? (C.length ? `<ul class="small" style="margin:6px 0 0;padding-left:20px">${C.map(c => `<li>${mg ? c.grado + ".°: " : ""}<b>${esc(c.cont)}</b> · ${esc(c.dato)}</li>`).join("")}</ul>` : `<p class="small">En este campo no hay una dificultad marcada en el SisAT ni en los EIA.</p>`) : f ? `<p class="small">Donde más apoyo requiere es en <b>${esc(f.n.toLowerCase())}</b> (${f.ra} de ${f.t} alumnos${mg ? ` de ${f.grado}.°` : ""}).</p>` : ""}
   <label class="rev-chk mt"><input type="checkbox" id="resUP" ${resUsa(g) ? "checked" : ""}> Que Tlami los tome en cuenta en esta planeación</label></section>`; }
function resPlanCablear(g) { const c = $("#resUP"); if (c) c.onchange = e => { g.resIA = e.target.checked; guardar(); }; }
/* qué ejercicio se puede preparar con un clic */
function resEjercicio(c) { const t = nrm(c.cont), sab = nrm(c.campo).indexOf("saberes") >= 0, prac = /^qu[eé] trabajar/i.test(c.pda || "");
  if (sab && (prac || /multiplicacion|numeros|suma|fracci/.test(t)) && VISTAS.retoNuevo) return ["ret", "Preparar retos de matemáticas", (g, x) => { const s = { RT: { grado: +x.grado, tema: x.cont.replace(/\s*\([^)]*\)\s*$/, ""), dias: 5 } }; ir("retoNuevo", s); }];
  if (/^lectura/.test(t) && VISTAS.lecNueva) return ["lec", "Preparar una lectura", (g, x) => ir("lecNueva", { LC: { grado: +x.grado, tipo: "cuento", tema: "", proposito: x.cont.replace(/^Lectura:\s*/i, "Practicar ") } })];
  return null; }

/* ---------- ejemplo para la demostración y la capacitación (datos ficticios) ---------- */
function resDemo(g) { const CAL = { 1: ["Conteo y sucesión numérica", "Contar hacia adelante y hacia atrás desde cualquier número con la recta numérica y juegos de turnos."], 2: ["Suma con transformación («llevar»)", "Pasar por la decena: 8 + 6 = 8 + 2 + 4; que expliquen cómo lo pensaron."], 3: ["Valor posicional: sumar y restar decenas y centenas", "Componer y descomponer números con material base 10, billetes y monedas."], 4: ["Tablas de multiplicar", "Construir las tablas con arreglos rectangulares y patrones; práctica breve y diaria."], 5: ["Multiplicar y dividir entre 10, 100 y 1000", "Usar la tabla de valor posicional para ver qué pasa con cada cifra."], 6: ["Suma y resta de fracciones con distinto denominador", "Fracciones equivalentes con tiras de papel antes de sumar o restar."] };
  const n = g.grados.length > 1 ? 8 : 26, q = (a, b) => { const ne = Math.round(n * a), ra = Math.round(n * b); return { ne, ra, ed: n - ne - ra }; };
  return { zona: true, ciclo: "2026-2027", grados: g.grados.map(gr => ({ grado: String(gr), sis: gr === 1 ? [] : [{ m: 1, lec: q(.36, .24), tex: q(.26, .3), cal: q(.24, .42), tip: {} }], sisDe: "grupo", eia: { n, rz: { r: Math.round(n * .36), a: Math.round(n * .14), g: 3 } }, eiaDe: "grupo",
    analisis: [{ de: { sisat: 1, eia: true }, problematicas: gr === 1 ? [{ txt: "38% del alumnado tiene dificultad para usar las grafías al escribir palabras conocidas.", campo: "Lenguajes", fuente: "EIA" }] : [{ txt: `42% del alumnado requiere apoyo en cálculo mental; donde más se equivocan es en ${CAL[gr][0].toLowerCase()}.`, campo: "Saberes y pensamiento científico", fuente: "SisAT, Momento 1" }, { txt: "30% requiere apoyo en producción de textos; el componente más bajo es la puntuación.", campo: "Lenguajes", fuente: "SisAT, Momento 1" }],
      contenidos: gr === 1 ? [{ campo: "Lenguajes", cont: "Uso de convenciones de la escritura presentes en la cotidianeidad", pda: "Reconoce espacios, alineación y direccionalidad entre palabras y enunciados.", dato: "38% en 0 o 1 (EIA)" }] : [{ campo: "Saberes y pensamiento científico", cont: CAL[gr][0], pda: "Qué trabajar: " + CAL[gr][1], dato: "58% de respuestas incorrectas (SisAT M1)" }, { campo: "Lenguajes", cont: "Textos: puntuación", pda: "Qué trabajar: Leer en voz alta su propio texto para notar dónde se pausa; dictados con puntuación; revisión en parejas.", dato: "48% del puntaje posible (SisAT M1)" }],
      lineas: [{ titulo: "Pensamiento matemático: fluidez en el cálculo", por: "Comprenden los problemas, pero les falta fluidez en lo básico.", que: [], act: ["Cálculo mental oral, 10 minutos diarios: que expliquen cómo lo pensaron.", "Problemas de compras y repartos de la comunidad, 2 veces por semana."], avance: ["Resuelven sin apoyo visual al menos 7 de 10 operaciones."], libros: "" }], rutina: [], fortalezas: [], atencion: "Ejemplo: 5 alumnos requieren atención diferenciada, 2 con prioridad alta." }] })) }; }
