/* Colores de las 14 escuelas de la Zona 050, tomados de su escudo. Los usan Tlamatini Aula (escuela.js) y Tequio (escuela.js): si cambian, subir el ?v= en las dos.
   CCT: [nombre, color principal (con texto blanco encima: contraste de 5 o más), color de acento] */
const SKIN = { "02DPR0210Z": ["Belisario Domínguez", "#27307A", "#F0C84B"], "02DPR0150B": ["Josefa Ortiz de Domínguez", "#175F82", "#A3D05A"], "02DPR0862Z": ["Niños Héroes", "#16244F", "#D8AE52"], "02DPR0077J": ["13 de Septiembre", "#1F5A3B", "#D3AE6A"],
  "02DPR0379E": ["Presidente Adolfo López Mateos", "#235C8A", "#E3BC62"], "02DPR0425Z": ["Emiliano Zapata", "#2A5E2A", "#EDB65A"], "02DPR0378F": ["Margarita Maza de Juárez", "#75471F", "#F2A93F"], "02DPR0684N": ["Maximino Virgen Flores", "#1B3A60", "#D2AF66"],
  "02DPR0014Y": ["José Vasconcelos", "#9A1717", "#F6CB2B"], "02DPR0593W": ["James S. Yglesias", "#14693A", "#A9DDB9"], "02DPR0882N": ["Luis Donaldo Colosio Murrieta", "#126B4E", "#8FDDB0"], "02DPR0012Z": ["Narciso Mendoza", "#23532B", "#E6BC45"],
  "02DPR0556S": ["Ignacio Allende", "#17304F", "#D99A45"], "02DPR0382S": ["José Ma. Pino Suárez", "#6E1A20", "#E6A840"] };
const skMix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
