/* © 2026 Mtro. Carlos Gabriel Ortega Gutiérrez · Supervisión Escolar Zona 050 (ISEP), Baja California.
   Tlamatini Aula · Mi grupo por niveles (dic 2026). Solo primaria. Se carga después de perfil.js y antes de inicio2.js.
   Parte de la enseñanza según el nivel de cada alumno (no según su grado): 1) valoración breve y oral, uno por uno; 2) equipos por nivel;
   3) actividades para una parte del día; 4) otra vuelta a las seis semanas para ver el avance.
   · No es calificación. Lo que se guarda es lo que el alumno YA logra. Los textos y operaciones son propios de la app; hay tres versiones para no repetir.
   · Funciona sin internet y sin IA. Los nombres se quedan en el dispositivo; a Tlami solo le llegan cantidades (nvPerfil).
   D.nvT = [{ id, gid, aid, ar: "L"|"M", n: 1-5, f, r: vuelta, m: 1 si lo puso el docente a mano }] · D.nvC[gid] = { r: vuelta, eq: máximo de equipos } */
"use strict";
const NV_AR = { L: ["Lectura", "#1F6F8B"], M: ["Operaciones", "#6B3F7A"] };
const NV_COL = ["", "#B4472E", "#C9780B", "#8A7A12", "#2E7D4F", "#24427A"];
/* por nivel: nombre, qué ya logra, meta del equipo y actividades [nombre, cómo se hace, "d" con su docente | "s" pueden hacerla solos] */
const NV = {
  L: [null,
    ["Primeras letras", "Está empezando a reconocer las letras.", "Reconocer las letras y su sonido, empezando por las de su nombre.", [
      ["Mi nombre en letras", "Cada quien arma su nombre con letras de papel. Digan el sonido de cada una y busquen esa letra en el salón.", "d"],
      ["Cuento con el dedo", "Lea en voz alta un cuento corto señalando cada palabra. Deténgase en las que empiezan con la letra del día.", "d"],
      ["Lotería de letras", "Un alumno canta la letra y dice su sonido; los demás la tapan con semillas o tapitas.", "s"],
      ["Caza de letras", "En una revista o empaque, encierran la letra del día y dibujan algo que empiece con ella.", "s"]]],
    ["Letras y sílabas", "Reconoce letras y su sonido, pero aún no lee palabras completas.", "Unir sonidos para leer palabras cortas.", [
      ["Tabla de sílabas", "Lean juntos una tabla de sílabas en distinto orden. Con dos sílabas formen palabras y digan si existen.", "d"],
      ["Una letra lo cambia", "Escriba «pato». Cambien una letra: gato, rato, pata. Lean cada palabra nueva.", "d"],
      ["Rompecabezas de sílabas", "En parejas, unen tarjetas de sílabas para formar el nombre de un dibujo.", "s"],
      ["Palabra y dibujo", "Unen la palabra con su dibujo y la copian leyéndola en voz alta.", "s"]]],
    ["Palabras", "Lee palabras sueltas, pero le cuesta un texto corto.", "Leer oraciones completas y decir de qué hablan.", [
      ["Lectura en eco", "Usted lee una oración y ellos la repiten siguiendo el texto con el dedo. Después la leen solos.", "d"],
      ["Oración revuelta", "Escriba una oración en tiras, una palabra en cada una. La ordenan, la leen y explican qué dice.", "d"],
      ["Lectura en parejas", "Uno lee una oración y el otro la siguiente. Al final dibujan lo que pasó.", "s"],
      ["¿Es cierto?", "Leen oraciones breves sobre el salón y ponen «sí» o «no».", "s"]]],
    ["Párrafos", "Lee un párrafo corto; falta que lea y comprenda un texto más largo.", "Leer un texto completo, contarlo con sus palabras y explicar por qué pasan las cosas.", [
      ["Leer y detenerse", "Lean un cuento por partes. En cada pausa pregunte: ¿qué pasó?, ¿qué creen que siga?, ¿por qué?", "d"],
      ["Inicio, después y final", "Cuentan lo leído en tres momentos y lo anotan con una oración cada uno.", "d"],
      ["Preguntas entre compañeros", "Cada quien escribe dos preguntas del texto y se las contesta otro compañero buscando la respuesta.", "s"],
      ["Otro final", "Cambian el final del cuento y lo leen al equipo.", "s"]]],
    ["Textos con comprensión", "Lee un texto y explica lo que entendió.", "Leer textos distintos, comparar ideas y opinar con razones.", [
      ["Dos textos, un tema", "Leen una noticia y un texto informativo del mismo tema. Comentan en qué coinciden y en qué no.", "d"],
      ["Club de lectura", "Eligen un libro de la biblioteca del aula y anotan la idea principal y su opinión con una razón.", "s"],
      ["Reportero del salón", "Preparan preguntas, entrevistan a alguien y escriben la nota.", "s"],
      ["Leer para los demás", "Preparan una lectura en voz alta para los más pequeños. Es un apoyo para ellos, no un sustituto de usted.", "s"]]]],
  M: [null,
    ["Primeros números", "Está aprendiendo a leer y contar números pequeños.", "Contar objetos y leer números, primero hasta 20 y después hasta 99.", [
      ["Contar y agrupar", "Cuentan semillas o tapitas y hacen montones de diez. Digan cuántos dieces y cuántos sueltos.", "d"],
      ["El número escondido", "En una tira del 1 al 20 tape un número. Dicen cuál falta y cómo lo supieron.", "d"],
      ["Tienda de tapitas", "Un compañero pide cierta cantidad y otro la entrega contando en voz alta.", "s"],
      ["Tarjeta y cantidad", "Unen cada número con la tarjeta que tiene esa cantidad de puntos.", "s"]]],
    ["Números de dos cifras", "Lee números hasta el 99, pero aún no suma y resta con seguridad.", "Sumar y restar con material y después por escrito.", [
      ["Juntar y quitar con dieces", "Con atados de diez palitos y palitos sueltos resuelven sumas y restas. Cambien diez sueltos por un atado.", "d"],
      ["Saltos en la recta", "Dibujen una recta numérica y resuelvan sumas y restas con saltos de diez y de uno.", "d"],
      ["La tiendita", "Compran con precios menores a 50 y calculan cuánto pagan y cuánto les sobra.", "s"],
      ["Llegar a 100", "Por turnos lanzan dos dados y suman. Gana quien llegue más cerca de 100 sin pasarse.", "s"]]],
    ["Suma y resta", "Suma y resta con números de dos cifras.", "Entender la multiplicación como grupos iguales y resolver con ella.", [
      ["Grupos iguales", "Formen 4 grupos de 6 tapitas. Escriban la suma repetida y después la multiplicación.", "d"],
      ["Rectángulos en cuadrícula", "Dibujan un rectángulo de 3 por 12, lo parten en 3 × 10 y 3 × 2, y suman las partes.", "d"],
      ["Memorama de multiplicar", "Unen la operación con su dibujo de grupos iguales y con el resultado.", "s"],
      ["Invento el problema", "Cada quien escribe un problema de grupos iguales y otro compañero lo resuelve.", "s"]]],
    ["Multiplicación", "Multiplica por una cifra.", "Repartir en partes iguales y usar la división.", [
      ["Repartir y comprobar", "Repartan 48 semillas entre 4. Escriban la división y compruébenla multiplicando.", "d"],
      ["¿Qué hago con lo que sobra?", "Resuelvan problemas en los que sobra algo y decidan qué significa ese sobrante.", "d"],
      ["Familias de operaciones", "Con 6, 7 y 42 escriben dos multiplicaciones y dos divisiones. Inventan otras familias.", "s"],
      ["Lotería de divisiones", "Un alumno canta la división y los demás tapan el resultado.", "s"]]],
    ["División", "Resuelve las cuatro operaciones básicas.", "Resolver problemas de varios pasos y explicar su camino.", [
      ["Problemas de dos pasos", "Resuelven un problema de la comunidad que use dos operaciones y explican por qué las eligieron.", "d"],
      ["Dos caminos", "Comparan dos formas de resolver el mismo problema y dicen cuál les conviene y por qué.", "s"],
      ["Presupuesto real", "Calculan materiales y costo para una actividad del grupo.", "s"],
      ["Fábrica de retos", "Escriben un reto para otro equipo, con su respuesta en una hoja aparte.", "s"]]]] };
