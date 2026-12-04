/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Tlami Preescolar.
   Evaluación cualitativa: la educadora sube su lista de cotejo (foto, PDF o Word), Tlami lee los aspectos y las marcas de cada alumno,
   ella revisa y Tlami redacta la observación cualitativa por campo formativo.
   Usa las mismas instrucciones de lectura y de redacción que Tlamatini Aula Preescolar (../tlamatini-aula/evalpre.js). */
"use strict";

/* ---------- Lo que evalpre.js espera encontrar (en Tlamatini Aula lo da aula.js) ---------- */
const _libs = {};
function cargarJS(src) { return _libs[src] || (_libs[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { delete _libs[src]; no(new Error("No se pudo cargar una herramienta. Revise su internet.")); }; document.head.appendChild(s); })); }
async function pdfjs() { await cargarJS("../formatos-ppie/lib/pdf.min.js"); const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = new URL("../formatos-ppie/lib/pdf.worker.min.js", location.href).href; return L; }
let _PDA = null;
async function programaPre() { if (_PDA) return _PDA; try { const r = await fetch("../formatos-ppie/formatos/pda-pre.json"); if (r.ok) { _PDA = await r.json(); ls.set("pda", _PDA); } } catch (e) {} return (_PDA = _PDA || ls.get("pda", null)); }
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const activos = g => g.alumnos;
function tlamiEspera(msg) { espera(msg); }

/* ---------- Estado (se guarda solo en este celular) ---------- */
function evNuevo() { const m = new Date().getMonth(); return { ciclo: epCiclo(), grado: "2", tri: m >= 7 && m <= 10 ? 1 : m >= 2 && m <= 6 ? 3 : 2, op: { largo: "media", limite: 400, familia: true, docente: false, comparar: false }, alumnos: [], tris: { 1: epNT(), 2: epNT(), 3: epNT() } }; }
let EV = Object.assign(evNuevo(), ls.get("eval", {}));
[1, 2, 3].forEach(t => EV.tris[t] = Object.assign(epNT(), EV.tris[t] || {}));
const evGuardar = () => ls.set("eval", EV);
const evG = () => ({ grados: [EV.grado === "multi" ? 3 : +EV.grado], alumnos: EV.alumnos });
const evT = () => EV.tris[EV.tri];
let EV_GEN = null, EV_BORRAR = false;
const EV_V = [["S", "Sí", "var(--jade)"], ["O", "En ocasiones", "var(--maiz-d)"], ["N", "No", "var(--rojo)"]];

/* ---------- Espera (Tlami trabajando) ---------- */
function espera(msg) { let v = $("#espera"); if (!v) { v = document.createElement("div"); v.id = "espera"; v.className = "espera"; document.body.appendChild(v); }
  v.innerHTML = `<div class="espera-c"><img class="tlami" src="img/icono.svg" alt=""><h2>Tlami está trabajando…</h2><p class="mudo">${esc(msg)}</p><div class="puntos"><span></span><span></span><span></span></div></div>`; v.hidden = false; }
function finEspera() { const v = $("#espera"); if (v) v.hidden = true; }

