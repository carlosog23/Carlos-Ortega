/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Ulama · Herramientas para la clase de Educación Física (dic 2026). Se carga después de app.js.
   Pensadas para usarse en el patio con el celular en la mano: letra grande, alto contraste, sin internet.
   · Elegir alumno al azar (nadie repite hasta que pasen todos) · Formar equipos por colores de peto (parejos en niñas y niños si hay CURP)
   · Cronómetro con vueltas · Circuito por intervalos (trabajo, descanso, estaciones) · Marcador de partido · Silbato · Reto de calentamiento
   Se abren desde el inicio («Herramientas para la clase») o durante la clase (botón «Herramientas»: usa solo a los presentes).
   No guardan datos: todo vive mientras la herramienta está abierta. */
"use strict";
(function () { const st = document.createElement("style"); st.id = "ef-estilos"; st.textContent = "/* herramientas para la clase (herramientas-ef.js) */\n#efH{position:fixed;inset:0;z-index:95;background:linear-gradient(160deg,#14463F,#0B2622 75%);color:#fff;display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none}\nbody:has(#efH) .velo{z-index:100}body:has(#efH) .toast{z-index:101}\n.ef-top{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:14px;color:#BFE3DA}.ef-top span{flex:1}\n.ef-x{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:20px;display:grid;place-items:center;cursor:pointer}\n.ef-cuerpo{flex:1;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:10px 0}\n.ef-pie{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding-top:8px}\n.ef-b{min-height:58px;min-width:120px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-weight:800;font-size:18px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}\n.ef-b.m{background:#E3A63B;border-color:#E3A63B;color:#2A1C04;min-width:190px}.ef-b:disabled{opacity:.4}.ef-b:active{transform:scale(.97)}\n.ef-sub{font-size:clamp(16px,2.4vw,22px);color:#BFE3DA}.ef-sub2{color:#BFE3DA;font-size:15px;margin:0}\n.ef-menu{display:grid;gap:10px;width:100%;max-width:720px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));align-self:stretch;margin:0 auto}\n.ef-menu button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#fff;padding:14px;font:inherit;cursor:pointer;min-height:130px}\n.ef-menu .ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--c);color:#fff;margin-bottom:4px}.ef-menu b{font-family:var(--disp);font-size:18px;font-weight:600}.ef-menu small{font-size:13.5px;color:#BFE3DA;line-height:1.3}\n.ef-menu .ic .i{width:26px;height:26px}.ef-b .i{width:22px;height:22px}.ef-silb .i{width:96px;height:96px}.ef-menu .i,.ef-b .i,.ef-x .i,.ef-silb .i{stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.ef-big{font:600 clamp(46px,13vw,120px)/1.05 var(--disp);min-height:1.1em}.ef-big.gira{color:#F4C97A}\n.ef-fila{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center}.ef-et{font-weight:800;color:#BFE3DA}\n.ef-step{display:flex;align-items:center;gap:10px}.ef-step button{width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:26px;cursor:pointer}.ef-step b{font:600 30px/1 var(--disp);min-width:64px}\n.ef-chk{display:flex;align-items:center;gap:8px;font-size:16px;color:#BFE3DA}.ef-chk input{width:24px;height:24px}\n.ef-eqs{display:grid;gap:10px;width:100%;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));text-align:left;align-self:stretch}\n.ef-eq{border-radius:18px;padding:10px 12px;background:color-mix(in srgb,var(--c) 22%,transparent);border:2px solid var(--c);display:flex;flex-direction:column;gap:3px}\n.ef-eq b{display:flex;align-items:center;gap:8px;font:600 20px var(--disp)}.ef-eq b i{width:18px;height:18px;border-radius:50%;background:var(--c);border:2px solid #fff}.ef-eq b small{margin-left:auto;font:700 14px var(--body);opacity:.8}.ef-eq span{font-size:17px}\n.ef-reloj{font:600 clamp(70px,20vw,200px)/1 var(--disp);font-variant-numeric:tabular-nums}\n.ef-vts{width:100%;max-width:420px;max-height:34vh;overflow:auto}.ef-vts div{display:flex;gap:12px;align-items:baseline;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.12);font-size:20px}.ef-vts span{width:44px;color:#BFE3DA}.ef-vts b{flex:1;text-align:left;font-variant-numeric:tabular-nums}.ef-vts small{color:#BFE3DA}\n.ef-ajs{display:grid;gap:10px;width:100%;max-width:460px}.ef-aj{display:flex;justify-content:space-between;align-items:center;gap:10px;background:rgba(255,255,255,.07);border-radius:16px;padding:8px 12px}.ef-aj span{font-weight:700;font-size:17px;text-align:left}\n#efH[data-fase=\"tr\"]{background:linear-gradient(160deg,#1E8E5A,#0E4A30)}#efH[data-fase=\"de\"]{background:linear-gradient(160deg,#C2603A,#6E2E17)}#efH[data-fase=\"fin\"]{background:linear-gradient(160deg,#24427A,#132649)}\n.ef-fase{font:600 clamp(24px,5vw,44px)/1.1 var(--disp)}.ef-reloj.g{font-size:clamp(110px,30vw,280px)}\n.ef-tp{width:min(700px,90%);height:14px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}.ef-tp i{display:block;height:100%;background:#fff;transition:width .1s linear}\n.ef-marc{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;height:100%;align-self:stretch}\n.ef-lado{border-radius:24px;background:color-mix(in srgb,var(--c) 28%,#0B2622);border:3px solid var(--c);display:flex;flex-direction:column;align-items:center;padding:10px;gap:6px}\n.ef-col{border:0;border-radius:999px;background:var(--c);color:#111;font:800 16px var(--body);padding:8px 16px;cursor:pointer}\n.ef-pts{flex:1;width:100%;border:0;background:none;color:#fff;font:600 clamp(90px,24vw,220px)/1 var(--disp);cursor:pointer;font-variant-numeric:tabular-nums}\n.ef-mm{display:flex;gap:8px;width:100%}.ef-mm button{flex:1;min-height:56px;border-radius:16px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font:800 20px var(--body);cursor:pointer}\n.ef-silb{width:min(70vw,300px);aspect-ratio:1;border-radius:50%;border:6px solid #F5C518;background:radial-gradient(circle at 35% 30%,#3A5F57,#14463F);color:#F5C518;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font:800 17px var(--body);cursor:pointer;touch-action:none;transition:transform .1s,box-shadow .1s}\n.ef-silb.on{transform:scale(.94);box-shadow:0 0 0 18px rgba(245,197,24,.25),0 0 60px #F5C518}\n.ef-emo{font-size:clamp(90px,22vw,180px);line-height:1}.ef-reto{font:600 clamp(28px,6vw,56px)/1.15 var(--disp);max-width:900px}\n"; document.head.appendChild(st); })();
Object.assign(ICONOS, {
  dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  equipo: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  crono: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4M12 2v3"/>', circuito: '<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
  marcador: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 5v14M7 10v4M16 10h2v4h-2"/>', pausa: '<path d="M8 5v14M16 5v14"/>', fuego: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6z"/>'
});
const EF_COLORES = [["Rojo", "#E5484D"], ["Azul", "#3E7BFA"], ["Amarillo", "#F5C518"], ["Verde", "#30A46C"], ["Naranja", "#F76B15"], ["Morado", "#8E4EC6"], ["Blanco", "#E8E8E8"], ["Rosa", "#E93D82"]];
const EF_RETOS = [["10 saltos de tijera", "🦘"], ["8 sentadillas", "🦵"], ["Trote en su lugar 20 segundos", "🏃"], ["5 lagartijas (con rodillas apoyadas si quieren)", "💪"], ["Equilibrio en un pie, 10 segundos por lado", "🦩"],
  ["10 rodillas arriba", "⬆️"], ["Caminar como cangrejo 5 pasos", "🦀"], ["Saltar como rana 5 veces", "🐸"], ["Estirarse como gato: brazos arriba, 10 segundos", "🐈"], ["Girar los brazos 10 veces hacia adelante y 10 hacia atrás", "🔄"],
  ["Tocarse las puntas de los pies 10 veces", "🙆"], ["Correr a una línea y regresar", "🏁"], ["10 saltos con los pies juntos", "⏫"], ["Plancha 15 segundos", "🧱"], ["Imitar a un animal que elija el grupo", "🐒"], ["Bailar 20 segundos", "💃"]];