/* material de la valoración: tres versiones propias */
const NV_MAT = [
  { let: "m a s e t", pal: ["mesa", "pato", "luna", "camino", "tomate"], par: "Lupita tiene un perro café. El perro se llama Canelo. Por la tarde juegan en el patio. Canelo corre y mueve la cola.",
    tit: "La semilla de Tomás", his: "Tomás encontró una semilla en la bolsa de su chamarra. No sabía de qué era, pero la sembró en una lata y la regó todos los días. Pasó una semana y no salía nada. Su hermana le dijo que la tirara. Tomás esperó un poco más. Una mañana vio una hojita verde entre la tierra. Corrió a despertar a su hermana para enseñársela.",
    pre: [["¿Dónde encontró Tomás la semilla?", "En la bolsa de su chamarra."], ["¿Qué le dijo su hermana que hiciera?", "Que la tirara."], ["¿Por qué crees que corrió a despertarla?", "Porque estaba contento o quería mostrarle que sí había crecido. Acepte otra idea que tenga sentido con el texto."]],
    num: [14, 27, 40, 63, 85], sr: [["37 + 25", 62], ["52 − 18", 34]], mu: [["24 × 3", 72], ["36 × 4", 144]], di: [["75 ÷ 5", 15], ["92 ÷ 4", 23]] },
  { let: "p l o i s", pal: ["sopa", "dedo", "lago", "paloma", "camisa"], par: "Mi abuelo siembra fresas. Cada mañana riega la tierra. Cuando están rojas, las cortamos juntos. Siempre me deja comer la primera.",
    tit: "Lluvia en el recreo", his: "Empezó a llover justo a la hora del recreo. Los niños miraban el patio mojado desde la ventana y se quejaban. Entonces Rosa sacó una caja con tapitas de colores y propuso inventar un juego. Cada equipo hizo sus reglas. Cuando sonó el timbre ya no llovía, pero nadie se había dado cuenta. «Ojalá mañana llueva otra vez», dijo Beto, y todos se rieron.",
    pre: [["¿Por qué no salieron al patio?", "Porque estaba lloviendo."], ["¿Qué sacó Rosa?", "Una caja con tapitas de colores."], ["¿Por qué Beto quería que lloviera otra vez?", "Porque se divirtieron con el juego. Acepte otra idea que tenga sentido con el texto."]],
    num: [19, 32, 50, 71, 96], sr: [["46 + 38", 84], ["63 − 27", 36]], mu: [["27 × 3", 81], ["43 × 5", 215]], di: [["72 ÷ 3", 24], ["90 ÷ 6", 15]] },
  { let: "n u r d m", pal: ["rama", "pila", "nube", "semana", "cometa"], par: "El mar está tranquilo hoy. Las gaviotas vuelan sobre las olas. Mi papá sale en su lancha. Nosotros lo saludamos desde la playa.",
    tit: "El perro de la tienda", his: "Don Julián tiene una tienda cerca del campo. Un día llegó un perro flaco y se acostó en la puerta. Don Julián le dio agua y un pedazo de tortilla. Al otro día el perro regresó, y también al siguiente. Una noche ladró tan fuerte que despertó a todos: una llave abierta estaba inundando la tienda. Desde entonces el perro duerme adentro, sobre una cobija.",
    pre: [["¿Qué le dio don Julián al perro?", "Agua y un pedazo de tortilla."], ["¿Por qué ladró el perro esa noche?", "Porque la tienda se estaba inundando."], ["¿Por qué ahora el perro duerme adentro?", "Porque ayudó a don Julián y él lo quiere o le está agradecido. Acepte otra idea que tenga sentido con el texto."]],
    num: [12, 35, 60, 78, 91], sr: [["58 + 26", 84], ["71 − 35", 36]], mu: [["18 × 4", 72], ["52 × 6", 312]], di: [["96 ÷ 8", 12], ["68 ÷ 4", 17]] }];
