/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Mis documentos base: lectura de la realidad, programa analítico, planeaciones y PMC del docente.
   Lo que compartió en su visita a distancia (Tequio) llega a SU espacio con su enlace personal; también puede subirlos aquí.
   Tlami los lee una vez y guarda una síntesis en el grupo (g.lectura y g.docs: viaja en el respaldo); con ella contextualiza lo que prepara.
   Va en un solo sentido: lo que el docente haga aquí no se manda a Tequio, a la Dirección ni a la Supervisión. */
"use strict";
const DOC_T = { lectura: ["Lectura de la realidad", "Su grupo, las familias y la comunidad: de aquí salen los problemas y los ejemplos.", ["lectura"]],
  analitico: ["Programa analítico", "Las problemáticas priorizadas y los contenidos contextualizados de su escuela.", ["analitico"]],
  planeacion: ["Planeaciones", "Su forma de planear: Tlami la respeta, sin repetir los temas que ya trabajó.", ["plan1", "plan2"]] };
const DOC_MOD = ["proyectos", "sesion", "contexto", "guia", "dinamica", "examen"];
const DOC_OCUPA = {};
const docAplica = g => !!g && !APP_PRE && !APP_ESP && !esSec(g) && !esPre(g);
const docLlave = g => "aula-vis-" + [String(g.cct || "").toUpperCase(), nrm(g.turno)].join("|");
const docVis = g => { if (!docAplica(g)) return null; if (DEMO) return docDemo(); const c = g.cct && LS(docLlave(g)); return c && c.r || null; };
const docArch = (g, q) => { const v = docVis(g); return v ? [].concat(...DOC_T[q][2].map(k => (v.docs || {})[k] || [])) : []; };
const docTiene = (g, q) => q === "lectura" ? !!(g.lectura && g.lectura.sint) : !!((g.docs || {})[q] || {}).sint;
const docPend = g => docAplica(g) ? Object.keys(DOC_T).filter(q => docArch(g, q).length && !docTiene(g, q)) : [];
const docUsa = g => !!g && g.docIA !== false;
const docLista = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];
const docNom = q => ({ lectura: "su lectura de la realidad", analitico: "su programa analítico", planeacion: "sus planeaciones" })[q];
/* se consulta una vez al día al abrir la app, y al entrar a la página */
async function docCargar(g, forzar) { if (DEMO || !docAplica(g) || !g.cct || navigator.onLine === false) return false;
  const k = docLlave(g), c = LS(k); if (DOC_OCUPA[k] || (!forzar && c && c.f === hoy())) return false; DOC_OCUPA[k] = 1;
  try { const j = await aulaPost("aulaVisita", { cct: g.cct, turno: g.turno || "" }, 60000), r = { docs: j.docs || {}, pmc: j.pmc || [], leidos: j.leidos || {} }, cambio = JSON.stringify((c || {}).r || null) !== JSON.stringify(r);
    try { localStorage.setItem(k, JSON.stringify({ f: hoy(), r })); } catch (e) {} return cambio; }
  catch (e) { if (forzar) throw e; return false; } finally { delete DOC_OCUPA[k]; } }

/* Lo que Tlami leyó de noche en el servidor se guarda solo en el grupo, si el docente no tiene ya ese documento ni lo quitó antes */
function docAdoptar(g) { const v = docVis(g), L = v && v.leidos, n = []; if (!L || DEMO) return n;
  Object.keys(DOC_T).forEach(q => { const x = L[q]; if (!x || !x.r || !x.r.sintesis || docTiene(g, q) || (g.docNo || {})[q] === x.huella) return;
    if (!(x.grados || []).some(y => g.grados.includes(+y))) return;   // se leyó para otro grado: lo lee desde la app
    docGuardar(g, q, x.r, docArch(g, q).map(a => a.n), "visita"); n.push(q); });
  if (n.length) { D.cfg.docNuevo = Object.assign({}, D.cfg.docNuevo, { [g.id]: [...new Set([...((D.cfg.docNuevo || {})[g.id] || []), ...n])] }); guardar(); } return n; }

