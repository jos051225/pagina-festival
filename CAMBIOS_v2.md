# Cambios v2 · Festival Pacífico

La v2 trae tres cambios sobre la v1 (MAREA): (1) logo nuevo y nombre, (2) arreglo del line-up, (3) una entrada nueva. Lo demás no se tocó. La v1 queda copiada en `versiones\v1\sitio\` (fuera de Git: `/versiones/` en `.gitignore`), con su batería en `versiones\v1\e2e-v1.mjs`.

## 1 · Logo nuevo y nombre

**Qué había.** Un sol y una ola en SVG de 34 px junto a «MAREA», el nombre gigante en el cartel y «MAREA» en el pie.

**Qué cambió.**
- **Nombre:** `content\marca.json` → `nombre: "Pacífico"`, `nombreCompleto: "Festival Pacífico"`, `logoAlt`, `logoLeyenda`. Nueva variable de texto `{marcaCompleta}` (en `textos.js` y `build-data.mjs`) para títulos, descripción, `noscript`, aria de inicio, agenda copiada y mensaje de WhatsApp. «Por qué MAREA» → «Por qué Pacífico». README, `package.json` (`festival-pacifico` 2.0.0), `serve.mjs`, comentarios de cabecera, pruebas y `build-*.mjs` al día; `dist\marea.html` → `dist\pacifico.html` (el viejo, en `_to_delete\marea-v1.html`). Quedan igual «Saxo Marea», «Marejada Sur», los nombres internos (`motions-marea.js`, `MOTIONS_marea.md`, `window.MAREA`, `window.MAREA_EMBED`, `MAREA_TIEMPO`) y la clave `marea.*` de `localStorage` (cambiarla borraría la agenda y el pedido guardados de quien ya visitó).
- **Logo preparado** (original intacto en `Correciones para version 2\`; copia en `Imagenes\logo-pacifico.jpeg`). `sync-images.mjs → hacerLogo()`: fondo = píxel oscuro y neutro (máx ≤ 80, máx − mín ≤ 22, azul − rojo ≤ 8 ≈ 9 % de tolerancia; el criterio de tono impide que el azul noche del sello, rgb 24 30 46, cuente como fondo) → relleno por inundación desde los 4 bordes → solo el componente conexo más grande (1 347 817 px; las motas sueltas desaparecen) → máscara erosionada 1 px y alisada 0,7 px, con el color de los píxeles semitransparentes tomado de sus vecinos interiores → recorte (1299 × 1358). Salidas: `logo-pacifico-320/640/1024.webp` (36 / 93 / 190 KB; alfa sin pérdida para no dejar píxeles sueltos), `sitio\favicon.png` (192, transparente, 24 KB) y `sitio\apple-touch-icon.png` (180, sobre azul noche porque iOS rellena de negro, 18 KB). `verificar-sitio.mjs` acepta esos dos PNG y ningún otro.
- **Dónde se usa:** cabecera (insignia de 48 px, 44 px bajo 1000 px y 40 px bajo 420 px, + «PACÍFICO» como texto en Anton); **portada**: el `<h1>` contiene solo la insignia (`alt="Festival Pacífico · Música y mar"`), en la columna izquierda a toda la altura del cartel (544 px de 1320 a 1440×900 = 41 %; 300 px a 375); el gran texto display son las fechas «13—15 AGO» sobre el bloque magenta; pie (insignia de 160 px, 120 bajo 420 px, + «Festival Pacífico»); favicon. El cartel se reparte: insignia (col. 1–5, filas 1–3) · fechas magenta (6–12) · foto (6–9) · días (10–12) · lugar ámbar con botones (6–9) · cuenta (10–12). En móvil: insignia, fechas, días en una fila, foto, lugar, cuenta.
- **M110 rehecho** para el nuevo reparto (ver `MOTIONS_marea.md`): la insignia entra con «estampa» (escala 1,12 → 1, giro −4° → 0, 0,45 s).
- **Paleta ajustada al logo** (medida con un histograma de la insignia: coral ≈ #F07860, naranja ≈ #F09048, azul noche ≈ #18183A): coral `#FF5B3A → #F2735A`, ámbar `#FFB547 → #FCA448`. Contrastes: noche sobre coral 6,04 → 6,60:1, noche sobre ámbar 9,43:1. Azul noche y magenta **sin cambios**: acercar el azul noche al del logo bajaba el par noche/magenta (el peor de la v1, 4,68:1 con textura) por debajo de 4,5.

