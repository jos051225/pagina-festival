# Motions del Festival Pacífico (M110–M119)

> Los archivos conservan su nombre interno (`motions-marea.js`, `MOTIONS_marea.md`): el festival se llamaba MAREA en la v1 y pasó a **Festival Pacífico** en la v2.

Festival ficticio de reggae y salsa. Registro Expresivo, nivel A (GSAP 3.12.5 + ScrollTrigger locales). Catálogo de partida: `CATALOGO_motions_unificado.md` (M01–M109). **Último ID usado: M119 · siguiente: M120.**

Reglas aplicadas: sin `pin` ni control del scroll; solo `transform`, `opacity`, `filter` y `clip-path`; con `html.still` todo queda en su estado final y sin bucles; los bucles se pausan fuera de pantalla y con la pestaña oculta; sin 3D falso ni efectos líquidos; titulares con una sola copia visible; fondos con corte limpio (contraste continuo).

## 1. Reutilizados (copias sin cambios)

| ID | Nombre | Archivo | Dónde se usa |
|---|---|---|---|
| M02 | mask-rise-lines | motions-base.js | `<h1>` de cada página y nombre en la ficha |
| M04 | type-scramble | motions-base.js | Precios de pases y hora de la ficha |
| M06 | parallax-depth | motions-base.js | Foto del cartel (velocidad 0,94: unos 50 px de recorrido) |
| M07 | header-invert | motions-base.js | Cabecera: un solo interruptor `data-on` para fondo, texto y botones, sin transición de color |
| M08 | card-stagger-rise | motions-base.js | Cabezas de cartel, bloques de día y pases de la portada (`data-offsets="0"`) |
| M17 | section-handoff | motions-base.js | Manifiesto de la portada (corte limpio hacia la franja oscura, margen de `30vh + 24px` con movimiento) |
| M20 | hero-zoom-settle | motions-casas.js | Foto del cartel (escala 1,15 → 1 al recibir `motion:intro`). **v2:** M18 y M19 dejan de usarse aquí (siguen en la biblioteca): la entrada es M118 |
| M21 | word-blur-reveal | motions-casas.js | Entradillas y descripción de la ficha |
| M26 | list-active-highlight | motions-casas.js | Lista gigante del line-up (solo escritorio; atenuado en bruma, 6,2:1). **v2:** la foto la cambia M119 (derivado de M25, que sigue sin editar en la biblioteca) |
| M27 | scrub-text-fill | motions-casas.js | Manifiesto (el atenuado es un color, tinta suave 5,6:1, no opacidad) |
| M32 | slide-over-panel (modo capa) | motions-casas.js | Panel «Mi pedido» |
| M34 | corner-ticks-button | motions-casas.js | Botones principales de la portada |
| M35 | card-to-detail-expand | motions-casas.js (+ `Motion.expand.vuela` de motions-cuartocedro.js) | Tarjeta → ficha de artista |
| M96 | pixel-marquee | motions-empresa.js | Bucle de la marquesina de artistas (pausa fuera de pantalla) |
| M98 / M99 | quote-badge-bump, quote-line-merge | motions-empresa.js | Contadores de agenda y pedido; líneas del pedido |
| M102 | filter-reflow-flip | motions-cuartocedro.js | Filtros del line-up (17 casillas; en escritorio M26/M25 se rehacen con los visibles al terminar) |
| M105 | room-hotspots | motions-cuartocedro.js | Puntos del plano del recinto |

`motions-cuartocedro.js` se carga tal cual: solo se activan M102, M105 y `Motion.expand.vuela` (el resto no tiene marcado en este sitio; M103 depende de `window.BOLSA` y no se usa). No se cargan `visor3d.js`, Three.js, `motions-tarjetas.js` ni `motions-restaurante.js`.

