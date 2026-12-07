/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Herramientas de Tlami: cuatro herramientas que cada docente usa por su cuenta, tomadas de plataformas
   educativas de otros países y adaptadas a nuestras escuelas (poca señal, alumnos sin aparatos, multigrado):
   · Lecturas a la medida (como Diffit): la misma lectura en tres niveles de dificultad, con vocabulario y preguntas.
   · Calificar con una foto (como Brisk o MagicSchool): Tlami lee el examen contestado y propone los puntos; el docente confirma.
     Vive en Exámenes › Calificar (examenes.js llama a hrFotoBoton, hrFotoResumen y hrFotoEnlazar).
   · Portafolio del alumno (como Seesaw): fotos de los trabajos por alumno y la carpeta impresa para la familia.
   · Retos de matemáticas por WhatsApp (como Rori, en Ghana): una microlección diaria que el docente manda a las familias.
   La primera vez que el docente abre cada herramienta aparece una breve descripción de lo que hace.
   Todo se guarda solo en el dispositivo del docente; las fotos de exámenes no se guardan en ningún lado. */
"use strict";
const HR = {
  lec: { n: "Lecturas a la medida", ic: "libro", c: "#1F6F8B", s: "#DCEEF3", v: "lecturas",
    corto: "La misma lectura en tres niveles de dificultad, lista para imprimir.",
    desc: "Escriba un tema y Tlami le arma <b>una lectura en tres versiones</b>: «Apoyo», para quien aún lee con dificultad; «En el grado», y «Reto», para quien lee con facilidad. Las tres cuentan lo mismo, así que todo el grupo lee el mismo tema, cada quien a su nivel, y al final platican juntos. Trae vocabulario y preguntas con sus respuestas. Muy útil en multigrado." },
  foto: { n: "Calificar con una foto", ic: "camara", c: "#A94C2A", s: "#F7E3D8", v: "examenes",
    corto: "Tlami lee el examen contestado y propone la calificación.",
    desc: "Al calificar un examen hecho en la app, tómele foto a la hoja contestada del alumno. <b>Tlami lee sus respuestas</b>, las compara con la clave y marca cuáles están bien y cuáles mal; lo que no alcanza a leer se lo señala para que usted lo revise. Usted confirma, corrige lo que haga falta y guarda. La foto no se guarda en ningún lado." },
  port: { n: "Portafolio del alumno", ic: "grupo", c: "#1B7560", s: "#DBEFE8", v: "portafolio",
    corto: "Fotos de los trabajos de cada alumno y su carpeta para la familia.",
    desc: "Tómele foto a un trabajo y asígnelo a uno o varios alumnos, con su campo formativo y una nota. Así junta <b>la historia de aprendizaje de cada alumno</b> durante el ciclo: compare su primer trabajo con el más reciente y, para la entrega de boletas o una entrevista, imprima su carpeta para la familia. Todo se queda en su celular." },
  ret: { n: "Retos de matemáticas por WhatsApp", ic: "chispa", c: "#6B3F7A", s: "#EEE3F2", v: "retos",
    corto: "Una lección corta por día para practicar en casa.",
    desc: "Elija un tema y Tlami prepara <b>de 3 a 5 retos, uno por día</b>: una explicación corta, un ejemplo resuelto y tres problemas. Usted los manda por WhatsApp al grupo de familias, uno cada día, y al día siguiente van las respuestas del anterior. Son unos 15 minutos de práctica en casa con el celular de la familia." }
};
const HR_ORD = ["lec", "foto", "port", "ret"];
const hrVistos = () => (D.hrVistos = D.hrVistos || {});
const hrNuevo = k => !hrVistos()[k];
function hrVisto(k) { if (!hrVistos()[k]) { hrVistos()[k] = hoy(); guardar(); } }
const hrNivel = g => esSec(g) ? "secundaria" : "primaria";
const hrLugar = g => typeof cuLugar === "function" ? cuLugar(g) : "";
const hrMaestro = () => typeof cuMaestro === "function" ? cuMaestro() : "";
const hrAplica = g => !APP_PRE && !APP_ESP && !(g && esPre(g));

/* ---------- la descripción breve de la primera vez ---------- */
function hrIntro(k) { if (!hrNuevo(k)) return ""; const h = HR[k];
  return `<section class="card mt" style="border:2px solid ${h.c};background:${h.s}"><p class="small" style="font-weight:700;color:${h.c};margin:0 0 4px">${ic("chispa", 14)} Herramienta nueva</p><h3 style="margin:0 0 6px">${esc(h.n)}</h3><p class="small">${h.desc}</p><div class="fila fin mt"><button class="btn s p" data-hrok="${k}">Entendido</button></div></section>`; }
function hrIntroEnlazar() { $$("[data-hrok]").forEach(b => b.onclick = () => { hrVisto(b.dataset.hrok); re(); }); }

/* ---------- la puerta en el inicio y la lista de herramientas ---------- */
function hrPuerta(g) { if (!hrAplica(g)) return ""; const n = HR_ORD.filter(hrNuevo).length;
  return `<button class="puerta" data-v="herramientasT" style="--c:#3B3FA0;--c-s:#E8E8F7"><span class="ic">${ic("chispa")}</span><b>Herramientas de Tlami${n ? ` <span class="tag m" style="font-size:12px;vertical-align:2px">${n} ${n === 1 ? "nueva" : "nuevas"}</span>` : ""}</b><span>Lecturas a la medida, calificar con foto, portafolio del alumno y retos de matemáticas por WhatsApp</span></button>`; }
VISTAS.herramientasT = () => barra("Su aula", "Herramientas de Tlami") + `<main class="wrap">
  <p class="small muted mt">Herramientas que usan docentes en otros países, adaptadas a nuestras escuelas: funcionan con su celular, sin que los alumnos necesiten aparatos.</p>
  <div class="lista mt">${HR_ORD.map(k => { const h = HR[k], nu = hrNuevo(k); return `<button class="it btnit" data-hr="${k}" style="align-items:flex-start${nu ? `;border:2px solid ${h.c}` : ""}"><span class="av" style="background:${h.s};color:${h.c}">${ic(h.ic, 18)}</span><span class="tx"><b>${esc(h.n)}${nu ? ` <span class="tag m">Nueva</span>` : ""}</b><small>${nu ? h.desc.replace(/<\/?b>/g, "") : esc(h.corto)}</small></span>${ic("sig", 18)}</button>`; }).join("")}</div>
  <p class="small muted mt">${ic("check", 14)} Lo que haga con estas herramientas se queda en su celular o su computadora.</p></main>`;
