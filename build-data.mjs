// build-data.mjs · content\*.json + design\tokens.json + content\imagenes.json (lo escribe sync-images)
//   → sitio\assets\js\data.js      (window.MAREA: el sitio funciona por file:// sin fetch)
//   → sitio\assets\css\tokens.css  (variables CSS)
//   → sitio\index.html             (inyecta <title>, meta description, noscript, pie y todo [data-t])
// FALLA si: una clave de texto referenciada no existe; un contraste de tokens baja de 4,5:1; un artista
// apunta a un día, escenario o imagen que no existe; dos sets se pisan en el mismo escenario; un punto del
// plano sale del dibujo o pide una foto inexistente; no hay exactamente una cabeza de cartel por día.
// Uso: node build-data.mjs   (node build-data.mjs --contrastes imprime la tabla)
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const leer = (p) => readFile(join(RAIZ, p), 'utf8');
const json = async (p) => JSON.parse(await leer(p));

const [marca, ui, textos, artistas, programa, entradas, recinto, info, tokens, img] = await Promise.all([
  json('content/marca.json'), json('content/interfaz.json'), json('content/textos.json'), json('content/artistas.json'),
  json('content/programa.json'), json('content/entradas.json'), json('content/recinto.json'), json('content/info.json'),
  json('design/tokens.json'), json('content/imagenes.json')
]);
const errores = [], avisos = [];

