/* Tlamatini Aula · proyectos (dic 2026)
   1) «Tres ideas de proyecto»: con el contenido y los PDA que eligió el docente, Tlami propone tres proyectos distintos. El docente elige uno, pide otros o escribe el suyo.
      Lo elegido llena nombre, propósito y producto (se pueden cambiar) y p.idea ayuda a Tlami a desarrollar las sesiones.
   2) «Cierre del proyecto»: al terminar, el docente anota (si quiere) qué le funcionó y qué cambiaría. Es solo suyo: no va en la impresión ni en la visita de acompañamiento.
      Tlami lo toma en cuenta en lo siguiente, sin nombres de alumnos.
   p.idea = texto de la idea elegida · p.cierre = { bien: [], cambio: [], txtB, txtC, f } | { no: fecha } */
(() => { const s = document.createElement("style"); s.textContent = `
.pr-l{display:grid;gap:12px;margin-top:12px}@media(min-width:820px){.pr-l{grid-template-columns:repeat(3,minmax(0,1fr))}}
.pr-c{display:flex;flex-direction:column;gap:8px;border:2px solid var(--hilo);border-radius:18px;padding:14px;background:var(--hoja)}
.pr-c.on{border-color:var(--jade);background:var(--jade-s)}
.pr-c h4{margin:0;font-size:18px;line-height:1.25}.pr-c p,.pr-c ul{margin:0;font-size:15px;line-height:1.45}.pr-c ul{padding-left:18px}.pr-c .btn{margin-top:auto;justify-content:center}
.pr-c .pq{color:var(--gris)}
.pr-caja{border:1px solid #E8C98A;background:var(--maiz-s);border-radius:18px;padding:14px;margin-bottom:16px}
.pr-l{scroll-margin-top:96px}@media(max-width:480px){.pr-caja{padding:12px 10px}.pr-c{padding:12px}}
.pr-ch .chip{min-height:44px}.pr-hecho p{margin:6px 0 0}`; document.head.appendChild(s); })();

const PR_BIEN = ["El tema les interesó", "El trabajo en equipo", "Trabajar fuera del salón", "El producto final", "La participación de las familias", "Los materiales"];
const PR_CAMBIO = ["Faltó tiempo", "Fue difícil para algunos", "Fue muy fácil", "Faltaron materiales", "Faltó practicar más", "Las indicaciones no fueron claras"];
const prCorta = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t; };
/* quita los nombres y apellidos de los alumnos del grupo (perfil.js no está en preescolar ni en educación especial) */
function prSinNombres(g, t) { if (typeof perfSinNombres === "function") return perfSinNombres(g, t);
  const P = [...new Set((g.alumnos || []).flatMap(a => nrm(a.nombre).split(" ")).filter(x => x.length > 2 && !/^(del|las|los)$/.test(x)))]; if (!P.length) return String(t || "");
  return String(t || "").replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g, w => P.includes(nrm(w)) ? "§" : w).replace(/§(?:\s+(?:de|del|la|los)?\s*§)*/g, "un alumno"); }
const prAnoto = p => !!(p.cierre && ((p.cierre.bien || []).length || (p.cierre.cambio || []).length || p.cierre.txtB || p.cierre.txtC));
const prFin = p => p.sesiones.length > 0 && p.sesiones.every(s => s.hecho);
const prUne = (L, t) => [...(L || []), t].map(x => String(x || "").trim()).filter(Boolean).join("; ");
/* lo que Tlami lee de un proyecto terminado: breve y sin nombres */
function prNota(g, p) { if (!prAnoto(p)) return ""; const c = p.cierre, b = prUne(c.bien, c.txtB), m = prUne(c.cambio, c.txtC);
  return [b && "funcionó: " + prCorta(prSinNombres(g, b), 130), m && "cambiaría: " + prCorta(prSinNombres(g, m), 110)].filter(Boolean).join("; "); }

