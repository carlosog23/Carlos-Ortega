/* Tlamatini Aula · El clima de mi escuela (Zona 050)
   Pronóstico de 8 días para la localidad de la escuela del docente (Open-Meteo: gratis y sin clave).
   Se guarda una copia por una hora para no pedirlo a cada rato y para verlo aunque falle la señal. */
const CLIMA_ESC = { "02DPR0210Z": ["Camalú", 30.8436, -116.0623], "02DPR0150B": ["Camalú", 30.8436, -116.0623], "02DPR0862Z": ["Camalú", 30.8436, -116.0623], "02DPR0077J": ["Camalú", 30.8436, -116.0623],
  "02DPR0379E": ["Ej. Mesa de San Jacinto", 30.8825, -116.1255], "02DPR0425Z": ["Ej. Rubén Jaramillo", 30.9215, -116.1289], "02DPR0378F": ["Hacienda Sinaloa", 30.9483, -116.0123],
  "02DPR0684N": ["Lic. Gustavo Díaz Ordaz", 30.9751, -116.1557], "02DPR0014Y": ["Héroes de Chapultepec", 30.9781, -116.1639], "02DPR0593W": ["Punta Colonet", 31.0678, -116.2103],
  "02DPR0882N": ["Punta Colonet", 31.0678, -116.2103], "02DPR0012Z": ["Ej. Benito Juárez", 31.0928, -116.0850], "02DPR0556S": ["Ej. Alfredo V. Bonfil", 31.1318, -116.1271],
  "02DPR0382S": ["Ej. Rodolfo Sánchez Taboada (San Vicente)", 31.2894, -116.2127] };
function climaEscuela() {
  if (APP_PRE || APP_ESP) return null;
  const L = (typeof plazasMias === "function" ? plazasMias() : []), g = typeof gAct === "function" ? gAct() : null;
  const e = (typeof escAct === "function" && escAct()) || L.find(x => CLIMA_ESC[String(x.cct).toUpperCase()]) || (g && g.cct ? { cct: g.cct, nombre: g.escuela } : null);
  const cct = e ? String(e.cct || "").toUpperCase() : "";
  if (CLIMA_ESC[cct]) return { cct, nombre: String(e.nombre || e.escuela || "").replace(/^Escuela Primaria\s*/i, ""), lug: CLIMA_ESC[cct] };
  return DEMO ? { cct: "demo", nombre: "«Cuauhtémoc» (ejemplo)", lug: CLIMA_ESC["02DPR0210Z"] } : null;
}
function climaCielo(c) {
  if (c === 0) return ["☀️", "Despejado"]; if (c <= 2) return ["🌤️", "Poco nublado"]; if (c === 3) return ["☁️", "Nublado"]; if (c === 45 || c === 48) return ["🌫️", "Niebla"];
  if (c >= 51 && c <= 57) return ["🌦️", "Llovizna"]; if (c === 61 || c === 63) return ["🌧️", "Lluvia"]; if (c === 65) return ["🌧️", "Lluvia fuerte"]; if (c === 66 || c === 67) return ["🌧️", "Lluvia helada"];
  if (c >= 71 && c <= 77) return ["❄️", "Nieve"]; if (c === 80 || c === 81) return ["🌦️", "Chubascos"]; if (c === 82) return ["⛈️", "Chubascos fuertes"]; if (c >= 95) return ["⛈️", "Tormenta"]; return ["🌥️", ""];
}
function climaTarjeta() { const E = climaEscuela(); if (!E) return "";
  return `<section class="card mt" id="clima" style="padding-bottom:12px"><h3 style="margin-bottom:6px">🌦️ El clima de mi escuela</h3><p class="small muted">Cargando el pronóstico…</p></section>`; }
