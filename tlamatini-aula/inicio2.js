/* Tlamatini Aula · Inicio nuevo (en muestra, dic 2026): «Hoy» primero, un solo aviso a la vez, cuatro accesos y una barra fija abajo.
   Se enciende con #nuevo (…/tlamatini-aula/#demo&nuevo) y dura mientras esté abierta la pestaña; a los demás no les cambia nada.
   Para darlo a todos: IN2_TODOS = true. No duplica nada: toma las tarjetas y puertas del inicio de siempre y las acomoda. */
const IN2_TODOS = false;
const IN2 = !APP_PRE && !APP_ESP && (() => { try { if (/[#&]nuevo\b/.test(location.hash)) { sessionStorage.setItem("aula-in2", "1"); history.replaceState(null, "", location.pathname); } return IN2_TODOS || sessionStorage.getItem("aula-in2") === "1"; } catch (e) { return IN2_TODOS; } })();
const IN2_G = {
  planear: ["Planear", "Proyectos, dinámicas y materiales para su clase", "plan", "#24427A", "#E6ECF6", ["planes", "perfil", "documentos", "dinamicas", "herramientasT", "libros", "cuadernos", "avance", "mjHorario"]],
  grupo: ["Mi grupo", "Lista, bitácora, familias y puntos", "grupo", "#1B7560", "#DBEFE8", ["grupo", "asistencia", "mjBitacora", "mjFamilias", "mjPuntos", "mjClase"]],
  evaluar: ["Evaluar", "Exámenes, lectura, resultados y boletas", "eval", "#A94C2A", "#F7E3D8", ["evaluacion", "evalpre", "examenes", "mjLectura", "resultados"]],
  mas: ["Más", "CTE, calendario, su formación y ajustes", "ajustes", "#6B3F7A", "#EEE3F2", ["mjCte", "mjCalendario", "estudio", "visita", "tlamatini", "ajustes"]] };
const in2Puertas = () => { const t = document.createElement("template"); t.innerHTML = VISTAS.inicio(); const L = [...t.content.querySelectorAll(".puerta")]; t.innerHTML = typeof mjPuertasHTML === "function" ? mjPuertasHTML(gAct()) : ""; return L.concat([...t.content.querySelectorAll(".puerta")]); };
const in2Id = el => el.dataset.v || (el.tagName === "A" ? "tlamatini" : "");
VISTAS.in2 = () => { const G = IN2_G[S.h] || IN2_G.mas, g = gAct(); return barra(g ? esc(grNom(g)) : "Tlamatini Aula", G[0]) + `<main class="wrap"><p class="muted mt mb">${G[1]}</p>${S.h === "planear" ? `<button class="btn p full mb" id="in2N">${ic("mas")} Nueva planeación</button>` : S.h === "grupo" ? `<button class="btn p full mb" id="in2L">${ic("lista")} Pasar lista</button>` : ""}<div class="puertas" id="in2P"></div>${S.h === "mas" && !enApp() ? `<button class="btn full mt" id="in2I">${ic("bajar")} Instalar la app en este dispositivo</button>` : ""}${S.h === "mas" ? pie() : ""}</main>`; };
ENLAZAR.in2 = () => { const k = S.h in IN2_G ? S.h : "mas", orden = IN2_G[k][5], todas = Object.values(IN2_G).flatMap(x => x[5]), c = $("#in2P");
  /* si mañana se agrega una puerta que no está en ninguna lista, aparece en «Más»: nada se pierde */
  in2Puertas().filter(el => orden.includes(in2Id(el)) || (k === "mas" && !todas.includes(in2Id(el)))).sort((a, b) => orden.indexOf(in2Id(a)) - orden.indexOf(in2Id(b))).forEach(el => c.appendChild(el));
  $$("#in2P .puerta[data-v]").forEach(b => b.onclick = () => { const v = b.dataset.v; if (v === "grupo" && !gAct()) return ir("grupoForm"); if (VISTAS_CON_GRUPO.includes(v)) return conGrado(() => ir(v)); ir(v); });
  $("#in2N") && ($("#in2N").onclick = () => conGrado(() => lecRecordar(gAct(), () => ir("planNueva")))); $("#in2L") && ($("#in2L").onclick = () => conGrado(() => ir("lista"))); $("#in2I") && ($("#in2I").onclick = instalar); };

/* el inicio: se acomoda lo que ya pintaron aula.js, mejoras.js, foto.js, obsequio.js y comunidad-aula.js */
function in2Inicio() { const main = $("#app main.wrap"); if (!main || !main.querySelector(".portada") || main.querySelector(".in2-ac")) return; main.classList.add("in2");
  const inst = $("#bInst"); inst && inst.remove();
  const hoyC = main.querySelector(".mj-hoy");
  /* 1) avisos: uno a la vez. Los oficiales (suspensión, trabajo a distancia) y el clima se quedan siempre a la vista */
  const caja = main.querySelector(".mj-avq"), oficial = el => /llAv|llDemoAv/.test(el.innerHTML) && !el.querySelector("#llDemoAv") || /#C2410C/.test(el.getAttribute("style") || "") || el.querySelector("#llVer");
  const cand = [...main.querySelectorAll(":scope > section.card, .mj-avq > section, .mj-avq > .card")].filter(el => el !== hoyC && el.id !== "clima" && !oficial(el));
  const peso = el => el.querySelector("#mjAA") ? 0 : el.querySelector("#grOk") ? 1 : el.id === "obsCard" ? 2 : el.id === "mjAvResp" ? 3 : el.id === "docT" ? 4 : el.classList.contains("lec-rec") ? 5 : el.id === "resT" ? 6 : el.querySelector("#estB") ? 7 : el.id === "fotoCard" ? 8 : 9;
  cand.sort((a, b) => peso(a) - peso(b)); caja && caja.remove();
  /* 2) cuatro accesos en lugar de las puertas */
  main.querySelectorAll(".puertas").forEach(p => { const h = p.previousElementSibling; h && h.matches("h2.sec-t") && h.remove(); p.remove(); });
  const ac = document.createElement("div"); ac.className = "in2-ac"; ac.innerHTML = Object.entries(IN2_G).map(([k, [t, s, i, c, cs]]) => `<button class="in2-a" data-in2="${k}" style="--c:${c};--c-s:${cs}"><span class="ic">${ic(i, 26)}</span><b>${t}</b><small>${s}</small></button>`).join("");
  let tras = hoyC || main.querySelector(".portada"); while (tras.nextElementSibling && /^(H2)$/.test(tras.nextElementSibling.tagName)) { tras = tras.nextElementSibling.nextElementSibling || tras.nextElementSibling; }
  tras.after(ac); const cl = $("#clima"); cl && ac.after(cl);
  if (cand.length) { const b = document.createElement("section"); b.className = "in2-av"; let i = 0; try { i = +(sessionStorage.getItem("in2-i") || 0) % cand.length; } catch (e) {}
    b.innerHTML = `<div class="mj-avh"><span>${cand.length > 1 ? `Para usted · <b id="in2An">${i + 1}</b> de ${cand.length}` : "Para usted"}</span>${cand.length > 1 ? `<button class="btn s" id="in2As">Siguiente ${ic("sig", 14)}</button>` : ""}</div>`;
    cand.forEach((el, j) => { el.classList.remove("mt"); el.hidden = j !== i; b.appendChild(el); }); ac.after(b);
    $("#in2As") && ($("#in2As").onclick = () => { cand[i].hidden = true; i = (i + 1) % cand.length; cand[i].hidden = false; $("#in2An").textContent = i + 1; try { sessionStorage.setItem("in2-i", i); } catch (e) {} }); }
  $$("[data-in2]").forEach(b => b.onclick = () => ir("in2", { h: b.dataset.in2 })); }

/* la barra de abajo: la libreta y los protocolos dejan de flotar sobre el texto */
const IN2_SIN = ["bloqueo", "bienvenida", "escuela", "revisar", "admin", "registro", "acceso"];
function in2Barra() { let n = $("#in2B"); const ver = ACCESO_OK && !IN2_SIN.includes(S.v) && !$("#app .fijo"); document.body.classList.toggle("in2-b", ver); if (!ver) { n && n.remove(); return; }
  if (!n) { n = document.createElement("nav"); n.id = "in2B"; n.setAttribute("aria-label", "Menú principal"); document.body.appendChild(n);
    n.onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.b;
      if (k === "inicio") { if (S.v === "inicio") return window.scrollTo({ top: 0, behavior: "smooth" }); return ir("inicio"); }
      if (k === "nota") { const f = $("#ntFab"); return f && f.click(); } if (k === "ppie") return ppAbrirDesdeBoton(); if (S.v === "in2" && S.h === k) return; ir("in2", { h: k }); }; }
  const enPl = IN2_G.planear[5].concat("planNueva", "plan"), act = S.v === "inicio" ? "inicio" : S.v === "in2" ? S.h : /^ppie/.test(S.v) ? "ppie" : enPl.includes(S.v) ? "planear" : IN2_G.mas[5].includes(S.v) ? "mas" : "", num = s => { const x = $(s); return x ? x.textContent : ""; };
  const nota = num("#ntFab .nt-n"), pp = num("#ppFab .n"), sv = d => `<svg class="i" viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">${d}</svg>`;
  const B = [["inicio", "Inicio", sv('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>')], ["planear", "Planear", ic("plan", 23)], ["nota", "Nota", ic("lapiz", 23), nota], ["ppie", "Protocolo", sv('<path d="M7 18v-6a5 5 0 0110 0v6M5 21h14v-3H5zM12 2v2M4.5 5l1.4 1.4M19.5 5l-1.4 1.4"/>'), pp], ["mas", "Más", sv('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>')]];
  n.innerHTML = `<div>${B.map(([k, t, i, c]) => `<button type="button" class="${k}" data-b="${k}" ${act === k ? 'aria-current="page"' : ""}>${i}<span>${t}</span>${c ? `<em>${c}</em>` : ""}</button>`).join("")}</div>`; }
if (IN2) { const st = document.createElement("style"); st.textContent = `
.in2 .portada .marca img{width:36px;height:36px}.in2 .portada .marca{margin-bottom:4px}
@media(max-width:560px){.in2 .portada{padding:18px}.in2 .portada h1{font-size:25px}.in2 .portada .chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-18px;padding-right:18px}.in2 .portada .chip.osc{flex:none;max-width:78%}.in2 .portada .fila{margin-top:14px;flex-wrap:nowrap}.in2 .portada .fila .btn{padding:0 10px;font-size:15.5px;flex:1 1 0;white-space:nowrap}}
.in2-ac{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:16px}@media(max-width:760px){.in2-ac{grid-template-columns:1fr 1fr}}
.in2-a{text-align:left;background:var(--hoja);border:1px solid var(--hilo);border-radius:20px;padding:14px;cursor:pointer;box-shadow:var(--e1);display:flex;flex-direction:column;gap:3px;min-height:128px;transition:transform .15s,box-shadow .15s}.in2-a:hover{transform:translateY(-2px);box-shadow:var(--e2)}
.in2-a .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--c-s);color:var(--c);margin-bottom:4px}.in2-a b{font-family:var(--disp);font-size:20px;font-weight:600}.in2-a small{font-size:14px;line-height:1.35;color:var(--gris)}
.in2-av [hidden]{display:none!important}.in2-av{margin-top:20px}.in2-av .mj-avh{margin-bottom:8px}.in2-av>.card,.in2-av>section{margin-top:0}
#in2B{position:fixed;left:0;right:0;bottom:0;z-index:58;background:var(--hoja);border-top:1px solid var(--hilo);box-shadow:0 -8px 24px -18px rgba(20,30,60,.5);padding:4px 6px calc(4px + env(safe-area-inset-bottom))}
#in2B>div{max-width:560px;margin:0 auto;display:grid;grid-template-columns:repeat(5,1fr)}
#in2B button{position:relative;border:0;background:none;min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--gris);cursor:pointer;border-radius:14px;padding:0}
#in2B button span{font-size:12.5px;font-weight:700;line-height:1.1}#in2B button[aria-current]{color:var(--jade);background:var(--jade-s)}#in2B button.ppie{color:#B91C1C}
#in2B em{position:absolute;top:3px;left:calc(50% + 6px);min-width:18px;height:18px;border-radius:9px;background:#B91C1C;color:#fff;font:800 11px/18px system-ui,sans-serif;text-align:center;padding:0 4px}
body.in2-b .nt-fab,body.in2-b .pp-fab{display:none!important}body.in2-b #avNueva{bottom:76px!important}
@media print{#in2B{display:none!important}}`; document.head.appendChild(st);
  const _in2P = pintar; pintar = function () { _in2P.apply(this, arguments); try { if (S.v === "inicio") in2Inicio(); in2Barra(); const s = $("#dSalir"); if (s) s.addEventListener("click", () => sessionStorage.removeItem("aula-in2"), true); } catch (e) { console.error("Inicio nuevo", e); } };
  if (ACCESO_OK && !$("#velo") && !$("#clase")) re(); }
