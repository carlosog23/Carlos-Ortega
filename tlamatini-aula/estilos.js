/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Estilos de aprendizaje del grupo (opcional, dic 2026): el docente anota cuántos alumnos prefieren cada forma de aprender.
   Se guarda en el grupo (g.esa: { v: { grado: { vis, aud, lec, kin, mix } }, f }), solo cantidades, sin nombres.
   Con eso Tlami varía las actividades de cada sesión y escribe cómo participa cada estilo; sale también en la planeación impresa.
   Todas las sesiones combinan varias formas de aprender: no se separa al grupo ni se encasilla a ningún alumno. */
"use strict";
const ESA = [["vis", "Visual", "Aprenden mejor viendo: imágenes, colores, esquemas, videos", "#24427A", "Organizadores gráficos, carteles, imágenes y demostraciones en el pizarrón."],
  ["aud", "Auditivo", "Aprenden mejor escuchando y platicando", "#C2603A", "Lectura en voz alta, diálogo, canciones, rimas y explicaciones entre compañeros."],
  ["lec", "Lectura y escritura", "Aprenden mejor leyendo y tomando notas", "#6B3F7A", "Textos breves, listas, resúmenes, fichas y registro en el cuaderno."],
  ["kin", "Kinestésico", "Aprenden mejor haciendo, tocando y moviéndose", "#1E8E5A", "Material concreto, experimentos, dramatización, maquetas y juegos con movimiento."],
  ["mix", "Combinado", "Usan varias formas por igual", "#8A5A08", "Elegir cómo presentar lo aprendido: dibujo, texto, voz o representación."]];
const esaAplica = g => !!g && !APP_ESP;
const esaV = g => (g && g.esa && g.esa.v) || {};
const esaN = (g, k) => (g ? g.grados : []).reduce((t, gr) => t + (+((esaV(g)[gr] || {})[k]) || 0), 0);
const esaTotal = g => ESA.reduce((t, e) => t + esaN(g, e[0]), 0);
const esaLista = o => ESA.filter(e => +o[e[0]] > 0).sort((a, b) => o[b[0]] - o[a[0]]).map(e => `${e[1].toLowerCase()}: ${o[e[0]]}`).join(", ");
/* texto breve: «visual: 10, kinestésico: 8…»; en multigrado, por grado */
function esaTxt(g) { if (!esaAplica(g) || !esaTotal(g)) return ""; const V = esaV(g);
  return g.grados.length > 1 ? g.grados.filter(gr => esaLista(V[gr] || {})).map(gr => `${gr}.° — ${esaLista(V[gr])}`).join("; ") : esaLista(V[g.grados[0]] || {}); }
const esaUsa = (g, P) => P && P.esa === false ? "" : esaTxt(g);
/* lo que se manda a Tlami para una planeación ya creada (p.esa: los estilos con los que se planeó) */
const esaDe = p => p && p.esa ? p.esa.t : "";
const esaFoto = g => ({ t: esaTxt(g), n: Object.fromEntries(ESA.map(e => [e[0], esaN(g, e[0])])) });
const esaBarras = n => { const T = ESA.reduce((t, e) => t + (+n[e[0]] || 0), 0); if (!T) return "";
  return `<div style="display:grid;gap:7px">${ESA.filter(e => +n[e[0]]).sort((a, b) => n[b[0]] - n[a[0]]).map(e => `<div><div class="fila small" style="justify-content:space-between;gap:8px;margin-bottom:3px"><span>${e[1]}</span><b>${n[e[0]]} ${+n[e[0]] === 1 ? "alumno" : "alumnos"}</b></div><div style="height:10px;border-radius:6px;background:rgba(128,110,85,.18);overflow:hidden"><i style="display:block;height:10px;border-radius:6px;width:${Math.round(100 * n[e[0]] / T)}%;background:${e[3]}"></i></div></div>`).join("")}</div>`; };

