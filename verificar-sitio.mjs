// verificar-sitio.mjs · revisa sitio\ (lo único que publica Netlify) antes de subirlo.
// Uso: node verificar-sitio.mjs      (también lo llama build-all.mjs)
// FALLA si: hay .png (salvo favicon.png y apple-touch-icon.png en la raíz), .mp4, .map o node_modules dentro de sitio\; algún archivo pesa > 1,5 MB;
//   alguna ruta referenciada (HTML, url() de CSS, cadenas imagenes/… y assets/… de JS, imágenes de data.js)
//   no existe con las MAYÚSCULAS EXACTAS (Netlify corre en Linux); hay rutas absolutas de Windows,
//   localhost o file:/// en HTML, CSS o JS propios.
// AVISA de archivos de sitio\ que nadie referencia. Imprime el peso total (objetivo < 20 MB).
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, dirname, relative, posix, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const SITIO = join(RAIZ, 'sitio');
const MAX_ARCHIVO = 1.5 * 1048576, OBJETIVO = 20 * 1048576;
const ICONOS = /^(favicon|apple-touch-icon)\.png$/; /* únicos PNG permitidos: iconos en la raíz de sitio\ */
const LICENCIAS = /(^|\/)(OFL-[^/]+\.txt|robots\.txt|index\.html)$/; /* se publican sin que nada los enlace */

const errores = [], avisos = [];
const archivos = [];
async function recorrer(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name), rel = relative(SITIO, p).split(sep).join('/');
    if (e.isDirectory()) { if (e.name === 'node_modules') errores.push(`carpeta prohibida: sitio/${rel}`); else await recorrer(p); continue; }
    const { size } = await stat(p);
    archivos.push({ rel, size });
  }
}
await recorrer(SITIO);
const existe = new Set(archivos.map((a) => a.rel)); /* nombres exactos: Set distingue mayúsculas */ /* %23… = fragmento dentro de un SVG en data: */
const total = archivos.reduce((s, a) => s + a.size, 0);

for (const a of archivos) {
  if (/\.(png|mp4|map)$/i.test(a.rel) && !ICONOS.test(a.rel)) errores.push(`tipo de archivo prohibido en sitio/: ${a.rel}`);
  if (a.size > MAX_ARCHIVO) errores.push(`archivo de ${(a.size / 1048576).toFixed(2)} MB (> 1,5 MB): ${a.rel}`);
}

/* ---------- referencias ---------- */
const usados = new Set();
const externo = (u) => /^(https?:|mailto:|tel:|data:|#|%23|javascript:|\/\/)/i.test(u) || u === '';
function referencia(desde, url, origen) {
  url = url.split(/[?#]/)[0];
  if (externo(url)) return;
  const rel = posix.normalize(posix.join(posix.dirname(desde), url)).replace(/^\.\//, '');
  usados.add(rel);
  if (!existe.has(rel)) {
    const parecida = [...existe].find((x) => x.toLowerCase() === rel.toLowerCase());
    errores.push(`${origen}: «${url}» no existe${parecida ? ` con esas mayúsculas (en disco: ${parecida})` : ''}`);
  }
}
const textos = archivos.filter((a) => /\.(html|css|js|txt|json)$/i.test(a.rel));
for (const a of textos) {
  const src = await readFile(join(SITIO, a.rel), 'utf8');
  const propio = !a.rel.startsWith('assets/vendor/');
  if (propio && /\.(html|css|js)$/i.test(a.rel)) {
    for (const m of src.matchAll(/\b[A-Za-z]:\\\\?[A-Za-z0-9_ ]/g)) errores.push(`${a.rel}: ruta absoluta de Windows «${m[0]}…»`);
    if (/localhost|127\.0\.0\.1/.test(src)) errores.push(`${a.rel}: contiene localhost`);
    if (/file:\/\/\//i.test(src)) errores.push(`${a.rel}: contiene file:///`);
  }
  if (/\.html$/i.test(a.rel)) {
    const sinComentarios = src.replace(/<!--[\s\S]*?-->/g, '');
    for (const m of sinComentarios.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)) referencia(a.rel, m[1], a.rel);
    for (const m of sinComentarios.matchAll(/\ssrcset="([^"]+)"/g)) m[1].split(',').forEach((p) => referencia(a.rel, p.trim().split(/\s+/)[0], a.rel));
  }
  if (/\.css$/i.test(a.rel)) for (const m of src.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) referencia(a.rel, m[1], a.rel);
  if (/\.js$/i.test(a.rel) && propio) {
    /* cadenas completas 'imagenes/…' o 'assets/…' (relativas a index.html) */
    for (const m of src.matchAll(/['"]((?:imagenes|assets)\/[^'"+\s]+\.[a-z0-9]+)['"]/g)) referencia('index.html', m[1], a.rel);
  }
}
/* data.js: las imágenes se arman como imagenes/<id>-<ancho>.webp desde el manifiesto (MAREA.img) */
try {
  const data = await readFile(join(SITIO, 'assets/js/data.js'), 'utf8');
  const CC = JSON.parse(data.slice(data.indexOf('{'), data.lastIndexOf('}') + 1));
  for (const [id, m] of Object.entries(CC.img || {})) for (const w of Object.keys(m.anchos)) referencia('index.html', `imagenes/${id}-${w}.webp`, 'data.js (manifiesto)');
} catch (e) { errores.push(`no se pudo leer assets/js/data.js: ${e.message}`); }

/* ---------- huérfanos ---------- */
const huerfanos = archivos.filter((a) => !usados.has(a.rel) && !LICENCIAS.test(a.rel));
for (const h of huerfanos) avisos.push(`nadie referencia sitio/${h.rel} (${Math.round(h.size / 1024)} KB)`);

/* ---------- resumen ---------- */
const mb = (b) => (b / 1048576).toFixed(2) + ' MB';
const porCarpeta = {};
for (const a of archivos) { const k = a.rel.split('/').slice(0, a.rel.startsWith('assets/') ? 2 : 1).join('/'); porCarpeta[k] = (porCarpeta[k] || 0) + a.size; }
console.log(`sitio/: ${archivos.length} archivos · ${mb(total)} (objetivo < 20 MB)`);
console.log('  ' + Object.entries(porCarpeta).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${mb(v)}`).join(' · '));
console.log(`  ${usados.size} rutas referenciadas comprobadas con mayúsculas exactas`);
if (total > OBJETIVO) avisos.push(`el sitio pesa ${mb(total)}: supera el objetivo de 20 MB`);
if (avisos.length) console.log('AVISOS:\n - ' + avisos.join('\n - '));
if (errores.length) { console.error('ERRORES:\n - ' + [...new Set(errores)].join('\n - ')); process.exit(1); }
console.log('verificar-sitio: OK');
