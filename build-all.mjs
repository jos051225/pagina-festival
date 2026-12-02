// build-all.mjs · construye todo lo que se publica, en orden, y lo verifica.
// Uso: node build-all.mjs   (o: npm run construir)
//   1. sync-images.mjs      Imagenes\*.png → sitio\imagenes\*.webp + content\imagenes.json
//   2. build-data.mjs       content\*.json + design\tokens.json → sitio\assets\js\data.js, tokens.css, sitio\index.html
//   3. build-standalone.mjs sitio\ → dist\pacifico.html (un solo archivo; no se publica)
//   4. verificar-sitio.mjs  revisa sitio\ (mayúsculas, rutas, pesos, archivos prohibidos)
// Netlify no compila nada: después de esto, git add / commit / push publica sitio\ tal cual.
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const PASOS = [
  ['Imágenes', 'sync-images.mjs'],
  ['Datos y textos', 'build-data.mjs'],
  ['Archivo único', 'build-standalone.mjs'],
  ['Verificación', 'verificar-sitio.mjs']
];
const resumen = [];
for (const [nombre, script] of PASOS) {
  console.log(`\n== ${nombre} (${script}) ==`);
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [join(RAIZ, script)], { cwd: RAIZ, stdio: 'inherit' });
  const s = ((Date.now() - t0) / 1000).toFixed(1);
  resumen.push(`${r.status === 0 ? 'ok   ' : 'FALLA'} ${nombre} · ${s} s`);
  if (r.status !== 0) {
    console.error(`\n${resumen.join('\n')}\n\nSe detuvo en «${nombre}». Corrige lo que indica arriba y vuelve a ejecutar: node build-all.mjs`);
    process.exit(1);
  }
}
console.log(`\n== Resumen ==\n${resumen.join('\n')}\n\nListo. Revisa con «git status» que no entren PNG, node_modules ni dist, y luego commit + push.`);