const NV_SEM = 6;   // semanas sugeridas entre una vuelta y otra

const nvAplica = g => !!g && !APP_PRE && !APP_ESP && !esSec(g) && !esPre(g);
const nvC = g => { D.nvC = D.nvC || {}; const c = D.nvC[g.id] = D.nvC[g.id] || {}; c.r = c.r || 1; c.eq = c.eq || 3; return c; };
const nvT = (g, ar, a) => (D.nvT || []).filter(x => x.gid === g.id && x.ar === ar && (!a || x.aid === a.id)).sort((x, y) => x.r - y.r || x.f.localeCompare(y.f));
const nvUlt = (g, ar, a) => nvT(g, ar, a).slice(-1)[0] || null;
const nvDeR = (g, ar, a, r) => nvT(g, ar, a).filter(x => x.r === r).slice(-1)[0] || null;
function nvPoner(g, a, ar, n, mano) { D.nvT = (D.nvT || []).filter(x => !(x.gid === g.id && x.aid === a.id && x.ar === ar && x.r === nvC(g).r)); D.nvT.push({ id: uid(), gid: g.id, aid: a.id, ar, n, f: hoy(), r: nvC(g).r, ...(mano ? { m: 1 } : {}) }); guardar(); }
const nvPl = (n, u, p) => `${n} ${n === 1 ? u : p}`;
const nvGr = (g, a) => g.grados.length > 1 && a.g ? a.g + ".°" : "";
/* equipos: se empieza con un equipo por nivel y se juntan los niveles vecinos con menos alumnos hasta llegar al máximo que puede atender */
function nvEquipos(g, ar) { let E = [1, 2, 3, 4, 5].map(n => ({ niv: [n], al: activos(g).filter(a => (nvUlt(g, ar, a) || {}).n === n) })).filter(e => e.al.length);
  while (E.length > nvC(g).eq) { let k = 0; for (let i = 1; i < E.length - 1; i++) if (E[i].al.length + E[i + 1].al.length < E[k].al.length + E[k + 1].al.length) k = i; E.splice(k, 2, { niv: E[k].niv.concat(E[k + 1].niv), al: E[k].al.concat(E[k + 1].al) }); }
  return E; }
/* con quién trabaja el docente cada día: más veces con el equipo que más lo necesita */
const nvRueda = n => ({ 1: [0, 0, 0, 0, 0], 2: [0, 1, 0, 1, 0], 3: [0, 1, 0, 2, 0], 4: [0, 1, 2, 3, 0] })[Math.min(4, n)] || [];
const NV_DIA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
/* lo que lee Tlami: solo cantidades */
function nvPerfil(g) { if (!nvAplica(g)) return ""; return ["L", "M"].map(ar => { const c = [0, 0, 0, 0, 0, 0]; activos(g).forEach(a => { const x = nvUlt(g, ar, a); if (x) c[x.n]++; }); const L = [1, 2, 3, 4, 5].filter(n => c[n]).map(n => `${c[n]} en ${NV[ar][n][0].toLowerCase()}`); return L.length ? `${NV_AR[ar][0].toLowerCase()}: ${L.join(", ")}` : ""; }).filter(Boolean).join("; "); }
/* en la demostración y la capacitación: valoraciones ficticias de dos vueltas para que se vea completo */
function nvEjemplo(g) { if (!DEMO || !nvAplica(g) || nvC(g).ej || nvT(g, "L").length || nvT(g, "M").length) return; const c = nvC(g); c.ej = 1; c.r = 2; const f1 = new Date(); f1.setDate(f1.getDate() - 44); D.nvT = D.nvT || [];
  activos(g).forEach((a, i) => { const gr = a.g || g.grados[0], pon = (ar, n, r, f) => D.nvT.push({ id: uid(), gid: g.id, aid: a.id, ar, n, f, r }); const l = Math.max(1, Math.min(4, Math.ceil(gr * .8) + [0, 1, 0, -1][i % 4])), m = Math.max(1, Math.min(4, Math.ceil(gr * .7) + [1, 0, 0, 1][i % 4]));
    pon("L", l, 1, iso(f1)); pon("M", m, 1, iso(f1)); if (i % 7 !== 6) { pon("L", Math.min(5, l + [1, 1, 0, 2][i % 4]), 2, hoy()); pon("M", Math.min(5, m + [0, 1, 1][i % 3]), 2, hoy()); } }); guardar(); }

