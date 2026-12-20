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
  if (!n) return `<section class="card mt" id="esaC"><h3>Estilos de aprendizaje de su grupo <span class="tag g" style="font-size:12px;vertical-align:middle">Opcional</span></h3><p class="small">Anote cuántos alumnos aprenden mejor viendo, escuchando, leyendo o haciendo. Tlami variará las actividades y escribirá en cada sesión cómo participa cada estilo.</p><div class="fila mt"><button class="btn s p" id="esaE">${ic("mas", 16)} Agregar los estilos</button></div></section>`;
  return `<section class="card mt" id="esaC"><h3>Estilos de aprendizaje de su grupo</h3><div class="mt">${esaBarras(esaFoto(g).n)}</div>
    <label class="rev-chk mt"><input type="checkbox" id="esaU" ${P.esa === false ? "" : "checked"}> Tomarlos en cuenta en esta planeación</label><div class="fila mt"><button class="btn s" id="esaE">${ic("lapiz", 16)} Editar cantidades</button></div></section>`; }
function esaCablear(g, P, repinta) { $("#esaE") && ($("#esaE").onclick = () => esaEditor(g, repinta)); $("#esaU") && ($("#esaU").onchange = e => { P.esa = e.target.checked; }); }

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
  return `<section class="card mt" id="esaG"><h3>Estilos de aprendizaje</h3>${n ? `<div class="mt">${esaBarras(esaFoto(g).n)}</div><p class="small muted mt">Actualizado el ${fCorta(g.esa.f)}.</p>` : `<p class="small">Anote cuántos alumnos aprenden mejor viendo, escuchando, leyendo o haciendo, y Tlami lo tomará en cuenta al planear.</p>`}<div class="fila mt"><button class="btn s" id="esaGe">${ic(n ? "lapiz" : "mas", 16)} ${n ? "Editar" : "Agregar"}</button></div></section>`; }
const esaGrupoCablear = g => { $("#esaGe") && ($("#esaGe").onclick = () => esaEditor(g, re)); };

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
