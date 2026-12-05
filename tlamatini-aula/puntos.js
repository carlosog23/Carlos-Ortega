/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Puntos y estímulos (dic 2026). Se carga después de mejoras.js.
   Reconocer lo positivo durante la clase con un toque: participa, ayuda, se esfuerza, etc.
   · Solo se suman puntos; nunca se restan ni se exhibe a nadie. No hay tabla de posiciones.
   · Todos los puntos llenan «El frasco del grupo»: al llegar a la meta, el grupo gana el premio que acordaron juntos.
   · Reconocimiento de la semana: imprimir (2 por hoja) o mandar a la familia por WhatsApp.
   · Pantalla para proyectar: el frasco y quiénes destacaron hoy.
   Se guarda en el dispositivo dentro de D.mjPts (viaja en el respaldo). */
"use strict";
const PT_CATS = [
  ["part", "🙋", "Participa", "#1F6F8B"], ["ayuda", "🤝", "Ayuda a un compañero", "#1B7560"], ["equipo", "🧩", "Trabaja en equipo", "#6B3F7A"],
  ["esfuerzo", "💪", "Se esfuerza", "#C2603A"], ["termina", "✅", "Termina su trabajo", "#2E7D4F"], ["acuerdos", "🤲", "Respeta los acuerdos", "#24427A"],
  ["cuida", "🌱", "Cuida el salón y el entorno", "#8A5A08"], ["creativo", "💡", "Tiene una gran idea", "#A94C2A"]];
const ptCat = id => PT_CATS.find(c => c[0] === id) || ["", "⭐", "Estímulo", "#24427A"];
const ptDe = g => { D.mjPts = D.mjPts || {}; const x = D.mjPts[g.id] = D.mjPts[g.id] || {}; x.ev = x.ev || []; x.meta = x.meta || 100; x.premio = x.premio == null ? "" : x.premio; x.vuelta = x.vuelta || 0; return x; };
/* semana de lunes a domingo */
const ptLunes = (k = hoy()) => { const d = new Date(k + "T12:00:00"), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); };
const ptDom = k => { const d = new Date(ptLunes(k) + "T12:00:00"); d.setDate(d.getDate() + 6); return iso(d); };
const ptEnSem = (e, k) => e.f >= ptLunes(k) && e.f <= ptDom(k);
const ptFrasco = P => P.ev.filter(e => (e.v || 0) === P.vuelta).length;
function ptAgregar(g, ids, cat) { const P = ptDe(g), t = Date.now(), f = hoy(), nuevos = ids.map((a, i) => ({ id: t.toString(36) + i, a, c: cat, f, t, v: P.vuelta }));
  const antes = ptFrasco(P); P.ev.push(...nuevos); guardar(); const ahora = ptFrasco(P);
  if (antes < P.meta && ahora >= P.meta) setTimeout(() => ptMetaCumplida(g), 500);
  return nuevos; }
function ptDeshacer(g, nuevos) { const P = ptDe(g), ids = new Set(nuevos.map(n => n.id)); P.ev = P.ev.filter(e => !ids.has(e.id)); guardar(); }
function ptMetaCumplida(g) { const P = ptDe(g); typeof mjBeep === "function" && mjBeep(2);
  dlg(`<div style="text-align:center"><div style="font-size:64px;line-height:1">🎉</div><h2 style="margin:8px 0 4px">¡El grupo llenó el frasco!</h2>
    <p>Juntaron <b>${P.meta}</b> puntos entre todos.${P.premio ? `<br>Se ganaron: <b>${esc(P.premio)}</b>` : ""}</p>
    <p class="small muted">Celébrenlo juntos. Cuando quiera, empiece un frasco nuevo: los puntos de cada alumno se conservan.</p>
    <div class="fila" style="justify-content:center"><button class="btn" id="ptMc">Después</button><button class="btn p" id="ptMn">Empezar frasco nuevo</button></div></div>`, w => {
    w.querySelector("#ptMc").onclick = cerrarDlg; w.querySelector("#ptMn").onclick = () => { P.vuelta++; guardar(); cerrarDlg(); re(); toast("Frasco nuevo. ¡A juntar otra vez!"); }; }); }

