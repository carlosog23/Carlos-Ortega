/* Tlamatini Aula · Cuadernillos para contingencias (primaria): lluvia, frío, calor, otra contingencia o trabajo a distancia
   El docente elige grado, días, actividades y (opcional) un contenido para repasar; Tlami arma un cuadernillo ilustrado,
   con juegos para jugar en casa sin luz ni internet. Se imprime antes de los días de lluvia y se entrega a las familias.
   Lo que se genera se guarda solo en el dispositivo del docente. */
const CU_TIPOS = {
  acad: [["lectura", "Lectura corta con preguntas"], ["problemas", "Problemas de matemáticas"], ["escritura", "Escritura (recado, diario)"], ["familia", "Actividad con la familia"], ["naturaleza", "Observación de la naturaleza"]],
  dos: [["timbiriche", "Timbiriche matemático"], ["gato", "Gato con reto"], ["basta", "Basta (Stop)"], ["barquitos", "Barquitos"], ["ahorcado", "Ahorcado"], ["serpientes", "Serpientes y escaleras"], ["memorama", "Memorama recortable"], ["loteria", "Lotería casera"]],
  solo: [["secreto", "Mensaje secreto"], ["laberinto", "Laberinto de operaciones"], ["sopa", "Sopa de letras"], ["crucigrama", "Crucigrama"], ["cuadrado", "Cuadrado mágico"], ["puntos", "Une los puntos"]],
  sin: [["sinpapel", "Adivinanzas, trabalenguas y «veo, veo»"]]
};
const CU_DEF = ["lectura", "problemas", "familia", "timbiriche", "gato", "secreto", "sopa", "sinpapel"];
/* por qué no hay clases: [ícono, nombre, «Cuaderno para…», aviso de seguridad para la familia] */
const CU_MOT = { lluvia: ["🌧️", "Lluvia", "días de lluvia", "Por su seguridad, no salgan durante las tormentas ni se acerquen al arroyo."],
  frio: ["❄️", "Frío intenso", "días de frío", "Abríguense bien y no usen braseros ni anafres dentro de la casa cerrada."],
  calor: ["☀️", "Calor extremo", "días de calor", "Tomen agua seguido y no salgan al sol en las horas de más calor."],
  contingencia: ["⚠️", "Otra contingencia", "días sin clases", "Sigan las indicaciones de las autoridades y no salgan de casa sin un adulto."],
  distancia: ["🏠", "Trabajo a distancia", "trabajar en casa", "Guarden las hojas en un lugar seco para entregarlas al regresar a la escuela."] };
const cuMot = c => CU_MOT[(c && c.motivo) || "lluvia"] || CU_MOT.lluvia;
/* el sentido que quiere el docente: cada enfoque elige de una vez las actividades (luego se pueden ajustar una por una) */
const CU_ENF = [["equilibrado", "⚖️ Equilibrado", CU_DEF],
  ["lectura", "📖 Más lectura", ["lectura", "escritura", "familia", "ahorcado", "basta", "secreto", "sopa", "crucigrama", "sinpapel"]],
  ["matematicas", "🔢 Más matemáticas", ["problemas", "lectura", "timbiriche", "gato", "loteria", "memorama", "laberinto", "cuadrado", "sinpapel"]],
  ["escritura", "✏️ Escritura", ["escritura", "lectura", "familia", "basta", "ahorcado", "secreto", "crucigrama", "sinpapel"]],
  ["juegos", "🎲 Diversión y juegos", ["lectura", "problemas", "timbiriche", "gato", "barquitos", "serpientes", "memorama", "loteria", "secreto", "laberinto", "sopa", "puntos", "sinpapel"]],
  ["ciencias", "🔬 Ciencias y naturaleza", ["naturaleza", "lectura", "problemas", "familia", "barquitos", "memorama", "sopa", "crucigrama", "sinpapel"]],
  ["emociones", "💛 Emociones y convivencia", ["familia", "escritura", "lectura", "gato", "serpientes", "secreto", "puntos", "sinpapel"]]];
const CU_DIAS = [1, 2, 3, 4, 5, 10];
const CU_AVISO = `<b>Antes de generar, recuerde:</b> este material es para días en que sus alumnos no podrán llegar a la escuela: por lluvia, frío o calor extremo, alguna otra contingencia o porque se trabaja a distancia. En casa puede no haber luz ni internet, y la familia puede estar preocupada por su casa, los caminos o el trabajo. Por eso las actividades deben ser <b>pocas, sencillas y entretenidas</b>, para hacerse con lápiz, papel y lo que hay en casa. El propósito es que la niña o el niño pase un rato tranquilo y siga en contacto con lo que aprende, no avanzar en el programa. Si algo no lo puede hacer, no pasa nada: se revisa al regresar.`;
const cuAplica = g => !!g && !APP_PRE && !APP_ESP && !esSec(g) && !esPre(g);
const cuMaestro = () => { try { const n = (typeof yo === "function" ? yo().nombre : "") || ""; return !n ? "" : /^(Mtr[oa]\.|Profr?a?\.)/.test(n) ? n : "Mtro(a). " + n; } catch (e) { return ""; } };
const cuLista = () => (D.cuadernos = D.cuadernos || []);
const cuDe = id => cuLista().find(c => c.id === id);
const cuNom = t => { for (const k in CU_TIPOS) { const x = CU_TIPOS[k].find(y => y[0] === t); if (x) return x[1]; } return t; };
const cuCat = t => Object.keys(CU_TIPOS).find(k => CU_TIPOS[k].some(y => y[0] === t));
const cuR = n => Math.floor(Math.random() * n), cuEntre = (a, b) => a + cuR(b - a + 1);
const cuMezcla = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = cuR(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cuMay = s => String(s || "").toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "Ñ").replace(/[^A-ZÑ]/g, "");

/* ---------- el plan: qué va cada día (2 de clase, 1 juego para dos, 1 reto solo y, en días alternos, el rato sin luz) ---------- */
function cuPlan(tipos, dias) { const de = k => CU_TIPOS[k].map(x => x[0]).filter(t => tipos.includes(t)), A = de("acad"), Dd = de("dos"), So = de("solo"), Si = de("sin"), out = [];
  for (let i = 0; i < dias; i++) { const d = [];
    if (A.length) { d.push(A[(2 * i) % A.length]); if (A.length > 1) d.push(A[(2 * i + 1) % A.length]); }
    if (Dd.length) d.push(Dd[i % Dd.length]); if (So.length) d.push(So[i % So.length]);
    if (Si.length && (dias === 1 || i % 2 === 1)) d.push("sinpapel"); out.push(d.filter((t, j, a) => a.indexOf(t) === j)); }
  return out; }

/* ---------- operaciones según el grado (siempre correctas: las calcula la app) ---------- */
function cuOp(gr) { let a, b;
  if (gr <= 1) { a = cuEntre(1, 9); b = cuEntre(1, 9); return { t: `${a} + ${b}`, v: a + b }; }
  if (gr === 2) { if (cuR(2)) { a = cuEntre(10, 40); b = cuEntre(2, 9); return { t: `${a} + ${b}`, v: a + b }; } a = cuEntre(12, 50); b = cuEntre(2, 9); return { t: `${a} − ${b}`, v: a - b }; }
  if (gr === 3) { if (cuR(3)) { a = cuEntre(2, 5); b = cuEntre(2, 10); return { t: `${a} × ${b}`, v: a * b }; } a = cuEntre(20, 70); b = cuEntre(11, 29); return { t: `${a} + ${b}`, v: a + b }; }
  if (gr === 4) { a = cuEntre(2, 10); b = cuEntre(3, 10); return { t: `${a} × ${b}`, v: a * b }; }
  const m = gr === 5 ? 12 : 15; a = cuEntre(3, m); b = cuEntre(3, 12); if (cuR(3) === 0) return { t: `${a * b} ÷ ${b}`, v: a }; return { t: `${a} × ${b}`, v: a * b }; }
function cuSecreto(palabra, gr) { const w = cuMay(palabra).slice(0, 12) || "LLUVIA", letras = [...new Set(w)], usados = new Set(), clave = {};
  letras.forEach(l => { let o, n = 0; do { o = cuOp(gr); n++; } while (usados.has(o.v) && n < 400); usados.add(o.v); clave[l] = o; });
  return { w, ops: [...w].map(l => clave[l].t), clave: cuMezcla(letras).map(l => [clave[l].v, l]) }; }
function cuLaberinto(gr) { const F = 4, C = 5, cam = new Set(["0,0"]); let r = 0, c = 0; const pasos = cuMezcla([..."DDD", ..."RRRR"]);
  pasos.forEach(p => { p === "D" ? r++ : c++; cam.add(r + "," + c); });
  const celdas = []; for (let i = 0; i < F; i++) for (let j = 0; j < C; j++) { const o = cuOp(gr), ok = cam.has(i + "," + j); let v = o.v; if (!ok) { const k = cuEntre(1, 3) * (cuR(2) || o.v < 4 ? 1 : -1); v = o.v + k; } celdas.push({ t: `${o.t} = ${v}`, ok }); }
  return { F, C, celdas }; }
function cuCuadrado(gr) { let M = [[2, 7, 6], [9, 5, 1], [4, 3, 8]]; const rot = m => m[0].map((_, j) => m.map(f => f[j]).reverse());
  for (let i = cuR(4); i > 0; i--) M = rot(M); if (cuR(2)) M = M.map(f => f.slice().reverse());
  const k = gr <= 2 ? 1 : gr <= 4 ? cuEntre(1, 2) : cuEntre(2, 5), c = gr <= 1 ? 0 : gr <= 2 ? cuEntre(0, 5) : cuEntre(0, gr * 6);
  const V = M.map(f => f.map(x => x * k + c)), ocultas = new Set(cuMezcla([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, gr <= 2 ? 3 : 4));
  return { V, suma: 15 * k + 3 * c, ocultas: [...ocultas] }; }
const CU_FIG = { estrella: [[50, 5], [61, 38], [96, 38], [68, 59], [79, 93], [50, 72], [21, 93], [32, 59], [4, 38], [39, 38]],
  casa: [[15, 92], [15, 48], [50, 12], [85, 48], [85, 92], [62, 92], [62, 66], [38, 66], [38, 92]],
  pez: [[8, 50], [25, 30], [50, 22], [72, 30], [86, 46], [98, 28], [98, 72], [86, 54], [72, 70], [50, 78], [25, 70]],
  gota: [[50, 4], [62, 24], [74, 44], [80, 62], [76, 80], [62, 94], [50, 97], [38, 94], [24, 80], [20, 62], [26, 44], [38, 24]] };
function cuPuntos(gr) { const nombres = Object.keys(CU_FIG), f = nombres[cuR(nombres.length)], s = [0, 1, 2, 5, 6, 7, 9][gr] || 1; return { f, ini: s, paso: s }; }
function cuSopa(palabras, gr) { const N = gr <= 2 ? 8 : 10, dirs = gr >= 4 ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0]], G = Array.from({ length: N }, () => Array(N).fill("")), puestas = [];
  palabras.map(cuMay).filter(w => w.length >= 3 && w.length <= N).slice(0, 8).forEach(w => { for (let n = 0; n < 300; n++) { const [dr, dc] = dirs[cuR(dirs.length)], r = cuR(N - dr * (w.length - 1)), c = cuR(N - dc * (w.length - 1));
    if ([...w].every((l, i) => !G[r + dr * i][c + dc * i] || G[r + dr * i][c + dc * i] === l)) { [...w].forEach((l, i) => G[r + dr * i][c + dc * i] = l); puestas.push(w); break; } } });
  const rel = "AEIOUAEOLMNRSTCDPB"; return { G: G.map(f => f.map(x => x || rel[cuR(rel.length)]).join("")), palabras: puestas }; }
