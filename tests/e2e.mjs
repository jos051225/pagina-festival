// tests/e2e.mjs · batería del Festival Pacífico con Playwright (Chromium): 1440×900, 390×844 y 375 px, movimiento
// reducido (still), ?novt y file:// (sitio\index.html y dist\pacifico.html). Corre contra serve.mjs, que
// distingue mayúsculas como Netlify. La prueba de textos va aparte: tests/textos.mjs
// Uso: node tests/e2e.mjs                 todo, con capturas en capturas\
//      node tests/e2e.mjs --rapido        sin capturas
//      node tests/e2e.mjs --solo=rutas,contraste   solo esos grupos
// Grupos: rutas, inicio, motions, lineup, agenda, entradas, plano, menu, movil, contraste, still, file
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUERTO = 5199, URL0 = `http://localhost:${PUERTO}/`;
const CAPTURAS = !process.argv.includes('--rapido');
const SOLO = (process.argv.find((a) => a.startsWith('--solo=')) || '').slice(7).split(',').filter(Boolean);
const grupo = (g) => !SOLO.length || SOLO.includes(g);
const artistas = JSON.parse(await readFile(join(RAIZ, 'content/artistas.json'), 'utf8'));
const marca = JSON.parse(await readFile(join(RAIZ, 'content/marca.json'), 'utf8'));
const D1440 = { width: 1440, height: 900 }, D390 = { width: 390, height: 844 }, D375 = { width: 375, height: 812 };
const RUTAS = [['inicio', '#/', 'inicio'], ['lineup', '#/lineup', 'lineup'], ['artista', '#/lineup/dalia-candela', 'lineup'], ['programa', '#/programa', 'programa'],
  ['agenda', '#/agenda', 'agenda'], ['entradas', '#/entradas', 'entradas'], ['recinto', '#/recinto', 'recinto'], ['info', '#/info', 'info'], ['404', '#/no-existe', '']];

const res = [];
const ok = (nombre, cond, extra = '') => { res.push({ nombre, ok: !!cond, extra }); console.log(`${cond ? '  ok ' : 'FALLA'}  ${nombre}${extra ? '  · ' + extra : ''}`); };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const servidor = spawn(process.execPath, [join(RAIZ, 'serve.mjs'), String(PUERTO)], { stdio: 'ignore' });
await esperar(700);
await mkdir(join(RAIZ, 'capturas'), { recursive: true });
const browser = await chromium.launch();

/* ---------- utilidades ---------- */
async function nueva(vp, o = {}) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: o.still ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] });
  if (o.agenda) await ctx.addInitScript((ids) => { try { localStorage.setItem('marea.agenda', JSON.stringify(ids)); } catch (_) {} }, o.agenda);
  const page = await ctx.newPage();
  page.errores = [];
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /\[motions|\[textos|GSAP|not eligible/.test(m.text()))) page.errores.push(m.text()); });
  page.on('pageerror', (e) => page.errores.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => { if (!/wa\.me/.test(r.url())) page.errores.push('requestfailed: ' + r.url().slice(0, 120)); });
  return page;
}
const cerrar = (page) => page.context().close();
const listo = (page) => page.waitForFunction(() => window.__introDone && !document.querySelector('.loader, .sintonia') && document.documentElement.classList.contains('lista'), null, { timeout: 12000 });
const sinIris = (page) => page.waitForFunction(() => !document.querySelector('.iris'), null, { timeout: 4000 }).catch(() => {});
async function abrir(page, hash = '#/', q = '') { await page.goto(URL0 + q + hash); await listo(page); await esperar(hash === '#/' ? 1400 : 900); }
async function ruta(page, hash, sel) { await page.evaluate((x) => { location.hash = x; }, hash); await esperar(80); await sinIris(page); if (sel) await page.waitForSelector(sel, { timeout: 5000, state: 'attached' }); await esperar(700); }
const foto = async (page, nombre, full = false) => { if (CAPTURAS) await page.screenshot({ path: join(RAIZ, 'capturas', nombre + '.png'), fullPage: full }); };
const sinDesborde = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const recorrer = async (page) => { const H = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 350) { await page.evaluate((v) => scrollTo(0, v), y); await esperar(90); } await page.evaluate(() => scrollTo(0, 0)); await esperar(700); };
const caja = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top + scrollY, left: r.left, w: r.width, h: r.height, bottom: r.bottom + scrollY }; }, sel);

