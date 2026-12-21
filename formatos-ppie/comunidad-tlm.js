/* Tlamatini · Comunidad: pedir ayuda a la Supervisión, chat de la zona y compañeros en línea (../comunidad/comunidad.js).
   Entrar al chat es voluntario; pedir ayuda no obliga a entrar ni a aparecer en línea. Solo personal de la Zona 050 con su enlace personal.
   La elección es la misma que en Tlamatini Aula: se guarda en este dispositivo para las dos apps. */
(function () {
  'use strict';
  const app = document.getElementById('app'); if (!app || !window.Comunidad) return;
  const lee = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const tok = () => { const t = lee('tlp-token'); return typeof t === 'string' ? t : ''; };
  let listo = false, activo = DEMO, espera = 0;
  const nombre = () => (typeof perfil === 'object' && perfil && perfil.minombre) || '';
  const donde = () => 'Tlamatini, ' + ((app.querySelector('.top h2,.t3-top h2') || {}).textContent || 'Inicio').trim().slice(0, 50);
  async function pide(accion) {
    const s = (typeof tqiServidor === 'function' && tqiServidor()) || null; if (!s) throw new Error('Revise su internet y vuelva a intentar.');
    const r = await fetch(s.s, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ k: s.k || '', accion, datos: { tok: tok() } }) }).catch(() => { throw new Error('No se pudo conectar. Revise su internet.'); });
    const j = await r.json(); if (!j.ok) throw new Error(j.mensaje || 'El servidor no respondió.'); return j;
  }
  function iniciar() { if (listo) return; listo = true;
    Comunidad.iniciar({ app: 'tlamatini', donde, pedir: () => DEMO ? Promise.resolve(Comunidad.demo({ uid: 'yoyoyoyoyoyoyoyoyoyo', n: nombre() || 'Mtra. Ejemplo', c: 'Docente', esc: 'Benito Juárez', tq: false, ad: false, mini: '' })) : pide('comEntrar') }); }
  function poner() {
    espera = 0; if (!activo || !(DEMO || tok())) return;
    const b = app.querySelector('.t3-top-in,.top'); if (!b || b.querySelector('[data-cmu-barra]')) return;
    const h = '<span class="cmu-barra tlm-com" data-cmu-barra></span>', a = b.querySelector('#avBtn'); a ? a.insertAdjacentHTML('beforebegin', h) : b.insertAdjacentHTML('beforeend', h);
    iniciar(); Comunidad.repintar();
  }
  const st = document.createElement('style'); st.textContent = '.tlm-com{margin-left:auto}.t3-der .tlm-com{margin-left:0}@media(max-width:700px){.tlm-com .cmu-pila{display:none!important}}'; document.head.appendChild(st);
  new MutationObserver(() => { if (!espera) espera = setTimeout(poner, 60); }).observe(app, { childList: true });
  // ¿Ya está encendido el chat? Se pregunta una vez al día con el enlace personal
  const hoy = new Date().toISOString().slice(0, 10), g = lee('cmu-activo');
  if (!DEMO) { if (g && g.v) activo = true; if (tok() && !(g && g.d === hoy && g.v)) setTimeout(() => pide('perFotoMia').then(j => { activo = !!j.com; try { localStorage.setItem('cmu-activo', JSON.stringify({ d: hoy, v: activo })); } catch (e) {} poner(); }).catch(() => {}), 2500); }
  poner();
})();