/* ---------- Vista ---------- */
function vEvaluacion() {
  const t = evT(), A = t.aspectos, L = EV.alumnos, conVal = L.filter(a => Object.keys(t.val[a.id] || {}).length).length;
  const fich = (lista, act, attr) => `<div class="fichas">${lista.map(([k, n]) => `<button type="button" class="ficha" data-${attr}="${k}" aria-pressed="${String(act) === String(k)}">${n}</button>`).join("")}</div>`;
  const pend = L.flatMap(a => EP_CK.filter(c => epResumen(EV, a, c, EV.tri).length).map(c => ({ a, c }))), falt = pend.filter(x => !((t.textos[x.a.id] || {})[x.c] || "").trim());
  let h = `<button class="volver" data-ir="inicio"><svg><use href="#i-izq"/></svg>Inicio</button>
  <section class="tarjeta">
    <div class="paso"><span class="num" style="background:var(--ciruela)">✓</span><div><h2>Evaluación cualitativa</h2><p>Suba su lista de cotejo ya marcada y Tlami redacta la observación de cada niña y niño por campo formativo, como en Tlamatini Aula.</p></div></div>
    <div class="fila-op"><b>Grado</b>${fich([["1", "1.°"], ["2", "2.°"], ["3", "3.°"], ["multi", "Multigrado"]], EV.grado, "evg")}</div>
    <div class="fila-op"><b>Trimestre</b>${fich([[1, "Primero"], [2, "Segundo"], [3, "Tercero"]], EV.tri, "evt")}</div>
    <p class="peq mudo" style="margin:6px 0 0">Ciclo escolar ${esc(EV.ciclo)}</p>
  </section>
  <section class="tarjeta">
    <div class="paso"><span class="num">1</span><div><h2>Suba su lista de cotejo</h2><p>Foto (hasta 3 hojas), PDF o Word. Si ya está marcada, Tlami lee también las marcas de cada alumno.</p></div></div>
    <div class="botones">
      <label class="btn n g"><svg><use href="#i-cam"/></svg>Tomar foto<input type="file" accept="image/*" capture="environment" id="evCam" hidden></label>
      <label class="btn g"><svg><use href="#i-gal"/></svg>Subir archivo<input type="file" accept="image/*,.pdf,.docx" multiple id="evArch" hidden></label>
    </div>
    ${A.length ? `<div class="aviso noche" style="margin:12px 0 0"><svg><use href="#i-lista"/></svg><div>Lista cargada: <b>${A.length}</b> aspecto${A.length === 1 ? "" : "s"} y <b>${L.length}</b> alumno${L.length === 1 ? "" : "s"}${L.length ? ` (${conVal} con marcas)` : ""}. ${EV_BORRAR ? `<b>¿Borrar esta lista y sus textos?</b> <button class="btn chico" id="evBorrarSi" style="color:var(--rojo)">Sí, borrar</button> <button class="btn chico" id="evBorrarNo">No</button>` : `<button class="btn chico" id="evBorrar">Empezar con otra lista</button>`}</div></div>` : ""}
  </section>`;
  if (!A.length) return h + `<div class="aviso noche"><svg><use href="#i-candado"/></svg><div>Los nombres y las evaluaciones se quedan solo en este celular. Para redactar, Tlami recibe el nombre de pila y las marcas de cada alumno, y no los guarda.</div></div>`;
  h += `<section class="tarjeta">
    <div class="paso"><span class="num">2</span><div><h2>Revise lo que leyó Tlami</h2><p>Compare con su lista. Toque una casilla para cambiarla: Sí → En ocasiones → No → vacía.</p></div></div>
    <ol class="asp">${A.map((a, k) => `<li><span class="n">${k + 1}</span><span class="tx">${esc(a.texto)}</span><select data-evc="${a.id}" aria-label="Campo formativo del aspecto ${k + 1}"><option value="">Campo…</option>${EP_CK.map(c => `<option value="${c}" ${a.campo === c ? "selected" : ""}>${EP_N[c]}</option>`).join("")}</select></li>`).join("")}</ol>
    ${A.some(a => !a.campo) ? `<div class="aviso maiz"><svg><use href="#i-aviso"/></svg><div>Elija el campo formativo de cada aspecto; los que no tengan campo no se redactan.</div></div>` : ""}
    <div class="tabla-c"><table class="tabla"><thead><tr><th>Alumno(a)</th>${A.map((a, k) => `<th title="${esc(a.texto)}">${k + 1}</th>`).join("")}</tr></thead><tbody>
      ${L.map(al => `<tr><td><input class="nom" data-evn="${al.id}" value="${esc(al.nombre)}" aria-label="Nombre"><span class="pila">Se le nombra: <input data-evp="${al.id}" value="${esc(epPila(al))}" aria-label="Nombre de pila"></span></td>${A.map(x => { const v = (t.val[al.id] || {})[x.id] || "", c = EV_V.find(z => z[0] === v); return `<td class="c"><button data-evx="${al.id}|${x.id}" style="${c ? `background:${c[2]};color:#fff;border-color:${c[2]}` : ""}" aria-label="${esc(al.nombre)}, aspecto ${A.indexOf(x) + 1}: ${c ? c[1] : "sin marca"}">${c ? (v === "O" ? "EO" : c[1]) : "·"}</button></td>`; }).join("")}</tr>`).join("")}
    </tbody></table></div>
    <div class="botones" style="margin-top:10px"><button class="btn chico" id="evAddA">+ Agregar alumno</button>${L.length ? "" : `<span class="peq mudo">La lista no traía alumnos: agréguelos y marque cada aspecto.</span>`}</div>
  </section>
  <section class="tarjeta">
    <div class="paso"><span class="num">3</span><div><h2>Redacte la evaluación</h2><p>Un párrafo por campo formativo para cada niña o niño.</p></div></div>
    <div class="fila-op"><b>Extensión</b>${fich([["breve", "Breve"], ["media", "Media"], ["amplia", "Amplia"], ["limite", "Con límite"]], EV.op.largo, "evl")}</div>
    ${EV.op.largo === "limite" ? `<div class="fila-op"><b>Máximo de caracteres</b><input type="number" id="evLim" min="120" max="2000" value="${EV.op.limite}" style="max-width:140px;border:1.5px solid var(--hilo);border-radius:10px;padding:8px 10px"></div>` : ""}
    <label class="chk"><input type="checkbox" data-evo="familia" ${EV.op.familia ? "checked" : ""}> Incluir una sugerencia para la familia</label>
    <label class="chk"><input type="checkbox" data-evo="docente" ${EV.op.docente ? "checked" : ""}> Incluir cómo se le acompañará en el aula</label>
    ${EV_GEN ? `<div style="margin-top:12px"><b id="evPT">Redactando… ${EV_GEN.done} de ${EV_GEN.total}</b><div class="prog"><i id="evPB" style="width:${Math.round(100 * EV_GEN.done / EV_GEN.total)}%"></i></div><button class="btn chico" id="evStop" style="margin-top:8px">Detener</button></div>`
    : `<div class="botones" style="margin-top:12px"><button class="btn p g" id="evRed" ${falt.length ? "" : "disabled"}><svg><use href="#i-chispa"/></svg>${pend.length && !falt.length ? "Todo redactado" : `Redactar (${falt.length})`}</button>${pend.length && !falt.length ? `<button class="btn g" id="evRedT"><svg><use href="#i-otra"/></svg>Redactar todo de nuevo</button>` : ""}</div>`}
  </section>`;
  const conTexto = L.filter(a => EP_CK.some(c => ((t.textos[a.id] || {})[c] || "").trim()));
  if (conTexto.length) h += `<section class="tarjeta">
    <div class="paso"><span class="num">4</span><div><h2>Lea, ajuste y copie</h2><p>Usted conoce a sus alumnos: corrija lo que haga falta; los cambios se guardan solos.</p></div></div>
    <div class="botones" style="margin-bottom:6px"><button class="btn chico" id="evCopT"><svg><use href="#i-comp"/></svg>Copiar todo</button><button class="btn chico" id="evImp"><svg><use href="#i-lista"/></svg>Imprimir o guardar PDF</button></div>
    ${conTexto.map(a => `<div class="al"><div class="al-c"><b>${esc(a.nombre)}</b><button class="btn chico" data-evcp="${a.id}">Copiar</button></div>
      ${EP_CK.filter(c => epResumen(EV, a, c, EV.tri).length || ((t.textos[a.id] || {})[c] || "").trim()).map(c => `<p class="campo-t" style="color:${EP_COL[c]}">${EP_N[c]} <button class="mini-b" data-evr="${a.id}|${c}" title="Redactar de nuevo este texto"><svg><use href="#i-otra"/></svg></button></p><textarea data-evtx="${a.id}|${c}" rows="4">${esc((t.textos[a.id] || {})[c] || "")}</textarea><p class="cuenta">${((t.textos[a.id] || {})[c] || "").length} caracteres</p>`).join("")}</div>`).join("")}
  </section>`;
  return h;
}

function enlazarEvaluacion() {
  const t = evT(), re = () => pintar();
  $$("[data-evg]").forEach(b => b.onclick = () => { EV.grado = b.dataset.evg; evGuardar(); re(); });
  $$("[data-evt]").forEach(b => b.onclick = () => { EV.tri = +b.dataset.evt; evGuardar(); re(); });
  $("#evCam").onchange = e => { const f = [...e.target.files]; e.target.value = ""; if (f.length) evLeer(f); };
  $("#evArch").onchange = e => { const f = [...e.target.files]; e.target.value = ""; if (f.length) evLeer(f); };
  if ($("#evBorrar")) $("#evBorrar").onclick = () => { EV_BORRAR = true; re(); };
  if ($("#evBorrarNo")) $("#evBorrarNo").onclick = () => { EV_BORRAR = false; re(); };
  if ($("#evBorrarSi")) $("#evBorrarSi").onclick = () => { EV.tris[EV.tri] = epNT(); EV.alumnos = []; EV_BORRAR = false; evGuardar(); re(); toast("Lista borrada. Ya puede subir otra."); };
  $$("[data-evc]").forEach(s => s.onchange = () => { const a = t.aspectos.find(x => x.id === s.dataset.evc); a.campo = s.value; evGuardar(); re(); });
  $$("[data-evx]").forEach(b => b.onclick = () => { const [al, x] = b.dataset.evx.split("|"), o = t.val[al] = t.val[al] || {}, sig = { "": "S", S: "O", O: "N", N: "" }[o[x] || ""]; if (sig) o[x] = sig; else delete o[x]; evGuardar(); re(); });
  $$("[data-evn]").forEach(i => i.onchange = () => { const a = EV.alumnos.find(x => x.id === i.dataset.evn); const v = i.value.trim(); if (!v) return quitarAlumno(a); a.nombre = v; evGuardar(); });
  $$("[data-evp]").forEach(i => i.onchange = () => { const a = EV.alumnos.find(x => x.id === i.dataset.evp); a.pila = i.value.trim(); evGuardar(); });
  if ($("#evAddA")) $("#evAddA").onclick = () => { EV.alumnos.push({ id: uid(), nombre: "Alumno(a) " + (EV.alumnos.length + 1) }); evGuardar(); re(); setTimeout(() => { const i = $$("[data-evn]").pop(); if (i) { i.focus(); i.select(); } }, 50); };
  $$("[data-evl]").forEach(b => b.onclick = () => { EV.op.largo = b.dataset.evl; evGuardar(); re(); });
  if ($("#evLim")) $("#evLim").onchange = e => { EV.op.limite = Math.max(120, Math.min(2000, +e.target.value || 400)); evGuardar(); };
  $$("[data-evo]").forEach(c => c.onchange = () => { EV.op[c.dataset.evo] = c.checked; evGuardar(); });
  const objetivos = todo => EV.alumnos.flatMap(a => EP_CK.filter(c => epResumen(EV, a, c, EV.tri).length && (todo || !((t.textos[a.id] || {})[c] || "").trim())).map(c => ({ a, c })));
  if ($("#evRed")) $("#evRed").onclick = () => evRedactar(objetivos(false));
  if ($("#evRedT")) $("#evRedT").onclick = () => evRedactar(objetivos(true));
  if ($("#evStop")) $("#evStop").onclick = () => EV_GEN && EV_GEN.ctl.abort();
  $$("[data-evr]").forEach(b => b.onclick = () => { const [id, c] = b.dataset.evr.split("|"), a = EV.alumnos.find(x => x.id === id); if (!epResumen(EV, a, c, EV.tri).length) return toast("No tiene marcas en ese campo."); evRedactar([{ a, c }]); });
  $$("[data-evtx]").forEach(x => { x.oninput = () => { const [a, c] = x.dataset.evtx.split("|"); (t.textos[a] = t.textos[a] || {})[c] = x.value.trim(); const n = x.nextElementSibling; if (n) n.textContent = x.value.trim().length + " caracteres"; }; x.onchange = evGuardar; });
  const textoDe = a => EP_CK.map(c => ((t.textos[a.id] || {})[c] || "").trim() ? EP_N[c] + ": " + t.textos[a.id][c].trim() : "").filter(Boolean).join("\n\n");
  $$("[data-evcp]").forEach(b => b.onclick = () => copiarTexto(textoDe(EV.alumnos.find(x => x.id === b.dataset.evcp)), "Copiado. Ya puede pegarlo en la plataforma."));
  if ($("#evCopT")) $("#evCopT").onclick = () => copiarTexto(EV.alumnos.map(a => { const x = textoDe(a); return x ? a.nombre.toUpperCase() + "\n" + x : ""; }).filter(Boolean).join("\n\n\n"), "Se copiaron todas las evaluaciones.");
  if ($("#evImp")) $("#evImp").onclick = evImprimir;
}
/* Si se borra el nombre de un alumno, se quita de la lista (por ejemplo, una fila que Tlami leyó de más) */
function quitarAlumno(a) { const t = evT(); EV.alumnos = EV.alumnos.filter(x => x !== a); delete t.val[a.id]; delete t.textos[a.id]; evGuardar(); pintar(); toast("Se quitó a ese alumno de la lista."); }
async function copiarTexto(txt, msg) { try { await navigator.clipboard.writeText(txt); toast(msg); } catch (e) { const a = document.createElement("textarea"); a.value = txt; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} a.remove(); toast(ok ? msg : "No se pudo copiar; seleccione el texto y cópielo."); } }

/* ---------- Leer la lista de cotejo (mismas instrucciones que Tlamatini Aula) ---------- */
async function evLeer(files) {
  window.DEMO = CLT.demo;
  if (CLT.demo) { espera("Leyendo su lista de cotejo…"); await new Promise(r => setTimeout(r, 1400)); evCargar(EV_DEMO.aspectos, EV_DEMO.alumnos); finEspera(); toast("Se leyeron 6 alumnos y 8 aspectos (ejemplo). Compare con su lista.", 5000); return; }
  const imgs = files.filter(f => /^image\//.test(f.type));
  espera("Leyendo su lista de cotejo y las marcas de cada alumno. Puede tardar un par de minutos.");
  try {
    let src;
    if (imgs.length === files.length) src = { text: "", images: imgs.slice(0, 6), pages: imgs.slice(0, 6).map(i => ({ text: "", image: i })) };
    else src = await epLeer(files.find(f => !/^image\//.test(f.type)), true);
    const pg = src.pages || [], partes = pg.length > 3 ? pg.reduce((o, p, i) => { if (i % 2 === 0) o.push({ text: "", images: [] }); const u = o[o.length - 1]; u.text += p.text + "\n"; u.images.push(p.image); return o; }, []) : [src];
    let aspectos = null; const filas = [];
    for (let i = 0; i < partes.length; i++) {
      if (partes.length > 1) espera(`Leyendo la lista de cotejo… parte ${i + 1} de ${partes.length}.`);
      const r = await epPedir(EP_PROMPT_EVAL + (aspectos ? "\n\nEsta parte es la continuación de la misma lista. Usa exactamente estos aspectos, en este orden:\n" + aspectos.map((a, k) => (k + 1) + ". " + (a.texto || a)).join("\n") : ""), partes[i]);
      if (!aspectos) { if (!Array.isArray(r.aspectos) || !r.aspectos.length) { if (i < partes.length - 1) continue; throw new Error("No se encontraron aspectos en la lista. Pruebe con una foto más clara, de frente y con buena luz."); } aspectos = r.aspectos; }
      (Array.isArray(r.alumnos) ? r.alumnos : []).forEach(ra => { if (ra) filas.push({ nombre: String(typeof ra === "string" ? ra : ra.nombre || "").replace(/\s+/g, " ").trim(), v: Array.isArray(ra.v) ? ra.v : [] }); });
    }
    if (!aspectos) throw new Error("No se encontraron aspectos en la lista.");
    const n = evCargar(aspectos, filas);
    finEspera();
    toast(n.al ? `Se leyeron ${n.al} alumnos y ${n.asp} aspectos. Compare con su lista antes de redactar.` : `Se leyeron ${n.asp} aspectos, sin marcas. Agregue a sus alumnos y marque cada aspecto.`, 6000);
  } catch (e) { finEspera(); toast(e && e.message ? e.message : "No se pudo leer la lista. Intente de nuevo.", 7000); }
}
function evCargar(aspectos, filas) {
  const t = EV.tris[EV.tri] = epNT();
  t.aspectos = aspectos.map(it => ({ id: uid(), texto: String(typeof it === "string" ? it : (it && it.texto) || "").replace(/^\s*\d+[.)-]?\s*/, "").replace(/\s+/g, " ").trim(), campo: EP_CK.includes(it && it.campo) ? it.campo : "" })).filter(a => a.texto.length > 3);
  if (filas.length) {
    const prev = EV.alumnos; EV.alumnos = [];
    filas.filter(f => f.nombre).forEach(f => { const ya = prev.find(x => epNorm(x.nombre) === epNorm(f.nombre)) || EV.alumnos.find(x => epNorm(x.nombre) === epNorm(f.nombre));
      const a = ya && !EV.alumnos.includes(ya) ? ya : ya || { id: uid(), nombre: f.nombre }; if (!EV.alumnos.includes(a)) EV.alumnos.push(a);
      t.aspectos.forEach((x, j) => { const v = epNivel(f.v[j]); if (v) (t.val[a.id] = t.val[a.id] || {})[x.id] = v; }); });
  }
  EV_BORRAR = false; evGuardar(); pintar();
  return { al: filas.filter(f => f.nombre).length, asp: t.aspectos.length };
}

/* ---------- Redactar (mismo texto de instrucciones que Tlamatini Aula) ---------- */
async function evRedactar(objetivos) {
  if (EV_GEN) return; if (!objetivos.length) return toast("No hay marcas para redactar.");
  window.DEMO = CLT.demo;
  const tri = EV.tri, t = evT(), g = evG(), P = await programaPre(), jobs = [];
  for (const c of EP_CK) { const als = objetivos.filter(o => o.c === c).map(o => o.a); for (let i = 0; i < als.length; i += 6) jobs.push({ c, lote: als.slice(i, i + 6) }); }
  EV_GEN = { total: objetivos.length, done: 0, ctl: new AbortController(), err: null }; const usados = { L: [], S: [], E: [], H: [] }; pintar();
  for (const job of jobs) {
    if (EV_GEN.ctl.signal.aborted || EV_GEN.err) break;
    try { const r = await epIA(epPrompt(g, EV, job.c, job.lote, tri, usados[job.c], P), { signal: EV_GEN.ctl.signal });
      for (const al of job.lote) { let x = r && r[al.id]; if (typeof x !== "string" || !x.trim()) continue; x = x.replace(/\s*\n+\s*/g, " ").replace(/\*\*/g, "").trim(); const crudo = x; x = epReponer(x, job.lote.map(epPila)); (t.textos[al.id] = t.textos[al.id] || {})[job.c] = x; usados[job.c].push(crudo.split(/\s+/).slice(0, 4).join(" ")); }
      evGuardar(); } catch (e) { if (!e || e.code !== "cancelled") EV_GEN.err = e; }
    EV_GEN.done += job.lote.length; const pt = $("#evPT"), pb = $("#evPB"); if (pt) pt.textContent = `Redactando… ${Math.min(EV_GEN.done, EV_GEN.total)} de ${EV_GEN.total}`; if (pb) pb.style.width = Math.round(100 * EV_GEN.done / EV_GEN.total) + "%";
  }
  const err = EV_GEN.err, stop = EV_GEN.ctl.signal.aborted; EV_GEN = null; if (CLT.vista === "evaluacion") pintar();
  toast(err ? (err.message || "No se pudo redactar.") : stop ? "Redacción detenida. Lo ya escrito se conservó." : "Listo. Lea y ajuste cada texto antes de copiarlo.", 5000);
}

/* ---------- Imprimir o guardar como PDF ---------- */
function evImprimir() {
  const t = evT(), gr = { 1: "1.°", 2: "2.°", 3: "3.°", multi: "Multigrado" }[EV.grado];
  let v = $("#impresion"); if (!v) { v = document.createElement("div"); v.id = "impresion"; document.body.appendChild(v); }
  v.innerHTML = `<header><img src="../formatos-ppie/img/isep.png" alt="ISEP">${/sarita\s+muro/i.test(escuela()) ? '<img src="img/jardin-sarita-muro.png" alt="Jardín de Niños Sarita Muro">' : ""}<div><b>${esc(escuela())}</b><span>Evaluación cualitativa · ${esc(gr)} grado · ${esc(EP_TRI[EV.tri])} · Ciclo ${esc(EV.ciclo)}${PERFIL.nombre ? " · " + esc(PERFIL.nombre) : ""}</span></div></header>
    ${EV.alumnos.filter(a => EP_CK.some(c => ((t.textos[a.id] || {})[c] || "").trim())).map(a => `<section><h3>${esc(a.nombre)}</h3>${EP_CK.filter(c => ((t.textos[a.id] || {})[c] || "").trim()).map(c => `<p><b>${EP_N[c]}.</b> ${esc(t.textos[a.id][c])}</p>`).join("")}</section>`).join("")}`;
  setTimeout(() => window.print(), 300);
}

/* ---------- Demostración ---------- */
const EV_DEMO = {
  aspectos: [{ texto: "Expresa con palabras lo que siente y lo que quiere.", campo: "L" }, { texto: "Escucha con atención un cuento y comenta lo que entendió.", campo: "L" }, { texto: "Cuenta objetos de una colección hasta el 10.", campo: "S" }, { texto: "Reconoce figuras geométricas en objetos de su entorno.", campo: "S" },
    { texto: "Respeta los acuerdos de convivencia del grupo.", campo: "E" }, { texto: "Cuida las plantas y los animales del jardín.", campo: "E" }, { texto: "Se integra al juego con sus compañeros.", campo: "H" }, { texto: "Coordina sus movimientos al correr, saltar y lanzar.", campo: "H" }],
  alumnos: [{ nombre: "Ana Sofía López Ruiz", v: ["S", "S", "O", "S", "S", "S", "S", "O"] }, { nombre: "Luis Ángel Pérez Soto", v: ["O", "O", "S", "S", "O", "S", "S", "S"] }, { nombre: "María José Torres Gil", v: ["S", "S", "S", "O", "S", "S", "O", "S"] },
    { nombre: "Diego Armando Cruz Leal", v: ["N", "O", "O", "N", "O", "S", "O", "S"] }, { nombre: "Valeria Guadalupe Ríos Mena", v: ["S", "O", "S", "S", "S", "O", "S", "S"] }, { nombre: "Santiago Ramírez Ochoa", v: ["O", "S", "S", "O", "N", "S", "S", "O"] }]
};
