/* Tlamatini Aula · Perfil vivo del grupo («Lo que Tlami sabe de su grupo»).
   Junta en una sola ficha lo que ya hay del grupo (lectura de la realidad, SisAT y EIA, programa analítico y PMC, avance del programa,
   exámenes, toma de lectura, asistencia, proyectos y bitácora) y se lo da a Tlami en TODO lo que prepara, no solo en la planeación.
   A la IA solo se mandan resúmenes y cantidades: nunca nombres de alumnos. El docente decide aquí qué se usa (D.cfg.perf[grupo]).
   La bitácora es personal: viene apagada y solo se usa si el docente la enciende. */
const PERF_MOD = ["proyectos", "sesion", "contexto", "guia", "dinamica", "examen", "lluvia", "lecturas", "retosMate", "ajustes"];
const PERF_LEC = ["dinamica", "examen", "lluvia", "lecturas", "retosMate", "ajustes"];   // antes no recibían la lectura de la realidad
const PERF_PROG = ["lluvia", "lecturas", "retosMate", "ajustes"];                          // antes no recibían el programa analítico
const perfAplica = g => !!g && !APP_ESP && !APP_PRE;
const perfOn = (g, k) => { const c = ((D.cfg.perf || {})[g.id] || {})[k]; return c === undefined ? k !== "bitacora" : c; };
const perfPl = (n, u, p) => `${n} ${n === 1 ? u : p}`;
const perfCorta = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };
/* quita de un texto los nombres y apellidos de los alumnos del grupo */
function perfSinNombres(g, t) { const P = [...new Set((g.alumnos || []).flatMap(a => nrm(a.nombre).split(" ")).filter(x => x.length > 2 && !/^(del|las|los)$/.test(x)))]; if (!P.length) return String(t || "");
  return String(t || "").replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g, w => P.includes(nrm(w)) ? "§" : w).replace(/§(?:\s+(?:de|del|la|los)?\s*§)*/g, "un alumno"); }

/* ---------- lo que sale del trabajo diario en la app ---------- */
function perfAvance(g) { const A = typeof avResumen === "function" ? avResumen(g) : null; if (!A || !A.ok) return "";
  const F = A.campos.map(c => [c.campo, c.n ? c.ok / c.n : 1]).sort((a, b) => a[1] - b[1])[0]; return `${A.pct}% del programa trabajado (${A.ok} de ${A.n} contenidos)${F ? `; el campo con menos avance es ${F[0]}` : ""}`; }
function perfExamenes(g) { if (typeof analisisEx !== "function") return ""; const L = (D.exams || []).filter(e => e.gid === g.id && e.res && Object.keys(e.res).length).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 4), out = [];
  L.forEach(e => { let A; try { A = analisisEx(e); } catch (x) { return; } if (A.prom == null) return; const f = A.porC.filter(c => c.p != null && c.p < .6).sort((a, b) => a.p - b.p).slice(0, 2);
    out.push(`${e.area}, promedio ${A.prom.toFixed(1)}${f.length ? `; por reforzar: ${f.map(c => perfCorta(c.c, 110)).join(" / ")}` : ""}`); }); return out.join(". "); }
function perfLecturas(g) { if (typeof mjLecUlt !== "function") return ""; const n = [0, 0, 0, 0, 0]; let t = 0; activos(g).forEach(a => { const x = mjLecUlt(g, a), v = x && mjNivPPM(x.ppm, mjGrado(g, a)); if (v) { n[v[0]]++; t++; } });
  return t ? `de ${perfPl(t, "alumno evaluado", "alumnos evaluados")}: ${[n[1] && `${n[1]} ${n[1] === 1 ? "requiere" : "requieren"} apoyo`, n[2] && `${n[2]} se ${n[2] === 1 ? "acerca" : "acercan"} al estándar`, n[3] + n[4] && `${n[3] + n[4]} en el estándar o arriba`].filter(Boolean).join(", ")}` : ""; }
function perfAsistencia(g) { const A = D.asis[g.id] || {}, d = new Date(); d.setDate(d.getDate() - 30); const de = iso(d), al = activos(g), ks = Object.keys(A).filter(k => k >= de && k <= hoy() && listaTomada(A[k])); if (ks.length < 3 || !al.length) return "";
  const si = ks.reduce((s, k) => s + al.filter(a => marcaDe(A[k], a.id) !== "F").length, 0), f = typeof mjAusencias === "function" ? mjAusencias(g).length : 0; return `asistencia del ${Math.round(100 * si / (ks.length * al.length))}% en los últimos 30 días${f ? `; ${perfPl(f, "alumno", "alumnos")} con faltas frecuentes` : ""}`; }
