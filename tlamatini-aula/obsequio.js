/* Tlamatini Aula · Obsequio Navideño 2026 (Zona 050)
   Del jueves 10 al jueves 17 de diciembre (10:30 a. m.), cada día de juego se esconde un regalito en un apartado distinto de la app (la pista
   llega por WhatsApp). Quien lo encuentra escoge su número en el tablero (001 a 650); en el tablero solo se ve «ocupado».
   «Mis boletos» muestra cada número con su talón, QR y folio. El servidor de la zona (Tequio) lleva el registro: solo nombre,
   escuela y número. La pantalla se entrega el jueves 17 a las 12:15 a quien tenga el número afortunado.
   El regalito del día 6 se busca del miércoles 16 a las 10:30 al jueves 17 a las 10:30 (el jueves es la posada con los niños). Boleto gratuito, sin venta.
   Solo con el enlace personal de la zona. */
const OBS_DESDE = "2026-12-07", OBS_HASTA = "2026-12-19", OBS_DIAS = ["2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"];
const OBS_PREMIO = "Pantalla Insignia de 40\" Full HD Smart Fire TV";
const OBS_LOGO = "../formatos-ppie/img/zona050.png", OBS_TV = "img/obsequio-tv.jpg";
const OBS_CLAVE = DEMO ? "obs-demo" : "obs-estado";
let OBS = LS(OBS_CLAVE), OBS_CARGA = 0, OBS_ERR = "";
const obsAplica = () => !APP_PRE && !APP_ESP && ACCESO_OK && (DEMO || !!LS("tlp-token")) && hoy() >= OBS_DESDE && hoy() <= OBS_HASTA;
const obsN = n => ("000" + n).slice(-3);
const obsDiaN = d => OBS_DIAS.indexOf(d) + 1;
/* Horarios: el servidor manda ini/fin (AAAA-MM-DDTHH:MM:SS). Si la hora no es medianoche, se dice la hora. */
const obsHH = t => { const [h, m] = String(t || "").slice(11, 16).split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " a. m." : " p. m."); };
const obsConHora = t => t && t.slice(11, 16) !== "00:00";
const obsAbreTxt = r => r.ini && obsConHora(r.ini) ? `${fLarga(r.ini.slice(0, 10))} a las ${obsHH(r.ini)}` : fLarga(r.dia);
const obsCierraTxt = r => r.fin && obsConHora(r.fin) ? `${fLarga(r.fin.slice(0, 10))} a las ${obsHH(r.fin)}` : fLarga(r.hasta);
const obsEntregaTxt = () => (OBS && OBS.entregaTxt) || "jueves 17 de diciembre a las 12:15 p. m.";
const obsCierreTxt = () => (OBS && OBS.cierreTxt) || "jueves 17 de diciembre a las 10:30 a. m.";
const obsLlevo = () => ((OBS && OBS.mios) || []).filter(b => OBS_DIAS.includes(b.dia)).length;

/* ---------- servidor (en la demostración todo se queda en el equipo) ---------- */
function obsDemo0() { const y = yo(), g = gAct(), oc = []; for (let i = 0; i < 70; i++) oc.push(1 + ((i * 137) % 650));
  return { perfil: { nombre: y.nombre || "Mtra. Laura Ejemplo Ruiz", escuela: (g && g.escuela) || "Escuela Primaria de ejemplo", cct: (g && g.cct) || "02DPR9999Z" }, tope: 650, ocupados: oc, mios: [], extras: 1, entrega: "2026-12-18" }; }
async function obsPost(accion, d) {
  if (!DEMO) return aulaPost(accion, d);
  await new Promise(r => setTimeout(r, 500)); const E = OBS && OBS.demo ? OBS : Object.assign(obsDemo0(), { demo: true }), k = hoy();
  const abiertos = () => obsRegalosDemo(E).filter(r => r.estado === "abierto").map(r => ({ dia: r.dia, v: r.v, hasta: r.hasta }));
  if (accion === "obsTomar") { const n = parseInt(d.num, 10); if (E.ocupados.includes(n)) throw new Error("El " + obsN(n) + " ya está ocupado. Escoja otro.");
    if (d.extra && !E.extras) throw new Error("No tiene boletos adicionales por escoger.");
    const b = { folio: "ZE050-R-" + ("0000" + (E.ocupados.length + 1)).slice(-4), num: obsN(n), nombre: E.perfil.nombre, escuela: E.perfil.escuela, cct: E.perfil.cct, dia: d.extra ? "extra" : d.dia, creado: new Date().toISOString() };
    const premio = !d.extra && b.dia === OBS_DIAS[0] && !E.primero; if (premio) { E.primero = 1; E.extras = (E.extras || 0) + 1; }
    E.ocupados.push(n); E.mios.push(b); if (d.extra) E.extras--; if (premio) { E.abiertos = abiertos(); E.regalos = obsRegalosDemo(E); return Object.assign({}, E, { nuevo: b, premio: true }); } E.abiertos = abiertos(); E.regalos = obsRegalosDemo(E); return Object.assign({}, E, { nuevo: b }); }
  if (accion === "obsGirar") { const m = E.maquina = E.maquina || obsMaqDemo0(); if (m.restan <= 0) throw new Error("Ya usó sus tiradas. Junte otro boleto del día y gana otra.");
    const r = Math.random(), T = [[0, .55, ""], [1, .83, "regalo"], [2, .93, "tequio"], [3, .98, "tlamatini"], [5, 1, "aula"]], f = T.find(t => r < t[1]);
    let gana = Math.min(f[0], m.max - m.total), sim; if (f[0] && gana === f[0]) sim = [f[2], f[2], f[2]];
    else { gana = 0; const az = () => OBS_MAQ_K[Math.floor(Math.random() * OBS_MAQ_K.length)]; do { sim = [az(), az(), az()]; } while (sim[0] === sim[1] && sim[1] === sim[2]); }
    m.tiros++; m.restan--; m.total += gana; m.historial.push({ n: gana, s: sim, f: new Date().toISOString() }); E.extras = (E.extras || 0) + gana;
    E.abiertos = abiertos(); E.regalos = obsRegalosDemo(E); return Object.assign({}, E, { giro: { gana, simbolos: sim, tiro: m.tiros } }); }
  E.maquina = E.maquina || obsMaqDemo0(); E.abiertos = abiertos(); E.regalos = obsRegalosDemo(E); return E; }