**Verificación.** `tests\v2.mjs` grupo `logo`: los 3 WebP con alfa y bajo el límite; contorno de la insignia de 1024 sin halo (0,8 % de píxeles grises oscuros en el borde, 0 píxeles sueltos visibles); «MAREA» no aparece en ninguna de las 9 rutas, 1 `<h1>` por ruta, cabecera opaca; insignia de cabecera 48 px y 40 px a 375; `<h1>` del cartel = insignia ≥ 38 %; favicon y apple-touch enlazados; sin scroll horizontal a 375. Composición de la insignia sobre azul noche, papel y coral: `capturas\v2-logo-fondos.png`. `tests\textos.mjs` (c) falla si «MAREA» aparece como nombre del festival en el HTML renderizado de cualquier ruta.

## 2 · Line-up: fotos y pies de foto que se apilaban

**Causa real (medida antes de tocar nada).** `tests\v2.mjs --solo=lineup-pila --base=versiones/v1/sitio`: tras saltar por la lista con `scrollBy` cada 40 ms (3 pasadas de ida y vuelta), a los 800 ms de parar quedaban **13 de 17 `.pc-img` visibles al 100 %, con 0 tweens vivos**, y 17 `.pc-cap` (26 líneas de texto bajo la foto). No era una transición a medias sino un estado final erróneo: M25 (`motions-casas.js`) hace `G.to(actual → autoAlpha 0, 0,3 s)` y `G.fromTo(nueva 0 → 1, 0,6 s)` sin matar los tweens anteriores; si llega otro `motion:active` antes de 0,6 s, la foto que estaba entrando recibe un fundido de salida de 0,3 s que termina **antes** que su fundido de entrada, y este último la deja en 1. Cada `.pc-img` llevaba además su pie (nombre + horario), por eso los textos se superponían. Con filtros: 3 pies con 1 foto.

**Qué cambió.**
- `vistas.js → retratos()`: sin pies de foto (la lista ya dice nombre y horario). CSS de `.pc-img` sin la fila del pie; `.pc-cap` eliminado.
- **M119 `portrait-swap-safe`** (derivado de M25; M25 sin editar): un solo índice activo, `killTweensOf` de todas las fotos en cada cambio, las demás a `autoAlpha: 0` al instante y solo la entrante funde opacity/scale en ≤ 0,3 s; al volver a aplicarse (filtros) quita su oyente anterior; en cleanup, oyente y tweens fuera. `lu-retrato-in` usa M119; la rehecha de M26/M102 al filtrar se conserva.

**Verificación.** `lineup-pila` (v2): 1 foto visible con opacidad ≥ 0,9, 0 pies, 0 textos bajo la foto — tras el salto, con Domingo + Mayor + Fusión y tras ir a `#/programa` y volver (0 tweens de las fotos vivos fuera de la ruta). Fotogramas del salto: `capturas\v2-lineup-salto-{8,18,28}.png`. Grupos `lineup` de la v1 siguen en verde.

## 3 · Entrada nueva: «Sintonía» (M118)

**Qué había.** `.loader` con M18 → M19 → M20 (logo sobre pila de fotos con contador, foto que crece, logo que vuela a la cabecera), ya usado en otras páginas.

