/* Tlamatini Aula · Censo por lluvias (Zona 050)
   El docente que vive retirado y a quien se le dificulta llegar a su escuela cuando llueve mucho se inscribe aquí, con sus datos
   ya cargados desde su enlace personal. Cuando las condiciones no son favorables, la Supervisión activa desde Tequio el trabajo
   a distancia: aquí aparece el aviso y el docente registra cómo trabajará con su grupo. Solo con el enlace personal de la zona. */
const LL_MOT = [["arroyo", "Un arroyo crece y no se puede pasar"], ["terraceria", "El camino de terracería se hace lodo"], ["transporte", "No hay transporte cuando llueve"], ["distancia", "Vivo muy retirado de la escuela"], ["otro", "Otro motivo"]];
const LL_MOD = [["whatsapp", "Actividades por WhatsApp con las familias"], ["cuadernillo", "Cuadernillo o actividades que ya tienen los alumnos"], ["videollamada", "Clase por videollamada"], ["plataforma", "Plataforma (Classroom u otra)"], ["llamadas", "Llamadas a las familias"], ["otro", "Otra forma"]];
const LL_TIEMPO = ["Menos de 30 minutos", "De 30 minutos a 1 hora", "De 1 a 2 horas", "Más de 2 horas"];
/* En la demostración todo es de ejemplo y se queda en el dispositivo: no llega nada a la Supervisión */
const LL_CLAVE = DEMO ? "ll-demo" : "ll-estado";
const LL_DEMO0 = () => ({ perfil: { nombre: "Mtra. Laura Ejemplo Ruiz", celular: "6160000000", correo: "laura.ejemplo@correo.mx", escuelas: [{ cct: "02DPR9999Z", escuela: "Escuela Primaria «Cuauhtémoc» (ejemplo)", turno: "Matutino" }] }, censo: null, avisos: [], f: Date.now() });
let LL = LS(LL_CLAVE) || (DEMO ? LL_DEMO0() : null);   /* { perfil, censo, avisos, f } */
const llAplica = () => !APP_PRE && !APP_ESP && ACCESO_OK && (DEMO || !!LS("tlp-token"));
async function llPost(accion, d) { if (!DEMO) return aulaPost(accion, d); await new Promise(r => setTimeout(r, 600));
  if (accion === "llGuardar") { const x = d.censo; return { censo: { id: "demo", estado: (LL.censo && LL.censo.estado) || "", nota: "", comunidad: x.comunidad, motivos: x.motivos, tiempo: x.tiempo, detalle: x.detalle, celular: x.celular, escuelas: LL.perfil.escuelas.filter(e => x.ccts.includes(e.cct)) } }; }
  if (accion === "llEnterado") { const a = LL.avisos.find(z => z.id === d.id); return { aviso: Object.assign({}, a, { enterado: new Date().toISOString(), modos: d.modos, forma: d.forma }) }; }
  return {}; }
const llPend = () => ((LL && LL.avisos) || []).filter(a => !a.enterado && String(a.hasta || a.desde) >= hoy());
const llHechos = () => ((LL && LL.avisos) || []).filter(a => a.enterado && String(a.hasta || a.desde) >= hoy());
/* la validación: su dirección y la Supervisión revisan que de verdad lo necesite */
const LL_VALIDA = "Su información será validada por su director(a) y por el supervisor escolar.";
const LL_EXTRA = "El trabajo a distancia es una medida extraordinaria: solo aplica cuando la Supervisión Escolar lo notifique. Mientras no reciba ese aviso, preséntese en su escuela de manera habitual.";
function llEstado(c) { if (!c) return ""; return c.estado === "validado" ? `<span class="tag">Validado por la Supervisión</span>` : c.estado === "no" ? `<span class="tag r">No procede</span>` : `<span class="tag m">Por validar</span>`; }
function llEstadoTxt(c) { if (!c) return ""; return c.estado === "validado" ? "Quedó inscrito en el padrón de maestros factibles de trabajo a distancia por inclemencias del tiempo. " + LL_EXTRA
  : c.estado === "no" ? "Su director(a) y el supervisor escolar consideraron que no procede." + (c.nota ? " Motivo: " + c.nota : "") + " Si su situación cambió, corrija sus datos y vuelva a enviarlos."
  : (c.dirVal && !Array.isArray(c.dirVal) && Object.values(c.dirVal).some(v => v.e === "si")) ? "Su director(a) ya validó su información; falta la validación del supervisor escolar."
  : "Su información está en validación por su director(a) y por el supervisor escolar."; }