/* En la demostración la maquinita siempre está activa (con 4 boletos del día), para poder enseñarla */
const obsMaqDemo0 = () => ({ activa: true, ganadas: 4, completo: false, tiros: 0, restan: 4, total: 0, max: 10, maxTiros: 6, historial: [] });
const OBS_VDEMO = ["dinamicas", "libros", "mjCalendario", "estudio", "herramientasT", "ajustes"], OBS_HASTA_D = ["2026-12-14", "2026-12-14", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"];
const OBS_INI_D = ["2026-12-10T00:00:00", "2026-12-11T00:00:00", "2026-12-14T00:00:00", "2026-12-15T00:00:00", "2026-12-16T00:00:00", "2026-12-16T10:30:00"];
const OBS_FIN_D = ["2026-12-15T00:00:00", "2026-12-15T00:00:00", "2026-12-15T00:00:00", "2026-12-16T00:00:00", "2026-12-17T00:00:00", "2026-12-17T10:30:00"];
const obsAhoraLocal = () => { const f = new Date(), z = n => String(n).padStart(2, "0"); return f.getFullYear() + "-" + z(f.getMonth() + 1) + "-" + z(f.getDate()) + "T" + z(f.getHours()) + ":" + z(f.getMinutes()) + ":" + z(f.getSeconds()); };
function obsRegalosDemo(E) { const k = obsAhoraLocal(); return OBS_DIAS.map((d, i) => { const b = E.mios.find(m => m.dia === d), h = OBS_HASTA_D[i], ini = OBS_INI_D[i], fin = OBS_FIN_D[i];
  return { dia: d, v: OBS_VDEMO[i], hasta: h, ini, fin, estado: b ? "tomado" : k < ini ? "pronto" : k < fin ? "abierto" : "cerrado", num: b ? b.num : "" }; }); }
async function obsCargar(forzar) {
  if (!obsAplica() || (!forzar && Date.now() - OBS_CARGA < 90000)) return; OBS_CARGA = Date.now();
  try { const antes = JSON.stringify(OBS || {}); OBS = await obsPost("obsMio", {}); OBS_ERR = ""; OBS.f = Date.now(); localStorage.setItem(OBS_CLAVE, JSON.stringify(OBS));
    const { f: _a, ...x } = OBS, { f: _b, ...y } = JSON.parse(antes); if (JSON.stringify(x) !== JSON.stringify(y) && (S.v === "inicio" || obsEscondite(S.v))) re(); }
  catch (e) { OBS_ERR = String(e.message || e); } }
/* El regalito de hoy: el servidor dice en qué apartado está (solo el de los días que ya llegaron y que no ha tomado) */
const obsEscondite = v => obsAplica() && OBS && ((OBS.regalos || []).find(a => a.v === v) || ((OBS.abiertos || []).find(a => a.v === v) && Object.assign({ estado: "abierto" }, (OBS.abiertos || []).find(a => a.v === v))));

/* ---------- estilos ---------- */
(function () { const st = document.createElement("style"); st.textContent = `
.obs-card{position:relative;overflow:hidden;background:linear-gradient(135deg,#FFFDF8,#FBEFD5);border-color:#E8C27A}
.obs-card h3{margin:0;font-family:Fraunces,Georgia,serif;font-size:20px;color:#8E1B1B}
.obs-card .obs-tv{float:right;width:112px;margin:0 0 6px 10px;border-radius:10px}
.obs-pr{display:flex;gap:6px;margin:10px 0 4px}.obs-pr i{flex:1;height:9px;border-radius:9px;background:#EADFC8}.obs-pr i.ok{background:#C0392B}
.obs-esc{position:relative;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;margin:6px auto;border:0;border-radius:50%;background:transparent;cursor:pointer;animation:obsTit 2.8s ease-in-out infinite;opacity:.9}
.obs-esc-f{display:flex;justify-content:center}
.obs-esc .obs-sello{position:absolute;right:-4px;bottom:-4px;font-size:13px;line-height:1;background:#fff;border-radius:50%;padding:2px;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.obs-esc .obs-sello.ok{color:#fff;background:#1B7560;font-weight:700;padding:3px 5px}
.obs-esc.pronto{animation:none;opacity:.95}.obs-esc.cerrado{animation:none;filter:grayscale(1);opacity:.45}.obs-esc.tomado{animation:none}
@keyframes obsTit{0%,100%{transform:rotate(0) scale(1)}8%{transform:rotate(-12deg) scale(1.08)}16%{transform:rotate(10deg) scale(1.08)}24%{transform:rotate(0) scale(1)}}
.obs-hallado{text-align:center}.obs-hallado h3{font-family:Fraunces,Georgia,serif;font-size:28px;color:#8E1B1B;margin:6px 0}
.obs-tab{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px;margin-top:12px}
.obs-tab button{border:1px solid #E4D8C3;background:#fff;border-radius:10px;padding:9px 0 7px;font:700 16px/1 'Source Sans 3',system-ui,sans-serif;color:#1E2A40;cursor:pointer}
.obs-tab button small{display:block;font-size:10px;font-weight:600;margin-top:3px;color:#8a7d6b;text-transform:lowercase}
.obs-tab button:not([disabled]):hover{border-color:#C0392B;color:#C0392B}
.obs-tab button[disabled]{background:#EFE9DD;color:#B6AA97;cursor:default;text-decoration:line-through}
.obs-tab button.mio{background:#C0392B;color:#fff;border-color:#C0392B;text-decoration:none}.obs-tab button.mio small{color:#FBE7E5}
.obs-bol{max-width:420px;margin:14px auto 0;background:#FFFDF8;border:1px solid #E4D8C3;border-radius:20px;box-shadow:0 14px 30px -18px rgba(30,42,64,.55);overflow:hidden}
.obs-bol.nuevo{outline:3px solid #E8A33D}
.obs-hd{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#1F3A6B;color:#FBF6EC;border-bottom:4px solid #C0392B}
.obs-hd img{width:46px;height:46px;object-fit:contain;background:#fff;border-radius:50%;padding:3px}
.obs-hd small{display:block;font-size:12px;opacity:.85}.obs-hd b{font-family:Fraunces,Georgia,serif;font-size:20px;font-weight:600}
.obs-cu{padding:12px 18px 14px;text-align:center}
.obs-cu .tv{width:84%;max-width:320px;display:block;margin:4px auto 2px;border-radius:12px}
.obs-cu .pr{font-size:13px;color:#5E5142;margin:2px 0 4px}
.obs-num{font:800 84px/1 'Source Sans 3',system-ui,sans-serif;color:#C0392B;letter-spacing:2px;margin:4px 0 2px}
.obs-cu .nom{font-weight:700;font-size:18px;margin:4px 0 0}.obs-cu .esc{font-size:14px;color:#5E5142;margin:0}
.obs-cu .av{display:inline-block;margin-top:8px;font-size:13px;font-weight:700;background:#FBE7E5;color:#8E1B1B;border-radius:999px;padding:3px 10px}
.obs-ta{display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:2px dashed #D9C9AC;background:#FBF6EC;position:relative}
.obs-ta:before,.obs-ta:after{content:"";position:absolute;top:-11px;width:20px;height:20px;border-radius:50%;background:var(--fondo,#F6F1E7)}
.obs-ta:before{left:-10px}.obs-ta:after{right:-10px}
.obs-qr{width:92px;height:92px;flex:none;background:#fff;padding:4px;border-radius:8px}.obs-qr img,.obs-qr canvas{width:100%!important;height:100%!important}
.obs-ta .fo{font:700 15px/1.3 ui-monospace,Menlo,monospace;color:#1E2A40}.obs-ta .gr{font-size:12.5px;color:#5E5142;margin-top:4px}
.obs-bt{display:flex;gap:8px;justify-content:center;margin-top:10px}
.maq{max-width:430px;margin:6px auto 0;background:linear-gradient(180deg,#8E1B1B,#C0392B 60%,#8E1B1B);border-radius:28px 28px 18px 18px;padding:16px 16px 20px;box-shadow:0 18px 34px -16px rgba(30,42,64,.7),inset 0 2px 0 rgba(255,255,255,.25);position:relative}
.maq-tit{text-align:center;font:600 22px/1.1 Fraunces,Georgia,serif;color:#FFF3D6;letter-spacing:.5px;text-shadow:0 2px 0 rgba(0,0,0,.25)}
.maq-luces{display:flex;justify-content:space-between;margin:8px 6px 10px}.maq-luces i{width:10px;height:10px;border-radius:50%;background:#FFE08A;box-shadow:0 0 8px #FFD34D;animation:maqLuz 1.2s infinite}
.maq-luces i:nth-child(even){animation-delay:.6s}
@keyframes maqLuz{0%,100%{opacity:1}50%{opacity:.25}}
.maq-ven{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:#1F3A6B;border-radius:16px;padding:10px;border:4px solid #E8A33D}
.maq-rod{height:108px;background:linear-gradient(180deg,#d9d2c4,#fff 25%,#fff 75%,#d9d2c4);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:62px;line-height:1;overflow:hidden}
.maq-rod.gira span,.maq-rod.gira img{animation:maqGira .09s linear infinite;filter:blur(1.5px)}
.maq-rod img{width:80px;height:80px;object-fit:contain;border-radius:18px}
.maq-tab img.mini{width:30px;height:30px;object-fit:contain;border-radius:7px;margin-right:2px;vertical-align:middle}.maq-tab td:first-child span{margin-right:2px}
@keyframes maqGira{from{transform:translateY(-30px)}to{transform:translateY(30px)}}
.maq-rod.gano{box-shadow:inset 0 0 0 4px #E8A33D;animation:maqGano .5s 3}
@keyframes maqGano{50%{transform:scale(1.06)}}
.maq-msg{min-height:52px;margin:12px 4px 0;text-align:center;color:#FFF3D6;font-weight:700;font-size:18px;line-height:1.25}
.maq-btn{display:block;width:100%;margin-top:12px;border:0;border-radius:14px;padding:15px;font:800 20px/1 'Source Sans 3',system-ui,sans-serif;color:#5A2A00;background:linear-gradient(180deg,#FFE08A,#E8A33D);box-shadow:0 5px 0 #A86A12;cursor:pointer;letter-spacing:.5px}
.maq-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #A86A12}.maq-btn[disabled]{filter:grayscale(.7);opacity:.7;cursor:default}
.maq-fichas{display:flex;justify-content:center;gap:8px;margin-top:10px}.maq-fichas i{width:22px;height:22px;border-radius:50%;background:#FFE08A;border:3px dashed #A86A12}.maq-fichas i.bloq{background:transparent;border:3px dashed rgba(255,233,184,.45)}.maq-fichas i.usada{background:#6b2020;border-color:#4a1414;opacity:.6}
.maq-tab{width:100%;border-collapse:collapse;font-size:15px}.maq-tab td{padding:5px 6px;border-bottom:1px solid var(--hilo2,#EADFC8)}.maq-tab td:first-child{font-size:24px;letter-spacing:2px;white-space:nowrap}
`; document.head.appendChild(st); })();

/* ---------- regalo de bienvenida: se abre desde ya y da un boleto SIN número (no participa en la tómbola) ---------- */
const OBS_BIEN = DEMO ? "obs-bien-demo" : "obs-bienvenida";
const obsBien = () => { const f = localStorage.getItem(OBS_BIEN); if (!f || !OBS || !OBS.perfil) return null; const p = OBS.perfil, ella = /^Mtra\./.test(p.nombre), el = /^Mtro\./.test(p.nombre);
  return { bien: true, folio: "ZE050-BIENVENIDA", num: "", saludo: el ? "¡Bienvenido!" : ella ? "¡Bienvenida!" : "¡Bienvenido(a)!", nombre: p.nombre, escuela: p.escuela, cct: p.cct, dia: "bien", creado: f }; };
/* Avisa a la Supervisión (para su informe) que abrió el regalo; si no hay internet, se reintenta al volver a abrir la app */
function obsBienAvisar() { if (DEMO || !localStorage.getItem(OBS_BIEN) || localStorage.getItem(OBS_BIEN + "-ok")) return;
  aulaPost("obsBienvenida", {}).then(() => localStorage.setItem(OBS_BIEN + "-ok", "1")).catch(() => {}); }
function obsAbrirBienvenida() { const nuevo = !localStorage.getItem(OBS_BIEN); if (nuevo) localStorage.setItem(OBS_BIEN, new Date().toISOString()); obsBienAvisar();
  const b = obsBien(); dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🎁</div><h3>${esc(b.saludo)}</h3>
   <p>Este es su <b>boleto de bienvenida</b> al Obsequio Navideño 2026. Así se verán sus boletos de la suerte.</p>
   <p class="small muted">Este boleto no tiene número ni participa en la tómbola. Sus números se obtienen al abrir los 6 regalitos sembrados en la app, del jueves 10 al jueves 17.</p>
   <div class="fila fin mt" style="justify-content:center"><button class="btn p" id="obsVerB">Ver mi boleto</button></div></div>`, v => v.querySelector("#obsVerB").onclick = () => { cerrarDlg(); ir("obsBoletos", { nuevo: "ZE050-BIENVENIDA" }); }); }

/* ---------- premios «la primera persona que…»: se anuncian una vez ---------- */
const OBS_PTXT = { dia1: "abrir el regalito del día 1", planeacion: "hacer una planeación en Tlamatini Aula", ppie: "hacer un formato PPIE en Tlamatini", formato: "hacer un formato en Tlamatini" };
function obsLogro(tipo) { if (!obsAplica() || DEMO) return; aulaPost("obsLogro", { tipo }).then(r => { if (r && r.premio) { OBS_CARGA = 0; obsCargar(true).then(obsAnunciar); } }).catch(() => {}); }
/* Bonos por escuela: toda la escuela se gana un boleto adicional (se anuncia una vez) */
const OBS_BTXT = { grande: "fue la primera escuela de la zona en la que <b>todo el personal sacó su boleto del mismo día</b>", multi: "fue la primera escuela multigrado de la zona en la que <b>todo el personal sacó sus boletos 4 días seguidos</b>" };
function obsAnunciarBono() { const t = (OBS.bonos || []).find(b => !localStorage.getItem("obs-bono-" + b.tipo)); if (!t) return false; localStorage.setItem("obs-bono-" + t.tipo, "1");
  if (t.tipo === "completos") { dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🏅</div><h3>¡Bonus por juntar los 6 boletos!</h3><p>Fue de las <b>primeras 10 personas de la zona</b> en juntar sus boletos de los 6 días (lugar ${esc(String(t.lugar || ""))}). Como premio, tiene un boleto adicional para escoger otro número de la suerte. <b>Escójalo hoy</b>: es el último día del registro.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsLuego">Después</button><button class="btn p" id="obsYa">Escoger mi boleto adicional</button></div></div>`, w => { w.querySelector("#obsLuego").onclick = cerrarDlg; w.querySelector("#obsYa").onclick = () => { cerrarDlg(); ir("obsTablero", { extra: true }); }; }); return true; }
  dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🏫🎉</div><h3>¡Bonus para su escuela!</h3><p><b>${esc(t.escuela)}</b> ${OBS_BTXT[t.tipo] || ""}. Como premio, <b>cada persona de la escuela</b> tiene un boleto adicional para escoger otro número de la suerte.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsLuego">Después</button><button class="btn p" id="obsYa">Escoger mi boleto adicional</button></div></div>`, w => { w.querySelector("#obsLuego").onclick = cerrarDlg; w.querySelector("#obsYa").onclick = () => { cerrarDlg(); ir("obsTablero", { extra: true }); }; }); return true; }