/* ---------- pantalla principal ---------- */
const nvBarraNiv = (c, t) => t ? `<div class="nv-bar" role="img" aria-label="${[1, 2, 3, 4, 5].map(n => c[n] + " en nivel " + n).join(", ")}">${[1, 2, 3, 4, 5].filter(n => c[n]).map(n => `<i style="flex:${c[n]};background:${NV_COL[n]}">${c[n]}</i>`).join("")}</div>` : `<div class="nv-bar vac"></div>`;
VISTAS.niveles = () => { const g = gAct(); if (!g) return VISTAS.inicio(); if (!nvAplica(g)) return barra(esc(grNom(g)), "Mi grupo por niveles") + `<main class="wrap"><div class="vacio mt">Esta herramienta es para grupos de primaria.</div></main>`;
  nvEjemplo(g); const F = S.NV = S.NV || { ar: "L", tab: "eq" }, ar = F.ar, C = nvC(g), L = activos(g), con = L.filter(a => nvUlt(g, ar, a)), enR = L.filter(a => nvDeR(g, ar, a, C.r)), falta = L.length - enR.length;
  if (!L.length) return barra(esc(grNom(g)), "Mi grupo por niveles") + `<main class="wrap">${nvIntro()}<div class="vacio mt">Registre a sus alumnos en «Mi grupo» para empezar.</div></main>`;
  let cuerpo = "";
  if (!con.length) cuerpo = `<div class="vacio mt">Aún no valora ${ar === "L" ? "la lectura" : "las operaciones"} de su grupo. Son 2 o 3 minutos por alumno; puede hacerlo en varios días.</div>`;
  else if (F.tab === "eq") { const E = nvEquipos(g, ar), R = nvRueda(E.length), d = (new Date().getDay() + 6) % 7;
    cuerpo = `<div class="fila mt" style="justify-content:space-between"><div class="fila" style="gap:8px"><span class="small muted">Equipos, máximo</span>${[2, 3, 4].map(n => `<button class="chip" data-neq="${n}" aria-pressed="${C.eq === n}">${n}</button>`).join("")}</div><button class="btn s" id="nvImp">${ic("impr", 16)} Imprimir la semana</button></div>
     ${E.length > 1 ? `<section class="card mt nv-sem"><h3>Con quién trabaja usted cada día</h3><div class="nv-dias">${NV_DIA.map((x, i) => `<div class="${i === d ? "act" : ""}"><small>${x.slice(0, 3)}</small><b style="background:${NV_COL[E[R[i]].niv[0]]}">${R[i] + 1}</b></div>`).join("")}</div><p class="small muted mt">El número es el equipo que está con usted; los demás hacen una actividad por su cuenta. Es una sugerencia: cámbiela según su semana.</p></section>` : ""}
     ${E.map((e, i) => { const n0 = e.niv[0], act = e.niv.flatMap(n => NV[ar][n][3].map(x => [...x, n])), con_ = act.filter(x => x[2] === "d"), solo = act.filter(x => x[2] === "s");
       return `<section class="card mt nv-eq" style="--c:${NV_COL[n0]}"><div class="nv-h"><span class="nv-n">${i + 1}</span><div><h3>${e.niv.map(n => NV[ar][n][0]).join(" · ")}</h3><small>${nvPl(e.al.length, "alumno", "alumnos")}</small></div></div>
        <div class="nv-al">${e.al.map(a => `<button data-nal="${a.id}">${esc(corto(a.nombre))}${nvGr(g, a) ? ` <small>${nvGr(g, a)}</small>` : ""}</button>`).join("")}</div>
        <p class="mt"><b>Meta:</b> ${NV[ar][n0][2]}</p>
        <details class="mt" ${i === 0 ? "open" : ""}><summary><b>Actividades</b></summary><h4>Con usted</h4>${con_.map(nvAct).join("")}<h4>Por su cuenta</h4>${solo.map(nvAct).join("")}</details></section>`; }).join("")}
     ${ar === "L" ? `<button class="btn full mt" id="nvLec">${ic("libro", 16)} Pedir a Tlami una lectura en tres niveles</button>` : `<button class="btn full mt" id="nvRet">${ic("chispa", 16)} Pedir a Tlami retos de matemáticas</button>`}
     <p class="small muted mt">Sugerencia: de 30 a 45 minutos, tres o más días por semana. Los equipos son para este rato; el resto del día el grupo trabaja junto. Evite nombrarlos por nivel: use colores o animales.</p>`; }
  else if (F.tab === "al") cuerpo = `<div class="lista mt">${L.map(a => { const x = nvUlt(g, ar, a), H = nvT(g, ar, a); return `<button class="it btnit" data-nal="${a.id}"><span class="av" style="background:${x ? NV_COL[x.n] : "var(--hilo2)"};color:${x ? "#fff" : "inherit"}"><b>${x ? x.n : "–"}</b></span><span class="tx"><b>${esc(a.nombre)}</b><small>${[nvGr(g, a), x ? NV[ar][x.n][0] : "Sin valorar", x ? fCorta(x.f) : "", H.length > 1 ? `antes: ${NV[ar][H[H.length - 2].n][0].toLowerCase()}` : ""].filter(Boolean).join(" · ")}</small></span>${ic("sig", 16)}</button>`; }).join("")}</div>`;
  else cuerpo = nvAvanceHTML(g, ar);
  const pri = nvT(g, ar).filter(x => x.r === C.r).map(x => x.f).sort()[0], dias = pri ? mjDias(pri, hoy()) : 0;
  return barra(esc(grNom(g)), "Mi grupo por niveles", `<button class="btn s" id="nvHoja" aria-label="Imprimir material">${ic("impr", 16)} Material</button>`) + `<main class="wrap">${!(D.cfg.nvIntro) ? nvIntro(true) : ""}
   <div class="chips mt nv-ar">${Object.entries(NV_AR).map(([k, v]) => `<button class="chip" data-nar="${k}" aria-pressed="${ar === k}">${v[0]}</button>`).join("")}</div>
   <section class="card mt"><div class="nv-res"><div><h3>${falta ? `${enR.length} de ${L.length} valorados` : "Grupo completo"}</h3><p class="small muted">Vuelta ${C.r}${pri ? " · desde el " + fCorta(pri) : ""}</p></div>${falta ? `<button class="btn p" id="nvGo">${ic("play", 16)} ${enR.length ? "Continuar" : "Empezar a valorar"}</button>` : `<button class="btn ${dias >= NV_SEM * 7 ? "p" : ""}" id="nvOtra">Empezar la vuelta ${C.r + 1}</button>`}</div>
    ${!falta ? `<p class="small mt">${dias >= NV_SEM * 7 ? "Ya pasaron seis semanas: es buen momento para otra vuelta y ver cuánto avanzaron." : `Trabaje con los equipos y haga la siguiente vuelta alrededor del ${fCorta(mjSuma(pri, NV_SEM * 7))}.`}</p>` : ""}</section>
   ${con.length ? `<div class="chips mt">${[["eq", "Equipos y actividades"], ["al", "Alumnos"], ["av", "Avance"]].map(([k, t]) => `<button class="chip" data-ntab="${k}" aria-pressed="${F.tab === k}">${t}</button>`).join("")}</div>` : ""}${cuerpo}
   <p class="small muted mt2">${ic("escudo", 15)} No es una calificación. Los nombres se quedan en su dispositivo; si usa a Tlami, solo recibe cuántos alumnos hay en cada nivel.</p></main>`; };