/* ======================= 1 · RUTAS ======================= */
async function rutas(vp, etiqueta) {
  const page = await nueva(vp);
  for (const [nombre, hash, nav] of RUTAS) {
    page.errores.length = 0;
    await abrir(page, hash);
    const r = await page.evaluate((nav) => {
      const h1 = [...document.querySelectorAll('h1')];
      const cur = [...document.querySelectorAll('[data-nav][aria-current="page"]')].map((a) => a.dataset.nav);
      const peq = [...document.querySelectorAll('#app button, #app .btn, .chip, .hdr a, .hdr button, .pie-nav a, [role="tab"], .hs-btn, .st-b, .cor')].filter((e) => {
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width && r.height && cs.visibility !== 'hidden' && (r.width < 44 || r.height < 44);
      }).map((e) => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height));
      return { h1: h1.length, titulo: document.title, cur, foco: document.activeElement && document.activeElement.tagName, y: scrollY, pin: !!document.querySelector('.pin-spacer'), peq,
        stPin: (window.ScrollTrigger ? ScrollTrigger.getAll() : []).filter((t) => t.pin).length, nav };
    }, nav);
    const ancho = await sinDesborde(page);
    ok(`rutas ${etiqueta} ${nombre}: 0 errores, un <h1>, título, foco en el <h1>, arriba`, !page.errores.length && r.h1 === 1 && /Festival Pacífico/.test(r.titulo) && r.foco === 'H1' && r.y === 0,
      `${r.titulo} · foco ${r.foco} · errores ${page.errores.slice(0, 3).join(' | ')}`);
    ok(`rutas ${etiqueta} ${nombre}: aria-current`, nav ? r.cur.includes(nav) && r.cur.every((c) => c === nav) : !r.cur.length, r.cur.join(','));
    ok(`rutas ${etiqueta} ${nombre}: sin scroll horizontal, sin pin`, ancho && !r.pin && !r.stPin);
    ok(`rutas ${etiqueta} ${nombre}: objetivos táctiles ≥ 44 px`, !r.peq.length, r.peq.slice(0, 5).join(' | '));
    if (nombre === '404') ok(`rutas ${etiqueta}: ruta desconocida → 404 (no la portada)`, await page.evaluate(() => !!document.querySelector('.view-404') && !document.querySelector('.view-inicio')));
  }
  const titulos = new Set();
  for (const [, hash] of RUTAS) { await ruta(page, hash, '#app h1'); titulos.add(await page.title()); }
  ok(`rutas ${etiqueta}: cada página con título propio`, titulos.size === RUTAS.length, [...titulos].join(' | '));
  await cerrar(page);
}
async function rutasArtistas() {
  const page = await nueva(D1440);
  await abrir(page, '#/lineup');
  const malos = [];
  for (const a of artistas) {
    await ruta(page, '#/lineup/' + a.id, '.view-artista h1');
    const r = await page.evaluate(() => ({ h1: document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim(), t: document.title, aviso: !!document.querySelector('.view-artista .tag-ficticio') }));
    if (r.h1 !== a.nombre || !r.t.startsWith(a.nombre) || !r.aviso) malos.push(a.id + ' → ' + r.h1);
  }
  ok('rutas: las 17 fichas de artista (h1, título y rótulo «Artistas ficticios»)', !malos.length && artistas.length === 17, malos.join(' | '));
  await ruta(page, '#/lineup/no-existe', '.view-404');
  ok('rutas: #/lineup/<id inexistente> → 404', await page.evaluate(() => !!document.querySelector('.view-404')));
  /* scroll arriba al entrar y Atrás restaura */
  await ruta(page, '#/lineup', '.lu-lista');
  await page.evaluate(() => scrollTo(0, 1500)); await esperar(400);
  const id = await page.evaluate(() => { const l = [...document.querySelectorAll('.lu-link')].find((e) => e.getBoundingClientRect().top > 100); l.click(); return l.closest('.cat-slot').dataset.id; });
  await page.waitForSelector('.view-artista'); await sinIris(page); await esperar(800);
  const enFicha = await page.evaluate(() => ({ y: scrollY, foco: document.activeElement.tagName }));
  ok('rutas: al entrar en una ficha, scroll arriba y foco al <h1>', enFicha.y === 0 && enFicha.foco === 'H1', JSON.stringify(enFicha) + ' ' + id);
  await page.goBack(); await page.waitForSelector('.lu-lista'); await sinIris(page); await esperar(900);
  const y = await page.evaluate(() => scrollY);
  ok('rutas: Atrás restaura la posición del line-up', Math.abs(y - 1500) < 80, `scrollY ${y}`);
  await cerrar(page);
}

/* ======================= 2 · INICIO ======================= */
async function inicio(vp, etiqueta) {
  const page = await nueva(vp);
  const t0 = Date.now();
  await page.goto(URL0);
  await page.waitForFunction(() => window.__introDone, null, { timeout: 9000 });
  const tIntro = Date.now() - t0;
  ok(`inicio ${etiqueta}: entrada «Sintonía» (M118) ≤ 3,8 s hasta motion:intro (+0,6 s de arranque)`, tIntro <= 4400, `${tIntro} ms hasta motion:intro`);
  await page.waitForFunction(() => document.querySelector('.cartel').dataset.paInicio, null, { timeout: 4000 });
  await esperar(520); await foto(page, `${etiqueta}-inicio-hero-mitad-M110`);
  await page.waitForFunction(() => document.querySelector('.cartel').dataset.armado === '1', null, { timeout: 4000 });
  await listo(page); await esperar(600);
  const pa = await page.evaluate(() => +document.querySelector('.cartel').dataset.paMs);
  ok(`inicio ${etiqueta}: M110 arma el cartel en ≤ 1,3 s`, pa > 0 && pa <= 1300, `${pa} ms`);
  const cartel = await page.evaluate(() => {
    const g = document.querySelector('.cartel-grid').getBoundingClientRect();
    const bloques = [...document.querySelectorAll('.cartel .cb')].map((b) => {
      const r = b.getBoundingClientRect(), cs = getComputedStyle(b), p = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 2));
      return { c: b.className, dentro: r.bottom <= innerHeight + 1, enPantalla: r.top < innerHeight - 4, visible: cs.clipPath === 'none' || cs.clipPath === b.style.clipPath, encima: !!p && (b === p || b.contains(p)) };
    });
    const restos = [...document.querySelectorAll('.cartel .pa-l, .cartel [data-pa="texto"], .cartel [data-pa="sello"]')].filter((e) => { const cs = getComputedStyle(e); return cs.opacity !== '1' || (cs.transform !== 'none' && cs.transform !== 'matrix(1, 0, 0, 1, 0, 0)'); }).length;
    const sello = document.querySelector('.cartel h1 img');
    return { bottom: g.bottom, vh: innerHeight, bloques, restos, alt: sello && sello.alt, h1img: document.querySelector('.cartel h1').children.length === 1 && !!sello, fechas: document.querySelector('.cartel-fechas').textContent.replace(/\u00a0/g, ' ').trim() };
  });
  const movil = vp.width < 700;
  const malos = cartel.bloques.filter((b) => (b.enPantalla && !b.encima) || (!movil && !b.dentro)); /* v2: en móvil la cuenta queda bajo el pliegue */
  ok(`inicio ${etiqueta}: a scroll 0 el cartel ${movil ? '(insignia, fechas, días y foto)' : 'completo'} es visible`, (movil ? cartel.bloques.slice(0, 4).every((b) => b.dentro) : cartel.bottom <= cartel.vh + 1) && !malos.length,
    JSON.stringify(malos) + ` bottom ${Math.round(cartel.bottom)}`);
  ok(`inicio ${etiqueta}: el <h1> es la insignia (alt con el nombre), las fechas en una sola copia y sin restos de M110`, cartel.h1img && cartel.alt === marca.logoAlt && cartel.fechas === '13—15 AGO' && cartel.restos === 0, `${cartel.alt} · ${cartel.fechas} · restos ${cartel.restos}`);
  await foto(page, `${etiqueta}-inicio-hero`);
  const imgs = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\.webp/.test(e.name)).map((e) => [e.name.split('/').pop(), e.encodedBodySize]));
  const bytes = imgs.reduce((n, i) => n + i[1], 0);
  ok(`inicio ${etiqueta}: imágenes de la carga inicial ≤ 1,2 MB`, bytes > 0 && bytes <= 1.2 * 1048576, `${(bytes / 1048576).toFixed(2)} MB en ${imgs.length}: ${imgs.map((i) => i[0]).join(', ')}`);
  ok(`inicio ${etiqueta}: M115 no corre en la carga`, await page.evaluate(() => !document.querySelector('.iris') && !document.documentElement.dataset.irisMs));
  if (!movil) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    ok('inicio 1440: ≤ 5 alturas de ventana', h <= 5 * 900, `${h} px`);
  }
  await recorrer(page);
  await foto(page, `${etiqueta}-inicio-completa`, true);
  ok(`inicio ${etiqueta}: 0 errores de consola`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
}