/* ---------- vista principal ---------- */
VISTAS.mjPuntos = () => { const g = gAct(); if (!g) return barra("Para el día", "Puntos y estímulos") + `<main class="wrap"><div class="vacio mt">Primero registre su grupo en «Mi grupo».</div></main>`;
  const P = ptDe(g), L = activos(g), k = hoy(), F = S.pt = S.pt || { per: "sem", sel: [] }, sem = P.ev.filter(e => ptEnSem(e, k)), base = F.per === "sem" ? sem : F.per === "hoy" ? P.ev.filter(e => e.f === k) : P.ev;
  const cuenta = {}; base.forEach(e => { cuenta[e.a] = (cuenta[e.a] || 0) + 1; });
  const fr = ptFrasco(P), pct = Math.min(100, Math.round(fr / P.meta * 100)), sinSem = L.filter(a => !sem.some(e => e.a === a.id)), selN = F.sel.length;
  const intro = !D.cfg || !(D.cfg.ptIntro) ? `<section class="card mt pt-intro"><h3>${ic("chispa", 18)} Para reconocer lo positivo</h3>
    <p class="small">Toque a un alumno y elija por qué merece un punto: <b>participa, ayuda, se esfuerza</b>… Solo se suman puntos, nunca se restan, y no hay tabla de posiciones: cada punto llena <b>el frasco del grupo</b>, y al llegar a la meta todos ganan el premio que acordaron juntos.</p>
    <p class="small muted">Sugerencia: procure que, cada semana, todos reciban al menos un reconocimiento.</p><button class="btn s" id="ptIntroOk">Entendido</button></section>` : "";
  return barra("Para el día", "Puntos y estímulos", `<button class="btn s m" id="ptProy">${ic("play", 16)} Proyectar</button>`) + `<main class="wrap">${intro}
   <section class="card mt pt-fr"><div class="pt-frasco" style="--p:${pct}%"><span class="pt-vid"><i></i></span><b>${fr}</b></div>
    <div class="tx"><h3>El frasco del grupo</h3><p class="small">${fr} de ${P.meta} puntos${P.premio ? ` · premio: <b>${esc(P.premio)}</b>` : ""}</p><div class="prog mt"><i style="width:${pct}%"></i></div>
     <p class="small muted mt">${pct >= 100 ? "¡Meta cumplida!" : `Faltan ${P.meta - fr} para la meta.`} ${P.premio ? "" : "Acuerden con el grupo qué ganarán al llenarlo."}</p>
     <div class="fila"><button class="btn s" id="ptMeta">${ic("ajustes", 15)} Meta y premio</button>${pct >= 100 ? `<button class="btn s p" id="ptNuevo">Empezar frasco nuevo</button>` : ""}</div></div></section>
   ${L.length ? `<div class="fila mt" style="justify-content:space-between;align-items:center"><div class="chips">${[["hoy", "Hoy"], ["sem", "Esta semana"], ["todo", "Todo el ciclo"]].map(([v, t]) => `<button class="chip" data-pp="${v}" aria-pressed="${F.per === v}">${t}</button>`).join("")}</div>
     <div class="fila"><button class="btn s" id="ptVarios" aria-pressed="${!!F.multi}">${F.multi ? "Listo" : "Elegir varios"}</button><button class="btn s" id="ptTodos">${ic("grupo", 15)} Todo el grupo</button></div></div>
    ${F.multi ? `<div class="pt-multi mt"><span>${selN ? `<b>${selN}</b> elegidos` : "Toque a los alumnos que quiere reconocer"}</span><button class="btn s p" id="ptDarSel" ${selN ? "" : "disabled"}>Dar punto</button></div>` : ""}
    <div class="pt-grid mt">${L.map(a => { const n = cuenta[a.id] || 0, on = F.sel.includes(a.id), ult = P.ev.filter(e => e.a === a.id && e.f === k).slice(-3);
      return `<button class="pt-al${on ? " on" : ""}" data-pa="${a.id}"><span class="pt-n${n ? "" : " c"}">${n}</span><b>${esc(corto(a.nombre))}</b><small>${ult.length ? ult.map(e => ptCat(e.c)[1]).join(" ") : g.grados.length > 1 && a.g ? a.g + ".°" : "&nbsp;"}</small></button>`; }).join("")}</div>
    <section class="card mt"><h3>Reconocimiento de la semana</h3>
     ${sem.length ? `<p class="small muted">Del ${fCorta(ptLunes(k))} al ${fCorta(ptDom(k))}. Lo que más destacó de cada quien.</p><div class="lista mt">${L.filter(a => sem.some(e => e.a === a.id)).map(a => { const t = ptTop(sem, a.id); return `<div class="it"><div class="av" style="font-size:20px">${ptCat(t[0][0])[1]}</div><div class="tx"><b>${esc(a.nombre)}</b><small>${t.map(([c, n]) => `${esc(ptCat(c)[2])} (${n})`).join(" · ")}</small></div><button class="btn s" data-pw="${a.id}" aria-label="Mandar a la familia">${ic("msj", 16)}</button></div>`; }).join("")}</div>
      <div class="fila mt"><button class="btn" id="ptImp">${ic("impr", 16)} Imprimir reconocimientos</button></div>` : `<p class="small muted">Aún no hay puntos esta semana.</p>`}
     ${sinSem.length && sem.length ? `<p class="small mt pt-falta">${ic("chispa", 14)} Esta semana aún no reconoce a ${sinSem.length === 1 ? "1 alumno" : sinSem.length + " alumnos"}: ${sinSem.slice(0, 6).map(a => esc(corto(a.nombre))).join(", ")}${sinSem.length > 6 ? "…" : ""}. Busque algo positivo en ellos.</p>` : ""}</section>`
    : `<div class="vacio mt">Registre a sus alumnos en «Mi grupo» para darles puntos.</div>`}
   <p class="pie privado">${ic("check", 14)} Los puntos se quedan en su dispositivo. Nadie más los ve.</p></main>`; };