/* ---------- tarjeta al crear la planeación ---------- */
function esaCard(g, P) { if (!esaAplica(g)) return ""; const n = esaTotal(g);
  if (!n) return `<section class="card mt" id="esaC"><h3>Estilos de aprendizaje de su grupo <span class="tag g" style="font-size:12px;vertical-align:middle">Opcional</span></h3><p class="small">Anote cuántos alumnos aprenden mejor viendo, escuchando, leyendo o haciendo. Tlami variará las actividades y escribirá en cada sesión cómo participa cada estilo.</p><div class="fila mt"><button class="btn s p" id="esaE">${ic("mas", 16)} Agregar los estilos</button><button class="btn s" data-eq="1">${ic("lista", 16)} Aplicar cuestionario</button></div></section>`;
  return `<section class="card mt" id="esaC"><h3>Estilos de aprendizaje de su grupo</h3><div class="mt">${esaBarras(esaFoto(g).n)}</div>
    <label class="rev-chk mt"><input type="checkbox" id="esaU" ${P.esa === false ? "" : "checked"}> Tomarlos en cuenta en esta planeación</label><div class="fila mt"><button class="btn s" id="esaE">${ic("lapiz", 16)} Editar cantidades</button></div></section>`; }
function esaCablear(g, P, repinta) { $("#esaE") && ($("#esaE").onclick = () => { repinta(); esaEditor(g, repinta); }); $("#esaC [data-eq]") && ($("#esaC [data-eq]").onclick = () => { repinta(); ir("esaCuest"); }); $("#esaU") && ($("#esaU").onchange = e => { P.esa = e.target.checked; }); }

/* ---------- capturar cantidades ---------- */
function esaEditor(g, listo) { const mg = g.grados.length > 1, V = {}; g.grados.forEach(gr => V[gr] = Object.assign({}, esaV(g)[gr]));
  const al = gr => activos(g).filter(a => !mg || +a.g === +gr).length;
  const suma = gr => ESA.reduce((t, e) => t + (+V[gr][e[0]] || 0), 0);
  const nota = gr => { const s = suma(gr), n = al(gr); return !n ? `${s} ${s === 1 ? "alumno anotado" : "alumnos anotados"}` : s === n ? `✓ ${s} de ${n} alumnos` : s < n ? `${s} de ${n} alumnos · ${n - s === 1 ? "falta 1" : "faltan " + (n - s)}` : `${s} anotados, pero en su lista hay ${n}`; };
  dlg(`<h3>Estilos de aprendizaje · ${esc(grNom(g))}</h3><p class="small muted">¿Cuántos alumnos aprenden mejor de cada forma? Ponga a cada alumno en una sola. Si no está seguro, anótelo en «Combinado»; puede cambiarlo cuando quiera.</p>
   ${g.grados.map(gr => `${mg ? `<h3 class="mt" style="margin-bottom:0">${gr}.° grado</h3>` : ""}<div class="lista mt">${ESA.map(([k, n, d]) => `<div class="it" style="gap:8px"><span class="tx"><b>${n}</b><small>${d}</small></span><span class="fila" style="flex-wrap:nowrap;gap:4px"><button type="button" class="btn s" data-em="${gr}|${k}|-1" aria-label="Uno menos en ${n}">−</button><input type="number" inputmode="numeric" min="0" max="60" data-ei="${gr}|${k}" value="${V[gr][k] || ""}" placeholder="0" aria-label="Alumnos: ${n}${mg ? ", " + gr + ".°" : ""}" style="width:54px;text-align:center;padding:8px 4px;border:1px solid var(--linea,#D9CDB8);border-radius:10px;background:transparent;color:inherit;font:inherit"><button type="button" class="btn s" data-em="${gr}|${k}|1" aria-label="Uno más en ${n}">+</button></span></div>`).join("")}</div><p class="small mt" data-en="${gr}"></p>`).join("")}
   <div class="fila fin mt"><button class="btn" id="esX">Cancelar</button><button class="btn p" id="esOk">${ic("check", 16)} Guardar</button></div>`, v => {
    const poner = (gr, k, x) => { V[gr][k] = Math.max(0, Math.min(60, Math.round(+x) || 0)); v.querySelector(`[data-en="${gr}"]`).textContent = nota(gr); };
    g.grados.forEach(gr => v.querySelector(`[data-en="${gr}"]`).textContent = nota(gr));
    v.querySelectorAll("[data-ei]").forEach(i => i.oninput = () => { const [gr, k] = i.dataset.ei.split("|"); poner(gr, k, i.value); });
    v.querySelectorAll("[data-em]").forEach(b => b.onclick = () => { const [gr, k, d] = b.dataset.em.split("|"); poner(gr, k, (+V[gr][k] || 0) + +d); v.querySelector(`[data-ei="${gr}|${k}"]`).value = V[gr][k] || ""; });
    v.querySelector("#esX").onclick = cerrarDlg;
    v.querySelector("#esOk").onclick = () => { if (g.grados.some(suma)) g.esa = { v: V, f: hoy() }; else delete g.esa; guardar(); cerrarDlg(); toast(g.esa ? "<b>Estilos de aprendizaje guardados.</b> Sus planeaciones nuevas los tomarán en cuenta." : "Sin estilos de aprendizaje registrados."); listo && listo(); }; }); }

