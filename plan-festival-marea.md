# Plan: web de festival de música ficticio «MAREA»

(Documento de traspaso. Marca, fecha y artistas son de demostración y cambiables.)

## Decisiones de base
- **Género:** reggae y salsa (sin electrónica). Artistas **ficticios con rostro** (8 imágenes de personas inventadas, no parecidas a nadie real); el público sigue de espaldas. Rótulo visible «Artistas ficticios · demostración» en el line-up, las fichas y el pie.
- **Registro:** Expresivo (cartelería: tipografía enorme, bloques de color, contraste fuerte). Nivel **A** (HTML/CSS/JS, GSAP/ScrollTrigger locales). Opcional: A + hoja de Google para line-up y horarios.
- **Paleta provisional:** azul noche `#0B1020`, coral `#FF5A3C`, amarillo `#F4E04D`, papel `#F3EBDD`. Tipografías: una display condensada o muy gruesa + una sans legible, locales.
- **Fecha, lugar y artistas ficticios**, rotulados como demostración. Sin estadísticas, patrocinadores ni «ediciones anteriores» inventadas. Precios en `B/.`.
- **Lecciones de Cuarto Cedro integradas desde la v1** (para evitar la v2 y la v2.5): páginas reales desde el principio; todo el texto en JSON (`interfaz.json`, `textos.json`); carpeta `sitio\` + `netlify.toml` + `.gitignore` desde el inicio; menú móvil con fondo opaco; contraste ≥ 4,5:1 en **todos** los instantes (cambios de fondo con corte limpio); transiciones sin siluetas escalonadas; en móvil la foto va antes que su botón.

## Páginas
`#/` inicio · `#/lineup` y `#/lineup/<id>` · `#/programa` (3 días × escenarios) · `#/entradas` · `#/recinto` (plano con puntos, gastronomía, camping, cómo llegar «por confirmar») · `#/info` (preguntas frecuentes, normas).

## Motions
**Reutilizar:** M18–M20 (carga con fotos), M21, M02, M04, M25+M26 y M29 (line-up), M27 (manifiesto), M31 (horarios), M91 (fondo con grano y brillo), M56 (eco del titular), M73 (texto circular), M105 (puntos del plano), M32 (panel de entradas), M101 y M103 (vuelo y mensaje de la cotización), M77 (cortina).
**Nuevos propuestos** (IDs desde el siguiente libre): `poster-assemble` (cartel que se arma con bloques de color al hacer scroll), `scroll-velocity-skew` (marquesina y titulares que se inclinan según la velocidad), `digit-roll-countdown` (cuenta regresiva con dígitos que ruedan), `ticket-stub-tear` (la entrada se desprende al añadirla y vuela al contador), `equalizer-bars` (barras de ecualizador en bucle, sin audio). Con artistas ficticios con rostro: tarjeta de artista con duotono por día (filtro) y cambio de foto al recorrer la lista.
**Reglas fijas del catálogo:** sin `pin` ni control de scroll, solo `transform`, `opacity`, `filter` y `clip-path`, `html.still`, sin 3D falso ni líquidos.

## Pendiente antes del prompt
1. Imágenes (ver `IMAGENES_festival.md`).
2. Integrar M104–M109 de Cuarto Cedro en `CATALOGO_motions_unificado.md` para que el festival arranque desde el ID correcto.
