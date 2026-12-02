// tests/textos.mjs · Festival Pacífico: todo texto visible sale de content\*.json
// (a) Busca literales con prosa en index.html y en los JS del sitio (fuera de comentarios). Deben
//     quedar 0, salvo la lista PERMITIDOS (justificada abajo).
// (b) Ida y vuelta: cambia una frase del panel (interfaz.json) y otra de la ficha (textos.json → no;
//     la ficha usa interfaz.json y piezas.json), regenera, comprueba que aparecen en la página y restaura.
// Uso: node tests/textos.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync, spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_A = join(RAIZ, 'sitio');
const leer = (p) => readFile(join(RAIZ, p), 'utf8');
const leerA = (p) => readFile(join(BASE_A, p), 'utf8');
const res = [];
const ok = (n, c, x = '') => { res.push(c); console.log(`${c ? '  ok ' : 'FALLA'}  ${n}${x ? '  · ' + x : ''}`); };

/* Literales técnicos con letras que no son texto visible */
const PERMITIDOS = new Set([
  'es',            // localeCompare(…, 'es')
  'en-US',         // formato de número 1,480.00 (punto decimal, como en Panamá)
  'Escape', 'Tab', 'ArrowRight', 'ArrowLeft', 'Home', 'End'  // nombres de teclas
]);

/* ---------- tokenizador mínimo de JS: devuelve los literales de cadena (sin comentarios) ---------- */
function literales(src) {
  const out = []; let i = 0, prev = '';
  const regexPuedeIr = () => /[(,=:[!&|?{};+\-*%<>~^]$|^$|\breturn$|\btypeof$/.test(prev.trimEnd());
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') { s += src[j + 1]; j += 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') { let k = 1; j += 2; while (k && j < src.length) { if (src[j] === '{') k++; if (src[j] === '}') k--; j++; } s += ' '; continue; }
        s += src[j++];
      }
      out.push(s); i = j + 1; prev = 'x'; continue;
    }
    if (c === '/' && regexPuedeIr()) { let j = i + 1, clase = false; while (j < src.length && (src[j] !== '/' || clase)) { if (src[j] === '\\') j++; else if (src[j] === '[') clase = true; else if (src[j] === ']') clase = false; j++; } i = j + 1; while (/[a-z]/i.test(src[i])) i++; prev = 'x'; continue; }
    if (!/\s/.test(c)) prev = (prev + c).slice(-12); else prev += c;
    i++;
  }
  return out;
}
/* ¿Parece prosa? Quita etiquetas HTML, entidades y valores de atributos; mira lo que queda */
function prosa(s) {
  let t = s.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  if (/^\s*[<>]/.test(s) && !/>[^<]*[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}[^<]*</.test(s) && !/^[^<]*[A-Za-zÁÉÍÓÚáéíóúñÑ]{2,}\s[A-Za-záéíóúñ]/.test(t.trim())) t = t.replace(/[a-z-]+="[^"]*"/gi, ' ');
  t = t.trim();
  if (!t || PERMITIDOS.has(t)) return false;
  if (/[ÁÉÍÓÚáéíóúÑñ¿¡]/.test(t)) return true;                       // tildes o eñe: castellano
  if (/(^|\s)[A-ZÁÉÍÓÚ][a-záéíóúñ]{2,}/.test(t) && !/^[A-Z][a-zA-Z]+$/.test(t)) return true; // palabra con mayúscula inicial en una frase
  if (/^[a-záéíóúñ]+(\s+[a-záéíóúñ]+){2,}$/.test(t)) return true;     // tres o más palabras en minúscula sin signos técnicos
  return false;
}
/* Palabras sueltas con mayúscula (p. ej. 'Escape', 'ArrowRight', 'Tab') son nombres de teclas o APIs */

const archivos = ['assets/js/vistas.js', 'assets/js/main.js', 'assets/js/estado.js', 'assets/js/textos.js', 'assets/js/motions-marea.js',
  'assets/js/motions-base.js', 'assets/js/motions-casas.js', 'assets/js/motions-cuartocedro.js'];
