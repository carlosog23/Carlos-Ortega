/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Vincular la planeación con los Libros de Texto Gratuitos (opcional, primaria, dic 2026).
   La app propone proyectos del libro según el contenido, los PDA, el escenario y el grado (libros-indice.js); el docente elige.
   Las páginas de cada sesión las reparte la app a partir del índice, nunca la inteligencia artificial: Tlami solo dice cómo usarlas.
   p.lt = [{ k: "P"|"S"|"M", c: clave, gr, a, b, t, d }] · s.lt = texto de la sesión («Proyectos Escolares 4.°, págs. 168 a 171»). */
"use strict";
const LT_N = { PAA: "Proyectos de Aula", PEA: "Proyectos Escolares", PCA: "Proyectos Comunitarios", SDA: "Nuestros saberes", MLA: "Múltiples lenguajes" };
const LT_ESC = { aula: "PAA", escolar: "PEA", comunitario: "PCA" };
const ltAplica = g => !!g && !APP_ESP && !esSec(g) && !esPre(g) && typeof LTI_P === "object";
const ltLibro = x => `${LT_N[x.c.slice(2)]} ${x.gr}.°`;
const ltPags = x => x.b > x.a ? `págs. ${x.a} a ${x.b}` : `pág. ${x.a}`;
const ltClave = x => x.c + "|" + x.a + "|" + x.t;
const ltP = (c, r) => ({ k: "P", c, gr: +c[1], a: r[1], b: r[2], t: r[3], d: r[4] });
const ltS = (c, r) => ({ k: "S", c, gr: +c[1], a: r[0], b: r[0], t: r[1], d: "" });
const ltM = (c, r) => ({ k: "M", c, gr: +c[1], a: r[0], b: r[0], t: r[1], d: "" });

/* ---------- parecido entre textos: raíces de palabras, con más peso a las poco comunes ---------- */
const LT_VACIAS = new Set("para como esta este estos estas entre desde hasta sobre cada unos unas otro otra otros otras donde cuando porque mediante partir traves tambien forma formas manera distintos distintas diversos diversas diferentes diferente algunos algunas relacion relaciones sistema caracteristicas uso usos elementos importancia personas persona lugar vida cotidiana escuela escolar comunidad aula grupo familia grado alumnos trabajo actividades actividad acciones accion contexto contextos situaciones situacion tipos tipo hechos hacer realiza identifica reconoce describe comprende explica propone participa expresa utiliza conoce analiza reflexiona emplea proyecto proyectos tema temas comprension produccion estructura estructuras funcionamiento funcion funciones caracterizacion organizacion representacion representaciones proceso procesos causas cambios ejercicio expresar toma disfrute presente pasado influencia propias propios reconocimiento condiciones general ejemplo nivel parte partes estudio libro libros texto textos quiero".split(" "));
const ltRaices = t => [...new Set(nrm(t).replace(/[^a-z0-9ñ ]+/g, " ").split(" ").filter(w => w.length > 3 && !LT_VACIAS.has(w)).map(w => w.replace(/(es|s)$/, "").slice(0, 7)))];
let LT_FREC = null;
function ltPeso(r) { if (!LT_FREC) { LT_FREC = {}; const pon = t => ltRaices(t).forEach(x => LT_FREC[x] = (LT_FREC[x] || 0) + 1); Object.values(LTI_P).flat().forEach(x => pon(x[3] + " " + x[4])); Object.values(LTI_S).flat().forEach(x => pon(x[1])); }
  return 1 / (1 + Math.log(1 + (LT_FREC[r] || 0))); }
/* B: { raíz: importancia } de lo que planea el docente */
function ltBusco(partes) { const B = {}; partes.forEach(([t, n]) => ltRaices(t).forEach(r => B[r] = Math.max(B[r] || 0, n))); return B; }
/* primera página de Saberes, Ética y Humano en cada «Nuestros saberes»: los temas se sugieren solo del campo que se planea */
const LT_SEC = { 1: [82, 134, 192], 2: [98, 146, 190], 3: [70, 160, 198], 4: [68, 146, 194], 5: [68, 134, 192], 6: [64, 132, 188] };
const ltCampoS = (gr, n) => "LSEH"[LT_SEC[gr].filter(x => n >= x).length];
const ltParecido = (B, t) => { const R = ltRaices(t); let s = 0, n = 0; R.forEach(r => { if (B[r]) { s += B[r] * ltPeso(r); n++; } }); return { s, n, parte: R.length ? n / R.length : 0 }; };