/* ---------- lo que se le manda a Tlami ---------- */
const docPmc = g => ((g.docs || {}).pmc || []).length ? g.docs.pmc : ((docVis(g) || {}).pmc || []);
function docPrograma(g, campo) { if (!docAplica(g) || !docUsa(g)) return ""; const a = (g.docs || {}).analitico, pm = docPmc(g), L = [];
  if (a && a.sint) { const c = CAMPOS.find(x => nrm(x) === nrm(campo)); if (c && (a.campos || {})[c]) L.push(`Previsto en ${c}: ${a.campos[c]}`); L.push(a.sint.slice(0, 1300)); }
  const es = typeof anaTexto === "function" ? anaTexto(g, campo, a && a.sint ? 900 : 1800) : ""; if (es) L.push("Programa analítico de la escuela. " + es);   // analitico.js
  if (pm.length) L.push("Acciones del PMC: " + pm.join("; ")); return L.join("\n").slice(0, 2200); }
function docEstilo(g) { const p = docAplica(g) && docUsa(g) && (g.docs || {}).planeacion; return p && p.sint ? (p.sint.slice(0, 700) + ((p.temas || []).length ? " Ya trabajó: " + p.temas.join("; ") + "." : "")).slice(0, 900) : ""; }
const docHayIA = (g, campo) => !!(docPrograma(g, campo) || docEstilo(g));
/* aulaPost (aula.js) llama a esto */
function docParaIA(d) { const g = gAct(); if (!d || !DOC_MOD.includes(d.modo) || !docAplica(g) || d.programa != null) return null;
  const c = CAMPOS.find(x => nrm(x) === nrm(d.campo || d.area || "")) || "", programa = docPrograma(g, c), estilo = d.modo === "examen" || d.modo === "dinamica" ? "" : docEstilo(g);
  return programa || estilo ? { programa, estilo } : null; }

/* ---------- guardar lo que Tlami leyó ---------- */
function docGuardar(g, q, r, nombres, de) { const x = { sint: String(r.sintesis || "").trim(), nombres, fecha: hoy(), de };
  if (q === "lectura") g.lectura = Object.assign(x, { problemas: r.problemas || [] });
  else { g.docs = g.docs || {}; g.docs[q] = Object.assign(x, q === "analitico" ? { campos: r.campos || {} } : { temas: r.temas || [] }); }
  if (de === "visita" && (docVis(g).pmc || []).length) { g.docs = g.docs || {}; g.docs.pmc = docVis(g).pmc.slice(); } guardar(); }
async function docPreparar(g, cuales, listo) { const bien = [], mal = [], fuera = []; let i = 0;
  for (const q of cuales) { i++; tlamiEspera(`Leyendo ${docNom(q)}${cuales.length > 1 ? ` (${i} de ${cuales.length})` : ""}. Puede tardar un minuto; no cierre la app.`);
    try { const j = await aulaPost("aulaVisitaLeer", { que: q, cct: g.cct, turno: g.turno || "", grados: g.grados, nivel: nivelTxt(g) }, 240000); if (!j.r || !j.r.sintesis) throw new Error("No llegó la síntesis.");
      docGuardar(g, q, j.r, docArch(g, q).map(a => a.n), "visita"); bien.push(q); (j.fuera || []).forEach(n => fuera.push(n)); }
    catch (e) { mal.push([q, e.message]); } }
  cerrarDlg(); listo && listo();
  if (!mal.length && !fuera.length) return toast(`<b>Listo.</b> Tlami ya conoce ${docLista(bien.map(docNom))}. Sus planeaciones partirán de ahí.`, 5500);
  dlg(`<h3>${bien.length ? "Quedó una parte" : "No se pudieron leer ahora"}</h3>${bien.length ? `<p class="small">Tlami ya conoce ${docLista(bien.map(docNom))}.</p>` : ""}${mal.map(([q, m]) => `<p class="small mt"><b>${DOC_T[q][0]}:</b> ${esc(m)}</p>`).join("")}${fuera.length ? `<p class="small mt">No se pudo leer: ${esc(fuera.join(", "))}. Si es importante, súbalo aquí en PDF, Word o fotos.</p>` : ""}${mal.length ? `<p class="small muted mt">Puede intentarlo de nuevo en unos minutos desde «Mis documentos base».</p>` : ""}<div class="fila fin mt"><button class="btn p" id="dcE">Entendido</button></div>`, v => v.querySelector("#dcE").onclick = cerrarDlg); }