function obsAnunciarMaq() { const m = OBS.maquina; if (DEMO || !m || !m.activa || !m.restan || localStorage.getItem("obs-maq-aviso")) return false; localStorage.setItem("obs-maq-aviso", "1");
  dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🎰</div><h3>¡Se activó la maquinita de la suerte!</h3><p><b>Cada boleto del día que junta le da una tirada.</b> Ya tiene <b>${m.restan === 1 ? "1 tirada" : m.restan + " tiradas"}</b>. Con cada tirada puede ganar boletos adicionales, <b>hasta ${m.max}</b>. Es completamente al azar.</p><p class="small">Mientras más boletos junte (hasta 6), más veces puede jugar.</p><p class="small muted">Juegue y escoja sus números antes del ${esc(obsCierreTxt())}.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsLuego">Después</button><button class="btn p" id="obsYa">¡A jugar!</button></div></div>`, w => { w.querySelector("#obsLuego").onclick = cerrarDlg; w.querySelector("#obsYa").onclick = () => { cerrarDlg(); ir("obsMaquina"); }; }); return true; }
function obsAnunciar() { if (!OBS || $("#velo")) return; if (obsAnunciarMaq()) return; if (obsAnunciarBono()) return; if (!(OBS.premios || []).length) return; const t = OBS.premios.find(k => !localStorage.getItem("obs-premio-" + k)); if (!t) return;
  localStorage.setItem("obs-premio-" + t, "1");
  dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🏆</div><h3>¡Te ganaste un boleto extra!</h3><p>Fue la <b>primera persona de toda la zona</b> en ${esc(OBS_PTXT[t] || "")}. Como premio, tiene un boleto más para escoger otro número de la suerte.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsLuego">Después</button><button class="btn p" id="obsYa">Escoger mi boleto extra</button></div></div>`, w => { w.querySelector("#obsLuego").onclick = cerrarDlg; w.querySelector("#obsYa").onclick = () => { cerrarDlg(); ir("obsTablero", { extra: true }); }; }); }

/* ---------- tarjeta en el inicio ---------- */
function obsTarjeta() { if (!obsAplica() || !OBS || !OBS.perfil) return ""; const k = hoy(), n = obsLlevo(), ab = (OBS.abiertos || []).length, ex = OBS.extras || 0, mios = (OBS.mios || []).length;
  const fin = OBS.cerrado === true || k > OBS_DIAS[OBS_DIAS.length - 1]; const sigR = (OBS.regalos || []).find(r => r.estado === "pronto"), sig = sigR ? sigR.dia : OBS_DIAS.find(d => d > k);
  const txt = k < OBS_DIAS[0] ? `Los <b>6 regalitos ya están sembrados</b> en distintos apartados de Tlamatini Aula, y cada uno se abre en su fecha, del <b>jueves 10 al jueves 17 de diciembre</b>. Las pistas le llegan por correo: búsquelos desde ya.`
    : fin ? `Ya se cerró el registro de números. La entrega es el <b>${esc(obsEntregaTxt())}</b> en la Supervisión, con los directores como testigos. ¡Mucha suerte!`
    : ab ? `<b>${ab > 1 ? `¡Ahora hay ${ab} regalitos abiertos!` : "¡Hoy hay un regalito escondido!"}</b> Búsquelo en la app con la pista del día (está en el correo de las pistas) y escoja su número.`
    : sig ? `Ya tiene su número de hoy. ${sigR && obsConHora(sigR.ini) ? `A partir del <b>${obsAbreTxt(sigR)}</b>` : `El <b>${fLarga(sig)}</b>`} habrá otro regalito escondido: la pista está en su correo.` : `Ya juntó sus números de esta semana. La entrega es el <b>${esc(obsEntregaTxt())}</b>.`;
  return `<section class="card mt obs-card" id="obsCard"><img class="obs-tv" src="${OBS_TV}" alt="">
    <h3>Obsequio Navideño 2026</h3><p class="small muted" style="margin:2px 0 6px">${esc(OBS_PREMIO)}</p><p class="small" style="margin:0">${txt}</p>
    <div class="obs-pr" style="clear:both" aria-label="Lleva ${n} de 6">${OBS_DIAS.map((d, i) => `<i class="${(OBS.mios || []).some(b => b.dia === d) ? "ok" : ""}" title="Día ${i + 1}"></i>`).join("")}</div>
    <p class="small" style="margin:0 0 8px"><b>Lleva ${n} de 6</b>${mios > n ? ` · más ${mios - n} adicional${mios - n > 1 ? "es" : ""}` : ""}</p>
    ${!localStorage.getItem(OBS_BIEN) && !fin ? `<button class="btn p mb" id="obsBien" style="width:100%;justify-content:center">🎁 Abrir mi regalo de bienvenida</button>` : ""}
    ${OBS.maquina && OBS.maquina.activa && OBS.maquina.restan > 0 ? `<button class="btn p mb" id="obsMaq" style="width:100%;justify-content:center;background:#8E1B1B;border-color:#8E1B1B">🎰 Jugar la maquinita (${OBS.maquina.restan === 1 ? "1 tirada" : OBS.maquina.restan + " tiradas"})</button>` : ""}
    <div class="fila">${mios || localStorage.getItem(OBS_BIEN) ? `<button class="btn s" id="obsMis">🎟️ Mis boletos</button>` : ""}${ex && !fin ? `<button class="btn s p" id="obsExtra">Escoger ${ex > 1 ? ex + " boletos adicionales" : "mi boleto adicional"}</button>` : ""}</div></section>`; }
function obsEnlazarInicio() { if (!obsAplica()) return; obsCargar(); const main = $("#app main.wrap"); if (!main || $("#obsCard")) return; const h = obsTarjeta(); if (!h) return;
  const ancla = main.querySelector(".mj-hoy") || main.querySelector(".portada"); if (!ancla) return; ancla.insertAdjacentHTML("afterend", h);
  setTimeout(obsAnunciar, 600);
  $("#obsMis") && ($("#obsMis").onclick = () => ir("obsBoletos")); $("#obsMaq") && ($("#obsMaq").onclick = () => ir("obsMaquina")); $("#obsBien") && ($("#obsBien").onclick = obsAbrirBienvenida); $("#obsExtra") && ($("#obsExtra").onclick = () => ir("obsTablero", { extra: true })); }

/* ---------- el regalito escondido ---------- */
const OBS_REGALO = `<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect x="5" y="13" width="22" height="15" rx="2" fill="#C0392B"/><rect x="3" y="9" width="26" height="6" rx="2" fill="#E04A3A"/><rect x="14" y="9" width="4" height="19" fill="#E8A33D"/><path d="M16 9c-3-6-9-5-8-1 1 2 5 2 8 1zm0 0c3-6 9-5 8-1-1 2-5 2-8 1z" fill="#E8A33D"/></svg>`;
function obsEsconder() { const a = obsEscondite(S.v); if (!a || $("#obsEsc")) return; const main = $("#app main.wrap"); if (!main) return;
  const hijos = [...main.children].filter(el => !el.matches("script,style")); if (!hijos.length) return;
  const i = Math.min(hijos.length - 1, 1 + (obsDiaN(a.dia) * 3) % Math.max(1, hijos.length - 1)), d = document.createElement("div"), est = a.estado || "abierto";
  /* Sembrado desde antes: «pronto» lleva candado, «tomado» una palomita, «cerrado» se ve apagado */
  const sello = est === "pronto" ? `<span class="obs-sello">🔒</span>` : est === "tomado" ? `<span class="obs-sello ok">✓</span>` : "";
  d.className = "obs-esc-f"; d.innerHTML = `<button class="obs-esc ${est}" id="obsEsc" aria-label="Regalito del día ${obsDiaN(a.dia)}">${OBS_REGALO}${sello}</button>`; hijos[i].after(d);
  const dn = obsDiaN(a.dia), cuando = obsAbreTxt(a);
  $("#obsEsc").onclick = () => {
    if (est === "pronto") return dlg(`<div class="obs-hallado"><div style="font-size:54px;line-height:1">🔒</div><h3>¡Aquí está el regalito del día ${dn}!</h3><p>Todavía está cerrado. Se abre el <b>${cuando}</b>${obsConHora(a.ini) || a.hasta !== a.dia ? ` y se puede abrir hasta el ${obsCierraTxt(a)}` : " (solo ese día)"}.</p><p class="small muted">Vuelva ese día a este mismo apartado para escoger su número.</p><div class="fila fin mt" style="justify-content:center"><button class="btn p" id="obsOk">Entendido</button></div></div>`, v => v.querySelector("#obsOk").onclick = cerrarDlg);
    if (est === "tomado") return dlg(`<div class="obs-hallado"><div style="font-size:54px;line-height:1">🎟️</div><h3>Ya tiene este regalito</h3><p>Su número del <b>día ${dn}</b> es el <b>${esc(a.num || "")}</b>.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsOk">Cerrar</button><button class="btn p" id="obsMis2">Mis boletos</button></div></div>`, v => { v.querySelector("#obsOk").onclick = cerrarDlg; v.querySelector("#obsMis2").onclick = () => { cerrarDlg(); ir("obsBoletos"); }; });
    if (est === "cerrado") return dlg(`<div class="obs-hallado"><div style="font-size:54px;line-height:1">🎁</div><h3>Este regalito ya cerró</h3><p>El del día ${dn} se podía abrir hasta el ${obsCierraTxt(a)}.</p><p class="small muted">Si tuvo problemas para entrar, avise a su dirección o a la Supervisión (hasta el ${esc(obsCierreTxt())}).</p><div class="fila fin mt" style="justify-content:center"><button class="btn p" id="obsOk">Entendido</button></div></div>`, v => v.querySelector("#obsOk").onclick = cerrarDlg);
    dlg(`<div class="obs-hallado"><div style="font-size:54px;line-height:1">🎁</div><h3>¡Lo encontraste!</h3>
    <p>Este es el regalito del <b>día ${dn} de 6</b> del Obsequio Navideño 2026.</p><p class="small muted">Ahora escoja su número de la suerte en el tablero.</p>
    <div class="fila fin mt" style="justify-content:center"><button class="btn p" id="obsIr">Escoger mi número</button></div></div>`, v => v.querySelector("#obsIr").onclick = () => { cerrarDlg(); ir("obsTablero", { dia: a.dia, ev: a.v }); }); }; }

/* ---------- tablero ---------- */
VISTAS.obsTablero = () => { if (!OBS) return VISTAS.inicio(); const tope = OBS.tope || 650, oc = new Set(OBS.ocupados || []), mias = new Set((OBS.mios || []).map(b => +b.num)), L = [];
  for (let n = 1; n <= tope; n++) L.push(mias.has(n) ? `<button class="mio" disabled data-n="${n}">${obsN(n)}<small>suyo</small></button>` : oc.has(n) ? `<button disabled data-n="${n}">${obsN(n)}<small>ocupado</small></button>` : `<button data-n="${n}">${obsN(n)}<small>&nbsp;</small></button>`);
  return barra("Obsequio Navideño 2026", S.extra ? "Boleto adicional" : "Escoja su número") + `<main class="wrap">
   <section class="card"><p style="margin:0"><b>${S.extra ? "Escoja el número de su boleto adicional." : `Regalito del día ${obsDiaN(S.dia)} de 6.`}</b> Toque un número libre del 001 al ${obsN(tope)}. Los que dicen «ocupado» ya los escogió alguien más.</p>
    <div class="fila mt"><input id="obsBus" inputmode="numeric" maxlength="3" placeholder="Buscar número" style="max-width:160px"><span class="small muted">${tope - oc.size} libres</span></div></section>
   <div class="obs-tab" id="obsTab">${L.join("")}</div><p class="small muted mt" style="text-align:center">Boleto gratuito, sin venta.</p>${pie()}</main>`; };
ENLAZAR.obsTablero = () => { obsCargar(true);
  $("#obsTab").onclick = e => { const b = e.target.closest("button[data-n]"); if (!b || b.disabled) return; const n = +b.dataset.n;
    dlg(`<h3>¿Se queda con el ${obsN(n)}?</h3><p class="mb">Una vez escogido ya no se puede cambiar.</p><div class="fila fin"><button class="btn" id="obsNo">Escoger otro</button><button class="btn p" id="obsSi">Sí, el ${obsN(n)}</button></div>`, v => {
      v.querySelector("#obsNo").onclick = cerrarDlg;
      v.querySelector("#obsSi").onclick = async () => { const bt = v.querySelector("#obsSi"); bt.disabled = true; bt.textContent = "Apartando…";
        try { const r = await obsPost("obsTomar", S.extra ? { extra: true, num: n } : { dia: S.dia, v: S.ev, num: n }); OBS = Object.assign(r, { f: Date.now() }); delete OBS.nuevo; localStorage.setItem(OBS_CLAVE, JSON.stringify(OBS));
          cerrarDlg(); ir("obsBoletos", { nuevo: r.nuevo && r.nuevo.folio }, true);
          if (r.premio) { localStorage.setItem("obs-premio-dia1", "1"); } if (r.premio) setTimeout(() => dlg(`<div class="obs-hallado"><div style="font-size:58px;line-height:1">🏆</div><h3>¡Te ganaste un boleto extra!</h3><p>Fue la <b>primera persona de toda la zona</b> en abrir el regalito del día 1. Como premio, tiene un boleto más para escoger otro número de la suerte.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="obsLuego">Después</button><button class="btn p" id="obsYa">Escoger mi boleto extra</button></div></div>`, w => { w.querySelector("#obsLuego").onclick = cerrarDlg; w.querySelector("#obsYa").onclick = () => { cerrarDlg(); ir("obsTablero", { extra: true }); }; }), 700); }
        catch (e) { cerrarDlg(); toast(esc(e.message || e), 4200); if (/ocupado/.test(e.message)) { OBS_CARGA = 0; await obsCargar(true); re(); } } }; }); };
  $("#obsBus").oninput = e => { const n = parseInt(e.target.value, 10); const b = n && $(`#obsTab button[data-n="${n}"]`); if (b) { b.scrollIntoView({ block: "center", behavior: "smooth" }); b.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], 700); } }; };

