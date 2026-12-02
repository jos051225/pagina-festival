// tests/v2.mjs · pruebas nuevas de la v2 (Festival Pacífico) con Playwright (Chromium).
// Grupos: logo, lineup-pila, sintonia
// Uso: node tests/v2.mjs                       todo, con capturas en capturas\
//      node tests/v2.mjs --rapido              sin capturas
//      node tests/v2.mjs --solo=lineup-pila    solo ese grupo
//      node tests/v2.mjs --base=versiones/v1/sitio   contra otra carpeta (p. ej. la v1, para ver que falla)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUERTO = 5198, URL0 = `http://localhost:${PUERTO}/`;
const CAPTURAS = !process.argv.includes('--rapido');
const SOLO = (process.argv.find((a) => a.startsWith('--solo=')) || '').slice(7).split(',').filter(Boolean);
const BASE = (process.argv.find((a) => a.startsWith('--base=')) || '').slice(7);
const grupo = (g) => !SOLO.length || SOLO.includes(g);
const D1440 = { width: 1440, height: 900 }, D390 = { width: 390, height: 844 };
const res = [];
const ok = (nombre, cond, extra = '') => { res.push({ nombre, ok: !!cond }); console.log(`${cond ? '  ok ' : 'FALLA'}  ${nombre}${extra ? '  · ' + extra : ''}`); };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const servidor = spawn(process.execPath, [join(RAIZ, 'serve.mjs'), String(PUERTO)].concat(BASE ? [join(RAIZ, BASE)] : []), { stdio: 'ignore' });
await esperar(700);
await mkdir(join(RAIZ, 'capturas'), { recursive: true });
const browser = await chromium.launch();

async function nueva(vp, o = {}) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: o.still ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.errores = [];
  page.on('console', (m) => { if (m.type() === 'error') page.errores.push(m.text()); });
  page.on('pageerror', (e) => page.errores.push('pageerror: ' + e.message));
  return page;
}
const cerrar = (page) => page.context().close();
const listo = (page) => page.waitForFunction(() => window.__introDone && !document.querySelector('.loader, .sintonia') && document.documentElement.classList.contains('lista'), null, { timeout: 12000 });
const sinIris = (page) => page.waitForFunction(() => !document.querySelector('.iris'), null, { timeout: 4000 }).catch(() => {});
const foto = async (page, nombre) => { if (CAPTURAS) await page.screenshot({ path: join(RAIZ, 'capturas', nombre + '.png') }); };

