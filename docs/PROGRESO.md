# Progreso · Festival Pacífico

## Fase actual
**v2 entregada salvo la batería completa de una pasada** (ver CAMBIOS_v2.md → Resultados).

## Hecho (v2)
- §0 Versionado: `versiones\v1\sitio\` (+ `e2e-v1.mjs`), `/versiones/` en `.gitignore`.
- A · Logo y nombre: insignia con transparencia (sync-images → hacerLogo), cabecera/cartel/pie/favicon, «Festival Pacífico», paleta ajustada (coral, ámbar), M110 rehecho.
- B · Line-up: sin pies de foto, M119 portrait-swap-safe (causa medida: 13/17 fotos visibles en la v1).
- C · Sintonía: M118 radio-dial-tune-in con saltar, gesto de arrastre, inert y foco.
- D · Pruebas: tests/v2.mjs 43/43, textos 6/6, e2e por grupos en verde; verificar-sitio OK (4,82 MB); dist\pacifico.html.

## Pendiente
- Correr `npm test` completo una vez (se cortó por memoria del equipo): faltan agenda, entradas, plano, menú, móvil, contraste y capturas de páginas en la v2.
- Integrar M110 (v2) y M111–M119 en el catálogo maestro (siguiente libre: M120).
- Datos reales por confirmar (lugar, contacto, venta).

## Notas para retomar
- `npm run construir` · `npm run test:textos` · `npm run test:v2` · `npm test` (≈ 12 min; `--rapido`, `--solo=grupo`).