const llDia = k => { const d = dF(k); return DSEM_L[d.getDay()] + " " + fLarga(k); };
const llCuando = a => (a.hasta && a.hasta !== a.desde ? `del ${llDia(a.desde)} al ${llDia(a.hasta)}` : (a.desde === hoy() ? "hoy, " : "el ") + llDia(a.desde)) + (a.turno === "M" ? ", turno matutino" : a.turno === "V" ? ", turno vespertino" : "");
/* v116: clases a distancia por una contingencia en la escuela (inundación, daños…): los alumnos no asisten y el docente atiende a su grupo a distancia */
const llEsc = a => a && a.tipo === "escuela", llMotT = a => String(a.motivo || "una contingencia").toLowerCase();
const llTit = a => llEsc(a) ? "⚠️ Clases a distancia por " + llMotT(a) : "🌧️ Trabajo a distancia por lluvia";
const llTxt = a => llEsc(a) ? `Por <b>${esc(llMotT(a))}</b> en la escuela${a.escuelas ? " (" + esc(a.escuelas) + ")" : ""}, los alumnos <b>no asistirán ${esc(llCuando(a))}</b>, para no ponerlos en riesgo. Usted <b>${a.lugar === "casa" ? "trabajará desde casa" : "trabajará en la escuela"}</b> y atenderá a su grupo con actividades a distancia.`
  : `Por su seguridad, la Supervisión le indica <b>quedarse a trabajar a distancia ${esc(llCuando(a))}</b>. No se arriesgue a salir.`;
const llInsHTML = a => (a.instrucciones || []).length ? `<div class="mt" style="background:#fff;border:2px solid #24427A;border-radius:12px;padding:10px 14px"><b style="color:#24427A">Instrucciones de la Supervisión</b><ol class="small" style="margin:6px 0 0;padding-left:20px">${a.instrucciones.map(x => `<li style="margin:4px 0">${esc(x)}</li>`).join("")}</ol></div>` : "";
function llGuardarLocal() { try { localStorage.setItem(LL_CLAVE, JSON.stringify(LL)); } catch (e) {} }
async function llCargar(repintar) { if (!llAplica() || DEMO || navigator.onLine === false) return;
  try { const r = await aulaPost("llMio", {}, 30000); const antes = JSON.stringify(LL && [LL.censo, LL.avisos]); LL = { perfil: r.perfil, censo: r.censo, avisos: r.avisos || [], f: Date.now() }; llGuardarLocal();
    if (repintar && S.v === "inicio" && antes !== JSON.stringify([LL.censo, LL.avisos])) re(); } catch (e) {} }
/* si la app se queda abierta, al volver a ella se revisa si la Supervisión activó un aviso */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && (!LL || Date.now() - (LL.f || 0) > 5 * 60000)) llCargar(true); });

/* ---------- tarjeta del inicio ---------- */
function llTarjeta() { if (!llAplica() || !LL) return ""; const p = llPend(), h = llHechos();
  if (p.length) { const a = p[0]; return `<section class="card mt" style="border:2px solid #24427A;background:#EEF3FA"><h3>${llTit(a)}</h3>
    <p>${llTxt(a)}</p>
    ${a.mensaje ? `<p class="small mt" style="white-space:pre-line;background:#fff;border-radius:12px;padding:10px 12px">${esc(a.mensaje)}</p>` : ""}${llInsHTML(a)}
    <div class="fila mt"><button class="btn p" id="llAv" data-ll="${esc(a.id)}">${ic("lapiz", 16)} Registrar cómo trabajaré</button></div></section>`; }
  if (h.length) { const a = h[0]; return `<section class="card mt" style="border-left:5px solid #24427A;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:180px"><b>${llEsc(a) ? "⚠️ Clases a distancia" : "🌧️ Trabaja a distancia"} ${esc(llCuando(a))}</b><p class="small muted">Ya registró cómo trabajará. La Supervisión ya lo vio en Tequio.</p></div><button class="btn s" id="llAv" data-ll="${esc(a.id)}">Ver o cambiar</button></section>`; }
  if (LL.censo && DEMO) return `<section class="card mt" style="border-left:5px dashed #24427A;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>Demostración</b><p class="small muted">Así le llegaría el aviso el día que la Supervisión active el trabajo a distancia por lluvia.</p></div><button class="btn s" id="llDemoAv">Ver el aviso</button></section>`;
  if (LL.censo || D.cfg.llNo) return "";
  return `<section class="card mt" style="border-left:5px solid #24427A;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>¿Se le dificulta llegar a su escuela cuando llueve mucho?</b><p class="small muted">Inscríbase en el censo por lluvias de la Supervisión: si las condiciones no son favorables, le avisaremos para que trabaje a distancia, por su seguridad. Su información será validada por su director(a) y por el supervisor escolar.</p></div>
    <div class="fila"><button class="btn p s" id="llIns">Inscribirme</button><button class="btn s" id="llNo">No lo necesito</button></div></section>`; }
