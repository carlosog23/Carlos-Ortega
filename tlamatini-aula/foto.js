/* Tlamatini Aula · Mi foto de perfil (Zona 050)
   El trabajador se toma una foto en el momento o la escoge de su galería. Va a su expediente en Tequio (Drive de la Supervisión),
   para que la Supervisión y la Mesa Técnica lo identifiquen (por ejemplo, en la Visita a distancia). Es voluntario.
   Mientras está abierto el Obsequio Navideño, la primera foto da un boleto adicional. Solo con el enlace personal de la zona. */
const MIFOTO_CLAVE = DEMO ? "foto-demo" : "foto-perfil";
let MIFOTO = LS(MIFOTO_CLAVE), MIFOTO_CARGA = 0;
const fotoAplica = () => !APP_PRE && !APP_ESP && ACCESO_OK && (DEMO || !!LS("tlp-token"));

/* ---------- servidor (en la demostración todo se queda en el equipo) ---------- */
async function fotoPost(accion, d) {
  if (!DEMO) return aulaPost(accion, d);
  await new Promise(r => setTimeout(r, 600)); const E = MIFOTO && MIFOTO.demo ? MIFOTO : { demo: true, foto: null, bono: { gana: true, ya: false, cierre: "jueves 17 de diciembre a las 10:30 a. m." } };
  E.com = true; if (accion === "perFotoSubir") { const boleto = !!E.bono.gana, cambio = !!E.foto; E.foto = { mini: d.mini, f: new Date().toISOString() }; if (boleto) { E.bono = Object.assign({}, E.bono, { gana: false, ya: true }); if (typeof OBS !== "undefined" && OBS) OBS.extras = (OBS.extras || 0) + 1; }
    return Object.assign({}, E, { boleto, cambio }); }
  return E; }
async function fotoCargar(forzar) { if (!fotoAplica() || (!forzar && Date.now() - MIFOTO_CARGA < 120000)) return; MIFOTO_CARGA = Date.now();
  try { const antes = JSON.stringify(MIFOTO || {}); const r = await fotoPost("perFotoMia", {}); MIFOTO = Object.assign({ demo: DEMO }, { foto: r.foto, bono: r.bono, com: !!r.com }); localStorage.setItem(MIFOTO_CLAVE, JSON.stringify(MIFOTO));
    if (antes !== JSON.stringify(MIFOTO) && (S.v === "inicio" || S.v === "miFoto" || S.v === "ajustes")) re(); } catch (e) {} }

/* ---------- estilos ---------- */
(function () { const st = document.createElement("style"); st.textContent = `
.foto-card{display:flex;gap:14px;align-items:center}
.foto-av{width:64px;height:64px;border-radius:50%;flex:none;object-fit:cover;background:#EFE5D3;display:flex;align-items:center;justify-content:center;font-size:30px;border:3px solid #fff;box-shadow:0 2px 8px rgba(30,42,64,.18)}
.foto-grande{width:220px;height:220px;border-radius:50%;object-fit:cover;display:block;margin:6px auto 12px;border:5px solid #fff;box-shadow:0 10px 24px -10px rgba(30,42,64,.5);background:#EFE5D3}
.foto-vacia{width:220px;height:220px;border-radius:50%;margin:6px auto 12px;display:flex;align-items:center;justify-content:center;font-size:84px;background:#EFE5D3;color:#B6AA97}
.foto-bt{display:grid;grid-template-columns:1fr 1fr;gap:10px}.foto-bt .btn{justify-content:center;padding:14px 8px}
.foto-bono{background:#FBEFD5;border-color:#E8C27A}
`; document.head.appendChild(st); })();

/* ---------- la foto: recorte cuadrado al centro, tamaño ligero ---------- */
const fotoLeer = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error("No se pudo abrir esa imagen. Intente con otra.")); }; i.src = u; });
function fotoCuadro(img, lado, q) { const c = document.createElement("canvas"); c.width = c.height = lado; const x = c.getContext("2d"), m = Math.min(img.naturalWidth, img.naturalHeight);
  x.imageSmoothingQuality = "high"; x.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, lado, lado); return c.toDataURL("image/jpeg", q); }

