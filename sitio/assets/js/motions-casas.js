/* ==========================================================
   Catálogo de motions "casas" (M18–M36) · extiende motions-base.js
   Uso igual que la base: data-motion="nombre" + data-delay / data-duration / data-stagger ...
   Reglas: nunca pin, nunca control del scroll; scrub 0.5–0.8 solo dentro de un rango;
   se animan transform / opacity / filter / clip-path. Con prefers-reduced-motion todo queda
   visible en su estado final (clase .still en <html>).
   Eventos que usan entre sí:
     motion:intro  (document)  fin de la pantalla de carga → arrancan los data-trigger="intro"
     motion:tone   (document)  detail = 'dark' | 'light'  (M23 → M33)
     motion:active (sección)   detail = { index, total }   (M26 → M25)
     motion:step   (sección)   detail = { index }          (M29 → M30)
   ========================================================== */
(function () {
  'use strict';
  var M = window.Motion;
  if (!M) { console.error('[motions-casas] falta motions-base.js'); return; }
  var G = window.gsap, ST = window.ScrollTrigger;
  var ready = M.ready, mobile = M.mobile, num = M.num;
  var touch = window.matchMedia('(hover: none)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- utilidades ---------- */
  /* Parte el texto en <span class="w"> por palabra, respetando hijos (em, .line, br). */
  function splitWords(el) {
    if (el._words) return el._words;
    M.textNodes(el).forEach(function (n) {
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
      });
      n.parentNode.replaceChild(frag, n);
    });
    el._words = $$('.w', el);
    return el._words;
  }
  function fmt(v, dec) {
    return v.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function hex(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
    if (m) return [+m[1], +m[2], +m[3]];
    c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&');
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return Math.round(lerp(a[i], b[i], t)); }); }
  function rgb(c) { return 'rgb(' + c.join(',') + ')'; }
  function lum(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  /* rAF que solo corre mientras el elemento está en pantalla */
  function visibleLoop(el, tick) {
    var on = false, raf = 0;
    var loop = function () { tick(); raf = on ? requestAnimationFrame(loop) : 0; };
    var io = new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '20% 0px' });
    io.observe(el);
    M.onCleanup(function () { on = false; io.disconnect(); cancelAnimationFrame(raf); });
    tick();
  }

  /* ================== M18 logo-image-stack ==================
     Logo blanco sobre una pila de fotos que se barajan; "loading" y % reales.
     Espera las imágenes reales: mínimo 1,2 s, máximo 3 s. */
  M.register('logo-image-stack', { interval: 140, min: 1.2, max: 3 }, function (el, o) {
    var cards = $$('.ld-card', el), logo = el.querySelector('.ld-logo'), pct = el.querySelector('.ld-pct-n');
    var heroCard = el.querySelector('.ld-card[data-top]') || cards[0];
    var min = num(el.dataset.min, o.min || 1.2) * 1000, max = num(el.dataset.max, o.max || 3) * 1000;
    var interval = isNaN(o.interval) ? 140 : o.interval;
    var z = 10, t0 = performance.now(), shown = { v: 0 };
    var rnd = function (a) { return (Math.random() * 2 - 1) * a; };
    cards.forEach(function (c, i) { G.set(c, { rotation: rnd(4), x: rnd(12), y: rnd(12), zIndex: i }); });
    /* el logo se dibuja de abajo hacia arriba */
    G.fromTo(logo, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power2.out' });
    var shuffle = setInterval(function () {
      var c = cards[(Math.random() * cards.length) | 0];
      c.style.zIndex = ++z;
      G.set(c, { rotation: rnd(4), x: rnd(12), y: rnd(12) });
    }, interval);
    /* imágenes a esperar: las de la pila + data-wait (la portada) */
    var srcs = $$('img', el).map(function (i) { return i.currentSrc || i.src; });
    (el.dataset.wait || '').split(',').filter(Boolean).forEach(function (s) { srcs.push(s.trim()); });
    var loaded = 0, total = srcs.length;
    var pending = srcs.map(function (src) {
      return new Promise(function (res) {
        var im = new Image(); im.decoding = 'async';
        im.onload = im.onerror = function () { loaded++; G.to(shown, { v: loaded / total * 100, duration: 0.35, ease: 'power1.out', overwrite: true }); res(); };
        im.src = src;
      });
    });
    G.ticker.add(tickPct);
    function tickPct() { if (pct) pct.textContent = Math.round(shown.v); }
    el._stackDone = new Promise(function (resolve) {
      var finish = function () {
        clearInterval(shuffle);
        G.to(shown, { v: 100, duration: 0.2, onComplete: function () { tickPct(); G.ticker.remove(tickPct); } });
        heroCard.style.zIndex = ++z;
        G.to(heroCard, { rotation: 0, x: 0, y: 0, duration: 0.18, ease: 'power2.out', onComplete: resolve });
      };
      var cap = setTimeout(finish, max);
      Promise.all(pending).then(function () {
        var wait = Math.max(0, min - (performance.now() - t0));
        setTimeout(function () { clearTimeout(cap); finish(); }, wait);
      });
    });
  });

  /* ================== M19 stack-expand-to-hero ==================
     La foto superior crece desde el centro a pantalla completa (scale + clip-path inset),
     y el logo vuela a la marca pequeña del header. Al terminar: evento motion:intro. */
  M.register('stack-expand-to-hero', { duration: 0.9 }, function (el, o) {
    var wrap = el.querySelector('.ld-hero'), img = wrap && wrap.querySelector('img');
    var card = el.querySelector('.ld-card[data-top]') || el.querySelector('.ld-card');
    var logo = el.querySelector('.ld-logo');
    var target = document.querySelector(el.dataset.logoTarget || '.brand-mark');
    (el._stackDone || Promise.resolve()).then(function () {
      var vw = window.innerWidth, vh = window.innerHeight, r = card.getBoundingClientRect();
      /* escala para que la foto completa coincida con la tarjeta y recorte del sobrante */
      var s = Math.max(r.width / vw, r.height / vh);
      var ix = Math.max(0, (vw - r.width / s) / 2), iy = Math.max(0, (vh - r.height / s) / 2);
      G.set(wrap, { autoAlpha: 1, scale: s, clipPath: 'inset(' + iy + 'px ' + ix + 'px ' + iy + 'px ' + ix + 'px)' });
      G.set(img, { scale: 1.15 });
      $$('.ld-card', el).forEach(function (c) { c.style.visibility = 'hidden'; });
      var tl = G.timeline({ onComplete: done });
      tl.to(wrap, { scale: 1, clipPath: 'inset(0px 0px 0px 0px)', duration: o.duration, ease: 'expo.inOut' }, 0);
      if (logo && target) {
        var a = logo.getBoundingClientRect(), b = target.getBoundingClientRect();
        tl.to(logo, { x: (b.left + b.width / 2) - (a.left + a.width / 2), y: (b.top + b.height / 2) - (a.top + a.height / 2),
          scale: b.height / a.height, duration: o.duration, ease: 'expo.inOut' }, 0);
      }
      tl.to(el.querySelectorAll('.ld-txt, .ld-pct'), { autoAlpha: 0, duration: 0.25 }, 0);
      /* el intro arranca un poco antes del final, como en el video (la portada ya está casi completa) */
      tl.call(function () { fireIntro(); }, null, o.duration * 0.8);
    });
    function done() {
      fireIntro();
      document.documentElement.classList.remove('is-loading');
      G.to(el, { autoAlpha: 0, duration: 0.2, onComplete: function () { el.remove(); } });
    }
  });
  function fireIntro() {
    if (window.__introDone) return;
    window.__introDone = true;
    document.dispatchEvent(new CustomEvent('motion:intro'));
  }
  M.fireIntro = fireIntro;

  /* ================== M20 hero-zoom-settle ==================
     La foto de portada pasa de scale 1.15 a 1 en 1,6 s; el nav baja y aparece. */
  M.register('hero-zoom-settle', { duration: 1.6, trigger: 'intro' }, function (el, o) {
    /* solo los elementos del nav que se ven (en móvil el menú plegado queda fuera) */
    var nav = (el.dataset.nav && !window.__introDone ? $$(el.dataset.nav) : []).filter(function (n) {
      var cs = getComputedStyle(n); return cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    G.set(el, { scale: 1.15 });
    if (nav.length) G.set(nav, { opacity: 0, y: -12 });
    M.when(el, o, function () {
      G.to(el, { scale: 1, duration: o.duration, ease: 'power2.out' });
      if (nav.length) G.to(nav, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: 0.15, clearProps: 'opacity,transform' });
    });
  });

  /* ================== M21 word-blur-reveal ==================
     Palabra por palabra: opacity 0→1, blur 6→0, y 10→0. data-line-delays="0.12,0"
     permite que una línea entre antes que otra (lema de la portada). */
  M.register('word-blur-reveal', { duration: 0.7, stagger: 0.06 }, function (el, o) {
    var lines = $$(':scope > .line', el);
    var groups = lines.length ? lines : [el];
    var delays = (el.dataset.lineDelays || '').split(',').map(Number);
    var sets = groups.map(function (g) { return splitWords(g); });
    G.set([].concat.apply([], sets), { opacity: 0, filter: 'blur(6px)', y: 10 });
    M.when(el, o, function () {
      sets.forEach(function (ws, i) {
        G.to(ws, { opacity: 1, filter: 'blur(0px)', y: 0, duration: o.duration, ease: 'power3.out',
          stagger: o.stagger, delay: delays[i] || 0, clearProps: 'filter' });
      });
    });
  });

  /* ================== M22 count-up-stats ==================
     <span data-motion="count-up-stats" data-to="120" data-from="0" data-decimals="0">120</span>
     Revelado: una sola vez, al entrar en pantalla (o con data-trigger="intro"). */
  M.register('count-up-stats', { duration: 1.2, start: 'top 92%' }, function (el, o) {
    var to = num(el.dataset.to, num(el.textContent.replace(/\./g, '').replace(',', '.'), 0));
    var from = num(el.dataset.from, 0), dec = num(el.dataset.decimals, 0);
    var p = { v: from };
    el.textContent = fmt(from, dec);
    M.when(el, o, function () {
      G.to(p, { v: to, duration: o.duration, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(p.v, dec); } });
    });
  });

  /* ================== M23 bg-color-scrub ==================
     En la raíz de una vista. Cada sección declara data-theme (dark | gray | light) y su color
     sale del CSS. El fondo y el texto del documento se interpolan de forma continua según
     qué límite entre secciones cruza el centro de la pantalla. Suavizado = scrub (0.6 s). */
  M.register('bg-color-scrub', { scrub: 0.6 }, function (el, o) {
    var html = document.documentElement;
    var secs = $$('[data-theme]', el).filter(function (s) { return !s.parentElement.closest('[data-theme]') || s.parentElement.closest('[data-theme]') === el; });
    if (!secs.length) return;
    html.classList.remove('bgscrub');
    var pal = secs.map(function (s) {
      var cs = getComputedStyle(s);
      return { bg: hex(cs.backgroundColor), fg: hex(cs.getPropertyValue('--fg').trim() || '#fff'), mute: hex(cs.getPropertyValue('--mute').trim() || '#888') };
    });
    html.classList.add('bgscrub');
    var tops = [], W = 0;
    function measure() {
      var y = window.scrollY;
      tops = secs.map(function (s) { return s.getBoundingClientRect().top + y; });
      W = window.innerHeight * 0.35;
    }
    function target() {
      var c = window.scrollY + window.innerHeight * 0.5, i = 0;
      while (i < tops.length - 1 && c >= tops[i + 1]) i++;
      if (i < tops.length - 1 && c > tops[i + 1] - W) return i + clamp((c - (tops[i + 1] - W)) / (2 * W), 0, 1);
      if (i > 0 && c < tops[i] + W) return i - 1 + clamp((c - (tops[i] - W)) / (2 * W), 0, 1);
      return i;
    }
    var p = { v: 0 }, tone = '';
    function paint() {
      var a = Math.floor(p.v), b = Math.min(a + 1, pal.length - 1), t = p.v - a;
      var bg = mix(pal[a].bg, pal[b].bg, t), fg = mix(pal[a].fg, pal[b].fg, t), mu = mix(pal[a].mute, pal[b].mute, t);
      html.style.setProperty('--sbg', rgb(bg));
      html.style.setProperty('--sfg', rgb(fg));
      html.style.setProperty('--smute', rgb(mu));
      html.style.setProperty('--sline', 'rgba(' + fg.join(',') + ',.16)');
      var nt = lum(bg) > 0.45 ? 'light' : 'dark';
      if (nt !== tone) { tone = nt; html.dataset.tone = nt; document.dispatchEvent(new CustomEvent('motion:tone', { detail: nt })); }
    }
    function onScroll() { G.to(p, { v: target(), duration: o.scrub, ease: 'power3.out', overwrite: true, onUpdate: paint }); }
    measure(); p.v = target(); paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    ST.addEventListener('refresh', measure);
    var ro = new ResizeObserver(function () { measure(); onScroll(); }); ro.observe(el);
    M.onCleanup(function () {
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', measure);
      ST.removeEventListener('refresh', measure); ro.disconnect(); G.killTweensOf(p);
    });
  });

  /* ================== M24 hero-veil-exit ==================
     Al salir, el contenido de la portada se mueve a 0,5x y recibe un velo creciente. */
  M.register('hero-veil-exit', { scrub: 0.6 }, function (el, o) {
    var inner = el.querySelector('.hero-inner') || el.firstElementChild;
    var veil = el.querySelector('.hero-veil');
    var tl = G.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: o.scrub } });
    tl.fromTo(inner, { yPercent: 0 }, { yPercent: 50, ease: 'none' }, 0);
    if (veil) tl.fromTo(veil, { opacity: 0 }, { opacity: 0.7, ease: 'none' }, 0);
  });

  /* ================== M25 portrait-card-swap ==================
     Tarjeta vertical con varias <img>; cambia de foto (fundido 0,3 s) cuando M26 cambia de ítem. */
  M.register('portrait-card-swap', { duration: 0.3 }, function (el, o) {
    var imgs = $$('.pc-img', el);
    var host = el.closest(el.dataset.sync || 'section') || document;
    var cur = 0;
    imgs.forEach(function (im, i) { G.set(im, { autoAlpha: i ? 0 : 1 }); });
    function on(e) {
      var d = e.detail, n = Math.min(imgs.length - 1, Math.floor(d.index * imgs.length / d.total));
      if (n === cur) return;
      G.to(imgs[cur], { autoAlpha: 0, duration: o.duration, ease: 'power1.out' });
      G.fromTo(imgs[n], { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: o.duration + 0.3, ease: 'power2.out' });
      cur = n;
    }
    host.addEventListener('motion:active', on);
    M.onCleanup(function () { host.removeEventListener('motion:active', on); });
  });

  /* ================== M26 list-active-highlight ==================
     Lista; el ítem activo pasa a tinta plena y peso 500; los demás quedan en gris.
     El activo sale del progreso de scroll de la sección (recorrido: retrocede al subir). */
  M.register('list-active-highlight', { start: 'top 60%' }, function (el, o) {
    var items = $$(':scope > li', el);
    var host = el.closest(el.dataset.range || 'section') || el;
    var cur = -1;
    function set(i) {
      if (i === cur) return; cur = i;
      items.forEach(function (it, k) { it.classList.toggle('is-active', k === i); });
      host.dispatchEvent(new CustomEvent('motion:active', { detail: { index: i, total: items.length } }));
    }
    set(0);
    ST.create({ trigger: host, start: el.dataset.start || o.start, end: el.dataset.end || 'bottom 55%',
      onUpdate: function (s) { set(Math.min(items.length - 1, Math.floor(s.progress * items.length))); } });
  });

  /* ================== M27 scrub-text-fill ==================
     Las palabras pasan de gris claro (25 %) a tinta plena de una en una con el scroll.
     Revelado: solo avanza (progreso máximo). */
  M.register('scrub-text-fill', { start: 'top 85%' }, function (el, o) {
    var ws = splitWords(el), maxP = 0;
    el.classList.add('fill-on');
    ST.create({ trigger: el, start: el.dataset.start || o.start, end: el.dataset.end || 'bottom 45%',
      onUpdate: function (s) {
        if (s.progress <= maxP) return; maxP = s.progress;
        var n = Math.round(maxP * ws.length);
        for (var i = 0; i < n; i++) ws[i].classList.add('lit');
      } });
  });

  /* ================== M28 columns-clip-parallax ==================
     Columnas altas: cada foto se revela con clip-path de arriba hacia abajo (stagger 0,1 s)
     y se desplaza a distinta velocidad (data-speeds="0.9,1,1.15"). Etiquetas al llegar. */
  M.register('columns-clip-parallax', { duration: 1.3, stagger: 0.1, start: 'top 82%', scrub: 0.6 }, function (el, o) {
    var cols = $$(':scope > .col', el);
    var speeds = (el.dataset.speeds || '0.9,1,1.15').split(',').map(Number);
    cols.forEach(function (c, i) {
      var media = c.querySelector('.col-media'), img = media && media.querySelector('img'), label = c.querySelector('.col-label');
      if (media) G.set(media, { clipPath: 'inset(0% 0% 100% 0%)' });
      if (img) G.set(img, { scale: 1.25 });
      if (media) M.when(c, { start: o.start, delay: i * o.stagger }, function () {
        G.to(media, { clipPath: 'inset(0% 0% 0% 0%)', duration: o.duration, ease: 'expo.out' });
        if (img) G.to(img, { scale: 1, duration: o.duration + 0.4, ease: 'expo.out' });
      });
      if (label) {
        G.set(label, { autoAlpha: 0, y: 8 });
        M.when(label, { start: 'top 95%', delay: 0.15 }, function () { G.to(label, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }); });
      }
      var amt = (speeds[i % speeds.length] - 1) * (mobile ? 0.4 : 1);
      if (amt) G.fromTo(c, { y: function () { return window.innerHeight * amt * 0.6; } },
        { y: function () { return -window.innerHeight * amt * 0.6; }, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
    });
  });

  /* ================== M29 process-wheel-list ==================
     Lista grande en flujo normal. Cada paso recibe blur (0–6 px), opacity (1→0,25), escala y una
     rotación en X según su distancia al centro de la pantalla (efecto rueda). El activo es nítido;
     su descripción hace fade-in. Sin pin: la lista avanza con el scroll normal. */
  M.register('process-wheel-list', {}, function (el) {
    var items = $$(':scope > li', el), host = el.closest('section') || el, cur = -1;
    var simple = mobile;
    function tick() {
      var vh = window.innerHeight, c = vh / 2, unit = vh * (simple ? 0.3 : 0.26), best = 0, bd = 1e9;
      var lr = el.getBoundingClientRect();
      items.forEach(function (it, i) {
        var y = lr.top + it.offsetTop + it._h / 2, d = (y - c) / unit, a = Math.abs(d);
        if (a < bd) { bd = a; best = i; }
        var head = it._head, desc = it._desc;
        var ty = -Math.sign(d) * Math.min(a, 2.6) * unit * (simple ? 0.15 : 0.42);
        head.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0)' + (simple ? '' : ' perspective(900px) rotateX(' + clamp(-d * 16, -50, 50).toFixed(1) + 'deg)') +
          ' scale(' + (1 - Math.min(a, 3) * (simple ? 0.04 : 0.09)).toFixed(3) + ')';
        head.style.opacity = Math.max(0.25, 1 - a * 0.55).toFixed(3);
        head.style.filter = simple ? '' : 'blur(' + Math.min(6, a * 4.5).toFixed(2) + 'px)';
        if (desc) {
          desc.style.opacity = clamp(1.35 - a * 2.1, 0, 1).toFixed(3);
          desc.style.transform = 'translate3d(0,' + (ty + clamp(a * 30, 0, 30)).toFixed(1) + 'px,0)';
        }
      });
      if (best !== cur) {
        cur = best;
        items.forEach(function (it, k) { it.classList.toggle('is-active', k === best); });
        host.dispatchEvent(new CustomEvent('motion:step', { detail: { index: best, el: items[best] } }));
      }
    }
    function measure() { items.forEach(function (it) { it._h = it.offsetHeight; it._head = it.querySelector('.step-head'); it._desc = it.querySelector('.step-desc'); }); }
    measure();
    el.classList.add('wheel-on');
    window.addEventListener('resize', measure);
    M.onCleanup(function () { window.removeEventListener('resize', measure); });
    visibleLoop(host, tick);
  });

  /* ================== M30 tilt-follow-card ==================
     Tarjeta de foto detrás de la lista: sigue al paso activo con inercia (lerp 0,12), se inclina
     según su velocidad (±20°) y vuelve a −4° al detenerse; escala 0,92↔1; foto con fundido 0,25 s.
     En pantallas táctiles se queda quieta y solo cambia la foto. */
  M.register('tilt-follow-card', { duration: 0.25 }, function (el, o) {
    var host = el.closest('section') || el.parentElement;
    var stage = el.offsetParent || host;
    var list = host.querySelector(el.dataset.follow || '[data-motion~="process-wheel-list"]');
    var imgs = $$('.tc-img', el), cur = 0, active = null;
    var y = null, vy = 0, rot = -4, k = num(el.dataset.k, 0.9), fixed = touch || mobile;
    imgs.forEach(function (im, i) { G.set(im, { autoAlpha: i ? 0 : 1 }); });
    function onStep(e) {
      active = e.detail.el;
      var n = e.detail.index % imgs.length;
      if (n === cur) return;
      G.to(imgs[cur], { autoAlpha: 0, duration: o.duration });
      G.to(imgs[n], { autoAlpha: 1, duration: o.duration });
      cur = n;
    }
    host.addEventListener('motion:step', onStep);
    M.onCleanup(function () { host.removeEventListener('motion:step', onStep); });
    if (fixed) { el.classList.add('is-fixed'); return; }
    var first = true;
    visibleLoop(host, function () {
      if (!active || !list) return;
      var sr = stage.getBoundingClientRect(), lr = list.getBoundingClientRect();
      var ty = lr.top - sr.top + active.offsetTop + active.offsetHeight / 2 - el.offsetHeight / 2;
      if (first || y === null) { y = ty; first = false; }
      var ny = lerp(y, ty, 0.12); vy = ny - y; y = ny;
      var rt = clamp(-4 + vy * k, -20, 20);
      rot = lerp(rot, rt, 0.15);
      var sc = 1 - Math.min(Math.abs(vy) / 30, 1) * 0.08;
      el.style.transform = 'translate3d(-50%,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    });
  });

  /* ================== M31 blur-focus-rows ==================
     Filas con separador de 1 px: blur 10→0 y opacity 0,3→1 al acercarse al centro.
     Revelado: una fila enfocada se queda enfocada. */
  M.register('blur-focus-rows', { start: 'top 96%' }, function (el, o) {
    $$(':scope > .frow', el).forEach(function (row) {
      var maxP = 0, set = G.quickTo(row, '--f', { duration: 0.45, ease: 'power2.out' });
      G.set(row, { '--f': 0 });
      row.classList.add('focus-on');
      ST.create({ trigger: row, start: el.dataset.start || o.start, end: el.dataset.end || 'top 58%',
        onUpdate: function (s) { if (s.progress > maxP) { maxP = s.progress; set(maxP); } },
        onRefresh: function (s) { if (s.progress > maxP) { maxP = s.progress; set(maxP); } } });
    });
  });

  /* ================== M32 slide-over-panel ==================
     La sección sube por encima de la anterior (que baja a 0,25x y se atenúa); el menú del
     panel negro entra con stagger 0,08 s (x −10→0) y la tarjeta blanca sube 40 px con fade.
     Modo overlay: Motion.slideOver.open(panel) / close(panel). */
  function revealPanel(el, delay) {
    var items = $$('.cp-menu li, .cp-meta > *', el), card = el.querySelector('.cp-card');
    var tl = G.timeline({ delay: delay || 0 });
    tl.fromTo(items, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0);
    if (card) tl.fromTo(card, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.1);
    return tl;
  }
  M.register('slide-over-panel', { scrub: 0.5, start: 'top 65%' }, function (el, o) {
    if (el.dataset.mode === 'overlay') return;
    var prev = el.previousElementSibling;
    var inner = prev && (prev.querySelector(':scope > .handoff-inner') || prev);
    if (inner) {
      G.fromTo(inner, { y: 0, '--dim': 0 }, { y: function () { return window.innerHeight * 0.25; }, '--dim': 0.45, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: o.scrub, invalidateOnRefresh: true } });
    }
    /* como en el video: al llegar arriba, el panel tapa también el header (se esconde y vuelve al subir) */
    var hdr = document.querySelector(el.dataset.cover || '.hdr');
    if (hdr) {
      ST.create({ trigger: el, start: 'top 8%', end: 'bottom top',
        onToggle: function (s) { hdr.classList.toggle('is-covered', s.isActive); } });
      M.onCleanup(function () { hdr.classList.remove('is-covered'); });
    }
    G.set($$('.cp-menu li, .cp-meta > *', el), { autoAlpha: 0 });
    G.set(el.querySelector('.cp-card'), { autoAlpha: 0 });
    M.when(el, o, function () { revealPanel(el); });
  });
  M.slideOver = {
    open: function (panel, onDone) {
      if (!ready) { panel.classList.add('is-open'); if (onDone) onDone(); return; }
      panel.classList.add('is-open');
      G.fromTo(panel.querySelector('.cp-sheet'), { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', onComplete: onDone });
      G.fromTo(panel.querySelector('.cp-scrim'), { opacity: 0 }, { opacity: 1, duration: 0.5 });
      revealPanel(panel, 0.35);
    },
    close: function (panel, onDone) {
      var end = function () { panel.classList.remove('is-open'); if (onDone) onDone(); };
      if (!ready) { end(); return; }
      G.to(panel.querySelector('.cp-sheet'), { yPercent: 100, duration: 0.6, ease: 'expo.in', onComplete: end });
      G.to(panel.querySelector('.cp-scrim'), { opacity: 0, duration: 0.5 });
    }
  };

  /* ================== M33 header-cta-invert ==================
     Extiende M07: el header y su botón "Agendar visita" invierten colores según el fondo.
     Con M23 activo sigue el tono interpolado (evento motion:tone); si no, mira [data-theme]. */
  M.register('header-cta-invert', {}, function (el) {
    function set(t) { if (el.dataset.on !== t) el.dataset.on = t; }
    document.addEventListener('motion:tone', function (e) { set(e.detail); });
    function probe() {
      if (document.documentElement.classList.contains('bgscrub')) return;
      var y = el.offsetHeight / 2, theme = 'dark';
      $$('[data-theme]').forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) theme = s.dataset.theme === 'dark' ? 'dark' : 'light'; });
      set(theme);
    }
    var raf = 0;
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; probe(); }); }, { passive: true });
    document.addEventListener('motion:view', probe);
    probe();
  }, true);

  /* ================== M34 corner-ticks-button ==================
     Botón fantasma con 4 marcas en las esquinas; en hover se separan 3 px (CSS). */
  M.register('corner-ticks-button', {}, function (el) {
    if (el.querySelector('.tk')) return;
    ['tl', 'tr', 'bl', 'br'].forEach(function (p) { var i = document.createElement('i'); i.className = 'tk tk-' + p; i.setAttribute('aria-hidden', 'true'); el.appendChild(i); });
    el.classList.add('ticks-on');
  }, true);

  /* ================== M35 card-to-detail-expand ==================
     En un enlace a una casa: guarda el rectángulo y la foto de donde se hizo clic.
     El router usa Motion.expand.* para animar (View Transitions o, si no hay, FLIP con clip-path). */
  M.register('card-to-detail-expand', {}, function (el) {
    el.addEventListener('click', function () {
      var img = el.querySelector('img');
      if (!img) return;
      M.expand.from = { el: img, rect: img.getBoundingClientRect(), src: el.dataset.full || img.currentSrc || img.src, slug: el.dataset.slug };
    });
  }, true);

  M.expand = {
    from: null,
    vt: !!document.startViewTransition && !/novt/.test(location.search),
    /* FLIP de respaldo: capa fija con la foto; su clip-path va del rectángulo a pantalla completa */
    layer: function (src, pos) {
      var l = document.createElement('div'); l.className = 'flip-layer';
      l.innerHTML = '<img alt="" src="' + src + '" style="object-position:' + (pos || '50% 50%') + '">';
      document.body.appendChild(l); return l;
    },
    inset: function (r) {
      var vw = window.innerWidth, vh = window.innerHeight;
      return 'inset(' + r.top + 'px ' + (vw - r.right) + 'px ' + (vh - r.bottom) + 'px ' + r.left + 'px)';
    },
    grow: function (src, rect, pos, done) {
      var l = this.layer(src, pos), img = l.firstChild;
      G.set(l, { clipPath: this.inset(rect) }); G.set(img, { scale: 1.12 });
      G.to(l, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.9, ease: 'expo.inOut' });
      G.to(img, { scale: 1, duration: 1.2, ease: 'expo.inOut', onComplete: function () { l.remove(); if (done) done(); } });
    },
    shrink: function (src, rect, pos, done) {
      var l = this.layer(src, pos);
      G.set(l, { clipPath: 'inset(0px 0px 0px 0px)' });
      G.to(l, { clipPath: this.inset(rect), duration: 0.8, ease: 'expo.inOut', onComplete: function () { l.remove(); if (done) done(); } });
    }
  };

  /* M36 detail-sections-reuse: la página de cada casa compone M22, M27, M26/M25, M28 y M31
     con su propio contenido (ver render de detalle en main.js). No necesita código propio. */
})();