/* ---------- Mis boletos ---------- */
/* El lector de QR muestra el nombre. Va sin acentos ni signos especiales: así lo lee cualquier celular (y la librería no se desborda). */
const obsAscii = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[«»“”]/g, '"').replace(/[·–—]/g, "-").replace(/[^\x20-\x7E\n]/g, "");
function obsQRtxt(b) { return obsAscii(`Obsequio Navideno 2026 - Zona Escolar 050\nNumero ${b.num} - Folio ${b.folio}\n${b.nombre}\n${b.escuela} (${b.cct})`); }
function obsDiaTxt(b) { return b.dia === "auto" ? "Número asignado automáticamente" : b.dia === "extra" ? "Boleto adicional" : `Día ${obsDiaN(b.dia)} de 6 · ${fCorta(b.dia)}`; }
function obsBoletoHTML(b, nuevo) { if (b.bien) return `<article class="obs-bol${nuevo ? " nuevo" : ""}" data-folio="${esc(b.folio)}">
  <div class="obs-hd"><img src="${OBS_LOGO}" alt="Zona Escolar 050"><div><small>Supervisión Escolar · Zona 050</small><b>Obsequio Navideño 2026</b></div></div>
  <div class="obs-cu"><img class="tv" src="${OBS_TV}" alt="Pantalla de 40 pulgadas"><p class="pr">${esc(OBS_PREMIO)}</p>
   <div class="obs-num" style="font-size:46px;letter-spacing:0;margin:10px 0 6px">${esc(b.saludo)}</div><p class="nom">${esc(b.nombre)}</p><p class="esc">${esc(b.escuela)} · ${esc(b.cct)}</p><span class="av">Boleto de bienvenida · sin número</span></div>
  <div class="obs-ta"><div style="font-size:46px;line-height:1">🎄</div><div><div class="fo" style="font-family:inherit;font-size:17px">Ya está participando</div><div class="gr">Sus números de la suerte se abren del jueves 10 al jueves 17 de diciembre. Este boleto no entra a la tómbola.</div></div></div></article>
  <div class="obs-bt"><button class="btn s" data-guardar="${esc(b.folio)}">${ic("bajar", 16)} Guardar</button><button class="btn s p" data-compartir="${esc(b.folio)}">Compartir</button></div>`;
  return `<article class="obs-bol${nuevo ? " nuevo" : ""}" data-folio="${esc(b.folio)}">
  <div class="obs-hd"><img src="${OBS_LOGO}" alt="Zona Escolar 050"><div><small>Supervisión Escolar · Zona 050</small><b>Obsequio Navideño 2026</b></div></div>
  <div class="obs-cu"><img class="tv" src="${OBS_TV}" alt="Pantalla de 40 pulgadas"><p class="pr">${esc(OBS_PREMIO)}</p>
   <div class="obs-num">${esc(b.num)}</div><p class="nom">${esc(b.nombre)}</p><p class="esc">${esc(b.escuela)} · ${esc(b.cct)}</p><span class="av">${esc(obsDiaTxt(b))}</span></div>
  <div class="obs-ta"><div class="obs-qr" data-qr="${esc(b.folio)}"></div><div><div class="fo">${esc(b.folio)}</div><div class="gr">Núm. ${esc(b.num)} · ${esc(b.nombre)}</div><div class="gr"><b>Boleto gratuito, sin venta</b></div></div></div></article>
  <div class="obs-bt"><button class="btn s" data-guardar="${esc(b.folio)}">${ic("bajar", 16)} Guardar</button><button class="btn s p" data-compartir="${esc(b.folio)}">Compartir</button></div>`; }