**Qué cambió.**
- Fuera de la portada el `.loader`, su CSS, M18 y M19 (siguen en la biblioteca); fuera `ui.carga` y `tx.inicio.fotosCarga`. M20 sigue en la foto del cartel.
- **M118 `radio-dial-tune-in`** (`motions-marea.js`, ficha completa en `MOTIONS_marea.md`): se entra sintonizando una radio. Una sola línea de tiempo de 3,6 s (`Motion.sintonia.tl`): banda de frecuencias 82–112 MHz con cifras 88–108, aguja coral fija, lectura que sigue a la aguja; cinco emisoras ficticias (Iris Calma 89.1, Metales de Altamar 92.3, Congas del Muelle 96.2, Selecta Faro 99.4, Saxo Marea 100.9) abren un visor de 220 ms con la foto duotono, temblor ±6 px, grano a saltos y nombre con scramble; enganche en 101.7 · PACÍFICO, foto a sangre y tres ondas; la insignia cae con estampa; el visor se encoge hasta la foto del cartel y la insignia viaja a la del `<h1>` (medidas reales al empezar el tramo); luego M110 arma el resto. Todo el texto en `interfaz.json → ui.sintonia` (con «Dial de demostración»). Sin audio.
- **Cuándo:** solo en `#/` como ruta inicial y una vez por sesión (`sessionStorage`, con try/catch); `#/?intro=1` la fuerza. No en otra ruta, ni con movimiento reducido, `still` o sin GSAP. Saltar con botón (primer foco), Esc, Enter, Espacio o clic en el fondo → portada final en ≤ 350 ms. App `inert` mientras dura; foco al `<h1>` al final; 0 nodos.
- **Gesto opcional implementado:** arrastrar la banda pausa la animación; al soltar vuelve y sigue.
- `main.js`: arranque nuevo (decide, monta la capa de `VISTAS.sintonia()`, pone `inert`, completa la portada al saltar). `index.html`: script del `<head>` que decide y pone el telón `html.con-sintonia` (se quita solo a los 4 s si algo falla). `build-data.mjs` valida las emisoras (5, crecientes, artistas existentes, foto final).

**Verificación.** `tests\v2.mjs` grupo `sintonia` (1440×900 y 390×844), ver «Resultados».

## Archivos

| Archivo | Cambio |
|---|---|
| `content\marca.json`, `interfaz.json`, `textos.json` | Nombre, `{marcaCompleta}`, `ui.sintonia`, fechas «13—15 AGO»; fuera `ui.carga`, `fotosCarga`, `nombreAria`, `mes` |
| `design\tokens.json` (→ `tokens.css`) | Coral y ámbar ajustados al logo |
| `sitio\index.html` | Favicon/apple-touch, script de la sintonía, insignia en cabecera y pie, sin `.loader` |
| `sitio\assets\css\estilos.css` | Sintonía, cartel nuevo, marca, pie, retratos sin pie |
| `sitio\assets\js\vistas.js` | Cartel con la insignia en el `<h1>`, `retratos()` sin pie, `sintonia()` |
| `sitio\assets\js\main.js` | Arranque con la sintonía (sin cargador) |
| `sitio\assets\js\motions-marea.js` | M110 rehecho, M118, M119 |
| `sitio\assets\js\textos.js`, `build-data.mjs` | `{marcaCompleta}`; validación de `ui.sintonia` |
| `sync-images.mjs` | `hacerLogo()` (insignia con transparencia, favicon, apple-touch) |
| `build-standalone.mjs`, `build-all.mjs` | `dist\pacifico.html`, logo 640 e iconos incrustados |
| `verificar-sitio.mjs` | Acepta `favicon.png` y `apple-touch-icon.png` |
| `tests\v2.mjs` (nuevo), `tests\e2e.mjs`, `tests\textos.mjs` | Pruebas nuevas; e2e adaptado (sintonía en vez de cargador, nombre, `<h1>` insignia, archivo único) |
| `package.json`, `serve.mjs`, `.gitignore` | Nombre, `test:v2`; `/versiones/` y `/Imagenes/*.jpeg` |
| `Imagenes\logo-pacifico.jpeg` | Copia del logo (local) |

## Decisiones

