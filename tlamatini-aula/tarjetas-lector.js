/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Lector de «Tarjetas en alto»: reconoce en una imagen las tarjetas del grupo y hacia dónde las giró cada quien.
   Todo se calcula en el dispositivo, sin internet y sin IA; la imagen no se guarda ni se envía.
   La tarjeta es un cuadro de 7 × 7: orilla negra y 25 casillas. Cada número tiene un dibujo propio (difieren al menos en 8 casillas, giros incluidos),
   por eso se corrigen hasta 2 casillas mal leídas sin confundir a un alumno con otro. NO cambiar TJ_COD: ya hay tarjetas impresas. */
"use strict";
const TJ_COD = [1989823, 13673081, 32266682, 10641495, 33038005, 29327848, 31894145, 16697447, 31537125, 24382400, 12936091, 4502983, 1063820, 28709629, 29956492, 8384273, 22447635, 13782826, 18237804, 21512065, 5406583, 25801271, 8287593, 11621412, 15077196, 16247686, 2091554, 462215, 8202852, 7748771, 29243586, 16320853, 12280572, 10492092, 5510065, 11399939, 14174195, 14695771, 27016524, 3667501, 3834633, 7657338, 25527014, 6371080, 3692335];
const tjBits = n => Array.from({ length: 25 }, (_, i) => (TJ_COD[n - 1] >> (24 - i)) & 1);   // 1 = casilla negra, por renglones
const TjLector = (() => {
  let W = 0, H = 0, gris, integ, par, mnx, mxx, bin;
  const popc = v => { v -= (v >> 1) & 0x55555555; v = (v & 0x33333333) + ((v >> 2) & 0x33333333); return (((v + (v >> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; };
  const giraD = m => { let r = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) r = (r << 1) | ((m >> (24 - ((4 - x) * 5 + y))) & 1); return r; };
  const raiz = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  function envolvente(P) { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const L = [], U = []; for (const p of P) { while (L.length > 1 && cruz(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); } for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (U.length > 1 && cruz(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); } L.pop(); U.pop(); return L.concat(U); }
  const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; };
  /* las cuatro esquinas: la más lejana al centro, su opuesta y la más lejana de cada lado de esa diagonal */
  function esquinas(E) { let cx = 0, cy = 0; E.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= E.length; cy /= E.length; const lejos = (x, y) => E.reduce((m, p) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; return d > m[1] ? [p, d] : m; }, [E[0], -1])[0];
    const a = lejos(cx, cy), c = lejos(a[0], a[1]); let b = null, d = null, mb = 0, md = 0; for (const p of E) { const v = cruz(a, c, p); if (v > mb) { mb = v; b = p; } if (v < md) { md = v; d = p; } } if (!b || !d) return null;
    const Q = [a, d, c, b]; if (area(Q) < area(E) * .86) return null; return Q; }
  /* transforma el cuadro 0..7 en la figura vista en perspectiva */
  function homog(q) { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1; if (Math.abs(den) < 1e-6) return null;
    const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3; return (u, v) => { u /= 7; v /= 7; const w = g * u + h * v + 1; return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]; }; }
  const px = (x, y) => { if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return -1; const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * W + i; return (gris[k] * (1 - fx) + gris[k + 1] * fx) * (1 - fy) + (gris[k + W] * (1 - fx) + gris[k + W + 1] * fx) * fy; };
  const celda = (T, u, v) => { let s = 0; for (const [a, b] of [[0, 0], [-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) { const p = T(u + a, v + b), g = px(p[0], p[1]); if (g < 0) return -1; s += g; } return s / 5; };
  function decodifica(q) { const T = homog(q); if (!T) return null; const bor = [], afu = [], den = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const v = celda(T, j + .5, i + .5); if (v < 0) return null; if (i === 0 || j === 0 || i === 6 || j === 6) bor.push(v); else den.push(v); }
    for (let i = 0; i < 7; i++) for (const [u, v] of [[i + .5, -.45], [i + .5, 7.45], [-.45, i + .5], [7.45, i + .5]]) { const p = T(u, v), g = px(p[0], p[1]); if (g >= 0) afu.push(g); }
    const N = bor.slice().sort((a, b) => a - b)[12], bl = den.concat(afu).sort((a, b) => b - a), B = bl[Math.floor(bl.length * .2)]; if (B - N < 22) return null; const t = (N + B) / 2;
    if (bor.filter(v => v < t).length < 21 || afu.filter(v => v > t).length < afu.length * .55) return null;
    let m = 0; den.forEach(v => { m = (m << 1) | (v < t ? 1 : 0); });
    let mejor = null; for (let k = 0; k < 4; k++) { for (let n = 0; n < TJ_COD.length; n++) { const e = popc(m ^ TJ_COD[n]); if (e <= 2 && (!mejor || e < mejor.e)) mejor = { n: n + 1, r: k, e }; } m = giraD(m); } return mejor; }
  /* datos: RGBA del lienzo. Devuelve [{ n: número de tarjeta, r: 0 A · 1 B · 2 C · 3 D, q: esquinas }] */
  function leer(datos, w, h) { if (w !== W || h !== H) { W = w; H = h; gris = new Uint8Array(w * h); bin = new Uint8Array(w * h); integ = new Uint32Array((w + 1) * (h + 1)); }
    const T = w * h; for (let i = 0, k = 0; i < T; i++, k += 4) gris[i] = (datos[k] * 77 + datos[k + 1] * 150 + datos[k + 2] * 29) >> 8;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += gris[y * w + x]; integ[(y + 1) * (w + 1) + x + 1] = integ[y * (w + 1) + x + 1] + s; } }
    const vistos = new Map(); for (const R of [Math.max(9, Math.round(w / 90)), Math.max(16, Math.round(w / 30))]) pasada(R, vistos); return [...vistos.values()]; }
  function pasada(R, vistos) { const w = W, h = H, w1 = w + 1;
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), a = y0 * w1, b = y1 * w1; for (let x = 0; x < w; x++) { const x0 = x < R ? 0 : x - R, x1 = x + R + 1 > w ? w : x + R + 1, m = (integ[b + x1] - integ[b + x0] - integ[a + x1] + integ[a + x0]) / ((x1 - x0) * (y1 - y0)); bin[y * w + x] = gris[y * w + x] < m - 6 - m * .05 ? 1 : 0; } }
    /* zonas oscuras unidas, por tramos de cada renglón */
    const tr = []; par = []; let prev = 0, ini = 0;
    for (let y = 0; y < h; y++) { const act = tr.length; let x = 0; const f = y * w; while (x < w) { while (x < w && !bin[f + x]) x++; if (x >= w) break; const s = x; while (x < w && bin[f + x]) x++; tr.push([y, s, x - 1]); par.push(par.length); }
      let i = prev, j = act; while (i < act && j < tr.length) { const A = tr[i], B = tr[j]; if (A[2] >= B[1] && B[2] >= A[1]) { const ra = raiz(i), rb = raiz(j); if (ra !== rb) par[Math.max(ra, rb)] = Math.min(ra, rb); } if (A[2] < B[2]) i++; else j++; } prev = act; }
    const G = new Map(); for (let i = 0; i < tr.length; i++) { const r = raiz(i); let g = G.get(r); if (!g) G.set(r, g = { a: 1e9, b: -1, c: tr[i][0], d: 0, t: [] }); const [y, s, e] = tr[i]; if (s < g.a) g.a = s; if (e > g.b) g.b = e; g.d = y; g.t.push(i); }
    for (const g of G.values()) { const an = g.b - g.a + 1, al = g.d - g.c + 1; if (an < 16 || al < 16 || an > w * .95 || al > h * .98 || an > al * 3.2 || al > an * 3.2) continue;
      const m = new Map(); for (const i of g.t) { const [y, s, e] = tr[i], z = m.get(y); if (!z) m.set(y, [s, e]); else { if (s < z[0]) z[0] = s; if (e > z[1]) z[1] = e; } } const P = []; m.forEach(([s, e], y) => { P.push([s, y], [e + 1, y], [s, y + 1], [e + 1, y + 1]); });
      const E = envolvente(P), q = E.length > 3 && esquinas(E); if (!q) continue; if (area(q) < 200) continue;
      /* en el sentido del reloj y empezando por la esquina superior izquierda, según cuál lado quedó más arriba */
      let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; s += a[0] * b[1] - a[1] * b[0]; } const Q = s > 0 ? q : q.slice().reverse(); let k = 0, my = 1e9; for (let i = 0; i < 4; i++) { const yy = Q[i][1] + Q[(i + 1) % 4][1]; if (yy < my) { my = yy; k = i; } } const O = [0, 1, 2, 3].map(i => Q[(k + i) % 4]);
      const d = decodifica(O); if (d) { const v = vistos.get(d.n); if (!v || d.e < v.e) vistos.set(d.n, { n: d.n, r: d.r, e: d.e, q: O }); } } }
  return { leer };
})();
if (typeof module !== "undefined") module.exports = { TjLector, tjBits, TJ_COD };
