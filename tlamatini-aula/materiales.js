/* ===== Tlamatini Aula · Mis materiales (dic 2026) =====
   Inventario opcional de los materiales con los que cuenta el docente. Si lo agrega, Tlami planea con lo que tiene;
   si no, al crear la planeación Tlami le dice qué materiales se requieren en cada sesión.
   Se guarda en el dispositivo (D.mat), como todo lo demás: lo que hace en su cel se queda en su cel. */
const MAT_CATS = [
  ["Papelería", ["Hojas blancas", "Hojas de color", "Cartulinas", "Papel bond o rotafolio", "Papel kraft", "Marcadores", "Plumones para pizarrón", "Colores", "Crayolas", "Tijeras", "Pegamento", "Cinta adhesiva", "Fólders"]],
  ["Arte y manualidades", ["Pinturas", "Pinceles", "Plastilina", "Estambre", "Palitos de madera", "Fomi", "Papel crepé", "Revistas para recortar"]],
  ["Matemáticas", ["Regletas", "Material base 10", "Ábaco", "Geoplano", "Dados", "Dominó", "Juego de geometría", "Reglas", "Balanza", "Cinta métrica", "Dinero didáctico", "Reloj didáctico", "Fichas o semillas para contar"]],
  ["Lectura y escritura", ["Libros de texto gratuitos", "Biblioteca de aula", "Cuentos", "Diccionarios", "Periódicos", "Tarjetas de palabras", "Alfabeto móvil", "Lotería"]],
  ["Ciencias", ["Lupas", "Frascos", "Vasos y recipientes", "Imanes", "Termómetro", "Semillas", "Macetas y tierra", "Mapas", "Globo terráqueo"]],
  ["Tecnología", ["Proyector", "Pantalla o televisión", "Bocina", "Computadora", "Tabletas", "Internet en el salón", "Impresora", "Celular del docente"]],
  ["Patio y Educación Física", ["Balones", "Cuerdas", "Aros", "Conos", "Paliacates", "Silbato"]],
  ["Espacios de la escuela", ["Patio", "Cancha", "Biblioteca escolar", "Huerto escolar", "Aula de medios", "Comedor"]],
  ["Reciclables", ["Botellas de plástico", "Cajas de cartón", "Tapas de plástico", "Rollos de papel", "Periódico viejo", "Envases"]]];
const MAT_PEND = new Set();
function matD() { if (!D.mat || !Array.isArray(D.mat.l)) D.mat = { l: [], no: false }; return D.mat; }
const matTxt = () => matD().l.join(", ");
const matUsa = P => matD().l.length && P.mat !== false ? matTxt() : "";
const matDe = p => p && p.inv && matD().l.length ? matTxt() : "";
/* separa «tijeras, cartulina (1 por equipo), pegamento» sin cortar lo que va entre paréntesis */
function matPartes(t) { const out = []; let cur = "", n = 0;
  for (const ch of String(t || "")) { if (ch === "(") n++; if (ch === ")") n = Math.max(0, n - 1); if ((ch === "," || ch === ";" || ch === "\n") && !n) { out.push(cur); cur = ""; } else cur += ch; }
  out.push(cur); return out.map(x => x.replace(/^[\s•·\-–*]+|[\s.]+$/g, "").trim()).filter(x => x.length > 1); }
/* ¿este material está en el inventario? (comparación flexible: «cartulina» = «Cartulinas») */
function matTiene(x) { const a = nrm(x).replace(/\(.*?\)/g, ""), raiz = w => w.replace(/(es|s)$/, "");
  return matD().l.some(m => { const b = nrm(m); if (a.includes(b) || b.includes(a.trim())) return true;
    return b.split(" ").filter(w => w.length > 3).some(w => a.split(" ").some(v => v.length > 3 && raiz(v) === raiz(w))); }); }
/* materiales de una sesión: los que listó Tlami o, si aún no hay, los de las dinámicas elegidas */
function matSes(s) { if (s.mat) return s.mat; const di = dinDe(s.inicio && s.inicio.din), dc = dinDe(s.cierre && s.cierre.din); return [di && di.mat, dc && dc.mat].filter(Boolean).join(", "); }
function matTodos(p) { const vistos = new Set(), out = []; p.sesiones.forEach(s => matPartes(matSes(s)).forEach(x => { const k = nrm(x); if (!vistos.has(k)) { vistos.add(k); out.push(x); } })); return out; }