/* ======================= 3 · MOTIONS ======================= */
async function motions() {
  /* M111: la inclinación nunca supera 6° y vuelve a 0 */
  let page = await nueva(D1440);
  await abrir(page, '#/');
  await page.evaluate(() => {
    window.__skew = 0; const els = [...document.querySelectorAll('[data-motion~="scroll-velocity-skew"]')];
    (function f() { els.forEach((e) => { window.__skew = Math.max(window.__skew, Math.abs(gsap.getProperty(e, 'skewX'))); }); requestAnimationFrame(f); })();
  });
  await page.mouse.move(700, 500);
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 420); await esperar(30); }
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -500); await esperar(30); }
  await esperar(80);
  const maxSkew = await page.evaluate(() => window.__skew);
  await esperar(1300);
  const reposo = await page.evaluate(() => Math.max(...[...document.querySelectorAll('[data-motion~="scroll-velocity-skew"]')].map((e) => Math.abs(gsap.getProperty(e, 'skewX')))));
  ok('M111: se inclina con el scroll, nunca más de 6°, y vuelve a 0', maxSkew > 0.5 && maxSkew <= 6.001 && reposo < 0.05, `máx ${maxSkew.toFixed(2)}° · en reposo ${reposo.toFixed(3)}°`);

  /* M115: ≤ 0,9 s, 0 nodos, no bloquea, fotogramas */
  await page.evaluate(() => scrollTo(0, 0)); await esperar(300);
  await page.click('.hdr-nav a[href="#/programa"]');
  await page.waitForFunction(() => document.querySelector('.iris'), null, { timeout: 1000 });
  const libre = await page.evaluate(() => { const p = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!p && !p.classList.contains('iris'); });
  await page.waitForFunction(() => document.documentElement.dataset.irisMs, null, { timeout: 3000 });
  await esperar(100);
  const m115 = await page.evaluate(() => ({ ms: +document.documentElement.dataset.irisMs, nodos: document.querySelectorAll('.iris').length, pausa: gsap.globalTimeline.paused(), vista: !!document.querySelector('.view-programa') }));
  ok('M115: ≤ 0,9 s, 0 nodos al terminar, GSAP reanudado', m115.ms <= 900 && !m115.nodos && !m115.pausa && m115.vista, JSON.stringify(m115));
  ok('M115: elementFromPoint libre durante la transición (pointer-events: none)', libre);
  if (CAPTURAS) {
    await page.evaluate(() => { window.MAREA_TIEMPO = 5; });
    const t0 = Date.now();
    await page.click('.hdr-nav a[href="#/entradas"]');
    for (const [ms, n] of [[900, '1-crece'], [1880, '2-tapada'], [2900, '3-abre']]) { await esperar(Math.max(0, ms - (Date.now() - t0))); await foto(page, `1440-M115-${n}`); }
    await sinIris(page); await page.evaluate(() => { window.MAREA_TIEMPO = 1; });
  }
  /* M115 no corre en tarjeta→ficha; M35 deja el panel visible al final */
  await ruta(page, '#/', '.cab-lista');
  await page.evaluate(() => document.querySelector('.cab-lista').scrollIntoView({ block: 'center' })); await esperar(1200);
  await page.evaluate(() => { window.__iris = 0; new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('iris')) window.__iris++; }))).observe(document.body, { childList: true }); });
  await page.click('.cab-lista .ta-link');
  await page.waitForSelector('.view-artista'); await esperar(1100);
  const m35 = await page.evaluate(() => ({ iris: window.__iris, vt: document.documentElement.classList.contains('vt-pieza'), borde: getComputedStyle(document.querySelector('.ficha-media')).borderTopColor, fotos: document.querySelectorAll('.flip-layer').length }));
  ok('M35: tarjeta → ficha sin M115, sin capas sueltas y con el panel visible al final', m35.iris === 0 && !m35.vt && m35.borde !== 'rgba(0, 0, 0, 0)' && !m35.fotos, JSON.stringify(m35));
  /* M114: se pausa fuera de pantalla */
  await page.setViewportSize({ width: 1440, height: 420 }); await esperar(300);
  const eq = await page.evaluate(async () => { const e = document.querySelector('.eq-ficha'); e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 300)); const a = e.classList.contains('is-pausada'); scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 500)); const b = e.classList.contains('is-pausada'); scrollTo(0, 0); return { visible: a, fuera: b }; });
  await page.setViewportSize(D1440);
  ok('M114: ecualizador en marcha en pantalla y pausado fuera', !eq.visible && eq.fuera, JSON.stringify(eq));
  ok('motions: 0 errores de consola', !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);

  /* M35 con respaldo FLIP (?novt) */
  page = await nueva(D1440);
  await abrir(page, '#/', '?novt');
  await page.evaluate(() => document.querySelector('.cab-lista').scrollIntoView({ block: 'center' })); await esperar(1200);
  await page.click('.cab-lista li:nth-child(2) .ta-link');
  await page.waitForSelector('.view-artista'); await esperar(250);
  const durante = await page.evaluate(() => ({ capas: document.querySelectorAll('.flip-layer').length, panel: getComputedStyle(document.querySelector('.ficha-media')).borderTopColor }));
  await esperar(1000);
  const despues = await page.evaluate(() => ({ capas: document.querySelectorAll('.flip-layer').length, vt: document.documentElement.classList.contains('vt-pieza') }));
  ok('M35 ?novt: una sola capa durante el viaje, panel oculto; 0 capas al final', durante.capas === 1 && durante.panel === 'rgba(0, 0, 0, 0)' && !despues.capas && !despues.vt, JSON.stringify({ durante, despues }));
  await cerrar(page);

  /* M112: cuatro fechas con reloj simulado */
  const casos = [['antes', '2026-11-15T12:00:00-05:00', (r) => r.estado === 'antes' && r.d === '271' && /271 días/.test(r.txt)],
    ['mismo día', '2027-08-13T10:30:00-05:00', (r) => r.estado === 'antes' && r.d === '000' && r.h === '05' && r.m === '30' && /0 días, 5 horas y 30 minutos/.test(r.txt)],
    ['en curso', '2027-08-14T20:00:00-05:00', (r) => r.estado === 'curso' && /ya empezó/.test(r.antes) && r.oculto],
    ['después', '2027-08-17T09:00:00-05:00', (r) => r.estado === 'fin' && /terminó/.test(r.antes) && r.oculto]];
  for (const [n, fecha, cond] of casos) {
    page = await nueva(D1440);
    await page.clock.setFixedTime(new Date(fecha));
    await abrir(page, '#/');
    const r = await page.evaluate(() => {
      const c = document.querySelector('.cuenta');
      const dig = (u) => [...c.querySelectorAll(`[data-u="${u}"] .cu-col`)].map((col) => { const m = col.style.transform.match(/-?[\d.]+/); return m ? Math.round(-parseFloat(m[0]) / 10) : '-'; }).join('');
      return { estado: c.dataset.estado, d: dig('d'), h: dig('h'), m: dig('m'), txt: c.querySelector('[data-cuenta-txt]').textContent, antes: c.querySelector('[data-cuenta-antes]').textContent, oculto: c.querySelector('.cuenta-num').hidden };
    });
    ok(`M112 ${n} (${fecha})`, cond(r), JSON.stringify(r));
    await cerrar(page);
  }
}