**Derivados de Cuarto Cedro / catálogo:** M113 toma la idea de vuelo en arco de **M101** (no la reutiliza: el talón no es una miniatura); **M116 es derivado de M91** (ver ficha); **v2: M119 es derivado de M25** (ver ficha). M23 y M33 no se usan (lección de la v2.5).

## 2. Nuevos (en `sitio/assets/js/motions-marea.js`, todos [EXTENSIÓN])

### M110 · poster-assemble · revelado (carga) · rehecho en la v2
- **v2 (nuevo reparto del cartel):** el `<h1>` es la insignia del Festival Pacífico (`<img alt="Festival Pacífico · Música y mar">`, columna izquierda a toda la altura) y el gran texto display son las fechas «13—15 AGO» sobre el bloque magenta. Capas: bloques (clip-path inset desde su lado, 0,45 s, escalonado 0,07 s) · **insignia [data-pa="sello"] con «estampa»: escala 1,12 → 1, giro −4° → 0 y opacidad 0 → 1, 0,45 s, back.out(1.4), desde 0,05 s** · foto (polygon desde una franja, 0,6 s, desde 0,10 s) · letras de las fechas (yPercent 105 → 0, escalonado 0,05 s, desde 0,25 s; el espacio va como `\u00a0` para no colapsar en el inline-block) · textos (0,45 s). Si la entrada M118 está en curso al aplicarse (`html.con-sintonia`), M110 no toca foto ni insignia: llegan colocadas por M118 y M110 arma el resto alrededor. `el._pa` expone la línea de tiempo (M118 la completa al saltar). **Verificación v2:** termina en ≤ 1,3 s, a scroll 0 el cartel completo cabe en 1440×900 y cada bloque es el elemento visible en su centro; en 390 caben insignia (300 px), fechas, días y foto.
- **v1 (histórico):**
- **Mecanismo:** el cartel se arma por capas en ≤ 1,2 s, una vez por carga del sitio. 0,00 s: bloques `[data-pa="bloque"]` con `clip-path: inset()` desde su lado (`data-pa-desde`), 0,45 s, escalonado 0,07 s, expo.out. 0,10 s: foto `[data-pa="foto"]` con `clip-path: polygon()` desde una franja (`data-pa-inicio`) hasta su polígono del CSS, 0,6 s. 0,25 s: letras del nombre (cada letra es un span, una sola copia) suben desde una máscara, yPercent 105 → 0, 0,55 s, escalonado 0,05 s. 0,45 s: textos opacidad 0 → 1 e y 12 → 0, 0,4 s, escalonado 0,05 s.
- **Parámetros:** `data-duration` (1,2), `data-trigger` (`intro`: espera a la carga).
- **HTML:** `<section class="cartel" data-motion="poster-assemble">` con hijos `data-pa="bloque|foto|nombre|texto"`.
- **Con `still`:** no se aplica; el CSS ya es el cartel armado.
- **Verificación:** **cumple.** Medido: 1251 ms (1440) y 1252 ms (390) desde que arranca (`data-pa-ms`); a scroll 0 el cartel completo cabe en 1440×900 y cada bloque es el elemento visible en su centro. En 390 caben nombre, foto, fechas y botones.

### M111 · scroll-velocity-skew · recorrido
- **Mecanismo:** `skewX = −velocidad / 300` grados, limitado a ±6°, con `quickTo` 0,4 s power3.out (no rebasa); vuelve a 0 a los 120 ms sin scroll. Un ScrollTrigger por elemento, activo solo mientras cruza la ventana. Solo lee la velocidad.
- **Parámetros:** `data-max` (6, nunca más).
- **Dónde:** marquesina de artistas, nombre del cartel y titular de cabezas de cartel (en un `span.skew` interior, para no chocar con otros transforms).
- **Con `still`:** sin inclinación.
- **Verificación:** **cumple.** Prueba con rueda rápida: máximo medido 4,81° y 0,000° en reposo.