const nvAct = x => `<div class="nv-act"><b>${x[0]}</b><p class="small">${x[1]}</p></div>`;
const nvIntro = ok => `<section class="card mt nv-in"><h3>${ic("chispa", 18)} Enseñar desde lo que cada alumno ya sabe</h3><ol class="small"><li><b>Valore</b> a cada alumno en 2 o 3 minutos, de forma oral.</li><li>La app <b>forma equipos</b> por nivel, aunque sean de distinto grado.</li><li>Trabaje <b>de 30 a 45 minutos</b>, varios días a la semana, con las actividades de cada equipo.</li><li>A las seis semanas, <b>valore otra vez</b> y vea el avance.</li></ol><p class="small muted">Esta forma de trabajo ha mejorado la lectura y las matemáticas básicas en evaluaciones hechas en varios países.</p>${ok ? `<button class="btn s mt" id="nvOk">Entendido</button>` : ""}</section>`;
function nvAvance(g, ar) { const P = activos(g).map(a => { const H = nvT(g, ar, a); return H.length > 1 && H[0].r !== H[H.length - 1].r ? [a, H[0], H[H.length - 1]] : null; }).filter(Boolean), cu = i => { const c = [0, 0, 0, 0, 0, 0]; P.forEach(x => c[x[i].n]++); return c; };
  return { P, ini: cu(1), fin: cu(2), sube: P.filter(x => x[2].n > x[1].n).length, igual: P.filter(x => x[2].n === x[1].n).length, baja: P.filter(x => x[2].n < x[1].n).length }; }
function nvAvanceHTML(g, ar) { const A = nvAvance(g, ar), n = A.P.length; if (!n) return `<div class="vacio mt">El avance aparece cuando valore al grupo por segunda vez, alrededor de seis semanas después.</div>`;
  return `<div class="kpis mt"><div class="kpi"><b>${A.sube}</b><span>Subieron de nivel</span></div><div class="kpi"><b>${A.igual}</b><span>Siguen igual</span></div>${A.baja ? `<div class="kpi"><b>${A.baja}</b><span>Quedaron más abajo</span></div>` : ""}<div class="kpi"><b>${n}</b><span>Con dos valoraciones</span></div></div>
   <section class="card mt"><h3>Antes y ahora</h3><p class="small muted mb">Los mismos ${nvPl(n, "alumno", "alumnos")}, en su primera y su última valoración.</p><p class="small"><b>Primera</b></p>${nvBarraNiv(A.ini, n)}<p class="small mt"><b>Última</b></p>${nvBarraNiv(A.fin, n)}<div class="nv-ley small mt">${[1, 2, 3, 4, 5].map(k => `<span><i style="background:${NV_COL[k]}"></i>${NV[ar][k][0]}</span>`).join("")}</div></section>
   ${A.igual + A.baja ? `<section class="card mt"><h3>Para mirar de cerca</h3><p class="small">No han cambiado de nivel: ${A.P.filter(x => x[2].n <= x[1].n).map(x => esc(corto(x[0].nombre))).join(", ")}. Puede ayudar cambiar de actividad, darles más días con usted o revisar vista, oído y asistencia.</p></section>` : ""}
   <button class="btn mt" id="nvInf">${ic("impr", 16)} Imprimir el avance</button>`; }
ENLAZAR.niveles = () => { const g = gAct(), F = S.NV; if (!g || !F) return; const C = nvC(g), ar = F.ar, L = activos(g);
  $("#nvOk") && ($("#nvOk").onclick = () => { D.cfg.nvIntro = 1; guardar(); re(); });
  $$("[data-nar]").forEach(b => b.onclick = () => { F.ar = b.dataset.nar; re(); }); $$("[data-ntab]").forEach(b => b.onclick = () => { F.tab = b.dataset.ntab; re(); });
  $$("[data-neq]").forEach(b => b.onclick = () => { C.eq = +b.dataset.neq; guardar(); re(); });
  const sig = L.find(a => !nvDeR(g, ar, a, C.r)); $("#nvGo") && ($("#nvGo").onclick = () => ir("nvToma", { aid: sig.id, ar, seq: true }));
  $("#nvOtra") && ($("#nvOtra").onclick = async () => { const o = ar === "L" ? "M" : "L", pend = L.filter(a => !nvDeR(g, o, a, C.r)).length; if (!(await confirmar(`Empezará la vuelta ${C.r + 1} de lectura y de operaciones, con otros textos y otras cuentas. Lo anterior se conserva para ver el avance.${pend && nvT(g, o).length ? ` En ${NV_AR[o][0].toLowerCase()} le ${pend === 1 ? "falta 1 alumno" : `faltan ${pend} alumnos`} de esta vuelta.` : ""}`, "Empezar"))) return; C.r++; guardar(); re(); });
  $$("[data-nal]").forEach(b => b.onclick = () => nvAlumno(g, L.find(a => a.id === b.dataset.nal), ar));
  $("#nvHoja") && ($("#nvHoja").onclick = () => imprimir(nvDocMat(g))); $("#nvImp") && ($("#nvImp").onclick = () => imprimir(nvDocSem(g, ar), true)); $("#nvInf") && ($("#nvInf").onclick = () => imprimir(nvDocAv(g, ar)));
  $("#nvLec") && ($("#nvLec").onclick = () => { S.LC = null; ir("lecNueva"); }); $("#nvRet") && ($("#nvRet").onclick = () => ir("retos")); };