/* ---------- tarjeta al crear la planeación ---------- */
function matCard(P) { const M = matD(), n = M.l.length;
  if (!n && M.no) return `<section class="card mt" id="matC"><h3>Materiales para sus clases</h3><p class="small">Al crear la planeación, Tlami le dirá qué materiales se requieren en cada sesión.</p><div class="fila mt"><button class="btn s" id="matE">${ic("mas", 16)} Agregar mi inventario de materiales</button></div></section>`;
  if (!n) return `<section class="card mt" id="matC" style="border:2px solid var(--jade)"><h3>${ic("chispa", 18)} ¿Quiere agregar su inventario de materiales?</h3>
    <p class="small">Si Tlami sabe con qué materiales cuenta, arma las actividades con lo que usted tiene en su salón y en su escuela. Es opcional, se hace una sola vez y sirve para todas sus planeaciones.</p>
    <p class="small muted">Si prefiere no hacerlo, al crear la planeación Tlami le dirá qué materiales se requieren para cada clase.</p>
    <div class="fila mt"><button class="btn s p" id="matE">${ic("check", 16)} Sí, agregar mis materiales</button><button class="btn s" id="matNo">No, gracias</button></div></section>`;
  return `<section class="card mt" id="matC"><h3>Sus materiales <span class="tag g" style="font-size:12px;vertical-align:middle">Opcional</span></h3>
    <p class="small"><b style="color:#1E8E5A">✓ Tiene ${n} material${n === 1 ? "" : "es"} en su inventario.</b></p>
    <p class="small muted" style="max-height:3.2em;overflow:hidden">${esc(M.l.join(" · "))}</p>
    <label class="rev-chk mt"><input type="checkbox" id="matUsa" ${P.mat === false ? "" : "checked"}> Planear con los materiales que tengo (Tlami arma las actividades con ellos)</label>
    <div class="fila mt"><button class="btn s" id="matE">${ic("lapiz", 16)} Editar mi inventario</button></div></section>`; }
function matCablear(P, repinta) {
  $("#matE") && ($("#matE").onclick = () => matEditor(repinta));
  $("#matNo") && ($("#matNo").onclick = () => { matD().no = true; guardar(); repinta(); toast("Listo. Al crear la planeación Tlami le dirá qué materiales se requieren."); });
  $("#matUsa") && ($("#matUsa").onchange = e => { P.mat = e.target.checked; }); }

/* ---------- editor del inventario ---------- */
function matEditor(listo) { const M = matD(), sel = new Set(M.l), sug = new Set(MAT_CATS.flatMap(c => c[1]));
  const pinta = v => { const otros = [...sel].filter(x => !sug.has(x));
    v.querySelector("#matCuerpo").innerHTML = MAT_CATS.map(([cat, L]) => `<div class="campo"><span>${cat}</span><div class="chips">${L.map(x => `<button class="chip" data-mt="${esc(x)}" aria-pressed="${sel.has(x)}">${esc(x)}</button>`).join("")}</div></div>`).join("")
      + `<div class="campo"><span>Otros materiales</span>${otros.length ? `<div class="chips">${otros.map(x => `<button class="chip" data-mt="${esc(x)}" aria-pressed="true" title="Tocar para quitar">${esc(x)} ✕</button>`).join("")}</div>` : `<small>Lo que tenga y no esté en la lista: escríbalo abajo.</small>`}</div>`;
    v.querySelector("#matN").textContent = sel.size ? sel.size + " seleccionado" + (sel.size === 1 ? "" : "s") : "Ninguno seleccionado";
    v.querySelectorAll("[data-mt]").forEach(b => b.onclick = () => { const x = b.dataset.mt; sel.has(x) ? sel.delete(x) : sel.add(x); pinta(v); }); };
  dlg(`<h3>Mis materiales</h3><p class="small muted">Toque los materiales con los que cuenta en su salón o en su escuela. Tlami los usará para planear. Se guarda solo en este dispositivo.</p>
    <div id="matCuerpo" class="mt"></div>
    <div class="fila mt" style="flex-wrap:nowrap"><input id="matOtro" placeholder="Ej. Pelotas de esponja, 10 tijeras, mesa de arena" style="flex:1;min-width:0"><button class="btn s" id="matAdd">${ic("mas", 16)} Agregar</button></div>
    <p class="small muted mt">Puede escribir varios separados por comas.</p>
    <div class="fila fin mt" style="align-items:center"><span class="small muted" id="matN" style="flex:1"></span><button class="btn" id="matX">Cancelar</button><button class="btn p" id="matOk">${ic("check", 16)} Guardar</button></div>`, v => {
    const add = () => { const t = v.querySelector("#matOtro"); matPartes(t.value).forEach(x => { const y = x.charAt(0).toUpperCase() + x.slice(1); if (![...sel].some(z => nrm(z) === nrm(y))) sel.add(y.slice(0, 80)); }); t.value = ""; pinta(v); };
    v.querySelector("#matAdd").onclick = add; v.querySelector("#matOtro").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
    v.querySelector("#matX").onclick = cerrarDlg;
    v.querySelector("#matOk").onclick = () => { if (v.querySelector("#matOtro").value.trim()) add(); M.l = [...sel].slice(0, 150); M.no = false; guardar(); cerrarDlg();
      toast(M.l.length ? "<b>Inventario guardado.</b> Tlami planeará con sus " + M.l.length + " materiales." : "Inventario vacío. Tlami le dirá qué materiales se requieren."); listo && listo(); };
    pinta(v); }); }