/* ---------- en «Mi grupo» ---------- */
function esaGrupo(g) { if (!esaAplica(g)) return ""; const n = esaTotal(g);
  return `<section class="card mt" id="esaG"><h3>Estilos de aprendizaje</h3>${n ? `<div class="mt">${esaBarras(esaFoto(g).n)}</div><p class="small muted mt">Actualizado el ${fCorta(g.esa.f)}.</p>` : `<p class="small">Anote cuántos alumnos aprenden mejor viendo, escuchando, leyendo o haciendo, y Tlami lo tomará en cuenta al planear.</p>`}<div class="fila mt"><button class="btn s" id="esaGe">${ic(n ? "lapiz" : "mas", 16)} ${n ? "Editar" : "Agregar"}</button><button class="btn s" data-eq="1">${ic("lista", 16)} Aplicar cuestionario</button></div></section>`; }
const esaGrupoCablear = g => { $("#esaG [data-eq]") && ($("#esaG [data-eq]").onclick = () => { D.gact = g.id; guardar(); ir("esaCuest"); }); $("#esaGe") && ($("#esaGe").onclick = () => esaEditor(g, re)); };

/* ---------- en la planeación ---------- */
function esaPlanHTML(p) { const g = grDe(p.gid); if (!esaAplica(g)) return ""; const e = p.esa, act = esaTxt(g);
  if (!e) return act ? `<h2 class="sec-t">Estilos de aprendizaje</h2><section class="card"><p class="small">Esta planeación se hizo sin tomar en cuenta los estilos de su grupo.</p><div class="fila mt"><button class="btn s tlami-b" id="esaA">${ic("chispa", 16)} Ajustarla a los estilos del grupo</button></div></section>` : "";
  return `<h2 class="sec-t">Estilos de aprendizaje<small>Con los que se hizo esta planeación</small></h2><section class="card">${esaBarras(e.n)}<p class="small mt"><b>Cómo atenderlos</b></p><ul class="small">${ESA.filter(x => +e.n[x[0]]).map(x => `<li><b>${x[1]}:</b> ${x[4]}</li>`).join("")}</ul>
   ${act && act !== e.t ? `<p class="small muted mt">Las cantidades de su grupo cambiaron después.</p>` : ""}${(act && act !== e.t) || !p.sesiones.some(s => s.esa) ? `<div class="fila mt"><button class="btn s tlami-b" id="esaA">${ic("chispa", 16)} Ajustar las sesiones con Tlami</button></div>` : ""}</section>`; }
function esaPlanCablear(p) { const g = grDe(p.gid);
  $$("[data-sea]").forEach(x => x.onchange = () => { p.sesiones[+x.dataset.sea].esa = x.value.trim(); guardar(); });
  const b = $("#esaA"); if (b) b.onclick = async () => { if (p.sesiones.some(s => s.ia || s.inicio.txt) && !(await confirmar("Tlami reescribirá las sesiones para incluir los estilos de aprendizaje. Lo que haya corregido a mano en ellas puede cambiar.", "Ajustar"))) return;
    const antes = p.esa; p.esa = esaFoto(g); if (await contextualizar(p, g, false, !!(g.lectura && p.ctx))) toast("<b>Planeación ajustada</b> a los estilos de su grupo. Revise cada sesión.", 4500); else if (!p.sesiones.some(s => s.esa)) { if (antes) p.esa = antes; else delete p.esa; } guardar(); re(); }; }
