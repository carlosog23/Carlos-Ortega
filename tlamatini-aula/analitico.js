/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Programa analítico de su escuela: lo que la dirección capturó en Tequio y marcó «listo», solo lo de los grados del docente.
   Sirve para planear con los contenidos que priorizó el colectivo, y Tlami lo toma en cuenta. No aparece mientras la Supervisión no abra el apartado (servidor v169).
   «Para el CTE»: el docente puede enviar lo de su grado a su dirección. Es opcional, lo envía él con un botón y nada más sale de su dispositivo.
   Muestra con datos ficticios: #demo&analitico */
"use strict";
const ANA_DEMO = DEMO && (() => { try { return sessionStorage.getItem("aula-ana") === "1"; } catch (e) { return false; } })();
const ANA_E = { si: "Trabajado", proc: "En proceso", ret: "Lo retomo" }, ANA_ORD = ["", "1.ª", "2.ª", "3.ª", "4.ª", "5.ª", "6.ª", "7.ª", "8.ª"], ANA_OCUPA = {};
const anaAplica = g => !!g && !APP_PRE && !APP_ESP && !esSec(g) && !esPre(g) && !!(DEMO || g.cct);
const anaLlave = g => "aula-ana-" + [String(g.cct || "").toUpperCase(), (g.grados || []).join(""), nrm(g.grupo)].join("|");
const anaDe = g => { if (!anaAplica(g)) return null; if (DEMO) return ANA_DEMO ? anaDemo(g) : null; const c = LS(anaLlave(g)); return c && c.r && c.r.abierto ? c.r : null; };
const anaHay = r => !!r && !!((r.co || []).length || (r.se || []).length || r.dx || r.ic || r.cx || r.or);
const anaPon = (g, r) => { try { localStorage.setItem(anaLlave(g), JSON.stringify({ f: hoy(), r })); } catch (e) {} };
async function anaCargar(g, forzar) { if (DEMO || !anaAplica(g) || navigator.onLine === false) return false;
  const k = anaLlave(g), c = LS(k); if (ANA_OCUPA[k] || (!forzar && c && c.f === hoy())) return false; ANA_OCUPA[k] = 1;
  try { const j = await aulaPost("aulaAnalitico", { cct: g.cct, grados: g.grados, grupo: g.grupo || "" }, 60000), r = Object.assign({}, j); delete r.ok; const antes = JSON.stringify((c || {}).r || null); anaPon(g, r); return antes !== JSON.stringify(r); }
  catch (e) { if (forzar) throw e; return false; } finally { delete ANA_OCUPA[k]; } }

/* grados de un renglón: «Fase 3 · 1.°», «Fases 3 y 4», «1.° y 2.°»… (igual que pasDeFase_ del servidor), solo los que tiene el grupo */
function anaGrados(g, t) { t = nrm(t); const re = /fases?\s*[3-5](\s*(,|y|e|-|a)\s*[3-5](?!\s*[.°º]))*/g, F = t.match(re) || [], r = t.replace(re, " ");
  let L = (r.match(/[1-6]/g) || []).concat(["primer", "segund", "tercer", "cuart", "quint", "sext"].map((x, i) => r.includes(x) ? String(i + 1) : "").filter(Boolean)).map(Number);
  if (!L.length) L = (F.join(" ").match(/[3-5]/g) || []).flatMap(x => [x * 2 - 5, x * 2 - 4]); const M = g.grados.filter(x => L.includes(+x)); return M.length ? M : g.grados.slice(); }
const anaCampo = c => CAMPOS.find(x => nrm(x) === nrm(c)) || "";