function cuCruci(L) { const N = 17, M = {}, k = (r, c) => r + "," + c, puestas = [];
  const ws = L.map(x => ({ w: cuMay(x.palabra), p: x.pista || "" })).filter(x => x.w.length >= 3 && x.w.length <= 10).sort((a, b) => b.w.length - a.w.length).slice(0, 7);
  const cabe = (w, r, c, h) => { let cruces = 0; if (r < 0 || c < 0 || (h ? c + w.length : r + w.length) > N) return -1;
    if (M[h ? k(r, c - 1) : k(r - 1, c)] || M[h ? k(r, c + w.length) : k(r + w.length, c)]) return -1;
    for (let i = 0; i < w.length; i++) { const rr = h ? r : r + i, cc = h ? c + i : c, x = M[k(rr, cc)];
      if (x) { if (x !== w[i]) return -1; cruces++; } else if (h ? (M[k(rr - 1, cc)] || M[k(rr + 1, cc)]) : (M[k(rr, cc - 1)] || M[k(rr, cc + 1)])) return -1; } return cruces; };
  const poner = (x, r, c, h) => { [...x.w].forEach((l, i) => M[h ? k(r, c + i) : k(r + i, c)] = l); puestas.push({ w: x.w, p: x.p, r, c, h }); };
  ws.forEach((x, n) => { if (!n) return poner(x, 8, Math.floor((N - x.w.length) / 2), true); let hecho = false;
    for (const P of puestas) { if (hecho) break; for (let i = 0; i < P.w.length && !hecho; i++) for (let j = 0; j < x.w.length && !hecho; j++) { if (P.w[i] !== x.w[j]) continue;
      const h = !P.h, r = P.h ? P.r - j : P.r + i, c = P.h ? P.c + i : P.c - j; if (cabe(x.w, r, c, h) > 0) { poner(x, r, c, h); hecho = true; } } } });
  if (!puestas.length) return null; const rs = Object.keys(M).map(z => +z.split(",")[0]), cs = Object.keys(M).map(z => +z.split(",")[1]), r0 = Math.min(...rs), c0 = Math.min(...cs);
  puestas.forEach(p => { p.r -= r0; p.c -= c0; }); puestas.sort((a, b) => a.r - b.r || a.c - b.c); let num = 0; const nums = {};
  puestas.forEach(p => { const kk = k(p.r, p.c); p.n = nums[kk] || (nums[kk] = ++num); });
  return { F: Math.max(...rs) - r0 + 1, C: Math.max(...cs) - c0 + 1, P: puestas }; }

/* Completa lo que la app calcula sola (y rellena lo que le falte a Tlami) */
function cuArmar(R, gr) { (R.dias || []).forEach(d => (d.acts = (d.acts || []).filter(a => a && a.tipo)).forEach(a => {
  const pad = (L, n, f) => { L = (Array.isArray(L) ? L : []).filter(x => x !== "" && x != null).slice(0, n); while (L.length < n) L.push(f(L.length)); return L; };
  if (a.tipo === "timbiriche") a.valores = pad(a.valores, 16, () => cuOp(gr).t);
  if (a.tipo === "gato") a.retos = pad(a.retos, 9, () => cuOp(gr).t);
  if (a.tipo === "serpientes") a.preguntas = pad(a.preguntas, 6, () => cuOp(gr).t + " = ?");
  if (a.tipo === "memorama") a.pares = pad(a.pares, 8, () => { const o = cuOp(gr); return [o.t, String(o.v)]; }).map(x => Array.isArray(x) ? x : [String(x), ""]);
  if (a.tipo === "loteria") { a.cantos = pad(a.cantos, 12, () => { const o = cuOp(gr); return [o.t, String(o.v)]; }).map(x => Array.isArray(x) ? x : [String(x), String(x)]); const res = a.cantos.map(x => String(x[1]));
    a.cartas = [cuMezcla(res).slice(0, 9), cuMezcla(res).slice(0, 9)]; }
  if (a.tipo === "memorama") a.orden = cuMezcla([...Array(16).keys()]);
  if (a.tipo === "secreto") a.calc = cuSecreto(a.palabra, gr);
  if (a.tipo === "laberinto") a.calc = cuLaberinto(gr);
  if (a.tipo === "cuadrado") a.calc = cuCuadrado(gr);
  if (a.tipo === "puntos") a.calc = cuPuntos(gr);
  if (a.tipo === "sopa") a.calc = cuSopa(a.palabras || [], gr);
  if (a.tipo === "crucigrama") a.calc = cuCruci(Array.isArray(a.palabras) ? a.palabras.filter(x => x && x.palabra) : []);
  if (a.tipo === "basta") a.columnas = pad(a.columnas, 5, i => ["Nombre", "Animal", "Fruta", "Cosa", "Lugar"][i]).slice(0, 6); })); return R; }

/* ---------- ilustraciones (originales; en blanco y negro quedan para colorear) ---------- */
const CU_MASC = {
  rana: `<ellipse data-f cx="60" cy="96" rx="50" ry="6" fill="#B5D4F4"/><ellipse data-f cx="60" cy="72" rx="38" ry="22" fill="#639922"/><ellipse data-f cx="60" cy="78" rx="22" ry="12" fill="#C0DD97"/><circle data-f cx="42" cy="46" r="13" fill="#639922"/><circle data-f cx="78" cy="46" r="13" fill="#639922"/><circle cx="42" cy="45" r="8" fill="#fff" stroke="#173404"/><circle cx="78" cy="45" r="8" fill="#fff" stroke="#173404"/><circle cx="44" cy="46" r="4" fill="#222"/><circle cx="80" cy="46" r="4" fill="#222"/><path d="M46 62q14 11 28 0" fill="none" stroke="#173404" stroke-width="2.5" stroke-linecap="round"/><circle data-f cx="36" cy="62" r="4" fill="#ED93B1"/><circle data-f cx="84" cy="62" r="4" fill="#ED93B1"/>`,
  caracol: `<path data-f d="M8 88h78q8 0 8-8v-6H28Q8 74 8 88z" fill="#F0997B" stroke="#712B13"/><circle data-f cx="56" cy="52" r="28" fill="#BA7517" stroke="#633806"/><circle data-f cx="56" cy="52" r="19" fill="#EF9F27" stroke="#633806"/><circle data-f cx="56" cy="52" r="10" fill="#BA7517" stroke="#633806"/><path d="M88 74l6-26M94 76l14-20" stroke="#712B13" stroke-width="3" stroke-linecap="round"/><circle cx="94" cy="46" r="4" fill="#222"/><circle cx="108" cy="54" r="4" fill="#222"/><path d="M90 84q6 4 12 0" fill="none" stroke="#712B13" stroke-width="2"/>`,
  hormiga: `<circle data-f cx="28" cy="64" r="16" fill="#444441" stroke="#222"/><circle data-f cx="58" cy="62" r="12" fill="#444441" stroke="#222"/><circle data-f cx="86" cy="54" r="15" fill="#444441" stroke="#222"/><circle cx="90" cy="50" r="5" fill="#fff"/><circle cx="91" cy="51" r="2.5" fill="#222"/><path d="M84 40l-6-18M94 41l8-17M50 72l-8 20M58 74l0 20M66 72l8 20" stroke="#222" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M84 62q6 5 12 0" fill="none" stroke="#fff" stroke-width="2"/><path data-f d="M40 30q20-24 46-2q-24 10-46 2z" fill="#97C459" stroke="#3B6D11"/>`,
  tortuga: `<ellipse data-f cx="56" cy="90" rx="48" ry="5" fill="#C0DD97"/><path data-f d="M18 78q2-44 40-44t40 44z" fill="#1D9E75" stroke="#085041" stroke-width="2"/><path d="M38 78q0-24 20-30q20 6 20 30M58 48v30M30 64h56" fill="none" stroke="#085041" stroke-width="2"/><circle data-f cx="104" cy="66" r="12" fill="#5DCAA5" stroke="#085041"/><circle cx="107" cy="63" r="3" fill="#222"/><path d="M100 71q5 4 9 0" fill="none" stroke="#085041" stroke-width="2"/><rect data-f x="24" y="78" width="14" height="12" rx="5" fill="#5DCAA5" stroke="#085041"/><rect data-f x="76" y="78" width="14" height="12" rx="5" fill="#5DCAA5" stroke="#085041"/>`,
  pajaro: `<path d="M20 92h80" stroke="#854F0B" stroke-width="4" stroke-linecap="round"/><ellipse data-f cx="58" cy="62" rx="30" ry="24" fill="#378ADD" stroke="#0C447C" stroke-width="2"/><circle data-f cx="80" cy="40" r="16" fill="#378ADD" stroke="#0C447C" stroke-width="2"/><path data-f d="M94 40l14 4-14 5z" fill="#EF9F27" stroke="#854F0B"/><circle cx="84" cy="36" r="5" fill="#fff"/><circle cx="85" cy="37" r="2.5" fill="#222"/><path data-f d="M40 56q14 20 30 4" fill="#85B7EB" stroke="#0C447C" stroke-width="2"/><path d="M28 58l-16 6 16 4" fill="#185FA5" stroke="#0C447C"/><path d="M52 84v8M64 84v8" stroke="#854F0B" stroke-width="3"/>`,
  conejo: `<ellipse data-f cx="46" cy="22" rx="8" ry="22" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="2"/><ellipse data-f cx="70" cy="22" rx="8" ry="22" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="2"/><ellipse data-f cx="46" cy="24" rx="3.5" ry="14" fill="#F4C0D1"/><ellipse data-f cx="70" cy="24" rx="3.5" ry="14" fill="#F4C0D1"/><ellipse data-f cx="58" cy="80" rx="32" ry="18" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="2"/><circle data-f cx="58" cy="54" r="20" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="2"/><circle cx="50" cy="51" r="3" fill="#222"/><circle cx="66" cy="51" r="3" fill="#222"/><path d="M54 60q4 4 8 0M58 58v2" fill="none" stroke="#5F5E5A" stroke-width="2"/><circle data-f cx="45" cy="60" r="3.5" fill="#F4C0D1"/><circle data-f cx="71" cy="60" r="3.5" fill="#F4C0D1"/>`
};
const cuMascota = (m, w = 120) => `<svg class="cu-masc" viewBox="0 0 120 100" width="${w}" height="${Math.round(w * 0.83)}" aria-hidden="true"><path class="cu-gota" d="M12 6q-4 8 0 10q4-2 0-10zM104 10q-4 8 0 10q4-2 0-10z" fill="#378ADD"/>${CU_MASC[m] || CU_MASC.rana}</svg>`;
const CU_INS = [
  t => `<path data-f d="M40 4l10 22 24 2-18 16 6 24-22-13-22 13 6-24L6 28l24-2z" fill="#FAC775" stroke="#854F0B" stroke-width="2"/><text x="40" y="44">${t}</text>`,
  t => `<path data-f d="M40 72C10 52 4 30 16 16C26 6 36 12 40 20C44 12 54 6 64 16C76 30 70 52 40 72z" fill="#F4C0D1" stroke="#993556" stroke-width="2"/><text x="40" y="40">${t}</text>`,
  t => `<g stroke="#BA7517" stroke-width="3" stroke-linecap="round"><path d="M40 2v8M40 70v8M2 40h8M70 40h8M13 13l6 6M61 61l6 6M13 67l6-6M61 19l6-6"/></g><circle data-f cx="40" cy="40" r="24" fill="#FAEEDA" stroke="#BA7517" stroke-width="2"/><text x="40" y="44">${t}</text>`,
  t => `<path data-f d="M40 4l30 10v22c0 20-14 32-30 40C24 68 10 56 10 36V14z" fill="#B5D4F4" stroke="#185FA5" stroke-width="2"/><text x="40" y="42">${t}</text>`,
  t => `<path data-f d="M40 76C14 60 6 34 40 4c34 30 26 56 0 72z" fill="#C0DD97" stroke="#3B6D11" stroke-width="2"/><path d="M40 54v18" stroke="#3B6D11" stroke-width="2"/><text x="40" y="44">${t}</text>`];