VISTAS.obsBoletos = () => { const B = obsBien(), L = ((OBS && OBS.mios) || []).slice().reverse().concat(B ? [B] : []), n = obsLlevo(), nuevo = L.find(b => b.folio === S.nuevo && !b.bien);
  return barra("Obsequio Navideño 2026", "Mis boletos") + `<main class="wrap">
   ${nuevo ? `<section class="card" style="text-align:center;background:#FBEFD5;border-color:#E8C27A"><div style="font-size:40px;line-height:1">🎉</div><h3 style="margin:4px 0;font-family:Fraunces,Georgia,serif;color:#8E1B1B">¡Lo encontraste!</h3><p class="small" style="margin:0">Su número <b>${esc(nuevo.num)}</b> quedó registrado. Guárdelo o compártalo.</p></section>` : ""}
   <section class="card"><p style="margin:0"><b>Lleva ${n} de 6</b>${L.filter(b => !b.bien).length > n ? ` y ${L.filter(b => !b.bien).length - n} adicional${L.filter(b => !b.bien).length - n > 1 ? "es" : ""}` : ""}. La entrega es el <b>${esc(obsEntregaTxt())}</b> en la Supervisión, con los directores como testigos: se imprimen todos los números y se sacan de una tómbola.</p></section>
   ${L.length ? L.map(b => obsBoletoHTML(b, b.folio === S.nuevo)).join("") + (L.every(b => b.bien) ? `<p class="mt muted" style="text-align:center">Todavía no tiene números de la suerte: los 6 regalitos se abren del jueves 10 al jueves 17.</p>` : "") : `<p class="mt muted">Todavía no tiene números. Busque el regalito escondido con la pista del día, que le llegó por correo.</p>`}${pie()}</main>`; };