### M112 · digit-roll-countdown · estado
- **Mecanismo:** cuenta real a `2027-08-13T16:00:00-05:00`. Cada dígito es una columna 0–9 dentro de una máscara; cambia con `translateY` (transición CSS 0,5 s). Rótulos en plural desde `data-uno/data-otros`. Un `<time aria-live="polite">` se reescribe como mucho una vez por minuto. Entre apertura y `data-fin`: «El festival ya empezó»; después: «El festival terminó». Late cada segundo solo en pantalla y con la pestaña visible.
- **Parámetros:** `data-objetivo`, `data-fin`, `data-plantilla`, `data-en-curso(-pie)`, `data-terminado(-pie)` (todos los textos desde `interfaz.json`).
- **Con `still`:** números fijos al pintar, sin transición.
- **Verificación:** **cumple.** Reloj simulado (`page.clock.setFixedTime`) en cuatro fechas: antes (271 días), mismo día (0 d 5 h 30 min), en curso y después.

### M113 · ticket-stub-tear · interacción
- **Mecanismo:** `Motion.talon(talón, contador, alLlegar)`: una copia del talón se desprende por la perforación (borde en zigzag con `clip-path`, 14 px y 6° en 0,18 s) y vuela en arco al contador del pedido (idea de M101; escala 1 → 0,22, 0,5–0,85 s); se elimina al llegar y M98 hace saltar el contador.
- **Con `still`:** sin vuelo; el contador cambia al instante.
- **Verificación:** **cumple.** Un solo clon en vuelo, 0 restos, contador y total correctos.

### M114 · equalizer-bars · bucle
- **Mecanismo:** 12–20 barras con `scaleY` por keyframes CSS (duraciones y retrasos distintos por barra), **sin audio**, `aria-hidden`. `.is-pausada` fuera de pantalla y con la pestaña oculta.
- **Dónde:** foto activa del line-up (escritorio) y fichas.
- **Con `still`:** quietas.
- **Verificación:** **cumple.** En marcha en pantalla, pausado fuera; quieto con `still`.

### M115 · spotlight-iris-page-transition · transición
- **Mecanismo:** `Motion.iris(pintar, x, y)`: disco coral desde el punto del clic (o el centro) con `clip-path: circle()` (0,36 s); con la pantalla tapada se pinta la vista y se pausa la línea de tiempo global de GSAP; tras 30 ms el disco se abre desde el mismo punto (agujero con `clip-path: path(evenodd …)`, 0,36 s) y la capa se elimina. Una sola capa, sin escalonado, `pointer-events: none`.
- **Con `still`:** corte directo.
- **Verificación:** **cumple.** 766 ms medidos (límite 0,9 s), 0 nodos, `elementFromPoint` libre, GSAP reanudado; no corre en la carga ni en tarjeta → ficha. Fotogramas: `capturas/1440-M115-*.png`.

### M116 · grain-glow-bounded · fondo (derivado de M91)
- **Mecanismo:** como M91 (degradado y grano estáticos en CSS; brillo tenue que sigue al cursor con `quickTo` 1,4 s), pero escucha el puntero solo con el cartel en pantalla y la pestaña visible, quita la escucha al cambiar de vista (M91 la deja viva en cada visita de una SPA) y usa coordenadas relativas al elemento. Opacidad del brillo 0,1 con `mix-blend-mode: screen`.
- **Con `still`:** brillo oculto.
- **Verificación:** **cumple** (coste: dos `quickTo` por movimiento del puntero, cero cuando el cartel no está en pantalla).

### M117 · hour-scan-reveal · revelado
- **Mecanismo:** en el programa, al mostrar un día, una línea vertical recorre las horas (0,7 s, lineal) y cada bloque aparece con `clip-path` (0,35 s) cuando la línea pasa por su hora de inicio (`--ini`). En móvil, sin línea, los bloques aparecen en orden (0,05 s). `Motion.barrido(panel)` al cambiar de pestaña.
- **Con `still`:** bloques visibles, línea oculta.
- **Verificación:** **cumple** (el texto se recorta, nunca baja de opacidad: no afecta al contraste).


