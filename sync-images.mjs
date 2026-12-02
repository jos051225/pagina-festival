// sync-images.mjs · PNG originales (Imagenes\*.png, solo local) → copias WebP publicadas (sitio\imagenes\*.webp)
// Uso:  node sync-images.mjs          (solo regenera lo que cambió)
//       node sync-images.mjs --todo   (regenera todo)
// No toca los originales. Nombres de salida en ASCII y minúscula.
// Solo convierte las imágenes que el sitio usa (su id aparece en content\*.json o en sitio\index.html y
// sitio\assets\ css/js) y solo en los anchos que el sitio pide; borra de sitio\imagenes\ todo lo demás.
//   artistas e instrumentos (4:5): 640 y 1280 · paisajes: 800 y 1600 · textura: 800
// Logo: Imagenes\logo-pacifico.jpeg → logo-pacifico-320/640/1024.webp con transparencia, sitio\favicon.png
// y sitio\apple-touch-icon.png (receta en hacerLogo, más abajo).
// Escribe content\imagenes.json (generado: ancho/alto de cada copia, para reservar width/height y srcset).
import { readdir, readFile, stat, writeFile, mkdir, unlink } from 'node:fs/promises';
import { join, parse, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const ORIGEN = join(RAIZ, 'Imagenes');               // PNG originales (no se publican)
const DESTINO = join(RAIZ, 'sitio', 'imagenes');     // lo único que se publica
const MANIFIESTO = join(RAIZ, 'content', 'imagenes.json');
const CALIDAD = 78;
const anchosDe = (id) => (/^artista-/.test(id) ? [640, 1280] : /^textura-/.test(id) ? [800] : [800, 1600]);
const todo = process.argv.includes('--todo');

const ascii = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n').replace(/[^a-zA-Z0-9-]+/g, '-').toLowerCase();

/* ---------- qué ids usa el sitio ---------- */
async function textoDe(dir, filtro) {
  let t = '';
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'vendor' && e.name !== 'fonts') t += await textoDe(p, filtro); }
    else if (filtro.test(e.name) && e.name !== 'data.js' && e.name !== 'imagenes.json') t += await readFile(p, 'utf8');
  }
  return t;
}
const fuentes = (await textoDe(join(RAIZ, 'content'), /\.json$/)) + (await readFile(join(RAIZ, 'sitio', 'index.html'), 'utf8')) +
  (await textoDe(join(RAIZ, 'sitio', 'assets'), /\.(css|js)$/));
const usado = (id) => new RegExp(`["'/(]${id}(?:-\\d+\\.webp)?["')]`).test(fuentes);

const archivos = (await readdir(ORIGEN)).filter((f) => /\.png$/i.test(f)).sort();
if (!archivos.length) { console.error('No hay PNG en', ORIGEN); process.exit(1); }
await mkdir(DESTINO, { recursive: true });

const manifest = {}, esperados = new Set(), sinUso = [];
let hechas = 0, bytes = 0;
for (const f of archivos) {
  const id = ascii(parse(f).name);
  if (!usado(id)) { sinUso.push(id); continue; }
  const src = join(ORIGEN, f);
  const mt = (await stat(src)).mtimeMs;
  const base = sharp(src);
  const meta = await base.metadata();
  const w = meta.width, h = meta.height;
  manifest[id] = { ratio: +(w / h).toFixed(4), anchos: {} };
  for (const ancho of anchosDe(id)) {
    const aw = Math.min(ancho, w), ah = Math.round(aw * h / w);
    const nombre = `${id}-${ancho}.webp`, out = join(DESTINO, nombre);
    esperados.add(nombre);
    let viejo = null; try { viejo = await stat(out); } catch {}
    if (todo || !viejo || viejo.mtimeMs < mt) {
      await base.clone().resize({ width: aw }).webp({ quality: CALIDAD, effort: 5 }).toFile(out);
      hechas++; viejo = await stat(out);
    }
    bytes += viejo.size;
    manifest[id].anchos[ancho] = { w: aw, h: ah, kb: Math.round(viejo.size / 1024) };
  }
}