/* ---------- sugerencias ----------
   q: { campo, escenario, idx: { grado: posición del contenido }, cont: { grado: texto }, pda: { grado: texto }, mas: título y propósito } */
function ltSugiere(q, gr) { const cod = CAMPO_COD[q.campo], B = ltBusco([[q.pda[gr], 1], [q.cont[gr], 2], [q.mas, 2]]), i = q.idx[gr];
  const ver = (G, resta) => Object.keys(LT_N).slice(0, 3).flatMap(s => { const c = "P" + G + s; return (LTI_P[c] || []).filter(r => r[0] === cod).map(r => { const j = i == null ? -1 : r[5].indexOf(i), p = ltParecido(B, r[3] + " " + r[4]);
      return { x: ltP(c, r), dir: j >= 0, n: (j === 0 ? 10 : j > 0 ? 7 : 0) + Math.min(6, p.s * 2) + (LT_ESC[q.escenario] === s ? 3 : 0) - resta, s: p.s }; }); });
  const ord = L => L.sort((a, b) => b.n - a.n || a.x.a - b.x.a);
  let P = ord(ver(gr, 0).filter(z => z.dir)).slice(0, 3); const directos = P.length;
  if (P.length < 3) P = P.concat(ord(ver(gr, 0).filter(z => !z.dir && z.s >= 1.6)).slice(0, (directos ? 2 : 3) - P.length > 0 ? (directos ? 2 : 3) - P.length : 0));
  if (!directos) P = P.concat(ord(ver(gr % 2 ? gr + 1 : gr - 1, 2).filter(z => z.dir)).slice(0, 1));   /* el otro grado de la misma fase ve el mismo contenido */
  const S = (LTI_S["P" + gr + "SDA"] || []).filter(r => ltCampoS(gr, r[0]) === cod).map(r => ({ x: ltS("P" + gr + "SDA", r), p: ltParecido(B, r[1]) })).filter(z => z.p.s >= .5 && (z.p.parte >= .5 || z.p.n > 1)).sort((a, b) => b.p.s * b.p.parte - a.p.s * a.p.parte || a.x.a - b.x.a).slice(0, 3);
  return { P: P.map(z => z.x), directos, S: S.map(z => z.x) }; }
function ltBuscar(t, grs) { const R = ltRaices(t); if (!R.length) return []; const B = ltBusco([[t, 1]]), out = [];
  const ver = (T, f, txt, mas) => grs.forEach(gr => Object.keys(T).filter(c => +c[1] === +gr).forEach(c => T[c].forEach(r => { const X = ltRaices(txt(r)), n = R.filter(a => X.some(b => b === a || (a.length > 3 && b.startsWith(a)))).length; if (n) out.push({ x: f(c, r), n: n * 10 + ltParecido(B, txt(r)).s + mas }); })));
  ver(LTI_P, ltP, r => r[3] + " " + r[4], 2); ver(LTI_S, ltS, r => r[1], 1); ver(LTI_M, ltM, r => r[1], 0);
  return out.filter(z => z.n >= R.length * 10 || R.length > 2 && z.n >= 20).sort((a, b) => b.n - a.n).slice(0, 20).map(z => z.x); }

/* ---------- datos para buscar: al planear y en una planeación ya hecha ---------- */
function ltQ(g, P, pda) { const q = { campo: P.campo, escenario: P.escenario, idx: {}, cont: {}, pda: {}, mas: [P.titulo, P.proposito, P.producto].join(" ") };
  g.grados.forEach(gr => { const f = faseDe(gr), i = P.sel[f], c = PDA_TXT(pda, P.campo, f)[i]; if (!c) return; q.idx[gr] = i; q.cont[gr] = c.c; const L = pdaLista((c.pda || {})[gr]); q.pda[gr] = ((P.pk || {})[gr] || []).map(n => L[n]).join(" "); }); return q; }
async function ltQPlan(g, p) { const pda = await programa(), q = { campo: p.campo, escenario: p.escenario, idx: {}, cont: {}, pda: {}, mas: [p.titulo, p.proposito, p.producto, p.contexto].join(" ") };
  const C = p.contenidos || {}; g.grados.forEach(gr => { const f = faseDe(gr), t = C[f] || Object.values(C)[0] || "", i = pda ? PDA_TXT(pda, p.campo, f).findIndex(c => nrm(c.c) === nrm(t)) : -1; if (i >= 0) q.idx[gr] = i; q.cont[gr] = t; q.pda[gr] = (p.pdas || {})[gr] || ""; }); return q; }