async function climaPintar() {
  const box = $("#clima"), E = climaEscuela(); if (!box || !E) return;
  const k = "clima-" + E.lug[1] + "," + E.lug[2]; let P = LS(k);
  if (!P || Date.now() - P.t > 3600000) {
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${E.lug[1]}&longitude=${E.lug[2]}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&hourly=precipitation_probability&forecast_days=8&timezone=America%2FTijuana`);
      const j = await r.json(), H = {};
      (j.hourly.time || []).forEach((t, i) => { const d = t.slice(0, 10), h = +t.slice(11, 13), x = j.hourly.precipitation_probability[i] || 0; H[d] = H[d] || { m: 0, v: 0 }; if (h >= 6 && h < 13) H[d].m = Math.max(H[d].m, x); else if (h >= 13 && h < 20) H[d].v = Math.max(H[d].v, x); });
      const D = j.daily;
      P = { t: Date.now(), d: D.time.map((f, i) => ({ f, c: D.weather_code[i], max: Math.round(D.temperature_2m_max[i]), min: Math.round(D.temperature_2m_min[i]), mm: D.precipitation_sum[i] || 0, p: D.precipitation_probability_max[i] || 0, m: (H[f] || {}).m || 0, v: (H[f] || {}).v || 0 })) };
      try { localStorage.setItem(k, JSON.stringify(P)); } catch (e) {}
    } catch (e) { if (!P) { if ($("#clima")) $("#clima").remove(); return; } }
  }
  if (!$("#clima")) return;
  const hoyK = hoy(), D = P.d.filter(d => d.f >= hoyK).slice(0, 8), llueve = d => d.p >= 50 || d.mm >= 5, fuerte = d => d.mm >= 15 || d.c === 65 || d.c === 82 || d.c >= 95, lluvia = D.filter(llueve);
  const nomDia = f => { const d = dF(f); return f === hoyK ? "Hoy" : DSEM_L[d.getDay()].slice(0, 3) + " " + d.getDate(); };
  $("#clima").innerHTML = `<h3 style="margin-bottom:2px">🌦️ El clima de mi escuela</h3><p class="small muted" style="margin-bottom:8px">${esc(E.nombre)} · ${esc(E.lug[0])} · próximos 8 días</p>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch">${D.map(d => { const [ic, t] = climaCielo(d.c), F = fuerte(d), Ll = llueve(d);
      return `<div style="flex:1 0 74px;min-width:74px;text-align:center;border-radius:12px;padding:6px 3px;font-size:13px;${F ? "background:#24427A;color:#fff" : Ll ? "background:#E4ECF8" : "background:rgba(36,66,122,.05)"}" title="${esc(t)}">
        <b style="text-transform:capitalize">${nomDia(d.f)}</b><div style="font-size:26px;line-height:1.25">${ic}</div><div><b>${d.max}°</b> <span style="opacity:.85">${d.min}°</span></div>
        <div style="font-size:13px">💧 ${d.p}%</div>${d.mm >= 0.5 ? `<div style="font-size:12px">${Math.round(d.mm * 10) / 10} mm</div>` : ""}${F ? `<div style="font-size:11px;font-weight:700">Lluvia fuerte</div>` : ""}</div>`; }).join("")}</div>
    <p class="small mt" style="margin-top:8px">${lluvia.length ? `<b style="color:#24427A">Se pronostica lluvia ${lluvia.map(d => { const x = dF(d.f); return d.f === hoyK ? "hoy" : "el " + DSEM_L[x.getDay()] + " " + x.getDate(); }).join(", ")}</b> (mañana ${lluvia[0].m}% · tarde ${lluvia[0].v}% el primer día). ${typeof LL !== "undefined" && LL && LL.censo ? "Esté atento: si las condiciones no son favorables, la Supervisión le avisará aquí para trabajar a distancia." : "Si se le dificulta llegar a su escuela cuando llueve, inscríbase en el censo por lluvias (Ajustes → Censo por lluvias)."}` : "No se pronostica lluvia en los próximos 8 días."} <span class="muted">Pronóstico de Open-Meteo.</span></p>`;
}

/* ---------- Suspensión oficial de clases: la publica la Supervisión desde Tequio para todo el personal de la zona ---------- */
let SUS = LS("sus-zona") || null;   /* { l: [{ id, titulo, desde, hasta, turno, mensaje, archivo }], f } */
const susAulaAplica = () => !APP_PRE && !APP_ESP && !DEMO && typeof srvAula === "function" && !!srvAula();
async function susAulaCargar(forzar) {
  if (!susAulaAplica() || navigator.onLine === false) return;
  if (!forzar && SUS && Date.now() - SUS.f < 10 * 60000) return;
  try { const r = await aulaPost1("susZona", {}, 20000), antes = JSON.stringify(SUS && SUS.l);
    SUS = { l: r.suspensiones || [], f: Date.now() }; try { localStorage.setItem("sus-zona", JSON.stringify(SUS)); } catch (e) {}
    if (antes !== JSON.stringify(SUS.l) && S.v === "inicio") re(); } catch (e) {}
}
function susTarjeta() {
  if (!susAulaAplica()) return ""; const h = hoy(), l = ((SUS && SUS.l) || []).filter(a => String(a.hasta || a.desde) >= h); if (!l.length) return "";
  return l.map(a => `<section class="card mt" style="border:2px solid #C2410C;background:#FFF4E5"><h3>📢 ${esc(a.titulo)}</h3>
    <p>Por indicación oficial, <b>no hay clases ${esc(llCuando(a))}</b>.</p>${a.mensaje ? `<p class="small mt" style="white-space:pre-line">${esc(a.mensaje)}</p>` : ""}
    ${a.archivo && a.archivo.url ? `<div class="fila mt"><a class="btn p" href="${esc(a.archivo.url)}" target="_blank" rel="noopener">Ver el comunicado oficial</a></div>` : ""}
    <p class="small muted mt">Publicado por la Supervisión Escolar Zona 050.</p></section>`).join("");
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") susAulaCargar(); });