function nvAlumno(g, a, ar) { if (!a) return; const x = nvUlt(g, ar, a), H = nvT(g, ar, a);
  dlg(`<h3>${esc(a.nombre)}</h3><p class="small muted">${NV_AR[ar][0]}${x ? ` · ${NV[ar][x.n][0]}: ${NV[ar][x.n][1]}` : " · sin valorar"}</p>${H.length > 1 ? `<p class="small mt">${H.map(y => `${fCorta(y.f)}: <b>${NV[ar][y.n][0]}</b>`).join("<br>")}</p>` : ""}
   <button class="btn p full mt" id="naV">${ic("play", 16)} ${nvDeR(g, ar, a, nvC(g).r) ? "Valorar de nuevo" : "Valorar"}</button>
   <details class="mt"><summary class="small"><b>Elegir el nivel a mano</b></summary><p class="small muted mt">Si por su trabajo diario ya sabe en qué nivel está.</p><div class="lista mt">${[1, 2, 3, 4, 5].map(n => `<button class="it btnit" data-nan="${n}"><span class="av" style="background:${NV_COL[n]};color:#fff"><b>${n}</b></span><span class="tx"><b>${NV[ar][n][0]}</b><small>${NV[ar][n][1]}</small></span>${x && x.n === n ? ic("check", 16) : ""}</button>`).join("")}</div></details>
   <div class="fila fin mt"><button class="btn" id="naX">Cerrar</button></div>`, w => { w.querySelector("#naX").onclick = cerrarDlg; w.querySelector("#naV").onclick = () => { cerrarDlg(); ir("nvToma", { aid: a.id, ar }); };
    w.querySelectorAll("[data-nan]").forEach(b => b.onclick = () => { nvPoner(g, a, ar, +b.dataset.nan, true); cerrarDlg(); re(); toast("Nivel guardado."); }); }); }

/* ---------- la valoración: se empieza a la mitad y se sube o se baja según lo que haga el alumno ----------
   paso: [instrucción para el docente, material que ve el alumno, cuándo sí, siguiente si sí, siguiente si no] · un número es el nivel final */
const NV_PASOS = {
  L: { par: ["Pídale que lea este párrafo en voz alta, a su ritmo.", M => `<p class="nv-txt">${M.par}</p>`, "Lo leyó completo con tres errores o menos, sin ir sílaba por sílaba.", "his", "pal"],
    his: ["Pídale que lea el texto. Al terminar, hágale las tres preguntas.", M => `<h3>${M.tit}</h3><p class="nv-txt">${M.his}</p>`, "Lo leyó con facilidad y contestó bien al menos dos preguntas.", 5, 4],
    pal: ["Pídale que lea estas palabras.", M => `<p class="nv-gr">${M.pal.map(x => `<span>${x}</span>`).join("")}</p>`, "Leyó bien cuatro o cinco palabras.", 3, "let"],
    let: ["Señale cada letra y pregunte cómo se llama o cómo suena.", M => `<p class="nv-gr xl">${M.let.split(" ").map(x => `<span>${x}</span>`).join("")}</p>`, "Reconoció cuatro o cinco letras.", 2, 1] },
  M: { sr: ["Pídale que resuelva las dos cuentas en su cuaderno.", M => nvCta(M.sr), "Resolvió bien las dos.", "mu", "num"],
    mu: ["Ahora estas dos multiplicaciones, en su cuaderno.", M => nvCta(M.mu), "Resolvió bien las dos.", "di", 3],
    di: ["Por último, estas dos divisiones, en su cuaderno.", M => nvCta(M.di), "Resolvió bien las dos.", 5, 4],
    num: ["Señale cada número y pida que lo lea.", M => `<p class="nv-gr xl">${M.num.map(x => `<span>${x}</span>`).join("")}</p>`, "Leyó bien cuatro o cinco números.", 2, 1] } };
const nvCta = L => `<p class="nv-gr xl cta">${L.map(x => `<span>${x[0]}</span>`).join("")}</p>`;
VISTAS.nvToma = () => { const g = gAct(), a = g && (g.alumnos || []).find(x => x.id === S.aid); if (!a) return VISTAS.niveles(); const ar = S.ar, M = NV_MAT[(nvC(g).r - 1) % 3], k = S.paso = S.paso || (ar === "L" ? "par" : "sr"), cab = barra(NV_AR[ar][0] + " · uno por uno", esc(a.nombre));
  if (typeof k === "number") return cab + `<main class="wrap"><section class="card mt nv-fin" style="--c:${NV_COL[k]}"><span class="nv-n">${k}</span><h2>${NV[ar][k][0]}</h2><p>${NV[ar][k][1]}</p><p class="small muted mt"><b>Lo que sigue:</b> ${NV[ar][k][2]}</p></section>
    <p class="small muted mt">Dígale al alumno algo que hizo bien.</p><div class="fila fin mt"><button class="btn" id="ntR">Repetir</button><button class="btn p" id="ntG">${ic("check", 16)} ${S.seq ? "Guardar y seguir" : "Guardar"}</button></div></main>`;
  const P = NV_PASOS[ar][k], res = { sr: M.sr, mu: M.mu, di: M.di }[k];
  return cab + `<main class="wrap"><p class="mt"><b>${P[0]}</b></p><section class="nv-hoja mt" id="ntH">${P[1](M)}</section>
   ${k === "his" ? `<section class="card mt"><h3>Preguntas</h3><ol class="nv-pre">${M.pre.map(x => `<li><b>${x[0]}</b><small>${x[1]}</small></li>`).join("")}</ol></section>` : ""}${res ? `<details class="mt"><summary class="small">Ver resultados (para usted)</summary><p class="small mt">${res.map(x => `${x[0]} = <b>${x[1]}</b>`).join(" &nbsp;·&nbsp; ")}</p></details>` : ""}
   <p class="small muted mt"><b>Toque «Sí» cuando:</b> ${P[2]}</p>
   <div class="nv-sn mt"><button class="btn" id="ntNo">Todavía no</button><button class="btn p" id="ntSi">${ic("check", 18)} Sí</button></div>
   ${S.seq ? `<button class="lnk mt" id="ntSalta">Saltar a otro alumno</button>` : ""}</main>`; };
