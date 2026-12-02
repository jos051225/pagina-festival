# Festival Pacífico · reggae y salsa frente al mar (sitio de demostración)

**Versión 2** (Festival Pacífico: logo e insignia nuevos, line-up sin fotos apiladas y entrada «Sintonía»). Detalle en `CAMBIOS_v2.md`. La v1 (MAREA) está copiada en `versiones\v1\sitio\` (solo local: `/versiones/` no se sube).

**Todo es ficticio:** festival, artistas (las 8 personas de las fotos también), fechas, precios y datos de contacto. Lo dicen el pie de todas las páginas y el rótulo «Artistas ficticios · demostración» del line-up y de cada ficha.

Registro **Expresivo** (cartelería: tipografía enorme, bloques de color, contraste fuerte) · nivel **A** (HTML, CSS y JS sin framework; GSAP 3.12.5 + ScrollTrigger locales). El contenido sale de `content\*.json`.

## Verlo
- **Con servidor (recomendado):** `npm run dev` y abre http://localhost:5173 (Ctrl + C para detener). El servidor distingue mayúsculas, como Netlify.
- **Sin servidor:** doble clic en `dist\pacifico.html` (un solo archivo con todo incrustado) o en `sitio\index.html`.

## Páginas (rutas con `#`, funcionan por `file://`)
| Ruta | Página |
|---|---|
| `#/` | Inicio: entrada «Sintonía» (M118, solo la primera vez por sesión; `#/?intro=1` la repite), cartel con la insignia que se arma (M110), cuenta regresiva (M112), marquesina (M111), manifiesto (M27), cabezas de cartel, días, pases y recinto |
| `#/lineup` | Line-up con filtros por día, género y escenario (M102); en escritorio, lista gigante con foto que cambia (M26/M119) |
| `#/lineup/<id>` | Ficha de artista (17), con duotono del día, ecualizador decorativo (M114) y «Añadir a mi agenda» |
| `#/programa?dia=vie` | Pestañas Vie/Sáb/Dom y rejilla escenario × hora (M117); en móvil, lista por escenario |
| `#/agenda` | Mi agenda (en este navegador), con avisos de cruce de horarios y «Copiar mi agenda» |
| `#/entradas` | Talones (M113), cantidades (máx. 10 por tipo), camping y panel «Mi pedido» (M32) con mensaje de WhatsApp de demostración |
| `#/recinto` | Plano ilustrado en SVG con puntos (M105) |
| `#/info` | Preguntas frecuentes, normas, accesibilidad y contacto |
| otra cualquiera | 404 con enlace al inicio |

## Estructura
```
Festival de musica\           ← raíz del repo
  sitio\                      ← LO ÚNICO que publica Netlify (index.html, assets\, imagenes\ *.webp, robots.txt)
  content\                    ← textos y datos (JSON) · imagenes.json lo genera sync-images
  design\                     ← tokens.json (colores, fuentes, tiempos) y medición de la paleta
  tests\  docs\               ← pruebas y progreso
  Imagenes\                   ← PNG originales (solo local, no se suben)
  dist\  capturas\  _to_delete\
  build-all.mjs  build-data.mjs  sync-images.mjs  build-standalone.mjs  verificar-sitio.mjs  serve.mjs
```

## Los JSON
| Archivo | Qué contiene |
|---|---|
| `marca.json` | Nombre corto (`Pacífico`) y completo (`Festival Pacífico`), texto alternativo del logo, lema, fechas, apertura y fin (cuenta regresiva), lugar, moneda, número de WhatsApp de demostración, avisos |
| `interfaz.json` | Rótulos por zona (entrada «Sintonía» con sus emisoras y frecuencias ficticias, cabecera, menú, filtros, panel, plano, 404, cuenta regresiva…), plurales `{uno, otros}` y aria-labels |
| `textos.json` | Textos de cada página |
| `artistas.json` | Los 17 artistas: día, escenario, horas, foto, encuadre (`posicion`), género, `familia` (filtro), descripción, alt |
| `programa.json` | Días, escenarios y horario de la rejilla |
| `entradas.json` | Pases, precios, camping y máximo por tipo |
| `recinto.json` | Puntos del plano en % (ordenados de arriba abajo) |
| `info.json` | Preguntas, normas y accesibilidad |

