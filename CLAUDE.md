# Proyectos de la Zona Escolar 050 · Contexto para Claude

Este repositorio reúne las apps y páginas que desarrollan el **Mtro. Carlos Gabriel Ortega Gutiérrez** (Supervisor Escolar de la Zona 050, Primaria Federalizada, ISEP Baja California, con sede en Camalú, San Quintín) y su colaborador de la Supervisión, que firma como **«Tlamatini»** (cuenta tlamatini023@gmail.com). Las ideas y los proyectos son de los dos: cualquiera de ellos puede pedir cambios y publicar.

> El repositorio es **público**. Aquí nunca van contraseñas, claves de API, datos de alumnos ni información personal.

## Cómo trabajar con ellos

- **Siempre en español.** No son programadores: explica paso a paso, sin tecnicismos, y di qué cambió y dónde se ve.
- **Publica tú directamente** en la rama `main` (se sirve con GitHub Pages en `https://carlosog23.github.io/Carlos-Ortega/`). No les pidas descargar y subir archivos.
- Al cambiar una app instalable (PWA), sube la constante `VERSION` de su `sw.js` para que los dispositivos se actualicen.
- Cada app nueva o actualizada debe aparecer también en el **Centro de Apps** (`centro-apps/`), incluidos sus enlaces de demostración.
- Al publicar una mejora que los usuarios notarán en Tlamatini o Tequio, agrega una entrada al inicio de su lista en `novedades/novedades.json` (id = fecha AAAA-MM-DD, título breve, texto sencillo y «donde» encontrarla). La app la anuncia sola una vez.
- Si quien escribe dice ser «Tlamatini», es el colaborador, no el Mtro. Carlos.
- Juntar varias mejoras del servidor de Tequio (`tequio/servidor`, Google Apps Script) y actualizarlo una sola vez.
- **Envíos masivos de correo: la Mesa Técnica (Supervisión y ATP de zona) va siempre al final**, después de las escuelas, en cualquier envío a todo el personal o a las direcciones. En el servidor de Tequio se usa `mesaAlFinal_()`.
- **Correos desde el servidor de Tequio: siempre con `Envio.sendEmail({...})` y `Envio.getRemainingDailyQuota()`**, nunca `MailApp` directo. `Envio` envía primero por tlamatini023@gmail.com, luego por tequio023@gmail.com y al final por supervision050sep@gmail.com (cuentas de relevo en el orden de `RELEVOS`), cada una con `tequio/servidor/relevo/Relevo.gs` publicado como aplicación web. Las URLs van en la propiedad `RELEVOS` y la clave en `RELEVO_CLAVE` (propiedades del script, nunca en el repo). `probarRelevos()` muestra lo que le queda a cada cuenta.

## Reglas de identidad y de documentos

- Documentos institucionales: **logo de ISEP + logo de la Zona 050** (lema «Responsabilidad y superación»). Nunca los logos del Gobierno del Estado ni de la SE («Con el corazón por delante»). Excepción: los formatos de Recursos Financieros (ingresos propios) del Gobierno del Estado se dejan tal cual, con sus logos y textos originales.
- Los formatos oficiales del PPIE no se modifican: deben quedar idénticos al oficial.
- Títulos: «Mtro. Carlos Gabriel Ortega Gutiérrez» (nunca «Dr.»). Todos los directores y encargados de despacho van como **Mtro./Mtra.**
- Logos, firma («Firma sin fondo.png») y sello de la supervisión («Sello_Supervision_ZE050_alta.png») están en el Google Drive de carlosog23@gmail.com, carpeta «Identidad Zona 050 (logos, firma y sello)», compartida como lectura con supervision050sep@gmail.com; los logos de cada escuela, en `formatos-ppie/img/escuelas/` (por CCT) y en el Drive. No dejar documentos sin logo.
- Oficios de la Supervisión: tomar el número consecutivo que sigue en Tequio y guardar el oficio en el Drive.
- Firma de autor («Camino de la costa», leyenda «Maestro») en las apps: archivos `firma-autor.svg` / `firma-autor-blanca.svg`. No va en Misioneros del Inglés, Control de Poker ni Red de apoyo.
- Diseño: claro, profesional, cuidado en los detalles.

## Reglas de privacidad y de tono

