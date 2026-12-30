/* Menos botones antes de la información (dic 2026). Se aplica sola a todas las secciones:
   · «Más opciones»: con 4 botones o más junto al título, se queda el principal y los demás van a un menú.
     Principal = el que NO lleva la clase «sec». Los botones son los mismos (se mueven, no se copian).
   · «Filtrar»: en celular, 2 listas de filtro o más se guardan tras un botón que dice qué está filtrado.
     La lista con clase «sis-ver» (qué escuela ver) siempre queda a la vista. */
const OPC = { fil: '' };
function opcAcciones(ac) {
  const h = [...ac.children].filter(e => e.matches('button,a') && !e.hidden);
  if (h.length < 4) return;
  let pr = h.filter(e => !e.classList.contains('sec'));
  if (!pr.length) pr = [h[0]];
  const re = h.filter(e => !pr.includes(e));
  if (re.length < 2) return;
  const c = document.createElement('div'); c.className = 'opc';
  c.innerHTML = '<button type="button" class="boton sec opc-b" aria-haspopup="true" aria-expanded="false" aria-controls="opc-m">Más opciones<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="opc-m" id="opc-m" hidden></div>';
  const b = c.firstChild, m = c.lastChild;
  re.forEach(e => m.append(e));
  pr.forEach(e => ac.append(e));
  ac.append(c);
  b.onclick = () => {
    const ab = m.hidden; m.hidden = !ab; b.setAttribute('aria-expanded', String(ab));
    if (!ab) return;
    m.style.left = '0'; m.style.right = 'auto';
    const r = m.getBoundingClientRect(), an = document.documentElement.clientWidth;
    if (r.right > an - 12) m.style.left = Math.max(12 - r.left, an - 12 - r.right) + 'px';
    const pie = document.querySelector('.tq-pie'), tope = innerHeight - (pie ? pie.offsetHeight : 0) - 12, sobra = r.bottom - tope;
    if (sobra > 0) scrollBy({ top: sobra, behavior: 'smooth' });   // que se vea completo, sin quedar tras la barra de abajo
    m.firstElementChild.focus({ preventScroll: true });
  };
  m.addEventListener('click', e => { if (e.target.closest('button,a')) opcCerrar(); });
}
function opcCerrar(foco) {
  const m = document.getElementById('opc-m'); if (!m || m.hidden) return;
  m.hidden = true; const b = m.previousElementSibling; b.setAttribute('aria-expanded', 'false'); if (foco) b.focus();
}
document.addEventListener('click', e => { if (!e.target.closest('.opc')) opcCerrar(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') opcCerrar(true); });

function opcFiltros(f) {
  const s = [...f.querySelectorAll(':scope > select:not(.sis-ver)')];
  if (s.length < 2 || f.closest('details')) return;   // la agenda ya trae su propio «Filtrar»
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton sec opc-f';
  const pone = () => {
    const p = s.filter(x => x.selectedIndex > 0).map(x => x.selectedOptions[0].text.trim())
      .concat([...f.querySelectorAll(':scope > label input[type=checkbox]:checked')].map(x => x.closest('label').innerText.trim()));
    const ab = OPC.fil === vista.tab;
    f.classList.toggle('fil-a', ab); b.setAttribute('aria-expanded', String(ab)); b.classList.toggle('on', !!p.length);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>${ab ? 'Cerrar los filtros' : p.length ? 'Filtrado: ' + esc(p.join(' · ')) : 'Filtrar'}</span>`;
  };
  b.onclick = () => { OPC.fil = OPC.fil === vista.tab ? '' : vista.tab; pone(); };
  f.addEventListener('change', () => setTimeout(pone));
  const v = f.querySelector(':scope > .sis-ver');
  v ? v.after(b) : f.prepend(b);
  f.classList.add('fil-c'); pone();
}
function opcArregla() {
  const v = document.getElementById('vista'); if (!v) return;
  v.querySelectorAll('.titulo-vista .acciones:not([data-opc])').forEach(a => { a.dataset.opc = '1'; opcAcciones(a); });
  v.querySelectorAll('.filtros:not([data-opc])').forEach(f => { f.dataset.opc = '1'; opcFiltros(f); });
}
document.addEventListener('DOMContentLoaded', () => { new MutationObserver(opcArregla).observe(document.getElementById('app'), { childList: true, subtree: true }); opcArregla(); });