const hallazgos = [];
for (const f of archivos) {
  let src = ''; try { src = await leerA(f); } catch { continue; }
  for (const l of literales(src)) if (prosa(l)) hallazgos.push(`${f}: "${l.slice(0, 70)}"`);
}
/* index.html: fuera de <script>/<style>/comentarios/svg, y vaciando lo que inyecta build-data (data-t) */
let html = await leerA('index.html');
html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '')
  .replace(/(<(\w+)\b[^>]*\sdata-t="[^"]+"[^>]*>)[^<]*(<\/\2>)/g, '$1$3');
for (const m of html.matchAll(/>([^<]+)</g)) { const t = m[1].trim(); if (/[A-Za-zÁÉÍÓÚáéíóúñÑ]{2,}/.test(t)) hallazgos.push(`index.html texto: "${t.slice(0, 70)}"`); }
for (const m of html.matchAll(/<[a-z][^>]*>/g)) {
  const tag = m[0];
  for (const [, a, v] of tag.matchAll(/\s(aria-label|alt|title|placeholder|content)="([^"]*)"/g)) {
    if (v && !new RegExp(`data-t-${a}=`).test(tag) && /[A-Za-zÁÉÍÓÚáéíóúñÑ]{2,}/.test(v) && !/^(width=|noindex|#)/.test(v)) hallazgos.push(`index.html ${a}: "${v}"`);
  }
}
ok('(a) sin prosa escrita en el código', hallazgos.length === 0, hallazgos.join(' | '));

/* ---------- (b) ida y vuelta ---------- */
const rutaUI = join(RAIZ, 'content/interfaz.json'), rutaAr = join(RAIZ, 'content/artistas.json'), rutaTx = join(RAIZ, 'content/textos.json');
const uiOriginal = await readFile(rutaUI, 'utf8'), arOriginal = await readFile(rutaAr, 'utf8'), txOriginal = await readFile(rutaTx, 'utf8');
const MARCA_PANEL = 'Tu pedido de prueba ida-y-vuelta';
const MARCA_DESC = 'Descripción de prueba ida-y-vuelta para la ficha.';
const MARCA_MANI = 'Manifiesto de prueba ida-y-vuelta';
const servidor = spawn(process.execPath, [join(RAIZ, 'serve.mjs'), '5197'], { stdio: 'ignore' });
try {
  const ui = JSON.parse(uiOriginal); ui.panel.titulo = MARCA_PANEL;
  const ar = JSON.parse(arOriginal); ar[0].descripcion = MARCA_DESC;
  const tx = JSON.parse(txOriginal); tx.inicio.manifiesto.texto = MARCA_MANI;
  await writeFile(rutaUI, JSON.stringify(ui, null, 2)); await writeFile(rutaAr, JSON.stringify(ar, null, 1)); await writeFile(rutaTx, JSON.stringify(tx, null, 2));
  execFileSync(process.execPath, [join(RAIZ, 'build-data.mjs')], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 400));
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:5197/#/lineup/' + ar[0].id); await p.waitForSelector('.view-artista h1');
  const r = await p.evaluate(() => ({ panel: document.querySelector('#pedido-t').textContent, desc: document.querySelector('.ar-desc').textContent.replace(/\s+/g, ' ').trim() }));
  const enHtml = (await leer('sitio/index.html')).includes(MARCA_PANEL);
  ok('(b) la frase del panel cambia en la página y en index.html', r.panel === MARCA_PANEL && enHtml, r.panel);
  ok('(b) la descripción del artista cambia en su ficha', r.desc === MARCA_DESC, r.desc);
  await p.goto('http://localhost:5197/#/'); await p.waitForSelector('.mani-txt');
  ok('(b) el manifiesto de la portada cambia', (await p.textContent('.mani-txt')).replace(/\s+/g, ' ').trim() === MARCA_MANI);
  await b.close();
} finally {
  await writeFile(rutaUI, uiOriginal); await writeFile(rutaAr, arOriginal); await writeFile(rutaTx, txOriginal);
  execFileSync(process.execPath, [join(RAIZ, 'build-data.mjs')], { stdio: 'ignore' });
  servidor.kill();
}
const restaurado = !(await leer('sitio/index.html')).includes(MARCA_PANEL) && !(await leer('sitio/assets/js/data.js')).includes(MARCA_DESC);
ok('(b) se restauran los JSON, data.js e index.html', restaurado);
/* ---------- (c) v2: «MAREA» ya no es el nombre del festival en ninguna ruta renderizada ----------
   Se permiten los nombres de artistas que contienen la palabra («Saxo Marea», «Marejada Sur») y la frase «marea
   baja» de una descripción. Mira el texto visible, el título, aria-label, alt y el HTML de <head>. */
{
  const srv = spawn(process.execPath, [join(RAIZ, 'serve.mjs'), '5196'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const rutas = ['#/', '#/lineup', '#/lineup/saxo-marea', '#/programa', '#/agenda', '#/entradas', '#/recinto', '#/info', '#/no-existe'];
  const malos = [];
  try {
    await p.goto('http://localhost:5196/#/'); await p.waitForFunction(() => window.__introDone && !document.querySelector('.sintonia'), null, { timeout: 12000 });
    for (const h of rutas) {
      await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(900);
      const t = await p.evaluate(() => {
        const attrs = [...document.querySelectorAll('[aria-label],[alt],[title],meta[content]')].map((e) => ['aria-label', 'alt', 'title', 'content'].map((a) => e.getAttribute(a) || '').join(' ')).join(' ');
        return document.title + ' ' + document.body.innerText + ' ' + attrs + ' ' + document.head.innerText;
      });
      const limpio = t.replace(/Saxo Marea|Marejada Sur|marea baja/gi, '');
      const m = limpio.match(/.{0,30}\bmarea\b.{0,30}/i);
      if (m) malos.push(`${h}: «${m[0].replace(/\s+/g, ' ')}»`);
    }
  } finally { await b.close(); srv.kill(); }
  ok('(c) «MAREA» no aparece como nombre del festival en ninguna ruta renderizada', !malos.length, malos.join(' | '));
}
console.log(`\n${res.filter(Boolean).length}/${res.length} pruebas de textos pasan`);
process.exit(res.every(Boolean) ? 0 : 1);