function perfProyectos(g, salvo) { return D.planes.filter(p => p.gid === g.id && !(salvo && p.titulo === salvo)).sort((a, b) => String(b.ini).localeCompare(String(a.ini))).slice(0, 4).map(p => { const h = p.sesiones.filter(s => s.hecho).length; return `«${perfCorta(p.titulo, 70)}» (${p.disc || p.campo}${h ? `, ${h} de ${p.sesiones.length} sesiones dadas` : ""}${typeof prNota === "function" && prNota(g, p) ? `; ${prNota(g, p)}` : ""})`; }).join("; "); }
function perfBitacora(g) { return (D.mjBit || []).filter(b => b.gid === g.id && (b.bien || b.cambio)).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 4).map(b => [b.bien && "Funcionó: " + perfCorta(perfSinNombres(g, b.bien), 130), b.cambio && "Por retomar: " + perfCorta(perfSinNombres(g, b.cambio), 130)].filter(Boolean).join(". ")).join(" | "); }

/* ---------- la ficha completa: [clave, nombre, qué dice, a dónde ir, qué hacer si falta] ---------- */
function perfFicha(g, salvo) { if (!perfAplica(g)) return []; const lec = (g.lectura && g.lectura.sint) || "", r = typeof resDe === "function" ? resDe(g) : null, hr = r && resHay(r), f = hr ? resFoco(r) : null, prog = typeof docPrograma === "function" ? docPrograma(g, "") : "", est = typeof docEstilo === "function" ? docEstilo(g) : "", esa = typeof esaTxt === "function" ? esaTxt(g) : "";
  return [["lectura", "Lectura de la realidad", lec, "documentos", "Súbala o escríbala en unos minutos: es lo que más ayuda a contextualizar."],
    ["resultados", "SisAT y EIA", hr ? (f ? `Donde más apoyo requiere: ${f.n.toLowerCase()} (${f.ra} de ${f.t} alumnos${g.grados.length > 1 ? ` de ${f.grado}.°` : ""}).` : "Ya están los resultados de su grupo.") : "", "resultados", "Llegan solos cuando la escuela los sube a Tequio."],
    ["programa", "Programa analítico y PMC", prog, "documentos", "Súbalo en «Mis documentos base»."],
    ["estilo", "Cómo planea usted", est, "documentos", "Suba una planeación suya y Tlami conserva su forma de trabajar."],
    ["esa", "Estilos de aprendizaje", esa, "planNueva", "Se registran al hacer una planeación."],
    ["avance", "Avance del programa", perfAvance(g), "avance", "Se llena solo con sus planeaciones."],
    ["proyectos", "Proyectos que ya trabajó", perfProyectos(g, salvo), "planes", "Se llena solo con sus planeaciones."],
    ["examenes", "Exámenes calificados", perfExamenes(g), "examenes", "Aparece al calificar un examen en la app."],
    ["ppm", "Toma de lectura", perfLecturas(g), "mjLectura", "Aparece al registrar la lectura de sus alumnos."],
    ["niveles", "Mi grupo por niveles", typeof nvPerfil === "function" ? nvPerfil(g) : "", "niveles", "Aparece al valorar a sus alumnos en lectura y operaciones."],
    ["alumnos", "Intereses de sus alumnos", typeof pfGrupoTxt === "function" ? pfGrupoTxt(g) : "", "pfGrupo", "Aparece al llenar el perfil de cinco alumnos o más."],
    ["asistencia", "Asistencia", perfAsistencia(g), "asistencia", "Aparece con tres días de lista."],
    ["bitacora", "Bitácora de clase", perfBitacora(g), "mjBitacora", "Qué funcionó y qué retomaría, en dos minutos."]]; }
const PERF_PROPIO = { avance: "Avance", proyectos: "Proyectos recientes (dar continuidad, no repetir)", examenes: "Exámenes", ppm: "Lectura en voz alta (palabras por minuto)", niveles: "Niveles de lectura y operaciones (valoración individual)", alumnos: "Intereses y formas de aprender del grupo (cuántos alumnos)", asistencia: "Asistencia", bitacora: "Bitácora del docente" };
/* lo que se manda a Tlami además de la lectura, los resultados y el programa: breve y sin nombres */
function perfilTxt(g, salvo) { if (!perfAplica(g)) return ""; return perfFicha(g, salvo).filter(x => PERF_PROPIO[x[0]] && x[2] && perfOn(g, x[0])).map(x => `${PERF_PROPIO[x[0]]}: ${perfCorta(x[2], x[0] === "proyectos" ? 1000 : 520)}`).join("\n").slice(0, 2400); }
/* ¿hay en el perfil algo que cambie la planeación? (exámenes, lectura o bitácora; el avance y la asistencia solo acompañan) */
const perfilPesa = g => perfAplica(g) && perfFicha(g).some(x => ["examenes", "ppm", "niveles", "bitacora"].includes(x[0]) && x[2] && perfOn(g, x[0])) || perfAplica(g) && perfOn(g, "proyectos") && typeof prAnoto === "function" && D.planes.some(p => p.gid === g.id && prAnoto(p));