const esaSesHTML = (p, s, i) => p.esa || s.esa ? `<label class="campo"><span>Atención a los estilos de aprendizaje</span><textarea class="area" style="min-height:70px" data-sea="${i}" placeholder="Cómo participa cada estilo en esta sesión…">${esc(s.esa || "")}</textarea></label>` : "";
/* renglón de la planeación impresa */
const esaFila = p => p.esa ? `<tr><th>Estilos de aprendizaje del grupo</th><td>${esc(p.esa.t.charAt(0).toUpperCase() + p.esa.t.slice(1))}.${p.sesiones.some(s => s.esa) ? "" : "<br>" + ESA.filter(x => +p.esa.n[x[0]]).map(x => `<b>${x[1]}:</b> ${x[4]}`).join(" ")}</td></tr>` : "";
const esaSesDoc = s => s.esa ? `<br><i>Estilos de aprendizaje: ${esc(s.esa)}</i>` : "";
/* ejemplo para la demostración: Tlami agrega cómo participa cada estilo */
const _esaDemoPost = demoPost; demoPost = async function (a, d) { const j = await _esaDemoPost(a, d); if (a === "aulaIA" && d.aprendizaje && j && j.r) { const t = "Visual: observan el esquema del pizarrón. Auditivo: comentan en parejas. Kinestésico: arman el modelo con material concreto."; if (j.r.sesiones && d.modo !== "materiales") j.r.sesiones.forEach(x => { x.estilos = t; }); else if (d.modo === "sesion") j.r.estilos = t; } return j; };

/* =================== Cuestionario con dibujos ===================
   8 preguntas con 4 dibujos (uno por estilo, en distinto orden). Se imprime y se contesta en papel, o se contesta en la pantalla.
   En la app se guardan solo las respuestas por hoja y el grado (g.esaQ), sin nombres. Si ningún estilo le gana a los demás por 2 o más, queda «Combinado». */
const ESQ = [["Cuando aprendo algo nuevo, me gusta más…", [["vis", "🎬", "ver dibujos o un video"], ["kin", "✋", "intentar hacerlo yo"], ["aud", "👂", "que me lo platiquen"], ["lec", "📖", "leerlo en un libro"]]],
  ["En mi tiempo libre, prefiero…", [["aud", "🎵", "oír música o cantar"], ["lec", "📚", "leer cuentos"], ["kin", "⚽", "jugar y correr"], ["vis", "🎨", "pintar o ver imágenes"]]],
  ["Para aprenderme un poema…", [["lec", "✏️", "lo escribo varias veces"], ["vis", "💭", "imagino cada parte"], ["aud", "📢", "lo repito en voz alta"], ["kin", "💃", "le pongo movimientos"]]],
  ["Para armar un juguete nuevo…", [["kin", "🔧", "pruebo pieza por pieza"], ["aud", "💬", "pido que me expliquen"], ["vis", "📷", "miro la foto de la caja"], ["lec", "📄", "leo las instrucciones"]]],
  ["De un paseo, recuerdo más…", [["vis", "🌄", "los lugares que vi"], ["lec", "📝", "los letreros que leí"], ["kin", "👟", "lo que hice y toqué"], ["aud", "🔊", "lo que oí y platicamos"]]],
  ["Para llegar a un lugar que no conozco…", [["aud", "📞", "que me digan el camino"], ["kin", "🚶", "que me lleven caminando"], ["lec", "📋", "apunto las indicaciones"], ["vis", "🌎", "veo un mapa"]]],
  ["En la escuela, me gusta más cuando…", [["kin", "🔬", "hacemos experimentos"], ["vis", "🌈", "usamos carteles y colores"], ["lec", "📓", "leemos y escribimos"], ["aud", "👥", "platicamos y contamos cuentos"]]],
  ["Para decir lo que aprendí, prefiero…", [["lec", "📰", "escribirlo"], ["aud", "🎤", "contarlo en voz alta"], ["vis", "🖍️", "hacer un dibujo"], ["kin", "🎭", "actuarlo"]]]];