/* ======================= 4 · LINE-UP ======================= */
async function lineup(vp, etiqueta) {
  const page = await nueva(vp);
  await abrir(page, '#/lineup');
  const visibles = () => page.evaluate(() => [...document.querySelectorAll('#lu-lista .cat-slot')].filter((s) => !s.hidden && s.isConnected).map((s) => s.dataset.id));
  const sab = artistas.filter((a) => a.dia === 'sab').map((a) => a.id);
  await page.click('[data-filtro="dia"][data-v="sab"]'); await esperar(1200);
  let v = await visibles();
  ok(`line-up ${etiqueta}: filtro Sábado`, v.length === sab.length && v.every((id) => sab.includes(id)) && /dia=sab/.test(page.url()), `${v.length} · ${page.url().split('#')[1]}`);
  await page.click('[data-filtro="escenario"][data-v="sombra"]'); await esperar(1200);
  v = await visibles();
  ok(`line-up ${etiqueta}: Sábado + Sombra`, v.length === 2 && v.includes('nito-parche') && v.includes('saxo-marea'), v.join(','));
  await page.click('[data-filtro="familia"][data-v="reggae"]'); await esperar(1200);
  ok(`line-up ${etiqueta}: combinación vacía muestra el estado vacío`, (await visibles()).length === 0 && await page.isVisible('[data-lu-vacio]'));
  await page.click('[data-lu-vacio] [data-limpiar]'); await esperar(1200);
  ok(`line-up ${etiqueta}: quitar filtros devuelve los 17`, (await visibles()).length === 17);
  if (vp.width >= 900) {
    const m26 = await page.evaluate(async () => { document.querySelector('.lu-cuerpo').scrollIntoView(); scrollBy(0, 600); await new Promise((r) => setTimeout(r, 600)); return { activos: document.querySelectorAll('#lu-lista .is-active').length, fotos: document.querySelectorAll('.lu-retrato .pc-img').length }; });
    ok('line-up 1440: M26 marca un activo y M119 tiene una foto por artista', m26.activos === 1 && m26.fotos === 17, JSON.stringify(m26));
    await page.click('[data-filtro="dia"][data-v="dom"]'); await esperar(1300);
    const tras = await page.evaluate(() => ({ fotos: document.querySelectorAll('.lu-retrato .pc-img').length, li: document.querySelectorAll('#lu-lista > li').length }));
    ok('line-up 1440: tras filtrar, M26/M119 se rehacen con los visibles', tras.fotos === 4 && tras.li === 4, JSON.stringify(tras));
  }
  ok(`line-up ${etiqueta}: rótulo «Artistas ficticios»`, await page.isVisible('.view-lineup .tag-ficticio'));
  ok(`line-up ${etiqueta}: 0 errores`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
}

/* ======================= 5 · AGENDA ======================= */
async function agenda() {
  let page = await nueva(D1440);
  await abrir(page, '#/programa');
  await page.click('#pg-panel-vie [data-cor="lauro-bruma"]'); await esperar(200);
  await page.click('#pg-panel-vie [data-cor="guitarra-seca"]'); await esperar(200);
  await page.click('#pg-tab-sab'); await esperar(500);
  await page.click('#pg-panel-sab [data-cor="dalia-candela"]'); await esperar(200);
  ok('agenda: el contador de la cabecera sube', (await page.textContent('[data-badge-agenda]')).trim() === '3');
  await page.reload(); await listo(page);
  await ruta(page, '#/agenda', '.ag-lista');
  const r = await page.evaluate(() => ({ items: [...document.querySelectorAll('.ag-item')].map((i) => i.dataset.id), cruces: document.querySelectorAll('.ag-cruce').length, conCruce: [...document.querySelectorAll('.ag-item.has-cruce')].map((i) => i.dataset.id) }));
  ok('agenda: persiste tras recargar, en orden cronológico', r.items.join(',') === 'guitarra-seca,lauro-bruma,dalia-candela', r.items.join(','));
  ok('agenda: avisa del cruce entre dos sets solapados (y no del que no se cruza)', r.cruces === 2 && r.conCruce.join(',') === 'guitarra-seca,lauro-bruma', JSON.stringify(r));
  const contiguos = await page.evaluate(() => {
    const U = window.ESTADO.util;
    const a = { id: 'a', dia: 'vie', _i: 1080, _f: 1140 }, b = { id: 'b', dia: 'vie', _i: 1140, _f: 1200 }, c = { id: 'c', dia: 'vie', _i: 1100, _f: 1160 }, d = { id: 'd', dia: 'sab', _i: 1080, _f: 1140 };
    return { contiguos: U.seCruzan(a, b), solapados: U.seCruzan(a, c), otroDia: U.seCruzan(a, d), lista: window.ESTADO.agenda.numCruces([a, b]) };
  });
  ok('agenda: sets contiguos no se cruzan; solapados sí; otro día no', !contiguos.contiguos && contiguos.solapados && !contiguos.otroDia && contiguos.lista === 0, JSON.stringify(contiguos));
  await page.click('[data-ag-copiar]'); await esperar(300);
  const copia = await page.evaluate(() => navigator.clipboard.readText());
  ok('agenda: «Copiar mi agenda» copia los sets y el aviso de cruce', /Lauro Bruma/.test(copia) && /Dalia Candela/.test(copia) && /se cruza con/.test(copia), copia.split('\n').length + ' líneas');
  await page.click('.ag-item[data-id="dalia-candela"] .ag-cor'); await esperar(500);
  await page.reload(); await listo(page); await esperar(400);
  ok('agenda: quitar también persiste', (await page.evaluate(() => [...document.querySelectorAll('.ag-item')].map((i) => i.dataset.id).join(','))) === 'guitarra-seca,lauro-bruma');
  await foto(page, '1440-agenda-con-cruces', true);
  await page.click('[data-ag-vaciar]'); await esperar(500);
  ok('agenda: estado vacío con su siguiente paso', await page.isVisible('.ag-vacio .ag-cta'));
  ok('agenda: 0 errores', !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
  /* sin almacenamiento disponible: funciona en memoria */
  page = await nueva(D1440);
  await page.context().addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }); });
  await abrir(page, '#/lineup/iris-calma');
  await page.click('[data-cor-btn]'); await esperar(200);
  ok('agenda: sin localStorage no hay errores y el botón cambia', !page.errores.length && (await page.getAttribute('[data-cor-btn]', 'aria-pressed')) === 'true', page.errores.join(' | '));
  await cerrar(page);
}