/* ---------- textos: misma función T que assets/js/textos.js ---------- */
const R = { ui, tx: textos, marca };
const BASE = { marca: marca.nombre, marcaCompleta: marca.nombreCompleto, lema: marca.lema, aviso: marca.avisoDemo, ficticios: marca.avisoArtistas, numero: marca.whatsappDemoLegible, moneda: marca.moneda, fechas: marca.fechasLargo, lugar: marca.lugar };
const get = (k) => k.split('.').reduce((v, p) => (v == null ? undefined : v[p]), R);
function T(k, vars = {}) {
  let v = get(k);
  if (v == null) { errores.push(`clave de texto inexistente: ${k}`); return k; }
  if (typeof v === 'object' && !Array.isArray(v) && ('otros' in v)) v = vars.n === 1 ? v.uno : (vars.n === 0 && v.cero != null ? v.cero : v.otros);
  return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, n) => (n in vars ? vars[n] : n in BASE ? BASE[n] : m)) : v;
}
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escHtml(s).replace(/"/g, '&quot;');

/* claves referenciadas en el código (T('…') y data-t="…") */
const FUENTES_JS = ['textos.js', 'estado.js', 'vistas.js', 'main.js', 'motions-marea.js'].map((f) => 'sitio/assets/js/' + f);
let html = await leer('sitio/index.html');
const claves = new Set();
for (const f of FUENTES_JS) {
  let src = ''; try { src = await leer(f); } catch { continue; }
  for (const m of src.matchAll(/\bT\(\s*'([a-zA-Z0-9_.]+)'/g)) claves.add(m[1]);
  for (const m of src.matchAll(/data-t(?:-[a-z-]+)?="([a-zA-Z0-9_.]+)"/g)) claves.add(m[1]);
}
for (const m of html.matchAll(/data-t(?:-[a-z-]+)?="([^"]+)"/g)) claves.add(m[1]);
for (const k of claves) if (!k.endsWith('.') && get(k) == null) errores.push(`clave de texto inexistente: ${k}`);

/* ---------- validación del contenido ---------- */
const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const dias = new Set(programa.dias.map((d) => d.id)), escs = new Set(programa.escenarios.map((e) => e.id));
const falta = (id, donde) => { if (!img[id]) errores.push(`falta la imagen ${id} (${donde}) → Imagenes\\${id}.png y node sync-images.mjs`); };
const ids = new Set();
const desde = min(programa.horario.desde), hasta = min(programa.horario.hasta) + (min(programa.horario.hasta) < desde ? 1440 : 0);
for (const a of artistas) {
  if (ids.has(a.id)) errores.push(`id repetido: ${a.id}`);
  if (!/^[a-z0-9-]+$/.test(a.id)) errores.push(`id con caracteres no válidos: ${a.id}`);
  ids.add(a.id);
  if (!dias.has(a.dia)) errores.push(`día desconocido "${a.dia}" en ${a.id}`);
  if (!escs.has(a.escenario)) errores.push(`escenario desconocido "${a.escenario}" en ${a.id}`);
  falta(a.foto, `artista ${a.id}`);
  if (!a.alt || !a.descripcion) errores.push(`falta alt o descripción en ${a.id}`);
  if (!/^\d{2}:\d{2}$/.test(a.inicio) || !/^\d{2}:\d{2}$/.test(a.fin)) { errores.push(`hora mal escrita en ${a.id} (usa HH:MM)`); continue; }
  let i = min(a.inicio), f = min(a.fin);
  if (i < desde) i += 1440; if (f <= i) f += 1440;
  if (i < desde || f > hasta) errores.push(`${a.id} queda fuera del horario ${programa.horario.desde}–${programa.horario.hasta}`);
  a._i = i; a._f = f;
}
for (const d of dias) {
  const n = artistas.filter((a) => a.dia === d && a.cabeza).length;
  if (n !== 1) errores.push(`el día ${d} debe tener exactamente una cabeza de cartel (tiene ${n})`);
  for (const e of escs) {
    const l = artistas.filter((a) => a.dia === d && a.escenario === e).sort((x, y) => x._i - y._i);
    for (let k = 1; k < l.length; k++) if (l[k]._i < l[k - 1]._f) errores.push(`se pisan ${l[k - 1].id} y ${l[k].id} en ${e} (${d})`);
  }
}
artistas.forEach((a) => { delete a._i; delete a._f; });
for (const d of programa.dias) falta(d.foto, `día ${d.id}`);
for (const e of programa.escenarios) falta(e.foto, `escenario ${e.id}`);
for (const p of recinto.puntos) {
  if (!(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100)) errores.push(`punto fuera del plano: ${p.id}`);
  if (p.foto) falta(p.foto, `punto ${p.id}`);
}
falta(entradas.camping.foto, 'camping');
for (const p of entradas.pases) if (typeof p.precio !== 'number') errores.push(`precio no numérico en ${p.id}`);
/* entrada «Sintonía» (M118): emisoras en orden creciente dentro de 88–108, cada una con un artista existente */
{
  const S = ui.sintonia || {}, em = S.emisoras || [];
  if (em.length !== 5) errores.push(`ui.sintonia.emisoras debe tener 5 emisoras (tiene ${em.length})`);
  let prev = 88;
  for (const e of em) {
    const a = artistas.find((x) => x.id === e.id);
    if (!a) errores.push(`emisora ${e.freq}: no existe el artista "${e.id}"`);
    if (!(e.freq > prev && e.freq < 108)) errores.push(`emisora ${e.freq}: las frecuencias van en orden creciente entre 88 y 108`);
    prev = e.freq;
  }
  if (!S.final || !(S.final.freq > prev && S.final.freq <= 108)) errores.push('ui.sintonia.final.freq debe ser mayor que la última emisora y ≤ 108');
  else falta(S.final.foto, 'sintonía (foto final)');
  falta('logo-pacifico', 'logo (Imagenes\\logo-pacifico.jpeg)');
}
falta(textos.inicio.cartel.foto, 'cartel de portada');
falta(textos.inicio.recinto.foto, 'foto del recinto en la portada');
falta('textura-papel-cartel', 'textura del cartel');

/* ---------- contrastes (WCAG) ---------- */
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const filas = tokens.contrastes.map(([t, f, uso]) => {
  const r = contraste(tokens.color[t], tokens.color[f]);
  if (r < 4.5) errores.push(`contraste ${t} sobre ${f} = ${r.toFixed(2)} (< 4,5)`);
  return { texto: t, fondo: f, uso: uso || '', ratio: +r.toFixed(2), ok: r >= 4.5 };
});

if (errores.length) { console.error('ERRORES:\n - ' + [...new Set(errores)].join('\n - ')); process.exit(1); }
if (avisos.length) console.warn('AVISOS:\n - ' + avisos.join('\n - '));

/* ---------- tokens.css ---------- */
const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
let css = '/* Generado por build-data.mjs desde design/tokens.json. No editar a mano. */\n:root {\n';
for (const [k, v] of Object.entries(tokens.color)) css += `  --c-${kebab(k)}: ${v};\n`;
for (const [k, v] of Object.entries(tokens.dias)) css += `  --dia-${k}: ${v.claro};\n  --dia-${k}-osc: ${v.oscuro};\n`;
css += `  --f-display: ${tokens.fuente.display};\n  --f-texto: ${tokens.fuente.texto};\n`;
for (const [k, v] of Object.entries(tokens.tiempo)) css += `  --t-${kebab(k)}: ${v};\n`;
for (const [k, v] of Object.entries(tokens.curva)) css += `  --e-${kebab(k)}: ${v};\n`;
for (const [k, v] of Object.entries(tokens.radio)) css += `  --r-${k}: ${v};\n`;
css += '}\n';
await writeFile(join(RAIZ, 'sitio/assets/css/tokens.css'), css);

/* ---------- data.js ---------- */
const data = { marca, ui, textos, artistas, programa, entradas, recinto, info, dias: tokens.dias, img, contrastes: filas };
await writeFile(join(RAIZ, 'sitio/assets/js/data.js'),
  '/* Generado por build-data.mjs desde content/*.json. No editar a mano: edita los JSON y vuelve a generar. */\n' +
  'window.MAREA = ' + JSON.stringify(data, null, 1) + ';\n');

/* ---------- index.html: inyección de textos (idempotente) ---------- */
html = html.replace(/(<(\w+)\b[^>]*\sdata-t="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (_m, abre, _tag, k, _viejo, cierra) => abre + escHtml(T(k)) + cierra);
html = html.replace(/<[a-z][^>]*\sdata-t-[a-z-]+="[^"]+"[^>]*>/g, (tag) => {
  for (const [, attr, k] of [...tag.matchAll(/\sdata-t-([a-z-]+)="([^"]+)"/g)]) {
    const val = escAttr(T(k));
    const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
    tag = re.test(tag) ? tag.replace(re, (_a, p1, p2) => p1 + val + p2) : tag.replace(/\s*\/?>$/, (fin) => ` ${attr}="${val}"${fin}`);
  }
  return tag;
});
await writeFile(join(RAIZ, 'sitio/index.html'), html);

console.log(`data.js: ${artistas.length} artistas, ${programa.dias.length} días, ${programa.escenarios.length} escenarios, ${recinto.puntos.length} puntos · ${claves.size} claves de texto verificadas · tokens.css · index.html`);
if (process.argv.includes('--contrastes')) console.table(filas);