const ESQ_L = ["A", "B", "C", "D"];
const esqN = k => ESA.find(e => e[0] === k)[1];
function esqEstilo(a) { const c = ["vis", "aud", "lec", "kin"].map(k => [k, a.filter(x => x === k).length]).sort((x, y) => y[1] - x[1]); return c[0][1] - c[1][1] >= 2 ? c[0][0] : "mix"; }
const esqHojas = g => (g.esaQ || []).filter(h => g.grados.includes(+h.gr));
function esqCuenta(g) { const V = {}; g.grados.forEach(gr => V[gr] = {}); esqHojas(g).forEach(h => { const k = esqEstilo(h.a); V[h.gr][k] = (V[h.gr][k] || 0) + 1; }); return V; }
const esqSuma = V => Object.fromEntries(ESA.map(e => [e[0], Object.values(V).reduce((t, o) => t + (o[e[0]] || 0), 0)]));

VISTAS.esaCuest = () => { const g = gAct(); if (!g) return VISTAS.inicio(); const H = esqHojas(g), n = H.length, N = activos(g).length;
  return barra(esc(grNom(g)), "Cuestionario de estilos") + `<main class="wrap"><p class="small mt">Son 8 preguntas con dibujos; toma unos 10 minutos. Con los más pequeños, lea cada pregunta en voz alta. No hay respuestas buenas ni malas.</p>
   <section class="card mt"><h3>En papel</h3><p class="small">Imprima la hoja del alumno y saque copias. Incluye una hoja para usted con la clave y el conteo.</p><div class="fila mt"><button class="btn s p" id="eqI">${ic("impr", 16)} Imprimir</button><button class="btn s" id="eqC">${ic("lapiz", 16)} Capturar las hojas contestadas</button></div></section>
   <section class="card mt"><h3>En la pantalla</h3><p class="small">Cada alumno toca el dibujo que más se parece a él. Al terminar, pase el dispositivo al siguiente.</p><div class="fila mt"><button class="btn s p" id="eqP">${ic("play", 16)} Empezar</button></div></section>
   <section class="card mt" id="eqR"><h3>Conteo${n ? ` · ${n}${N ? " de " + N : ""} ${n === 1 && !N ? "alumno" : "alumnos"}` : ""}</h3>${n ? `<div class="mt">${esaBarras(esqSuma(esqCuenta(g)))}</div><p class="small muted mt">«Combinado» es quien eligió dibujos variados, sin que un estilo destaque.</p>
     <div class="fila mt"><button class="btn p" id="eqU">${ic("check", 16)} Usar estas cantidades</button><button class="btn s" id="eqD">Quitar la última</button><button class="btn s r" id="eqB">Empezar de nuevo</button></div>` : `<p class="small muted">Aquí aparecerá el conteo del grupo conforme contesten.</p>`}</section>
   <p class="small muted mt">La app no guarda nombres. El cuestionario es una orientación para variar sus actividades, no un diagnóstico: lo que usted observa en clase cuenta más.</p></main>`; };
ENLAZAR.esaCuest = () => { const g = gAct(); if (!g || !$("#eqI")) return;
  $("#eqI").onclick = () => imprimir(esqDoc(g)); $("#eqC").onclick = () => esqGrado(g, gr => esqCapturar(g, gr)); $("#eqP").onclick = () => esqGrado(g, gr => esqPantalla(g, gr));
  $("#eqU") && ($("#eqU").onclick = async () => { if (esaTotal(g) && !(await confirmar("Se reemplazarán las cantidades que tiene anotadas en los estilos de aprendizaje.", "Reemplazar"))) return; g.esa = { v: esqCuenta(g), f: hoy() }; guardar(); re(); toast("<b>Listo.</b> Tlami tomará en cuenta estos estilos en sus planeaciones nuevas.", 4500); });
  $("#eqD") && ($("#eqD").onclick = () => { const u = esqHojas(g).pop(); g.esaQ = g.esaQ.filter(h => h !== u); guardar(); re(); toast("Se quitó la última hoja."); });
  $("#eqB") && ($("#eqB").onclick = async () => { if (!(await confirmar("Se borrarán las respuestas del cuestionario. Las cantidades que ya esté usando no cambian.", "Borrar"))) return; delete g.esaQ; guardar(); re(); }); };
