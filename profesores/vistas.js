/* Recuerda en este dispositivo qué notas ya se vieron. Una nota cuenta como vista al estar en pantalla un momento o al abrirla;
   pasa al historial la siguiente vez que se abre la página, para que nada se mueva mientras se lee. */
window.Vistas = function (llave) {
  "use strict";
  let l = [];
  try { l = JSON.parse(localStorage.getItem(llave) || "[]"); if (!Array.isArray(l)) l = []; } catch (e) {}
  const todas = new Set(l);
  let antes = new Set(l);
  const guardar = () => { try { localStorage.setItem(llave, JSON.stringify([...todas].slice(-1500))); } catch (e) {} };
  const marcar = id => { if (id && !todas.has(id)) { todas.add(id); guardar(); } };
  const espera = new Map();
  const ojo = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    clearTimeout(espera.get(e.target)); espera.delete(e.target);
    if (e.isIntersecting) espera.set(e.target, setTimeout(() => { if (e.target.isConnected && !document.hidden) { marcar(e.target.dataset.id); ojo.unobserve(e.target); } }, 1200));
  }), { threshold: .5 }) : null;
  return {
    vista: id => antes.has(id),
    primera: () => !antes.size,
    marcar,
    marcarTodas: ids => { ids.forEach(i => todas.add(i)); guardar(); antes = new Set(todas); },
    olvidar: id => { todas.delete(id); antes.delete(id); guardar(); },
    corte: () => { antes = new Set(todas); },
    observar: caja => { if (!ojo) return; ojo.disconnect(); espera.forEach(clearTimeout); espera.clear(); caja.querySelectorAll("[data-id]").forEach(x => ojo.observe(x)); }
  };
};