/* ---------- lo que recibe Tlami (documentos.js lo suma al programa analítico del docente) ---------- */
function anaTexto(g, campo, max) { const r = anaDe(g); if (!anaHay(r)) return ""; const L = [], c = anaCampo(campo), C = (r.co || []).filter(x => !c || anaCampo(x.campo) === c);
  if (C.length) L.push("Contenidos que priorizó la escuela" + (c ? " en " + c : "") + ": " + [...new Set(C.map(x => x.cont + (x.local ? " (ajuste: " + perfCorta(x.local, 130) + ")" : "")))].slice(0, c ? 8 : 6).join("; "));
  if ((r.se || []).length) L.push("Proyectos previstos: " + r.se.slice(0, 5).map(x => [x.cuando, x.proy || x.cont].filter(Boolean).join(": ")).join("; "));
  if (r.cx) L.push("Contextualización: " + perfCorta(r.cx, 500)); if (r.dx) L.push("Diagnóstico: " + perfCorta(r.dx, 450)); if (r.or) L.push("Orientaciones: " + perfCorta(r.or, 300));
  return L.join("\n").slice(0, max || 1800); }

/* ---------- al planear ---------- */
async function anaPlanear(g, r) { const campo = anaCampo(r.campo), pda = await programa(), gr = anaGrados(g, r.fase)[0], P = { campo, sel: {}, metodo: "", escenario: "aula", ejes: [], titulo: "", proposito: "", ini: diasHabiles(hoy(), 1)[0] || hoy(), n: 5, min: 50, producto: "", ana: { cont: r.cont, local: r.local || "" } };
  if (pda && campo) { const f = faseDe(+gr), i = resBuscar(PDA_TXT(pda, campo, f), { cont: r.cont, pda: r.pda, campo: r.campo }); if (i >= 0) P.sel[f] = i; }
  ir("planNueva", { P }); setTimeout(() => { const x = $$("[data-ct]").find(y => y.checked), l = x && x.closest(".cont-l"), c = x && x.closest(".cont"); if (l && c) l.scrollTop = c.offsetTop - l.offsetTop - 8; }, 350); }
function anaTag(g, pda, campo, f, i) { const r = anaDe(g); if (!anaHay(r)) return ""; const L = PDA_TXT(pda, campo, f);
  return (r.co || []).some(c => anaCampo(c.campo) === campo && anaGrados(g, c.fase).some(x => faseDe(x) === +f) && resBuscar(L, c) === i) ? ` <span class="tag">En su programa analítico</span>` : ""; }
const anaPlanCard = (g, P) => P.ana ? `<section class="card mt" style="border-left:5px solid #1E8E5A"><h3>De su programa analítico</h3><p><b>Quiere trabajar:</b> ${esc(P.ana.cont)}</p>${P.ana.local ? `<p class="small muted">En su escuela: ${esc(P.ana.local)}</p>` : ""}${Object.keys(P.sel).length ? "" : `<p class="small mt">No se encontró igual en el programa oficial: elija abajo el contenido que mejor le acomode.</p>`}</section>` : "";

/* ---------- puerta: solo cuando ya hay algo que ver ---------- */
const anaPuerta = g => { const r = anaDe(g); return r ? `<button class="puerta" data-v="analitico" style="--c:#17633F;--c-s:#DDF1E6"><span class="ic">${ic("libro")}</span><b>Programa analítico de su escuela</b><span>${(r.co || []).length ? `${r.co.length} contenidos para su grado · ` : ""}Planear y preparar el CTE</span></button>` : ""; };
function anaInicio() { const g = gAct(); if (anaAplica(g) && !DEMO && ACCESO_OK) anaCargar(g).then(c => { if (c && ["inicio", "in2"].includes(S.v) && !$("#velo") && gAct() === g && anaDe(g)) re(); }); }