/* ---------- 1. tres ideas de proyecto ---------- */
const prClave = (P, d) => JSON.stringify([d.campo, d.disc, d.contenidos, d.pdas]);
function prCard(g, P, d) { if (P.guia) return ""; const R = P.pr && P.pr.k === prClave(P, d) ? P.pr : null;
  return `<div class="pr-caja" id="prC"><p><b>${ic("chispa", 17)} ¿Quiere ideas?</b> Con el contenido y los PDA que eligió, Tlami le propone tres proyectos distintos${g.lectura ? " pensados para su grupo" : ""}. Usted elige uno, lo ajusta o escribe el suyo.</p>
   <label class="campo mt"><span>¿Tiene algo en mente? <small>(opcional)</small></span><input id="prI" value="${esc(P.prI || "")}" placeholder="Ej. algo con el huerto, el mar, los oficios de sus familias…"></label>
   <button class="btn tlami-b" id="prPide">${ic("chispa", 17)} ${R ? "Pedir otras tres ideas" : "Proponerme tres proyectos"}</button>
   ${R ? `<div class="pr-l">${R.l.map((x, i) => `<article class="pr-c ${R.el === i ? "on" : ""}"><h4>${esc(x.titulo)}</h4><p>${esc(x.problema)}</p>${(x.actividades || []).length ? `<ul>${x.actividades.map(a => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}<p><b>Producto:</b> ${esc(x.producto)}</p>${x.porque ? `<p class="pq"><b>Por qué:</b> ${esc(x.porque)}</p>` : ""}<button class="btn ${R.el === i ? "" : "p"}" data-pr="${i}">${R.el === i ? ic("check", 16) + " Elegido" : "Elegir este"}</button></article>`).join("")}</div>
     <p class="small muted mt">${R.el != null ? "Abajo quedaron el nombre, el propósito y el producto: puede cambiarlos." : "Son ideas para partir: usted conoce a su grupo."}</p>` : ""}</div>`; }
function prCablear(g, P, d, lee, pinta) { if (!$("#prC")) return; const I = $("#prI"); I.oninput = () => { P.prI = I.value; };
  $("#prPide").onclick = () => { lee(); prPedir(g, P, d, pinta); };
  $$("[data-pr]").forEach(b => b.onclick = async () => { lee(); const i = +b.dataset.pr, x = P.pr.l[i];
    if (P.pr.el === i) { ["titulo", "proposito", "producto"].forEach(k => { if (P[k].trim() === x[k]) P[k] = ""; }); P.pr.el = null; return pinta(); }
    const ant = P.pr.el != null ? P.pr.l[P.pr.el] : null, suyo = ["titulo", "proposito", "producto"].some(k => P[k].trim() && !(ant && P[k].trim() === ant[k]));
    if (suyo && !(await confirmar("Se cambiarán el nombre, el propósito y el producto que ya tiene por los de esta idea.", "Usar esta idea"))) return;
    P.titulo = x.titulo; P.proposito = x.proposito; P.producto = x.producto; P.pr.el = i; pinta(); const t = $("#pT"); if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
    toast("<b>Idea elegida.</b> Ajuste lo que quiera y toque «Crear la planeación».", 4000); }); }
async function prPedir(g, P, d, pinta) { tlamiEspera("Pensando tres proyectos distintos para el contenido y los PDA que eligió.");
  const mios = D.planes.filter(p => p.gid === g.id).sort((a, b) => String(b.ini).localeCompare(String(a.ini))), k = prClave(P, d), ya = ((P.pr && P.pr.k === k && P.pr.vistos) || []);
  const q = { modo: "proyectos", grados: g.grados, nivel: nivelTxt(g), disciplina: d.disc || "", campo: d.campo, metodo: (METODOS[P.metodo || d.met] || {}).n || "", escenario: ESCENARIOS[P.escenario] || "", ejes: P.ejes.join(", "), n: P.n, min: P.min,
    contenidos: d.contenidos, pdas: d.pdas, idea: prSinNombres(g, P.prI || ""), evitar: ya.concat(mios.slice(0, 12).map(p => p.titulo)).slice(-30).join(" | "), contexto: g.lectura && P.ctx !== false ? g.lectura.sint : "" };
  if (typeof perfAplica !== "function" || !perfAplica(g)) { const N = mios.filter(prAnoto).slice(0, 4).map(p => `«${prCorta(p.titulo, 70)}» (${prNota(g, p)})`).join("; "); if (N) q.perfil = "Proyectos recientes: " + N; }
  try { const j = await aulaPost("aulaIA", q, 110000), l = ((j.r || {}).proyectos || []).filter(x => x && x.titulo); if (!l.length) throw new Error("Tlami no pudo terminar las ideas. Intente de nuevo.");
    const ant = P.pr && P.pr.el != null ? P.pr.l[P.pr.el] : null;
    if (ant) ["titulo", "proposito", "producto"].forEach(c => { if (P[c].trim() === ant[c]) P[c] = ""; });   // la idea anterior ya no está a la vista
    P.pr = { k, l, el: null, vistos: ya.concat(l.map(x => x.titulo)) }; cerrarDlg(); pinta(); const c = $(".pr-l"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); }
  catch (e) { tlamiError(e); } }
/* al crear: la idea acompaña a la planeación solo si el docente conservó algo de ella */
function prAlCrear(P, p) { const R = P.pr, x = R && R.el != null ? R.l[R.el] : null; if (!x || P.guia) return; if (!["titulo", "proposito", "producto"].some(k => p[k] && p[k] === x[k])) return;
  p.contexto = x.problema; p.idea = [x.problema, (x.actividades || []).length ? "Actividades: " + x.actividades.join("; ") : ""].filter(Boolean).join(" ").slice(0, 900); }

/* ---------- 2. cierre del proyecto ---------- */
function prCierreHTML(p) { const c = p.cierre, dadas = p.sesiones.filter(s => s.hecho).length;
  if (prAnoto(p)) { const b = prUne(c.bien, c.txtB), m = prUne(c.cambio, c.txtC); return `<section class="card mt pr-hecho" id="prFin"><h3>${ic("check", 18)} Lo que aprendió de este proyecto</h3>${b ? `<p><b>Funcionó:</b> ${esc(b)}</p>` : ""}${m ? `<p><b>Cambiaría:</b> ${esc(m)}</p>` : ""}<p class="small muted">Tlami lo toma en cuenta en sus siguientes proyectos.</p><div class="fila mt"><button class="btn s" id="prEd">${ic("lapiz", 16)} Cambiar</button><button class="btn s p" id="prSig">Planear el siguiente</button></div></section>`; }
  if (prFin(p) && !(c && c.no)) return `<section class="card mt" id="prFin"><h3>Terminó este proyecto</h3><p>¿Qué le funcionó y qué cambiaría? Le toma un minuto, y Tlami lo toma en cuenta en los siguientes.</p><div class="fila mt"><button class="btn p" id="prEd">${ic("lapiz", 16)} Anotarlo</button><button class="btn" id="prNo">Ahora no</button></div></section>`;
  return dadas ? `<p class="mt" id="prFin"><button class="lnk2" id="prEd" style="min-height:44px;border:0;background:none;color:var(--anil);text-decoration:underline;font:inherit;font-weight:700;cursor:pointer">Anotar qué funcionó en este proyecto</button></p>` : ""; }
function prCierre(p) { const g = grDe(p.gid) || {}, c = p.cierre || {}, B = new Set(c.bien || []), M = new Set(c.cambio || []);
  const ch = (L, S, k) => `<div class="chips pr-ch">${L.map(x => `<button type="button" class="chip" data-${k}="${esc(x)}" aria-pressed="${S.has(x)}">${esc(x)}</button>`).join("")}</div>`;
  dlg(`<h3>Cierre · ${esc(p.titulo)}</h3><p class="small muted mb">Toque lo que aplique o escríbalo. Solo usted lo ve: no se imprime ni se comparte en las visitas.</p>
   <p><b>¿Qué le funcionó?</b></p>${ch(PR_BIEN, B, "pb")}<textarea id="prB" class="area mt" style="min-height:70px" aria-label="Qué funcionó" placeholder="Ej.: entrevistar a los abuelos; todos querían participar">${esc(c.txtB || "")}</textarea>
   <p class="mt"><b>¿Qué cambiaría?</b></p>${ch(PR_CAMBIO, M, "pm")}<textarea id="prM" class="area mt" style="min-height:70px" aria-label="Qué cambiaría" placeholder="Ej.: dar una sesión más para terminar el folleto">${esc(c.txtC || "")}</textarea>
   <p class="small muted mt">Para usarlo, a la inteligencia artificial se le manda solo un resumen, sin los nombres de su lista.</p>
   <div class="fila fin mt"><button class="btn" id="prX">Cancelar</button><button class="btn p" id="prOk">${ic("check", 16)} Guardar</button></div>`, v => {
    [["pb", B], ["pm", M]].forEach(([k, S]) => v.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { const x = b.dataset[k]; S.has(x) ? S.delete(x) : S.add(x); b.setAttribute("aria-pressed", S.has(x)); }));
    v.querySelector("#prX").onclick = cerrarDlg;
    v.querySelector("#prOk").onclick = () => { const n = { bien: [...B], cambio: [...M], txtB: val("prB").trim().slice(0, 500), txtC: val("prM").trim().slice(0, 500), f: hoy() }; const antes = prAnoto(p); if (!prUne(n.bien, n.txtB) && !prUne(n.cambio, n.txtC)) { if (!antes) return toast("Toque al menos una opción o escriba algo."); delete p.cierre; } else p.cierre = n;
      guardar(); cerrarDlg(); re(); toast(p.cierre ? "<b>Guardado.</b> Tlami lo tomará en cuenta en su siguiente proyecto." : "Se quitó la nota."); }; }); }
const _prPlan = ENLAZAR.plan; ENLAZAR.plan = () => { _prPlan && _prPlan(); const p = plDe(S.id), c = p && $("#app main section.card"); if (!c) return;
  /* si al crearla la IA no estaba disponible, la idea se puede desarrollar después */
  if (p.idea && !p.sesiones.some(s => s.ia)) { c.insertAdjacentHTML("afterend", `<section class="card mt"><p><b>La idea que eligió está guardada.</b> Falta que Tlami la desarrolle en cada sesión.</p><button class="btn tlami-b mt" id="prDes">${ic("chispa", 16)} Desarrollar las sesiones</button></section>`);
    $("#prDes").onclick = async () => { if (p.sesiones.some(x => x.inicio.txt || x.cierre.txt) && !(await confirmar("Lo que usted escribió en las sesiones se reemplaza por la propuesta de Tlami.", "Desarrollar"))) return; if (await contextualizar(p, grDe(p.gid))) { re(); toast("<b>Listo.</b> Revise y ajuste cada sesión."); } }; }
  const h = prCierreHTML(p); if (!h) return;
  const alto = prAnoto(p) || prFin(p) && !(p.cierre && p.cierre.no), ult = [...document.querySelectorAll("#app main section.ses")].pop(); (alto || !ult ? c : ult).insertAdjacentHTML("afterend", h);
  $("#prEd") && ($("#prEd").onclick = () => prCierre(p)); $("#prNo") && ($("#prNo").onclick = () => { p.cierre = { no: hoy() }; guardar(); re(); }); $("#prSig") && ($("#prSig").onclick = () => { const g = grDe(p.gid); typeof lecRecordar === "function" ? lecRecordar(g, () => ir("planNueva")) : ir("planNueva"); }); };
const _prPlanes = ENLAZAR.planes; ENLAZAR.planes = () => { _prPlanes && _prPlanes(); $$("[data-p]").forEach(b => { const p = plDe(b.dataset.p), s = b.querySelector("small"); if (p && s && prFin(p) && !p.cierre) s.insertAdjacentHTML("afterend", `<small style="color:var(--maiz-d);font-weight:700">Terminado · anote qué le funcionó</small>`); }); };

/* ---------- ejemplo para la demostración ---------- */
const _prDemo = demoPost; demoPost = async function (a, d) { if (!(a === "aulaIA" && d && d.modo === "proyectos")) return _prDemo.apply(this, arguments); await new Promise(r => setTimeout(r, 900));
  const L = [{ titulo: "El agua que llega a nuestra casa", problema: "En temporada de calor el agua escasea y no siempre sabemos de dónde viene ni cómo cuidarla.", actividades: ["Entrevistar a sus familias sobre cómo guardan el agua", "Trazar el recorrido del agua hasta su casa", "Preparar consejos para la comunidad"], proposito: "Que investiguen el recorrido del agua en su comunidad y comuniquen acciones para cuidarla.", producto: "Folleto para las familias", porque: "Parte de una situación que el grupo vive." },
    { titulo: "Los oficios de mi comunidad", problema: "Conocemos a quienes trabajan en el campo, el mar y los talleres, pero pocas veces les preguntamos qué saben hacer.", actividades: ["Invitar a una persona a contar su oficio", "Escribir preguntas y ordenar las respuestas", "Montar una exposición con dibujos y textos"], proposito: "Que reconozcan los saberes de su comunidad y los compartan por escrito y en voz alta.", producto: "Exposición «Manos que trabajan»", porque: "Aprovecha que el grupo es participativo." },
    { titulo: "Detectives del patio", problema: "En el patio pasan muchas cosas que no observamos: plantas, insectos, basura y juegos.", actividades: ["Recorrer el patio y registrar lo que ven", "Comparar registros por equipo", "Proponer una mejora y ponerla en marcha"], proposito: "Que observen, registren y propongan una mejora para su escuela.", producto: "Mapa ilustrado del patio con propuestas", porque: "Es práctico y se hace con material sencillo." }];
  return { r: { proyectos: String(d.evitar || "").includes(L[0].titulo) ? L.map(x => Object.assign({}, x, { titulo: x.titulo + " · otra idea" })) : L } }; };