function esqGrado(g, f) { if (g.grados.length < 2) return f(g.grados[0]);
  dlg(`<h3>¿De qué grado?</h3><div class="chips mt">${g.grados.map(x => `<button class="chip" data-qg="${x}">${x}.°</button>`).join("")}</div><div class="fila fin mt"><button class="btn" id="qgX">Cancelar</button></div>`, v => { v.querySelector("#qgX").onclick = cerrarDlg; v.querySelectorAll("[data-qg]").forEach(b => b.onclick = () => f(+b.dataset.qg)); }); }
const esqGuardar = (g, gr, a) => { (g.esaQ = g.esaQ || []).push({ gr, a }); guardar(); };
const esqDe = (g, gr) => esqHojas(g).filter(h => +h.gr === +gr).length;
/* el velo no se cierra al tocar fuera: se perderían las respuestas a medias */
const esqFijo = v => v.addEventListener("click", e => { if (e.target === v) e.stopImmediatePropagation(); }, true);
/* el alumno contesta tocando dibujos, una pregunta a la vez */
function esqPantalla(g, gr, a = []) { const i = a.length;
  if (i === ESQ.length) { esqGuardar(g, gr, a); return dlg(`<div style="text-align:center"><div style="font-size:56px" aria-hidden="true">🌟</div><h3>¡Gracias!</h3><p>Ya terminaste. Pasa el dispositivo a tu maestra o maestro.</p><p class="small muted mt">Van ${esqDe(g, gr)} ${g.grados.length > 1 ? "de " + gr + ".° grado" : "contestados"}.</p><div class="fila mt" style="justify-content:center"><button class="btn" id="qpF">Terminar</button><button class="btn p" id="qpS">Siguiente alumno</button></div></div>`, v => { esqFijo(v); v.querySelector("#qpF").onclick = () => { cerrarDlg(); re(); }; v.querySelector("#qpS").onclick = () => esqPantalla(g, gr); }); }
  dlg(`<p class="small muted">Pregunta ${i + 1} de ${ESQ.length}</p><div class="prog"><i style="width:${Math.round(100 * i / ESQ.length)}%"></i></div><h3 class="mt" style="font-size:22px">${ESQ[i][0]}</h3>
   <div class="mt" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${ESQ[i][1].map(([k, e, t], j) => `<button type="button" class="card" data-qo="${j}" style="margin:0;padding:14px 8px;text-align:center;cursor:pointer;color:inherit;font:inherit"><span style="display:block;font-size:46px;line-height:1.2" aria-hidden="true">${e}</span><b style="display:block;margin-top:6px">${t}</b></button>`).join("")}</div>
   <div class="fila mt" style="justify-content:space-between"><button class="btn s" id="qpX">Salir</button>${i ? `<button class="btn s" id="qpA">Regresar</button>` : ""}</div>`, v => { esqFijo(v);
    v.querySelectorAll("[data-qo]").forEach(b => b.onclick = () => esqPantalla(g, gr, a.concat(ESQ[i][1][+b.dataset.qo][0])));
    v.querySelector("#qpX").onclick = () => { cerrarDlg(); re(); }; v.querySelector("#qpA") && (v.querySelector("#qpA").onclick = () => esqPantalla(g, gr, a.slice(0, -1))); }); }