/* ---------- la página ---------- */
const anaSesion = r => { const d = new Date(); d.setDate(d.getDate() - 14); const lim = iso(d), L = (r.ses || []).filter(s => !s.f || s.f >= lim); return L[0] || (r.ses || [])[(r.ses || []).length - 1] || null; };
const anaMio = (r, n) => (r.mios || []).find(x => x.ses === n) || null;
VISTAS.analitico = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const r = anaDe(g), mg = g.grados.length > 1, cab = barra("Programa analítico · " + esc(grNom(g)), "El programa de su escuela", DEMO ? "" : `<button class="btn s" id="anA">Actualizar</button>`);
  if (!r) return cab + `<main class="wrap"><div class="vacio mt">El programa analítico de su escuela todavía no está disponible aquí.</div></main>`;
  const s = anaSesion(r), m = s && anaMio(r, s.n), txt = [["dx", "Diagnóstico socioeducativo"], ["ic", "Integración curricular"], ["cx", "Contextualización"], ["or", "Orientaciones"]].filter(([k]) => r[k]);
  return cab + `<main class="wrap">
   ${s ? `<section class="card mt" style="border-left:5px solid #6B3F7A"><h3>Para la ${ANA_ORD[s.n]} sesión del CTE${s.f ? ` · ${fCorta(s.f)}` : ""}</h3><p class="small">${m ? `Ya envió lo de su grado el ${fCorta(String(m.actualizado).slice(0, 10)).toLowerCase()}. Puede corregirlo o retirarlo.` : "Si gusta, envíe a su dirección qué trabajó de su grado, qué funcionó y qué ajustaría. Es opcional: también puede comentarlo en la sesión."}</p>
     <div class="fila mt"><button class="btn ${m ? "s" : "p"}" id="anC">${m ? "Ver o corregir" : "Preparar lo de mi grado"}</button></div></section>` : ""}
   ${anaHay(r) ? "" : `<div class="vacio mt">Su dirección todavía no marca como listo ningún apartado. Cuando lo haga, aparecerá aquí.</div>`}
   ${(r.co || []).length ? `<h2 class="sec-t">Contenidos para ${mg ? "sus grados" : "su grado"}<small>Los que priorizó el colectivo de su escuela.</small></h2>${r.co.map((c, i) => `<section class="card mt" style="margin-top:10px"><div class="fila" style="gap:6px;margin-bottom:6px">${c.fase ? `<span class="tag a">${esc(c.fase)}</span>` : ""}${c.campo ? `<span class="tag">${esc(c.campo)}</span>` : ""}</div><b>${esc(c.cont || c.pda)}</b>${c.cont && c.pda ? `<p class="small" style="margin-top:4px">${esc(c.pda)}</p>` : ""}${c.local ? `<p class="small muted" style="margin-top:4px"><b>En su escuela:</b> ${esc(c.local)}</p>` : ""}<div class="fila mt"><button class="btn s p" data-ap="${i}">Planear con esto</button></div></section>`).join("")}` : ""}
   ${(r.se || []).length ? `<h2 class="sec-t">Proyectos previstos</h2><div class="lista">${r.se.map(x => `<div class="it" style="align-items:flex-start"><span class="tx"><b>${esc(x.proy || x.cont)}</b><small>${esc([x.cuando, x.fase].filter(Boolean).join(" · "))}</small>${x.proy && x.cont ? `<small>${esc(x.cont)}</small>` : ""}</span></div>`).join("")}</div>` : ""}
   ${txt.length ? `<h2 class="sec-t">Lo que acordó el colectivo</h2>${txt.map(([k, t]) => `<details class="card mt" style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;min-height:32px">${t}</summary><p class="small mt" style="white-space:pre-line">${esc(r[k])}</p></details>`).join("")}` : ""}
   <section class="card mt"><h3>Tlami y este programa</h3><label class="rev-chk"><input type="checkbox" id="anU" ${docUsa(g) ? "checked" : ""}> Que Tlami lo tome en cuenta al preparar lo que usted le pida</label><p class="small muted mt">Lo capturó su dirección en Tequio. Lo que usted planee aquí no se envía a nadie.</p></section></main>`; };