/* ---------- tarjeta en el inicio (mientras no tenga foto) ---------- */
function fotoTarjeta() { if (!fotoAplica() || !MIFOTO || MIFOTO.foto) return ""; const b = MIFOTO.bono || {};
  return `<section class="card mt foto-card${b.gana ? " foto-bono" : ""}" id="fotoCard"><div class="foto-av">📸</div><div style="flex:1;min-width:0"><b>Suba su foto de perfil</b>
   <p class="small" style="margin:2px 0 8px">Así la Supervisión le identifica en su expediente y en la Visita a distancia.${b.gana ? ` <b>¡Y gana un boleto adicional para el Obsequio Navideño!</b>` : ""}</p>
   <button class="btn s p" id="fotoIr">📸 Subir mi foto</button></div></section>`; }
function fotoEnlazarInicio() { if (!fotoAplica()) return; fotoCargar(); const main = $("#app main.wrap"); if (!main || $("#fotoCard")) return; const h = fotoTarjeta(); if (!h) return;
  const ancla = main.querySelector("#obsCard") || main.querySelector(".mj-hoy") || main.querySelector(".portada"); if (!ancla) return; ancla.insertAdjacentHTML("afterend", h);
  $("#fotoIr").onclick = () => ir("miFoto"); }
/* En Ajustes y respaldo: acceso a «Mi foto de perfil» */
function fotoEnlazarAjustes() { if (!fotoAplica() || $("#fotoAj")) return; const main = $("#app main.wrap"); if (!main) return; const f = MIFOTO && MIFOTO.foto;
  const card = main.querySelector("section.card"); const h = `<section class="card foto-card" id="fotoAj" style="margin-bottom:12px">${f ? `<img class="foto-av" src="${f.mini}" alt="Mi foto">` : `<div class="foto-av">📸</div>`}<div style="flex:1"><b>Mi foto de perfil</b><p class="small muted" style="margin:2px 0 6px">${f ? "Ya está en su expediente de la Supervisión." : "Todavía no la sube."}</p><button class="btn s" id="fotoIr2">${f ? "Cambiar mi foto" : "📸 Subir mi foto"}</button></div></section>`;
  card ? card.insertAdjacentHTML("beforebegin", h) : main.insertAdjacentHTML("afterbegin", h); $("#fotoIr2").onclick = () => ir("miFoto"); fotoCargar(); }

/* ---------- la pantalla ---------- */
VISTAS.miFoto = () => { const f = MIFOTO && MIFOTO.foto, b = (MIFOTO && MIFOTO.bono) || {}, nueva = S.nueva;
  return barra("Mi perfil", "Mi foto de perfil") + `<main class="wrap">
   ${b.gana ? `<section class="card foto-bono"><p style="margin:0">🎁 <b>Gane un boleto adicional</b> para el Obsequio Navideño 2026 al subir su foto por primera vez (antes del ${esc(b.cierre || "")}).</p></section>` : ""}
   <section class="card mt" style="text-align:center">
    ${nueva ? `<img class="foto-grande" src="${nueva}" alt="Vista previa">` : f ? `<img class="foto-grande" src="${f.mini}" alt="Mi foto">` : `<div class="foto-vacia">👤</div>`}
    <p class="small muted" style="margin:0 0 12px">${nueva ? "Así se verá. Si le gusta, súbala." : f ? `Su foto está en su expediente desde el ${esc(fLarga(String(f.f).slice(0, 10)))}.` : "De frente, con buena luz y sin lentes oscuros, como en una credencial."}</p>
    ${nueva ? `<div class="foto-bt"><button class="btn" id="fotoOtra">Escoger otra</button><button class="btn p" id="fotoSubir">Subir esta foto</button></div>`
      : `<div class="foto-bt"><button class="btn p" id="fotoCam">📷 Tomarme una foto</button><button class="btn" id="fotoGal">🖼️ Escoger de la galería</button></div>`}
    <input type="file" accept="image/*" capture="user" id="fotoInCam" hidden><input type="file" accept="image/*" id="fotoInGal" hidden></section>
   <section class="card mt"><p class="small" style="margin:0"><b>¿Para qué es?</b> Su foto va a su <b>expediente en la Supervisión Escolar</b> (Tequio), para que la Supervisión y la Mesa Técnica le identifiquen, por ejemplo al revisar la Visita a distancia. No se publica. Si usted entra a la <b>Comunidad</b> (chat y en línea), también la ven sus compañeros de la zona. Subirla es voluntario y puede cambiarla cuando quiera.</p></section>${pie()}</main>`; };