/* lo que se marca de entrada: un proyecto por grado */
const ltInicial = (g, q) => g.grados.map(gr => ltSugiere(q, gr).P[0]).filter((x, i, L) => x && L.findIndex(y => y && ltClave(y) === ltClave(x)) === i);

/* ---------- lista para elegir ---------- */
const ltFilaHTML = (x, on) => `<label class="cont ${on ? "on" : ""}" style="max-width:100%"><input type="checkbox" data-lt="${esc(ltClave(x))}" ${on ? "checked" : ""}><span style="min-width:0"><b>${esc(x.t)}</b><br><small>${ltLibro(x)} · ${ltPags(x)}</small>${x.d ? `<br><small class="muted">${esc(x.d.charAt(0).toUpperCase() + x.d.slice(1))}.</small>` : ""}</span></label>`;
function ltListaHTML(g, q, sel, mostrados) { const esta = x => sel.some(y => ltClave(y) === ltClave(x)), V = {};
  const pon = L => L.map(x => { mostrados[ltClave(x)] = x; V[ltClave(x)] = 1; return ltFilaHTML(x, esta(x)); }).join("");
  const H = g.grados.map(gr => { const s = ltSugiere(q, gr);
    return `${g.grados.length > 1 ? `<p class="mt"><b>${gr}.° grado</b></p>` : ""}${s.P.length ? `${s.directos ? "" : `<p class="small muted mt">En el libro de ${gr}.° no hay un proyecto directo de este contenido; estos son los más cercanos.</p>`}<div style="display:grid;gap:8px" class="mt">${pon(s.P)}</div>` : `<p class="small muted mt">No encontré en los libros de ${gr}.° un proyecto de este contenido.${s.S.length ? " Puede apoyarse en estos temas." : " Búsquelo con otras palabras."}</p>`}
     ${s.S.length ? `<p class="small mt"><b>Para consultar en Nuestros saberes</b></p><div style="display:grid;gap:8px" class="mt">${pon(s.S)}</div>` : ""}`; }).join("");
  const otros = sel.filter(x => !V[ltClave(x)]);
  return H + (otros.length ? `<p class="small mt"><b>También eligió</b></p><div style="display:grid;gap:8px" class="mt">${pon(otros)}</div>` : ""); }
function ltMarcar(raiz, sel, mostrados, luego) { raiz.querySelectorAll("[data-lt]").forEach(c => c.onchange = () => { const x = mostrados[c.dataset.lt], i = sel.findIndex(y => ltClave(y) === c.dataset.lt);
    if (c.checked && i < 0) { if (sel.length >= 8) { c.checked = false; return toast("Puede elegir hasta 8."); } sel.push(x); } else if (!c.checked && i >= 0) sel.splice(i, 1); c.closest("label").classList.toggle("on", c.checked); luego && luego(); }); }
/* buscador en los índices de los cinco libros del grado */
function ltBuscador(g, sel, listo) { const M = {};
  dlg(`<h3>Buscar en los libros de texto</h3><p class="small muted">Proyectos, temas de Nuestros saberes y lecturas de Múltiples lenguajes${g.grados.length > 1 ? " de sus grados" : " de " + g.grados[0] + ".°"}.</p><input id="ltT" class="mt" style="width:100%;padding:12px;border:1px solid var(--hilo);border-radius:12px;background:transparent;color:inherit;font:inherit" placeholder="Ej. fracciones, agua, leyendas" aria-label="Qué busca"><div id="ltR" class="mt" style="display:grid;gap:8px;max-height:50vh;overflow:auto"></div><div class="fila fin mt"><button class="btn p" id="ltOk">Listo</button></div>`, v => {
    const i = v.querySelector("#ltT"), r = v.querySelector("#ltR"); i.focus();
    i.oninput = () => { const L = ltBuscar(i.value, g.grados); L.forEach(x => M[ltClave(x)] = x); r.innerHTML = L.map(x => ltFilaHTML(x, sel.some(y => ltClave(y) === ltClave(x)))).join("") || (i.value.trim().length > 3 ? `<p class="small muted">Sin resultados. Pruebe con otra palabra.</p>` : ""); ltMarcar(r, sel, M); };
    v.querySelector("#ltOk").onclick = () => { cerrarDlg(); listo(); }; }); }