ENLAZAR.analitico = () => { const g = gAct(), r = anaDe(g); const act = async f => { try { const c = await anaCargar(g, f); if (S.v === "analitico" && !$("#velo") && (c || f)) re(); if (f) toast("Programa actualizado."); } catch (e) { toast(esc(e.message), 5000); } };
  $("#anA") && ($("#anA").onclick = () => act(true)); if (!DEMO) act(false); if (!r) return;
  $$("[data-ap]").forEach(b => b.onclick = () => anaPlanear(g, r.co[+b.dataset.ap])); $("#anC") && ($("#anC").onclick = () => anaCte(g, r));
  $("#anU").onchange = e => { g.docIA = e.target.checked; guardar(); toast(g.docIA ? "Tlami lo tomará en cuenta." : "Tlami ya no usará el programa analítico."); }; };

/* ---------- lo de su grado para el CTE ---------- */
/* de sus planeaciones sale cómo va cada contenido: todas las sesiones dadas, trabajado; algunas, en proceso */
function anaSugiere(g, c) { let e = ""; D.planes.filter(p => p.gid === g.id && anaCampo(c.campo) === p.campo && Object.values(p.contenidos || {}).some(t => resBuscar([{ c: t }], c) === 0)).forEach(p => { const h = p.sesiones.filter(s => s.hecho).length; if (h && h === p.sesiones.length) e = "si"; else if (h && !e) e = "proc"; }); return e; }
function anaCte(g, r) { const s = anaSesion(r), m = anaMio(r, s.n), b = m ? null : (g.anaB || {})[s.n], d = (m || {}).datos || b || {}, E = {}, k = c => nrm(c.fase) + "|" + nrm(c.cont), C = (r.co || []).filter(c => c.cont); let sug = 0;
  (d.c || []).forEach(c => { E[k(c)] = c.e; }); if (!m && !b) C.forEach(c => { const e = anaSugiere(g, c); if (e) { E[k(c)] = e; sug++; } });
  const area = (id, t, v, ph) => `<label class="campo"><span>${t}</span><textarea class="area" id="an${id}" maxlength="1500" style="min-height:76px" placeholder="${ph}">${esc(v || "")}</textarea></label>`;
  const lee = () => ({ c: C.filter(c => E[k(c)]).map(c => ({ fase: c.fase, campo: c.campo, cont: c.cont, e: E[k(c)] })), tr: val("anTr").trim(), fu: val("anFu").trim(), aj: val("anAj").trim(), ap: val("anAp").trim() });
  dlg(`<h3>Lo de su grado para la ${ANA_ORD[s.n]} sesión</h3>
   ${C.length ? `<p class="small"><b>¿Cómo va cada contenido?</b> Marque solo los que trabajó.${sug ? ` ${sug === 1 ? "Uno ya viene marcado" : sug + " ya vienen marcados"} según sus planeaciones.` : ""}</p>${C.map((c, i) => `<div style="border-top:1px solid var(--hilo2);padding:10px 0"><p class="small" style="margin-bottom:6px">${esc(c.cont)}${g.grados.length > 1 && c.fase ? ` <span class="tag a">${esc(c.fase)}</span>` : ""}</p><div class="chips">${Object.keys(ANA_E).map(e => `<button class="chip" data-ae="${i}|${e}" aria-pressed="${E[k(c)] === e}">${ANA_E[e]}</button>`).join("")}</div></div>`).join("")}` : ""}
   ${area("Tr", "Qué trabajó", d.tr, "Proyectos o actividades, en pocas palabras")}${area("Fu", "Qué funcionó", d.fu, "Lo que conviene conservar")}${area("Aj", "Qué ajustaría en el programa", d.aj, "Lo que hay que cambiar, agregar o mover")}${area("Ap", "Qué apoyo necesita (opcional)", d.ap, "")}
   <p class="small muted">Al enviarlo lo verán su dirección, el ATP y la Supervisión, con su nombre. No escriba nombres de alumnos.${r.envia ? "" : " <b>Para enviarlo entre con su enlace personal.</b>"}</p>
   <div class="fila fin mt">${m ? `<button class="btn r" id="anQ">Retirar</button>` : ""}<button class="btn" id="anX">Cerrar</button><button class="btn p" id="anE" ${r.envia ? "" : "disabled"}>Enviar a mi dirección</button></div>`, v => {
    v.querySelectorAll("[data-ae]").forEach(q => q.onclick = () => { const [i, e] = q.dataset.ae.split("|"), z = k(C[+i]); E[z] = E[z] === e ? "" : e; q.parentNode.querySelectorAll("button").forEach(y => y.setAttribute("aria-pressed", y === q && !!E[z])); });
    /* al cerrar sin enviar, lo escrito se queda como borrador en este dispositivo */
    v.querySelector("#anX").onclick = () => { if (!m) { g.anaB = Object.assign({}, g.anaB, { [s.n]: lee() }); guardar(); } cerrarDlg(); };
    const manda = async (extra, ok) => { try { const j = await aulaPost("aulaAnaliticoAporte", Object.assign({ cct: g.cct, grados: g.grados, grupo: g.grupo || "", ses: s.n }, extra), 60000); r.mios = (r.mios || []).filter(x => x.ses !== s.n).concat(j.pasFila ? [j.pasFila] : []); if (!DEMO) anaPon(g, r); if (g.anaB) { delete g.anaB[s.n]; guardar(); } cerrarDlg(); re(); toast(ok, 4500); return true; } catch (e) { toast(esc(e.message), 6000); return false; } };
    v.querySelector("#anE").onclick = async e => { const x = lee(); ["tr", "fu", "aj", "ap"].forEach(q => { x[q] = perfSinNombres(g, x[q]); }); if (!x.c.length && !x.tr && !x.fu && !x.aj && !x.ap) return toast("Marque un contenido o escriba qué trabajó."); const t = e.currentTarget; t.disabled = true; if (!(await manda({ datos: x }, "<b>Enviado.</b> Su dirección ya lo tiene para la sesión."))) t.disabled = false; };
    v.querySelector("#anQ") && (v.querySelector("#anQ").onclick = async e => { const t = e.currentTarget; t.disabled = true; if (!(await manda({ quitar: true }, "Retirado. Su dirección ya no lo ve."))) t.disabled = false; }); }); }