const cuInsignia = (i, t) => `<div class="cu-ins"><span>Colorea tu insignia cuando termines</span><svg viewBox="0 0 80 80" width="78" height="78" aria-hidden="true">${CU_INS[i % CU_INS.length](esc(String(t || "¡Lo logré!").slice(0, 12)))}</svg></div>`;

/* ---------- cada actividad en papel ---------- */
const cuLn = n => `<div class="cu-ln"></div>`.repeat(Math.max(1, Math.min(8, n || 2)));
const cuLista2 = L => (Array.isArray(L) ? L : []).map((p, i) => `<p class="cu-q">${String.fromCharCode(97 + i)}) ${esc(p)}</p>${cuLn(2)}`).join("");
const cuTabla = (filas, cls = "") => `<table class="cu-t ${cls}">${filas.map(f => `<tr>${f.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
function cuSerpSVG() { const W = 6, H = 5, S = 62, cen = n => { const r = Math.floor((n - 1) / W), c = r % 2 ? W - 1 - ((n - 1) % W) : (n - 1) % W; return [c * S + S / 2 + 2, (H - 1 - r) * S + S / 2 + 2]; };
  const esc_ = [[3, 11], [8, 17], [15, 26]], serp = [[14, 5], [22, 13], [29, 19]], preg = [4, 9, 12, 18, 21, 25];
  let s = ""; for (let n = 1; n <= 30; n++) { const [x, y] = cen(n), q = preg.indexOf(n); s += `<rect x="${x - S / 2}" y="${y - S / 2}" width="${S}" height="${S}" fill="${q >= 0 ? "#FAEEDA" : n % 2 ? "#fff" : "#F1EFE8"}" stroke="#888780" data-f/><text x="${x - S / 2 + 5}" y="${y - S / 2 + 14}" class="cu-n">${n === 1 ? "Salida" : n === 30 ? "¡Meta!" : n}</text>${q >= 0 ? `<text x="${x}" y="${y + 12}" class="cu-big">?${q + 1}</text>` : ""}`; }
  esc_.forEach(([a, b]) => { const [x1, y1] = cen(a), [x2, y2] = cen(b), dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; s += `<g stroke="#854F0B" stroke-width="3"><line x1="${x1 + nx}" y1="${y1 + ny}" x2="${x2 + nx}" y2="${y2 + ny}"/><line x1="${x1 - nx}" y1="${y1 - ny}" x2="${x2 - nx}" y2="${y2 - ny}"/>${[...Array(Math.floor(l / 14)).keys()].map(i => { const t = (i + 0.5) * 14 / l; return `<line x1="${x1 + dx * t + nx}" y1="${y1 + dy * t + ny}" x2="${x1 + dx * t - nx}" y2="${y1 + dy * t - ny}"/>`; }).join("")}</g>`; });
  serp.forEach(([a, b]) => { const [x1, y1] = cen(a), [x2, y2] = cen(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += `<path d="M${x1} ${y1}Q${mx + 30} ${my - 20} ${mx} ${my}T${x2} ${y2}" fill="none" stroke="#3B6D11" stroke-width="7" stroke-linecap="round" data-s/><circle cx="${x1}" cy="${y1}" r="7" fill="#3B6D11"/><circle cx="${x1 - 2}" cy="${y1 - 2}" r="1.6" fill="#fff"/>`; });
  return `<svg viewBox="0 0 ${W * S + 4} ${H * S + 4}" width="100%" style="max-width:440px" aria-hidden="true">${s}</svg>`; }
function cuAct(a, gr) { const t = a.tipo, ti = esc(a.titulo || cuNom(t)), mm = +a.min ? `<span class="cu-min">${+a.min} min</span>` : "";
  const cab = (eti, ic2) => `<div class="cu-ah"><span class="cu-et cu-${cuCat(t)}">${eti}</span><b>${ti}</b>${mm}</div>`;
  const caja = (eti, cuerpo) => `<section class="cu-act cu-b-${cuCat(t)}">${cab(eti)}${cuerpo}</section>`, X = esc;
  if (t === "lectura") return caja("Leo", `<p class="cu-txt">${X(a.texto)}</p>${cuLista2(a.preguntas)}`);
  if (t === "problemas") return caja("Resuelvo", (a.problemas || []).map((p, i) => `<p class="cu-q">${String.fromCharCode(97 + i)}) ${X(p)}</p><div class="cu-op">Mis operaciones:</div>`).join(""));
  if (t === "escritura") return caja("Escribo", `<p class="cu-q">${X(a.consigna)}</p>${cuLn(+a.renglones || 4)}`);
  if (t === "familia") return caja("Con mi familia", `<p class="cu-q">${X(a.consigna)}</p>${cuLista2(a.preguntas)}`);
  if (t === "naturaleza") { const cols = (a.columnas || []).slice(0, 5); return caja("Observo", `<p class="cu-q">${X(a.consigna)}</p>${cuTabla([cols.map(c => `<b>${X(c)}</b>`), cols.map(() => "&nbsp;")], "cu-alta")}<p class="cu-q">Dibuja lo que más te gustó:</p><div class="cu-dib"></div>`); }
  if (t === "timbiriche") { const v = a.valores || [], S = 66; let s = "";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += `<text x="${30 + j * S + S / 2}" y="${30 + i * S + S / 2 + 5}" class="cu-tv">${X(v[i * 4 + j])}</text>`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s += `<circle cx="${30 + j * S}" cy="${30 + i * S}" r="5" fill="#222"/>`;
    return caja("Juego para dos", `<p class="cu-q">Por turnos, cada quien traza una línea entre dos puntos vecinos (sin diagonales). Si cierras un cuadrito, resuelve lo que tiene adentro: si aciertas, escribe tu inicial y vuelves a tirar. Gana quien tenga más cuadritos.</p><div class="cu-c"><svg viewBox="0 0 324 324" width="300" height="300" aria-hidden="true">${s}</svg></div><p class="cu-q">Jugador 1: ________ cuadritos &nbsp; Jugador 2: ________ cuadritos</p>`); }
  if (t === "gato") { const r = a.retos || []; return caja("Juego para dos", `<p class="cu-q">Antes de poner tu ✕ o tu ◯, resuelve el reto de esa casilla. Si te equivocas, pierdes el turno. Gana quien haga tres en línea.</p><div class="cu-c">${cuTabla([0, 1, 2].map(i => [0, 1, 2].map(j => X(r[i * 3 + j]))), "cu-gato")}</div>`); }
  if (t === "basta") { const c = a.columnas || []; return caja("Juego para dos o más", `<p class="cu-q">Alguien dice el abecedario en silencio y otro dice «¡alto!». Con esa letra llenen todas las columnas. Quien termine primero grita «¡Basta!» y todos dejan de escribir. Respuesta única: 100 puntos; repetida: 50.</p>${cuTabla([["<b>Letra</b>"].concat(c.map(x => `<b>${X(x)}</b>`), ["<b>Puntos</b>"])].concat([1, 2, 3, 4, 5].map(() => Array(c.length + 2).fill("&nbsp;"))), "cu-alta cu-peq")}`); }
  if (t === "barquitos") { const mar = tit => `<div><b class="cu-mt">${tit}</b>${cuTabla([["&nbsp;", ..."ABCDEF"]].concat([1, 2, 3, 4, 5, 6].map(n => [String(n)].concat(Array(6).fill("&nbsp;")))), "cu-mar")}</div>`;
    return caja("Juego para dos", `<p class="cu-q">Cada quien dibuja en «Mi mar», sin que el otro vea, 3 barcos: uno de 3 casillas, uno de 2 y uno de 1. Por turnos digan una casilla («C-4»). Si le das a un barco es «¡tocado!»; si lo hundes, contesta un reto. Gana quien hunda primero todos los barcos.</p><div class="cu-2c">${mar("Mi mar")}${mar("El mar de mi compañero")}</div>${(a.retos || []).length ? `<p class="cu-q"><b>Retos:</b> ${(a.retos || []).map((x, i) => `${i + 1}) ${X(x)}`).join(" · ")}</p>` : ""}`); }
  if (t === "ahorcado") { const p = (a.palabras || []).filter(x => x && x.palabra); return caja("Juego para dos", `<p class="cu-q">Quien elige la palabra la toma de la lista de abajo (dobla la hoja para que no se vea) y dibuja una rayita por letra. El otro dice letras: si no está, se dibuja una parte del muñeco. Lean la pista en voz alta.</p><div class="cu-dib" style="height:110px"></div><div class="cu-doblez">✂ - - - doblar aquí - - - Para quien elige: ${p.map(x => `<b>${X(cuMay(x.palabra))}</b> (pista: ${X(x.pista)})`).join(" · ")}</div>`); }
  if (t === "serpientes") return caja("Juego para dos o más", `<p class="cu-q">Usen una piedrita para cada jugador y una moneda: águila avanzas 2, sol avanzas 1. Si llegas al pie de una escalera, subes; si caes en la cabeza de una víbora, bajas. En las casillas con «?» contesta esa pregunta: si aciertas, avanzas 1 más.</p><div class="cu-c">${cuSerpSVG()}</div>${(a.preguntas || []).map((q, i) => `<p class="cu-q">?${i + 1} ${X(q)}</p>`).join("")}`);
  if (t === "memorama") { const cs = []; (a.pares || []).forEach(p => { cs.push(p[0]); cs.push(p[1]); }); const ord = a.orden || [...Array(16).keys()];
    return caja("Juego para dos", `<p class="cu-q">Recorta las 16 tarjetas, ponlas boca abajo y revuélvelas. Por turnos volteen dos: si se relacionan, son tuyas y vuelves a tirar. Gana quien junte más pares.</p>${cuTabla([0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => X(cs[ord[i * 4 + j]] || ""))), "cu-memo")}`); }
  if (t === "loteria") return caja("Juego para dos o más", `<p class="cu-q">Uno «canta» las operaciones de la lista en desorden y los demás buscan el resultado en su carta y le ponen una piedrita o un frijol. Gana quien llene su carta y grite «¡Lotería!».</p><div class="cu-2c">${(a.cartas || []).map((c, n) => `<div><b class="cu-mt">Carta ${n + 1}</b>${cuTabla([0, 1, 2].map(i => [0, 1, 2].map(j => `<b class="cu-lv">${X(c[i * 3 + j])}</b>`)), "cu-lot")}</div>`).join("")}</div><div class="cu-doblez">Para quien canta: ${(a.cantos || []).map(x => X(x[0])).join(" · ")}</div>`);
  if (t === "secreto") { const c = a.calc; return caja("Reto para mí", `<p class="cu-q">Resuelve cada operación y busca su letra en la clave para descubrir el mensaje secreto.${a.pista ? " Pista: " + X(a.pista) : ""}</p><div class="cu-clave">Clave: ${c.clave.map(([v, l]) => `${v} = <b>${l}</b>`).join(" · ")}</div><div class="cu-sec">${c.ops.map(o => `<div><span>${X(o)}</span><i></i></div>`).join("")}</div>`); }
  if (t === "laberinto") { const c = a.calc; return caja("Reto para mí", `<p class="cu-q">Colorea solo las casillas donde la cuenta está bien hecha. Así encontrarás el camino de la salida a la meta (avanzas a la derecha o hacia abajo).</p>${cuTabla([...Array(c.F).keys()].map(i => [...Array(c.C).keys()].map(j => { const k = i * c.C + j; return (k === 0 ? `<small>Salida</small><br>` : k === c.F * c.C - 1 ? `<small>Meta</small><br>` : "") + X(c.celdas[k].t); })), "cu-lab")}`); }
  if (t === "cuadrado") { const c = a.calc; return caja("Reto para mí", `<p class="cu-q">Escribe los números que faltan para que cada fila, cada columna y las dos diagonales sumen <b>${c.suma}</b>.</p><div class="cu-c">${cuTabla(c.V.map((f, i) => f.map((v, j) => c.ocultas.includes(i * 3 + j) ? "&nbsp;" : `<b>${v}</b>`)), "cu-mag")}</div>`); }
  if (t === "puntos") { const c = a.calc, P = CU_FIG[c.f] || CU_FIG.estrella; return caja("Reto para mí", `<p class="cu-q">Une los puntos contando de ${c.paso} en ${c.paso}, empezando en el ${c.ini}. Al final une el último con el primero y colorea lo que apareció.</p><div class="cu-c"><svg viewBox="-8 -8 116 116" width="220" height="220" aria-hidden="true">${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#222"/><text x="${x + 2.5}" y="${y - 2}" class="cu-pn">${c.ini + i * c.paso}</text>`).join("")}</svg></div>`); }
  if (t === "sopa") { const c = a.calc; return caja("Reto para mí", `<p class="cu-q">Encuentra y encierra estas palabras${gr >= 4 ? " (hay horizontales, verticales y en diagonal)" : " (hay horizontales y verticales)"}: <b>${c.palabras.join(", ")}</b>.</p><div class="cu-c">${cuTabla(c.G.map(f => [...f]), "cu-sopa")}</div>`); }
  if (t === "crucigrama") { const c = a.calc; if (!c) return ""; const M = {}; c.P.forEach(p => [...p.w].forEach((l, i) => { const k = p.h ? p.r + "," + (p.c + i) : (p.r + i) + "," + p.c; M[k] = M[k] || ""; if (!i) M[k] = p.n; else if (M[k] === undefined) M[k] = ""; }));
    const filas = [...Array(c.F).keys()].map(r => [...Array(c.C).keys()].map(cc => { const k = r + "," + cc; return k in M ? `<span class="cu-cn">${M[k] || ""}</span>` : null; }));
    return caja("Reto para mí", `<p class="cu-q">Lee las pistas y escribe una letra en cada cuadro.</p><div class="cu-c"><table class="cu-t cu-cru">${filas.map(f => `<tr>${f.map(x => x === null ? `<td class="v"></td>` : `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div><div class="cu-2c"><div><b>Horizontales →</b>${c.P.filter(p => p.h).map(p => `<p class="cu-q">${p.n}. ${X(p.p)}</p>`).join("")}</div><div><b>Verticales ↓</b>${c.P.filter(p => !p.h).map(p => `<p class="cu-q">${p.n}. ${X(p.p)}</p>`).join("")}</div></div>`); }
  if (t === "sinpapel") return caja("Sin papel", `<p class="cu-q">Para jugar en familia aunque se vaya la luz o ya esté oscuro.</p>${(a.adivinanzas || []).map(x => `<p class="cu-q">🤔 ${X(x && x.t)} <span class="cu-vol">${X(x && x.r)}</span></p>`).join("")}${a.trabalenguas ? `<p class="cu-q">👅 <b>Trabalenguas:</b> ${X(a.trabalenguas)}</p>` : ""}${a.veoveo ? `<p class="cu-q">👀 <b>Veo, veo:</b> ${X(a.veoveo)}</p>` : ""}`);
  return ""; }

/* ---------- el cuadernillo completo ---------- */
function cuRespuestasApp(R) { const out = []; (R.dias || []).forEach((d, i) => { const L = [];
  (d.acts || []).forEach(a => { const c = a.calc; if (!c) return;
    if (a.tipo === "secreto") L.push(`mensaje secreto: ${c.w}`);
    if (a.tipo === "cuadrado") L.push(`cuadrado mágico: ${c.V.map(f => f.join(", ")).join(" / ")}`);
    if (a.tipo === "laberinto") L.push(`laberinto: el camino son las casillas con la cuenta correcta`);
    if (a.tipo === "puntos") L.push(`une los puntos: forma ${c.f}`);
    if (a.tipo === "sopa") L.push(`sopa de letras: ${c.palabras.join(", ")}`);
    if (a.tipo === "crucigrama") L.push(`crucigrama: ${c.P.map(p => p.n + (p.h ? "→" : "↓") + " " + p.w).join(", ")}`); });
  if (L.length) out.push(`Día ${i + 1} (calculado por la app): ${L.join("; ")}.`); }); return out; }
const cuLugar = g => { if (!g) return ""; const L = [g.loc, g.mun].filter(Boolean).join(", "); if (L) return L; const k = typeof CLIMA_ESC !== "undefined" && CLIMA_ESC[String(g.cct || "").toUpperCase()]; return k ? k[0] : ""; };
function cuEncabezado(g, c) { const z = typeof es050 === "function" ? es050() : true, gg = c.grado + ".° grado" + (g.grupo ? " «" + esc(g.grupo) + "»" : ""), mae = c.maestro || cuMaestro();
  const lado = (src, alt) => `<td style="width:84px;${alt === "ISEP" ? "" : "text-align:right"}"><img src="${src}" alt="${alt}" style="height:56px" onerror="this.remove()"></td>`;
  return `<table class="cu-enc"><tr>${lado(ISEP, "ISEP")}<td style="text-align:center"><b style="font-size:13pt">${esc(g.escuela || "")}</b><br><span>${g.cct ? "C.C.T. " + esc(g.cct) : ""}${g.turno ? " · Turno " + esc(g.turno) : ""}${cuLugar(g) ? " · " + esc(cuLugar(g)) : ""}${z ? " · Zona Escolar 050" : ""}</span><br><b>Cuaderno para ${cuMot(c)[2]} · ${gg}</b>${mae ? `<br><span>${esc(mae)}</span>` : ""}</td>${z ? lado("../zona050/img/zona050.png", "Zona Escolar 050") : g.cct ? lado(ESC_IMG + esc(g.cct) + ".png", "") : "<td></td>"}</tr></table>`; }
function cuHTML(c, g) { const R = c.r, gr = c.grado, mae = c.maestro || cuMaestro(), maeT = mae ? " · " + esc(mae) : "";
  const dias = (R.dias || []).map((d, i) => `<div class="cu-pag">
   <div class="cu-top"><div><span class="cu-dia">Día ${i + 1}</span><h2>${esc(d.titulo)}</h2><div class="cu-nom">Nombre: ______________________ &nbsp; ${gr}.° grado${maeT}</div></div>${cuMascota(R.mascota, 118)}</div>
   <div class="cu-bub"><b>${esc(R.nombre || "Tu amigo")}:</b> ${esc(d.saludo)}</div>
   ${(d.acts || []).map(a => cuAct(a, gr)).join("")}${cuInsignia(i, d.insignia)}</div>`).join("");
  const resp = (R.respuestas || []).concat(cuRespuestasApp(R));
  const sinGotas = h => (c.motivo || "lluvia") === "lluvia" ? h : h.replace(/<path class="cu-gota"[^>]*\/>/g, "");
  return sinGotas(`<div class="cu-pag cu-port">${g ? cuEncabezado(g, c) : ""}
   <div class="cu-portada">${cuMascota(R.mascota, 190)}<h1>${esc(R.tema || "Mi cuaderno para " + cuMot(c)[2])}</h1><p class="cu-con">${mae ? "Maestra(o): <b>" + esc(mae) + "</b><br>" : ""}Con ${esc(R.nombre || "mi amigo")} · ${(R.dias || []).length} ${(R.dias || []).length === 1 ? "día" : "días"} de actividades y juegos</p><div class="cu-nom">Nombre: ________________________________________</div></div>
   <div class="cu-fam"><b>Para la familia:</b> ${esc(R.familia || "")} Hagan una hoja por día, con calma. Si algo no sale, no pasa nada: lo revisamos juntos al regresar a la escuela.<br><b>${cuMot(c)[3]}</b></div></div>
   ${dias}
   ${resp.length ? `<div class="cu-pag cu-maestro"><h2>Hoja para el maestro · respuestas</h2><p class="cu-q">No se entrega a la familia. Revise el material antes de imprimirlo.</p>${resp.map(x => `<p class="cu-q">${esc(x)}</p>`).join("")}</div>` : ""}`); }
const CU_CSS = `.cu-doc{font:12pt/1.45 "Atkinson Hyperlegible",Arial,sans-serif;color:#1d1d1b}
.cu-doc h1{font-size:24pt;margin:8px 0 2px;color:#0F3B33}.cu-doc h2{font-size:17pt;margin:2px 0;color:#0F3B33}
.cu-pag{background:#FFFDF6;border:1px solid #D3D1C7;border-radius:14px;padding:16px 18px;margin:0 0 16px}
.cu-portada{text-align:center;padding:18px 0}.cu-con{font-size:13pt;color:#444}.cu-portada .cu-nom{margin-top:16px;font-size:13pt}
.cu-fam{border:2px solid #E8A33D;background:#FFF8EC;border-radius:12px;padding:10px 14px;font-size:11.5pt}
.cu-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.cu-dia{display:inline-block;background:#EAF3DE;color:#27500A;border-radius:8px;padding:1px 10px;font-size:10.5pt}
.cu-nom{font-size:11pt;color:#444}.cu-bub{background:#fff;border:2px solid #639922;border-radius:16px;padding:7px 14px;margin:6px 0 4px;color:#27500A}
.cu-act{border:2px dashed #B4B2A9;border-radius:14px;padding:8px 12px;margin:10px 0;break-inside:avoid}
.cu-b-dos{border-color:#7F77DD}.cu-b-solo{border-color:#EF9F27}.cu-b-sin{border-color:#1D9E75}
.cu-ah{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}.cu-ah b{font-size:13pt}.cu-min{margin-left:auto;font-size:10pt;color:#5F5E5A}
.cu-et{font-size:9.5pt;border-radius:8px;padding:1px 8px;background:#F1EFE8;color:#444441}.cu-dos{background:#EEEDFE;color:#3C3489}.cu-solo{background:#FAEEDA;color:#633806}.cu-sin{background:#E1F5EE;color:#085041}.cu-acad{background:#E6F1FB;color:#0C447C}
.cu-q{margin:4px 0}.cu-txt{margin:4px 0 8px;font-size:12.5pt}.cu-ln{border-bottom:1px solid #9a988f;height:26px}.cu-op{border:1px solid #D3D1C7;border-radius:8px;height:56px;margin:2px 0 6px;font-size:9.5pt;color:#888;padding:2px 6px}
.cu-dib{border:1px solid #B4B2A9;border-radius:10px;height:90px;margin:4px 0}.cu-c{display:flex;justify-content:center;margin:6px 0}
.cu-t{border-collapse:collapse;margin:4px auto}.cu-t td{border:1.5px solid #888780;padding:4px 6px;text-align:center;vertical-align:middle}.cu-alta td{height:34px;min-width:60px}.cu-peq td{font-size:10pt}
.cu-gato td{width:120px;height:80px;font-size:12pt;border-width:3px;border-color:#444}.cu-gato tr:first-child td{border-top:0}.cu-gato tr:last-child td{border-bottom:0}.cu-gato td:first-child{border-left:0}.cu-gato td:last-child{border-right:0}
.cu-mar td{width:26px;height:26px;padding:0;font-size:10pt}.cu-mt{display:block;text-align:center;font-size:11pt}.cu-2c{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}.cu-2c>div{flex:1;min-width:200px}
.cu-memo{width:100%}.cu-memo td{border-style:dashed;width:25%;height:56px;font-size:11.5pt}.cu-lot td{width:64px;height:52px}.cu-lv{font-size:14pt}
.cu-doblez{border-top:2px dashed #888;margin-top:8px;padding-top:4px;font-size:10pt;color:#444}
.cu-clave{background:#FAEEDA;color:#633806;border-radius:8px;padding:4px 10px;font-size:11pt;margin:4px 0}.cu-sec{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.cu-sec div{text-align:center;font-size:11pt;min-width:58px}.cu-sec i{display:block;border:1.5px solid #888;height:34px;border-radius:6px;margin-top:2px}
.cu-lab td{width:20%;height:46px;font-size:10.5pt}.cu-lab small{color:#3B6D11;font-weight:bold}.cu-mag td{width:56px;height:56px;font-size:15pt}
.cu-sopa td{width:26px;height:26px;padding:0;font:bold 12pt monospace;border:0}.cu-cru td{width:28px;height:28px;padding:0;position:relative}.cu-cru td.v{border:0}.cu-cn{position:absolute;top:0;left:2px;font-size:7.5pt}
.cu-vol{display:inline-block;transform:rotate(180deg);font-size:9.5pt;color:#888;margin-left:6px}
.cu-ins{break-before:avoid;display:flex;align-items:center;justify-content:flex-end;gap:8px;font-size:10pt;color:#5F5E5A}.cu-ins text{font:bold 10px Arial,sans-serif;text-anchor:middle;fill:#412402}
.cu-tv{font:14px Arial,sans-serif;text-anchor:middle;fill:#5F5E5A}.cu-n{font:9px Arial,sans-serif;fill:#444}.cu-big{font:bold 15px Arial,sans-serif;text-anchor:middle;fill:#854F0B}.cu-pn{font:6.5px Arial,sans-serif;fill:#222}
.cu-maestro{background:#fff}.cu-enc{width:100%;border-collapse:collapse;border-bottom:2px solid #0F3B33;margin-bottom:8px;font-size:10.5pt}.cu-enc td{vertical-align:middle;padding:0 0 6px}.cu-hoja{height:950px;overflow:hidden;box-sizing:border-box;break-after:page}.cu-hoja.cu-libre{height:auto}.cu-apretada{font-size:11pt;line-height:1.32}.cu-apretada .cu-act{margin:6px 0;padding:6px 10px}.cu-apretada .cu-txt{font-size:11.5pt;margin:3px 0 5px}.cu-apretada .cu-ln{height:23px}.cu-apretada h1{font-size:21pt}.cu-apretada h2{font-size:15pt}.cu-ctl{margin-top:14px}.cu-ctl h3{font-size:13pt;margin:0 0 2px;color:#0F3B33}.cu-ctl table{width:100%;border-collapse:collapse;font-size:10pt;margin-top:6px}.cu-ctl th,.cu-ctl td{border:1px solid #9a988f;height:24px;padding:1px 4px;text-align:left}.cu-ctl th{background:#F1EFE8;font-size:9.5pt}.cu-hoja:last-child{break-after:auto}.cu-hoja>.cu-pag{border:0;margin:0;padding:0;background:#fff}.cu-sigue{font-size:10pt;color:#5F5E5A;border-bottom:1px solid #D3D1C7;margin-bottom:4px}.cu-rap{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 14px;font-size:12.5pt}.cu-rap i{display:inline-block;width:52px;border-bottom:1.5px solid #555;height:18px;vertical-align:bottom}
.cu-bn [data-f]{fill:#fff!important}.cu-bn [data-s]{stroke:#444!important;stroke-width:3!important}.cu-bn .cu-gota{fill:#fff;stroke:#222}.cu-bn .cu-pag{background:#fff}
@media print{.cu-pag{border:0;border-radius:0;margin:0;padding:0;break-after:page;background:#fff}.cu-pag:last-child{break-after:auto}.cu-act{border-width:1.5px}}`;
function cuCSS() { if (!document.getElementById("cu-css")) { const s = document.createElement("style"); s.id = "cu-css"; s.textContent = CU_CSS; document.head.appendChild(s); } }

/* ---------- ejemplo para la demostración (sin servidor) ---------- */
function cuDemo(plan, gr, mae) { const ej = {
  lectura: { titulo: "El charco de Tlali", texto: "Las ranas ponen sus huevitos en el agua de los charcos. De cada huevito sale un renacuajo que nada con su colita. Poco a poco le salen patas y la cola desaparece. Por eso, cuando llueve, las escuchamos cantar: ¡están felices porque hay charcos nuevos!", preguntas: ["¿Dónde ponen sus huevitos las ranas?", "¿Qué le pasa a la cola del renacuajo?", "¿Por qué crees que las ranas cantan cuando llueve?"] },
  problemas: { titulo: "Brinco con números", problemas: ["Tlali salta 45 cm en cada brinco. ¿Cuánto avanza en 6 brincos?", "En el charco hay 120 renacuajos y a ¼ ya les salieron patas. ¿Cuántos tienen patas?"] },
  escritura: { titulo: "Mi diario de lluvia", consigna: "Escribe cómo es tu casa cuando llueve: qué escuchas, qué hueles y qué haces.", renglones: 4 },
  familia: { titulo: "Pregunto en mi casa", consigna: "Platica con un adulto de tu familia.", preguntas: ["¿Cómo eran las lluvias cuando usted era niño o niña?", "¿Qué debemos hacer si el arroyo crece mucho?"] },
  naturaleza: { titulo: "Detectives del caracol", consigna: "Cuando deje de llover, mira desde tu puerta y cuenta los animalitos que veas. ¡Sin alejarte de casa!", columnas: ["Caracoles", "Lombrices", "Hormigas", "Ranas"] },
  timbiriche: { titulo: "Timbiriche de Tlali", valores: ["3 × 4", "5 × 6", "7 + 8", "9 × 2", "½ de 10", "4 × 4", "20 − 7", "6 × 3", "8 × 5", "¼ de 12", "7 × 7", "15 + 15", "9 × 3", "6 × 6", "½ de 18", "5 × 9"] },
  gato: { titulo: "Gato de la lluvia", retos: ["6 × 7", "½ de 20", "Di 3 animales", "9 × 4", "35 + 17", "Una palabra con ll", "8 × 8", "¼ de 16", "Deletrea LLUVIA"] },
  basta: { titulo: "¡Basta!", columnas: ["Nombre", "Animal", "Fruta o verdura", "Algo del campo", "Palabra con acento"] },
  barquitos: { titulo: "Barquitos en el charco", retos: ["7 × 8", "¿Cuántos días tiene una semana?", "½ de 30", "Una palabra que rime con gota", "9 × 9", "¿Cuántos centímetros tiene un metro?"] },
  ahorcado: { titulo: "Adivina la palabra", palabras: [{ palabra: "renacuajo", pista: "bebé de la rana" }, { palabra: "arroyo", pista: "crece cuando llueve" }, { palabra: "paraguas", pista: "te cubre de la lluvia" }, { palabra: "caracol", pista: "lleva su casa encima" }, { palabra: "relampago", pista: "luz en la tormenta" }] },
  serpientes: { titulo: "Serpientes y escaleras", preguntas: ["6 × 8", "¿Qué animal sale de un renacuajo?", "½ de 50", "Di una palabra con gue", "7 × 6", "¿Cuántos minutos tiene una hora?"] },
  memorama: { titulo: "Memorama de fracciones", pares: [["½", "2/4"], ["⅓", "2/6"], ["¼", "2/8"], ["6 × 7", "42"], ["8 × 4", "32"], ["9 × 6", "54"], ["¾", "6/8"], ["5 × 5", "25"]] },
  loteria: { titulo: "Lotería de multiplicar", cantos: [["3 × 4", "12"], ["5 × 6", "30"], ["7 × 3", "21"], ["8 × 2", "16"], ["9 × 5", "45"], ["6 × 6", "36"], ["4 × 7", "28"], ["8 × 8", "64"], ["9 × 3", "27"], ["5 × 8", "40"], ["7 × 7", "49"], ["6 × 9", "54"]] },
  secreto: { titulo: "El mensaje secreto de Tlali", palabra: "LLUVIA", pista: "cae del cielo" }, laberinto: { titulo: "El camino al charco" }, sopa: { titulo: "Sopa de la lluvia", palabras: ["RANA", "NUBE", "GOTA", "CHARCO", "ARROYO", "LODO"] },
  crucigrama: { titulo: "Crucigrama del agua", palabras: [{ palabra: "LLUVIA", pista: "Agua que cae del cielo" }, { palabra: "NUBE", pista: "Está en el cielo y es blanca o gris" }, { palabra: "RANA", pista: "Salta y croa" }, { palabra: "GOTA", pista: "Pedacito de agua" }, { palabra: "ARROYO", pista: "Crece cuando llueve mucho" }] },
  cuadrado: { titulo: "El cuadrado mágico" }, puntos: { titulo: "¿Qué se esconde?" },
  sinpapel: { titulo: "Para cuando se va la luz", adivinanzas: [{ t: "Salto sin resortes y canto sin guitarra; vivo en el agua y también en la tierra.", r: "la rana" }, { t: "Llevo mi casa a cuestas y camino muy despacio.", r: "el caracol" }], trabalenguas: "Tres ranas tristes trepan tres troncos tras la tormenta.", veoveo: "Uno dice «veo, veo algo que empieza con…» y los demás adivinan qué cosa de la casa es." } };
  const ins = ["Saltarín", "Detective", "Equipo", "Valiente", "Curioso"], tit = ["La ranita Tlali y su charco", "Detectives de la lluvia", "Juntos como hormigas", "El arcoíris de Tlali", "¡Ya casi salimos!"];
  return { tema: "Los animalitos de la lluvia", mascota: "rana", nombre: "Tlali", familia: "Estas actividades son para los días en que no habrá clases. Acompañen a su hija o hijo con paciencia y, si pueden, jueguen con él." + (mae ? " " + mae + " revisará todo con gusto al regresar." : ""),
    dias: plan.map((p, i) => ({ titulo: tit[i % 5] + (i > 4 ? " (segunda parte)" : ""), saludo: i ? "¡Qué gusto verte otra vez! Hoy tenemos más retos y juegos." : "¡Hola! Soy Tlali. Cuando llueve, ¡yo salgo a cantar! ¿Me acompañas?", insignia: ins[i % 5], acts: p.map(t => Object.assign({ tipo: t, min: cuCat(t) === "sin" ? 10 : 15 }, JSON.parse(JSON.stringify(ej[t])))) })),
    respuestas: ["Día 1 (ejemplo): 270 cm; 30 renacuajos. Timbiriche y gato: revise con las tablas."] }; }

/* ---------- las vistas ---------- */
function cuTarjeta(g) { if (!cuAplica(g)) return ""; const n = cuLista().filter(c => c.gid === g.id).length;
  return `<section class="card mt" style="border:2px solid #378ADD;background:#F3F8FD"><h3>🌧️ Cuadernillos para contingencias</h3><p class="small">Lluvia, frío, calor, otra contingencia o trabajo a distancia: imprima un cuadernillo ilustrado con actividades y juegos para trabajar en casa, sin luz ni internet. Puede elegir el enfoque y un PDA del programa.</p><div class="fila mt"><button class="btn p" id="cuIr">${ic("chispa", 16)} ${n ? `Mis cuadernillos (${n})` : "Preparar material"}</button></div></section>`; }
function cuEnlazar() { $("#cuIr") && ($("#cuIr").onclick = () => ir("cuadernos")); }
VISTAS.cuadernos = () => { const g = gAct(); if (!cuAplica(g)) return VISTAS.planes(); const L = cuLista().filter(c => c.gid === g.id).sort((a, b) => b.f.localeCompare(a.f));
  return barra("Planeación · " + esc(grNom(g)), "Cuadernillos para contingencias", `<button class="btn s p" id="cuN">${ic("mas", 16)} Nuevo</button>`) + `<main class="wrap">
   <section class="card mt" style="background:#FFF8EC;border:2px solid #E8A33D"><p class="small">${CU_AVISO}</p></section>
   <div class="lista mt">${L.map(c => `<button class="it btnit" data-cu="${c.id}"><span class="av" style="background:#E6F1FB">${cuMot(c)[0]}</span><span class="tx"><b>${esc((c.r && c.r.tema) || "Cuadernillo")}</b><small>${c.grado}.° grado · ${c.dias} ${c.dias === 1 ? "día" : "días"} · ${fCorta(c.f)}${c.motivo && c.motivo !== "lluvia" ? " · " + cuMot(c)[1].toLowerCase() : ""}${c.pda ? " · con PDA" : c.repaso ? " · repaso: " + esc(c.repaso) : ""}</small></span>${ic("sig", 18)}</button>`).join("") || `<div class="vacio">Aún no ha preparado material. Toque «Nuevo», elija cuántos días y qué actividades quiere, y Tlami se lo arma listo para imprimir.</div>`}</div>
   <p class="small muted mt">${ic("check", 14)} Lo que prepare aquí se queda en su celular o su computadora.</p></main>`; };
ENLAZAR.cuadernos = () => { if (!$("#cuN")) return; $("#cuN").onclick = () => { S.CU = null; ir("cuNuevo"); }; $$("[data-cu]").forEach(b => b.onclick = () => ir("cuaderno", { id: b.dataset.cu })); };
/* ---------- PDA del programa (opcional): campo → contenido → PDA del grado ---------- */
const cuPdaHTML = F => { const P = F.pda || {}; if (typeof PDA === "undefined" || !PDA) return `<p class="small muted">Cargando el programa de estudio…</p>`;
  const f = faseDe(F.grado), camp = `<div class="chips" id="cuCampo">${CAMPOS.map(c => `<button type="button" class="chip" data-campo="${esc(c)}" aria-pressed="${P.campo === c}">${esc(c)}</button>`).join("")}${P.campo ? `<button type="button" class="chip" data-campo="" aria-pressed="false">✕ Sin PDA</button>` : ""}</div>`;
  if (!P.campo) return camp; const L = PDA_TXT(PDA, P.campo, f);
  const sel = `<label class="campo mt"><span>Contenido del Programa Sintético</span><select id="cuCont"><option value="">Elija un contenido…</option>${L.map((c, i) => `<option value="${i}"${P.ci === i ? " selected" : ""}>${esc(c.c)}</option>`).join("")}</select></label>`;
  if (P.ci == null || !L[P.ci]) return camp + sel; const todos = pdaLista((L[P.ci].pda || {})[F.grado]);
  return camp + sel + `<div class="campo"><span>PDA de ${F.grado}.° grado <small>· marque uno o varios; si no marca ninguno, se trabaja todo el contenido</small></span>${todos.map((t, i) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--linea,#ddd);border-radius:10px;margin:6px 0;font-size:.92rem"><input type="checkbox" data-pk="${i}"${(P.pk || []).includes(i) ? " checked" : ""} style="margin-top:2px;width:20px;height:20px;min-height:0;flex:none;padding:0"> <span>${esc(t)}</span></label>`).join("") || `<p class="small muted">Este contenido no tiene PDA escritos para el grado; se trabajará el contenido.</p>`}</div>`; };
const cuPdaTxt = F => { const P = F.pda; if (!P || !P.campo || P.ci == null || typeof PDA === "undefined" || !PDA) return ""; const c = PDA_TXT(PDA, P.campo, faseDe(F.grado))[P.ci]; if (!c) return "";
  const todos = pdaLista((c.pda || {})[F.grado]), s = (P.pk || []).map(i => todos[i]).filter(Boolean); return `Campo formativo: ${P.campo}. Contenido: ${String(c.c).replace(/[.\s]+$/, "")}.${s.length ? " PDA: " + s.join(" ") : todos.length ? " PDA: " + todos.join(" ") : ""}`; };
function cuPdaEnlazar(F) { const pintar = () => { $("#cuPda").innerHTML = cuPdaHTML(F); cuPdaEnlazar(F); };
  $$("#cuCampo [data-campo]").forEach(b => b.onclick = () => { F.pda = b.dataset.campo ? { campo: b.dataset.campo, ci: null, pk: [] } : null; pintar(); });
  $("#cuCont") && ($("#cuCont").onchange = e => { F.pda.ci = e.target.value === "" ? null : +e.target.value; F.pda.pk = []; pintar(); });
  $$("#cuPda [data-pk]").forEach(x => x.onchange = () => { const i = +x.dataset.pk, L = F.pda.pk; x.checked ? L.includes(i) || L.push(i) : L.splice(L.indexOf(i), 1); }); }
VISTAS.cuNuevo = () => { const g = gAct(); if (!cuAplica(g)) return VISTAS.planes(); const F = S.CU = S.CU || { grado: g.grados[0], dias: 3, motivo: (window.CU_PRE && window.CU_PRE.motivo) || "lluvia", enfoque: "equilibrado", tipos: CU_DEF.slice(), pda: null, repaso: "", tema: "", maestro: cuMaestro() };
  const chips = k => `<div class="chips" data-cat="${k}">${CU_TIPOS[k].map(([t, n]) => `<button type="button" class="chip" data-t="${t}" aria-pressed="${F.tipos.includes(t)}">${esc(n)}</button>`).join("")}</div>`;
  return barra("Cuadernillos para contingencias", "Preparar cuadernillo") + `<main class="wrap mt">
   <section class="card" style="background:#FFF8EC;border:2px solid #E8A33D"><p class="small">${CU_AVISO}</p></section>
   <section class="card"><h3>1. ¿Por qué no habrá clases?</h3><p class="small muted mb">Con esto Tlami ajusta las historias, el tema y el aviso de seguridad para la familia.</p>
    <div class="chips" id="cuMot">${Object.keys(CU_MOT).map(k => `<button type="button" class="chip" data-m="${k}" aria-pressed="${k === F.motivo}">${CU_MOT[k][0]} ${CU_MOT[k][1]}</button>`).join("")}</div></section>
   <section class="card"><h3>2. ¿Para quién y cuántos días?</h3>
    ${g.grados.length > 1 ? `<div class="campo"><span>Grado</span><div class="chips" id="cuG">${g.grados.map(x => `<button type="button" class="chip" data-g="${x}" aria-pressed="${x === F.grado}">${x}.° grado</button>`).join("")}</div></div>` : `<p class="small">${F.grado}.° grado · ${esc(g.escuela || "")}</p>`}
    <div class="campo mt"><span>Días de actividades</span><div class="chips" id="cuD">${CU_DIAS.map(n => `<button type="button" class="chip" data-d="${n}" aria-pressed="${n === F.dias}">${n} ${n === 1 ? "día" : "días"}${n === 10 ? " · 2 semanas" : ""}</button>`).join("")}</div></div>
    <p class="small muted">Cada día trae unos 60 minutos de trabajo. Con 10 días, Tlami lo prepara en dos partes y tarda un poco más.</p></section>
   <section class="card"><h3>3. ¿Hacia dónde lo quiere?</h3><p class="small muted mb">Elija el sentido del cuadernillo: Tlami escoge las actividades y los juegos que van con él.</p>
    <div class="chips" id="cuEnf">${CU_ENF.map(([k, n]) => `<button type="button" class="chip" data-e="${k}" aria-pressed="${k === F.enfoque}">${n}</button>`).join("")}</div>
    <details class="mt"><summary class="small" style="cursor:pointer;font-weight:600">Ajustar las actividades una por una</summary><p class="small muted mb">Cada día lleva pocas cosas: dos actividades, un juego para dos y un reto para jugar solo. Toque para quitar o agregar.</p>
    <div class="campo"><span>Actividades</span>${chips("acad")}</div><div class="campo"><span>Juegos para dos o más <small>· con un hermano, primo o adulto</small></span>${chips("dos")}</div>
    <div class="campo"><span>Retos para jugar solo</span>${chips("solo")}</div><div class="campo"><span>Sin papel <small>· para cuando se va la luz</small></span>${chips("sin")}</div></details></section>
   <section class="card"><h3>4. Trabajar un PDA del programa <small class="muted">· opcional</small></h3><p class="small muted mb">Si elige un PDA, todas las actividades del cuadernillo (lecturas, problemas y juegos) giran en torno a él.</p><div id="cuPda">${cuPdaHTML(F)}</div></section>
   <section class="card"><h3>5. Últimos detalles <small class="muted">· opcional</small></h3>
    <label class="campo"><span>Maestro(a) del grupo <small>· sale en la portada y en cada hoja</small></span><input id="cuMae" maxlength="80" value="${esc(F.maestro)}" placeholder="Ej. Mtra. Verónica Ortega Ortega"></label>
    <label class="campo"><span>Algo más que quiera repasar</span><input id="cuRep" maxlength="200" value="${esc(F.repaso)}" placeholder="Ej. fracciones equivalentes, uso de mayúsculas, tablas del 6 al 9"></label>
    <label class="campo"><span>Tema o mascota <small>· si lo deja vacío, Tlami propone uno</small></span><input id="cuTem" maxlength="120" value="${esc(F.tema)}" placeholder="Ej. los animales del campo, una tortuguita del mar"></label>
    <div class="fila fin mt"><button class="btn p tlami-b" id="cuGen">${ic("chispa", 18)} Generar cuadernillo</button></div></section></main>`; };
ENLAZAR.cuNuevo = () => { const F = S.CU; if (!F || !$("#cuGen")) return; const uno = (sel, b) => $$(sel).forEach(x => x.setAttribute("aria-pressed", x === b));
  $$("#cuMot [data-m]").forEach(b => b.onclick = () => { F.motivo = b.dataset.m; uno("#cuMot [data-m]", b); });
  $$("#cuG [data-g]").forEach(b => b.onclick = () => { const f0 = faseDe(F.grado); F.grado = +b.dataset.g; uno("#cuG [data-g]", b); if (F.pda) { if (faseDe(F.grado) !== f0) F.pda.ci = null; F.pda.pk = []; } $("#cuPda").innerHTML = cuPdaHTML(F); cuPdaEnlazar(F); });
  $$("#cuD [data-d]").forEach(b => b.onclick = () => { F.dias = +b.dataset.d; uno("#cuD [data-d]", b); });
  $$("#cuEnf [data-e]").forEach(b => b.onclick = () => { F.enfoque = b.dataset.e; uno("#cuEnf [data-e]", b); F.tipos = (CU_ENF.find(x => x[0] === F.enfoque) || CU_ENF[0])[2].slice(); $$("[data-t]").forEach(x => x.setAttribute("aria-pressed", F.tipos.includes(x.dataset.t))); });
  $$("[data-t]").forEach(b => b.onclick = () => { const t = b.dataset.t, i = F.tipos.indexOf(t); i >= 0 ? F.tipos.splice(i, 1) : F.tipos.push(t); b.setAttribute("aria-pressed", i < 0); });
  $("#cuRep").oninput = e => F.repaso = e.target.value; $("#cuMae").oninput = e => F.maestro = e.target.value; $("#cuTem").oninput = e => F.tema = e.target.value;
  cuPdaEnlazar(F); if (typeof PDA === "undefined" || !PDA) programa().then(() => { if ($("#cuPda")) { $("#cuPda").innerHTML = cuPdaHTML(F); cuPdaEnlazar(F); } });
  $("#cuGen").onclick = () => cuGenerar(gAct(), F); };
async function cuGenerar(g, F, previo) { if (!F.tipos.some(t => cuCat(t) === "acad")) return toast("Elija al menos una actividad (lectura, problemas…).");
  if (!F.tipos.some(t => ["dos", "solo"].includes(cuCat(t)))) return toast("Elija al menos un juego: así el material es más entretenido.");
  const plan = cuPlan(F.tipos, F.dias), pda = cuPdaTxt(F), partes = F.dias > 5 ? [[0, 5], [5, F.dias]] : [[0, F.dias]]; let R = null;
  try { for (let k = 0; k < partes.length; k++) { const [a, b] = partes[k];
      tlamiEspera(`Tlami está preparando ${partes.length > 1 ? `la ${k ? "segunda" : "primera"} parte (días ${a + 1} a ${b}) de ` : ""}${F.dias} ${F.dias === 1 ? "día" : "días"} de actividades y juegos para ${F.grado}.° grado. Puede tardar hasta un minuto${partes.length > 1 ? " por parte" : ""}.`);
      let r; if (DEMO) { await new Promise(x => setTimeout(x, 1200)); r = cuDemo(plan.slice(a, b), F.grado, F.maestro); if (a) r.dias.forEach((d, i) => { d.titulo = cuDemo(plan, F.grado, F.maestro).dias[a + i].titulo; }); }
      else { const j = await aulaPost("aulaIA", { modo: "lluvia", motivo: F.motivo || "lluvia", enfoque: F.enfoque || "equilibrado", pda, grado: F.grado, dias: b - a, desde: a, plan: plan.slice(a, b), repaso: F.repaso, tema: R ? `${R.tema} (la mascota es ${R.nombre}, ${R.mascota})` : F.tema, previo: R ? R.dias.map(d => d.titulo).join("; ") : "", maestro: (F.maestro || "").trim(), escuela: g.escuela || "", lugar: cuLugar(g) }, 180000); r = j.r; }
      cerrarDlg(); if (!r || !(r.dias || []).length) { if (!R) return toast("Tlami no pudo terminar el cuadernillo. Intente de nuevo."); toast("Tlami solo pudo preparar la primera parte. Puede generar otra vez para completar.", 6000); break; }
      if (!R) R = r; else { R.dias = R.dias.concat(r.dias); R.respuestas = (R.respuestas || []).concat(r.respuestas || []); } } }
  catch (e) { cerrarDlg(); if (!R) return tlamiError(e); toast("Tlami solo pudo preparar la primera parte. Puede generar otra vez para completar.", 6000); }
  cuArmar(R, F.grado); const c = previo || { id: uid(), gid: g.id }; Object.assign(c, { f: hoy(), grado: F.grado, dias: R.dias.length, motivo: F.motivo || "lluvia", enfoque: F.enfoque || "equilibrado", pda, pdaSel: F.pda && F.pda.ci != null ? JSON.parse(JSON.stringify(F.pda)) : null, tipos: F.tipos.slice(), repaso: F.repaso.trim(), tema: F.tema.trim(), maestro: (F.maestro || "").trim(), r: R, html: null });
  if (!previo) cuLista().push(c); guardar(); if (previo) re(); else ir("cuaderno", { id: c.id }, true);
  toast("<b>Listo.</b> Revíselo antes de imprimir: puede tocar cualquier texto para corregirlo.", 5000); }
VISTAS.cuaderno = () => { const c = cuDe(S.id); if (!c) return VISTAS.cuadernos(); const g = grDe(c.gid); cuCSS();
  return barra("Cuadernillos para contingencias", esc((c.r && c.r.tema) || "Cuadernillo"), `<button class="btn s p" id="cuImp">${ic("impr", 16)} Imprimir</button>`) + `<main class="wrap mt">
   <section class="card"><p class="small">${c.grado}.° grado · ${c.dias} ${c.dias === 1 ? "día" : "días"}${c.motivo && c.motivo !== "lluvia" ? " · " + cuMot(c)[1].toLowerCase() : ""}${c.pda ? " · con PDA" : c.repaso ? " · repaso: " + esc(c.repaso) : ""}. <b>Revíselo antes de imprimir</b>: toque cualquier texto para corregirlo, sobre todo las respuestas de los problemas.</p>
    <div class="fila mt"><button class="btn s" id="cuBN">${ic("impr", 16)} Imprimir en blanco y negro (para colorear)</button><button class="btn s tlami-b" id="cuOtra">${ic("chispa", 16)} Generar otro</button><button class="btn s r" id="cuB">${ic("basura", 16)} Borrar</button></div></section>
   <div class="cu-doc" id="cuDoc" contenteditable="true" spellcheck="false">${c.html || cuHTML(c, g)}</div></main>`; };
ENLAZAR.cuaderno = () => { const c = cuDe(S.id); if (!c || !$("#cuDoc")) return; let t = null;
  $("#cuDoc").oninput = () => { clearTimeout(t); t = setTimeout(() => { c.html = $("#cuDoc").innerHTML; guardar(); }, 600); };
  const imp = bn => imprimir(`<style>@page{size:letter;margin:0}${CU_CSS}.cu-imp .cu-hoja{height:1040px;padding:45px 45px 0;box-sizing:border-box}.cu-imp .cu-hoja.cu-libre{height:auto;padding-bottom:45px}</style><div class="cu-doc cu-imp${bn ? " cu-bn" : ""}">${cuPaginar($("#cuDoc").innerHTML, c)}</div>`);
  $("#cuImp").onclick = () => imp(false); $("#cuBN").onclick = () => imp(true);
  $("#cuOtra").onclick = async () => { if (c.html && !(await confirmar("Se perderán las correcciones que hizo a este cuadernillo.", "Generar otro"))) return; cuGenerar(gAct() || grDe(c.gid), { grado: c.grado, dias: c.dias, motivo: c.motivo || "lluvia", enfoque: c.enfoque || "equilibrado", pda: c.pdaSel ? JSON.parse(JSON.stringify(c.pdaSel)) : null, tipos: c.tipos.slice(), repaso: c.repaso || "", tema: c.tema || "", maestro: c.maestro || cuMaestro() }, c); };
  $("#cuB").onclick = async () => { if (!(await confirmar("Se borrará este cuadernillo de su dispositivo.", "Borrar"))) return; D.cuadernos = cuLista().filter(x => x !== c); guardar(); volver(); }; };

/* ---------- hojas completas: si a una hoja le sobra espacio, se llena con algo útil ---------- */
const CU_HOJA = { w: 725, h: 950 };
/* Hoja del maestro: debajo de las respuestas, un control de entrega y revisión con su lista de alumnos (o renglones en blanco) */
function cuControl(h, c, resto, cabe) { const g = typeof grDe === "function" ? grDe(c.gid) : null, A = typeof activos === "function" ? activos(g).map(a => a.nombre) : [], dias = Math.max(1, Math.min(10, c.dias || 3));
  const caben = Math.floor((resto - 90) / 25), n = Math.max(A.length, Math.min(40, caben)); if (!A.length && n < 4) return;
  const d = document.createElement("div"); d.innerHTML = `<section class="cu-ctl"><h3>Control de entrega y revisión</h3><p class="cu-q">Marque cuando el alumno entregue cada día y anote lo que observe al revisarlo.</p>
    <table><thead><tr><th style="width:26px">No.</th><th>Alumno</th>${[...Array(dias)].map((_, i) => `<th style="width:42px">Día ${i + 1}</th>`).join("")}<th style="width:32%">Observaciones</th></tr></thead>
    <tbody>${[...Array(n)].map((_, i) => `<tr><td>${i + 1}</td><td>${A[i] ? esc(A[i]) : ""}</td>${"<td></td>".repeat(dias)}<td></td></tr>`).join("")}</tbody></table></section>`;
  const el = d.firstElementChild, dest = h.querySelector(".cu-maestro") || h; dest.appendChild(el);
  /* quita renglones en blanco hasta que todo quepa en la hoja (los de alumnos se quedan aunque pase a otra hoja) */
  const tb = el.querySelector("tbody"); while (cabe && !cabe() && tb.rows.length > A.length) tb.deleteRow(-1); if (!tb.rows.length) el.remove(); }
function cuRelleno(tipo, disp, c, n) { const gr = c.grado || 3, R = c.r || {}, nom = esc(R.nombre || "tu amigo"), caja = (et, t, cuerpo) => `<section class="cu-act cu-rel"><div class="cu-ah"><span class="cu-et cu-sin">${et}</span><b>${t}</b></div>${cuerpo}</section>`;
  if (tipo === "carita") { const car = [["Feliz", "M30 58q14 12 28 0"], ["Tranquilo", "M32 60h24"], ["Triste", "M30 64q14-12 28 0"], ["Preocupado", "M30 62q7-6 14 0t14 0"]];
    return caja("Para mí", "¿Cómo te sentiste hoy? Colorea tu carita", `<div class="cu-2c" style="text-align:center">${car.map(([t, b]) => `<div style="min-width:0"><svg viewBox="0 0 88 88" width="78" height="78" aria-hidden="true"><circle cx="44" cy="44" r="38" fill="#fff" stroke="#444" stroke-width="2.5"/><circle cx="31" cy="36" r="4" fill="#444"/><circle cx="57" cy="36" r="4" fill="#444"/><path d="${b}" fill="none" stroke="#444" stroke-width="3" stroke-linecap="round"/></svg><br>${t}</div>`).join("")}</div>`); }
  if (tipo === "retos") { const filas = Math.max(1, Math.min(3, Math.floor((disp - 52) / 30))), ops = [...Array(filas * 4)].map(() => cuOp(gr).t);
    return caja("Reto rápido", "Resuelve en tu mente y escribe el resultado", `<div class="cu-rap">${ops.map(o => `<div>${esc(o)} = <i></i></div>`).join("")}</div>`); }
  if (tipo === "gotas") { const ll = (c.motivo || "lluvia") === "lluvia", k = cuEntre(6, gr <= 2 ? 12 : 18); let g = ""; for (let i = 0; i < k; i++) { const x = 20 + (i % 9) * 72 + cuR(20), y = 14 + Math.floor(i / 9) * 44 + cuR(14); g += ll ? `<path d="M${x} ${y}q-11 18 0 22q11-4 0-22z" fill="#fff" stroke="#185FA5" stroke-width="2"/>` : `<path d="M${x} ${y}l3.5 7.5 8 1-6 5.5 1.6 8-7.1-4-7.1 4 1.6-8-6-5.5 8-1z" fill="#fff" stroke="#B7791F" stroke-width="2"/>`; }
    return caja("Cuento", ll ? "¿Cuántas gotas hay? Coloréalas de azul" : "¿Cuántas estrellas hay? Coloréalas de amarillo", `<div class="cu-c"><svg viewBox="0 0 680 ${k > 9 ? 100 : 56}" width="100%" aria-hidden="true">${g}</svg></div><p class="cu-q">Hay ______ ${ll ? "gotas" : "estrellas"}.</p>`); }
  if (tipo === "colorea") { const h = Math.max(150, Math.min(disp - 60, 340));
    return caja("Para colorear", `Colorea a ${nom} con los colores que tú quieras`, `<div class="cu-c cu-bn">${cuMascota(R.mascota, Math.round(h * 1.2))}</div>`); }
  if (tipo === "letra") { const l = Math.max(1, Math.min(4, Math.floor((disp - 58) / 27)));
    return caja("Mi mejor letra", "Escribe tu nombre completo y una oración sobre " + ((c.motivo || "lluvia") === "lluvia" ? "la lluvia" : "lo que hiciste hoy"), cuLn(l)); }
  const ll = (c.motivo || "lluvia") === "lluvia", temas = [ll ? "Dibuja a tu familia en un día de lluvia" : "Dibuja a tu familia en casa", "Dibuja lo que más te gustó de hoy", `Inventa un amigo para ${nom} y dibújalo`, ll ? "Dibuja cómo se ve tu comunidad cuando llueve" : "Dibuja tu lugar favorito de tu comunidad"], h = Math.max(70, Math.min(disp - 60, 420));
  return caja("Dibujo libre", temas[n % temas.length], `<div class="cu-dib" style="height:${h}px"></div>`); }
const CU_REL = [["retos", 85], ["gotas", 130], ["colorea", 220], ["letra", 95], ["dibujo", 140]];
function cuPaginar(html, c) { const caja = document.createElement("div"); caja.className = "cu-doc"; caja.style.cssText = `position:absolute;left:-20000px;top:0;width:${CU_HOJA.w}px`; cuCSS(); caja.innerHTML = html; document.body.appendChild(caja);
  const out = document.createElement("div"); caja.appendChild(out); let k = 0;
  const hoja = () => { const h = document.createElement("div"); h.className = "cu-hoja"; out.appendChild(h); return h; }, usado = h => { const t = h.getBoundingClientRect().top; let m = 0; [...h.children].forEach(x => { m = Math.max(m, x.getBoundingClientRect().bottom - t); }); return m + 12; }, pasa = h => usado(h) > CU_HOJA.h;
  const llenar = (h, antes, fin) => { if (fin && CU_HOJA.h - usado(h) >= 150) { const d = document.createElement("div"); d.innerHTML = cuRelleno("carita", 0, c, 0); const el = d.firstElementChild; h.insertBefore(el, antes || null); if (pasa(h)) el.remove(); }
    for (let vuelta = 0; vuelta < 12; vuelta++) { const resto = CU_HOJA.h - usado(h); let puso = false;
    for (let j = 0; j < CU_REL.length && !puso; j++) { const [t, min] = CU_REL[(k + j) % CU_REL.length]; if (resto < min) continue;
      const d = document.createElement("div"); d.innerHTML = cuRelleno(t, resto, c, k + j); const el = d.firstElementChild; h.insertBefore(el, antes || null);
      if (pasa(h)) el.remove(); else { puso = true; k += j + 1; } }
    if (!puso) break; } };
  /* acomoda un día en hojas; «apretar» reduce un poco letra y espacios para ahorrar una hoja */
  const ponDia = (pag, apretar) => { const bloques = [...pag.children], dia = (pag.querySelector(".cu-dia") || {}).textContent || "", hs = [];
    const nueva = () => { const h = hoja(); if (apretar) h.classList.add("cu-apretada"); hs.push(h); return h; }; let h = nueva();
    bloques.forEach(b => { const el = b.cloneNode(true); h.appendChild(el);
      if (pasa(h) && h.children.length > 1) { el.remove(); h = nueva(); if (dia) { const s = document.createElement("div"); s.className = "cu-sigue"; s.textContent = dia + " · continúa"; h.appendChild(s); } h.appendChild(el); } });
    return { hs, dia }; };
  /* ¿la última hoja del día quedó con muy poco (un párrafo suelto)? */
  const sobra = r => r.hs.length > 1 && usado(r.hs[r.hs.length - 1]) < CU_HOJA.h * 0.4;
  [...caja.querySelectorAll(":scope > .cu-pag")].forEach(pag => { if (pag.classList.contains("cu-maestro")) { const h = hoja(); h.classList.add("cu-libre"); h.appendChild(pag.cloneNode(true)); cuControl(h, c, CU_HOJA.h - usado(h), () => !pasa(h)); return; }
    let r = ponDia(pag, false);
    if (sobra(r)) { const r2 = ponDia(pag, true);
      if (r2.hs.length < r.hs.length) { r.hs.forEach(x => x.remove()); r = r2; } else r2.hs.forEach(x => x.remove()); }
    /* lo que sobre en cada hoja se llena con actividades, para no desperdiciar papel */
    r.hs.forEach((h, i) => { if (i < r.hs.length - 1) llenar(h); else llenar(h, h.querySelector(":scope > .cu-ins"), !!r.dia); }); });
  const r = out.innerHTML; caja.remove(); return r; }
