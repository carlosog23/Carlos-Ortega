/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Ohtli. Motor: prepara reactivos, guarda el avance y arma simulacros. */
"use strict";
const mezcla = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const huella = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
/* Las columnas y los pasos se vuelven a rotular para que la respuesta no siga un patrón */
function rotular(q) {
  if (q.f !== "r" && q.f !== "or") return q;
  const re = q.f === "r" ? /^([a-e])\) (.*)$/ : /^(\d)\. (.*)$/, ls = q.p.split("\n"), ix = ls.map((l, i) => re.test(l) ? i : -1).filter(i => i >= 0);
  const de = ix.map(i => ls[i].match(re)[1]), tx = ix.map(i => ls[i].match(re)[2]), m = {}; let a, z = huella(q.p);
  const seguida = () => { const c = q.f === "or" ? q.o[0].split(", ").map(n => a[de.indexOf(n)]) : [...q.o[0].matchAll(/\d([a-e])/g)].map(k => a[de.indexOf(k[1])]); return c.every((n, i) => !i || n > c[i - 1]); };
  do a = mezcla(de, azar(z++)); while (seguida());
  de.forEach((d, i) => m[d] = a[i]);
  de.forEach((d, i) => { const k = a.indexOf(d); ls[ix[i]] = q.f === "r" ? `${d}) ${tx[k]}` : `${d}. ${tx[k]}`; });
  q.p = ls.join("\n");
  q.o = q.o.map(o => q.f === "r" ? o.replace(/(\d)([a-e])/g, (_, n, l) => n + m[l]) : o.replace(/\d/g, n => m[n]));
  if (q.f === "r") { const g = t => t.replace(/(^|[^\p{L}])([a-e])\)/gu, (_, x, l) => x + m[l] + ")"); q.e = g(q.e); q.no = q.no.map(g); }
  return q;
}
const REACTIVOS = BANCO.map(x => rotular({ id: "t" + huella(x[3]).toString(36), a: x[0], f: x[1], n: x[2], p: x[3], o: x[4], e: x[5], no: x[6], fu: x[7] }));
const porId = Object.fromEntries(REACTIVOS.map(q => [q.id, q]));
const SUB = Object.keys(TEMAS);
/* ---- Avance: se guarda en el dispositivo y, si hay cuenta, cuenta.js lo une con los demás dispositivos ---- */
const LLAVE = "ohtli-v1", DEMO = location.hash.includes("demo");
const clave = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const VACIO = () => ({ nivel: "", r: {}, t: {}, s: [], sim: null, d: {}, h: [], g: [], pt: {}, dev: clave().slice(-7) });
let E = VACIO();
try { if (!DEMO) E = Object.assign(E, JSON.parse(localStorage.getItem(LLAVE) || localStorage.getItem("temachtiani-v1") || "{}")); } catch (e) { }
/* Avance de versiones anteriores: se completa con lo que ahora se necesita para unirlo */
for (const c of [E.r, E.t]) for (const k in c) if (c[k].length < 5) c[k][4] = 0;
for (const f in E.d) if (typeof E.d[f] === "number") E.d[f] = { [E.dev]: E.d[f] };
for (const l of [E.s, E.g]) for (const x of l) if (!x.i) { x.i = clave(); x.t = 0; const [a, m, d] = x.d.split("-").map(Number); x.t = new Date(a, m - 1, d, 12).getTime(); }
for (const k of ["nivel", "nom"]) if (E[k] && !E.pt[k]) E.pt[k] = 1;
const escribir = () => { if (!DEMO) try { localStorage.setItem(LLAVE, JSON.stringify(E)); } catch (e) { } };
escribir();
/* Las preferencias (nivel, nombre, simulacro en curso) llevan la hora en que cambiaron */
let antes = JSON.stringify([E.nivel, E.nom, E.sim]);
const guardar = () => { const n = JSON.stringify([E.nivel, E.nom, E.sim]); if (n !== antes) { const v = JSON.parse(antes); [E.nivel, E.nom, E.sim].forEach((x, i) => { if (JSON.stringify(x ?? null) !== JSON.stringify(v[i] ?? null)) E.pt[["nivel", "nom", "sim"][i]] = Date.now(); }); antes = n; } escribir(); if (typeof alGuardar === "function") alGuardar(); };
const hoy = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
const DIA = 864e5, ESPERA = [0, 1, 3, 7, 16, 35];
/* r[id] = [aciertos seguidos, veces vista, próxima fecha, última correcta, cuándo] */
function anotar(id, ok, caja = E.r) { const x = caja[id] || [0, 0, 0, 0]; x[0] = ok ? Math.min(x[0] + 1, 5) : 0; x[1]++; x[2] = Date.now() + (ok ? ESPERA[x[0]] * DIA - 4 * 36e5 : 0); x[3] = ok ? 1 : 0; x[4] = Date.now(); caja[id] = x; const d = E.d[hoy()] = E.d[hoy()] || {}; d[E.dev] = (d[E.dev] || 0) + 1; guardar(); }
/* Una sesión de práctica (k = p) o de tarjetas (k = t) en el historial; se actualiza con cada respuesta */
function sesion(o, k, a, ok) { if (!o.h) { o.h = { i: clave(), t: Date.now(), d: hoy(), k, n: 0, ok: 0, m: 0 }; if (a) o.h.a = a; E.h.push(o.h); } let h = E.h.find(x => x.i === o.h.i); if (!h) E.h.push(h = o.h); h.n++; if (ok) h.ok++; h.m = Math.round((Date.now() - h.t) / 6e4); o.h = h; }
const delNivel = () => REACTIVOS.filter(q => !q.n || q.n === E.nivel);
const errores = () => delNivel().filter(q => E.r[q.id] && !E.r[q.id][3]);
const porRepasar = () => delNivel().filter(q => E.r[q.id] && E.r[q.id][3] && E.r[q.id][0] < 5 && E.r[q.id][2] <= Date.now());
const dominio = a => { const l = delNivel().filter(q => q.a === a); return { n: l.length, v: l.filter(q => E.r[q.id]).length, ok: l.filter(q => E.r[q.id] && E.r[q.id][3]).length, dos: l.filter(q => E.r[q.id] && E.r[q.id][0] >= 2).length }; };
/* Escoge reactivos: primero los nuevos, luego los que llevan más tiempo sin verse */
function escoger(l, n) { return mezcla(l).sort((x, y) => (E.r[x.id] ? 1 : 0) - (E.r[y.id] ? 1 : 0) || (E.r[x.id] ? E.r[x.id][2] - E.r[y.id][2] : 0)).slice(0, n); }
const siguiente = () => { const l = []; for (const q of [...errores(), ...porRepasar()].slice(0, 4)) l.push(q); const floja = SUB.map(a => [a, dominio(a)]).sort((x, y) => x[1].dos / x[1].n - y[1].dos / y[1].n || x[1].v / x[1].n - y[1].v / y[1].n); for (const [a] of floja.slice(0, 3)) for (const q of escoger(delNivel().filter(q => q.a === a && !l.includes(q)), 4)) if (l.length < 10) l.push(q); return mezcla(l); };
const SIMS = { c: { n: 90, m: 240, t: "Completo" }, m: { n: 45, m: 120, t: "Medio" }, b: { n: 18, m: 48, t: "Breve" } };
/* Primero lo que no ha salido en simulacros anteriores; luego lo que salió hace más tiempo */
function armarSim(tipo) { const c = SIMS[tipo], ya = {}; E.s.forEach((s, i) => s.l.forEach(x => ya[x[0]] = i + 1)); const l = SUB.flatMap(a => mezcla(delNivel().filter(q => q.a === a)).sort((x, y) => (ya[x.id] || 0) - (ya[y.id] || 0)).slice(0, Math.ceil(c.n / 6))); return { tipo, ini: Date.now(), fin: Date.now() + c.m * 6e4, i: 0, l: mezcla(l).slice(0, c.n).map(q => ({ id: q.id, o: mezcla([0, 1, 2]), r: null })) }; }
function calificar(s) { const u = { n: s.l.length, ok: 0, sin: 0, a: {}, f: {} }; for (const x of s.l) { const q = porId[x.id]; if (!q) continue; const ok = x.r === 0; if (ok) u.ok++; if (x.r === null) u.sin++; for (const [k, v] of [["a", q.a], ["f", q.f]]) { u[k][v] = u[k][v] || [0, 0]; u[k][v][1]++; if (ok) u[k][v][0]++; } } return u; }