/* ---------- ejemplo para la demostración (datos ficticios) ---------- */
let ANA_DM = [];
function anaDemo(g) { const L = [["Lenguajes", "Escritura de nombres en la lengua materna", "Comprensión de textos expositivos"], ["Saberes y Pensamiento Científico", "Organización e interpretación de datos", "Organización e interpretación de datos"]];
  return { abierto: true, ciclo: "2026-2027", envia: true, mios: ANA_DM, dx: "La escuela atiende a familias que trabajan en el campo.\n- En lectura, 4 de cada 10 alumnos requieren apoyo.\nProblemática principal: los alumnos leen, pero les cuesta comprender y explicar lo que leyeron.", ic: "", cx: "Se toman ejemplos del trabajo agrícola, el cuidado del agua y las fiestas de la comunidad.", or: "Trabajo por proyectos, lectura diaria de 20 minutos y evaluación formativa con listas de cotejo.",
    co: g.grados.flatMap(x => L.map(([c, a, b]) => ({ fase: `Fase ${faseDe(x)} · ${x}.°`, campo: c, cont: x < 3 ? a : b, pda: "", local: c === "Lenguajes" ? "Textos sobre el cuidado del agua." : "Registro del consumo de agua en casa." }))),
    se: [{ cuando: "Enero y febrero", fase: "Toda la escuela", proy: "Cada gota cuenta", cont: "Textos expositivos; tablas y gráficas" }], ses: [{ n: 4, f: "2027-01-29" }, { n: 5, f: "2027-02-26" }] }; }
const _anaDemoPost = demoPost; demoPost = async function (a, d) { if (a !== "aulaAnaliticoAporte") return _anaDemoPost(a, d); await new Promise(r => setTimeout(r, 500)); if (d.quitar) { ANA_DM = []; return { quitado: "x" }; }
  const o = { id: "x", ses: d.ses, grados: d.grados.map(String), datos: d.datos, origen: "doc", actualizado: hoy() + "T10:00:00" }; ANA_DM = [o]; return { pasFila: o }; };