/* ---------- lista de materiales de una planeación ---------- */
async function matPedir(p, g, silencio) { if (MAT_PEND.has(p.id)) return false; MAT_PEND.add(p.id); if (!silencio) tlamiEspera("Revisando cada sesión para decirle qué materiales se requieren.");
  try { const j = await aulaPost("aulaIA", { modo: "materiales", grados: g.grados, nivel: nivelTxt(g), disciplina: p.disc || "", titulo: p.titulo, campo: p.disc ? p.disc + " (campo formativo " + p.campo + ")" : p.campo, producto: p.producto, materiales: matDe(p),
      sesiones: p.sesiones.map(s => { const di = dinDe(s.inicio.din), dc = dinDe(s.cierre.din); return { fase: s.fase, des: s.desarrollo, ini: [di && di.n + ": " + di.prop, s.inicio.txt].filter(Boolean).join(" "), cie: [dc && dc.n + ": " + dc.prop, s.cierre.txt].filter(Boolean).join(" ") }; }) }, 90000);
    (j.r && j.r.sesiones || []).forEach((x, i) => { const s = p.sesiones[i]; if (s && x && x.materiales) s.mat = x.materiales; }); guardar(); MAT_PEND.delete(p.id); if (!silencio) cerrarDlg();
    if (S.v === "plan" && S.id === p.id) re(); return true; }
  catch (e) { MAT_PEND.delete(p.id); if (!silencio) { cerrarDlg(); tlamiError(e); } else if (S.v === "plan" && S.id === p.id) re(); return false; } }
/* al crear una planeación: si Tlami no listó los materiales, los pide sin hacer esperar al docente */
function matFaltan(p, g) { if (!p.sesiones.some(s => s.mat)) matPedir(p, g, true); }
function matPlanHTML(p) { const L = matTodos(p), inv = matD().l.length, lista = p.sesiones.some(s => s.mat);
  const chips = L.map(x => { const t = inv && matTiene(x); return `<span class="tag ${t ? "" : "g"}" style="font-size:13px;padding:5px 10px">${t ? "✓ " : ""}${esc(x)}</span>`; }).join(" ");
  return `<h2 class="sec-t">Materiales que se requieren<small>${p.inv ? "Planeada con su inventario de materiales." : "Para tenerlos listos antes de cada clase."}</small></h2><section class="card" id="matP">
    ${MAT_PEND.has(p.id) ? `<p class="small">${ic("chispa", 14)} Tlami está revisando las sesiones para decirle qué materiales se requieren…</p>` : ""}
    ${L.length ? `<div class="tags">${chips}</div>${inv ? `<p class="small muted mt">✓ = lo tiene en su inventario. Lo demás conviene conseguirlo o cambiarlo por algo parecido.</p>` : ""}<p class="small muted mt">En cada sesión verá los materiales de esa clase.</p>`
      : MAT_PEND.has(p.id) ? "" : `<p class="small">Aún no hay lista de materiales para esta planeación.</p>`}
    <div class="fila mt">${MAT_PEND.has(p.id) ? "" : `<button class="btn s tlami-b" id="matPd">${ic("chispa", 16)} ${lista ? "Actualizar la lista con Tlami" : "Pedir a Tlami la lista de materiales"}</button>`}<button class="btn s" id="matInv">${ic("lista", 16)} ${inv ? "Mis materiales" : "Agregar mi inventario"}</button></div></section>`; }
function matPlanEnlazar(p, g) {
  $("#matPd") && ($("#matPd").onclick = () => matPedir(p, g, false));
  $("#matInv") && ($("#matInv").onclick = () => matEditor(() => re()));
  $$("[data-sm]").forEach(x => x.onchange = () => { p.sesiones[+x.dataset.sm].mat = x.value.trim(); guardar(); }); }