/* ---------- tarjeta al crear la planeación ---------- */
const ltFirma = (g, P) => [P.campo, JSON.stringify(P.sel), JSON.stringify(P.pk || {}), g.grados].join("|");
function ltCard(g, P, pda) { if (!ltAplica(g)) return ""; const T = `Libros de texto <span class="tag g" style="font-size:12px;vertical-align:middle">Opcional</span>`;
  if (!P.ltOn) return `<section class="card mt" id="ltC"><h3>${T}</h3><p class="small">Según el contenido y los PDA que eligió, le muestro qué proyectos de los libros de la SEP se relacionan. Usted escoge, y la planeación indica qué páginas usar en cada sesión.</p><div class="fila mt"><button class="btn s p" id="ltV">${ic("libro", 16)} Vincular con los libros de texto</button></div></section>`;
  const q = ltQ(g, P, pda); if (P.ltF !== ltFirma(g, P)) { P.lt = ltInicial(g, q); P.ltF = ltFirma(g, P); } P.ltM = {};
  return `<section class="card mt" id="ltC"><h3>${T}</h3><p class="small">Marque lo que va a usar.</p>${ltListaHTML(g, q, P.lt, P.ltM)}<div class="fila mt"><button class="btn s" id="ltB">${ic("libro", 16)} Buscar otro</button><button class="btn s r" id="ltQ">No vincular</button></div></section>`; }
function ltCablear(g, P, repinta) { const c = $("#ltC"); if (!c) return; const quieto = () => { const y = scrollY; repinta(); scrollTo(0, y); };
  $("#ltV") && ($("#ltV").onclick = () => { P.ltOn = true; quieto(); }); $("#ltQ") && ($("#ltQ").onclick = () => { P.ltOn = false; quieto(); });
  $("#ltB") && ($("#ltB").onclick = () => ltBuscador(g, P.lt, quieto)); P.ltOn && ltMarcar(c, P.lt, P.ltM || {}); }

/* ---------- el docente lo pide con sus palabras: «quiero que lo vincules con los libros» ---------- */
const LT_PIDE = /(vinc[uú]l|relaci[oó]n|\bus[aeo]|utili[zc]|apoy|integr|incluy|incorpor|tom[ae]|con )[^.;\n]{0,60}\blibros?\b(?!\s+(cartonero|album|álbum|de firmas|artesanal|de la biblioteca|de cuentos))/i, LT_NO = /\b(no|sin)\b[^.;\n]{0,40}\blibros?\b/i;
const ltPide = t => LT_PIDE.test(t || "") && /libros?\s+(de\s+texto|de\s+la\s+sep|gratuitos?|de\s+proyectos?|de\s+(la|el|los)\s+alumn|del\s+alumn)|vinc[uú]l|relaci[oó]n[ae]|los\s+libros/i.test(t) && !LT_NO.test(t);
/* si la frase es solo la indicación para la app, no se queda en el propósito impreso */
const ltSinPedido = t => String(t || "").split(/(?<=[.;\n])\s*/).filter(x => !(ltPide(x) && /\b(quiero|quisiera|me gustar[ií]a|necesito|favor|ay[uú]dame|puedes)\b|^\s*(que\s+)?(se\s+)?(lo\s+|la\s+)?(vinc|relaci|usa|utili|apoy|incluy|integr)/i.test(x))).join(" ").trim();
function ltAlCrear(g, P, p) { if (!ltAplica(g) || p.disc) return; const pidio = ltPide(P.proposito) || ltPide(P.producto) || ltPide(P.titulo); let L = P.ltOn ? P.lt || [] : [];
  if (pidio) { p.proposito = ltSinPedido(p.proposito); p.producto = ltSinPedido(p.producto);
    if (!P.ltOn) { const q = { campo: p.campo, escenario: p.escenario, idx: {}, cont: {}, pda: {}, mas: p.titulo }; g.grados.forEach(gr => { q.idx[gr] = P.sel[faseDe(gr)]; q.cont[gr] = p.contenidos[faseDe(gr)] || ""; q.pda[gr] = p.pdas[gr] || ""; }); L = ltInicial(g, q); if (!L.length) setTimeout(() => toast("No encontré un proyecto de los libros para ese contenido. Puede buscarlo desde la planeación.", 6000), 5500); } }
  if (L.length) { p.lt = L.slice(); ltRepartir(p); } }