## Cómo cambiar un texto
1. Busca la frase en `content\` (casi todo está en `textos.json` o `interfaz.json`).
2. Cámbiala y guarda.
3. `node build-data.mjs` (o `npm run construir` para todo). Si escribiste una clave que no existe, el script lo dice y se detiene.

## Cómo cambiar un artista
1. En `content\artistas.json` edita su fila: `nombre`, `dia` (`vie|sab|dom`), `escenario` (`mayor|sombra|soundsystem`), `inicio`/`fin` (`HH:MM`; después de medianoche, p. ej. `00:15`), `descripcion`, `alt`.
2. Para otra foto: deja el PNG en `Imagenes\` con un nombre en minúsculas sin espacios y pon ese nombre en `foto`; `posicion` ajusta el recorte (`"50% 25%"` = centrado, rostro arriba).
3. `npm run construir`. `build-data.mjs` falla si dos sets se pisan en el mismo escenario, si falta la foto o si un día queda sin cabeza de cartel (`"cabeza": true`, una por día).

## Comandos (PowerShell, dentro de la carpeta)
```powershell
npm install            # una vez
npm run dev            # servidor local
npm run construir      # imágenes → datos → archivo único → verificación
npm test               # pruebas e2e (Playwright); --rapido sin capturas
npm run test:textos    # ningún texto escrito en el código + prueba de ida y vuelta + «MAREA» ya no es el nombre
npm run test:v2        # pruebas nuevas de la v2: logo, line-up sin apilado, entrada «Sintonía»
```

## Publicar en Netlify desde GitHub
Netlify no compila nada: se publica `sitio\` tal cual. Antes de cada commit, `npm run construir`.

1. Construye y verifica:
   ```powershell
   npm run construir
   ```
2. Crea el repositorio local (una sola vez):
   ```powershell
   git init -b main
   git add .
   git status
   ```
   En `git status` **no** deben aparecer `node_modules`, `Imagenes\*.png`, `Imagenes\*.jpeg`, `dist\`, `capturas\`, `versiones\` ni `_to_delete\` (los excluye `.gitignore`). Sí aparecen `sitio\`, `content\`, `design\`, `tests\`, `docs\`.
3. Primer commit:
   ```powershell
   git commit -m "Festival Pacífico: sitio de demostración"
   ```
4. Crea un repositorio **privado** vacío en github.com (sin README) y conéctalo:
   ```powershell
   git remote add origin https://github.com/TU-USUARIO/festival-pacifico.git
   git push -u origin main
   ```
5. En Netlify: *Add new site* → *Import an existing project* → GitHub → el repositorio. **Publish directory:** `sitio` · **Build command:** vacío (ya lo dice `netlify.toml`). *Deploy*.
6. **Actualizar:** cambia los JSON → `npm run construir` → `git add .` → `git status` → `git commit -m "…"` → `git push`. Netlify publica solo.

**Fallos típicos**
- *Una imagen se ve en local y no en Netlify:* mayúsculas. Netlify (Linux) distingue `Imagenes` de `imagenes`. `verificar-sitio.mjs` lo detecta y el servidor local también da 404.
- *Cambié el JSON y no se ve:* faltó `node build-data.mjs` (el sitio lee `sitio\assets\js\data.js`, que se genera) o faltó el commit de `sitio\`. Recarga con Ctrl + F5.
- *El sitio publicado sale en blanco:* el *Publish directory* no es `sitio`.
- *Sube muy lento o pesa mucho:* revisa que no entraron PNG ni `node_modules` (`git status`).

## Pruebas (resumen de la última ejecución, v2)
- **Verificado en la v2:**
  - `tests/v2.mjs`: **43/43** (logo, lineup-pila, sintonía a 1440 y 390). Se corrió antes del último ajuste (respaldo con `setTimeout` al saltar); ese ajuste se verificó después con el grupo `motions` de e2e (11/11).
  - `tests/textos.mjs`: **6/6** (incluye la prueba nueva: «MAREA» no aparece como nombre del festival en ninguna ruta renderizada).
  - `tests/e2e.mjs` por grupos: `rutas` 76/76 (1440, 390, 375 y las 17 fichas), `inicio` 15/15 (sintonía ≤ 3,8 s hasta `motion:intro`; M110 ≤ 1,3 s; imágenes de la carga inicial **0,74 MB** a 1440 y 0,49 MB a 390), `motions` 11/11, `lineup`, `still` y `file` (incluye `dist\pacifico.html` por `file://`) en verde.
  - `verificar-sitio.mjs`: OK · 74 archivos · **4,82 MB** · sin avisos. `dist\pacifico.html`: 2,77 MB.