/* aulaPost (aula.js) llama a esto: completa el contexto en lo que no lo recibía */
function perfParaIA(d) { const g = gAct(); if (!d || !PERF_MOD.includes(d.modo) || !perfAplica(g) || d.perfil != null) return null; const o = {}, p = perfilTxt(g, d.titulo); if (p) o.perfil = p;
  const lec = (g.lectura && g.lectura.sint) || "";
  if (!perfOn(g, "lectura")) { if (d.contexto) o.contexto = ""; } else if (lec && d.contexto == null && PERF_LEC.includes(d.modo)) o.contexto = lec.slice(0, 2500);
  if (d.programa == null && PERF_PROG.includes(d.modo) && typeof docPrograma === "function") { const c = d.modo === "retosMate" ? "Saberes y pensamiento científico" : d.modo === "lecturas" ? "Lenguajes" : CAMPOS.find(x => nrm(x) === nrm(d.campo || "")) || "", t = docPrograma(g, c); if (t) o.programa = t; }
  return Object.keys(o).length ? o : null; }
/* con qué se preparó: se dice en la ventana de espera y queda anotado en la planeación */
function perfFuentes(d) { const g = gAct(), F = []; if (!perfAplica(g)) return F; if (String(d.contexto || "").trim()) F.push("su lectura de la realidad"); if (d.resultados) F.push("el SisAT y los EIA"); if (d.programa) F.push("su programa analítico"); if (d.estilo) F.push("su forma de planear"); if (d.aprendizaje) F.push("los estilos de aprendizaje"); if (d.libros) F.push("los libros de texto"); if (d.materiales) F.push("sus materiales");
  const p = String(d.perfil || ""); if (/^Avance:/m.test(p)) F.push("el avance del programa"); if (/^Proyectos/m.test(p)) F.push("sus proyectos anteriores"); if (/^Exámenes:/m.test(p)) F.push("sus exámenes"); if (/^Lectura en voz/m.test(p)) F.push("la toma de lectura"); if (/^Niveles/m.test(p)) F.push("los niveles de su grupo"); if (/^Intereses y formas/m.test(p)) F.push("los intereses de sus alumnos"); if (/^Asistencia:/m.test(p)) F.push("la asistencia"); if (/^Bitácora/m.test(p)) F.push("su bitácora"); return F; }
const perfUne = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];
let PERF_ULT = [];
function perfAviso(d) { if (!PERF_MOD.includes(d.modo)) return; PERF_ULT = perfFuentes(d); const v = $(".tlami-esp"); if (!v || !PERF_ULT.length) return; let p = v.querySelector(".pf-base"); if (!p) { p = document.createElement("p"); p.className = "small pf-base"; (v.querySelector(".prog") || v.lastElementChild).before(p); } p.innerHTML = `<b>Toma en cuenta:</b> ${esc(perfUne(PERF_ULT))}.`; }

/* ---------- en la planeación: en qué se basó ---------- */
const _pfCtx = contextualizar; contextualizar = async function (p, g) { PERF_ULT = []; const ok = await _pfCtx.apply(this, arguments); if (ok && PERF_ULT.length) { p.base = PERF_ULT.slice(); guardar(); } return ok; };
const _pfPlan = ENLAZAR.plan; ENLAZAR.plan = () => { _pfPlan && _pfPlan(); const p = plDe(S.id), c = $("#app main section.card .fila.mt"); if (!p || !(p.base || []).length || !c) return;
  c.insertAdjacentHTML("beforebegin", `<p class="small pf-hecho mt">${ic("chispa", 15)}<span><b>Tlami se basó en</b> ${esc(perfUne(p.base))}. <button class="lnk2" id="pfVer">Ver lo que sabe de su grupo</button></span></p>`); $("#pfVer").onclick = () => ir("perfil"); };