function llEnlazar() { $("#llDemoAv") && ($("#llDemoAv").onclick = () => { LL.avisos = [{ id: "lla-demo", desde: hoy(), hasta: hoy(), mensaje: "Por el pronóstico de lluvias fuertes para hoy, quienes están en el censo trabajen desde casa. Cuídense mucho.", enterado: "", modos: [], forma: "" }]; llGuardarLocal(); re(); window.scrollTo(0, 0); });
  const b = $("#llAv"); if (b) b.onclick = () => ir("llAviso", { id: b.dataset.ll }); $("#llIns") && ($("#llIns").onclick = () => ir("lluvia"));
  $("#llNo") && ($("#llNo").onclick = () => { D.cfg.llNo = true; guardar(); re(); toast("Listo. Si lo necesita después, está en Ajustes → Censo por lluvias.", 4000); }); }
/* ---------- en Ajustes ---------- */
function llAjustes() { if (!llAplica()) return ""; return `<section class="card mt"><h3>Censo por lluvias</h3><p class="small muted mb">${LL && LL.censo ? `${llEstado(LL.censo)} ${esc(llEstadoTxt(LL.censo))}` : "Para quienes se les dificulta llegar a su escuela cuando llueve mucho. La Supervisión les avisa para que trabajen a distancia, por su seguridad."}</p><button class="btn s" id="yLl">${LL && LL.censo ? "Ver o cambiar mis datos" : "Inscribirme"}</button></section>`; }
function llAjustesEnlazar() { $("#yLl") && ($("#yLl").onclick = () => ir("lluvia")); }