- **Pendiente:** la batería completa de una sola pasada se interrumpió dos veces: la primera por la prueba M112 de reloj simulado (ya corregida) y la segunda porque Claude Code la detuvo por falta de memoria en el equipo (no fue un fallo de las pruebas). **No se volvieron a correr en la v2** los grupos `agenda`, `entradas`, `plano`, `menu`, `movil`, `contraste` ni `capturas`, que no dependen de los tres cambios salvo el contraste de la portada (nuevo reparto del cartel; los pares de color solo mejoraron o quedaron igual). Por eso el peor contraste continuo medido sigue siendo el de la v1 (**4,68:1**) y las capturas de páginas en `capturas\1440-*.png` / `390-*.png` son todavía las de la v1. Para completarlo: `npm test` (≈ 12 min).
- Capturas nuevas: `capturas\v2-sintonia-{1440,390}-*.png` (8 fotogramas cada una, revisados), `capturas\v2-lineup-salto-*.png`, `capturas\v2-logo-fondos.png`.
- v1 (referencia): e2e 232/232, textos 5/5, peor contraste 4,68:1, 4,45 MB.

## Cómo cambiar el logo o la entrada
- **Logo:** reemplaza `Imagenes\logo-pacifico.jpeg` (fondo oscuro y liso alrededor de la insignia) y ejecuta `npm run construir`: `sync-images.mjs` recorta la insignia con transparencia, genera los tres WebP, `favicon.png` y `apple-touch-icon.png`. Revisa `capturas\v2-logo-fondos.png` tras `npm run test:v2`.
- **Emisoras de la «Sintonía»:** en `content\interfaz.json → ui.sintonia.emisoras` cambia `freq` (en orden creciente, entre 88 y 108) e `id` de artista; `final.freq` es donde se engancha (101.7). `build-data.mjs` se detiene si algo no cuadra. Al mover frecuencias, corre `npm run test:v2 -- --solo=sintonia`: comprueba que no haya más de 3 aperturas del visor por segundo.

## Decisiones y pendientes

**v2:** ver `CAMBIOS_v2.md → Decisiones` (nombre «Pacífico», paleta ajustada al logo, curva de la banda, claves internas que conservan «marea»).

**v1:**
**Decisiones tomadas sin consultar**
- **Magenta `#D6359C` → `#E04DAA`:** con el original ni el blanco (4,33:1) ni el azul noche (4,35:1) llegaban a 4,5:1. Ahora todos los bloques de color (coral, ámbar, magenta) llevan texto azul noche: una sola pareja por fondo.
- **Tipografías:** Anton (display) y DM Sans (texto), locales desde `@fontsource`; Ñ y tildes en mayúsculas comprobadas (máscaras con aire arriba).
- **Géneros del filtro:** tres familias (`reggae`, `salsa`, `fusion` = «Fusión y más») en `artistas.json → familia`; el selecta y el jazz latino van en «Fusión y más», el dub en reggae.
- **M91 → M116 (derivado):** M91 deja un listener de puntero vivo en cada visita de una SPA y no se detiene fuera de pantalla; el derivado sí.
- **M117 creado** (barrido de horas en el programa). M118+ libres.
- **Plano en móvil:** se desplaza en horizontal dentro de su marco (680 px de ancho) para que los puntos de 48 px no se solapen; la página no tiene scroll horizontal.
- **Camping:** complemento por persona que se suma a cualquier pase (sin regla de que exija un pase de 3 días).
- **Precarga de fuente quitada:** con `crossorigin` fallaba por `file://`.
- **Cabecera siempre opaca** (nunca transparente sobre fotos) para no depender del contraste con la imagen.

**Pendientes / por confirmar (contenido real)**
- Lugar exacto, dirección, teléfono, correo, transporte, estacionamiento, edad mínima, venta real y condiciones.
- Si se quiere edición sin código, el siguiente paso natural es A + hoja de Google para line-up y horarios.