ENLAZAR.miFoto = () => { fotoCargar(true);
  const elegir = async inp => { const file = inp.files && inp.files[0]; if (!file) return; try { const img = await fotoLeer(file); ir("miFoto", { nueva: fotoCuadro(img, 640, .86), mini: fotoCuadro(img, 120, .72) }, true); } catch (e) { toast(esc(e.message), 4000); } };
  $("#fotoInCam").onchange = e => elegir(e.target); $("#fotoInGal").onchange = e => elegir(e.target);
  $("#fotoCam") && ($("#fotoCam").onclick = () => $("#fotoInCam").click()); $("#fotoGal") && ($("#fotoGal").onclick = () => $("#fotoInGal").click());
  $("#fotoOtra") && ($("#fotoOtra").onclick = () => ir("miFoto", {}, true));
  $("#fotoSubir") && ($("#fotoSubir").onclick = async () => { const bt = $("#fotoSubir"); bt.disabled = true; bt.textContent = "Subiendo…";
    try { const r = await fotoPost("perFotoSubir", { datos: S.nueva, mini: S.mini }); MIFOTO = Object.assign({ demo: DEMO }, MIFOTO || {}, { foto: r.foto, bono: Object.assign({}, (MIFOTO && MIFOTO.bono) || {}, { gana: false, ya: !!(r.boleto || (MIFOTO && MIFOTO.bono && MIFOTO.bono.ya)) }) });
      localStorage.setItem(MIFOTO_CLAVE, JSON.stringify(MIFOTO)); if (window.Comunidad) Comunidad.ponerFoto(MIFOTO.foto && MIFOTO.foto.mini || ""); ir("miFoto", {}, true);
      if (r.boleto) { if (typeof OBS_CARGA !== "undefined") { OBS_CARGA = 0; try { obsCargar(true); } catch (e) {} }
        dlg(`<div class="obs-hallado" style="text-align:center"><div style="font-size:58px;line-height:1">📸🎁</div><h3 style="font-family:Fraunces,Georgia,serif;color:#8E1B1B">¡Gracias! Ganó un boleto adicional</h3><p>Su foto ya está en su expediente. Como agradecimiento, tiene <b>un boleto adicional</b> para el Obsequio Navideño 2026: escoja su número en el tablero.</p><div class="fila fin mt" style="justify-content:center"><button class="btn" id="fLuego">Después</button><button class="btn p" id="fYa">Escoger mi número</button></div></div>`,
          w => { w.querySelector("#fLuego").onclick = cerrarDlg; w.querySelector("#fYa").onclick = () => { cerrarDlg(); ir("obsTablero", { extra: true }); }; }); }
      else toast(r.cambio ? "Su foto se actualizó." : "¡Listo! Su foto ya está en su expediente.", 3500); }
    catch (e) { bt.disabled = false; bt.textContent = "Subir esta foto"; toast(esc(e.message || e), 4500); } }); };

/* ---------- enganches ---------- */
const _fotoPintar = pintar;
pintar = function () { _fotoPintar.apply(this, arguments);
  try { if (S.v === "inicio") fotoEnlazarInicio(); else if (S.v === "ajustes") fotoEnlazarAjustes(); } catch (e) { console.error("Foto de perfil", e); } };
setTimeout(() => fotoCargar(true), 2200);