- En informes de zona: cantidades, no nombres de alumnos. Los nombres solo por escuela (director, ATP, maestro).
- Las planeaciones y fotos de guía que suben los docentes en Tlamatini Aula son solo del docente: «lo que hagas en tu cel se queda en tu cel».
- En fotos públicas, **pixelear los rostros de niñas y niños**. No usar personajes con derechos de autor (Disney, Pixar, etc.).
- En las noticias de la página: el crédito es de las escuelas y sus directores. El Mtro. Carlos aparece como parte de la jornada, nunca como protagonista.
- En Tequio se usa «Requiere acompañamiento» en lugar de «No cumple».
- En comunicados y avisos oficiales al personal (correos, WhatsApp, instrucciones), el uso de Tlamatini, Tlamatini Aula u otras apps va siempre **como recomendación o de preferencia**, nunca como obligación, y con una alternativa (por ejemplo, informarlo a la dirección): no todos las usan.

## Mapa del repositorio

**Institucionales (Zona 050)**

| Carpeta | Qué es |
|---|---|
| `tequio/` | **Tequio** · «Lo que acordamos juntos, lo caminamos juntos». Asesoría y seguimiento de la zona para supervisor, ATP y directores: agenda, acuerdos con evidencias, CTE, visitas, SisAT y EIA, oficios, personal, recursos financieros, consultas, videollamadas. Servidor en Apps Script (cuenta supervision050sep@gmail.com); registro central multizona en tequio023@gmail.com. Menú en una sola lista corta (`LAT_MESA` y `LAT_DIR` en `index.html`): un apartado nuevo se agrega dentro de una opción existente, no como opción aparte. Los avisos de arriba van dentro de `#tq-av-l` y los ordena `avisosJuntar()`: se ve uno y los demás se abren; no agregar franjas sueltas. `inicio.js`: Inicio de la dirección (pendientes con nombre corto, `cortoAcu()`, accesos y fechas), Inicio de la Supervisión (`vInicioSup`: lo que requiere su atención sale de `iniAtencion()`) y secciones plegables. La alerta del PPIE se ve en todas las secciones. El ayudante va en el encabezado (pantallas anchas) o en una franja al pie (celular): no agregar botones flotantes que tapen contenido. **Velocidad**: al abrir se muestra lo guardado en el dispositivo (`RAP`, estado `S.prov`: se ve y se navega, pero no se edita) mientras llega «datos»; `sw.js` abre la copia guardada y revisa internet por detrás, así que **todo archivo .js que cambie debe subir su `?v=`**, y al publicar un cambio de `index.html` hay que subir `PUBLICACION` para que las sesiones abiertas se actualicen solas. En el servidor, `datos` pide todas las hojas en una consulta (`rapido_`, lista `RAPIDO_HOJAS`): dentro de esa acción no se debe escribir en las hojas. |
| `comunidad/` | **Comunidad**: foto de quien usa la cuenta, quién está en línea y chat interno, para Tequio, Tlamatini y Tlamatini Aula (`comunidad.js`; en Aula lo conecta `tlamatini-aula/comunidad-aula.js`). Los mensajes viven en Firebase (proyecto de supervision050sep@gmail.com); la clave está en las propiedades del script (`COM_CLAVE`) y las reglas en `COM_REGLAS` de `Codigo.gs`: si cambian, se sube `COM_REGLAS_V` y se publican solas cuando alguien entra. El chat es para **conversar** (respuestas, reacciones y stickers), no para avisos: esos van en Tequio. Stickers en `comunidad/stickers/` y lista `STK` de `comunidad.js` (dibujos propios o del Mtro. Carlos; no quitar los ya usados). **«Pedir ayuda»** (salvavidas): conversación privada de cada persona con la Supervisión y la Mesa Técnica sobre la plataforma o cualquier tema, con captura de pantalla; sala `ay-<uid>`, lista en `ay/`, capturas en `g/`. No obliga a entrar al chat. También está en Tlamatini (`formatos-ppie/comunidad-tlm.js`). En Tequio todos se ven; en Aula entrar es voluntario y cada docente decide si se muestra, sin decir nunca qué está haciendo. La sala de cada escuela es solo de su personal. Clases CSS `cmu-` (`com-` es del Comité). Guía de activación: `comunidad/guia.html`. Subdirectores y ATP de escuela tienen usuario propio en Tequio (`u-e-<trabajador>`, `prepararEquipo`) y ven lo mismo que su dirección. |
| `formatos-ppie/` | **Tlamatini** · «Un camino para la labor docente». Gestión docente: formatos PPIE, laborales, pedagógicos, comunicación con familias, planeación, reconocimientos, libros de firmas. Enlaces personales por trabajador. |
| `tlamatini-aula/` | **Tlamatini Aula** (primaria): planeación con PDA, pase de lista, evaluación, exámenes, estudio USICAMM, expediente, bitácora, protocolos PPIE. «Resultados de su grupo» (`resultados.js`): el SisAT y los EIA de Tequio llegan solos al docente (acción `aulaResultados`, solo cantidades; `aulaAlumnos` da los nombres únicamente a quien tiene ese grupo en el padrón, no se guardan en el dispositivo ni se mandan a la IA) y Tlami los toma en cuenta al planear y preparar ejercicios. «Mis documentos base» (`documentos.js`): lo que el docente subió en su visita a distancia (lectura de la realidad, programa analítico, planeaciones, PMC) llega a su espacio con su enlace personal (acciones `aulaVisita`, `aulaVisitaLeer`, `aulaVisitaArchivo`); el servidor los lee de noche, de 22:00 a 6:00 (`leerVisitasNoche`, hoja «Visita · Documentos leídos»; avance con el flujo `leer-visitas.yml`); va en un solo sentido, de la visita al docente, nunca al revés. «Estilos de aprendizaje» (`estilos.js`): cuántos alumnos hay de cada estilo, solo cantidades; Tlami varía las actividades sin separar al grupo por estilo. «Lo que Tlami sabe de su grupo» (`perfil.js`): ficha única con todos los insumos (lectura de la realidad, SisAT y EIA, programa analítico y PMC, avance, proyectos, exámenes, toma de lectura, asistencia y bitácora) que se manda resumida y **sin nombres** en todo lo que pide `aulaIA`; el docente apaga lo que no quiera y la bitácora viene apagada. **Una herramienta nueva de Tlami debe agregarse a `PERF_MOD` y al servidor (`conPerf`)**. «Inicio nuevo» (`inicio2.js`): para todos desde el 26/dic/2026; las secciones están en `IN2_G` y una herramienta nueva se agrega ahí (si no, cae en «Más»). Para volver al anterior, `IN2_TODOS = false`. «Libros de texto» (`libros.js`, índice en `libros-indice.js`: 30 libros de 1.° a 6.°, ciclo 2026-2027): sugiere proyectos según contenido, PDA y escenario, el docente elige y la app reparte las páginas entre las sesiones; **las páginas salen siempre del índice, nunca de la IA**. Cada lunes `libros-conaliteg.yml` revisa si la CONALITEG cambió algún libro y abre un aviso en GitHub; entonces se lee de nuevo el índice en su lector (con el navegador; los PDF están protegidos), se corrige `libros-indice.js` y en `libros-estado.json` se pone la huella nueva y se vacía «cambiados». Logo: el lápiz que traza la espiral. |
| `aula-preescolar/`, `aula-especial/` | Versiones de Tlamatini Aula para preescolar y educación especial (usuarios de otras zonas: ahí no debe decir «Zona Escolar 050»). |
| `ppie/` | App **Protocolos PPIE · ¿Qué está pasando?** para quien no tiene las demás apps. Aviso automático a dirección y supervisión solo para la Zona 050. |
| `educacion-fisica/` | **Ulama**, app para maestros de Educación Física; `educacion-fisica/supervision/` es Ulama · Supervisión (Zona 041). Proyecto de Google Cloud en carlosog23@gmail.com. |
| `evaluacion-preescolar/` | Evaluación cualitativa de preescolar (Gemini por Apps Script). |
| `zona050/` | Página pública de la zona: calendario, escuelas, herramientas y **Noticias** (`zona050/noticias/`, una carpeta de fotos por nota en `noticias/img/`). |
| `red-de-apoyo/` | Directorio de instituciones para situaciones con alumnos y familias. |
| `docentes/` | **Apps para docentes**: página pública para invitar a docentes de cualquier zona; cada quien elige qué app conocer y pide su enlace con un formulario. Las solicitudes llegan al servidor de Tequio y se atienden en el Generador de enlaces (`centro-apps/enlaces.html`, pestaña «Solicitudes»). |
| `centro-apps/` | **Centro de Apps**: lanzador de todas las apps, modo normal o administrador, demos. |
| `mesa-tecnica/` | App de las tabletas de la Mesa Técnica (supervisor y ATP), con PIN por persona. |
| `aula/`, `imac/`, `z.sh` | **Compu-Tini**: software para rescatar computadoras antiguas (Core 2 Duo, iMac, i5) con Linux Mint; cuentas Maestro y Alumno, biblioteca sin internet, ajedrez en red. `z.sh` es el instalador único (pregunta si la computadora trabaja sola, es servidor o se conecta al servidor). Sin internet: `aula/preparar-usb.sh` guarda todo en una USB (programas, Kiwix, Kolibri) y en cada equipo se corre `sudo bash instalar` desde la USB (`aula/instalar-usb`, que llama a `instalar.sh --sin-internet`). Logo: monitor y ratón, fondo azul. |
| `admision/` | **Ohtli** («camino» en náhuatl; antes «Temachtiani», nombre que el Mtro. Carlos descartó: no volver a usarlo): estudio para el examen de admisión en educación básica de la USICAMM, para aspirantes de cualquier zona (ahí no debe decir «Zona Escolar 050»). Temas y bibliografía por subárea (`temas.js`), 419 reactivos **originales** en los cuatro formatos oficiales (`banco1.js` a `banco7.js`; la correcta va primero y se revuelve al mostrarse, con la razón por la que falla cada distractor), tarjetas de repaso (`tarjetas.js`) y simulacro de 90 reactivos en 4 horas sin regresar, como el examen, que primero usa lo que no ha salido. **Modalidades** individual, binas y equipos (`grupo.js`): salas en vivo con código, enlace y QR; cada quien contesta, si no coinciden platican y se ponen de acuerdo, y luego ven la explicación. **Cuenta** opcional con correo y contraseña (`cuenta.js`): el avance y el historial (`historial`) se unen entre dispositivos, renglón por renglón (`renglones()` y `unir()`; si se agrega un dato nuevo al avance, va ahí también); sin cuenta, el avance queda en el dispositivo. Todo usa un proyecto gratuito de Firebase aparte (`ohtli-examen`, cuenta carlosog23@gmail.com), con límite de 100 conectados a la vez, que solo gastan las salas. La `apiKey` de `cuenta.js` es pública por diseño; protegen las reglas de `reglas.json`, que si cambian se pegan en la consola de Firebase. Nunca leer ni compartir el avance de una persona. Sin IA. Nunca copiar reactivos reales ni los de la guía; la respuesta correcta no debe notarse por ser la más larga. Al salir las guías 2027-2028, revisar estructura, bibliografía y fechas. |
| `red-escolar/` | **Mátlatl** («red» en náhuatl; antes «Red de mi escuela»): fotos del material de una escuela y sale la red completa (por cable, inalámbrica o mixta; con módem, router propio, malla, repetidor, antenas, fibra o corriente). `motor.js` calcula todo (direcciones, puertos, compras) **sin IA**; la IA (servidor de `evaluacion-preescolar`, hasta 3 fotos por solicitud) solo reconoce aparatos y explica menús. Los planes se guardan en el dispositivo, con respaldo en archivo; nunca se guardan claves. |
| `tablet-tini/` | **Tablet-Tini**: app para tablets Android 4.4 viejas de las escuelas (todo en `index.html`, JavaScript ES5); el APK se compila solo con GitHub Actions (`.github/workflows/tablet-tini.yml`). Incluye ajedrez: contra la tablet, dos jugadores, en la red de la escuela (servidor de Compu-Tini, puerto 8050) y en la zona por internet (`tablet-tini/servidor-ajedrez/Codigo.gs`, Apps Script; sin chat, solo primer nombre, grado y escuela). «Maestro en línea»: el maestro se conecta en Modo maestro con la clave `CLAVE_MAESTRO` (propiedad del script, nunca en el repo) y las tablets muestran una luz verde para retarlo. **Se actualiza sola**: con internet, cada 6 horas la app baja `tablet-tini/index.html` de GitHub Pages y lo estrena al volver a Inicio (desde el APK 1.8); cualquier cambio publicado en `main` llega solo a las tablets, así que revisa bien antes de publicar. Las tablets (modelo Q106, Allwinner A83, ya con SuperSU) se limpian desde Modo maestro → «Limpiar esta tablet» (desactiva apps de Google muertas, borra juegos, agrega certificados de `android/assets-extra/cacerts`); «Mis libros» junta los 60 libros SEP instalados como apps (CivicaNBloqueM, etc.). La primera vez pregunta de qué escuela es la tablet y se personaliza con su logo (`tablet-tini/escuelas/CCT.png`, también dentro del APK), nombre y color (tabla `ESCUELAS` en `index.html`). |
| `tlamatini-juego/` | Videojuego educativo de Tlamatini (en pausa). |
| `windows/` | Personalización de Windows 11 con la imagen de la zona. |