- **Nombre «Festival Pacífico» / «Pacífico»**, como dice el logo (decisión del prompt; se cambia en un solo lugar: `content\marca.json`).
- **Claves internas con «marea» se conservan** (`window.MAREA`, `localStorage marea.*`, archivos de código): no se ven y renombrarlas perdería datos guardados.
- **Paleta:** solo coral y ámbar se acercan al logo; azul noche y magenta quedan (ver §1).
- **Banda con `power1.out` en vez de `expo.out`:** con `expo.out` (o `power2.out`, que en GSAP es cúbica) la banda frena tanto que las últimas emisoras quedaban a < 0,3 MHz del final o se pasaba de 3 aperturas por segundo. `power1.out` sigue siendo «rápida al principio y frenando», reparte las 5 emisoras con separaciones irregulares (0,24 · 0,37 · 0,41 · 0,30 s) y deja máximo 3 por segundo. El «enganche» lo da un pequeño rebase a 101,85 y vuelta a 101,7 con back.out(3).
- **Visor con `clip-path: polygon` de 4 puntos** (no `inset`): permite pasar sin cortes de rendija → ventana → sangre → el polígono inclinado real de la foto del cartel.
- **Traspaso con copia de la foto del cartel** (`.sin-destino`) colocada sobre la del cartel con su escala de M20: así el visor aterriza en el mismo encuadre y el fundido final es invisible.
- **Reglilla 82–112 MHz** (cifras 88–108) para que la banda llene la pantalla al empezar y al terminar.
- **Marco del visor** (cuatro esquinas finas en bruma) para que la ventana se lea también cuando está cerrada entre emisoras.
- **Fotos de emisora a 640 px fijos** (sin `srcset`) para no cargar las de 1280 en pantallas densas.
- **apple-touch-icon sobre azul noche** (iOS rellena la transparencia de negro).
- **e2e de la v1 adaptado** donde la v2 cambia lo que se medía (carga ≤ 2,2 s → sintonía ≤ 3,8 s; nombre gigante → insignia en el `<h1>` y fechas; `dist\pacifico.html`; en móvil la cuenta queda bajo el pliegue y no se exige que sea visible a scroll 0). Copia del original en `versiones\v1\e2e-v1.mjs`.
- **Al saltar, M110 y M20 se completan al instante** para que la portada quede «final, nunca a mitad».
- **La red de seguridad de la sintonía** salta sola a los 7 s si la capa sigue montada.

## Resultados

- **Verificado en la v2:**
  - `tests/v2.mjs`: **43/43** (logo, lineup-pila, sintonía a 1440 y 390). Se corrió antes del último ajuste (respaldo con `setTimeout` al saltar); ese ajuste se verificó después con el grupo `motions` de e2e (11/11).
  - `tests/textos.mjs`: **6/6** (incluye la prueba nueva: «MAREA» no aparece como nombre del festival en ninguna ruta renderizada).
  - `tests/e2e.mjs` por grupos: `rutas` 76/76 (1440, 390, 375 y las 17 fichas), `inicio` 15/15 (sintonía ≤ 3,8 s hasta `motion:intro`; M110 ≤ 1,3 s; imágenes de la carga inicial **0,74 MB** a 1440 y 0,49 MB a 390), `motions` 11/11, `lineup`, `still` y `file` (incluye `dist\pacifico.html` por `file://`) en verde.
  - `verificar-sitio.mjs`: OK · 74 archivos · **4,82 MB** · sin avisos. `dist\pacifico.html`: 2,77 MB.
- **Pendiente:** la batería completa de una sola pasada se interrumpió dos veces: la primera por la prueba M112 de reloj simulado (ya corregida) y la segunda porque Claude Code la detuvo por falta de memoria en el equipo (no fue un fallo de las pruebas). **No se volvieron a correr en la v2** los grupos `agenda`, `entradas`, `plano`, `menu`, `movil`, `contraste` ni `capturas`, que no dependen de los tres cambios salvo el contraste de la portada (nuevo reparto del cartel; los pares de color solo mejoraron o quedaron igual). Por eso el peor contraste continuo medido sigue siendo el de la v1 (**4,68:1**) y las capturas de páginas en `capturas\1440-*.png` / `390-*.png` son todavía las de la v1. Para completarlo: `npm test` (≈ 12 min).
- Capturas nuevas: `capturas\v2-sintonia-{1440,390}-*.png` (8 fotogramas cada una, revisados), `capturas\v2-lineup-salto-*.png`, `capturas\v2-logo-fondos.png`.

## Para la v3 (visto sin tocar)

- Las fotos de emisora usan el `object-position` de las tarjetas; en el visor cuadrado de escritorio algunas caras quedan bajas (p. ej. Iris Calma). Se podría añadir un encuadre propio por artista para el visor.
- Al rebobinar la línea de tiempo (solo pasa en pruebas con `seek` hacia atrás) los `call` del nombre vuelven a dispararse y puede quedar un nombre puesto en un fotograma entre emisoras.
- En la prueba M112 (reloj simulado) la sintonía tarda 7 s en quitarse sola (red de seguridad); convendría que esa prueba entre con `#/` ya visto en la sesión.
- La portada en móvil deja la cuenta regresiva bajo el pliegue (la insignia ocupa ~300 px).
- `window.MAREA` y la clave `marea.*` de `localStorage` podrían migrarse a `pacifico.*` copiando los datos guardados.
