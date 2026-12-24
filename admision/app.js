/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Ohtli. Pantallas. */
"use strict";
const $ = s => document.querySelector(s), V = $("#v"), LET = ["A", "B", "C"], EXAMEN = new Date(2027, 4, 15);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const faltan = () => Math.ceil((EXAMEN - Date.now()) / DIA), pct = (a, b) => b ? Math.round(a / b * 100) : 0, s1 = (n, a, b) => `${n} ${n === 1 ? a : b}`;
let vista = "inicio", P = null, reloj = 0, filtro = { a: "", f: "", n: 10 };
const pinta = (h, foco) => { V.innerHTML = h; V.dataset.p = ""; document.body.classList.toggle("examen", vista === "examen"); $("#top").hidden = vista === "examen"; document.querySelectorAll("#tabs button").forEach(b => b.dataset.ir === (({ individual: "practicar", grupo: "practicar", sala: "practicar" })[vista] || vista) ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); scrollTo(0, 0); if (foco !== false) V.focus({ preventScroll: true }); };
function ir(d, x) { clearInterval(reloj); P = null; if (!E.nivel && d !== "cuenta") { vista = "inicio"; return nivel(); } vista = d; PANT[d](x); }
const PANT = { inicio, estudiar, practicar, individual, simulacro, tema, examenInfo, avanceSim };
/* ---------- Inicio ---------- */
function nivel() {
  pinta(`<h1>Prepárate para tu plaza</h1><p>Temas, reactivos de práctica y simulacros para el examen de admisión en educación básica.</p>
  <h3 style="margin-top:26px">¿Para qué nivel vas a presentar?</h3><div class="niv">${Object.entries(NIVELES).map(([k, t]) => `<button type="button" data-niv="${k}">${t}</button>`).join("")}</div>
  <p class="s mut">Lo puedes cambiar después.</p>${DEMO || E.u ? "" : '<p>¿Ya estudiabas en otro dispositivo?</p><button type="button" data-a="yaTengo">Entrar a mi cuenta</button>'}${pie()}`);
}
const hojaDe = a => delNivel().filter(q => q.a === a).map(q => { const x = E.r[q.id]; return `<i class="${!x ? "" : !x[3] ? "v" : x[0] >= 2 ? "x" : "u"}"></i>`; }).join("");
function inicio() {
  const d = faltan(), er = errores().length, re = porRepasar().length, h = totalDia(hoy()), ses = E.h.length + E.s.length + E.g.length;
  pinta(`${DEMO ? '<p class="nota s"><b>Demostración.</b> El avance es inventado y nada se guarda.</p>' : ""}
  ${avisoCuenta()}${avisoSala()}${E.sim ? `<div class="nota"><b>Tienes un simulacro en curso.</b><p>El reloj sigue corriendo, igual que en el examen.</p><button type="button" class="p" data-a="seguir">Continuar</button></div>` : ""}
  ${d > 1 ? `<div class="dias"><strong>${d}</strong><span>días para el examen<br><span class="s mut">15 y 16 de mayo de 2027</span></span></div>` : ""}
  <section class="hoy" style="margin-top:22px"><h2>Tu práctica de hoy</h2><p>${er + re ? `Diez reactivos: ${s1(Math.min(4, er + re), "que toca repasar", "que toca repasar")} y otros de los temas que llevas más bajos.` : "Diez reactivos de los temas que llevas más bajos."}${h ? ` Hoy llevas ${h}.` : ""}</p><button type="button" class="y" data-a="hoy">Empezar</button>${er ? `<button type="button" data-a="errores">Repasar mis errores (${er})</button>` : ""}</section>
  <section><h2>¿Cómo quieres estudiar?</h2>${tarjetasModo()}</section>
  <section><h2>Tu hoja de respuestas</h2><p class="s mut">Cada círculo es un reactivo. Relleno: lo contestaste bien dos veces seguidas. Amarillo: una vez. A la mitad: lo fallaste.</p>
  ${SUB.map(a => { const x = dominio(a); return `<div class="fila"><h3>${TEMAS[a].t}</h3><div class="hoja" role="img" aria-label="${x.dos} dominados, ${x.ok} correctos y ${x.v} vistos de ${x.n}">${hojaDe(a)}</div><div class="row"><span class="s mut">${x.v ? `${x.dos} de ${x.n} dominados` : "Sin empezar"}</span><button type="button" class="l" data-tema="${a}">Estudiar</button></div></div>`; }).join("")}</section>
  ${ses ? `<section><h2>Tu historial</h2><p>${s1(Object.keys(E.d).filter(totalDia).length, "día de estudio", "días de estudio")} y ${s1(ses, "sesión", "sesiones")}. Revisa tus simulacros y cómo vas por tema.</p><button type="button" data-ir="historial">Ver mi historial</button></section>` : ""}
  <section><h2>Conoce el examen</h2><p>Cuántas preguntas trae, cómo se aplica y cuánto vale.</p><button type="button" data-a="info">Ver cómo es</button></section>
  <section><h3>Nivel</h3><div class="ch">${Object.entries(NIVELES).map(([k, t]) => `<button type="button" data-niv="${k}" aria-pressed="${E.nivel === k}">${t}</button>`).join("")}</div>${E.nivel === "otr" ? '<p class="s mut">Practicas con los reactivos comunes a todos los niveles. En tu guía revisa la bibliografía propia de tu función.</p>' : ""}</section>${pie()}`); V.dataset.p = "inicio";
}
const pie = () => `<div class="pie s mut"><p>Los reactivos son originales, escritos para practicar con la estructura de la guía oficial. No son preguntas reales del examen, y esta app no es de la USICAMM.</p><img class="firma" src="firma-autor.svg" alt="Mtro. Carlos Gabriel Ortega Gutiérrez"></div>`;
/* ---------- El examen ---------- */
function examenInfo() {
  vista = "inicio";
  pinta(`<button type="button" class="l" data-ir="inicio">Volver</button><h1>Cómo es el examen</h1>
  <p>Son <b>90 reactivos</b> con <b>tres opciones</b> cada uno y un máximo de <b>4 horas</b>. Te tocan unos 2 minutos y 40 segundos por reactivo.</p>
  <div class="nota"><b>No se puede regresar.</b> Al avanzar ya no puedes ver ni corregir la respuesta anterior. El simulacro de esta app funciona igual.</div>
  <section><h2>Qué evalúa</h2>${[1, 2, 3].map(n => `<p><b>Área ${n}. ${AREAS[n]}</b></p><ul>${SUB.filter(a => a[0] == n).map(a => `<li>${TEMAS[a].t}</li>`).join("")}</ul>`).join("")}<p class="s mut">La guía no dice cuántos reactivos trae cada subárea. En el simulacro van repartidos por igual.</p></section>
  <section><h2>Cómo pregunta</h2>${Object.entries(FORMATOS).map(([k, x]) => `<div class="fila"><h3>${x[0]}</h3><p>${x[1]}</p><p><b>Para resolverlo:</b> ${x[2]}</p><button type="button" class="l" data-fmt="${k}">Practicar este formato</button></div>`).join("")}</section>
  <section><h2>El día de la aplicación</h2><ul><li>Es en línea, en computadora de escritorio o laptop con cámara y micrófono. No se aceptan celulares, tabletas ni Chromebooks.</li><li>Antes hay una autenticación y un simulador oficial, obligatorios, en la misma computadora que vas a usar.</li><li>Ten a la mano folio, contraseña e identificación vigente.</li><li>El reloj empieza a la hora asignada y no se detiene. Si llegas tarde, no se repone el tiempo.</li><li>Usa un solo monitor, sin audífonos, en un cuarto a solas. No leas en voz alta ni consultes nada.</li><li>Conecta la computadora a la corriente y, si puedes, por cable a internet.</li></ul></section>
  <section><h2>Cuánto vale</h2><table><tr><th>Elemento</th><th>Puntos</th></tr>${[["Examen de conocimientos y aptitudes", 30], ["Promedio general de la carrera", 25], ["Experiencia docente", 20], ["Formación docente pedagógica", 15], ["Cursos extracurriculares", 10]].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table></section>
  <section><h2>Fechas para el ciclo 2027-2028</h2><table>${[["Convocatorias de los estados", "29 ene"], ["Citas", "8 al 14 feb"], ["Registro y documentos", "15 feb al 17 mar"], ["Curso de habilidades docentes", "5 abr al 4 may"], ["Examen", "15 y 16 may"], ["Resultados individuales", "4 jun"], ["Listado ordenado", "16 jul"]].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table><p class="s mut">Confírmalas en la convocatoria de tu estado.</p></section>
  <section><h2>Guías oficiales 2026-2027</h2><ul>${GUIAS.map(g => `<li><a href="${g[1]}" target="_blank" rel="noopener">${g[0]}</a></li>`).join("")}<li><a href="https://usicamm.sep.gob.mx/usicamm_dsk08/2026-2027/compilacion/Manual-USICAMM-2026.pdf" target="_blank" rel="noopener">Manual de aplicación</a></li></ul><p class="s mut">Esta app se basa en ellas. Cuando salgan las de 2027-2028, revisa si cambió algo.</p></section>`);
}
/* ---------- Estudiar ---------- */
function estudiar() {
  pinta(`<h1>Estudiar</h1><p>Las seis subáreas que marca la guía oficial.</p>${[1, 2, 3].map(n => `<section><h2>${AREAS[n]}</h2>${SUB.filter(a => a[0] == n).map(a => `<div class="fila"><h3>${TEMAS[a].t}</h3><p>${TEMAS[a].q}</p><button type="button" data-tema="${a}">Abrir</button></div>`).join("")}</section>`).join("")}<section><h2>Cómo pregunta el examen</h2><p>Los cuatro formatos y cómo resolverlos.</p><button type="button" data-a="info">Ver los formatos</button></section>`);
}
function tema(a) {
  vista = "estudiar"; const T = TEMAS[a], nt = TARJETAS.filter(x => x[1] === a).length;
  pinta(`<button type="button" class="l" data-ir="estudiar">Volver</button><h1>${T.t}</h1><p>${T.q}</p>
  <div class="row" style="margin-top:16px"><button type="button" class="p" data-sub="${a}">Practicar 10 reactivos</button><button type="button" data-tar="${a}">Tarjetas (${nt})</button></div>
  <section><h2>Lo que debes dominar</h2><dl>${T.i.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")}</dl></section>
  <section><h2>Qué leer</h2><ul>${T.b.map(x => `<li>${x[1] ? `<a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a>` : x[0]}${x[2] ? `<br><span class="s mut">${x[2]}</span>` : ""}</li>`).join("")}</ul><p class="s mut">Los que no tienen enlace se consultan gratis en la página de tu guía oficial. La guía da una sola lista; el acomodo por tema es de esta app.</p><p>${GUIAS.filter(g => ({ pre: 0, pri: 1, sec: 2 })[E.nivel] === undefined || GUIAS[({ pre: 0, pri: 1, sec: 2 })[E.nivel]] === g).map(g => `<a href="${g[1]}" target="_blank" rel="noopener">Bibliografía de ${g[0].toLowerCase()}</a>`).join("<br>")}</p></section>`);
}
/* ---------- Tarjetas ---------- */
let T = null;
function tarjetas(a) { const n = Date.now(), l = TARJETAS.filter(x => x[1] === a), pend = l.filter(x => !E.t[x[0]] || E.t[x[0]][2] <= n); T = { a, l: mezcla(pend.length ? pend : l).slice(0, 15), i: 0, ver: false, ok: 0 }; tarjeta(); }
function tarjeta() {
  vista = "estudiar"; const x = T.l[T.i];
  if (!x) return pinta(`<h1>Tarjetas terminadas</h1><p>Sabías ${T.ok} de ${T.l.length}. Las que no, vuelven a salir primero.</p><div class="row"><button type="button" class="p" data-tar="${T.a}">Otra ronda</button><button type="button" data-tema="${T.a}">Volver al tema</button></div>`);
  pinta(`<button type="button" class="l" data-tema="${T.a}">Volver al tema</button><p class="s mut">Tarjeta ${T.i + 1} de ${T.l.length}</p><div class="tar"><div>${esc(x[2])}</div>${T.ver ? `<div class="r">${esc(x[3])}</div><p class="s">${esc(x[4])}</p><p class="s mut">${esc(x[5])}</p>` : ""}</div>${T.ver ? '<div class="row"><button type="button" class="p" data-a="supe">La sabía</button><button type="button" data-a="nosupe">Repasar otra vez</button></div>' : '<button type="button" class="y" style="width:100%" data-a="voltear">Ver respuesta</button>'}`);
}
/* ---------- Reactivo ---------- */
const caso = p => p.split("\n").map((l, i, t) => { const m = l.match(/^(\d\.|[a-e]\))\s(.*)$/); if (m) return `<p class="it"><b>${m[1]}</b>${esc(m[2])}</p>`; return i && !m ? `<p class="cab">${esc(l)}</p>` : `<p>${esc(l)}</p>`; }).join("");
const opciones = (q, o, r, ver) => `<div class="op" role="group" aria-label="Opciones">${o.map((k, i) => { const c = ver ? k === 0 ? "bien" : k === r ? "mal" : "" : ""; const ex = ver ? k === 0 ? `<small><b>${r === 0 ? "Correcta." : "Esta es la correcta."}</b> ${esc(q.e)}</small>` : `<small>${k === r ? "<b>No es.</b> " : ""}${esc(q.no[k - 1])}</small>` : ""; return `<button type="button" class="${c}" ${ver ? "disabled" : `data-op="${k}" aria-pressed="${r === k}"`}><span class="b">${LET[i]}</span><span>${esc(q.o[k])}${ex}</span></button>`; }).join("")}</div>`;
/* ---------- Practicar ---------- */
function practicar() {
  pinta(`<h1>Practicar</h1><p>Elige con quién vas a estudiar hoy.</p>${avisoSala()}${tarjetasModo()}<section><h2>Cómo funciona en binas y equipos</h2><ol><li>Una persona crea la sala y comparte el código o el enlace.</li><li>Cada quien contesta la misma pregunta en su dispositivo.</li><li>Si no coinciden, la app les pide platicarlo y ponerse de acuerdo.</li><li>Ven la respuesta, la explicación y dónde leerlo.</li></ol><p class="s mut">Lo que contestas por tu cuenta también cuenta en tu avance personal.</p></section>`);
}
function individual() {
  const er = errores().length, re = porRepasar().length;
  pinta(`<button type="button" class="l" data-ir="practicar">Volver</button><h1>Práctica individual</h1><p>Contestas uno por uno y ves enseguida por qué acertaste o fallaste.</p>
  ${er ? `<div class="nota"><b>${s1(er, "error por corregir", "errores por corregir")}</b><p>Salen de aquí cuando los contestas bien.</p><button type="button" class="y" data-a="errores">Repasar mis errores</button></div>` : ""}${re ? `<div class="nota"><b>${s1(re, "reactivo que conviene repasar", "reactivos que conviene repasar")} hoy</b><p>Ya los sabías; repásalos antes de que se olviden.</p><button type="button" data-a="repasar">Repasar</button></div>` : ""}
  <section><h2>Arma tu práctica</h2><h3 style="margin-top:14px">Tema</h3><div class="ch"><button type="button" data-fa="" aria-pressed="${!filtro.a}">Todos</button>${SUB.map(a => `<button type="button" data-fa="${a}" aria-pressed="${filtro.a === a}">${TEMAS[a].t}</button>`).join("")}</div>
  <h3>Formato</h3><div class="ch"><button type="button" data-ff="" aria-pressed="${!filtro.f}">Todos</button>${Object.entries(FORMATOS).map(([k, x]) => `<button type="button" data-ff="${k}" aria-pressed="${filtro.f === k}">${x[0]}</button>`).join("")}</div>
  <h3>Cuántos</h3><div class="ch">${[5, 10, 20].map(n => `<button type="button" data-fn="${n}" aria-pressed="${filtro.n === n}">${n}</button>`).join("")}</div>
  <button type="button" class="p" style="width:100%" data-a="practicar">Empezar</button></section>`);
}
function empezar(l, t) { if (!l.length) return ir("practicar"); P = { a: l.every(q => q.a === l[0].a) ? l[0].a : "", l: l.map(q => ({ q, o: mezcla([0, 1, 2]), r: null })), i: 0, t, ok: 0 }; reactivo(); }
function reactivo() {
  vista = "practicar"; const x = P.l[P.i];
  if (!x) { const mal = P.l.filter(y => y.r !== 0).length; return pinta(`<h1>${P.ok} de ${P.l.length}</h1><p>${mal ? `${s1(mal, "quedó guardado", "quedaron guardados")} en «Mis errores» para que lo intentes de nuevo.` : "Todos correctos. Volverán a salir en unos días para que no se te olviden."}</p><div class="row">${mal ? '<button type="button" class="y" data-a="errores">Repasar mis errores</button>' : ""}<button type="button" class="p" data-a="hoy">Otros diez</button><button type="button" data-ir="inicio">Ir al inicio</button></div>`); }
  const ver = x.r !== null, q = x.q;
  pinta(`<div class="row" style="justify-content:space-between"><button type="button" class="l" data-ir="individual">Salir</button><span class="s mut">${P.i + 1} de ${P.l.length}</span></div><p class="s mut">${TEMAS[q.a].t} · ${FORMATOS[q.f][0]}</p><div class="caso">${caso(q.p)}</div>${opciones(q, x.o, x.r, ver)}${ver ? `<p class="s"><b>Dónde leerlo:</b> ${esc(q.fu)}</p><button type="button" class="p" style="width:100%" data-a="sig">${P.i + 1 < P.l.length ? "Siguiente" : "Ver resultado"}</button>` : ""}`, false);
}
/* ---------- Simulacro ---------- */
function simulacro() {
  if (E.sim) return pinta(`<h1>Simulacro en curso</h1><p>Vas en el reactivo ${E.sim.i + 1} de ${E.sim.l.length}. El reloj no se detiene.</p><div class="row"><button type="button" class="p" data-a="seguir">Continuar</button><button type="button" data-a="soltar">Terminar y ver resultado</button></div>`);
  pinta(`<h1>Simulacro</h1><p>Como en el examen: con reloj, sin ayuda y sin regresar. Al final ves tus aciertos por tema y la explicación de cada error.</p>${Object.entries(SIMS).map(([k, c]) => `<div class="fila"><div class="row"><div><h3>${c.t}</h3><span class="mut">${c.n} reactivos, ${c.m >= 60 ? c.m / 60 + " horas" : c.m + " minutos"}</span></div><button type="button" class="${k === "c" ? "p" : ""}" data-sim="${k}">Empezar</button></div></div>`).join("")}<div class="nota"><b>Antes de empezar</b><p>Lo mejor es hacer el completo en computadora, de una sola sentada, para acostumbrarte a las 4 horas. Si cierras la app puedes volver, pero el tiempo sigue corriendo.</p></div><p class="s mut">Conviene haber practicado los seis temas antes del completo: así los reactivos te miden mejor.</p>`);
}
let elegida = null;
function examen() {
  const s = E.sim; if (!s) return ir("simulacro"); if (Date.now() >= s.fin || s.i >= s.l.length) return terminar();
  vista = "examen"; elegida = null; const x = s.l[s.i], q = porId[x.id]; if (!q) { s.i++; return examen(); }
  pinta(`<div class="barra" style="margin:-22px calc(50% - 50vw) 0"><div class="in"><span>Reactivo <b>${s.i + 1}</b> de ${s.l.length}</span><span class="reloj" id="rl" role="timer"></span><button type="button" class="l s" data-a="pausa">Salir</button></div><div class="av"><i style="width:${s.i / s.l.length * 100}%"></i></div></div><div class="caso" style="margin-top:20px">${caso(q.p)}</div>${opciones(q, x.o, null, false)}<button type="button" class="p" style="width:100%" data-a="avanzar" disabled>Siguiente</button><p class="s mut" style="text-align:center">Al avanzar ya no podrás regresar.</p>`, false);
  clearInterval(reloj); const tic = () => { const r = Math.max(0, s.fin - Date.now()), m = Math.floor(r / 6e4), e = $("#rl"); if (!e) return clearInterval(reloj); e.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${String(Math.floor(r / 1e3) % 60).padStart(2, "0")}`; if (!r) terminar(); }; tic(); reloj = setInterval(tic, 1000);
}
function terminar() {
  clearInterval(reloj); const s = E.sim, u = calificar(s), min = Math.round((Math.min(Date.now(), s.fin) - s.ini) / 6e4);
  for (const x of s.l) if (x.r !== null && porId[x.id]) anotar(x.id, x.r === 0);
  E.s.push({ i: clave(), t: s.ini, d: hoy(), tipo: s.tipo, n: u.n, ok: u.ok, min, l: s.l.map(x => [x.id, x.r, x.o.join("")]) }); E.sim = null; guardar(); vista = "simulacro"; avanceSim(E.s[E.s.length - 1]);
}
function avanceSim(x) {
  vista = "simulacro"; const u = calificar({ l: x.l.map(y => ({ id: y[0], r: y[1] })) }), mal = x.l.filter(y => y[1] !== 0 && porId[y[0]]);
  const fl = Object.entries(u.a).sort((p, q) => p[1][0] / p[1][1] - q[1][0] / q[1][1])[0];
  pinta(`<h1>${u.ok} de ${u.n} aciertos</h1><p>${pct(u.ok, u.n)} % en ${s1(x.min, "minuto", "minutos")}.${u.sin ? ` ${u.sin === 1 ? "Quedó" : "Quedaron"} ${u.sin} sin contestar.` : ""}</p>${fl && fl[1][0] < fl[1][1] ? `<div class="nota"><b>Empieza por aquí</b><p>Tu tema más bajo fue «${TEMAS[fl[0]].t}».</p><button type="button" class="y" data-tema="${fl[0]}">Estudiarlo</button></div>` : ""}
  <section><h2>Por tema</h2><table>${SUB.filter(a => u.a[a]).map(a => `<tr><td>${TEMAS[a].t}</td><td>${u.a[a][0]} de ${u.a[a][1]}</td></tr>`).join("")}</table></section><section><h2>Por formato</h2><table>${Object.entries(u.f).map(([k, y]) => `<tr><td>${FORMATOS[k][0]}</td><td>${y[0]} de ${y[1]}</td></tr>`).join("")}</table></section>
  ${mal.length ? `<section><h2>Lo que fallaste</h2>${mal.map(y => { const q = porId[y[0]]; return `<details class="fila" style="padding:4px 0"><summary>${esc(q.p.split("\n")[0].slice(0, 110))}${q.p.split("\n")[0].length > 110 ? "…" : ""}</summary><div class="caso" style="font-size:17px">${caso(q.p)}</div>${opciones(q, [...y[2]].map(Number), y[1], true)}<p class="s"><b>Dónde leerlo:</b> ${esc(q.fu)}</p></details>`; }).join("")}</section>` : ""}<p class="s mut">Es un resultado de práctica. No predice el puntaje oficial.</p><button type="button" data-ir="inicio">Ir al inicio</button>`);
}
/* ---------- Eventos ---------- */
const ACC = {
  hoy: () => empezar(siguiente()), errores: () => empezar(mezcla(errores()).slice(0, 15)), repasar: () => empezar(porRepasar().slice(0, 15)), info: () => examenInfo(),
  practicar: () => empezar(escoger(delNivel().filter(q => (!filtro.a || q.a === filtro.a) && (!filtro.f || q.f === filtro.f)), filtro.n)), sig: () => { P.i++; reactivo(); },
  voltear: () => { T.ver = true; tarjeta(); }, supe: () => sigTar(true), nosupe: () => sigTar(false),
  seguir: () => examen(), soltar: () => terminar(), pausa: () => { clearInterval(reloj); vista = "simulacro"; simulacro(); },
  avanzar: () => { if (elegida === null) return; const s = E.sim; s.l[s.i].r = elegida; s.i++; guardar(); examen(); }
};
function sigTar(ok) { sesion(T, "t", T.a, ok); anotar(T.l[T.i][0], ok, E.t); if (ok) T.ok++; T.i++; T.ver = false; tarjeta(); }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.ir) ir(d.ir); else if (d.niv) { const y = scrollY, ya = E.nivel; if (E.sim && ya !== d.niv && !confirm("Tienes un simulacro en curso y se va a cancelar. ¿Cambiar de nivel?")) return; if (ya !== d.niv) E.sim = null; E.nivel = d.niv; guardar(); ir(!ya && invitado ? "grupo" : "inicio"); if (ya) scrollTo(0, y); }
  else if (d.tema) ir("tema", d.tema); else if (d.sub) empezar(escoger(delNivel().filter(q => q.a === d.sub), 10)); else if (d.tar) tarjetas(d.tar);
  else if (d.fmt) empezar(escoger(delNivel().filter(q => q.f === d.fmt), 10));
  else if ("fa" in d || "ff" in d || "fn" in d) { const y = scrollY; if ("fa" in d) filtro.a = d.fa; if ("ff" in d) filtro.f = d.ff; if ("fn" in d) filtro.n = +d.fn; individual(); scrollTo(0, y); }
  else if (d.sim) { E.sim = armarSim(d.sim); guardar(); examen(); }
  else if (d.op) { const k = +d.op; if (vista === "examen") { elegida = k; V.querySelectorAll("[data-op]").forEach(x => x.setAttribute("aria-pressed", x === b)); V.querySelector("[data-a=avanzar]").disabled = false; } else { const x = P.l[P.i], y = scrollY; x.r = k; if (k === 0) P.ok++; sesion(P, "p", P.a, k === 0); anotar(x.q.id, k === 0); reactivo(); scrollTo(0, y); } }
  else if (d.a) ACC[d.a]();
});
let pedir = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedir = e; $("#inst").hidden = false; });
$("#inst").onclick = async () => { if (!pedir) return; pedir.prompt(); await pedir.userChoice; pedir = null; $("#inst").hidden = true; };
if (DEMO) { E.nivel = "pri"; const r = azar(7); delNivel().forEach(q => { const z = r(); if (z < .62) E.r[q.id] = z < .34 ? [3, 3, Date.now() + 5 * DIA, 1] : z < .5 ? [1, 1, Date.now() + DIA, 1] : [0, 1, 0, 0]; }); const D = k => { const d = new Date(Date.now() - k * DIA); d.setHours(18, 20); return { i: "x" + k, t: d.getTime(), d: [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-") }; }; for (const k of [1, 2, 3, 5, 8, 9, 12, 15, 16, 20, 23]) E.d[D(k).d] = { x: 6 + k * 7 % 40 }; E.s = [{ ...D(12), tipo: "b", n: 18, ok: 10, min: 31, l: [] }, { ...D(5), tipo: "m", n: 45, ok: 31, min: 88, l: [] }]; E.g = [{ ...D(3), mo: "b", n: 10, ok: 8, con: "Laura" }]; E.h = [{ ...D(8), k: "p", n: 10, ok: 6, m: 9, a: "1.1" }, { ...D(2), k: "t", n: 15, ok: 12, m: 6, a: "2.2" }, { ...D(1), k: "p", n: 10, ok: 8, m: 8 }]; }
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