/* en «Algo que quiera pedirle» de una sesión */
async function ltNota(p, g, nota) { if (!ltAplica(g) || p.disc || p.lt || !ltPide(nota)) return; const L = ltInicial(g, await ltQPlan(g, p)); if (L.length) { p.lt = L; ltRepartir(p); guardar(); } }

/* ---------- reparto de páginas entre las sesiones, en orden ---------- */
function ltRepartir(p) { const n = p.sesiones.length, T = p.sesiones.map(() => []);
  (p.lt || []).filter(x => x.k === "P").forEach(x => { const tot = x.b - x.a + 1, dos = p.lt.filter(y => y.c === x.c && y.k === "P").length > 1; for (let i = 0; i < n; i++) { const a = x.a + Math.min(tot - 1, Math.floor(i * tot / n)), b = Math.max(a, x.a + Math.floor((i + 1) * tot / n) - 1); T[i].push(`${ltLibro(x)}, ${ltPags({ a, b })}${dos ? ` («${x.t}»)` : ""}`); } });
  (p.lt || []).filter(x => x.k !== "P").forEach((x, j) => T[Math.min(n - 1, n > 1 ? 1 + j % Math.max(1, n - 1) : 0)].push(`${ltLibro(x)}, ${ltPags(x)} («${x.t}»)`));
  p.sesiones.forEach((s, i) => { if (T[i].length) s.lt = T[i].join("; "); else delete s.lt; }); }

/* ---------- lo que se manda a Tlami y revisión de lo que contesta ---------- */
const ltIA = p => (p && p.lt || []).map(x => `${ltLibro(x)}: «${x.t}», ${ltPags(x)}${x.d ? " (" + x.d + ")" : ""}`).join(" | ").slice(0, 1800);
/* una página que no esté entre las elegidas no se deja pasar */
function ltRevisa(p, t) { if (!p.lt || p.guia || !t) return t; const bien = n => p.lt.some(x => n >= x.a && n <= x.b);
  return String(t).replace(/((?:\b(?:en|de)\s+)?(?:\b(?:la|las)\s+)?)(p[áa]gs?\.|p[áa]ginas?)\s*(\d+)(?:\s*(?:a la|al|a|y|-|–)\s*(\d+))?/gi, (m, pre, _p, a, b) => bien(+a) && (!b || bien(+b)) ? m : (pre ? "en " : "") + "las páginas indicadas"); }

/* ---------- en la planeación ---------- */
let LT_EDO = null; /* libros que la CONALITEG cambió después de hacer el índice */
async function ltEstado() { if (LT_EDO) return LT_EDO; try { LT_EDO = await (await fetch("libros-estado.json", { cache: "no-cache" })).json(); } catch (e) { LT_EDO = {}; } return LT_EDO; }
const ltAbrir = x => `<a class="it btnit libro" href="${LTG_URL(x.c)}" target="_blank" rel="noopener"><span class="av lb-${{ PAA: "aula", PEA: "escolar", PCA: "comunitario", SDA: "saberes", MLA: "lenguajes" }[x.c.slice(2)]}">${ic("libro", 18)}</span><span class="tx"><b>${esc(x.t)}</b><small>${ltLibro(x)} · ${ltPags(x)}</small><small>En el lector, escriba <b style="display:inline">${x.a + ltiMas(x.c)}</b> en «Número de página»</small></span>${ic("sig", 16)}</a>`;
function ltPlanHTML(p) { const g = grDe(p.gid); if (!ltAplica(g) || p.disc) return librosPlan(p);
  if (!p.lt || !p.lt.length) return `<h2 class="sec-t">Libros de texto</h2><section class="card"><p class="small">Esta planeación todavía no está vinculada con los libros de la SEP.</p><div class="fila mt"><button class="btn s p" id="ltPv">${ic("libro", 16)} Vincular con los libros de texto</button></div></section>`;
  return `<h2 class="sec-t">Libros de texto<small>Con los que se vincula esta planeación</small></h2><div class="lista">${p.lt.map(ltAbrir).join("")}</div><div id="ltAv"></div><p class="small muted mt">Páginas del índice de los libros impresos, ciclo ${LTI_CICLO}. Deles una hojeada antes de la clase.</p><div class="fila mt"><button class="btn s" id="ltPv">${ic("lapiz", 16)} Cambiar</button><button class="btn s tlami-b" id="ltPa">${ic("chispa", 16)} Ajustar las sesiones con Tlami</button></div>`; }