ENLAZAR.obsBoletos = () => { const B = obsBien(), L = ((OBS && OBS.mios) || []).concat(B ? [B] : []);
  cargarJS("qrcode.min.js").then(() => $$("[data-qr]").forEach(el => { const b = L.find(x => x.folio === el.dataset.qr); if (!b) return; el.innerHTML = "";
    new QRCode(el, { text: obsQRtxt(b), width: 256, height: 256, colorDark: "#13244A", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M }); })).catch(() => {});
  $$("[data-guardar]").forEach(bt => bt.onclick = () => obsImagen(L.find(x => x.folio === bt.dataset.guardar), "guardar"));
  $$("[data-compartir]").forEach(bt => bt.onclick = () => obsImagen(L.find(x => x.folio === bt.dataset.compartir), "compartir"));
  if (S.nuevo) { const el = $(`.obs-bol[data-folio="${S.nuevo}"]`); el && setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 300); } };

/* ---------- el boleto como imagen (para guardar o compartir) ---------- */
const obsImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function obsImagen(b, modo) { if (!b) return; toast("Preparando su boleto…", 1500);
  const W = 1080, H = 1640, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const txt = (t, X, Y, f, col, al = "center", max) => { x.font = f; x.fillStyle = col; x.textAlign = al; let s = String(t);
    if (max) { let px = parseInt(f.match(/(\d+)px/)[1], 10); while (x.measureText(s).width > max && px > 24) { px -= 2; x.font = f.replace(/\d+px/, px + "px"); } while (x.measureText(s).width > max && s.length > 4) s = s.slice(0, -2) + "…"; }
    x.fillText(s, X, Y); };
  const [logo, tv] = await Promise.all([obsImg(OBS_LOGO), obsImg(OBS_TV)]);
  x.fillStyle = "#F6F1E7"; x.fillRect(0, 0, W, H); rr(40, 40, W - 80, H - 80, 44); x.save(); x.clip(); x.fillStyle = "#FFFDF8"; x.fillRect(40, 40, W - 80, H - 80);
  x.fillStyle = "#1F3A6B"; x.fillRect(40, 40, W - 80, 190); x.fillStyle = "#C0392B"; x.fillRect(40, 230, W - 80, 12); x.restore();
  if (logo) { x.save(); x.beginPath(); x.arc(160, 135, 70, 0, 7); x.fillStyle = "#fff"; x.fill(); x.clip(); x.drawImage(logo, 96, 71, 128, 128); x.restore(); }
  txt("Supervisión Escolar · Zona 050", 260, 115, "600 34px system-ui,sans-serif", "#DCE4F2", "left"); txt("Obsequio Navideño 2026", 260, 175, "700 56px Georgia,serif", "#FBF6EC", "left");
  if (tv) { const tw = 640, th = Math.round(tw * tv.height / tv.width); x.save(); rr((W - tw) / 2, 268, tw, th, 22); x.clip(); x.drawImage(tv, (W - tw) / 2, 268, tw, th); x.restore(); } txt(OBS_PREMIO, W / 2, 712, "500 32px system-ui,sans-serif", "#5E5142");
  if (b.bien) txt(b.saludo, W / 2, 900, "800 110px system-ui,sans-serif", "#C0392B", "center", W - 140); else txt(b.num, W / 2, 935, "800 230px system-ui,sans-serif", "#C0392B"); txt(b.nombre, W / 2, 1015, "700 46px system-ui,sans-serif", "#1E2A40", "center", W - 160);
  txt(b.escuela + " · " + b.cct, W / 2, 1068, "400 34px system-ui,sans-serif", "#5E5142", "center", W - 160);
  const at = b.bien ? "Boleto de bienvenida · sin número" : obsDiaTxt(b); x.font = "700 32px system-ui,sans-serif"; const aw = x.measureText(at).width + 56; rr((W - aw) / 2, 1098, aw, 56, 28); x.fillStyle = "#FBE7E5"; x.fill(); txt(at, W / 2, 1137, "700 32px system-ui,sans-serif", "#8E1B1B");
  x.setLineDash([16, 12]); x.strokeStyle = "#D9C9AC"; x.lineWidth = 4; x.beginPath(); x.moveTo(80, 1210); x.lineTo(W - 80, 1210); x.stroke(); x.setLineDash([]);
  x.fillStyle = "#F6F1E7"; [40, W - 40].forEach(cx => { x.beginPath(); x.arc(cx, 1210, 30, 0, 7); x.fill(); });
  if (b.bien) { txt("🎄", 230, 1470, "160px system-ui,sans-serif", "#1B7560"); txt("Ya está participando", 420, 1350, "700 50px system-ui,sans-serif", "#1E2A40", "left");
    txt("Sus números de la suerte se abren", 420, 1410, "400 34px system-ui,sans-serif", "#5E5142", "left", W - 480); txt("del jueves 10 al jueves 17 de diciembre.", 420, 1455, "400 34px system-ui,sans-serif", "#5E5142", "left", W - 480);
    txt("Este boleto no entra a la tómbola", 420, 1540, "700 34px system-ui,sans-serif", "#1B7560", "left"); }
  else try { await cargarJS("qrcode.min.js"); const tmp = document.createElement("div"); new QRCode(tmp, { text: obsQRtxt(b), width: 330, height: 330, colorDark: "#13244A", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    const qc = tmp.querySelector("canvas"); if (qc) { x.fillStyle = "#fff"; x.fillRect(90, 1250, 350, 350); x.drawImage(qc, 100, 1260, 330, 330); } } catch (e) {}
  if (!b.bien) { txt(b.folio, 480, 1340, "700 50px ui-monospace,Menlo,monospace", "#1E2A40", "left"); txt("Núm. " + b.num, 480, 1400, "600 38px system-ui,sans-serif", "#5E5142", "left");
  txt(b.nombre, 480, 1452, "400 32px system-ui,sans-serif", "#5E5142", "left", W - 560); txt("Boleto gratuito, sin venta", 480, 1540, "700 36px system-ui,sans-serif", "#1B7560", "left"); }
  const blob = await new Promise(ok => c.toBlob(ok, "image/png")), nom = (b.bien ? "Boleto de bienvenida" : "Boleto " + b.num) + " Obsequio Navideno 2026.png";
  if (modo === "compartir") { const f = new File([blob], nom, { type: "image/png" }), t = b.bien ? `🎁 Obsequio Navideño 2026 · Zona Escolar 050\n¡Ya estoy participando! Del 10 al 17 de diciembre se abren los regalitos en Tlamatini Aula.` : `🎁 Obsequio Navideño 2026 · Zona Escolar 050\nMi número de la suerte: ${b.num} (folio ${b.folio})`;
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: t }); if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e && e.name === "AbortError") return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank"); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Su boleto quedó guardado en Descargas."); }