### M118 · radio-dial-tune-in · carga · [EXTENSIÓN] (v2)
- **Idea:** «Sintonía». Se entra al festival sintonizando una radio: el dial pasa por cinco emisoras (artistas del line-up) y cae en 101.7 · PACÍFICO. Reemplaza en este sitio a M18 → M19 → M20 (carga con contador y pila de fotos).
- **Mecanismo (una sola `gsap.timeline` de 3,6 s, expuesta en `Motion.sintonia.tl`; solo transform, opacity, filter y clip-path):**
  - 0,00–0,35: fondo azul noche con grano (5 %); aparecen la banda y el marco del visor (opacidad 0 → 1, 0,3 s), la aguja coral fija en el centro (scaleY 0 → 1, power3.out) y la lectura «88.0 MHz» (cifras tabulares). «Saltar» visible desde el inicio.
  - 0,35–2,25: la banda (reglilla a todo el ancho, 82–112 MHz, marcas cada 0,1 · 0,5 · 1 MHz con degradados repetidos, cifras 88–108 en Anton; impares más pequeñas y en bruma; 140 px por MHz en escritorio, 104 en móvil) se desliza en x de 88 a 101,85 con power1.out (rápida al principio, frenando). La lectura sigue la posición real de la aguja (onUpdate). La hora de paso por cada emisora sale de invertir la curva (q = 1 − (1 − p)²). En cada emisora: visor de rendija a ventana (clip-path polygon de 4 puntos, 0,05 s; 38 vw × 58 vh, en móvil 70 vw × 50 vh), foto duotono del artista (día), temblor horizontal ±6 px (keyframes en 0,2 s), grano que salta a 3 posiciones (opacidad 0,1, `mix-blend-mode: screen`), nombre del artista con scramble (M04, 0,32 s); cierre a los 0,22 s.
  - Aperturas medidas: 0,34 · 0,58 · 0,95 · 1,36 · 1,66 s (separaciones 0,24 · 0,37 · 0,41 · 0,30, irregulares), 220 ms cada una; máximo 3 en cualquier ventana de 1 s (contando la apertura final de 2,25 s).
  - 2,25–2,75: la banda se engancha en 101,7 (back.out(3), 0,3 s; viene de 101,85), la aguja late (scaleY 1 → 1,35 → 1, 0,3 s), «PACÍFICO» con scramble, el visor se abre a ventana (0,1 s) y luego a sangre (0,4 s, power3.inOut) con `escenario-noche`; tres ondas coral (scale 0,2 → 2,6, opacidad 0,6 → 0, 0,7 s, escalonadas 0,11 s desde 2,40 s).
  - 2,55–3,05: la insignia cae en el centro del visor con «estampa»: scale 1,35 → 1, rotation −5° → 0, back.out(1.6), 0,5 s; opacidad 0 → 1 en 0,12 s; su sombra (elipse) se encoge y rebota (scaleX 1,5 → 0,9 → 1).
  - 3,05–3,60: se apagan banda, aguja, nombre, lectura y botón (0,2 s). Al empezar el tramo se miden los rectángulos reales del cartel (`getBoundingClientRect` de `.cb-foto`, su `<img>` y `.cartel-sello`; el usuario pudo hacer scroll): el visor se encoge con clip-path hasta el polígono real de la foto del cartel (lee el `clip-path` calculado), la foto a sangre funde (0,35 s) con una copia colocada exactamente sobre la del cartel (misma caja, escala de M20 incluida y `object-position`), y la insignia viaja a la posición y tamaño de la del `<h1>` (x, y, scale; 0,4 s, power3.inOut). La capa se apaga en 0,15 s (3,45–3,60) y se elimina. Luego `motion:intro`: M110 arma el resto del cartel y M20 asienta la foto. Si no se puede medir, fundido de 0,15 s sin moverse (nunca un salto); `Motion.sintonia.ultimo` dice `alineado` o `fundido`.