**Personales del Mtro. Carlos** (no tocar salvo que él lo pida): `cherry-nails/`, `poker/`, `uniformes/` (lista de uniformes de su equipo Molineytors; servidor propio en carlosog23@gmail.com), `fuerza/`, `tarjeta/`, `tarjeta-gasolina/`.

## La Zona 050

14 escuelas primarias federalizadas: 7 en San Quintín y 7 en Ensenada (6 multigrado). Las multigrado sesionan juntas el CTE, salvo la Luis Donaldo Colosio Murrieta (vespertina), que sesiona en su escuela.

| Escuela | CCT | Director(a) / encargado | ATP de zona |
|---|---|---|---|
| Belisario Domínguez | 02DPR0210Z | Mtro. Luis Ángel Bandala Guerrero | Mtra. Isidra Analy Arce Aviña |
| Josefa Ortiz de Domínguez | 02DPR0150B | Mtro. Carlos Gustavo Domínguez Figueroa | Mtra. Paola Espinoza Araujo |
| Niños Héroes | 02DPR0862Z | Mtro. José Feliciano Gutiérrez Valdez | Mtra. Isidra Analy Arce Aviña |
| 13 de Septiembre | 02DPR0077J | Mtra. Cecilia Gómez Martínez | Mtra. Paola Espinoza Araujo |
| Pte. Adolfo López Mateos | 02DPR0379E | Mtro. Gilberto Medina Araujo (ED) | Mtra. Isidra Analy Arce Aviña |
| Emiliano Zapata | 02DPR0425Z | Mtro. Juan Carlos Chávez Bermúdez | Mtro. José Cupertino Oros Reyes |
| Margarita Maza de Juárez | 02DPR0378F | Mtra. Adriana Valentina Zavala Cruz (ED) | Mtra. Paola Espinoza Araujo |
| Maximino Virgen Flores | 02DPR0684N | Mtra. Citlali Shugey Nepita Anaya | Mtra. Isidra Analy Arce Aviña |
| José Vasconcelos | 02DPR0014Y | Mtro. Jesús González Urdiano | Mtro. José Cupertino Oros Reyes |
| James S. Yglesias | 02DPR0593W | Mtra. Lorena Valdez Rivera | Mtro. Efraín López Alvarado |
| Luis Donaldo Colosio Murrieta | 02DPR0882N | Mtro. Efraín López Alvarado (ED) | Mtra. Paola Espinoza Araujo |
| Narciso Mendoza | 02DPR0012Z | Mtro. Armando Calderón Hernández (ED) | Mtro. Efraín López Alvarado |
| Ignacio Allende | 02DPR0556S | Mtro. Jesús Aarón Montero Meléndrez (ED) | Mtro. Efraín López Alvarado |
| José Ma. Pino Suárez | 02DPR0382S | Mtro. Armando Urzúa Osuna (ED) | Mtro. Efraín López Alvarado |

ED = encargado de despacho. Supervisión: CCT 02FIZ0094X, Camalú, C.P. 22910. Los asuntos de escuelas de San Quintín y de Ensenada se dirigen a su Jefatura de Primaria correspondiente; no se mezclan. El calendario que rige es el de la Secretaría de Educación de Baja California.

## Criterios de Tequio que no se deben cambiar sin preguntar

- Avance general por escuela: acuerdos 70 %, evidencias 20 %, SisAT 5 %, EIA 5 %. Es «a la fecha»: sin nada vencido es 100 %.
- Lo que no le aplica a una escuela cuenta como cumplido (para no perjudicar a las multigrado).
- En evidencias cuenta el cumplimiento de cada rubro, no la cantidad de archivos. Las carpetas «Contingencia…» y «Oficio…» no cuentan; «Logotipo» sí.
- SisAT: en el primer momento, 1.° grado queda fuera del análisis.
- Informe semanal a las escuelas los lunes a las 7:00 (no en vacaciones).