/* ======================= 6 · ENTRADAS ======================= */
async function entradas(vp, etiqueta) {
  const page = await nueva(vp);
  await abrir(page, '#/entradas');
  const badge = () => page.evaluate(() => [...document.querySelectorAll('[data-badge-pedido]')].map((b) => b.textContent.trim()).join());
  await page.click('[data-add-pase="dia"]');
  const enVuelo = await page.evaluate(() => document.querySelectorAll('.talon-vuelo').length);
  await esperar(1400);
  await page.click('[data-add-pase="dia"]'); await esperar(1400);
  await page.click('[data-add-pase="tres"]'); await esperar(1400);
  await page.click('[data-mas="camping"]'); await esperar(300);
  const r = await page.evaluate(() => ({ restos: document.querySelectorAll('.talon-vuelo').length, total: document.querySelector('[data-total-mini]').textContent, cant: document.querySelector('[data-cant="dia"]').textContent }));
  ok(`entradas ${etiqueta}: M113 vuela un talón y no deja restos`, enVuelo === 1 && r.restos === 0, `en vuelo ${enVuelo}, restos ${r.restos}`);
  ok(`entradas ${etiqueta}: el contador sube y el total es correcto`, (await badge()) === '4' && r.total === 'B/. 230.00' && r.cant === '2', `${await badge()} · ${r.total}`);
  for (let i = 0; i < 12; i++) await page.click('[data-mas="vip"]', { force: true }).catch(() => {});
  await esperar(300);
  const vip = await page.evaluate(() => ({ n: document.querySelector('[data-cant="vip"]').textContent, mas: document.querySelector('[data-mas="vip"]').disabled, add: document.querySelector('[data-add-pase="vip"]').disabled, aviso: document.querySelector('[data-en-pedido="vip"]').textContent }));
  ok(`entradas ${etiqueta}: máximo 10 por tipo`, vip.n === '10' && vip.mas && vip.add && /Máximo 10/.test(vip.aviso), JSON.stringify(vip));
  await page.click('[data-abrir-pedido]'); await esperar(1000);
  const p = await page.evaluate(() => ({ msg: document.querySelector('[data-ped-msg]').textContent, wa: document.querySelector('[data-ped-wa]').href, lineas: document.querySelectorAll('.ped-linea').length, foco: document.activeElement.className, inert: document.getElementById('app').hasAttribute('inert') }));
  const lineasMsg = ['2 × Pase 1 día — B/. 90.00', '1 × Pase 3 días — B/. 110.00', '10 × VIP 3 días — B/. 2,400.00', '1 × Camping 3 noches — B/. 30.00', 'Total estimado: B/. 2,630.00'];
  ok(`entradas ${etiqueta}: el mensaje de WhatsApp (demo) trae todas las líneas y el total`, lineasMsg.every((l) => p.msg.includes(l)) && p.lineas === 4 && /^https:\/\/wa\.me\/50700000000\?text=/.test(p.wa), p.msg.replace(/\n/g, ' / '));
  ok(`entradas ${etiqueta}: el panel M32 toma el foco y deja el fondo inerte`, /cp-close/.test(p.foco) && p.inert);
  await foto(page, `${etiqueta}-entradas-panel`);
  await page.keyboard.press('Escape'); await esperar(900);
  ok(`entradas ${etiqueta}: Esc cierra el panel`, await page.evaluate(() => !document.getElementById('pedido').classList.contains('is-open') && !document.getElementById('app').hasAttribute('inert')));
  ok(`entradas ${etiqueta}: 0 errores`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await page.evaluate(() => window.ESTADO.pedido.vaciar());
  await cerrar(page);
}

/* ======================= 7 · PLANO ======================= */
async function plano(vp, etiqueta) {
  const page = await nueva(vp);
  await abrir(page, '#/recinto');
  const abierto = () => page.evaluate(() => { const c = [...document.querySelectorAll('.hs-card')].filter((x) => !x.hidden); return c.length ? c[0].id : ''; });
  await page.evaluate(() => document.querySelector('.plano').scrollIntoView({ block: 'center' })); await esperar(400);
  await page.locator('.hs[data-punto="mayor"] .hs-btn').click(); await esperar(450);
  ok(`plano ${etiqueta}: un punto abre con clic/toque`, (await abierto()) === 'hs-c-mayor');
  if (vp.width < 700) {
    const hoja = await page.evaluate(() => { const c = document.getElementById('hs-c-mayor'), r = c.getBoundingClientRect(), cs = getComputedStyle(c); return { pos: cs.position, abajo: Math.round(innerHeight - r.bottom), ancho: Math.round(r.width) }; });
    ok('plano 390: hoja inferior en móvil', hoja.pos === 'fixed' && hoja.abajo <= 16 && hoja.ancho >= 340, JSON.stringify(hoja));
    await foto(page, `${etiqueta}-recinto-hoja`);
  } else await foto(page, `${etiqueta}-recinto-punto`);
  await page.keyboard.press('Escape'); await esperar(200);
  ok(`plano ${etiqueta}: Esc cierra y devuelve el foco al punto`, (await abierto()) === '' && await page.evaluate(() => document.activeElement.closest('.hs') && document.activeElement.closest('.hs').dataset.punto === 'mayor'));
  await page.keyboard.press('Shift+Tab'); await esperar(450);
  ok(`plano ${etiqueta}: con teclado (Tab) se abre el punto enfocado`, (await abierto()) === 'hs-c-gastronomia', await abierto());
  await page.keyboard.press('Escape'); await esperar(200);
  if (vp.width >= 900) {
    await page.locator('.hs[data-punto="sombra"] .hs-btn').hover(); await esperar(450);
    ok('plano 1440: con el ratón (hover) se abre', (await abierto()) === 'hs-c-sombra');
  }
  ok(`plano ${etiqueta}: 0 errores`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
}

/* ======================= 8 · MENÚ MÓVIL ======================= */
async function menu() {
  const page = await nueva(D390);
  const colores = [], fallos = [];
  for (const [nombre, hash] of RUTAS) {
    await abrir(page, hash);
    for (const pos of ['arriba', 'abajo']) {
      await page.evaluate((p) => scrollTo(0, p === 'arriba' ? 0 : document.documentElement.scrollHeight * 0.45), pos); await esperar(250);
      await page.click('.hdr-menu'); await esperar(150);
      const info = await page.evaluate(() => {
        const nav = document.querySelector('.hdr-nav'), r = nav.getBoundingClientRect(), links = [...nav.querySelectorAll('a')];
        const tocables = links.every((a) => { const q = a.getBoundingClientRect(), p = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return q.height >= 48 && (p === a || a.contains(p)); });
        const l1 = links[0].getBoundingClientRect(), l2 = links[1].getBoundingClientRect();
        return { exp: document.querySelector('.hdr-menu').getAttribute('aria-expanded'), tocables, punto: [8, Math.round((l1.bottom + l2.top) / 2 + 0)], punto2: [Math.round(r.width - 6), Math.round(r.top + 4)], fondo: getComputedStyle(nav).backgroundColor };
      });
      const png = await page.screenshot();
      const { data, info: im } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
      const px = ([x, y]) => { const i = (y * im.width + x) * im.channels; return [data[i], data[i + 1], data[i + 2]]; };
      colores.push(px(info.punto), px(info.punto2));
      if (info.exp !== 'true' || !info.tocables) fallos.push(`${nombre}/${pos}: ${JSON.stringify(info)}`);
      if (CAPTURAS && pos === 'arriba' && ['inicio', 'artista', 'recinto'].includes(nombre)) await foto(page, `390-menu-${nombre}`);
      await page.keyboard.press('Escape'); await esperar(120);
      if (await page.evaluate(() => document.querySelector('.hdr').classList.contains('is-open') || document.activeElement !== document.querySelector('.hdr-menu'))) fallos.push(`${nombre}/${pos}: Esc no cierra o no devuelve el foco`);
    }
  }
  const ref = colores[0], dif = Math.max(...colores.map((c) => Math.max(...c.map((v, i) => Math.abs(v - ref[i])))));
  ok('menú 390: el panel tiene el mismo color (±2) sobre foto y sobre fondo liso, en todas las rutas', dif <= 2, `máx dif ${dif} · ref rgb(${ref})`);
  ok('menú 390: abierto, enlaces ≥ 48 px y alcanzables (elementFromPoint), Esc cierra', !fallos.length, fallos.slice(0, 4).join(' | '));
  /* tocar fuera, navegar y pasar a escritorio cierran; no bloquea el scroll */
  await abrir(page, '#/info');
  await page.click('.hdr-menu'); await page.mouse.click(200, 700); await esperar(150);
  const fuera = await page.evaluate(() => !document.querySelector('.hdr').classList.contains('is-open'));
  await page.click('.hdr-menu'); await page.mouse.wheel(0, 300); await esperar(300);
  const scroll = await page.evaluate(() => scrollY > 0);
  await page.click('.hdr-nav a[href="#/lineup"]'); await sinIris(page); await esperar(400);
  const navega = await page.evaluate(() => !document.querySelector('.hdr').classList.contains('is-open'));
  await page.click('.hdr-menu'); await page.setViewportSize(D1440); await esperar(300);
  const escritorio = await page.evaluate(() => !document.querySelector('.hdr').classList.contains('is-open'));
  ok('menú: se cierra al tocar fuera, al navegar y al pasar a escritorio; el scroll sigue libre', fuera && scroll && navega && escritorio, JSON.stringify({ fuera, scroll, navega, escritorio }));
  await cerrar(page);
}

/* ======================= 9 · MÓVIL: foto antes que su botón + tabulación ======================= */
async function movil() {
  const casos = [['agenda', '#/agenda', '.ag-foto', '[data-ag-copiar]'], ['artista', '#/lineup/trio-orilla', '.ficha-media', '.ar-agenda'], ['entradas', '#/entradas', '.en-foto', '.talon-add'], ['recinto', '#/recinto', '.re-foto', '.re-cta']];
  for (const vp of [D390, D375]) {
    const page = await nueva(vp, { agenda: ['lauro-bruma', 'guitarra-seca'] });
    for (const [n, hash, f, b] of casos) {
      await abrir(page, hash);
      const a = await caja(page, f), c = await caja(page, b);
      ok(`móvil ${vp.width} ${n}: la foto va antes que su botón`, a && c && a.top < c.top, `foto ${a && Math.round(a.top)} · botón ${c && Math.round(c.top)}`);
      await page.focus('#app h1');
      const saltos = [];
      let prev = -1;
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab');
        const r = await page.evaluate(() => { const e = document.activeElement; if (!e || !document.getElementById('app').contains(e)) return null; const q = e.getBoundingClientRect(); return { top: q.top + scrollY, d: (e.className || e.tagName) + '' }; });
        if (!r) break;
        if (prev >= 0 && r.top < prev - 48) saltos.push(`${r.d} sube ${Math.round(prev - r.top)} px`);
        prev = r.top;
        await page.keyboard.press('Escape');
      }
      ok(`móvil ${vp.width} ${n}: la tabulación sigue el orden visual`, !saltos.length, saltos.slice(0, 3).join(' | '));
      ok(`móvil ${vp.width} ${n}: sin scroll horizontal`, await sinDesborde(page));
    }
    await cerrar(page);
  }
}

/* ======================= 10 · CONTRASTE CONTINUO ======================= */
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mediana = (v) => { v.sort((a, b) => a - b); return v[v.length >> 1]; };
const TEXTOS = () => {
  const out = [], vw = innerWidth, vh = innerHeight;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const vistos = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/\S/.test(n.data)) continue;
    const el = n.parentElement; if (!el || vistos.has(el)) continue; vistos.add(el);
    if (el.closest('.sr-only, script, style, svg, [aria-hidden="true"], .iris, .loader, .sintonia, noscript, [hidden], .flip-layer, .talon-vuelo')) continue;
    let op = 1, vis = true, clip = { l: 0, t: 0, r: vw, b: vh };
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      op *= +cs.opacity;
      if (cs.visibility === 'hidden' || cs.display === 'none') vis = false;
      if (a !== el && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')) {
        const r = a.getBoundingClientRect();
        clip = { l: Math.max(clip.l, r.left), t: Math.max(clip.t, r.top), r: Math.min(clip.r, r.right), b: Math.min(clip.b, r.bottom) };
      }
      if (cs.position === 'fixed') break;
    }
    if (!vis || op < 0.99) continue;
    const rg = document.createRange();
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const c of el.childNodes) if (c.nodeType === 3 && /\S/.test(c.data)) {
      rg.selectNodeContents(c);
      for (const q of rg.getClientRects()) { l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); }
    }
    l = Math.max(l, clip.l); t = Math.max(t, clip.t); r = Math.min(r, clip.r); b = Math.min(b, clip.b);
    if (!(r - l > 3 && b - t > 6) || l < 7 || t < 7 || r > vw - 7 || b > vh - 7) continue;
    const top = document.elementFromPoint((l + r) / 2, (t + b) / 2);
    if (!top || !(top === el || el.contains(top) || top.contains(el))) continue;
    const cs = getComputedStyle(el);
    const m = cs.color.match(/[\d.]+/g).map(Number);
    const fs = parseFloat(cs.fontSize), w = +cs.fontWeight;
    out.push({ txt: n.data.trim().slice(0, 40), sel: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''),
      c: m.slice(0, 3), a: m[3] == null ? 1 : m[3], grande: fs >= 24 || (fs >= 18.66 && w >= 700), box: [l, t, r, b].map(Math.round) });
  }
  return out;
};
function anillo(px, W, H, [l, t, r, b]) {
  const c = [[], [], []];
  const add = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; c[0].push(px[i]); c[1].push(px[i + 1]); c[2].push(px[i + 2]); };
  for (let y = t - 6; y < b + 6; y += 1) for (let x = l - 6; x < r + 6; x += 2) { if (x >= l && x < r && y >= t && y < b) { x = r - 2; continue; } add(x, y); }
  return c.map(mediana);
}
const PEORES = [];
async function contraste(vp, hash, etiqueta) {
  const page = await nueva(vp);
  await abrir(page, hash);
  const alto = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  let peor = { r: 99, margen: 99 }, malos = 0, medidos = 0, pasos = 0; const quienes = new Map();
  for (let y = 0; y <= alto + 24; y += 25) {
    await page.evaluate((v) => window.scrollTo(0, v), Math.min(y, alto));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await esperar(50);
    const [buf, textos] = await Promise.all([page.screenshot(), page.evaluate(TEXTOS)]);
    const { data, info } = await sharp(buf).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    pasos++;
    for (const t of textos) {
      const fondo = anillo(data, info.width, info.height, t.box);
      const color = t.c.map((v, i) => Math.round(v * t.a + fondo[i] * (1 - t.a)));
      const rr = ratio(color, fondo), min = t.grande ? 3 : 4.5;
      medidos++;
      if (rr < min) { malos++; const k = `${t.sel} «${t.txt}»`; if (!quienes.has(k)) quienes.set(k, `y=${y} ${rr.toFixed(2)}:1 ${JSON.stringify(color)}/${JSON.stringify(fondo)}`); }
      if (rr / min < peor.margen) peor = { r: +rr.toFixed(2), margen: rr / min, min, y, txt: t.txt, sel: t.sel, color, fondo };
    }
  }
  await cerrar(page);
  PEORES.push({ etiqueta, hash, ...peor });
  ok(`contraste ${etiqueta} ${hash}: ningún texto bajo 4,5:1 (3:1 si ≥ 24 px) en ${pasos} posiciones`, malos === 0,
    `${medidos} medidas, ${malos} bajo el mínimo · peor ${peor.r}:1 (mín ${peor.min}) en y=${peor.y} «${peor.txt}» (${peor.sel}) ${JSON.stringify(peor.color)} sobre ${JSON.stringify(peor.fondo)}` +
    (quienes.size ? ' · casos: ' + [...quienes].slice(0, 6).map(([k, v]) => k + ' ' + v).join(' | ') : ''));
}

