// build-standalone.mjs · genera dist\pacifico.html: un solo archivo con CSS, fuentes, librerías, JS,
// contenido e imágenes incrustados. Se abre con doble clic (file://), sin servidor.
// Lee de sitio\ y escribe fuera de él (dist\ no se publica en Netlify).
// Imágenes: la copia más pequeña de cada una (320, 640 u 800), la de 1600 solo donde se ve grande
// (foto del cartel, que también es la foto final de la «Sintonía») y el logo a 640 (insignia del cartel).
// favicon.png y apple-touch-icon.png van como data:. Las vistas leen window.MAREA_EMBED en lugar de imagenes/….
// Uso: node build-standalone.mjs   (antes: node sync-images.mjs y node build-data.mjs)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const SITIO = join(RAIZ, 'sitio');
const leer = (p) => readFile(join(SITIO, p), 'utf8');
const MIME = { '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const cache = new Map();
async function dataUri(ruta) {
  if (!cache.has(ruta)) {
    const buf = await readFile(join(SITIO, ruta));
    cache.set(ruta, `data:${MIME[extname(ruta)]};base64,${buf.toString('base64')}`);
  }
  return cache.get(ruta);
}
// replace asíncrono; siempre con función (un "$" en el reemplazo no se interpreta)
async function sustituir(texto, regex, fn) {
  const partes = [];
  texto.replace(regex, (...m) => { partes.push(fn(...m)); return ''; });
  const res = await Promise.all(partes);
  return texto.replace(regex, () => res.shift());
}

const manifest = JSON.parse(await readFile(join(RAIZ, 'content/imagenes.json'), 'utf8'));
const textos = JSON.parse(await readFile(join(RAIZ, 'content/textos.json'), 'utf8'));
const grandes = new Set([textos.inicio.cartel.foto]);
const embed = {};
for (const [id, m] of Object.entries(manifest)) {
  const ws = Object.keys(m.anchos).map(Number).sort((a, b) => a - b);
  embed[`${id}-${ws[0]}`] = await dataUri(`imagenes/${id}-${ws[0]}.webp`);
  if (grandes.has(id) && m.anchos[1600]) embed[`${id}-1600`] = await dataUri(`imagenes/${id}-1600.webp`);
  if (id === 'logo-pacifico' && m.anchos[640]) embed[`${id}-640`] = await dataUri(`imagenes/${id}-640.webp`);
}

let html = await leer('index.html');
html = html.replace(/<link rel="preload"[^>]*>\n?/g, '');

/* CSS: hojas en línea, con fuentes e imágenes de fondo incrustadas */
html = await sustituir(html, /<link rel="stylesheet" href="([^"]+)">/g, async (_, href) => {
  let css = await leer(href);
  css = await sustituir(css, /url\((?:\.\.\/)+((?:fonts|imagenes)\/[^)]+)\)/g, async (_m, ruta) =>
    `url(${await dataUri(ruta.startsWith('fonts/') ? 'assets/' + ruta : ruta)})`);
  return `<style>\n${css}\n</style>`;
});

/* Iconos e imágenes escritas en el HTML (cabecera y pie) */
html = await sustituir(html, /href="((?:favicon|apple-touch-icon)\.png)"/g, async (_, ruta) => `href="${await dataUri(ruta)}"`);
html = await sustituir(html, /src="(imagenes\/[^"]+)"/g, async (_, ruta) => `src="${await dataUri(ruta)}"`);

/* Scripts en línea, en el mismo orden; las imágenes van antes de data.js */
let primero = true;
html = await sustituir(html, /<script src="([^"]+)"><\/script>/g, async (_, src) => {
  const js = (await leer(src)).replace(/<\/script/gi, () => '<\\/script');
  let pre = '';
  if (primero) { primero = false; pre = `<script>window.MAREA_EMBED = ${JSON.stringify(embed)};</script>\n`; }
  return `${pre}<script>/* ${src} */\n${js}\n</script>`;
});

if (/(?:src|href)="(?:assets|imagenes)\//.test(html) || /url\(\.\.\//.test(html)) {
  console.error('Quedaron referencias a archivos externos sin incrustar.'); process.exit(1);
}
await mkdir(join(RAIZ, 'dist'), { recursive: true });
await writeFile(join(RAIZ, 'dist/pacifico.html'), html);
console.log(`dist\\pacifico.html · ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB · ${Object.keys(embed).length} imágenes incrustadas`);