const ptTop = (ev, aid) => { const c = {}; ev.filter(e => e.a === aid).forEach(e => { c[e.c] = (c[e.c] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3); };

ENLAZAR.mjPuntos = () => { const g = gAct(); if (!g) return; const F = S.pt, P = ptDe(g);
  $("#ptIntroOk") && ($("#ptIntroOk").onclick = () => { D.cfg = D.cfg || {}; D.cfg.ptIntro = 1; guardar(); re(); });
  $("#ptProy").onclick = () => ptProyectar(g);
  $("#ptMeta").onclick = () => ptMetaDlg(g);
  $("#ptNuevo") && ($("#ptNuevo").onclick = () => { P.vuelta++; guardar(); re(); toast("Frasco nuevo. ¡A juntar otra vez!"); });
  $$("[data-pp]").forEach(b => b.onclick = () => { F.per = b.dataset.pp; re(); });
  $("#ptVarios") && ($("#ptVarios").onclick = () => { F.multi = !F.multi; F.sel = []; re(); });
  $("#ptTodos") && ($("#ptTodos").onclick = () => ptElegirCat(g, activos(g).map(a => a.id), "Todo el grupo"));
  $("#ptDarSel") && ($("#ptDarSel").onclick = () => ptElegirCat(g, F.sel.slice(), `${F.sel.length} alumnos`, () => { F.sel = []; F.multi = false; }));
  $$("[data-pa]").forEach(b => b.onclick = () => { const id = b.dataset.pa;
    if (F.multi) { F.sel = F.sel.includes(id) ? F.sel.filter(x => x !== id) : F.sel.concat(id); re(); return; }
    const a = (g.alumnos || []).find(x => x.id === id); ptElegirCat(g, [id], a.nombre, null, a); });
  $$("[data-pw]").forEach(b => b.onclick = () => ptWhats(g, (g.alumnos || []).find(x => x.id === b.dataset.pw)));
  $("#ptImp") && ($("#ptImp").onclick = () => ptImprimir(g)); };

/* elegir motivo: un toque da el punto */
function ptElegirCat(g, ids, quien, despues, alumno) { const P = ptDe(g);
  const hist = alumno ? P.ev.filter(e => e.a === alumno.id) : [], tot = hist.length;
  dlg(`<h3 style="margin:0 0 2px">${esc(quien)}</h3><p class="small muted" style="margin:0 0 10px">${alumno ? `${tot} ${tot === 1 ? "punto" : "puntos"} en el ciclo · ` : ""}¿Por qué merece un punto?</p>
   <div class="pt-cats">${PT_CATS.map(([id, e, t, c]) => `<button data-pc="${id}" style="--c:${c}"><span>${e}</span>${esc(t)}</button>`).join("")}</div>
   ${alumno && tot ? `<details class="mt"><summary class="small"><b>Ver sus puntos</b></summary><div class="small mt">${ptTop(hist, alumno.id).map(([c, n]) => `${ptCat(c)[1]} ${esc(ptCat(c)[2])}: <b>${n}</b>`).join("<br>")}</div>
     <div class="lista mt">${hist.slice(-8).reverse().map(e => `<div class="it" style="padding:6px 0"><div class="tx"><small>${ptCat(e.c)[1]} ${esc(ptCat(e.c)[2])} · ${fCorta(e.f)}</small></div><button class="lnk" data-px="${e.id}">Quitar</button></div>`).join("")}</div>
     <div class="fila mt"><button class="btn s" id="ptW1">${ic("msj", 15)} Contarle a la familia</button></div></details>` : ""}
   <div class="fila mt" style="justify-content:flex-end"><button class="btn" id="ptCx">Cancelar</button></div>`, w => {
    w.querySelector("#ptCx").onclick = cerrarDlg;
    w.querySelectorAll("[data-pc]").forEach(b => b.onclick = () => { const c = b.dataset.pc, nuevos = ptAgregar(g, ids, c); cerrarDlg(); despues && despues(); re();
      toast(`${ptCat(c)[1]} <b>+${ids.length > 1 ? ids.length : 1}</b> ${esc(ptCat(c)[2])}${ids.length === 1 ? " · " + esc(corto(quien)) : ""} <button class="lnk" id="ptUndo" style="color:#F4C97A;margin-left:8px">Deshacer</button>`, 4500);
      const u = $("#ptUndo"); u && (u.onclick = () => { ptDeshacer(g, nuevos); re(); toast("Se deshizo."); }); });
    w.querySelectorAll("[data-px]").forEach(b => b.onclick = () => { P.ev = P.ev.filter(e => e.id !== b.dataset.px); guardar(); cerrarDlg(); re(); toast("Punto quitado."); });
    w.querySelector("#ptW1") && (w.querySelector("#ptW1").onclick = () => { cerrarDlg(); ptWhats(g, alumno, true); }); }); }

function ptMetaDlg(g) { const P = ptDe(g);
  dlg(`<h3 style="margin-top:0">Meta y premio del grupo</h3><p class="small muted">Acuérdenlo juntos: cuando el frasco se llene, todo el grupo gana. Que sea algo sencillo y que no cueste dinero.</p>
   <label class="campo"><span>¿Cuántos puntos para llenar el frasco?</span><input type="number" id="ptM" min="10" max="2000" step="10" value="${P.meta}"></label>
   <p class="small muted" style="margin-top:-4px">Con ${activos(g).length} alumnos, ${Math.max(30, activos(g).length * 4)} puntos suelen llenarse en una o dos semanas.</p>
   <label class="campo"><span>Premio que ganarán</span><input id="ptPr" maxlength="80" value="${esc(P.premio)}" placeholder="Ej. juego libre en el patio, película el viernes, elegir la música"></label>
   <div class="chips">${["Juego libre en el patio", "Película el viernes", "Clase al aire libre", "Elegir la dinámica del día", "Convivio sencillo"].map(t => `<button class="chip" data-pz="${esc(t)}">${t}</button>`).join("")}</div>
   <div class="fila mt" style="justify-content:flex-end"><button class="btn" id="ptMx">Cancelar</button><button class="btn p" id="ptMo">Guardar</button></div>`, w => {
    w.querySelectorAll("[data-pz]").forEach(b => b.onclick = () => { w.querySelector("#ptPr").value = b.dataset.pz; });
    w.querySelector("#ptMx").onclick = cerrarDlg;
    w.querySelector("#ptMo").onclick = () => { P.meta = Math.max(10, Math.min(2000, +w.querySelector("#ptM").value || 100)); P.premio = w.querySelector("#ptPr").value.trim(); guardar(); cerrarDlg(); re(); toast("Meta guardada."); }; }); }

/* mensaje a la familia */
function ptWhats(g, a, todo) { if (!a) return; const sem = ptDe(g).ev.filter(e => e.a === a.id && (todo ? true : ptEnSem(e, hoy()))), t = ptTop(sem, a.id);
  const tel = typeof mjTel === "function" ? mjTel(a) : "", nom = corto(a.nombre);
  const txt = `Buen día. Le comparto una buena noticia: ${todo ? "en este ciclo" : "esta semana"} ${nom} destacó en clase por: ${t.map(([c, n]) => `${ptCat(c)[2].toLowerCase()} (${n} ${n === 1 ? "vez" : "veces"})`).join(", ")}. Gracias por apoyarle desde casa; reconózcale también usted su esfuerzo. Atentamente, ${yo().nombre || "su docente"}.`;
  window.open(`https://wa.me/${tel}?text=${encodeURIComponent(txt)}`, "_blank", "noopener"); }

/* imprimir reconocimientos de la semana: 2 por hoja */
function ptImprimir(g) { const k = hoy(), sem = ptDe(g).ev.filter(e => ptEnSem(e, k)), L = activos(g).filter(a => sem.some(e => e.a === a.id));
  if (!L.length) return toast("Aún no hay puntos esta semana.");
  const dir = typeof dirTxt === "function" ? dirTxt(g) : "", fecha = typeof fLarga === "function" ? fLarga(k) : fCorta(k);
  const una = a => { const t = ptTop(sem, a.id); return `<div class="pt-rec">${encabezado(g, "Reconocimiento")}
    <div class="pt-rc"><div class="pt-re">${t.map(([c]) => ptCat(c)[1]).join(" ")}</div><p>Se otorga el presente reconocimiento a</p><h2>${esc(a.nombre)}</h2>
    <p>por destacar esta semana en: <b>${t.map(([c]) => ptCat(c)[2].toLowerCase()).join(", ")}</b>.</p><p class="pt-rf">¡Sigue así! Tu esfuerzo hace mejor a todo el grupo.</p><p class="pt-rd">${esc(g.loc || "")}${g.loc ? ", " : ""}${esc(fecha)}</p></div>
    <table class="firmas"><tr><td>${esc(yo().nombre)}<br>Docente del grupo</td>${dir ? `<td>${esc(dir)}<br>Dirección de la escuela</td>` : ""}</tr></table></div>`; };
  const css = `<style>.pt-rec{height:124mm;box-sizing:border-box;border:2px solid #1F3A6B;border-radius:6mm;padding:6mm 9mm;margin-bottom:6mm;page-break-inside:avoid;position:relative}
   .pt-rec:nth-child(2n+1):not(:first-child){page-break-before:always}.pt-rc{text-align:center}.pt-rc p{margin:2mm 0;font-size:12pt}.pt-rc h2{font:700 22pt/1.1 Georgia,serif;margin:2mm 0;color:#1F3A6B}
   .pt-re{font-size:24pt;margin:1mm 0}.pt-rf{font-style:italic;color:#444}.pt-rd{font-size:10pt!important;color:#333}.pt-rec table.firmas{margin-top:12mm}</style>`;
  imprimir(`${css}<div class="doc">${L.map(una).join("")}</div>`); }

/* pantalla para proyectar */
function ptProyectar(g) { const P = ptDe(g);
  const pinta = c => { const fr = ptFrasco(P), pct = Math.min(100, Math.round(fr / P.meta * 100)), k = hoy(), dh = P.ev.filter(e => e.f === k), nm = [...new Set(dh.map(e => e.a))].map(id => (g.alumnos || []).find(a => a.id === id)).filter(Boolean);
    c.querySelector("#ptPB").innerHTML = `<div class="pt-frasco g" style="--p:${pct}%"><span class="pt-vid"><i></i></span><b>${fr}</b></div><div class="mj-sub">${pct >= 100 ? "¡Llenamos el frasco! 🎉" : `de ${P.meta} puntos`}${P.premio ? ` · ${esc(P.premio)}` : ""}</div>
     ${nm.length ? `<div class="pt-hoy"><b>Hoy destacaron</b>${nm.map(a => `<span>${esc(corto(a.nombre))} ${ptTop(dh, a.id).map(([cc]) => ptCat(cc)[1]).join("")}</span>`).join("")}</div>` : `<div class="mj-sub" style="opacity:.75">Cada vez que alguien participa, ayuda o se esfuerza, el frasco se llena un poco más.</div>`}`; };
  mjProy("El frasco del grupo", `<div id="ptPB" class="mj-pc"></div>`, `<button class="btn m" id="ptPD" style="min-width:200px">${ic("mas", 18)} Dar punto</button>`, c => { pinta(c);
    c.querySelector("#ptPD").onclick = () => { const L = activos(g); dlg(`<h3 style="margin-top:0">¿A quién?</h3><div class="pt-grid">${L.map(a => `<button class="pt-al" data-pq="${a.id}"><b>${esc(corto(a.nombre))}</b></button>`).join("")}</div><div class="fila mt" style="justify-content:flex-end"><button class="btn" id="ptQx">Cerrar</button></div>`, w => {
      w.querySelector("#ptQx").onclick = cerrarDlg;
      w.querySelectorAll("[data-pq]").forEach(b => b.onclick = () => { const a = L.find(x => x.id === b.dataset.pq);
        w.innerHTML = `<h3 style="margin-top:0">${esc(a.nombre)}</h3><div class="pt-cats">${PT_CATS.map(([id, e, t, cc]) => `<button data-pc="${id}" style="--c:${cc}"><span>${e}</span>${esc(t)}</button>`).join("")}</div>`;
        w.querySelectorAll("[data-pc]").forEach(x => x.onclick = () => { ptAgregar(g, [a.id], x.dataset.pc); cerrarDlg(); pinta(c); }); }); }); }; }); }

/* tras elegir alumno al azar: dar punto por participar */
function ptRuletaPunto(aid) { const g = gAct(); if (!g || !aid) return; ptAgregar(g, [aid], "part"); toast(`🙋 <b>+1</b> Participa`); }