ENLAZAR.nvToma = () => { const g = gAct(), a = g && (g.alumnos || []).find(x => x.id === S.aid); if (!a) return; const ar = S.ar, k = S.paso, r = nvC(g).r, L = activos(g);
  const pas = x => { S.paso = x; pintar(); scrollTo(0, 0); }, otro = salta => { const i = L.findIndex(x => x.id === a.id), n = L.slice(i + 1).concat(L.slice(0, i)).find(x => !nvDeR(g, ar, x, r)); if (n) { S.aid = n.id; return pas(null); } if (salta) return toast("Es el último alumno que falta."); S.NV = { ar, tab: "eq" }; volver(); toast("<b>¡Listo!</b> Ya valoró a todo el grupo. Estos son sus equipos.", 4500); };
  if (typeof k === "number") { $("#ntR").onclick = () => pas(null); $("#ntG").onclick = () => { nvPoner(g, a, ar, k); toast(`${esc(corto(a.nombre))}: <b>${NV[ar][k][0]}</b>`); S.seq ? otro() : volver(); }; return; }
  const P = NV_PASOS[ar][k]; $("#ntSi").onclick = () => pas(P[3]); $("#ntNo").onclick = () => pas(P[4]); $("#ntSalta") && ($("#ntSalta").onclick = () => otro(true)); };

/* ---------- documentos ---------- */
const nvDatos = g => `<div class="datos"><span><b>Grupo:</b> ${esc(grNom(g))}</span><span><b>Docente:</b> ${esc(yo().nombre)}</span><span><b>Fecha:</b> ${fCorta(hoy())} ${hoy().slice(0, 4)}</span></div>`;
function nvDocMat(g) { const M = NV_MAT[(nvC(g).r - 1) % 3], gr = L => `<p style="font-size:26pt;line-height:1.7;letter-spacing:.02em;text-align:center">${L.join(" &nbsp;&nbsp;&nbsp; ")}</p>`;
  return `<div class="doc">${encabezado(g, "Lectura · hoja para el alumno")}${gr(M.let.split(" "))}<hr>${gr(M.pal)}<hr><p style="font-size:18pt;line-height:1.7">${M.par}</p><hr><p style="font-size:16pt;text-align:center"><b>${M.tit}</b></p><p style="font-size:15pt;line-height:1.7">${M.his}</p></div>
  <div class="doc" style="break-before:page">${encabezado(g, "Operaciones · hoja para el alumno")}${gr(M.num)}<hr>${[M.sr, M.mu, M.di].map(x => gr(x.map(y => y[0]))).join("<hr>")}</div>
  <div class="doc" style="break-before:page">${encabezado(g, "Registro para el docente")}${nvDatos(g)}<p class="nota">Lectura: empiece con el párrafo. Si lo lee con tres errores o menos, siga con el texto y sus preguntas; si no, pase a las palabras y después a las letras. Operaciones: empiece con la suma y la resta; si resuelve las dos, siga con multiplicación y división; si no, pase a los números. Anote el nivel que ya logra.</p>
   <p><b>Preguntas:</b> ${M.pre.map((x, i) => `${i + 1}. ${x[0]} <i>${x[1]}</i>`).join(" ")}</p><p><b>Resultados:</b> ${[...M.sr, ...M.mu, ...M.di].map(x => `${x[0]} = ${x[1]}`).join(" · ")}</p>
   <table><thead><tr><th class="c">No.</th><th>Alumno(a)</th><th class="c">Lectura (1 a 5)</th><th class="c">Operaciones (1 a 5)</th></tr></thead><tbody>${activos(g).map((a, i) => `<tr><td class="c">${i + 1}</td><td>${esc(a.nombre)}${nvGr(g, a) ? " · " + nvGr(g, a) : ""}</td><td></td><td></td></tr>`).join("")}</tbody></table>
   <p class="nota">Lectura: ${[1, 2, 3, 4, 5].map(n => `${n} ${NV.L[n][0].toLowerCase()}`).join(" · ")}. Operaciones: ${[1, 2, 3, 4, 5].map(n => `${n} ${NV.M[n][0].toLowerCase()}`).join(" · ")}.</p></div>`; }