/* ---------- logo (Imagenes\logo-pacifico.jpeg) → insignia con transparencia ----------
   El original trae la insignia sobre un fondo gris pardo casi uniforme (≈ rgb 26–55) con motas de papel.
   1. Fondo = píxel oscuro y neutro: máx ≤ 80, (máx − mín) ≤ 22 y azul − rojo ≤ 8 (≈ 9 % de tolerancia; el
      criterio de tono evita que el azul noche del sello, p. ej. rgb 24 30 46, se tome por fondo).
   2. Relleno por inundación desde los cuatro bordes solo por píxeles de fondo.
   3. Se conserva solo el componente conexo más grande de lo que no es fondo (la insignia): las motas
      sueltas fuera del sello desaparecen.
   4. Máscara erosionada 1 px (quita el contorno mezclado con el gris) y alisada con un desenfoque de 0,7 px;
      los píxeles semitransparentes toman el color de sus vecinos interiores (sin halo gris).
   5. Recorte al contenido (+2 px) y salidas: logo-pacifico-320/640/1024.webp en sitio\imagenes\,
      favicon.png (192, transparente) y apple-touch-icon.png (180, sobre azul noche: iOS rellena de negro).  */
const LOGO = join(ORIGEN, 'logo-pacifico.jpeg');
const LOGO_ANCHOS = [320, 640, 1024];
async function hacerLogo() {
  const { data, info } = await sharp(LOGO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const fondo = new Uint8Array(N);
  for (let p = 0, i = 0; p < N; p++, i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    fondo[p] = mx <= 80 && mx - mn <= 22 && b - r <= 8 ? 1 : 0;
  }
  /* 2 · inundación desde los bordes */
  const fuera = new Uint8Array(N), pila = new Int32Array(N);
  let n = 0;
  const empuja = (p) => { if (fondo[p] && !fuera[p]) { fuera[p] = 1; pila[n++] = p; } };
  for (let x = 0; x < W; x++) { empuja(x); empuja((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { empuja(y * W); empuja(y * W + W - 1); }
  while (n) { const p = pila[--n], x = p % W; if (x > 0) empuja(p - 1); if (x < W - 1) empuja(p + 1); if (p >= W) empuja(p - W); if (p < N - W) empuja(p + W); }
  /* 3 · componente conexo más grande de la figura */
  const comp = new Int32Array(N); let id = 0, mejor = 0, mejorN = 0;
  for (let s = 0; s < N; s++) {
    if (fuera[s] || comp[s]) continue;
    id++; let cuenta = 0; n = 0; comp[s] = id; pila[n++] = s;
    while (n) {
      const p = pila[--n], x = p % W; cuenta++;
      const vec = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p >= W ? p - W : -1, p < N - W ? p + W : -1];
      for (const q of vec) if (q >= 0 && !fuera[q] && !comp[q]) { comp[q] = id; pila[n++] = q; }
    }
    if (cuenta > mejorN) { mejorN = cuenta; mejor = id; }
  }
  const nucleo = new Uint8Array(N);
  for (let p = 0; p < N; p++) nucleo[p] = comp[p] === mejor ? 1 : 0;
  /* 4 · erosión de 1 px */
  const er = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const p = y * W + x; er[p] = nucleo[p] && nucleo[p - 1] && nucleo[p + 1] && nucleo[p - W] && nucleo[p + W] ? 255 : 0;
  }
  const alfa = await sharp(Buffer.from(er), { raw: { width: W, height: H, channels: 1 } }).blur(0.7).extractChannel(0).raw().toBuffer();
  const rgba = Buffer.alloc(N * 4);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, a = alfa[p];
    if (!a) continue;
    let r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    if (a < 255 || !er[p]) { /* color de los vecinos interiores (radio 1, luego 2) */
      let sr = 0, sg = 0, sb = 0, k = 0;
      for (let rad = 1; rad <= 3 && !k; rad++) for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const q = yy * W + xx; if (er[q] && alfa[q] === 255) { sr += data[q * 3]; sg += data[q * 3 + 1]; sb += data[q * 3 + 2]; k++; }
      }
      if (k) { r = sr / k; g = sg / k; b = sb / k; }
    }
    rgba[p * 4] = r; rgba[p * 4 + 1] = g; rgba[p * 4 + 2] = b; rgba[p * 4 + 3] = a;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const pad = 2; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const recorte = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toBuffer();
  const meta = await sharp(recorte).metadata();
  manifest['logo-pacifico'] = { ratio: +(meta.width / meta.height).toFixed(4), anchos: {} };
  for (const w of LOGO_ANCHOS) {
    const out = join(DESTINO, `logo-pacifico-${w}.webp`);
    await sharp(recorte).resize({ width: w }).webp({ quality: 82, alphaQuality: 100, effort: 6 }) /* alfa sin pérdida: sin píxeles sueltos en el borde */.toFile(out);
    const s = (await stat(out)).size; bytes += s;
    manifest['logo-pacifico'].anchos[w] = { w, h: Math.round(w * meta.height / meta.width), kb: Math.round(s / 1024) };
  }
  await sharp(recorte).resize({ width: 192, height: 192, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 }).toFile(join(RAIZ, 'sitio', 'favicon.png'));
  const icono = await sharp(recorte).resize({ width: 160, height: 160, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: '#0A0F2C' } }).composite([{ input: icono, gravity: 'centre' }]).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 }).toFile(join(RAIZ, 'sitio', 'apple-touch-icon.png'));
  console.log(`logo: ${mejorN} px en la insignia · recorte ${meta.width}×${meta.height} · ` + LOGO_ANCHOS.map((w) => `${w}: ${manifest['logo-pacifico'].anchos[w].kb} KB`).join(' · '));
}
let logoOk = false;
try { await stat(LOGO); logoOk = true; } catch { console.log('Sin Imagenes\\logo-pacifico.jpeg: se conservan las copias publicadas del logo.'); }
if (logoOk) {
  const mt = (await stat(LOGO)).mtimeMs;
  let viejo = null; try { viejo = await stat(join(DESTINO, 'logo-pacifico-1024.webp')); } catch {}
  if (todo || !viejo || viejo.mtimeMs < mt || !(await stat(join(RAIZ, 'sitio', 'favicon.png')).catch(() => null))) { await hacerLogo(); hechas += LOGO_ANCHOS.length; }
  else {
    const meta = await sharp(join(DESTINO, 'logo-pacifico-1024.webp')).metadata();
    manifest['logo-pacifico'] = { ratio: +(meta.width / meta.height).toFixed(4), anchos: {} };
    for (const w of LOGO_ANCHOS) { const s = (await stat(join(DESTINO, `logo-pacifico-${w}.webp`))).size; bytes += s; manifest['logo-pacifico'].anchos[w] = { w, h: Math.round(w * meta.height / meta.width), kb: Math.round(s / 1024) }; }
  }
}
for (const w of LOGO_ANCHOS) esperados.add(`logo-pacifico-${w}.webp`);

/* ---------- limpieza: en sitio\imagenes\ solo queda lo que se usa ---------- */
let borrados = 0;
for (const f of await readdir(DESTINO)) if (!esperados.has(f)) { await unlink(join(DESTINO, f)); borrados++; }

await writeFile(MANIFIESTO, JSON.stringify(manifest, null, 1));
console.log(`${archivos.length} originales · ${Object.keys(manifest).length} usados · ${hechas} copias generadas · ${borrados} sobrantes borradas · total ${(bytes / 1048576).toFixed(1)} MB`);
if (sinUso.length) console.log('Sin uso en el sitio (no se publican): ' + sinUso.join(', '));