/* ---------- la pantalla ---------- */
VISTAS.perfil = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const F = perfFicha(g), hay = F.filter(x => x[2]).length;
  if (!F.length) return barra(esc(grNom(g)), "Lo que Tlami sabe") + `<main class="wrap"><div class="vacio mt">No disponible en esta versión.</div></main>`;
  return barra(esc(grNom(g)), "Lo que Tlami sabe de su grupo") + `<main class="wrap"><section class="card mt"><div class="pf-top"><div style="flex:1;min-width:200px"><h3>${hay} de ${F.length} insumos listos</h3><p class="small muted">Con esto Tlami prepara sus planeaciones, exámenes, lecturas, dinámicas y cuadernillos. Se actualiza solo con su trabajo diario.</p></div></div><div class="barra-p mt"><i style="width:${Math.round(100 * hay / F.length)}%"></i></div></section>
   <p class="small muted mt">${ic("escudo", 15)} Esta ficha se queda en su dispositivo. Cuando le pide algo a Tlami, a la inteligencia artificial solo se le manda este resumen, <b>sin nombres de alumnos</b>. Apague lo que no quiera usar.</p>
   <div class="lista mt">${F.map(([k, t, x, v, falta]) => `<section class="pf-it ${x ? "" : "no"}"><div class="pf-h"><span class="pf-e" aria-hidden="true">${x ? ic("check", 16) : ""}</span><b>${t}</b>${x ? `<label class="pf-sw"><input type="checkbox" data-pf="${k}" ${pfUsa(g, k) ? "checked" : ""}><span>Usar</span></label>` : ""}</div><p class="small ${x ? "" : "muted"}">${x ? esc(perfCorta(x[0].toUpperCase() + x.slice(1), 260)) : falta}</p><button class="lnk2" data-pfv="${v}">${x ? "Ver o corregir" : "Agregar"}</button></section>`).join("")}</div>${pie()}</main>`; };
/* SisAT, programa y forma de planear ya tenían su propio interruptor: se usa el mismo */
const pfUsa = (g, k) => k === "resultados" ? resUsa(g) : ["programa", "estilo"].includes(k) ? docUsa(g) : perfOn(g, k);
ENLAZAR.perfil = () => { const g = gAct(); $$("[data-pfv]").forEach(b => b.onclick = () => ir(b.dataset.pfv));
  $$("[data-pf]").forEach(c => c.onchange = () => { const k = c.dataset.pf, si = c.checked; if (k === "resultados") g.resIA = si; else if (["programa", "estilo"].includes(k)) { g.docIA = si; } else { D.cfg.perf = D.cfg.perf || {}; (D.cfg.perf[g.id] = D.cfg.perf[g.id] || {})[k] = si; } guardar(); re(); toast(si ? "Tlami lo tomará en cuenta." : "Tlami ya no lo usará."); }); };
VISTAS_CON_GRUPO.push("perfil");
if (typeof MJ_ORDEN !== "undefined") { MJ_ORDEN.splice(1, 0, "perfil"); MJ_EN.perfil = "dia"; const _pfP = mjPuertasHTML; mjPuertasHTML = g => { const F = perfFicha(g), n = F.filter(x => x[2]).length;
  return (perfAplica(g) ? `<button class="puerta" data-v="perfil" data-mj="1" style="--c:#24427A;--c-s:#E6ECF6"><span class="ic">${ic("chispa")}</span><b>Lo que Tlami sabe de su grupo</b><span>${n} de ${F.length} insumos listos para contextualizar</span></button>` : "") + _pfP(g); }; }
(function () { const st = document.createElement("style"); st.textContent = `
.pf-it{background:var(--hoja);border:1px solid var(--hilo);border-radius:18px;padding:14px 16px;box-shadow:var(--e1)}.pf-it.no{background:transparent;border-style:dashed;box-shadow:none}
.pf-h{display:flex;align-items:center;gap:10px;margin-bottom:4px}.pf-h b{flex:1;min-width:0}.pf-e{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#DDF1E6;color:#17714A;flex:none}.pf-it.no .pf-e{background:transparent;border:2px dashed var(--hilo)}
.pf-sw{display:flex;align-items:center;gap:6px;min-height:40px;font-size:14.5px;font-weight:700;cursor:pointer}.pf-sw input{width:20px;height:20px;accent-color:var(--jade)}
.pf-it p{overflow-wrap:anywhere}.pf-it .lnk2{margin-top:6px;min-height:36px}
.pf-hecho{display:flex;gap:8px;align-items:flex-start;background:var(--jade-s);border-radius:12px;padding:9px 12px}.pf-hecho svg{margin-top:3px}.pf-base{margin:8px 0 2px}`; document.head.appendChild(st); })();