async function ltAjustar(p, g) { if (p.sesiones.some(s => s.ia || s.inicio.txt) && !(await confirmar("Tlami reescribirá las sesiones para usar las páginas de los libros. Lo que haya corregido a mano en ellas puede cambiar.", "Ajustar"))) return;
  if (await contextualizar(p, g, false, !!(g.lectura && p.ctx))) toast("<b>Listo.</b> Las sesiones ya usan los libros de texto. Revise cada una.", 4500); re(); }
function ltPlanCablear(p) { const g = grDe(p.gid); $$("[data-slt]").forEach(x => x.onchange = () => { p.sesiones[+x.dataset.slt].lt = x.value.trim(); guardar(); });
  $("#ltPa") && ($("#ltPa").onclick = () => ltAjustar(p, g));
  if ($("#ltPv")) $("#ltPv").onclick = async () => { const q = await ltQPlan(g, p); ltElegir(g, p, q, p.lt ? p.lt.slice() : ltInicial(g, q)); };
  if ($("#ltAv")) ltEstado().then(e => { const L = (p.lt || []).filter(x => (e.cambiados || []).includes(x.c)), a = $("#ltAv"); if (L.length && a) a.innerHTML = `<div class="aviso mt"><span>La CONALITEG actualizó ${[...new Set(L.map(ltLibro))].join(" y ")}. Confirme la página en el libro antes de la clase.</span></div>`; }); }
function ltElegir(g, p, q, sel) { const M = {};
  dlg(`<h3>Libros de texto</h3><p class="small muted">Marque lo que va a usar. Las páginas se reparten entre sus ${p.sesiones.length} sesiones.</p><div id="ltL" style="max-height:56vh;overflow:auto">${ltListaHTML(g, q, sel, M)}</div><div class="fila mt"><button class="btn s" id="leB">${ic("libro", 16)} Buscar otro</button></div><div class="fila fin mt"><button class="btn" id="leX">Cancelar</button><button class="btn p" id="leOk">${ic("check", 16)} Guardar</button></div>`, v => {
    ltMarcar(v, sel, M); v.querySelector("#leX").onclick = cerrarDlg; v.querySelector("#leB").onclick = () => ltBuscador(g, sel, () => ltElegir(g, p, q, sel));
    v.querySelector("#leOk").onclick = async () => { if (sel.length) p.lt = sel; else delete p.lt; ltRepartir(p); guardar(); cerrarDlg(); re(); if (!sel.length) return toast("La planeación quedó sin vincular con los libros.");
      dlg(`<h3>Páginas repartidas</h3><p>Cada sesión ya indica qué páginas usar. ¿Quiere que Tlami también ajuste las actividades para aprovecharlas?</p><div class="fila fin mt"><button class="btn" id="lfN">Así está bien</button><button class="btn p tlami-b" id="lfS">${ic("chispa", 16)} Ajustar con Tlami</button></div>`, w => { w.querySelector("#lfN").onclick = cerrarDlg; w.querySelector("#lfS").onclick = () => { cerrarDlg(); ltAjustar(p, g); }; }); }; }); }
const ltSesHTML = (p, s, i) => p.lt || s.lt ? `<label class="campo"><span>Libros de texto</span><textarea class="area" style="min-height:60px" data-slt="${i}" placeholder="Libro y páginas para esta sesión">${esc(s.lt || "")}</textarea></label>` : "";
/* impresión */
const ltFila = p => p.lt && p.lt.length ? `<tr><th>Libros de texto</th><td>${p.lt.map(x => `${ltLibro(x)}, ${ltPags(x)}: <i>${esc(x.t)}</i>`).join("<br>")}</td></tr>` : "";
const ltSesDoc = s => s.lt ? `<br><i>Libros de texto: ${esc(s.lt)}</i>` : "";
/* demostración: Tlami menciona las páginas de la sesión */
const _ltDemoPost = demoPost; demoPost = async function (a, d) { const j = await _ltDemoPost(a, d); if (a === "aulaIA" && d.libros && j && j.r) { const u = (x, l) => { if (l && x.desarrollo) x.desarrollo += "\n4. (10 min) En equipos, lean y comenten " + l + ", y realicen la actividad que ahí se propone."; }; if (j.r.sesiones && d.modo === "contexto") j.r.sesiones.forEach((x, i) => u(x, ((d.sesiones || [])[i] || {}).lib)); else if (d.modo === "sesion") u(j.r, d.libro); } return j; };