/* ---------- la maquinita de la suerte (quien juntó sus 6 boletos): el servidor decide cada tirada ---------- */
/* Símbolos: los logos de Tlamatini Aula (premio mayor), Tlamatini y Tequio, más regalo, árbol y campana */
const OBS_MAQ_IMG = { aula: "img/aula-icono-192.png", tlamatini: "../formatos-ppie/img/tlamatini-icono-192.png", tequio: "../tequio/img/tequio-logo-192.png" };
const OBS_MAQ_NOM = { aula: "Tlamatini Aula", tlamatini: "Tlamatini", tequio: "Tequio" };
const OBS_MAQ = { aula: "", tlamatini: "", tequio: "", regalo: "🎁", arbol: "🎄", campana: "🔔" }, OBS_MAQ_K = Object.keys(OBS_MAQ);
const obsSim = (k, cl) => OBS_MAQ_IMG[k] ? `<img src="${OBS_MAQ_IMG[k]}" alt="${OBS_MAQ_NOM[k]}" class="${cl || ""}">` : `<span>${OBS_MAQ[k] || "🎁"}</span>`;
Object.values(OBS_MAQ_IMG).forEach(src => { const i = new Image(); i.src = src; });   // precargar para que no parpadeen al girar
const obsBol = n => n === 1 ? "1 boleto" : n + " boletos";
let OBS_GIRANDO = false;
VISTAS.obsMaquina = () => { const m = (OBS && OBS.maquina) || {}, ult = (m.historial || []).slice(-1)[0], sim = ult && ult.s.every(k => k in OBS_MAQ) ? ult.s : ["aula", "tlamatini", "tequio"], pend = (OBS && OBS.extras) || 0;
  const tir = n => n === 1 ? "1 tirada" : n + " tiradas", faltan = (m.maxTiros || 6) - (m.ganadas || 0);
  const msg = !m.ganadas ? "Se activa con su primer boleto del día: cada boleto le da una tirada." : !m.activa ? "El registro ya cerró. ¡Gracias por jugar!" : m.restan ? (m.tiros ? `Lleva ${obsBol(m.total)} ganado${m.total === 1 ? "" : "s"}. ¡${m.restan === 1 ? "Le queda" : "Le quedan"} ${tir(m.restan)}!` : `¡Tiene ${tir(m.restan)}! Jale la palanca.`) : faltan ? `Ya usó sus tiradas. Junte otro boleto del día y gana otra.` : `Terminó: ganó ${obsBol(m.total)} adicional${m.total === 1 ? "" : "es"}.`;
  return barra("Obsequio Navideño 2026", "La maquinita de la suerte") + `<main class="wrap">
   <div class="maq"><div class="maq-tit">🎄 La maquinita navideña 🎄</div><div class="maq-luces">${"<i></i>".repeat(12)}</div>
    <div class="maq-ven">${sim.map((k, i) => `<div class="maq-rod" id="maqR${i}">${obsSim(k)}</div>`).join("")}</div>
    <div class="maq-msg" id="maqMsg">${msg}</div>
    <div class="maq-fichas" aria-label="Tiradas">${Array.from({ length: m.maxTiros || 6 }, (_, i) => `<i class="${i < (m.tiros || 0) ? "usada" : i >= (m.ganadas || 0) ? "bloq" : ""}" title="${i < (m.ganadas || 0) ? "Tirada " + (i + 1) : "Se gana con el boleto del día " + (i + 1)}"></i>`).join("")}</div>
    <p style="text-align:center;color:#FFE9B8;font-size:13px;margin:6px 0 0">Una tirada por cada boleto del día · ${m.ganadas || 0} de ${m.maxTiros || 6}</p>
    <button class="maq-btn" id="maqGo" ${m.activa && m.restan > 0 ? "" : "disabled"}>${m.restan > 0 ? "¡JALAR LA PALANCA!" : "SIN TIRADAS"}</button></div>
   <section class="card mt" id="maqPend" ${pend ? "" : "hidden"}><p style="margin:0">Tiene <b id="maqPendN">${obsBol(pend)} adicional${pend === 1 ? "" : "es"}</b> por escoger. Escoja sus números en el tablero antes del ${esc(obsCierreTxt().replace(/\.$/, ""))}.</p><div class="fila mt"><button class="btn p" id="maqTab">Escoger mis números</button></div></section>
   <section class="card mt"><h3 style="margin-top:0">Premios por tirada</h3><table class="maq-tab"><tbody>
    ${[["aula", 5], ["tlamatini", 3], ["tequio", 2], ["regalo", 1]].map(([k, n]) => `<tr><td>${obsSim(k, "mini").repeat(3)}</td><td><b>${obsBol(n)}</b>${OBS_MAQ_NOM[k] ? `<br><small class="muted">3 logos de ${OBS_MAQ_NOM[k]}</small>` : ""}</td></tr>`).join("")}<tr><td style="font-size:15px;letter-spacing:0">Otra combinación</td><td>Esta vez no</td></tr></tbody></table>
    <p class="small muted" style="margin-bottom:0">Es completamente al azar: lo decide el servidor de la zona, no su celular. Cada boleto del día que junta le da una tirada (hasta ${m.maxTiros || 6}); los boletos adicionales no dan tiradas. Se pueden ganar hasta ${m.max || 10} boletos adicionales en total. Cada boleto ganado es un número más para la tómbola. Gratis, sin venta.</p></section>${pie()}</main>`; };