/* ======================= LOGO: insignia sin halo sobre 3 fondos ======================= */
async function logo() {
  const archivos = [['320', 120], ['640', 250], ['1024', 450]];
  for (const [w, max] of archivos) {
    const p = join(RAIZ, 'sitio/imagenes', `logo-pacifico-${w}.webp`);
    let kb = 0, alfa = false;
    try { const m = await sharp(p).metadata(); kb = (await readFile(p)).length / 1024; alfa = m.hasAlpha; } catch { /* falta */ }
    ok(`logo ${w}: existe, con transparencia y ≤ ${max} KB`, kb > 0 && alfa && kb <= max, `${kb.toFixed(0)} KB · alfa ${alfa}`);
  }
  /* halo: en el anillo exterior semitransparente, ningún píxel con color del fondo gris original (neutro y oscuro) */
  const { data, info } = await sharp(join(RAIZ, 'sitio/imagenes/logo-pacifico-1024.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let borde = 0, grises = 0, sueltos = 0;
  const A = (x, y) => (x < 0 || y < 0 || x >= info.width || y >= info.height) ? 0 : data[(y * info.width + x) * 4 + 3];
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4, a = data[i + 3];
    if (!a) continue;
    const vecTransp = !A(x - 1, y) || !A(x + 1, y) || !A(x, y - 1) || !A(x, y + 1);
    if (!vecTransp) continue;
    borde++;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (Math.max(r, g, b) < 70 && Math.max(r, g, b) - Math.min(r, g, b) < 14) grises++;
    /* pixel opaco aislado (resto de mota) */
    if (a >= 24 && !A(x - 1, y) && !A(x + 1, y) && !A(x, y - 1) && !A(x, y + 1)) sueltos++;
  }
  const pct = borde ? grises / borde * 100 : 100;
  ok('logo: borde sin halo gris (≤ 3 % de píxeles grises oscuros en el contorno) y sin motas sueltas', pct <= 3 && sueltos === 0, `${borde} px de borde · ${pct.toFixed(2)} % grises · ${sueltos} sueltos`);
  /* composición sobre azul noche, papel y coral (para revisarla a ojo) */
  if (CAPTURAS) {
    const fondos = [['noche', '#0A0F2C'], ['papel', '#F4EBDD'], ['coral', '#FF5B3A']];
    const piezas = [];
    for (const [, c] of fondos) piezas.push(await sharp({ create: { width: 560, height: 560, channels: 4, background: c } })
      .composite([{ input: await sharp(join(RAIZ, 'sitio/imagenes/logo-pacifico-1024.webp')).resize(500).toBuffer(), gravity: 'centre' }]).png().toBuffer());
    await sharp({ create: { width: 1680, height: 560, channels: 4, background: '#000' } })
      .composite(piezas.map((input, i) => ({ input, left: i * 560, top: 0 }))).png().toFile(join(RAIZ, 'capturas/v2-logo-fondos.png'));
  }
  /* «MAREA» no aparece como nombre del festival en ninguna ruta renderizada */
  const page = await nueva(D1440);
  const rutas = ['#/', '#/lineup', '#/lineup/dalia-candela', '#/programa', '#/agenda', '#/entradas', '#/recinto', '#/info', '#/no-existe'];
  const malos = [];
  await page.goto(URL0 + '#/'); await listo(page);
  for (const h of rutas) {
    await page.evaluate((x) => { location.hash = x; }, h); await esperar(60); await sinIris(page); await esperar(300);
    const r = await page.evaluate(() => {
      const quitar = (s) => s.replace(/Saxo Marea|Marejada Sur|marea baja/gi, '');
      const txt = quitar(document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label],[alt]')].map((e) => (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('alt') || '')).join(' '));
      const h1 = document.querySelectorAll('h1').length;
      const cab = getComputedStyle(document.querySelector('.hdr')).backgroundColor;
      return { marea: /\bMAREA\b/i.test(txt), h1, cab, ancho: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    if (r.marea || r.h1 !== 1 || /rgba\(.*, 0\)/.test(r.cab)) malos.push(`${h} ${JSON.stringify(r)}`);
  }
  ok('logo: «MAREA» no aparece como nombre del festival; un <h1> por ruta; cabecera opaca', !malos.length, malos.join(' | '));
  const marca = await page.evaluate(() => {
    const m = document.querySelector('.brand-mark img'), n = document.querySelector('.brand-name');
    const r = m && m.getBoundingClientRect();
    return { alto: r ? Math.round(r.height) : 0, nombre: n && n.textContent.trim(), fav: [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map((l) => l.getAttribute('href')) };
  });
  ok('logo: insignia de 48 px en la cabecera + «PACÍFICO» como texto; favicon y apple-touch-icon', marca.alto === 48 && /PAC[IÍ]FICO/i.test(marca.nombre) && marca.fav.includes('favicon.png') && marca.fav.includes('apple-touch-icon.png'), JSON.stringify(marca));
  await page.evaluate(() => { location.hash = '#/'; }); await sinIris(page); await esperar(600);
  const cartel = await page.evaluate(() => { const h1 = document.querySelector('.cartel h1'), img = h1 && h1.querySelector('img'), c = document.querySelector('.cartel-grid').getBoundingClientRect(); return { img: !!img, alt: img && img.alt, w: img ? Math.round(img.getBoundingClientRect().width) : 0, cw: Math.round(c.width) }; });
  ok('logo 1440: el <h1> del cartel es la insignia (alt) y mide ≥ 38 % del cartel', cartel.img && /Pac[ií]fico/.test(cartel.alt) && cartel.w >= 0.38 * cartel.cw, JSON.stringify(cartel));
  await cerrar(page);
  const m = await nueva({ width: 375, height: 812 });
  await m.goto(URL0 + '#/'); await listo(m); await esperar(600);
  const mv = await m.evaluate(() => ({ w: Math.round(document.querySelector('.cartel h1 img').getBoundingClientRect().width), ancho: document.documentElement.scrollWidth <= innerWidth + 1, marca: Math.round(document.querySelector('.brand-mark img').getBoundingClientRect().height), pie: Math.round(document.querySelector('.pie-logo').getBoundingClientRect().width) }));
  ok('logo 375: insignia del cartel ≥ 280 px, cabecera 40 px, sin scroll horizontal', mv.w >= 280 && mv.marca === 40 && mv.ancho, JSON.stringify(mv));
  ok('logo: 0 errores de consola', !page.errores.length && !m.errores.length, page.errores.concat(m.errores).slice(0, 3).join(' | '));
  await cerrar(m);
}

/* ======================= LINE-UP: fotos y pies que se apilan ======================= */
/* Salta por la lista con scrollBy cada 40 ms (3 pasadas ida y vuelta) y mide a los 800 ms de parar */
async function saltar(page, etiqueta, capturar) {
  const lim = await page.evaluate(() => { const c = document.querySelector('.lu-cuerpo').getBoundingClientRect(); return { a: Math.max(0, c.top + scrollY - 200), b: c.bottom + scrollY - innerHeight * 0.4 }; });
  await page.evaluate((y) => scrollTo(0, y), lim.a); await esperar(200);
  let n = 0;
  for (let pasada = 0; pasada < 3; pasada++) {
    for (const dir of [1, -1]) {
      for (let k = 0; k < 40; k++) {
        await page.evaluate(([d, a, b]) => { const s = (b - a) / 26; scrollBy(0, d * s); if (scrollY > b) scrollTo(0, b); if (scrollY < a) scrollTo(0, a); }, [dir, lim.a, lim.b]);
        await esperar(40); n++;
        if (capturar && CAPTURAS && pasada === 1 && dir === 1 && [8, 18, 28].includes(k)) await foto(page, `v2-lineup-salto-${k}`);
      }
    }
  }
  await page.evaluate((y) => scrollTo(0, y), (lim.a + lim.b) / 2.3);
  await esperar(800);
  return page.evaluate(() => {
    const imgs = [...document.querySelectorAll('.lu-retrato .pc-img')];
    const vis = imgs.filter((e) => { const cs = getComputedStyle(e); return cs.visibility === 'visible' && +cs.opacity > 0.05; });
    const plenas = vis.filter((e) => +getComputedStyle(e).opacity >= 0.9);
    const ret = document.querySelector('.lu-retrato');
    const textos = ret ? ret.innerText.split('\n').map((s) => s.trim()).filter(Boolean) : [];
    return { total: imgs.length, visibles: vis.length, plenas: plenas.length, caps: document.querySelectorAll('.pc-cap').length, textos: textos.length, tweens: window.gsap ? gsap.getTweensOf(imgs).length : 0 };
  });
}
async function lineupPila() {
  const page = await nueva(D1440);
  await page.goto(URL0 + '#/lineup'); await listo(page); await esperar(900);
  const bien = (r) => r.visibles === 1 && r.plenas === 1 && r.caps === 0 && r.textos === 0;
  let r = await saltar(page, 'todos', true);
  ok('lineup-pila 1440: tras saltar por la lista, 1 sola foto visible (≥ 0,9), 0 pies de foto, ningún texto bajo la foto', bien(r), JSON.stringify(r));
  /* 3 filtros combinados: Domingo + Mayor + Fusión (3 artistas) y luego solo Domingo */
  await page.click('[data-filtro="dia"][data-v="dom"]'); await esperar(300);
  await page.click('[data-filtro="escenario"][data-v="mayor"]'); await esperar(300);
  await page.click('[data-filtro="familia"][data-v="fusion"]'); await esperar(1400);
  r = await saltar(page, 'filtros', false);
  ok('lineup-pila 1440: con 3 filtros combinados, 1 sola foto visible y 0 pies', bien(r), JSON.stringify(r));
  await page.click('[data-limpiar]'); await esperar(1400);
  /* navegación de ida y vuelta */
  await page.evaluate(() => { location.hash = '#/programa'; }); await sinIris(page); await page.waitForSelector('.view-programa'); await esperar(500);
  const fuera = await page.evaluate(() => ({ tweens: window.gsap ? gsap.globalTimeline.getChildren(true, true, false).filter((t) => t.targets && t.targets().some((x) => x.classList && x.classList.contains('pc-img'))).length : 0 }));
  await page.evaluate(() => { location.hash = '#/lineup'; }); await sinIris(page); await page.waitForSelector('.lu-retrato'); await esperar(900);
  r = await saltar(page, 'vuelta', false);
  ok('lineup-pila 1440: tras ir y volver a la ruta, 1 sola foto visible y sin tweens vivos fuera', bien(r) && fuera.tweens === 0, JSON.stringify({ r, fuera }));
  ok('lineup-pila: 0 errores de consola', !page.errores.length, page.errores.slice(0, 3).join(' | '));
  await cerrar(page);
}

/* ======================= SINTONÍA (M118) ======================= */
const ESTADO_FINAL = () => {
  const app = document.getElementById('app'), cartel = document.querySelector('.cartel');
  return { nodos: document.querySelectorAll('.sintonia').length, inert: app.hasAttribute('inert') || document.querySelector('.hdr').hasAttribute('inert'),
    foco: document.activeElement && document.activeElement.tagName, armado: cartel && cartel.dataset.armado === '1', intro: !!window.__introDone,
    overflow: getComputedStyle(document.documentElement).overflow + '/' + getComputedStyle(document.body).overflow };
};
async function sintonia() {
  for (const [vp, w] of [[D1440, '1440'], [D390, '390']]) {
    /* 1 · corre una vez por sesión; con ?intro=1 siempre */
    let page = await nueva(vp);
    await page.goto(URL0 + '#/');
    const corre1 = await page.waitForSelector('.sintonia', { timeout: 1500 }).then(() => true, () => false);
    await listo(page); await esperar(300);
    await page.goto(URL0 + '#/info'); await listo(page);
    await page.goto(URL0 + '#/'); await esperar(400);
    const corre2 = await page.evaluate(() => !!document.querySelector('.sintonia'));
    await page.goto(URL0 + '?intro=1#/');
    const corre3 = await page.waitForSelector('.sintonia', { timeout: 1500 }).then(() => true, () => false);
    await listo(page);
    ok(`sintonía ${w}: corre en la primera visita, no en la segunda de la misma sesión, siempre con ?intro=1`, corre1 && !corre2 && corre3, JSON.stringify({ corre1, corre2, corre3 }));
    ok(`sintonía ${w}: 0 errores de consola`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
    await cerrar(page);

    /* 2 · no corre al entrar directo a otra ruta ni con movimiento reducido */
    page = await nueva(vp);
    await page.goto(URL0 + '#/lineup'); await esperar(500);
    const directo = await page.evaluate(() => !!document.querySelector('.sintonia'));
    await cerrar(page);
    page = await nueva(vp, { still: true });
    await page.goto(URL0 + '?intro=1#/'); await esperar(500);
    const quieto = await page.evaluate(() => ({ s: !!document.querySelector('.sintonia'), intro: !!window.__introDone, still: document.documentElement.classList.contains('still') }));
    await cerrar(page);
    ok(`sintonía ${w}: no corre en #/lineup directo ni con movimiento reducido (portada directa)`, !directo && !quieto.s && quieto.intro && quieto.still, JSON.stringify({ directo, quieto }));

    /* 3 · fotogramas con seek, duración, aperturas del visor, propiedades animadas, contraste */
    page = await nueva(vp);
    await page.goto(URL0 + '?intro=1#/');
    await page.waitForFunction(() => !!(window.Motion && Motion.sintonia && Motion.sintonia.tl), null, { timeout: 3000 });
    await page.evaluate(() => { Motion.sintonia.tl.pause(0); });
    const info = await page.evaluate(() => {
      const tl = Motion.sintonia.tl, props = new Set();
      tl.getChildren(true, true, false).forEach((t) => { Object.keys(t.vars).forEach((k) => { if (!/^(duration|ease|delay|stagger|onComplete|onStart|onUpdate|immediateRender|overwrite|repeat|yoyo|repeatDelay|callbackScope|onCompleteParams|onUpdateParams|onStartParams|onReverseComplete|onReverseCompleteParams|onInterrupt|keyframes|parent|data|id|paused|runBackwards|startAt|lazy|inherit|snap|modifiers)$/.test(k)) props.add(k); }); });
      return { dur: tl.duration(), aperturas: (Motion.sintonia.aperturas || []).slice(), props: [...props] };
    });
    const permitidas = /^(x|y|xPercent|yPercent|scale|scaleX|scaleY|rotation|rotate|skewX|transform|transformOrigin|opacity|autoAlpha|filter|clipPath|webkitClipPath)$/;
    const ajenas = info.props.filter((p) => !permitidas.test(p));
    ok(`sintonía ${w}: duración ≤ 3,8 s`, info.dur > 3 && info.dur <= 3.8, `${info.dur.toFixed(2)} s`);
    const largas = info.aperturas.filter((a) => a.fin - a.ini > 0.25);
    let maxVentana = 0;
    for (const a of info.aperturas) maxVentana = Math.max(maxVentana, info.aperturas.filter((b) => b.ini >= a.ini && b.ini < a.ini + 1).length);
    ok(`sintonía ${w}: 5 emisoras, cada apertura ≤ 250 ms y nunca > 3 en 1 s`, info.aperturas.length === 5 && !largas.length && maxVentana <= 3, JSON.stringify(info.aperturas.map((a) => [+(a.ini.toFixed(2)), Math.round((a.fin - a.ini) * 1000)])) + ` · máx/1s ${maxVentana}`);
    ok(`sintonía ${w}: solo anima transform/opacity/filter/clip-path`, !ajenas.length, info.props.join(','));
    /* contraste de cifras, lectura y botón sobre el fondo real */
    await page.evaluate(() => { Motion.sintonia.tl.seek(1.0, false); }); await esperar(60);
    const png = await page.screenshot();
    const { data, info: im } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const cajas = await page.evaluate(() => [...document.querySelectorAll('.sin-cifra, .sin-lectura, .sin-saltar, .sin-aviso')].map((e) => {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { sel: e.className.split(' ')[0], txt: e.textContent.trim().slice(0, 12), c: cs.color.match(/[\d.]+/g).slice(0, 3).map(Number), box: [r.left, r.top, r.right, r.bottom].map(Math.round), bg: cs.backgroundColor };
    }).filter((b) => b.box[2] > 4 && b.box[0] < innerWidth - 4 && b.box[3] > 0 && b.box[1] < innerHeight));
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    let peor = 99, quien = '';
    for (const b of cajas) {
      const op = b.bg.match(/[\d.]+/g).map(Number);
      let fondo;
      if (op.length === 3 || op[3] === 1) fondo = op.slice(0, 3);
      else { /* mediana de un anillo de 4 px fuera de la caja */
        const v = [[], [], []]; const [l, t, r, bt] = b.box;
        for (let y = t - 4; y < bt + 4; y++) for (let x = l - 4; x < r + 4; x += 2) { if (x >= l && x < r && y >= t && y < bt) continue; if (x < 0 || y < 0 || x >= im.width || y >= im.height) continue; const i = (y * im.width + x) * im.channels; v[0].push(data[i]); v[1].push(data[i + 1]); v[2].push(data[i + 2]); }
        fondo = v.map((a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; });
      }
      const rr = ratio(b.c, fondo);
      if (rr < peor) { peor = rr; quien = `${b.sel} «${b.txt}» ${JSON.stringify(b.c)} / ${JSON.stringify(fondo)}`; }
    }
    ok(`sintonía ${w}: cifras, lectura, aviso y «Saltar» ≥ 4,5:1 sobre el fondo real`, cajas.length >= 4 && peor >= 4.5, `${cajas.length} medidos · peor ${peor.toFixed(2)}:1 ${quien}`);
    /* fotogramas (el de 3,6 s cierra la entrada: va al final) */
    for (const t of [0.2, 0.9, 1.3, 1.9, 2.4, 2.8, 3.2, 3.6]) {
      await page.evaluate((s) => { Motion.sintonia.tl.seek(s, false); }, t); await esperar(60);
      await foto(page, `v2-sintonia-${w}-${String(t).replace('.', '_')}`);
    }
    /* final natural: 0 nodos, sin inert, foco en el <h1>, cartel armado */
    await page.evaluate(() => { Motion.sintonia.tl.play(); });
    await listo(page); await esperar(1600);
    const fin = await page.evaluate(ESTADO_FINAL);
    const libre = await page.evaluate(() => { const p = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!p && !p.closest('.sintonia'); });
    const extra = await page.evaluate(() => ({ pin: !!document.querySelector('.pin-spacer'), ancho: document.documentElement.scrollWidth <= innerWidth + 1, alin: Motion.sintonia.ultimo }));
    ok(`sintonía ${w}: al terminar, 0 nodos, sin inert, foco en el <h1>, cartel armado, scroll libre`, !fin.nodos && !fin.inert && fin.foco === 'H1' && fin.armado && fin.intro && !/hidden/.test(fin.overflow), JSON.stringify(fin));
    ok(`sintonía ${w}: traspaso alineado con el cartel; elementFromPoint libre, sin .pin-spacer ni scroll horizontal`, extra.alin === 'alineado' && libre && !extra.pin && extra.ancho, JSON.stringify(extra));
    ok(`sintonía ${w}: 0 errores de consola (fotogramas y final)`, !page.errores.length, page.errores.slice(0, 3).join(' | '));
    await cerrar(page);

    /* 4 · saltar: botón, Esc, Enter, Espacio, clic en el fondo → estado final en ≤ 350 ms */
    for (const modo of ['boton', 'Escape', 'Enter', 'Space', 'clic']) {
      page = await nueva(vp);
      await page.goto(URL0 + '?intro=1#/');
      await page.waitForSelector('.sintonia'); await esperar(700);
      const foco = await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('sin-saltar'));
      const t0 = Date.now();
      if (modo === 'boton') await page.click('.sin-saltar');
      else if (modo === 'clic') await page.mouse.click(Math.round(vp.width * 0.15), Math.round(vp.height * 0.2));
      else await page.keyboard.press(modo);
      await page.waitForFunction(() => !document.querySelector('.sintonia') && window.__introDone, null, { timeout: 2000 }).catch(() => {});
      const ms = Date.now() - t0;
      await page.waitForFunction(() => document.querySelector('.cartel') && document.querySelector('.cartel').dataset.armado === '1', null, { timeout: 2500 }).catch(() => {});
      const f = await page.evaluate(ESTADO_FINAL);
      ok(`sintonía ${w}: saltar con ${modo} → final en ≤ 350 ms, 0 nodos, sin inert, foco en el <h1>, cartel armado`, ms <= 350 && !f.nodos && !f.inert && f.foco === 'H1' && f.armado && (modo !== 'boton' || foco), `${ms} ms (medido desde Playwright, incluye su latencia) · ${JSON.stringify(f)} · foco inicial en Saltar ${foco}`);
      if (page.errores.length) ok(`sintonía ${w}: saltar con ${modo} sin errores`, false, page.errores.slice(0, 3).join(' | '));
      await cerrar(page);
    }
  }
}

try {
  if (grupo('logo')) await logo();
  if (grupo('lineup-pila')) await lineupPila();
  if (grupo('sintonia')) await sintonia();
} catch (e) { ok('la batería v2 terminó sin excepciones', false, e.stack); }
await browser.close(); servidor.kill();
const fallan = res.filter((r) => !r.ok);
console.log(`\n${res.length - fallan.length}/${res.length} pruebas v2 pasan`);
if (fallan.length) console.log('Fallan:\n - ' + fallan.map((f) => f.nombre).join('\n - '));
process.exit(fallan.length ? 1 : 0);