ENLAZAR.herramientasT = () => { $$("[data-hr]").forEach(b => b.onclick = () => { const k = b.dataset.hr;
  if (k === "foto") { hrVisto("foto"); return conGrado(() => { ir("examenes"); toast("Abra un examen, toque <b>Calificar</b> y elija a un alumno: ahí está el botón <b>Calificar con una foto</b>.", 6500); }); }
  conGrado(() => ir(HR[k].v)); }); };

/* =================================================================== LECTURAS A LA MEDIDA */
const HR_LTIPOS = [["informativo", "Texto informativo"], ["cuento", "Cuento"], ["noticia", "Noticia"], ["leyenda", "Leyenda"], ["instructivo", "Instructivo"], ["carta", "Carta"], ["biografia", "Biografía"], ["poema", "Poema"]];
const HR_NIV = [["Apoyo", "#C98A0B", "Para quien aún lee con dificultad"], ["En el grado", "#1E8E5A", "Lo esperado para el grado"], ["Reto", "#24427A", "Para quien lee con facilidad"]];
const hrLecs = () => (D.lecturas = D.lecturas || []);
const hrLecDe = id => hrLecs().find(x => x.id === id);
VISTAS.lecturas = () => { const g = gAct(), L = hrLecs().filter(x => x.gid === (g && g.id)).sort((a, b) => b.f.localeCompare(a.f));
  return barra("Herramientas de Tlami", "Lecturas a la medida", `<button class="btn s p" id="lcN">${ic("mas", 16)} Nueva</button>`) + `<main class="wrap">${hrIntro("lec")}
   <div class="lista mt">${L.map(x => `<button class="it btnit" data-lc="${x.id}"><span class="av" style="background:#DCEEF3;color:#1F6F8B">${ic("libro", 18)}</span><span class="tx"><b>${esc(x.r.titulo || x.tema)}</b><small>${x.grado}.° grado · ${esc((HR_LTIPOS.find(t => t[0] === x.tipo) || ["", "Lectura"])[1])} · ${fCorta(x.f)}</small></span>${ic("sig", 18)}</button>`).join("") || `<div class="vacio">Aún no tiene lecturas. Toque «Nueva», escriba un tema y Tlami le arma la misma lectura en tres niveles.</div>`}</div></main>`; };
ENLAZAR.lecturas = () => { hrIntroEnlazar(); $("#lcN").onclick = () => { S.LC = null; ir("lecNueva"); }; $$("[data-lc]").forEach(b => b.onclick = () => ir("lectura", { id: b.dataset.lc, nv: 1 })); };
VISTAS.lecNueva = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const F = S.LC = S.LC || { grado: g.grados[0], tipo: "informativo", tema: "", proposito: "" };
  return barra("Lecturas a la medida", "Nueva lectura") + `<main class="wrap mt">${hrIntro("lec")}
   <section class="card"><h3>¿De qué trata?</h3>
    <label class="campo"><span>Tema</span><input id="lcT" maxlength="200" value="${esc(F.tema)}" placeholder="Ej. la ballena gris en la laguna, cómo se cultiva la fresa, el ciclo del agua"></label>
    <div class="campo mt"><span>Tipo de texto</span><div class="chips" id="lcTi">${HR_LTIPOS.map(([k, n]) => `<button type="button" class="chip" data-ti="${k}" aria-pressed="${k === F.tipo}">${n}</button>`).join("")}</div></div>
    ${g.grados.length > 1 ? `<div class="campo mt"><span>Grado de referencia <small>· el nivel «En el grado» se ajusta a este</small></span><div class="chips" id="lcG">${g.grados.map(x => `<button type="button" class="chip" data-g="${x}" aria-pressed="${x === F.grado}">${x}.°</button>`).join("")}</div></div>` : `<p class="small muted mt">${F.grado}.° grado · ${esc(g.escuela || "")}</p>`}
    <label class="campo mt"><span>Contenido o propósito <small class="muted">· opcional</small></span><input id="lcP" maxlength="300" value="${esc(F.proposito)}" placeholder="Ej. identificar la idea principal, el cuidado del agua, las fracciones en la cocina"></label>
    <div class="fila fin mt"><button class="btn p tlami-b" id="lcGen">${ic("chispa", 18)} Generar las tres versiones</button></div></section></main>`; };