- **Cuándo corre:** solo en `#/` como ruta inicial y una vez por sesión (`sessionStorage` `pacifico.sintonia`, con try/catch); `#/?intro=1` (o `?intro=1#/`) la fuerza. No corre al entrar directo a otra ruta, con `prefers-reduced-motion`, con `html.still` ni sin GSAP. Lo decide un script del `<head>` (`html.con-sintonia` tapa la página con un telón azul noche hasta que se monta la capa; se quita solo a los 4 s si algo falla) y `main.js` (monta la capa desde `VISTAS.sintonia()` y llama a `Motion.sintonia.run`).
- **Saltar:** botón «Saltar» (primer foco), Esc, Enter, Espacio o clic en cualquier parte salvo la banda: la portada queda en su estado final (cartel completo con `el._pa.progress(1)`, tweens de M20 completos) y la capa se apaga en 0,2 s. Medido: 187–258 ms desde Playwright.
- **Gesto:** arrastrar la banda (pointer, `touch-action: none` solo en `.sin-dial`) pausa la línea de tiempo y la banda sigue al puntero (la lectura también); al soltar vuelve a su sitio en 0,35 s y la línea de tiempo sigue hasta 101,7. Desactivado desde 2,15 s.
- **Accesibilidad:** la capa visual va `aria-hidden="true"`; el botón no. Cabecera, `<main>` y pie quedan `inert` mientras dura; al terminar vuelven y el foco va al `<h1>`. No usa `overflow: hidden` en el documento. 0 nodos al terminar. Fotosensibilidad: ≤ 3 aperturas por segundo, sin blancos, grano ≤ 10 %.
- **Carga:** la portada se pinta debajo; la capa no espera imágenes. Precarga las 5 fotos de emisora a 640 px y `escenario-noche` (WebP existentes); la insignia usa el mismo recurso que el cartel.
- **Parámetros (en `content/interfaz.json → ui.sintonia`):** `saltar`, `saltarAria`, `lectura` (`{freq} MHz`), `aviso` («Dial de demostración»), `emisoras` [{ `freq`, `id` de artista }] (5, en orden creciente; `build-data.mjs` lo valida), `final` { `freq`, `nombre`, `foto` }.
- **HTML (lo genera `VISTAS.sintonia()`):**
  ```html
  <div class="sintonia" data-desde="82">
    <div class="sin-capa" aria-hidden="true">
      <div class="sin-fondo"></div><div class="sin-grano"></div><div class="sin-marco"></div>
      <div class="sin-visor"><div class="sin-foto duo duo-vie" data-i="0" data-freq="89.1" data-nombre="Iris Calma"><img …></div> …
        <div class="sin-foto sin-final" data-freq="101.7" data-nombre="Pacífico"><img …></div><div class="sin-destino"><img …></div><div class="sin-ruido"></div></div>
      <div class="sin-ondas"><i></i><i></i><i></i></div><div class="sin-sombra"></div><img class="sin-sello" …>
      <div class="sin-dial"><div class="sin-banda" style="width:calc(var(--p) * 30)"><span class="sin-cifra" style="left:calc(var(--p) * 6)">88</span> … <i class="sin-marca" …></i></div></div>
      <div class="sin-aguja"></div><p class="sin-nombre"></p>
    </div>
    <div class="sin-pie"><div class="sin-lect" aria-hidden="true"><p class="sin-lectura" data-plantilla="{freq} MHz">88.0 MHz</p><p class="sin-aviso">Dial de demostración</p></div>
      <button type="button" class="sin-saltar" aria-label="Saltar la entrada y ver la portada">Saltar</button></div>
  </div>
  ```