async function docSubir(g, q, files, listo) { if (q === "lectura") return lecSubir(g, files, listo); let L; try { L = await lecLeer(files); } catch (e) { return tlamiError(e); }
  if (!L.archivos.length && L.texto.replace(/\s/g, "").length < 40) return tlamiError(new Error("El documento no tiene texto que se pueda leer."));
  tlamiEspera(`Leyendo ${docNom(q)}. Puede tardar un minuto; no cierre la app.`);
  try { const j = await aulaPost("aulaIA", { modo: q, grados: g.grados, nivel: nivelTxt(g), archivos: L.archivos, texto: L.texto }, 240000); docGuardar(g, q, j.r || {}, L.nombres, "subida"); cerrarDlg(); toast(`<b>${DOC_T[q][0]} · listo.</b> Tlami lo tomará en cuenta al planear.`, 4500); listo && listo(); }
  catch (e) { cerrarDlg(); tlamiError(e); } }

/* ---------- inicio ---------- */
function docTarjeta(g) { const N = docAplica(g) ? (D.cfg.docNuevo || {})[g.id] || [] : [];
  if (N.length) return `<section class="card mt" id="docT" style="border-left:5px solid #1E8E5A"><h3>${ic("check", 18)} Tlami ya conoce sus documentos</h3><p class="small">Leyó <b>${docLista(N.map(docNom))}</b> de su visita a distancia. Sus planeaciones nuevas saldrán contextualizadas. Dele un vistazo al resumen: puede corregirlo.</p>
   <div class="fila mt"><button class="btn s p" id="docV">Revisar el resumen</button><button class="btn s" id="docOk">Entendido</button></div></section>`;
  const P = docPend(g); if (!P.length || ((D.cfg.docLuego || {})[g.id] || "") > hoy()) return "";
  return `<section class="card mt" id="docT" style="border-left:5px solid #1E8E5A"><h3>${ic("doc", 18)} Sus documentos ya están en su espacio</h3>
   <p class="small">De su visita a distancia llegaron <b>${docLista(P.map(docNom))}</b>. Tlami los va leyendo por las noches para contextualizar sus planeaciones. Si los necesita ya, puede leerlos en este momento.</p>
   <div class="fila mt"><button class="btn s p" id="docP">${ic("chispa", 16)} Leerlos ahora</button><button class="btn s" id="docV">Ver mis documentos</button><button class="btn s" id="docL">Después</button></div></section>`; }
function docEnlazarInicio() { const g = gAct(); if (!docAplica(g)) return; const visto = () => { if ((D.cfg.docNuevo || {})[g.id]) { delete D.cfg.docNuevo[g.id]; guardar(); } };
  $("#docOk") && ($("#docOk").onclick = () => { visto(); re(); });
  $("#docP") && ($("#docP").onclick = () => docPreparar(g, docPend(g), re)); $("#docV") && ($("#docV").onclick = () => { visto(); ir("documentos"); });
  $("#docL") && ($("#docL").onclick = () => { const d = new Date(); d.setDate(d.getDate() + 7); D.cfg.docLuego = Object.assign({}, D.cfg.docLuego, { [g.id]: iso(d) }); guardar(); re(); toast("Se lo recordamos en una semana. Están en «Mis documentos base»."); });
  if (!DEMO && ACCESO_OK) docCargar(g).then(c => { const n = docAdoptar(g); if ((c || n.length) && S.v === "inicio" && !$("#velo") && gAct() === g) re(); }); }