ENLAZAR.obsMaquina = () => { const go = $("#maqGo"); $("#maqTab") && ($("#maqTab").onclick = () => ir("obsTablero", { extra: true }));
  if (!go) return; go.onclick = async () => { if (OBS_GIRANDO) return; OBS_GIRANDO = true; go.disabled = true; $("#maqMsg").textContent = "Girando…";
    const R = [0, 1, 2].map(i => $("#maqR" + i)), giro = R.map(r => { r.classList.remove("gano"); r.classList.add("gira"); return setInterval(() => { r.innerHTML = obsSim(OBS_MAQ_K[Math.floor(Math.random() * OBS_MAQ_K.length)]); }, 80); });
    const alto = () => giro.forEach((t, i) => { clearInterval(t); R[i].classList.remove("gira"); });
    try { const [r] = await Promise.all([obsPost("obsGirar", {}), new Promise(ok => setTimeout(ok, 1400))]);
      for (let i = 0; i < 3; i++) { await new Promise(ok => setTimeout(ok, 450)); clearInterval(giro[i]); R[i].classList.remove("gira"); R[i].innerHTML = obsSim(r.giro.simbolos[i]); }
      const G = r.giro; OBS = Object.assign({}, r, { f: Date.now() }); delete OBS.giro; localStorage.setItem(OBS_CLAVE, JSON.stringify(OBS)); const m = OBS.maquina, g = G.gana, casi = G.simbolos[0] === G.simbolos[1] || G.simbolos[1] === G.simbolos[2];
      if (g) R.forEach(x => x.classList.add("gano"));
      $("#maqMsg").innerHTML = g ? `🎉 ¡Ganó ${obsBol(g)}! ${m.restan ? `<br><small>${m.restan === 1 ? "Le queda 1 tirada" : "Le quedan " + m.restan + " tiradas"}.</small>` : `<br><small>Total: ${obsBol(m.total)}.${m.ganadas < m.maxTiros ? " Junte otro boleto del día y gana otra tirada." : ""}</small>`}` : `${casi ? "¡Casi!" : "Esta vez no."} ${m.restan ? `${m.restan === 1 ? "Le queda 1 tirada" : "Le quedan " + m.restan + " tiradas"}.` : m.ganadas < m.maxTiros ? `Junte otro boleto del día y gana otra tirada.` : `Terminó: ganó ${obsBol(m.total)} en total.`}`;
      $$(".maq-fichas i").forEach((x, i) => { x.classList.toggle("usada", i < m.tiros); x.classList.toggle("bloq", i >= m.ganadas); });
      const pend = OBS.extras || 0; if (pend) { $("#maqPend").hidden = false; $("#maqPendN").textContent = obsBol(pend) + " adicional" + (pend === 1 ? "" : "es"); }
      go.textContent = m.restan ? "¡JALAR LA PALANCA!" : "SIN TIRADAS"; go.disabled = !m.restan; }
    catch (e) { alto(); $("#maqMsg").textContent = String(e.message || e); toast(esc(e.message || e), 4200); const m = (OBS && OBS.maquina) || {}; go.disabled = !(m.activa && m.restan > 0); }
    OBS_GIRANDO = false; }; };

/* ---------- enganches: después de pintar cada pantalla (el inicio y los apartados donde se esconde el regalito).
   Se engancha a pintar() y no a ENLAZAR porque algunos apartados (Mi actualización profesional) se cargan después. ---------- */
const OBS_VISTAS = ["dinamicas", "libros", "mjCalendario", "estudio", "herramientasT", "ajustes"];
const _obsPintar = pintar;
pintar = function () { _obsPintar.apply(this, arguments);
  try { if (S.v === "inicio") obsEnlazarInicio(); else if (OBS_VISTAS.includes(S.v)) { obsCargar(); obsEsconder(); } } catch (e) { console.error("Obsequio navideño", e); } };
setTimeout(() => { obsCargar(true); if (obsAplica()) obsBienAvisar(); }, 1500);
/* Enlace directo a la maquinita en la demostración: …/tlamatini-aula/#demo&maquinita */
(function () { let u = location.href; try { u = (performance.getEntriesByType("navigation")[0] || {}).name || u; } catch (e) {}
  if (DEMO && /[#&]maquinita\b/.test(u)) setTimeout(() => { if (obsAplica()) { OBS_CARGA = 0; obsCargar(true).then(() => ir("obsMaquina", {}, true)); } }, 1200); })();