/* ---------- inscribirse o cambiar los datos ---------- */
VISTAS.lluvia = () => { const c = (LL && LL.censo) || {}, P = (LL && LL.perfil) || null, cab = barra("Censo por lluvias", c.id ? "Mis datos del censo" : "Inscribirme");
  if (!P) return cab + `<main class="wrap mt"><section class="card"><p>Para inscribirse necesita internet. Conéctese y vuelva a entrar.</p><div class="fila mt"><button class="btn p" id="llRe">Intentar de nuevo</button></div></section></main>`;
  const escs = P.escuelas || [], sel = new Set(c.escuelas ? c.escuelas.map(e => e.cct) : escs.length === 1 ? [escs[0].cct] : []), mot = new Set(c.motivos || []);
  return cab + `<main class="wrap mt">${c.id ? `<section class="card"><p>${llEstado(c)}</p><p class="small mt">${esc(llEstadoTxt(c))}</p></section>` : ""}<section class="card"><p class="small">Es para el personal que vive retirado y a quien se le dificulta llegar cuando llueve mucho (un arroyo que crece, un camino que se hace lodo, falta de transporte). Cuando las condiciones no sean favorables, la Supervisión le avisará para que se quede a trabajar a distancia, por su seguridad.</p></section>
   <section class="card"><h3>Sus datos</h3><p class="small muted mb">Vienen de la Supervisión. Si su celular cambió, corríjalo aquí.</p>
    <p><b>${esc(P.nombre)}</b></p>${P.correo ? `<p class="small muted">${esc(P.correo)}</p>` : ""}
    <label class="campo mt"><span>Celular</span><input id="llCel" type="tel" inputmode="numeric" maxlength="14" value="${esc(c.celular || P.celular || "")}" placeholder="10 dígitos"></label></section>
   <section class="card"><h3>¿A qué escuela se le dificulta llegar?</h3>${escs.length > 1 ? `<p class="small muted mb">Tiene doble plaza: toque una o las dos.</p>` : ""}
    <div class="chips" id="llE">${escs.map(e => `<button type="button" class="chip" data-e="${esc(e.cct)}" aria-pressed="${sel.has(e.cct)}">${esc(e.escuela)}${e.turno ? " · " + esc(e.turno) : ""}</button>`).join("")}</div></section>
   <section class="card"><h3>¿Dónde vive y qué se lo impide?</h3>
    <label class="campo"><span>Comunidad o colonia donde vive <small>· solo el nombre, no su dirección</small></span><input id="llCom" maxlength="80" value="${esc(c.comunidad || "")}" placeholder="Ej. Ejido Zarahemla"></label>
    <div class="campo"><span>Qué le dificulta llegar <small>· puede tocar varias</small></span><div class="chips" id="llM">${LL_MOT.map(([k, t]) => `<button type="button" class="chip" data-m="${k}" aria-pressed="${mot.has(k)}">${esc(t)}</button>`).join("")}</div></div>
    <label class="campo"><span>Tiempo de camino a la escuela, más o menos</span><select id="llT"><option value="">Elija…</option>${LL_TIEMPO.map(t => `<option ${t === c.tiempo ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <label class="campo"><span>Algo más que la Supervisión deba saber <small>· opcional</small></span><textarea class="area" id="llDe" maxlength="400" style="min-height:70px" placeholder="Ej. El arroyo de la entrada al ejido se cierra con dos horas de lluvia.">${esc(c.detalle || "")}</textarea></label>
    <div class="mt" style="background:#FFF8EC;border:2px solid #E8A33D;border-radius:14px;padding:12px 14px"><p class="small">${LL_VALIDA}</p><p class="small mt">${LL_EXTRA}</p></div>
    <div class="fila fin mt">${c.id ? `<button class="btn r" id="llSal" style="margin-right:auto">Salir del censo</button>` : ""}<button class="btn p" id="llOk">${ic("check", 18)} ${c.id ? "Guardar cambios" : "Inscribirme"}</button></div></section>
   <p class="small muted mt">Sus datos del censo solo los ve la Supervisión.</p></main>`; };
ENLAZAR.lluvia = () => { $("#llRe") && ($("#llRe").onclick = async () => { toast("Revisando…"); await llCargar(); re(); });
  if (!$("#llOk")) return; const sel = new Set($$("#llE [aria-pressed=true]").map(b => b.dataset.e)), mot = new Set($$("#llM [aria-pressed=true]").map(b => b.dataset.m));
  $$("#llE [data-e]").forEach(b => b.onclick = () => { const k = b.dataset.e; sel.has(k) ? sel.delete(k) : sel.add(k); b.setAttribute("aria-pressed", sel.has(k)); });
  $$("#llM [data-m]").forEach(b => b.onclick = () => { const k = b.dataset.m; mot.has(k) ? mot.delete(k) : mot.add(k); b.setAttribute("aria-pressed", mot.has(k)); });
  $("#llOk").onclick = async () => { if (!sel.size) return toast("Toque la escuela a la que se le dificulta llegar."); if (val("llCom").trim().length < 3) return toast("Escriba en qué comunidad vive.");
    if (!mot.size) return toast("Toque qué le dificulta llegar."); const cel = val("llCel").replace(/\D/g, ""); if (cel && cel.length < 10) return toast("El celular debe tener 10 dígitos.");
    const b = $("#llOk"); b.disabled = true; toast("Guardando…", 8000);
    try { const r = await llPost("llGuardar", { censo: { ccts: [...sel], comunidad: val("llCom"), motivos: [...mot], tiempo: val("llT"), detalle: val("llDe"), celular: cel } });
      const nuevo = !(LL && LL.censo); LL.censo = r.censo; LL.f = Date.now(); llGuardarLocal(); volver(); toast(r.censo.estado === "validado" ? "Datos guardados." : `<b>Su solicitud quedó registrada.</b> Su director(a) y el supervisor escolar la validarán.`, 5000); }
    catch (e) { b.disabled = false; toast(esc(e.message), 5000); } };
  $("#llSal") && ($("#llSal").onclick = async () => { if (!(await confirmar("Ya no le llegarán los avisos de trabajo a distancia por lluvia.", "Salir del censo"))) return;
    try { await llPost("llSalir", {}); LL.censo = null; llGuardarLocal(); volver(); toast("Salió del censo por lluvias."); } catch (e) { toast(esc(e.message), 5000); } }); };

/* ---------- el aviso: cómo trabajará a distancia ---------- */
function llPlanDe(a) { const out = []; D.planes.forEach(p => (p.sesiones || []).forEach((s, i) => { if (s.fecha >= a.desde && s.fecha <= (a.hasta || a.desde)) out.push(`${fCorta(s.fecha)}: ${p.titulo} (sesión ${i + 1}${s.fase ? " · " + s.fase : ""})`); })); return out; }
VISTAS.llAviso = () => { const a = ((LL && LL.avisos) || []).find(x => x.id === S.id), cab = barra(llEsc(a) ? "Contingencia en la escuela" : "Censo por lluvias", "Trabajo a distancia");
  if (!a) return cab + `<main class="wrap mt"><section class="card"><p>Este aviso ya no está vigente.</p></section></main>`;
  const mo = new Set(a.modos || []), pl = llPlanDe(a);
  return cab + `<main class="wrap mt"><section class="card" style="border:2px solid #24427A;background:#EEF3FA"><h3>${llEsc(a) ? llTit(a) : "🌧️ Quédese a trabajar a distancia"}</h3><p>${llEsc(a) ? llTxt(a) : `Por su seguridad, la Supervisión le indica trabajar a distancia <b>${esc(llCuando(a))}</b>.`}</p>${a.mensaje ? `<p class="small mt" style="white-space:pre-line">${esc(a.mensaje)}</p>` : ""}${llInsHTML(a)}</section>
   <section class="card"><h3>¿Cómo va a trabajar con su grupo?</h3>
    <div class="campo"><span>Forma de trabajo <small>· puede tocar varias</small></span><div class="chips" id="llMo">${LL_MOD.map(([k, t]) => `<button type="button" class="chip" data-mo="${k}" aria-pressed="${mo.has(k)}">${esc(t)}</button>`).join("")}</div></div>
    <label class="campo"><span>Qué trabajará y cómo dará seguimiento</span><textarea class="area" id="llFo" maxlength="900" style="min-height:120px" placeholder="Ej. Envío por WhatsApp a las familias la lectura de la página 34 y dos problemas de fracciones; los alumnos mandan foto de su trabajo y lo reviso en la tarde.">${esc(a.forma || "")}</textarea></label>
    ${pl.length ? `<button class="btn s" id="llPl">${ic("plan", 16)} Usar mi planeación de esos días</button>` : ""}${typeof cuAplica === "function" && cuAplica(gAct()) ? ` <button class="btn s" id="llCu">📒 Preparar cuadernillo para mis alumnos</button>` : ""}
    <div class="fila fin mt"><button class="btn p" id="llEn">${ic("check", 18)} ${a.enterado ? "Guardar cambios" : "Enterado, así trabajaré"}</button></div></section></main>`; };
ENLAZAR.llAviso = () => { if (!$("#llEn")) return; const a = LL.avisos.find(x => x.id === S.id), mo = new Set(a.modos || []);
  $$("#llMo [data-mo]").forEach(b => b.onclick = () => { const k = b.dataset.mo; mo.has(k) ? mo.delete(k) : mo.add(k); b.setAttribute("aria-pressed", mo.has(k)); });
  $("#llCu") && ($("#llCu").onclick = () => { const a = ((LL && LL.avisos) || []).find(x => x.id === S.id); window.CU_PRE = { motivo: llEsc(a) ? "contingencia" : "lluvia" }; S.CU = null; ir("cuNuevo"); });
  $("#llPl") && ($("#llPl").onclick = () => { const t = $("#llFo"); t.value = (t.value.trim() ? t.value.trim() + "\n" : "") + "Trabajaré lo planeado:\n" + llPlanDe(a).join("\n"); t.focus(); });
  $("#llEn").onclick = async () => { if (!mo.size) return toast("Toque cómo va a trabajar a distancia."); if (val("llFo").trim().length < 15) return toast("Describa en unas líneas lo que trabajará con su grupo.");
    const b = $("#llEn"); b.disabled = true; toast("Enviando a la Supervisión…", 8000);
    try { const r = await llPost("llEnterado", { id: a.id, modos: [...mo], forma: val("llFo") }); Object.assign(a, r.aviso); llGuardarLocal(); S = { v: "inicio" }; PILA.length = 0; pintar(); window.scrollTo(0, 0);
      toast("<b>Listo.</b> La Supervisión ya sabe cómo trabajará. Cuídese.", 4500); }
    catch (e) { b.disabled = false; toast(esc(e.message), 5000); } }; };
