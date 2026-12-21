/* Tlamatini Aula · Comunidad: la foto de quien usa la app, los compañeros en línea y el chat de la zona.
   Entrar es voluntario y cada docente elige si se muestra en línea (../comunidad/comunidad.js). Solo personal de la Zona 050 con su enlace personal. */
let COM_AULA = false;
const comAplica = () => typeof fotoAplica === "function" && fotoAplica() && !!window.Comunidad && !!(MIFOTO && MIFOTO.com);
const comMini = () => (MIFOTO && MIFOTO.foto && MIFOTO.foto.mini) || "";
function comArrancar() { if (COM_AULA) return; COM_AULA = true; const g = gAct() || {};
  Comunidad.iniciar({ app: "aula", donde: () => "Tlamatini Aula, " + (((document.querySelector("#app .top h1,#app .top h2") || {}).textContent || "Inicio").trim().slice(0, 50)), perfil: () => ir("miFoto"), cambiarFoto: () => { Comunidad.cerrar(); ir("miFoto"); }, alCambiar: () => re(),
    pedir: () => DEMO ? Promise.resolve(Comunidad.demo({ uid: "yoyoyoyoyoyoyoyoyoyo", n: yo().nombre || "Mtra. Ejemplo", c: "Docente", esc: g.escuela || "Benito Juárez", tq: false, ad: false, mini: comMini() })) : aulaPost("comEntrar", {}) }); }
(function () { const st = document.createElement("style"); st.textContent = `
.cmu-tira{display:flex;align-items:center;gap:8px;max-width:980px;margin:0 auto;padding:8px 18px 0}.cmu-tira .cmu-tn{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmu-invita{display:flex;gap:14px;align-items:center}.cmu-invita>span{width:52px;height:52px;border-radius:50%;background:#E3E9F4;color:#24427A;display:grid;place-items:center;flex:none}
@media print{.cmu-tira{display:none}}`; document.head.appendChild(st); })();
function comEnlazar() {
  const app = $("#app"); if (!app || !fotoAplica()) return;
  const chat = comAplica(), top = app.querySelector(".top .top-in");
  if (S.v === "inicio" && !app.querySelector(".cmu-tira")) {
    const main = app.querySelector("main.wrap"); if (!main) return;
    const n = yo().nombre || ""; main.insertAdjacentHTML("beforebegin", `<div class="cmu-tira"><span data-cmu-yo data-px="38" data-n="${esc(n)}" data-mini="${esc(comMini())}"></span><span class="cmu-tn">${esc(n)}</span>${chat ? `<span class="cmu-barra" data-cmu-barra></span>` : ""}</div>`);
    if (chat && !Comunidad.estado().match(/lista|conectando/) && !(LS("cmu-aula") || {}).entro && !LS("cmu-aula-visto")) {
      const ancla = main.querySelector(".portada") || main.firstElementChild; if (ancla) ancla.insertAdjacentHTML("afterend", `<section class="card mt cmu-invita" id="comInv"><span><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5h16v11H9.5L5 20v-3.5H4z"/></svg></span><div style="flex:1;min-width:0"><b>Platique con sus compañeros de la zona</b><p class="small" style="margin:2px 0 8px">Ya hay un chat en Tlamatini Aula. Entrar es voluntario y usted decide si se muestra en línea. También puede pedir ayuda a la Supervisión.</p><button class="btn s p" id="comVer">Conocerlo</button> <button class="btn s" id="comNoG">Ahora no</button></div></section>`);
      if ($("#comVer")) { $("#comVer").onclick = () => { localStorage.setItem("cmu-aula-visto", "1"); $("#comInv").remove(); Comunidad.abrir(); }; $("#comNoG").onclick = () => { localStorage.setItem("cmu-aula-visto", "1"); $("#comInv").remove(); }; } }
  } else if (chat && top && !top.querySelector("[data-cmu-barra]")) top.insertAdjacentHTML("beforeend", `<span class="cmu-barra" data-cmu-barra></span>`);
  if (chat) comArrancar(); Comunidad.repintar();
}
const _comPintar = pintar;
pintar = function () { _comPintar.apply(this, arguments); try { comEnlazar(); } catch (e) { console.error("Comunidad", e); } };
try { comEnlazar(); } catch (e) {}