/* ======================= 11 · STILL (movimiento reducido) ======================= */
async function still() {
  const page = await nueva(D1440, { still: true });
  await page.goto(URL0); await listo(page); await esperar(800);
  const r = await page.evaluate(() => ({
    still: document.documentElement.classList.contains('still'), loader: !!document.querySelector('.loader, .sintonia'),
    armado: getComputedStyle(document.querySelector('.cb-fechas')).clipPath === 'none' && getComputedStyle(document.querySelector('.cartel-sello')).opacity === '1',
    marq: getComputedStyle(document.querySelector('.marq-pista')).animationName, skew: document.querySelector('.marq').style.transform || 'none'
  }));
  ok('still: sin entrada «Sintonía», cartel armado, marquesina quieta, sin inclinación', r.still && !r.loader && r.armado && r.marq === 'none' && !/skew/.test(r.skew), JSON.stringify(r));
  await ruta(page, '#/lineup/trio-orilla', '.view-artista');
  const eq = await page.evaluate(async () => { const b = document.querySelector('.eq-ficha i'); const a = getComputedStyle(b).transform; await new Promise((r) => setTimeout(r, 500)); return { anim: getComputedStyle(b).animationName, igual: a === getComputedStyle(b).transform, iris: !document.documentElement.dataset.irisMs }; });
  ok('still: M114 quieto y M115 en corte directo', eq.anim === 'none' && eq.igual && eq.iris, JSON.stringify(eq));
  await ruta(page, '#/entradas', '.talon');
  await page.click('[data-add-pase="tres"]'); await esperar(100);
  ok('still: M113 sin vuelo, el contador cambia al instante', await page.evaluate(() => !document.querySelector('.talon-vuelo') && document.querySelector('[data-badge-pedido]').textContent.trim() === '1'));
  ok('still: 0 errores', !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
}

/* ======================= 12 · file:// ======================= */
async function file() {
  for (const [n, archivo] of [['sitio/index.html', join(RAIZ, 'sitio/index.html')], ['dist/pacifico.html', join(RAIZ, 'dist/pacifico.html')]]) {
    if (!existsSync(archivo)) { ok(`file:// ${n}: existe`, false, 'node build-standalone.mjs'); continue; }
    const page = await nueva(D1440);
    const base = pathToFileURL(archivo).href;
    await page.goto(base); await listo(page); await esperar(1000);
    const a = await page.evaluate(() => ({ h1: document.querySelector('h1').textContent.trim(), img: [...document.querySelectorAll('.cartel img')].every((i) => i.complete && i.naturalWidth > 0) }));
    await page.evaluate(() => { location.hash = '#/lineup/amparo-clave'; }); await sinIris(page); await page.waitForSelector('.view-artista'); await esperar(700);
    const b = await page.evaluate(() => ({ h1: document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim(), img: document.querySelector('.ficha-media img').naturalWidth > 0 }));
    await page.evaluate(() => { location.hash = '#/recinto'; }); await sinIris(page); await page.waitForSelector('.plano'); await esperar(500);
    ok(`file:// ${n}: portada, ficha y plano con imágenes y 0 errores`, a.img && b.h1 === 'Amparo Clave' && b.img && !page.errores.length, JSON.stringify({ a, b, e: page.errores.slice(0, 3) }));
    await cerrar(page);
  }
}

/* ======================= capturas de cada página ======================= */
async function capturas() {
  if (!CAPTURAS) return;
  for (const [vp, w] of [[D1440, 1440], [D390, 390]]) {
    const page = await nueva(vp, { agenda: ['lauro-bruma', 'guitarra-seca', 'metales-de-altamar'] });
    for (const [nombre, hash] of RUTAS) {
      await abrir(page, hash); await recorrer(page);
      await foto(page, `${w}-${nombre}`, true);
    }
    await cerrar(page);
  }
}

/* ======================= ejecución ======================= */
try {
  if (grupo('rutas')) { await rutas(D1440, '1440'); await rutas(D390, '390'); await rutas(D375, '375'); await rutasArtistas(); }
  if (grupo('inicio')) { await inicio(D1440, '1440'); await inicio(D390, '390'); }
  if (grupo('motions')) await motions();
  if (grupo('lineup')) { await lineup(D1440, '1440'); await lineup(D390, '390'); }
  if (grupo('agenda')) await agenda();
  if (grupo('entradas')) { await entradas(D1440, '1440'); await entradas(D390, '390'); }
  if (grupo('plano')) { await plano(D1440, '1440'); await plano(D390, '390'); }
  if (grupo('menu')) await menu();
  if (grupo('movil')) await movil();
  if (grupo('still')) await still();
  if (grupo('file')) await file();
  if (grupo('contraste')) for (const vp of [[D1440, '1440'], [D390, '390']]) for (const h of ['#/', '#/lineup', '#/programa', '#/entradas']) await contraste(vp[0], h, vp[1]);
  if (grupo('capturas')) await capturas();
} catch (e) { ok('la batería terminó sin excepciones', false, e.stack); }
await browser.close(); servidor.kill();
if (PEORES.length) { const p = PEORES.sort((a, b) => a.margen - b.margen)[0]; console.log(`\nPeor contraste medido: ${p.r}:1 (mín ${p.min}) en ${p.etiqueta} ${p.hash} y=${p.y} «${p.txt}» (${p.sel})`); }
const fallan = res.filter((r) => !r.ok);
console.log(`\n${res.length - fallan.length}/${res.length} pruebas pasan`);
if (fallan.length) console.log('Fallan:\n - ' + fallan.map((f) => f.nombre).join('\n - '));
process.exit(fallan.length ? 1 : 0);
