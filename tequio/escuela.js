/* Tequio · Imagen de la escuela (dic 2026)
   A la dirección (y a su subdirección y ATP de escuela) Tequio se le muestra con los colores y el escudo de su escuela, junto a ISEP y la Zona 050.
   La Supervisión, la Mesa Técnica y las otras zonas ven la imagen de siempre. Se quita en el menú, abajo: «Imagen» → «Tequio».
   Los colores están en img/escuelas/colores.js (los comparte con Tlamatini Aula). Solo cambian los de marca: el verde, el ámbar y el rojo de los avisos
   conservan su significado, y los documentos (.hoja) no se tocan. Muestra: #demo&escuela=02DPR0210Z */
const skDemo = () => { try { return sessionStorage.getItem('tequio-skin') || ''; } catch (e) { return ''; } };
const skQuiere = () => { try { return localStorage.getItem('tequio.imagen') !== 'tequio'; } catch (e) { return true; } };
/* la escuela cuya imagen corresponde, aunque la tenga quitada; '' = no aplica */
function skDe() { if (!S || !cfg || !esDirector()) return ''; const c = String(cfg.demo ? skDemo() : miCct()).toUpperCase(); return SKIN[c] ? c : ''; }
const skCct = () => skQuiere() ? skDe() : '';
const skLogo = c => `img/escuelas/${c}.webp`, skNom = c => 'Escuela Primaria ' + SKIN[c][0];
function skCss(cct) {
  const [, c, a] = SKIN[cct], W = '#ffffff', K = '#000000', osc = skMix(c, K, .2), claro = skMix(c, W, .74), D = 'html[data-skin][data-diseno="anil"]';
  const gre = (f, t) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='18'%3E%3Cpath d='M0 15h6V9h6V3h6v6h-3v3h9V3h6v6h6' fill='none' stroke='%23${t.slice(1)}' stroke-width='2.4'/%3E%3C/svg%3E") repeat-x 0 0 ${f}`;
  return `html[data-skin],${D}{--indigo:${c};--indigo-d:${osc};--anil-campo:${osc};--sk-c:${c};--sk-o:${osc};--sk-a:${a};--sk-s:${skMix(c, W, .9)}}
html[data-skin] .hoja{--indigo:#24427A;--indigo-d:#1F3A6B}
html[data-skin] .barra,${D} .barra{background:${osc};border-bottom:4px solid ${a}}${D} .barra::after{display:none}
html[data-skin] .barra .yo,html[data-skin] .marca small,${D} .barra .yo,${D} .marca small,${D} .barra-ico button{color:${skMix(c, W, .84)}}
html[data-skin] .chip.indigo,${D} .chip.indigo{background:${skMix(c, W, .88)}}
html[data-skin] .lat-c[aria-current="true"]{background:var(--sk-s);color:${c};box-shadow:inset 4px 0 0 ${a}}html[data-skin] .lat-c[aria-current="true"] svg{color:${c}}
html[data-skin] .lat-sub button[aria-current="true"]{background:var(--sk-s);color:${c};border-left-color:${a}}
${D} .lateral{scrollbar-color:${claro} transparent}${D} .lat-c svg,${D} .lat-c .cv,${D} .disenos-t{color:${claro}}${D} .lat-sub button,${D} .disenos button{color:${skMix(c, W, .8)}}
${D} .lat-c[aria-current="true"],${D} .lat-sub button[aria-current="true"],${D} .disenos button[aria-pressed="true"]{background:#fff;color:${c};box-shadow:none}
${D} h1,${D} h2,${D} h3{color:${osc}}
${D} .lat-c[aria-current="true"] svg{color:${c}}
html[data-skin] .tq-pie button[aria-current],${D} .tq-pie button[aria-current]{background:var(--sk-s);color:${c}}html[data-skin] .tq-pie button[aria-current] svg,${D} .tq-pie button[aria-current] svg{color:${c}}
html[data-skin] .membrete{border-top-color:${a}}html[data-skin] .mb-e{color:${c};border-top-color:${a}}
.sk-gre{background:${gre(a, c)}}`;
}
/* Portada del Inicio (la pide inicio.js): escudo, escuela, saludo y avance */
function skPortada(c, saludo, atp, a) {
  const cct = skCct(); if (!cct) return '';
  const quien = esEquipo() ? S.yo.nombre + (S.yo.cargo ? ' · ' + S.yo.cargo : '') : c.nombre ? conMtro(c.nombre) + ' · ' + mbCargo(c) : '';
  return `<section class="sk-por"><div class="sk-id"><span class="sk-med"><img src="${skLogo(cct)}" alt="Escudo de la escuela ${esc(SKIN[cct][0])}"></span>
    <div class="sk-n"><b>${esc(skNom(cct))}</b><small>C.C.T. ${cct}</small></div>
    <span class="sk-sup"><img src="img/isep.png" alt="ISEP"><img src="img/zona050-menu.webp" alt="Supervisión Escolar Zona 050"></span></div>
    <div class="sk-sal"><div><h1>${saludo}</h1><p>${esc(quien)}${atp ? `${quien ? '<br>' : ''}Su ATP: ${esc(nombreCorto(atp.nombre))}` : ''}</p></div>
    ${a ? `<button class="sk-av" data-iir="acuerdos" aria-label="Avance de su escuela: ${a.pct} por ciento a la fecha. Ver el detalle"><b>${a.pct}%</b><span>avance<br>a la fecha</span></button>` : ''}</div><div class="sk-gre"></div></section>`;
}
function skQuitar() { delete document.documentElement.dataset.skin; const s = document.getElementById('skT'); if (s) s.remove(); try { localStorage.removeItem('tequio.skin'); } catch (e) {} }
function skAntes() {
  const cct = skCct(), m = document.querySelector('meta[name=theme-color]');
  if (!cct) { skQuitar(); if (m) m.content = document.documentElement.dataset.diseno === 'anil' ? '#0D2266' : '#1F3A6B'; return; }
  if (cfg.demo) { const c = escuelaDe(miCct()); if (c) c.escuela = SKIN[cct][0]; }
  const css = skCss(cct); let s = document.getElementById('skT');
  if (!s) { s = document.createElement('style'); s.id = 'skT'; document.head.append(s); } if (s.textContent !== css) s.textContent = css;
  document.documentElement.dataset.skin = cct; if (m) m.content = skMix(SKIN[cct][1], '#000000', .2);
  try { if (!cfg.demo) localStorage.setItem('tequio.skin', css); } catch (e) {}
}
function skDespues() {
  const de = skDe(), cct = skCct(), d = document.querySelector('.lateral .disenos'); if (!de) return;
  if (d && !document.getElementById('sk-op')) { d.insertAdjacentHTML('afterend', `<p class="disenos-t">Imagen</p><div class="disenos" id="sk-op" role="group" aria-label="Imagen de Tequio"><button type="button" data-ski="esc" aria-pressed="${!!cct}">Mi escuela</button><button type="button" data-ski="tequio" aria-pressed="${!cct}">Tequio</button></div>`);
    document.querySelectorAll('#sk-op button').forEach(b => b.onclick = () => { try { b.dataset.ski === 'tequio' ? localStorage.setItem('tequio.imagen', 'tequio') : localStorage.removeItem('tequio.imagen'); } catch (e) {} pintar(); }); }
  if (!cct) return;
  const marca = document.querySelector('.barra .marca'), pie = document.querySelector('.marco .pie');
  if (marca && !document.querySelector('.barra .sk-m')) marca.insertAdjacentHTML('afterend', `<span class="sk-m"><img src="${skLogo(cct)}" alt=""></span>`);
  if (cfg.demo) { const l = document.querySelector('.lateral .mb-l'), z = document.querySelector('.lateral .mb-z'), k = document.querySelector('.lateral .mb-c'); if (l) l.innerHTML = `<img src="img/zona050-menu.webp" alt=""><img src="${skLogo(cct)}" alt="">`; if (z) z.textContent = 'Supervisión Escolar Zona No. 050'; if (k) k.textContent = 'C.C.T. ' + cct; }
  if (pie && !document.querySelector('.sk-pie')) pie.insertAdjacentHTML('beforebegin', `<div class="sk-pie"><span><img src="${skLogo(cct)}" alt=""></span><div><b>${esc(skNom(cct))}</b><small>Supervisión Escolar Zona No. 050 · Primaria Federalizada · ISEP</small></div><span><img src="img/isep.png" alt="ISEP"></span><span><img src="img/zona050-menu.webp" alt="Zona Escolar 050"></span></div>`);
}
(() => { const s = document.createElement('style'); s.textContent = `
.sk-por{background:linear-gradient(120deg,var(--sk-o),var(--sk-c));color:#fff;border-radius:18px;overflow:hidden;margin:0 0 16px;box-shadow:var(--sombra)}
.sk-id{display:flex;align-items:center;gap:18px;padding:20px 22px 0}.sk-med{position:relative;flex:none;width:104px;height:104px;border-radius:22px;background:#fff;box-shadow:0 0 0 3px var(--sk-a)}.sk-med img{position:absolute;inset:8px;width:calc(100% - 16px);height:calc(100% - 16px);object-fit:contain}
.sk-n{flex:1;min-width:0}.sk-n b{display:block;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:25px;line-height:1.15;text-wrap:balance}.sk-n small{display:block;font-size:15px;margin-top:4px}
.sk-sup{flex:none;display:flex;gap:12px;align-items:center;background:#fff;border-radius:16px;padding:8px 12px}.sk-sup img{height:52px;width:auto;display:block}
.sk-sal{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;padding:14px 22px 18px}.sk-sal h1,html[data-skin][data-diseno="anil"] .sk-sal h1{color:#fff;margin:0;font-size:30px;line-height:1.1}.sk-sal p{margin:5px 0 0;font-size:15px;line-height:1.4}
.sk-av{flex:none;display:flex;align-items:center;gap:9px;border:0;background:#fff;color:#3F4657;border-radius:14px;padding:9px 15px;min-height:52px;font:inherit;font-size:14px;line-height:1.2;text-align:left;cursor:pointer}.sk-av b{font-family:Fraunces,Georgia,serif;font-size:26px;color:var(--sk-c)}.sk-av:focus-visible{outline:3px solid var(--sk-a);outline-offset:3px}
.sk-gre{height:18px}
.sk-m{flex:none;width:42px;height:42px;border-radius:11px;background:#fff;position:relative;display:none}.sk-m img{position:absolute;inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);object-fit:contain}@media(max-width:1099px){.sk-m{display:block}}
.sk-pie{display:flex;align-items:center;gap:14px;max-width:760px;margin:22px auto 12px;padding:12px 16px;border:1px solid var(--borde);border-top:3px solid var(--sk-c);border-radius:14px;background:#fff;color:#1E2A40}.sk-pie span{flex:none}.sk-pie img{height:46px;max-width:62px;object-fit:contain;display:block}.sk-pie div{flex:1;min-width:0}.sk-pie b,.sk-pie small{display:block}.sk-pie b{font-size:16.5px;line-height:1.2}.sk-pie small{font-size:13.5px;color:#55503F;line-height:1.3;margin-top:2px}
@media(max-width:620px){.sk-id{gap:12px;padding:14px 14px 0}.sk-med{width:76px;height:76px;border-radius:18px}.sk-med img{inset:6px;width:calc(100% - 12px);height:calc(100% - 12px)}.sk-n b{font-size:19px}.sk-n small{font-size:14px}.sk-sup{padding:5px;border-radius:12px}.sk-sup img{height:40px}.sk-sup img:first-child{display:none}.sk-sal{padding:12px 14px 14px;gap:10px}.sk-sal h1,html[data-skin][data-diseno="anil"] .sk-sal h1{font-size:25px}.sk-av{padding:7px 11px;gap:7px}.sk-av b{font-size:22px}.sk-pie{margin:18px 12px 10px;gap:9px;padding:10px}.sk-pie img{height:38px;max-width:44px}.sk-pie b{font-size:15.5px}}
@media(max-width:370px){.sk-m{width:34px;height:34px}}
@media print{.sk-por,.sk-pie,.sk-m{display:none!important}}`; document.head.append(s); })();
const _skP = pintar; pintar = function () { try { skAntes(); } catch (e) { console.error('Imagen de la escuela', e); } const r = _skP.apply(this, arguments); try { skDespues(); } catch (e) { console.error('Imagen de la escuela', e); } return r; };
const _skE = portada; portada = function () { skQuitar(); return _skE.apply(this, arguments); };
if (S && document.getElementById('vista')) { if (skCct() && !document.querySelector('#velo')) pintar(); } else if (!cfg) skQuitar();