const docPuerta = g => { if (!docAplica(g)) return ""; const n = Object.keys(DOC_T).filter(q => docTiene(g, q)).length;
  return `<button class="puerta" data-v="documentos" style="--c:#1E8E5A;--c-s:#DDF1E6"><span class="ic">${ic("doc")}</span><b>Mis documentos base</b><span>${n ? `${n} de 3 listos · ` : ""}Lectura de la realidad, programa analítico y planeaciones</span></button>`; };

/* ---------- la página ---------- */
VISTAS.documentos = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const cab = barra(esc(grNom(g)), "Mis documentos base", DEMO || !g.cct ? "" : `<button class="btn s" id="dcA">Actualizar</button>`);
  if (!docAplica(g)) return cab + `<main class="wrap"><div class="vacio mt">Este apartado es para grupos de primaria.</div></main>`;
  const P = docPend(g), pm = docPmc(g);
  return cab + `<main class="wrap"><p class="small mt">Son el punto de partida de lo que Tlami le prepara. Con ellos, sus planeaciones salen ligadas a su grupo y a su escuela.</p>
   ${P.length ? `<section class="card mt" style="border-left:5px solid #1E8E5A"><h3>Llegaron de su visita a distancia</h3><p class="small">${docLista(P.map(docNom)).replace(/^./, c => c.toUpperCase())}. Tlami los va leyendo por las noches; si los necesita ya, léalos ahora.</p><div class="fila mt"><button class="btn p" id="dcP">${ic("chispa", 16)} Leerlos ahora</button></div></section>` : ""}
   ${Object.keys(DOC_T).map(q => { const x = q === "lectura" ? g.lectura : (g.docs || {})[q], ok = docTiene(g, q), A = docArch(g, q);
     return `<section class="card mt"><div class="fila" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${DOC_T[q][0]}</h3><span class="tag ${ok ? "" : "g"}">${ok ? "Listo para usar" : A.length ? "Por leer" : "Sin documento"}</span></div><p class="small muted" style="margin-top:4px">${DOC_T[q][1]}</p>
      ${ok ? `<p class="small mt" style="white-space:pre-line;max-height:7.6em;overflow:hidden">${esc(x.sint)}</p>` : ""}
      ${A.length ? `<p class="small mt"><b>En su visita a distancia:</b></p><div class="lista">${A.map(a => `<button class="it btnit" data-df="${esc(a.id)}"><span class="tx">${esc(a.n)}</span>${ic("sig", 16)}</button>`).join("")}</div>` : ""}
      <div class="fila mt">${ok ? `<button class="btn s" data-dv="${q}">Ver o corregir</button>` : ""}${A.length && (ok || P.length > 1) ? `<button class="btn s" data-dr="${q}">${ok ? "Leer de nuevo la de mi visita" : "Leer solo este"}</button>`.replace("la de mi visita", q === "analitico" ? "el de mi visita" : q === "planeacion" ? "las de mi visita" : "la de mi visita") : ""}<label class="btn s" style="cursor:pointer">${ic("bajar", 16)} ${ok || A.length ? "Subir otro" : "Subir"}<input type="file" data-ds="${q}" multiple accept=".pdf,.docx,image/*" hidden></label>${q === "lectura" && !ok ? `<button class="btn s" id="dcE">${ic("lapiz", 16)} Escribirla aquí</button>` : ""}${ok ? `<button class="btn s r" data-dq="${q}">Quitar</button>` : ""}</div></section>`; }).join("")}
   ${pm.length ? `<section class="card mt"><h3>Próximas acciones del PMC</h3><p class="small muted">Las que escribió en su visita a distancia.</p><ul class="small">${pm.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
   <section class="card mt"><h3>Tlami y sus documentos</h3><label class="rev-chk"><input type="checkbox" id="dcU" ${docUsa(g) ? "checked" : ""}> Que Tlami tome en cuenta el programa analítico, las planeaciones y el PMC</label>
    <p class="small muted mt">Solo usted ve esta página. Si corrige o quita algo aquí, su visita a distancia no cambia, y nada de lo que haga aquí se envía a su dirección ni a la Supervisión. Si sube documentos, procure que no lleven nombres de alumnos.</p></section></main>`; };
ENLAZAR.documentos = () => { const g = gAct(); if (!docAplica(g)) return;
  const act = async f => { try { const c = await docCargar(g, f); docAdoptar(g); if (S.v === "documentos" && !$("#velo") && (c || f)) re(); if (f) toast("Documentos actualizados."); } catch (e) { toast(esc(e.message), 5000); } };
  $("#dcA") && ($("#dcA").onclick = () => act(true)); if (!DEMO) act(false);
  $("#dcP") && ($("#dcP").onclick = () => docPreparar(g, docPend(g), re)); $("#dcE") && ($("#dcE").onclick = () => lecGuiada(g, re));
  $("#dcU").onchange = e => { g.docIA = e.target.checked; guardar(); toast(g.docIA ? "Tlami los tomará en cuenta." : "Tlami ya no usará esos documentos."); };
  $$("[data-ds]").forEach(f => f.onchange = () => { const L = [...f.files]; f.value = ""; if (L.length) docSubir(g, f.dataset.ds, L, re); });
  $$("[data-dr]").forEach(b => b.onclick = async () => { const q = b.dataset.dr; if (docTiene(g, q) && !(await confirmar("Se reemplazará la síntesis que tiene guardada, incluidas sus correcciones.", "Reemplazar"))) return; docPreparar(g, [q], re); });
  $$("[data-dq]").forEach(b => b.onclick = async () => { const q = b.dataset.dq; if (!(await confirmar("Tlami dejará de tomarlo en cuenta. Sus planeaciones ya hechas no cambian.", "Quitar"))) return; { const x = ((docVis(g) || {}).leidos || {})[q]; if (x) g.docNo = Object.assign({}, g.docNo, { [q]: x.huella }); } if (q === "lectura") delete g.lectura; else delete g.docs[q]; guardar(); re(); });
  $$("[data-dv]").forEach(b => b.onclick = () => b.dataset.dv === "lectura" ? lecVer(g, re) : docVer(g, b.dataset.dv));
  $$("[data-df]").forEach(b => b.onclick = () => docAbrir(g, b.dataset.df)); };
function docVer(g, q) { const x = g.docs[q], C = Object.entries(x.campos || {});
  dlg(`<h3>${DOC_T[q][0]}</h3><p class="small muted">Es la síntesis que usa Tlami; puede corregirla o completarla.</p><textarea id="dvT" class="area mt" style="min-height:220px">${esc(x.sint)}</textarea>
   ${C.length ? `<p class="small mt"><b>Por campo formativo</b></p>${C.map(([c, t], i) => `<label class="campo"><span>${esc(c)}</span><textarea class="area" data-vc="${i}" style="min-height:70px">${esc(t)}</textarea></label>`).join("")}` : ""}
   ${(x.temas || []).length ? `<p class="small mt"><b>Temas que ya trabajó:</b> ${esc(x.temas.join("; "))}</p>` : ""}
   <div class="fila fin mt"><button class="btn" id="dvX">Cerrar</button><button class="btn p" id="dvOk">${ic("check", 16)} Guardar</button></div>`, v => { v.querySelector("#dvX").onclick = cerrarDlg;
    v.querySelector("#dvOk").onclick = () => { const t = val("dvT").trim(); if (t.length < 20) return toast("Escriba al menos unas líneas o quite el documento."); x.sint = t.slice(0, 4000); v.querySelectorAll("[data-vc]").forEach(a => { x.campos[C[+a.dataset.vc][0]] = a.value.trim().slice(0, 800); }); guardar(); cerrarDlg(); re(); toast("Guardado."); }; }); }
async function docAbrir(g, fid) { if (DEMO) return toast("En la demostración los archivos son de ejemplo."); tlamiEspera("Abriendo su archivo.");
  try { const j = await aulaPost("aulaVisitaArchivo", { cct: g.cct, turno: g.turno || "", fid }, 120000), b = Uint8Array.from(atob(j.datos), c => c.charCodeAt(0)), u = URL.createObjectURL(new Blob([b], { type: j.tipo })), img = /^image\/(jpeg|png|webp)/.test(j.tipo);
    dlg(`<h3 style="overflow-wrap:anywhere">${esc(j.nombre)}</h3>${img ? `<img src="${u}" alt="" style="max-width:100%;border-radius:10px">` : `<p class="small">Su archivo está listo.</p>`}<div class="fila fin mt"><button class="btn" id="daX">Cerrar</button><a class="btn p" style="text-decoration:none" href="${u}" download="${esc(j.nombre)}">${ic("bajar", 16)} Descargar</a></div>`, v => v.querySelector("#daX").onclick = cerrarDlg); setTimeout(() => URL.revokeObjectURL(u), 600000); }
  catch (e) { cerrarDlg(); toast(esc(e.message), 5000); } }

/* ---------- ejemplo para la demostración y la capacitación (datos ficticios) ---------- */
const docDemo = () => ({ docs: { lectura: [{ id: "d1", n: "Lectura de la realidad (ejemplo).pdf" }], analitico: [{ id: "d2", n: "Programa analítico (ejemplo).docx" }], plan1: [{ id: "d3", n: "Planeación del cuidado del agua (ejemplo).pdf" }], plan2: [{ id: "d4", n: "Planeación de leyendas (ejemplo).pdf" }] }, pmc: ["Lectura en voz alta 15 minutos diarios", "Retos de cálculo mental tres veces por semana", "Reunión bimestral con familias sobre asistencia"] });
const _docDemoPost = demoPost; demoPost = async function (a, d) { if (a !== "aulaVisitaLeer" && !(a === "aulaIA" && (d.modo === "analitico" || d.modo === "planeacion"))) return _docDemoPost(a, d);
  const q = d.que || d.modo; if (q === "lectura") return _docDemoPost("aulaIA", Object.assign({}, d, { modo: "lectura" })); await new Promise(r => setTimeout(r, 700));
  return { fuera: [], r: q === "analitico" ? { sintesis: "- Problemáticas priorizadas: comprensión lectora, cálculo mental e inasistencia en temporada de cosecha.\n- Acuerdo del colectivo: proyectos comunitarios ligados al campo y al cuidado del agua.\n- Estrategias: trabajo en equipo, tutoría entre pares, lectura diaria.\n- Evaluación formativa con listas de cotejo y portafolio.", campos: { "Lenguajes": "Primer y segundo periodo: narraciones de la comunidad, entrevistas a familias y cartel informativo.", "Saberes y pensamiento científico": "Operaciones con situaciones de compra y venta; cuidado del agua.", "Ética, naturaleza y sociedades": "El trabajo agrícola y el medio ambiente del valle.", "De lo humano y lo comunitario": "Acuerdos de convivencia y alimentación saludable." } }
    : { sintesis: "- Sesiones de 50 minutos con inicio, desarrollo y cierre.\n- Abre con una pregunta y lectura breve en voz alta.\n- Trabaja en equipos mixtos y usa material reciclado.\n- Evalúa con lista de cotejo y revisión entre compañeros.", temas: ["El cuidado del agua", "Leyendas de la comunidad"] } }; };