- **API:** `Motion.sintonia.run(capa, { antes(rapido), despues(rapido) })` · `.tl` · `.aperturas` [{ini, fin}] · `.finalIni` · `.ultimo` · `.saltar()`. `window.__introDone` y `Motion.fireIntro()` se conservan como contrato (M110, M20 y M21 esperan `motion:intro`).
- **Con `still`:** no se monta; la portada aparece directa y armada.
- **Verificación:** **cumple.** `tests/v2.mjs` grupo `sintonia` (1440×900 y 390×844): una vez por sesión, `?intro=1`, no en `#/lineup` ni con movimiento reducido; duración 3,60 s; 5 aperturas de 220 ms, máx. 3 por segundo; solo propiedades permitidas; contraste de cifras, lectura, aviso y botón ≥ 6,22:1 sobre el fondo real; al terminar 0 nodos, sin inert, foco en el `<h1>`, cartel armado, traspaso `alineado`, `elementFromPoint` libre, sin `.pin-spacer` ni scroll horizontal; saltar con botón, Esc, Enter, Espacio y clic. Fotogramas en `capturas/v2-sintonia-{1440,390}-*.png` (t = 0,2 · 0,9 · 1,3 · 1,9 · 2,4 · 2,8 · 3,2 · 3,6).

### M119 · portrait-swap-safe · estado · [EXTENSIÓN] (v2) · derivado de M25
- **Mecanismo:** como M25 portrait-card-swap (tarjeta vertical con varias `.pc-img` que cambia cuando M26 emite `motion:active` con `{index, total}`), pero seguro ante cambios rápidos: **un solo índice activo**; en cada cambio `gsap.killTweensOf(todas las imágenes)`, las demás a `autoAlpha: 0` al instante y solo la entrante funde `opacity` 0 → 1 y `scale` 1,04 → 1 (≤ 0,3 s, power2.out; `visibility` se fija al instante). Al volver a aplicarse (los filtros rehacen M26/M102) quita el oyente anterior del mismo elemento; en `cleanup`, oyente y tweens fuera.
- **Por qué (medido en la v1):** M25 lanza `G.to(actual → 0, 0,3 s)` y `G.fromTo(nueva 0 → 1, 0,6 s)` sin matar los anteriores. Con scroll rápido, una foto que acaba de entrar recibe un fundido de salida más corto que su fundido de entrada aún vivo: el de salida termina primero y el de entrada la deja en 1. Saltando por la lista cada 40 ms, a los 800 ms de parar quedaban **13 de 17 fotos visibles al 100 % con 0 tweens vivos** (estado final erróneo, no transición), cada una con su pie de foto.
- **Parámetros:** `data-sync` (contenedor que emite `motion:active`), `data-duration` (≤ 0,3).
- **HTML:** `<div class="lu-retrato-in" data-motion="portrait-swap-safe" data-sync=".lu-cuerpo"><div class="pc-img"><div class="duo …"><img …></div></div> …</div>` (v2: sin `.pc-cap`; la lista ya dice nombre y horario).
- **Con `still`:** no se aplica; el CSS muestra solo la primera foto.
- **Verificación:** **cumple.** `tests/v2.mjs` grupo `lineup-pila` (1440×900, `scrollBy` cada 40 ms, 3 pasadas de ida y vuelta, medida a los 800 ms): exactamente 1 `.pc-img` visible con opacidad ≥ 0,9, 0 `.pc-cap`, ningún texto bajo la foto; igual con 3 filtros combinados y tras ir y volver a la ruta (0 tweens vivos de las fotos fuera de la ruta). Contra la v1 (`--base=versiones/v1/sitio`) falla: 13 visibles y 17 pies.

## 3. Verificación general
Ver `tests/e2e.mjs` (grupos `inicio`, `motions`, `still`, `contraste`) y el resumen del README. v2: además `tests/v2.mjs` (grupos `logo`, `lineup-pila`, `sintonia`). El catálogo maestro no se editó: al integrarlo, añadir M110–M119 (M110 en su versión v2) y fijar «siguiente libre: M120». **Último ID usado: M119 · siguiente: M120.**