/* el docente pasa las letras de cada hoja */
function esqCapturar(g, gr, R = ESQ.map(() => -1)) {
  dlg(`<h3>Hoja ${esqDe(g, gr) + 1}${g.grados.length > 1 ? " · " + gr + ".° grado" : ""}</h3><p class="small muted">Toque la letra que marcó el alumno en cada pregunta.</p><div class="mt" style="display:grid;gap:8px">${ESQ.map((q, i) => `<div class="fila" style="flex-wrap:nowrap;gap:6px"><b style="width:24px">${i + 1}.</b>${q[1].map((o, j) => `<button type="button" class="chip" data-qr="${i}|${j}" aria-pressed="${R[i] === j}" aria-label="Pregunta ${i + 1}, ${ESQ_L[j]}: ${o[2]}" style="flex:1;min-height:42px;justify-content:center;text-align:center">${ESQ_L[j]}</button>`).join("")}</div>`).join("")}</div>
   <div class="fila fin mt"><button class="btn" id="qcX">Terminar</button><button class="btn p" id="qcOk">Guardar y seguir</button></div>`, v => { esqFijo(v);
    v.querySelectorAll("[data-qr]").forEach(b => b.onclick = () => { const [i, j] = b.dataset.qr.split("|").map(Number); R[i] = j; v.querySelectorAll(`[data-qr^="${i}|"]`).forEach((x, k) => x.setAttribute("aria-pressed", k === j)); });
    v.querySelector("#qcX").onclick = async () => { if (R.some(x => x >= 0) && !(await confirmar("Esta hoja no se ha guardado.", "Salir sin guardarla"))) return esqCapturar(g, gr, R); cerrarDlg(); re(); };
    v.querySelector("#qcOk").onclick = () => { const f = R.map((x, i) => x < 0 ? i + 1 : 0).filter(Boolean); if (f.length > 2) return toast("Faltan las preguntas " + f.join(", ") + "."); esqGuardar(g, gr, R.map((x, i) => x < 0 ? "" : ESQ[i][1][x][0])); const k = esqEstilo(g.esaQ[g.esaQ.length - 1].a); esqCapturar(g, gr); toast("Hoja guardada: " + esqN(k).toLowerCase() + "."); }; }); }
/* hoja del alumno y hoja del docente */
function esqDoc(g) { const S2 = ["vis", "aud", "lec", "kin"];
  return `<div class="doc">${encabezado(g, "¿Cómo me gusta aprender?")}
   <p style="margin:6px 0">Nombre: __________________________________ &nbsp; Grado: ________ &nbsp; Fecha: ______________</p><p style="margin:4px 0 6px">En cada pregunta, encierra <b>un solo dibujo</b>: el que más se parece a ti. No hay respuestas buenas ni malas.</p>
   <table style="table-layout:fixed"><tbody>${ESQ.map((q, i) => `<tr style="break-inside:avoid"><th style="width:24%;font-size:13.5px;text-align:left;vertical-align:middle">${i + 1}. ${q[0]}</th>${q[1].map(([k, e, t], j) => `<td style="text-align:center;vertical-align:middle;padding:3px 4px;height:24mm"><div style="text-align:left;font-size:11px;line-height:1"><b>${ESQ_L[j]}</b></div><div style="font-size:36px;line-height:1.15">${e}</div><div style="font-size:13.5px;line-height:1.15">${t}</div></td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="doc" style="break-before:page;page-break-before:always">${encabezado(g, "Estilos de aprendizaje · Hoja del docente")}
   <h2>Cómo aplicarlo</h2><ol style="margin:4px 0 8px 20px;padding:0"><li>Diga al grupo que no es un examen. Con 1.° y 2.°, lea en voz alta cada pregunta y sus cuatro dibujos.</li><li>Cuente cuántas veces eligió cada estilo con la clave de abajo, o capture las hojas en Tlamatini Aula y la app hace el conteo.</li><li>Si un estilo le gana a los demás por <b>2 o más</b>, ese es el que prefiere. Si no, anótelo en <b>Combinado</b>.</li></ol>
   <h2>Clave</h2><table><thead><tr><th>Pregunta</th>${S2.map(k => `<th class="c">${esqN(k)}</th>`).join("")}</tr></thead><tbody>${ESQ.map((q, i) => `<tr><td>${i + 1}. ${q[0]}</td>${S2.map(k => `<td class="c" style="text-align:center"><b>${ESQ_L[q[1].findIndex(o => o[0] === k)]}</b></td>`).join("")}</tr>`).join("")}</tbody></table>
   <h2>Conteo del grupo</h2><table><thead><tr><th>Estilo</th>${g.grados.map(x => `<th>${x}.° grado</th>`).join("")}${g.grados.length > 1 ? "<th>Total</th>" : ""}</tr></thead><tbody>${ESA.map(e => `<tr><td style="height:9mm">${e[1]}</td>${g.grados.map(() => "<td></td>").join("")}${g.grados.length > 1 ? "<td></td>" : ""}</tr>`).join("")}</tbody></table>
   <p style="font-size:11px;margin-top:8px">Es una orientación para variar las actividades, no un diagnóstico. Todo el grupo aprende mejor cuando ve, escucha, lee, escribe y hace.</p></div>`; }