ENLAZAR.lecNueva = () => { const F = S.LC; if (!F || !$("#lcGen")) return; hrIntroEnlazar();
  $("#lcT").oninput = e => F.tema = e.target.value; $("#lcP").oninput = e => F.proposito = e.target.value;
  $$("#lcTi [data-ti]").forEach(b => b.onclick = () => { F.tipo = b.dataset.ti; $$("#lcTi [data-ti]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $$("#lcG [data-g]").forEach(b => b.onclick = () => { F.grado = +b.dataset.g; $$("#lcG [data-g]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#lcGen").onclick = () => hrLecGenerar(gAct(), F); };
async function hrLecGenerar(g, F, previo) { if (String(F.tema || "").trim().length < 3) return toast("Escriba el tema de la lectura.");
  tlamiEspera(`Tlami está escribiendo la lectura en tres niveles para ${F.grado}.° grado. Puede tardar hasta un minuto.`); let R;
  try { if (DEMO) { await new Promise(r => setTimeout(r, 1200)); R = hrLecDemo(F); }
    else { const j = await aulaPost("aulaIA", { modo: "lecturas", nivel: hrNivel(g), grados: [F.grado], grado: F.grado, tema: F.tema.trim(), tipo: F.tipo, proposito: (F.proposito || "").trim(), lugar: hrLugar(g), escuela: g.escuela || "" }, 150000); R = j.r; } }
  catch (e) { cerrarDlg(); return tlamiError(e); }
  cerrarDlg(); if (!R || !(R.niveles || []).length) return toast("Tlami no pudo terminar la lectura. Intente de nuevo.");
  hrVisto("lec"); const x = previo || { id: uid(), gid: g.id }; Object.assign(x, { f: hoy(), grado: F.grado, tipo: F.tipo, tema: F.tema.trim(), proposito: (F.proposito || "").trim(), r: R });
  if (!previo) hrLecs().push(x); guardar(); if (previo) re(); else ir("lectura", { id: x.id, nv: 1 }, true);
  toast("<b>Listo.</b> Revise las tres versiones antes de imprimir; puede corregir cualquier texto.", 5000); }
const hrParr = t => String(t || "").split(/\n{2,}|\n/).filter(s => s.trim()).map(s => `<p style="margin:0 0 10px">${esc(s.trim())}</p>`).join("");
VISTAS.lectura = () => { const x = hrLecDe(S.id); if (!x) return VISTAS.lecturas(); const i = Math.max(0, Math.min(2, S.nv == null ? 1 : S.nv)), N = x.r.niveles[i] || {}, [nn, col, ayuda] = HR_NIV[i];
  return barra("Lecturas a la medida", esc(x.r.titulo || x.tema), `<button class="btn s" id="lcP">${ic("bajar", 16)} PDF</button><button class="btn s p" id="lcI">${ic("impr", 16)} Imprimir</button>`) + `<main class="wrap mt">
   <div class="chips">${HR_NIV.map(([n, c], k) => `<button class="chip" data-nv="${k}" aria-pressed="${k === i}" style="${k === i ? `background:${c};border-color:${c};color:#fff` : ""}">${n}</button>`).join("")}</div>
   <p class="small muted mt">${ayuda} · ${String(N.texto || "").split(/\s+/).filter(Boolean).length} palabras</p>
   <section class="card mt" style="border-top:5px solid ${col}"><h3>${esc(x.r.titulo || x.tema)}</h3><div class="hr-txt" style="font-size:17px;line-height:1.6">${hrParr(N.texto)}</div>
    <div class="fila fin"><button class="btn s" id="lcE">${ic("lapiz", 16)} Corregir el texto</button></div></section>
   ${(N.vocabulario || []).length ? `<section class="card"><h3>Vocabulario</h3>${N.vocabulario.map(v => `<p class="small"><b>${esc(v.p)}:</b> ${esc(v.d)}</p>`).join("")}</section>` : ""}
   <section class="card"><h3>Preguntas</h3>${(N.preguntas || []).map((q, k) => `<p class="small"><b>${k + 1}.</b> ${esc(q.t)} <span class="tag ${q.tipo === "literal" ? "g" : ""}" style="font-size:11px">${{ literal: "Literal", inferencial: "Inferencial", critica: "Crítica" }[q.tipo] || ""}</span><br><span class="muted">Respuesta esperada: ${esc(q.r)}</span></p>`).join("")}</section>
   ${x.r.actividad ? `<section class="card"><h3>Para después de leer, todo el grupo</h3><p class="small">${esc(x.r.actividad)}</p></section>` : ""}
   <section class="card"><p class="small">Al imprimir o guardar en PDF, cada versión sale en su hoja marcada solo como <b>Versión 1, 2 o 3</b>, para que ningún alumno se sienta señalado. Las respuestas salen en una hoja aparte para usted.</p>
    <div class="fila mt"><button class="btn s" id="lcI1">${ic("impr", 16)} Imprimir solo esta versión</button><button class="btn s" id="lcP1">${ic("bajar", 16)} Guardar esta versión en PDF</button><button class="btn s tlami-b" id="lcO">${ic("chispa", 16)} Generar otra</button><button class="btn s r" id="lcB">${ic("basura", 16)} Borrar</button></div></section></main>`; };
ENLAZAR.lectura = () => { const x = hrLecDe(S.id); if (!x || !$("#lcI")) return; const i = S.nv == null ? 1 : S.nv, g = grDe(x.gid) || gAct();
  $$("[data-nv]").forEach(b => b.onclick = () => { S.nv = +b.dataset.nv; re(); });
  $("#lcI").onclick = () => imprimir(hrLecDoc(x, g, [0, 1, 2])); $("#lcI1").onclick = () => imprimir(hrLecDoc(x, g, [i]));
  const tit = "Lectura " + (x.r.titulo || x.tema || "");
  $("#lcP").onclick = () => guardarPDF(hrLecDoc(x, g, [0, 1, 2]), tit, ".lc-s"); $("#lcP1").onclick = () => guardarPDF(hrLecDoc(x, g, [i]), tit + " - Versión " + (i + 1), ".lc-s");
  $("#lcE").onclick = () => { const N = x.r.niveles[i]; dlg(`<h3>Corregir el texto · ${HR_NIV[i][0]}</h3><textarea id="lcX" style="min-height:45vh">${esc(N.texto)}</textarea><div class="fila fin mt"><button class="btn" id="lcXn">Cancelar</button><button class="btn p" id="lcXs">Guardar</button></div>`,
    v => { v.querySelector("#lcXn").onclick = cerrarDlg; v.querySelector("#lcXs").onclick = () => { N.texto = v.querySelector("#lcX").value.trim(); guardar(); re(); }; }); };
  $("#lcO").onclick = async () => { if (!(await confirmar("Tlami escribirá otra lectura sobre el mismo tema y se perderá esta.", "Generar otra"))) return; hrLecGenerar(g, { grado: x.grado, tipo: x.tipo, tema: x.tema, proposito: x.proposito || "" }, x); };
  $("#lcB").onclick = async () => { if (!(await confirmar("Se borrará esta lectura de su dispositivo.", "Borrar"))) return; D.lecturas = hrLecs().filter(y => y !== x); guardar(); volver(); }; };
const HR_LCSS = `<style>.doc .lc-t{font-size:14pt;line-height:1.65}.doc .lc-t p{margin:0 0 10px;text-indent:1.2em}.doc .lc-v{font-size:9pt;color:#555;text-align:right;margin:-4px 0 6px}.doc .lc-q p{margin:4px 0}.doc .lc-l{border-bottom:1px solid #999;height:24px}.doc .lc-s{page-break-before:always;break-before:page}.doc h3{font-size:12pt;margin:12px 0 4px}</style>`;
function hrLecDoc(x, g, cuales) { const nombre = `<div class="datos"><span>Nombre: ______________________________</span><span>Fecha: ____________</span><span>Grado: ${x.grado}.°</span></div>`;
  const hoja = (k, salto) => { const N = x.r.niveles[k] || {}; return `<div class="doc ${salto ? "lc-s" : ""}">${encabezado(g, esc(x.r.titulo || x.tema))}<p class="lc-v">Versión ${k + 1}</p>${nombre}<div class="lc-t">${hrParr(N.texto)}</div>
    ${(N.vocabulario || []).length ? `<h3>Palabras para conocer</h3><p>${N.vocabulario.map(v => `<b>${esc(v.p)}:</b> ${esc(v.d)}`).join(" · ")}</p>` : ""}
    <h3>Contesta</h3><div class="lc-q">${(N.preguntas || []).map((q, j) => `<p><b>${j + 1}.</b> ${esc(q.t)}</p><div class="lc-l"></div><div class="lc-l"></div>`).join("")}</div></div>`; };
  const resp = `<div class="doc lc-s">${encabezado(g, "Respuestas · " + esc(x.r.titulo || x.tema))}<p class="nota">Para el docente. Versión 1 = Apoyo · Versión 2 = En el grado · Versión 3 = Reto.</p>
    ${cuales.map(k => { const N = x.r.niveles[k] || {}; return `<h3>Versión ${k + 1} · ${HR_NIV[k][0]}</h3>${(N.preguntas || []).map((q, j) => `<p><b>${j + 1}.</b> ${esc(q.r)}</p>`).join("")}`; }).join("")}
    ${x.r.actividad ? `<h3>Para después de leer, todo el grupo</h3><p>${esc(x.r.actividad)}</p>` : ""}</div>`;
  return HR_LCSS + cuales.map((k, n) => hoja(k, n > 0)).join("") + resp; }
function hrLecDemo(F) { const t = F.tema || "la ballena gris";
  return { titulo: "Visitantes del mar: " + t, actividad: "En círculo, cada alumno dice una cosa que aprendió y entre todos hacen un dibujo grande del tema para el periódico mural.",
    niveles: [
      { nivel: "Apoyo", texto: `Cada invierno llegan visitantes al mar de Baja California.\n\nSon grandes y nadan despacio. Vienen de muy lejos.\n\nAquí el agua es tranquila. Aquí nacen sus crías. Las familias de la costa las cuidan.`, vocabulario: [{ p: "cría", d: "hijo pequeño de un animal" }, { p: "costa", d: "la orilla del mar" }], preguntas: [{ t: "¿Cuándo llegan los visitantes?", tipo: "literal", r: "Cada invierno." }, { t: "¿Qué pasa aquí con sus crías?", tipo: "literal", r: "Aquí nacen." }, { t: "¿Por qué crees que vienen al agua tranquila?", tipo: "inferencial", r: "Para que sus crías estén seguras." }, { t: "¿Cómo puedes cuidar el mar?", tipo: "critica", r: "Que proponga una acción, como no tirar basura." }] },
      { nivel: "En el grado", texto: `Cada invierno, después de un largo viaje, llegan visitantes muy especiales a las lagunas de Baja California.\n\nNadan despacio y salen a respirar cada pocos minutos. Buscan aguas tranquilas y tibias, porque ahí nacen y crecen sus crías.\n\nLas familias de la costa las cuidan: los pescadores respetan su espacio y enseñan a los visitantes a observarlas sin molestarlas.`, vocabulario: [{ p: "laguna", d: "agua tranquila separada del mar abierto" }, { p: "respetar", d: "no molestar ni hacer daño" }, { p: "observar", d: "mirar con atención" }], preguntas: [{ t: "¿Qué buscan los visitantes al llegar?", tipo: "literal", r: "Aguas tranquilas y tibias." }, { t: "¿Quiénes los cuidan?", tipo: "literal", r: "Las familias de la costa y los pescadores." }, { t: "¿Qué pasaría si las molestaran?", tipo: "inferencial", r: "Podrían irse o sus crías estarían en peligro." }, { t: "¿Por qué es importante cuidarlas?", tipo: "critica", r: "Que argumente con una razón propia." }] },
      { nivel: "Reto", texto: `Cada invierno, después de recorrer miles de kilómetros, llegan visitantes extraordinarios a las lagunas de Baja California.\n\nAvanzan con calma y salen a la superficie a respirar cada pocos minutos. Eligen estas aguas porque son tranquilas, tibias y poco profundas: el lugar ideal para que nazcan sus crías y ganen fuerza antes del viaje de regreso.\n\nLas comunidades de la costa se organizan para protegerlas. Los pescadores reducen la velocidad de sus lanchas y guían a quienes llegan a observarlas, para que las miren sin interrumpir su descanso.`, vocabulario: [{ p: "extraordinario", d: "fuera de lo común" }, { p: "superficie", d: "la parte de arriba del agua" }, { p: "organizarse", d: "ponerse de acuerdo para hacer algo juntos" }], preguntas: [{ t: "¿Por qué eligen estas lagunas?", tipo: "literal", r: "Porque son tranquilas, tibias y poco profundas." }, { t: "¿Qué hacen los pescadores para protegerlas?", tipo: "literal", r: "Reducen la velocidad y guían a quienes las observan." }, { t: "¿Para qué necesitan las crías ganar fuerza?", tipo: "inferencial", r: "Para el viaje de regreso." }, { t: "¿Qué harías tú si fueras pescador de la costa?", tipo: "critica", r: "Que proponga y justifique una acción." }] }] }; }

/* =================================================================== RETOS DE MATEMÁTICAS POR WHATSAPP */
const hrRets = () => (D.retos = D.retos || []);
const hrRetDe = id => hrRets().find(x => x.id === id);
VISTAS.retos = () => { const g = gAct(), L = hrRets().filter(x => x.gid === (g && g.id)).sort((a, b) => b.f.localeCompare(a.f));
  return barra("Herramientas de Tlami", "Retos de matemáticas", `<button class="btn s p" id="rtN">${ic("mas", 16)} Nuevos</button>`) + `<main class="wrap">${hrIntro("ret")}
   <div class="lista mt">${L.map(x => { const env = Object.keys(x.env || {}).length, tot = x.r.dias.length + 1; return `<button class="it btnit" data-rt="${x.id}"><span class="av" style="background:#EEE3F2;color:#6B3F7A">${ic("chispa", 18)}</span><span class="tx"><b>${esc(x.r.titulo || x.tema)}</b><small>${x.grado}.° grado · ${x.r.dias.length} días · ${fCorta(x.f)}</small><span class="barra-p"><i style="width:${Math.round(100 * env / tot)}%"></i></span></span><span class="tag ${env >= tot ? "" : "g"}">${env}/${tot}</span></button>`; }).join("") || `<div class="vacio">Aún no tiene retos. Toque «Nuevos», elija el tema y Tlami le prepara una lección corta para cada día.</div>`}</div></main>`; };
ENLAZAR.retos = () => { hrIntroEnlazar(); $("#rtN").onclick = () => { S.RT = null; ir("retoNuevo"); }; $$("[data-rt]").forEach(b => b.onclick = () => ir("reto", { id: b.dataset.rt })); };
const HR_RSUG = { 1: ["sumas hasta el 20", "contar de 2 en 2 y de 5 en 5", "comparar cantidades"], 2: ["sumas y restas con decenas", "el reloj y las horas", "problemas de dinero"], 3: ["tablas de multiplicar", "problemas de dos operaciones", "fracciones: medios y cuartos"], 4: ["multiplicación de dos cifras", "fracciones equivalentes", "perímetro"], 5: ["fracciones con distinto denominador", "números decimales y dinero", "área de rectángulos"], 6: ["porcentajes", "proporcionalidad", "volumen"] };
VISTAS.retoNuevo = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const F = S.RT = S.RT || { grado: g.grados[0], tema: "", dias: 5 }, sug = esSec(g) ? ["ecuaciones de primer grado", "porcentajes y descuentos", "proporcionalidad"] : HR_RSUG[F.grado] || [];
  return barra("Retos de matemáticas", "Nuevos retos") + `<main class="wrap mt">${hrIntro("ret")}
   <section class="card"><h3>¿Qué van a practicar?</h3>
    ${g.grados.length > 1 ? `<div class="campo"><span>Grado</span><div class="chips" id="rtG">${g.grados.map(x => `<button type="button" class="chip" data-g="${x}" aria-pressed="${x === F.grado}">${x}.°</button>`).join("")}</div></div>` : `<p class="small muted">${F.grado}.° grado · ${esc(g.escuela || "")}</p>`}
    <label class="campo mt"><span>Tema de matemáticas</span><input id="rtT" maxlength="200" value="${esc(F.tema)}" placeholder="Ej. fracciones equivalentes"></label>
    ${sug.length ? `<div class="chips mt">${sug.map(s => `<button type="button" class="chip" data-su="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : ""}
    <div class="campo mt"><span>¿Cuántos días?</span><div class="chips" id="rtD">${[3, 4, 5].map(n => `<button type="button" class="chip" data-d="${n}" aria-pressed="${n === F.dias}">${n} días</button>`).join("")}</div></div>
    <div class="fila fin mt"><button class="btn p tlami-b" id="rtGen">${ic("chispa", 18)} Preparar los retos</button></div></section></main>`; };
ENLAZAR.retoNuevo = () => { const F = S.RT; if (!F || !$("#rtGen")) return; hrIntroEnlazar(); $("#rtT").oninput = e => F.tema = e.target.value;
  $$("[data-su]").forEach(b => b.onclick = () => { F.tema = b.dataset.su; $("#rtT").value = F.tema; });
  $$("#rtG [data-g]").forEach(b => b.onclick = () => { F.grado = +b.dataset.g; re(); });
  $$("#rtD [data-d]").forEach(b => b.onclick = () => { F.dias = +b.dataset.d; $$("#rtD [data-d]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#rtGen").onclick = () => hrRetGenerar(gAct(), F); };
async function hrRetGenerar(g, F) { if (String(F.tema || "").trim().length < 3) return toast("Escriba el tema de matemáticas.");
  tlamiEspera(`Tlami está preparando ${F.dias} retos de matemáticas para ${F.grado}.° grado. Puede tardar hasta un minuto.`); let R;
  try { if (DEMO) { await new Promise(r => setTimeout(r, 1200)); R = hrRetDemo(F); }
    else { const j = await aulaPost("aulaIA", { modo: "retosMate", nivel: hrNivel(g), grados: [F.grado], grado: F.grado, tema: F.tema.trim(), dias: F.dias, lugar: hrLugar(g) }, 150000); R = j.r; } }
  catch (e) { cerrarDlg(); return tlamiError(e); }
  cerrarDlg(); if (!R || !(R.dias || []).length) return toast("Tlami no pudo terminar los retos. Intente de nuevo.");
  hrVisto("ret"); const x = { id: uid(), gid: g.id, f: hoy(), grado: F.grado, tema: F.tema.trim(), maestro: hrMaestro(), r: R, env: {}, msg: {} }; hrRets().push(x); guardar();
  ir("reto", { id: x.id }, true); toast("<b>Listo.</b> Revise cada día antes de mandarlo; puede corregir cualquier mensaje.", 5000); }
/* el texto de cada mensaje: 0 = bienvenida a las familias; 1…n = cada día; n + 1 = respuestas del último día */
function hrRetMsg(x, k) { if (x.msg && x.msg[k]) return x.msg[k]; const R = x.r, n = R.dias.length, firma = x.maestro ? `\n\n— ${x.maestro}` : "";
  const resp = d => d.respuestas.map((r, i) => `${i + 1}) ${r}`).join("\n");
  if (k === 0) return `*${R.titulo || "Retos de matemáticas"}*\n\nEstimadas familias: ${R.familia}\n\nDurante ${n} días les mandaré un reto por este medio. Son unos 15 minutos en el cuaderno.${firma}`;
  if (k === n + 1) { const d = R.dias[n - 1]; return `✅ *Respuestas del reto del día ${n}*\n${resp(d)}\n\n¡Gracias por practicar en casa! Revisaremos juntos en clase.${firma}`; }
  const d = R.dias[k - 1], prev = k > 1 ? R.dias[k - 2] : null;
  return `${prev ? `✅ *Respuestas de ayer*\n${resp(prev)}\n\n` : ""}*Reto de matemáticas · Día ${k} de ${n}*\n*${d.titulo}*\n\n${d.explicacion}\n\n📝 *Ejemplo*\n${d.ejemplo}\n\n✏️ *Ahora tú, en tu cuaderno:*\n${d.problemas.map((p, i) => `${i + 1}. ${p}`).join("\n")}${d.pista ? `\n\n💡 *Pista:* ${d.pista}` : ""}${firma}`; }
VISTAS.reto = () => { const x = hrRetDe(S.id); if (!x) return VISTAS.retos(); const n = x.r.dias.length;
  const tit = k => k === 0 ? "Mensaje de bienvenida a las familias" : k === n + 1 ? "Respuestas del último día" : `Día ${k} · ${esc(x.r.dias[k - 1].titulo)}`;
  return barra("Retos de matemáticas", esc(x.r.titulo || x.tema)) + `<main class="wrap mt">
   <section class="card"><p class="small">${x.grado}.° grado · ${n} días. Mande <b>un mensaje cada día</b> al grupo de WhatsApp de las familias: al tocar «Enviar por WhatsApp», elija el grupo. <b>Revise las cuentas</b> antes de mandar; si algo no le convence, toque «Corregir».</p></section>
   ${[...Array(n + 2).keys()].map(k => { const env = (x.env || {})[k]; return `<section class="card" style="${env ? "opacity:.75" : ""}"><div class="fila" style="justify-content:space-between;align-items:center"><h3 style="margin:0">${tit(k)}</h3>${env ? `<span class="tag">Enviado ${fCorta(env)}</span>` : ""}</div>
    <div class="small mt" style="white-space:pre-wrap;background:#E7F8EE;border-radius:10px;padding:10px 12px;border:1px solid #CDEBD8">${esc(hrRetMsg(x, k))}</div>
    <div class="fila mt"><button class="btn s p" data-rw="${k}" style="background:#1E8E5A;border-color:#1E8E5A">Enviar por WhatsApp</button><button class="btn s" data-re="${k}">${ic("lapiz", 16)} Corregir</button>${env ? `<button class="btn s" data-rx="${k}">Marcar como no enviado</button>` : ""}</div></section>`; }).join("")}
   <div class="fila mt"><button class="btn s r" id="rtB">${ic("basura", 16)} Borrar estos retos</button></div></main>`; };
ENLAZAR.reto = () => { const x = hrRetDe(S.id); if (!x || !$("#rtB")) return;
  $$("[data-rw]").forEach(b => b.onclick = () => { const k = +b.dataset.rw; window.open("https://wa.me/?text=" + encodeURIComponent(hrRetMsg(x, k)), "_blank"); x.env = x.env || {}; x.env[k] = hoy(); guardar(); setTimeout(re, 400); });
  $$("[data-rx]").forEach(b => b.onclick = () => { delete x.env[+b.dataset.rx]; guardar(); re(); });
  $$("[data-re]").forEach(b => b.onclick = () => { const k = +b.dataset.re; dlg(`<h3>Corregir el mensaje</h3><textarea id="rtX" style="min-height:45vh">${esc(hrRetMsg(x, k))}</textarea><div class="fila fin mt"><button class="btn" id="rtXo" style="margin-right:auto">Volver al original</button><button class="btn" id="rtXn">Cancelar</button><button class="btn p" id="rtXs">Guardar</button></div>`,
    v => { v.querySelector("#rtXn").onclick = cerrarDlg; v.querySelector("#rtXo").onclick = () => { x.msg = x.msg || {}; delete x.msg[k]; guardar(); re(); };
      v.querySelector("#rtXs").onclick = () => { x.msg = x.msg || {}; x.msg[k] = v.querySelector("#rtX").value.trim(); guardar(); re(); }; }); });
  $("#rtB").onclick = async () => { if (!(await confirmar("Se borrarán estos retos de su dispositivo.", "Borrar"))) return; D.retos = hrRets().filter(y => y !== x); guardar(); volver(); }; };
function hrRetDemo(F) { const n = F.dias || 5, base = [
    { titulo: "¿Qué son las fracciones equivalentes?", explicacion: "Dos fracciones son *equivalentes* cuando representan la misma cantidad, aunque se escriban distinto. Si partes una tortilla en 2 y tomas 1, comes lo mismo que si la partes en 4 y tomas 2.", ejemplo: "1/2 = 2/4\nMultiplicamos arriba y abajo por 2:\n1 × 2 = 2 y 2 × 2 = 4", problemas: ["Escribe una fracción equivalente a 1/3.", "¿Es 2/6 igual a 1/3? Explica.", "Mamá partió un pastel en 8 y sirvió 4 pedazos. ¿Qué fracción equivalente a 1/2 es?"], respuestas: ["2/6 (u otra como 3/9)", "Sí, porque 1 × 2 = 2 y 3 × 2 = 6", "4/8 = 1/2"], pista: "Multiplica el número de arriba y el de abajo por el mismo número." },
    { titulo: "Simplificar fracciones", explicacion: "Simplificar es hacer la fracción más sencilla dividiendo arriba y abajo entre el mismo número.", ejemplo: "6/8: dividimos entre 2\n6 ÷ 2 = 3 y 8 ÷ 2 = 4\n6/8 = 3/4", problemas: ["Simplifica 4/8.", "Simplifica 6/9.", "Simplifica 10/20."], respuestas: ["1/2", "2/3", "1/2"], pista: "Busca un número que divida exacto a los dos." },
    { titulo: "Fracciones en la cocina", explicacion: "En la cocina usamos fracciones todo el tiempo: medio kilo, un cuarto de litro.", ejemplo: "2/4 de litro de leche = 1/2 litro", problemas: ["¿Cuántos cuartos de litro hay en 1 litro?", "¿2/4 de kilo es igual a medio kilo?", "Si usas 3/6 de una barra de mantequilla, ¿qué fracción más sencilla es?"], respuestas: ["4 cuartos", "Sí", "1/2"], pista: "Dibuja la barra y pártela." },
    { titulo: "Comparar fracciones", explicacion: "Para comparar, conviene que tengan el mismo número abajo.", ejemplo: "¿Qué es más: 1/2 o 3/8?\n1/2 = 4/8, y 4/8 es más que 3/8", problemas: ["¿Qué es más: 1/4 o 3/8?", "¿Qué es más: 2/3 o 4/6?", "Ordena de menor a mayor: 1/2, 1/4, 3/4"], respuestas: ["3/8", "Son iguales", "1/4, 1/2, 3/4"], pista: "Convierte a octavos o a sextos." },
    { titulo: "Reto final", explicacion: "Hoy usas todo lo que aprendiste.", ejemplo: "3/6 = 1/2 = 4/8", problemas: ["Escribe tres fracciones equivalentes a 1/4.", "Simplifica 12/16.", "Juan comió 2/8 de pizza y Ana 1/4. ¿Quién comió más?"], respuestas: ["2/8, 3/12, 4/16", "3/4", "Comieron lo mismo"], pista: "Recuerda: multiplica o divide arriba y abajo por el mismo número." }];
  return { titulo: "Retos: " + (F.tema || "fracciones equivalentes"), familia: "Esta semana su hija o hijo practicará matemáticas en casa con un reto corto cada día. Ayúdele leyendo el mensaje con calma; deje que lo intente solo y revise con él las respuestas al día siguiente.", dias: base.slice(0, n) }; }

/* =================================================================== PORTAFOLIO DEL ALUMNO */
VISTAS.portafolio = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const al = activos(g), F = D.fotos || [];
  return barra("Herramientas de Tlami", "Portafolio del alumno", `<button class="btn s p" id="poF">${ic("camara", 16)} Foto de un trabajo</button>`) + `<main class="wrap">${hrIntro("port")}
   <section class="card mt"><p class="small">Tómele foto a un trabajo y elija de qué alumno o alumnos es. Toque a un alumno para ver su historia de aprendizaje e imprimir su carpeta para la familia.</p>
    <div class="fila mt"><button class="btn p" id="poF2">${ic("camara", 18)} Tomar foto</button><label class="btn" style="cursor:pointer">${ic("subir", 18)} Elegir de la galería<input type="file" id="poGal" accept="image/*" hidden></label></div>
    <input type="file" id="poCam" accept="image/*" capture="environment" hidden></section>
   <div class="lista mt">${al.map((a, i) => { const L = F.filter(f => f.al === a.id).sort((x, y) => x.fecha.localeCompare(y.fecha)); return `<button class="it btnit" data-po="${a.id}"><span class="av">${i + 1}</span><span class="tx"><b>${esc(a.nombre)}</b><small>${L.length ? `${L.length} ${L.length === 1 ? "evidencia" : "evidencias"} · la más reciente: ${fCorta(L[L.length - 1].fecha)}` : "Sin evidencias todavía"}</small></span>${L.length ? `<span class="tag">${L.length}</span>` : ic("sig", 16)}</button>`; }).join("") || `<div class="vacio">Primero agregue a sus alumnos en Mi grupo.</div>`}</div>
   <p class="small muted mt">${ic("check", 14)} Las fotos se quedan en su celular. Son las mismas evidencias que ve en la ficha de cada alumno y en su informe del trimestre.</p></main>`; };
ENLAZAR.portafolio = () => { const g = gAct(); if (!g || !$("#poF")) return; hrIntroEnlazar();
  const tomar = () => $("#poCam").click(); $("#poF").onclick = tomar; $("#poF2").onclick = tomar;
  const subir = e => { const f = e.target.files[0]; e.target.value = ""; if (f) hrPortAsignar(g, f); }; $("#poCam").onchange = subir; $("#poGal").onchange = subir;
  $$("[data-po]").forEach(b => b.onclick = () => ir("portAlumno", { gid: g.id, id: b.dataset.po })); };
/* una foto para uno o varios alumnos, con campo formativo y nota */
function hrPortAsignar(g, file, solo) { const al = activos(g), sel = new Set(solo ? [solo] : []); let campo = "";
  const u0 = URL.createObjectURL(file);
  dlg(`<h3>¿De quién es este trabajo?</h3><img src="${u0}" alt="" style="width:100%;max-height:30vh;object-fit:contain;border-radius:12px;background:#111">
   <div class="campo mt"><span>Alumnos <small>· toque uno o varios</small></span><div class="chips" id="paA">${al.map(a => `<button type="button" class="chip" data-pa="${a.id}" aria-pressed="${sel.has(a.id)}">${esc(a.nombre.split(" ").slice(0, 2).join(" "))}</button>`).join("")}</div></div>
   ${areasDe(g).length ? `<div class="campo mt"><span>${esc(areaTxt(g)[0].toUpperCase() + areaTxt(g).slice(1))} <small>· opcional</small></span><div class="chips" id="paC">${areasDe(g).map(c => `<button type="button" class="chip" data-pc="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>` : ""}
   <label class="campo mt"><span>¿Qué trabajo es? <small>· una nota breve</small></span><input id="paT" maxlength="160" placeholder="Ej. primer texto libre del ciclo, problema de fracciones resuelto"></label>
   <label class="rev-chk"><input type="checkbox" id="paB" checked> Incluir en su informe del trimestre</label>
   <div class="fila fin mt"><button class="btn" id="paN">Cancelar</button><button class="btn p" id="paS">Guardar</button></div>`, v => {
    v.querySelectorAll("[data-pa]").forEach(b => b.onclick = () => { const id = b.dataset.pa; sel.has(id) ? sel.delete(id) : sel.add(id); b.setAttribute("aria-pressed", sel.has(id)); });
    v.querySelectorAll("[data-pc]").forEach(b => b.onclick = () => { campo = campo === b.dataset.pc ? "" : b.dataset.pc; v.querySelectorAll("[data-pc]").forEach(x => x.setAttribute("aria-pressed", x.dataset.pc === campo)); });
    v.querySelector("#paN").onclick = () => { URL.revokeObjectURL(u0); cerrarDlg(); };
    v.querySelector("#paS").onclick = async () => { if (!sel.size) return toast("Elija al menos un alumno."); const t = v.querySelector("#paT").value.trim(), bol = v.querySelector("#paB").checked;
      try { const u = await comprimir(file);
        for (const al of sel) { const id = uid(); FOTO[id] = u; await idbOp("readwrite", s => s.put(u, id)); D.fotos.push({ id, fecha: hoy(), t, bol, al, campo }); }
        guardar(); hrVisto("port"); URL.revokeObjectURL(u0); cerrarDlg(); toast(sel.size === 1 ? "Evidencia guardada en su portafolio." : `Evidencia guardada en el portafolio de ${sel.size} alumnos.`); re(); }
      catch (e) { toast("No se pudo guardar la foto."); } }; }); }
VISTAS.portAlumno = () => { const g = grDe(S.gid), a = g && g.alumnos.find(x => x.id === S.id); if (!a) return VISTAS.portafolio();
  const L = (D.fotos || []).filter(f => f.al === a.id).sort((x, y) => x.fecha.localeCompare(y.fecha)), campos = [...new Set(L.map(f => f.campo || ""))];
  const ant = L.length >= 2 ? [L[0], L[L.length - 1]] : null;
  return barra("Portafolio", esc(a.nombre), `<button class="btn s p" id="paI" ${L.length ? "" : "disabled"}>${ic("impr", 16)} Carpeta</button>`) + `<main class="wrap">
   <div class="fila mt"><button class="btn p" id="paF">${ic("camara", 18)} Agregar evidencia</button><input type="file" id="paCam" accept="image/*" capture="environment" hidden></div>
   ${ant ? `<h2 class="sec-t">Antes y ahora</h2><div class="fotos" style="grid-template-columns:1fr 1fr">${ant.map((f, k) => `<button class="foto" data-fo="${f.id}"><img alt="" data-src="${f.id}" style="aspect-ratio:3/4;object-fit:cover;width:100%"><span>${k ? "Ahora" : "Al inicio"}<small>${fCorta(f.fecha)}${f.t ? " · " + esc(f.t) : ""}</small></span></button>`).join("")}</div>` : ""}
   ${L.length ? campos.map(c => `<h2 class="sec-t">${esc(c || "Otros trabajos")}</h2><div class="fotos">${L.filter(f => (f.campo || "") === c).reverse().map(f => `<button class="foto" data-fo="${f.id}"><img alt="" data-src="${f.id}"><span>${esc(f.t || "Evidencia")}<small>${fCorta(f.fecha)}</small></span></button>`).join("")}</div>`).join("") : `<div class="vacio mt">Aún no hay trabajos de ${esc(a.nombre.split(" ")[0])}. Toque «Agregar evidencia» para tomarle foto a uno.</div>`}</main>`; };
ENLAZAR.portAlumno = () => { const g = grDe(S.gid), a = g && g.alumnos.find(x => x.id === S.id); if (!a || !$("#paF")) return;
  $("#paF").onclick = () => $("#paCam").click(); $("#paCam").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) hrPortAsignar(g, f, a.id); };
  $$("[data-fo]").forEach(b => b.onclick = () => verFoto(b.dataset.fo));
  (async () => { for (const i of $$("img[data-src]")) i.src = await fotoGet(i.dataset.src) || ""; })();
  $("#paI").onclick = () => hrCarpeta(g, a); };
function hrCarpeta(g, a) { dlg(`<h3>Carpeta para la familia</h3><p class="small muted mb">Sale con los trabajos de ${esc(a.nombre.split(" ")[0])} ordenados por fecha, con un espacio para el comentario de la familia.</p>
   <label class="campo"><span>Mensaje para la familia <small>· opcional</small></span><textarea id="crM" maxlength="800" placeholder="Ej. Le comparto los trabajos de este trimestre. Se nota su avance en…"></textarea></label>
   <div class="fila fin mt"><button class="btn" id="crN">Cancelar</button><button class="btn p" id="crS">${ic("impr", 16)} Imprimir</button></div>`, v => {
    v.querySelector("#crN").onclick = cerrarDlg;
    v.querySelector("#crS").onclick = async () => { const msg = v.querySelector("#crM").value.trim(); cerrarDlg();
      const L = (D.fotos || []).filter(f => f.al === a.id).sort((x, y) => x.fecha.localeCompare(y.fecha)), imgs = {};
      for (const f of L) imgs[f.id] = await fotoGet(f.id) || "";
      const css = `<style>.doc .cr-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.doc .cr-f{border:1px solid #bbb;border-radius:8px;padding:6px;page-break-inside:avoid;break-inside:avoid}.doc .cr-f img{width:100%;height:230px;object-fit:contain;background:#f4f4f4}.doc .cr-f p{margin:4px 0 0;font-size:9.5pt}.doc .cr-l{border-bottom:1px solid #999;height:26px}</style>`;
      imprimir(css + `<div class="doc">${encabezado(g, "Carpeta de evidencias")}<div class="datos"><span><b>Alumno(a):</b> ${esc(a.nombre)}</span><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Fecha:</b> ${fCorta(hoy())}</span></div>
        ${msg ? `<p>${esc(msg)}</p>` : ""}<div class="cr-g">${L.map(f => `<div class="cr-f"><img src="${imgs[f.id]}" alt=""><p><b>${fCorta(f.fecha)}</b>${f.campo ? " · " + esc(f.campo) : ""}${f.t ? "<br>" + esc(f.t) : ""}</p></div>`).join("")}</div>
        <h2 style="margin-top:18px">Comentario de la familia</h2><div class="cr-l"></div><div class="cr-l"></div><div class="cr-l"></div>
        <table class="firmas"><tr><td>${esc(hrMaestro() || "Maestro(a) del grupo")}</td><td>Madre, padre o tutor</td></tr></table></div>`); }; }); }

/* =================================================================== CALIFICAR CON UNA FOTO (dentro de Exámenes › Calificar) */
function hrFotoBoton() { const nu = hrNuevo("foto");
  return `${nu ? hrIntro("foto") : ""}<div class="fila mt"><button class="btn s tlami-b" id="hrFo">${ic("camara", 16)} Calificar con una foto</button><input type="file" id="hrFoIn" accept="image/*" capture="environment" multiple hidden><span class="small muted" style="align-self:center">Tlami lee la hoja y propone; usted confirma.</span></div>`; }
function hrFotoResumen(ex, T, O) { if (!T.tl) return ""; const L = O.map((o, k) => ({ k: k + 1, r: o.r, t: T.tl[o.r.id] })).filter(x => x.t);
  const mal = L.filter(x => x.t.seguro && x.t.pts < ptsRx(x.r)), dudas = L.filter(x => !x.t.seguro);
  return `<section class="card mt" style="border:2px solid #3B3FA0;background:#F1F1FB"><h3 style="margin:0 0 4px">${ic("chispa", 16)} Lo que leyó Tlami</h3>
   <p class="small">Marcó <b>${L.length - mal.length - dudas.length}</b> bien, <b>${mal.length}</b> con error${dudas.length ? ` y <b>${dudas.length}</b> que no alcanzó a leer: <b>revíselos en la hoja</b>` : ""}. Ya quedaron marcados abajo; corrija lo que haga falta y guarde.</p>
   ${dudas.concat(mal).map(x => `<p class="small" style="margin:4px 0"><b>${x.k}.</b> ${x.t.seguro ? "" : "<span class=\"tag m\">Revisar</span> "}Escribió: «${esc(x.t.leyo || "—")}»${x.t.nota ? ` · ${esc(x.t.nota)}` : ""}</p>`).join("")}</section>`; }
function hrFotoEnlazar(ex, T, O) { hrIntroEnlazar(); const b = $("#hrFo"); if (!b) return; b.onclick = () => $("#hrFoIn").click();
  /* lo que Tlami no alcanzó a leer queda resaltado para que el docente lo revise en la hoja */
  if (T.tl) { $$("[data-cr]").forEach(x => { const t = T.tl[x.dataset.cr]; if (t && !t.seguro) { x.style.outline = "3px solid #C98A0B"; x.title = "Tlami no alcanzó a leerlo: revíselo"; } });
    $$("[data-cp]").forEach(x => { const t = T.tl[x.dataset.cp.split("|")[0]]; if (t && !t.seguro) x.closest(".card").style.outline = "3px solid #C98A0B"; }); }
  $("#hrFoIn").onchange = async e => { const L = [...e.target.files].slice(0, 6); e.target.value = ""; if (!L.length) return;
    const g = grDe(ex.gid), clave = claveTxt(ex, T.v).map((c, i) => ({ n: c.n, tipo: c.tipo, txt: String(O[i].r.txt || "").slice(0, 150), ok: c.t, pts: c.pts }));
    tlamiEspera(`Tlami está leyendo ${L.length === 1 ? "la hoja" : L.length + " hojas"} del examen. Puede tardar hasta un minuto.`); let R;
    try { const archivos = []; for (const f of L) archivos.push({ tipo: "image/jpeg", data: String(await comprimir(f, 1800, .82)).split(",")[1] });
      if (DEMO) { await new Promise(r => setTimeout(r, 1200)); R = { reactivos: clave.map((c, i) => ({ n: c.n, leyo: i % 4 === 1 ? "otra respuesta" : c.ok, pts: i % 4 === 1 ? 0 : i === 2 ? null : c.pts, seguro: i !== 2, nota: i === 2 ? "no se alcanza a leer" : "" })) }; }
      else { const j = await aulaPost("aulaIA", { modo: "fotoExamen", nivel: hrNivel(g), grados: [ex.grado], version: T.v, archivos, clave }, 150000); R = j.r; } }
    catch (e2) { cerrarDlg(); return tlamiError(e2); }
    cerrarDlg(); const RR = (R && R.reactivos) || []; if (!RR.length) return toast("Tlami no pudo leer el examen. Tome la foto con buena luz y que se vea la hoja completa.");
    T.tl = {}; T.aus = false;
    RR.forEach(x => { const o = O[x.n - 1]; if (!o) return; T.tl[o.r.id] = x; if (x.pts != null) T.p[o.r.id] = x.pts; });
    hrVisto("foto"); re(); }; }