let efLimpiar = null, efWake = null;
/* Ulama guarda los nombres como en RELweb (paterno, materno, nombre): en el patio se llama por el nombre, así que se muestra «Nombre Paterno» */
const efNom = a => { const w = String(a.nombre || "").trim().split(/\s+/); return w.length >= 3 ? `${w.slice(2).join(" ")} ${w[0]}` : w.join(" "); };
const efMezcla = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const efSexo = a => { const c = String(a.curp || "").toUpperCase(); return c.length >= 11 ? (c[10] === "M" ? "M" : c[10] === "H" ? "H" : "") : ""; };
const efFmt = ms => { const s = ms / 1000, m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? "0" : ""}${r.toFixed(1)}`; };
const efFmtS = x => { const s = Math.ceil(x); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
let efAC = null; const efAudio = () => { try { efAC = efAC || new (window.AudioContext || window.webkitAudioContext)(); efAC.state === "suspended" && efAC.resume(); } catch (e) {} return efAC; };
function efTono(f = 880, dur = .18, n = 1, vol = .5) { const A = efAudio(); if (!A) return; for (let i = 0; i < n; i++) { const o = A.createOscillator(), v = A.createGain(), t = A.currentTime + i * (dur + .12); o.type = "square"; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v).connect(A.destination); o.start(t); o.stop(t + dur + .02); } try { navigator.vibrate && navigator.vibrate(n > 1 ? [200, 100, 200] : 150); } catch (e) {} }
/* silbato: tono agudo con trino (como la bolita del silbato) mientras se mantiene presionado */
function efSilbato() { const A = efAudio(); if (!A) return () => {}; const o = A.createOscillator(), lfo = A.createOscillator(), lg = A.createGain(), v = A.createGain();
  o.type = "triangle"; o.frequency.value = 2900; lfo.frequency.value = 28; lg.gain.value = 260; lfo.connect(lg).connect(o.frequency); v.gain.value = 0; v.gain.linearRampToValueAtTime(.7, A.currentTime + .03);
  o.connect(v).connect(A.destination); o.start(); lfo.start(); return () => { v.gain.linearRampToValueAtTime(0, A.currentTime + .05); setTimeout(() => { try { o.stop(); lfo.stop(); } catch (e) {} }, 80); }; }
async function efDespierto(on) { try { if (on && "wakeLock" in navigator && !efWake) efWake = await navigator.wakeLock.request("screen"); if (!on && efWake) { efWake.release(); efWake = null; } } catch (e) {} }

/* ---------- contenedor de pantalla completa ---------- */
function efCerrar() { if (efLimpiar) { try { efLimpiar(); } catch (e) {} efLimpiar = null; } efDespierto(false); const c = $("#efH"); if (c) c.remove(); document.body.style.overflow = ""; }
function efPantalla(titulo, cuerpo, pie, alAbrir, volver) { const nueva = !$("#efH"); efCerrar(); if (nueva) { PILA.push(S); history.pushState({ n: PILA.length }, ""); } const c = document.createElement("div"); c.id = "efH";
  c.innerHTML = `<div class="ef-top">${volver ? `<button class="ef-x" id="efV" aria-label="Regresar">${ic("atras", 22)}</button>` : ""}<span>${esc(titulo)}</span><button class="ef-x" id="efX" aria-label="Cerrar">✕</button></div><div class="ef-cuerpo">${cuerpo}</div>${pie ? `<div class="ef-pie">${pie}</div>` : ""}`;
  document.body.appendChild(c); document.body.style.overflow = "hidden"; c.querySelector("#efX").onclick = () => history.back(); volver && (c.querySelector("#efV").onclick = volver); efDespierto(true); alAbrir && alAbrir(c); return c; }
/* el botón «atrás» del celular (o la ✕) cierra la herramienta y deja al docente en la misma pantalla:
   al abrir se guarda la pantalla actual en la pila de Ulama, así que su «atrás» vuelve a ella */
window.addEventListener("popstate", () => { if ($("#efH")) efCerrar(); }, true);

/* ---------- menú ---------- */
const EF_HERR = [["azar", "dado", "Elegir al azar", "Nadie repite hasta que pasen todos", "#0F766E"], ["equipos", "equipo", "Formar equipos", "Por color de peto, parejos en niñas y niños", "#3E7BFA"],
  ["crono", "crono", "Cronómetro", "Con vueltas, para carreras y relevos", "#C2603A"], ["circuito", "circuito", "Circuito por intervalos", "Trabajo, descanso y cambio de estación", "#8E4EC6"],
  ["marcador", "marcador", "Marcador", "Puntos de cada equipo, grande", "#E5484D"], ["silbato", "silbato", "Silbato", "Mantenga presionado para silbar", "#F5C518"], ["reto", "fuego", "Reto de calentamiento", "Un ejercicio al azar para activarse", "#30A46C"]];
function efHerramientas(g, lista, origen) { const L = lista || (g ? activos(g) : []), sub = g ? `${grNom(g)}${escDe(g.escId) ? " · " + escDe(g.escId).nombre : ""} · ${L.length} ${origen === "clase" ? "presentes" : "alumnos"}` : "Sin grupo";
  const menu = () => efPantalla("Herramientas para la clase", `<p class="ef-sub2">${esc(sub)}</p><div class="ef-menu">${EF_HERR.map(([k, i, t, s, c]) => `<button data-eh="${k}" style="--c:${c}"><span class="ic">${ic(i, 26)}</span><b>${t}</b><small>${s}</small></button>`).join("")}</div>`, "", c => {
    c.querySelectorAll("[data-eh]").forEach(b => b.onclick = () => { const k = b.dataset.eh; if ((k === "azar" || k === "equipos") && L.length < (k === "equipos" ? 2 : 1)) return toast("Este grupo no tiene alumnos registrados."); ({ azar: efAzar, equipos: efEquipos, crono: efCrono, circuito: efCircuito, marcador: efMarcador, silbato: efSilbatoP, reto: efReto })[k](L, menu); }); });
  menu(); }

/* ---------- elegir al azar ---------- */
function efAzar(L, volver) { let ya = new Set(), giro = null;
  efPantalla("Elegir al azar", `<div class="ef-big" id="aN">¿Quién sigue?</div><p class="ef-sub" id="aI"></p>`, `<button class="ef-b m" id="aG">${ic("dado", 22)} Elegir</button><button class="ef-b" id="aR">De nuevo</button>`, c => {
    const N = c.querySelector("#aN"), I = c.querySelector("#aI"), info = () => { I.textContent = `Han pasado ${ya.size} de ${L.length}`; };
    c.querySelector("#aR").onclick = () => { ya = new Set(); N.textContent = "¿Quién sigue?"; info(); };
    c.querySelector("#aG").onclick = () => { if (giro) return; let P = L.filter(a => !ya.has(a.id || a.nombre)); if (!P.length) { ya = new Set(); P = L; toast("Ya pasaron todos. Otra vuelta."); }
      const el = P[Math.floor(Math.random() * P.length)]; let n = 0; N.classList.add("gira");
      const paso = () => { if (n++ < 16) { N.textContent = efNom(L[Math.floor(Math.random() * L.length)]); giro = setTimeout(paso, 50 + n * 12); } else { giro = null; N.classList.remove("gira"); N.textContent = efNom(el); ya.add(el.id || el.nombre); efTono(1320, .12); info(); } }; paso(); };
    efLimpiar = () => clearTimeout(giro); info(); }, volver); }

/* ---------- equipos por color ---------- */
function efEquipos(L, volver) { let k = Math.min(4, Math.max(2, Math.floor(L.length / 5) || 2)), parejo = L.some(efSexo);
  efPantalla("Formar equipos", `<div class="ef-fila"><span class="ef-et">Equipos</span><div class="ef-step"><button id="eMe" aria-label="Menos">−</button><b id="eK">${k}</b><button id="eMa" aria-label="Más">+</button></div>
    ${L.some(efSexo) ? `<label class="ef-chk"><input type="checkbox" id="eP" checked> Parejos en niñas y niños</label>` : ""}</div><div class="ef-eqs" id="eL"></div>`,
    `<button class="ef-b m" id="eGo">${ic("equipo", 22)} Formar otra vez</button>`, c => {
    const K = c.querySelector("#eK"), out = c.querySelector("#eL");
    const formar = () => { const E = Array.from({ length: k }, () => []); let orden = efMezcla(L);
      if (parejo) { const ni = orden.filter(a => efSexo(a) === "M"), no = orden.filter(a => efSexo(a) === "H"), ot = orden.filter(a => !efSexo(a)); orden = ni.concat(no, ot); }
      let i = 0; orden.forEach(a => { E[i % k].push(a); i++; });
      out.innerHTML = E.map((e, j) => { const [n, col] = EF_COLORES[j % EF_COLORES.length]; return `<div class="ef-eq" style="--c:${col}"><b><i></i>${n} <small>${e.length}</small></b>${e.map(a => `<span>${esc(efNom(a))}</span>`).join("")}</div>`; }).join(""); efTono(990, .1); };
    c.querySelector("#eMe").onclick = () => { k = Math.max(2, k - 1); K.textContent = k; formar(); }; c.querySelector("#eMa").onclick = () => { k = Math.min(Math.min(8, L.length), k + 1); K.textContent = k; formar(); };
    c.querySelector("#eP") && (c.querySelector("#eP").onchange = e => { parejo = e.target.checked; formar(); }); c.querySelector("#eGo").onclick = formar; formar(); }, volver); }

/* ---------- cronómetro con vueltas ---------- */
function efCrono(L, volver) { let ini = 0, acum = 0, raf = 0, vueltas = [];
  efPantalla("Cronómetro", `<div class="ef-reloj" id="cR">0:00.0</div><div class="ef-vts" id="cV"></div>`, `<button class="ef-b" id="cL" disabled>Vuelta</button><button class="ef-b m" id="cG">${ic("play", 22)} Iniciar</button><button class="ef-b" id="cZ">Reiniciar</button>`, c => {
    const R = c.querySelector("#cR"), V = c.querySelector("#cV"), G = c.querySelector("#cG"), Lp = c.querySelector("#cL"), t = () => acum + (ini ? Date.now() - ini : 0);
    const pinta = () => { R.textContent = efFmt(t()); raf = ini ? requestAnimationFrame(pinta) : 0; };
    const lista = () => { V.innerHTML = vueltas.map((v, i) => `<div><span>${i + 1}.°</span><b>${efFmt(v)}</b><small>${i ? "+" + efFmt(v - vueltas[i - 1]) : ""}</small></div>`).reverse().join(""); };
    G.onclick = () => { if (ini) { acum += Date.now() - ini; ini = 0; G.innerHTML = `${ic("play", 22)} Seguir`; Lp.disabled = true; } else { ini = Date.now(); G.innerHTML = `${ic("pausa", 22)} Pausa`; Lp.disabled = false; efTono(1200, .08); pinta(); } };
    Lp.onclick = () => { vueltas.push(t()); efTono(1500, .06); lista(); };
    c.querySelector("#cZ").onclick = () => { ini = 0; acum = 0; vueltas = []; cancelAnimationFrame(raf); R.textContent = "0:00.0"; G.innerHTML = `${ic("play", 22)} Iniciar`; Lp.disabled = true; lista(); };
    efLimpiar = () => cancelAnimationFrame(raf); }, volver); }

/* ---------- circuito por intervalos ---------- */
function efCircuito(L, volver) { const cfg = { tr: 40, de: 20, es: 5, vu: 1 }; try { Object.assign(cfg, JSON.parse(localStorage.getItem("ulama-circuito") || "{}")); } catch (e) {}
  const ajuste = (id, t, v, paso, u) => `<div class="ef-aj"><span>${t}</span><div class="ef-step"><button data-a="${id}" data-d="-${paso}">−</button><b id="v_${id}">${v}${u}</b><button data-a="${id}" data-d="${paso}">+</button></div></div>`;
  efPantalla("Circuito por intervalos", `<div class="ef-ajs">${ajuste("tr", "Trabajo", cfg.tr, 5, " s")}${ajuste("de", "Descanso / cambio", cfg.de, 5, " s")}${ajuste("es", "Estaciones", cfg.es, 1, "")}${ajuste("vu", "Vueltas al circuito", cfg.vu, 1, "")}</div>
    <p class="ef-sub" id="cTot"></p>`, `<button class="ef-b m" id="cGo">${ic("play", 22)} Empezar circuito</button>`, c => {
    const tot = () => { const s = (cfg.tr + cfg.de) * cfg.es * cfg.vu; c.querySelector("#cTot").textContent = `Duración total: ${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + " s" : ""}`; };
    const lim = { tr: [5, 300], de: [0, 120], es: [1, 12], vu: [1, 6] };
    c.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const a = b.dataset.a; cfg[a] = Math.max(lim[a][0], Math.min(lim[a][1], cfg[a] + +b.dataset.d)); c.querySelector("#v_" + a).textContent = cfg[a] + (a === "tr" || a === "de" ? " s" : ""); tot(); });
    tot(); c.querySelector("#cGo").onclick = () => { try { localStorage.setItem("ulama-circuito", JSON.stringify(cfg)); } catch (e) {} efCircuitoCorre(cfg, () => efCircuito(L, volver)); }; }, volver); }
function efCircuitoCorre(cfg, volver) { const F = []; for (let v = 1; v <= cfg.vu; v++) for (let e = 1; e <= cfg.es; e++) { F.push({ t: "tr", s: cfg.tr, e, v }); if (cfg.de && !(v === cfg.vu && e === cfg.es)) F.push({ t: "de", s: cfg.de, e, v }); }
  let i = 0, fin = 0, int = null, pausa = false, resta = F[0].s;
  efPantalla("Circuito", `<div class="ef-fase" id="kF"></div><div class="ef-reloj g" id="kR"></div><div class="ef-tp"><i id="kP"></i></div><p class="ef-sub" id="kI"></p>`, `<button class="ef-b" id="kA">Saltar</button><button class="ef-b m" id="kG">${ic("pausa", 22)} Pausa</button>`, c => {
    const Fz = c.querySelector("#kF"), R = c.querySelector("#kR"), P = c.querySelector("#kP"), I = c.querySelector("#kI"), G = c.querySelector("#kG");
    const muestra = () => { const f = F[i]; c.dataset.fase = f.t; Fz.textContent = f.t === "tr" ? `¡A trabajar! · Estación ${f.e}` : `Descanso · pasen a la estación ${f.e % cfg.es + 1}`; R.textContent = efFmtS(resta); P.style.width = (resta / f.s * 100) + "%"; I.textContent = cfg.vu > 1 ? `Vuelta ${f.v} de ${cfg.vu}` : `Estación ${f.e} de ${cfg.es}`; };
    const empieza = () => { resta = F[i].s; fin = Date.now() + resta * 1000; F[i].t === "tr" ? efTono(1400, .35, 1, .6) : efTono(700, .25, 2); muestra(); };
    const sig = () => { i++; if (i >= F.length) { clearInterval(int); c.dataset.fase = "fin"; Fz.textContent = "¡Terminamos el circuito!"; R.textContent = "👏"; P.style.width = "0"; I.textContent = "Hidratarse y recuperar el aliento."; efTono(1000, .4, 3, .6); G.outerHTML = `<button class="ef-b m" id="kOt">Otra vez</button>`; c.querySelector("#kOt").onclick = volver; return; } empieza(); };
    const tick = () => { if (pausa) return; resta = Math.max(0, (fin - Date.now()) / 1000); const ent = Math.ceil(resta); if (ent <= 3 && ent > 0 && ent !== tick.u) { tick.u = ent; efTono(880, .09); } muestra(); if (resta <= 0) { tick.u = 0; sig(); } };
    G.onclick = () => { pausa = !pausa; if (pausa) { G.innerHTML = `${ic("play", 22)} Seguir`; } else { fin = Date.now() + resta * 1000; G.innerHTML = `${ic("pausa", 22)} Pausa`; } };
    c.querySelector("#kA").onclick = () => { if (i < F.length) sig(); };
    empieza(); int = setInterval(tick, 100); efLimpiar = () => clearInterval(int); }, volver); }

/* ---------- marcador ---------- */
function efMarcador(L, volver) { const M = [{ c: 0, p: 0 }, { c: 1, p: 0 }];
  efPantalla("Marcador", `<div class="ef-marc">${M.map((m, j) => `<div class="ef-lado" data-l="${j}"><button class="ef-col" data-cl="${j}"></button><button class="ef-pts" data-pp="${j}" aria-label="Sumar punto"></button><div class="ef-mm"><button data-mn="${j}" aria-label="Quitar punto">−1</button><button data-mp="${j}">+1</button></div></div>`).join("")}</div>`,
    `<button class="ef-b" id="mZ">Reiniciar</button>`, c => {
    const pinta = () => M.forEach((m, j) => { const [n, col] = EF_COLORES[m.c], L_ = c.querySelector(`[data-l="${j}"]`); L_.style.setProperty("--c", col); L_.querySelector(".ef-col").textContent = n; L_.querySelector(".ef-pts").textContent = m.p; });
    c.querySelectorAll("[data-pp],[data-mp]").forEach(b => b.onclick = () => { M[+(b.dataset.pp || b.dataset.mp)].p++; efTono(1100, .07); pinta(); });
    c.querySelectorAll("[data-mn]").forEach(b => b.onclick = () => { const m = M[+b.dataset.mn]; m.p = Math.max(0, m.p - 1); pinta(); });
    c.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => { const j = +b.dataset.cl, otro = M[1 - j].c; let n = M[j].c; do { n = (n + 1) % EF_COLORES.length; } while (n === otro); M[j].c = n; pinta(); });
    c.querySelector("#mZ").onclick = () => { M.forEach(m => { m.p = 0; }); pinta(); }; pinta(); }, volver); }

/* ---------- silbato ---------- */
function efSilbatoP(L, volver) { let parar = null;
  efPantalla("Silbato", `<button class="ef-silb" id="sB" aria-label="Silbato">${ic("silbato", 90)}<span>Mantenga presionado</span></button><p class="ef-sub">Suba el volumen del celular. Un toque corto: atención · largo: alto total.</p>`, "", c => {
    const B = c.querySelector("#sB"), on = e => { e.preventDefault(); if (parar) return; parar = efSilbato(); B.classList.add("on"); }, off = () => { if (parar) { parar(); parar = null; } B.classList.remove("on"); };
    B.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(x => B.addEventListener(x, off)); B.oncontextmenu = e => e.preventDefault(); efLimpiar = off; }, volver); }

/* ---------- reto de calentamiento ---------- */
function efReto(L, volver) { let ult = -1;
  efPantalla("Reto de calentamiento", `<div class="ef-emo" id="rE">🔥</div><div class="ef-reto" id="rT">¿Listos para activarse?</div>`, `<button class="ef-b m" id="rG">${ic("dado", 22)} Nuevo reto</button>`, c => {
    c.querySelector("#rG").onclick = () => { let n; do { n = Math.floor(Math.random() * EF_RETOS.length); } while (n === ult); ult = n; const [t, e] = EF_RETOS[n]; c.querySelector("#rE").textContent = e; c.querySelector("#rT").textContent = t; efTono(1250, .1); }; }, volver); }

/* ---------- desde el inicio: elegir grupo ---------- */
VISTAS.herrEF = () => { const dia = new Date().getDay(), hoyG = D.grupos.filter(g => diasGrupo(g).includes(dia)), otros = D.grupos.filter(g => !hoyG.includes(g));
  const it = g => `<button class="it btnit" data-hg="${g.id}"><span class="av" style="background:var(--noche);color:#fff">${grReal(g.grado)}°${esc(g.grupo || "")}</span><span class="tx"><b>${esc((escDe(g.escId) || {}).nombre || "")}</b><small>${grNom(g)} · ${activos(g).length} alumnos</small></span></button>`;
  return barra("Ulama", "Herramientas para la clase") + `<main class="wrap"><p class="small muted mt">Elegir al azar, equipos por color, cronómetro, circuito, marcador, silbato y retos de calentamiento. Funcionan sin internet. Durante la clase, ábralas con el botón <b>Herramientas</b> y solo tomarán en cuenta a los presentes.</p>
   <div class="fila mt"><button class="btn m" id="hSin">${ic("crono", 18)} Abrir sin grupo</button></div>
   ${hoyG.length ? `<h2 class="sec-t">Hoy</h2><div class="lista">${hoyG.map(it).join("")}</div>` : ""}${otros.length ? `<h2 class="sec-t">${hoyG.length ? "Otros grupos" : "Sus grupos"}</h2><div class="lista">${otros.map(it).join("")}</div>` : ""}
   ${D.grupos.length ? "" : `<div class="vacio mt">Aún no tiene grupos: puede usar el cronómetro, el circuito, el marcador y el silbato sin grupo.</div>`}</main>`; };
ENLAZAR.herrEF = () => { $("#hSin").onclick = () => efHerramientas(null, []); $$("[data-hg]").forEach(b => b.onclick = () => efHerramientas(grDe(b.dataset.hg))); };