function nvDocSem(g, ar) { const E = nvEquipos(g, ar), R = nvRueda(E.length);
  return `<div class="doc">${encabezado(g, `Trabajo por equipos · ${NV_AR[ar][0]}`)}${nvDatos(g)}
   ${E.length > 1 ? `<table><thead><tr>${NV_DIA.map(d => `<th class="c">${d}</th>`).join("")}</tr></thead><tbody><tr>${R.map(i => `<td class="c">Con su docente: <b>equipo ${i + 1}</b></td>`).join("")}</tr></tbody></table>` : ""}
   <table><thead><tr><th class="c">Equipo</th><th style="width:22%">Integrantes</th><th style="width:20%">Meta</th><th>Con su docente</th><th>Por su cuenta</th></tr></thead><tbody>${E.map((e, i) => { const A = e.niv.flatMap(n => e.niv.length < 2 ? NV[ar][n][3] : ["d", "s"].map(q => NV[ar][n][3].find(x => x[2] === q)).filter(Boolean)); return `<tr><td class="c"><b>${i + 1}</b></td><td>${e.al.map(a => esc(corto(a.nombre)) + (nvGr(g, a) ? " " + nvGr(g, a) : "")).join("<br>")}</td><td>${NV[ar][e.niv[0]][2]}</td>${["d", "s"].map(q => `<td>${A.filter(x => x[2] === q).map(x => `<b>${x[0]}.</b> ${x[1]}`).join("<br>")}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
   <p class="nota">De 30 a 45 minutos, varios días por semana. Los equipos cambian conforme avanzan los alumnos.</p></div>`; }
function nvDocAv(g, ar) { const A = nvAvance(g, ar), n = A.P.length;
  return `<div class="doc">${encabezado(g, `Avance por niveles · ${NV_AR[ar][0]}`)}${nvDatos(g)}<p>De ${nvPl(n, "alumno", "alumnos")} con dos valoraciones, <b>${A.sube}</b> ${A.sube === 1 ? "subió" : "subieron"} de nivel, <b>${A.igual}</b> ${A.igual === 1 ? "sigue" : "siguen"} igual${A.baja ? ` y <b>${A.baja}</b> ${A.baja === 1 ? "quedó" : "quedaron"} más abajo` : ""}.</p>
   <table><thead><tr><th>Nivel que ya logran</th><th class="c">Primera valoración</th><th class="c">Última valoración</th></tr></thead><tbody>${[1, 2, 3, 4, 5].map(k => `<tr><td>${k}. ${NV[ar][k][0]}</td><td class="c">${A.ini[k]}</td><td class="c">${A.fin[k]}</td></tr>`).join("")}</tbody></table>
   <h2>Por alumno</h2><table><thead><tr><th>Alumno(a)</th><th>Primera</th><th>Última</th></tr></thead><tbody>${A.P.map(([a, x, y]) => `<tr><td>${esc(a.nombre)}${nvGr(g, a) ? " · " + nvGr(g, a) : ""}</td><td>${NV[ar][x.n][0]} (${fCorta(x.f)})</td><td>${y.n > x.n ? "<b>" : ""}${NV[ar][y.n][0]}${y.n > x.n ? "</b>" : ""} (${fCorta(y.f)})</td></tr>`).join("")}</tbody></table>
   <p class="nota">Valoración breve y oral, de carácter formativo. No es una calificación ni sustituye al SisAT.</p></div>`; }

/* ---------- puerta y estilos ---------- */
VISTAS_CON_GRUPO.push("niveles", "nvToma");
MJ_ORDEN.splice(MJ_ORDEN.indexOf("grupo") + 1, 0, "niveles"); MJ_EN.niveles = "dia";
const _nvP = mjPuertasHTML; mjPuertasHTML = g => { const n = nvAplica(g) ? activos(g).filter(a => nvUlt(g, "L", a) || nvUlt(g, "M", a)).length : 0;
  return (!g || nvAplica(g) ? `<button class="puerta" data-v="niveles" data-mj="1" style="--c:#2E7D4F;--c-s:#DDF1E6"><span class="ic">${ic("eval")}</span><b>Mi grupo por niveles${D.cfg.nvIntro ? "" : ` <span class="tag m" style="font-size:12px;vertical-align:2px">Nueva</span>`}</b><span>${n ? `${nvPl(n, "alumno valorado", "alumnos valorados")} · equipos y actividades` : "Valore lectura y operaciones, y arme equipos según lo que ya saben"}</span></button>` : "") + _nvP(g); };
(() => { const s = document.createElement("style"); s.textContent = `
.nv-in{border:2px solid #2E7D4F}.nv-in ol{margin:10px 0;padding-left:20px;display:grid;gap:4px}
.nv-res{display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.nv-dias{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:12px}.nv-dias div{text-align:center;padding:8px 2px;border-radius:14px;border:2px solid transparent}.nv-dias .act{border-color:var(--maiz)}.nv-dias small{display:block;color:var(--gris);margin-bottom:4px;font-size:14px}.nv-dias b{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;color:#fff}
.nv-eq{border-top:5px solid var(--c)}.nv-h{display:flex;gap:12px;align-items:center}.nv-h small{color:var(--gris);font-size:14.5px}
.nv-n{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--c);color:#fff;font-weight:700;font-size:19px;flex:none}
.nv-al{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.nv-al button{min-height:44px;padding:6px 14px;border-radius:22px;border:1px solid var(--hilo);background:var(--papel2);cursor:pointer}.nv-al small{color:var(--gris)}
.nv-eq h4{margin:14px 0 6px;font-size:15px;color:var(--gris)}.nv-act{padding:10px 0;border-top:1px solid var(--hilo2)}.nv-eq summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.nv-eq summary::before{content:"▸";margin-right:8px}.nv-eq details[open] summary::before{content:"▾"}
.nv-bar{display:flex;gap:2px;height:34px;border-radius:10px;overflow:hidden;margin-top:6px}.nv-bar i{display:grid;place-items:center;color:#fff;font-style:normal;font-weight:700;min-width:24px}.nv-ley{display:flex;flex-wrap:wrap;gap:6px 16px}.nv-ley i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px}
.nv-hoja{background:#fff;color:#15181f;border:1px solid var(--hilo);border-radius:20px;padding:26px 20px}.nv-hoja h3{text-align:center;margin-bottom:12px;font-family:var(--body);font-size:22px}.nv-txt{font-size:25px;line-height:1.65}.nv-gr{display:flex;flex-wrap:wrap;justify-content:center;gap:18px 34px;font-size:30px;font-weight:700}.nv-gr.xl{font-size:40px}.nv-gr.cta span{white-space:nowrap}
.nv-pre{padding-left:22px;margin:10px 0 0;display:grid;gap:10px}.nv-pre small{display:block;color:var(--gris);font-size:14.5px}
.nv-sn{display:grid;grid-template-columns:1fr 1fr;gap:12px}.nv-sn .btn{min-height:60px;font-size:18px}
.nv-fin{text-align:center;border-top:6px solid var(--c)}.nv-fin .nv-n{margin:0 auto 10px;width:64px;height:64px;font-size:28px}`; document.head.appendChild(s); })();
