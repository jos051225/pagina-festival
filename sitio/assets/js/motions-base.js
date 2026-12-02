/* ==========================================================
   Librería data-motion · base heredada de la demo "cafe-shop" (M01–M17 + drag-spring, que
   allí figuraba como M18 y en el catálogo unificado es M37).
   Cambios para el catálogo de casas (compatibles con la cafetería):
   - window.MOTION_MANUAL = true evita el apply automático (lo hace el router por vista).
   - data-trigger="intro": espera al evento 'motion:intro' (fin de la pantalla de carga).
   - when(): si el elemento ya pasó su punto de inicio al crearse, se reproduce de inmediato.
   - Motion.onCleanup / Motion.cleanup: para cambiar de vista sin fugas.
   - Se exportan utilidades (when, opts, num, prepScramble, mobile) para motions-casas.js.
   Los motions nuevos M18–M36 están en motions-casas.js.
   ----------------------------------------------------------
   Catálogo original "cafe-shop" (M01–M17)
   Uso: añade data-motion="nombre" a un elemento.
   Parámetros opcionales: data-delay, data-duration, data-stagger,
   data-trigger ("view" | "load"), data-start, data-speed, data-scrub.
   Varios motions en un mismo elemento: data-motion="receipt-print section-handoff".
   Reglas: nunca pin, scrub suavizado 0.5–0.8 dentro de un rango, solo transform/opacity.
   Requiere gsap + ScrollTrigger (vendor/). Sin ellos o con
   prefers-reduced-motion, todo queda visible en su estado final.
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.matchMedia('(max-width: 760px)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var ready = !!(G && ST) && !reduce;

  if (G && ST) G.registerPlugin(ST);
  if (!ready) root.classList.add('still');
  else root.classList.add('motion-on');

  var registry = {};
  /* staticSafe: se ejecuta también sin GSAP o con movimiento reducido (sin animar) */
  function register(name, defaults, fn, staticSafe) {
    registry[name] = { d: defaults || {}, fn: fn, staticSafe: !!staticSafe };
  }

  function num(v, d) { var n = parseFloat(v); return isNaN(n) ? d : n; }
  function opts(el, d) {
    var s = el.dataset;
    return {
      delay: num(s.delay, d.delay || 0),
      duration: num(s.duration, d.duration),
      stagger: num(s.stagger, d.stagger),
      trigger: s.trigger || d.trigger || 'view',
      start: s.start || d.start || 'top 85%',
      speed: num(s.speed, d.speed == null ? 1 : d.speed),
      scrub: num(s.scrub, d.scrub == null ? 0.6 : d.scrub),
      interval: num(s.interval, d.interval),
      count: num(s.count, d.count),
      rotate: num(s.rotate, d.rotate || 0)
    };
  }

  /* Dispara fn al cargar (con retraso) o al entrar en pantalla (una sola vez: revelado). */
  function when(el, o, fn) {
    var done = false;
    var go = function () { if (done) return; done = true; o.delay ? G.delayedCall(o.delay, fn) : fn(); };
    if (o.trigger === 'load') go();
    else if (o.trigger === 'intro') {
      if (window.__introDone) go(); else document.addEventListener('motion:intro', go, { once: true });
    } else {
      var t = ST.create({ trigger: el, start: o.start, once: true, onEnter: go });
      if (t.progress > 0 || t.start <= (window.scrollY || 0)) go();
    }
  }

  /* ---------- utilidad de scramble (M04) ---------- */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>=';
  function textNodes(el) {
    var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n; while ((n = w.nextNode())) if (n.nodeValue.trim()) out.push(n);
    return out;
  }
  function prepScramble(el) {
    if (el._scr) return el._scr;
    var nodes = textNodes(el).map(function (n) { return { n: n, t: n.nodeValue }; });
    var total = 0; nodes.forEach(function (x) { x.s = total; total += x.t.length; });
    nodes.forEach(function (x) { x.n.nodeValue = ''; });
    el._scr = { nodes: nodes, total: total };
    return el._scr;
  }
  function runScramble(el, dur) {
    var S = prepScramble(el), total = Math.max(S.total, 1);
    var reveal = dur * 0.72, per = reveal / total, hold = Math.min(0.16, dur * 0.22);
    var t0 = performance.now(), last = 0;
    function rnd(c) {
      var g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      return c === c.toLowerCase() && c !== c.toUpperCase() ? g.toLowerCase() : g;
    }
    function frame(now) {
      var t = (now - t0) / 1000;
      if (now - last < 45 && t < dur) { requestAnimationFrame(frame); return; }
      last = now;
      S.nodes.forEach(function (x) {
        var out = '';
        for (var i = 0; i < x.t.length; i++) {
          var c = x.t[i], ts = (x.s + i) * per;
          if (t < ts) break;
          out += (t < ts + hold && /\S/.test(c)) ? rnd(c) : c;
        }
        x.n.nodeValue = out;
      });
      if (t < dur + hold) requestAnimationFrame(frame);
      else S.nodes.forEach(function (x) { x.n.nodeValue = x.t; });
    }
    requestAnimationFrame(frame);
  }

  /* ================== M01 intro-settle ================== */
  register('intro-settle', { duration: 1.3, trigger: 'load' }, function (el, o) {
    var to = num(getComputedStyle(el).getPropertyValue('--rot'), 0);
    var from = num(el.dataset.fromRotate, -8);
    G.set(el, { xPercent: 16, yPercent: 20, scale: 1.35, rotation: from, opacity: 0 });
    var tl = G.timeline({ paused: true })
      .to(el, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0)
      .to(el, { xPercent: 0, yPercent: 0, scale: 1, rotation: to, duration: o.duration, ease: 'expo.out' }, 0);
    when(el, o, function () { tl.play(); });
  });

  /* ================== M02 mask-rise-lines ================== */
  register('mask-rise-lines', { duration: 0.9, stagger: 0.1 }, function (el, o) {
    var lines = Array.prototype.slice.call(el.querySelectorAll(':scope > .line'));
    if (!lines.length) {
      el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(function (p) { return '<span class="line">' + p + '</span>'; }).join('');
      lines = Array.prototype.slice.call(el.children);
    }
    var inners = lines.map(function (l) {
      var s = l.querySelector(':scope > .line-in');
      if (!s) { s = document.createElement('span'); s.className = 'line-in'; while (l.firstChild) s.appendChild(l.firstChild); l.appendChild(s); }
      return s;
    });
    G.set(inners, { yPercent: 112, skewY: 7, opacity: 0.35, filter: 'blur(8px)', willChange: 'transform, filter' });
    /* al terminar no deja transform/filter/will-change residuales (fase 2 tarjetas) */
    var tl = G.timeline({ paused: true }).to(inners, {
      yPercent: 0, skewY: 0, opacity: 1, filter: 'blur(0px)',
      duration: o.duration, ease: 'power4.out', stagger: o.stagger,
      clearProps: 'transform,filter,opacity,willChange'
    });
    when(el, o, function () { tl.play(); });
  });

  /* ================== M03 script-write-on ================== */
  register('script-write-on', { perLetter: 0.2 }, function (el, o) {
    var letters = el.textContent.trim().length;
    var dur = isNaN(o.duration) || o.duration == null ? Math.min(2, Math.max(0.6, letters * 0.2)) : o.duration;
    G.set(el, { clipPath: 'inset(-30% 100% -40% -5%)' });
    var tl = G.timeline({ paused: true }).to(el, { clipPath: 'inset(-30% -8% -40% -5%)', duration: dur, ease: 'sine.inOut' });
    when(el, o, function () { tl.play(); });
  });

  /* ================== M04 type-scramble ================== */
  register('type-scramble', { duration: 0.7 }, function (el, o) {
    prepScramble(el);
    when(el, o, function () { runScramble(el, o.duration); });
  });

  /* ================== M05 tag-cycle ================== */
  register('tag-cycle', { interval: 2000 }, function (el, o) {
    var items = el.querySelectorAll('.chip-item, [data-cycle-item]');
    if (items.length < 2) return;
    if (!ready) return; /* movimiento reducido: se queda el primero */
    el.classList.add('is-cycling');
    G.set(Array.prototype.slice.call(items, 1), { autoAlpha: 0, yPercent: 60 });
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      var cur = items[i]; i = (i + 1) % items.length; var nx = items[i];
      G.to(cur, { autoAlpha: 0, yPercent: -60, duration: 0.35, ease: 'power2.in' });
      G.fromTo(nx, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, delay: 0.18, ease: 'power3.out' });
      var price = nx.querySelector('.chip-price, [data-cycle-scramble]');
      if (price) { price._scr = null; G.delayedCall(0.18, function () { runScramble(price, 0.5); }); }
    }, o.interval);
  }, true);

  /* ================== M06 parallax-depth ================== */
  register('parallax-depth', { speed: 1, scrub: 0.6 }, function (el, o) {
    var sec = el.closest('section, .light-wrap, footer') || el.parentElement;
    var amt = (o.speed - 1) * (mobile ? 0.4 : 1);
    var dist = function () { return (window.innerHeight + sec.offsetHeight) * amt / 2; };
    G.fromTo(el, { y: function () { return dist(); }, rotation: -o.rotate / 2 },
      { y: function () { return -dist(); }, rotation: o.rotate / 2, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
  });

  /* ================== M07 header-invert ================== */
  register('header-invert', {}, function (el) {
    var probe = function () {
      var y = el.offsetHeight / 2, theme = 'dark';
      var secs = document.querySelectorAll('[data-theme]');
      for (var i = 0; i < secs.length; i++) {
        var r = secs[i].getBoundingClientRect();
        if (r.top <= y && r.bottom > y) theme = secs[i].dataset.theme;
      }
      if (el.dataset.on !== theme) el.dataset.on = theme;
    };
    var raf = 0;
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; probe(); }); }, { passive: true });
    window.addEventListener('resize', probe);
    probe();
  }, true);

  /* ================== M08 card-stagger-rise ================== */
  register('card-stagger-rise', { duration: 0.9, stagger: 0.12, start: 'top 80%' }, function (el, o) {
    var slots = Array.prototype.slice.call(el.children);
    var cards = slots.map(function (s) { return s.firstElementChild || s; });
    var offs = (el.dataset.offsets || '0,12,4,20').split(',').map(Number);
    G.set(cards, { y: 40, opacity: 0 });
    var tl = G.timeline({ paused: true }).to(cards, { y: 0, opacity: 1, duration: o.duration, ease: 'power3.out', stagger: o.stagger });
    when(el, o, function () { tl.play(); });
    if (mobile) return;
    slots.forEach(function (s, i) {
      var off = offs[i % offs.length];
      G.fromTo(s, { y: off * 1.8 }, { y: off * 0.3, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: o.scrub } });
    });
  });

  /* ================== M09 giant-script-backdrop ================== */
  register('giant-script-backdrop', { scrub: 0.8 }, function (el, o) {
    G.fromTo(el, { yPercent: 18, xPercent: -6 }, { yPercent: -22, xPercent: 6, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: o.scrub } });
  });

  /* ================== M10 clock-dial-reveal ================== */
  register('clock-dial-reveal', { scrub: 0.6 }, function (el, o) {
    var dial = el.querySelector('.clock-dial');
    var draw = el.querySelectorAll('.clock-draw');
    var drink = el.querySelector('.clock-drink');
    var tl = G.timeline({ scrollTrigger: { trigger: el, start: 'top 95%', end: 'center 50%', scrub: o.scrub } });
    tl.fromTo(dial, { scale: 0.85, '--dial': -20 }, { scale: 1, '--dial': 0, ease: 'none' }, 0)
      .fromTo(draw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0);
    if (drink) tl.fromTo(drink, { yPercent: 35, rotation: -12 }, { yPercent: 0, rotation: 0, ease: 'none' }, 0);
  });

  /* ================== M11 address-lines (+ open-hours con M04) ================== */
  register('address-lines', { duration: 0.75, stagger: 0.25, start: 'top 90%' }, function (el, o) {
    var kids = Array.prototype.slice.call(el.children);
    kids.forEach(function (k) { prepScramble(k); });
    when(el, o, function () {
      kids.forEach(function (k, i) { G.delayedCall(i * o.stagger, function () { runScramble(k, o.duration); }); });
    });
  });

  /* ================== M12 falling-beans ================== */
  register('falling-beans', { count: 18, scrub: 0.8 }, function (el, o) {
    var n = Math.round(o.count * (mobile ? 0.5 : 1));
    var layers = [
      { s: [0.5, 0.75], blur: [2.5, 4], op: [0.35, 0.55], fall: [30, 40], spd: 0.4 },
      { s: [0.8, 1.1], blur: [0, 0.8], op: [0.75, 0.95], fall: [20, 27], spd: 0.9 },
      { s: [1.25, 1.6], blur: [2, 4], op: [0.85, 1], fall: [13, 18], spd: 1.6 }
    ];
    var r = function (a) { return a[0] + Math.random() * (a[1] - a[0]); };
    var per = [Math.ceil(n * 0.45), Math.ceil(n * 0.35), Math.max(1, n - Math.ceil(n * 0.45) - Math.ceil(n * 0.35))];
    layers.forEach(function (L, li) {
      var layer = document.createElement('div');
      layer.className = 'beans-layer';
      for (var k = 0; k < per[li]; k++) {
        var b = document.createElement('div');
        var dur = r(L.fall);
        b.className = 'bean';
        b.style.left = (Math.random() * 96) + '%';
        b.style.opacity = r(L.op).toFixed(2);
        if (!mobile) b.style.filter = 'blur(' + r(L.blur).toFixed(1) + 'px)';
        b.innerHTML = '<div class="bean-fall" style="--dur:' + dur.toFixed(1) + 's;--delay:-' + (Math.random() * dur).toFixed(1) +
          's;--drift:' + ((Math.random() - 0.5) * 80).toFixed(0) + 'px;--rest:' + (10 + Math.random() * 110).toFixed(0) + 'vh">' +
          '<svg viewBox="0 0 40 56" style="--w:' + (26 * r(L.s)).toFixed(0) + 'px;--spin:' + (8 + Math.random() * 14).toFixed(1) +
          's;animation-direction:' + (Math.random() > 0.5 ? 'normal' : 'reverse') + '"><use href="#bean"/></svg></div>';
        layer.appendChild(b);
      }
      el.appendChild(layer);
      if (ready) {
        var sec = el.closest('section') || el.parentElement;
        var amp = 140 * L.spd * (mobile ? 0.4 : 1);
        G.fromTo(layer, { y: amp }, { y: -amp, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: o.scrub } });
      }
    });
  }, true);

  /* ================== M13 cup-rise-tilt ================== */
  register('cup-rise-tilt', { scrub: 0.7 }, function (el, o) {
    var sec = el.closest('section') || el.parentElement;
    G.fromTo(el,
      { xPercent: -30, y: function () { return window.innerHeight * 0.45; }, rotation: -12, scale: 0.9 },
      { xPercent: 18, y: function () { return -window.innerHeight * 0.55; }, rotation: -4, scale: 1.15, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 85%', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
  });

  /* ================== M14 receipt-print ================== */
  register('receipt-print', { scrub: 0.6 }, function (el, o) {
    var photo = el.querySelector('.rp-photo');
    var paper = el.querySelector('.rp-paper');
    var rp = el.querySelector('.rp');
    if (photo) G.fromTo(photo, { scale: 1.1 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: o.scrub } });
    if (paper) G.fromTo(paper, { yPercent: -100 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 5%', scrub: o.scrub } });
    /* la foto se queda atrás al salir: el footer sube por encima (M15) */
    var wrap = el.querySelector('.rp-photo-wrap');
    if (wrap) G.fromTo(wrap, { y: 0 }, { y: function () { return window.innerHeight * 0.22; }, ease: 'none',
      scrollTrigger: { trigger: el, start: 'bottom bottom', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
    if (rp) G.fromTo(rp, { y: 0 }, { y: function () { return window.innerHeight * 0.14; }, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
  });

  /* ================== M15 footer-wipe-up ================== */
  register('footer-wipe-up', { duration: 0.8, stagger: 0.08, start: 'top 85%' }, function (el, o) {
    var cols = el.querySelectorAll('.ft-brand, .ft-col, .ft-bottom > *');
    G.set(cols, { y: 24, opacity: 0 });
    var heads = el.querySelectorAll('.ft-h');
    Array.prototype.forEach.call(heads, prepScramble);
    var tl = G.timeline({ paused: true }).to(cols, { y: 0, opacity: 1, duration: o.duration, ease: 'power3.out', stagger: o.stagger });
    when(el, o, function () {
      tl.play();
      Array.prototype.forEach.call(heads, function (h, i) { G.delayedCall(0.1 + i * 0.08, function () { runScramble(h, 0.6); }); });
    });
    G.fromTo(el, { yPercent: 12 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 40%', scrub: o.scrub } });
  });

  /* ================== M16 info-bar ================== */
  register('info-bar', { duration: 0.6, stagger: 0.12, trigger: 'view' }, function (el, o) {
    var kids = Array.prototype.slice.call(el.children);
    G.set(kids, { opacity: 0, y: 8 });
    kids.forEach(prepScramble);
    if (getComputedStyle(el, '::before').content !== 'none') el.style.setProperty('--bar', 0);
    var tl = G.timeline({ paused: true })
      .to(el, { '--bar': 1, duration: 0.9, ease: 'power3.inOut' }, 0)
      .to(kids, { opacity: 1, y: 0, duration: o.duration, ease: 'power2.out', stagger: o.stagger }, 0.1);
    when(el, o, function () {
      tl.play();
      kids.forEach(function (k, i) { G.delayedCall(0.1 + i * o.stagger, function () { runScramble(k, 0.7); }); });
    });
  });

  /* ================== M17 section-handoff ================== */
  register('section-handoff', { scrub: 0.5 }, function (el, o) {
    var inner = el.querySelector(':scope > .handoff-inner') || el;
    G.fromTo(inner, { y: 0 }, { y: function () { return window.innerHeight * 0.3; }, ease: 'none',
      scrollTrigger: { trigger: el, start: 'bottom bottom', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true } });
  });

  /* ================== M18 drag-spring ==================
     El objeto se arrastra con el puntero, se inclina según la velocidad
     y al soltarlo vuelve a su sitio con un rebote elástico. Un toque lo hace tambalear.
     touch-action: pan-y (CSS) → en el celular el scroll vertical nunca se bloquea. */
  var topZ = 5;
  register('drag-spring', { duration: 1.4 }, function (el, o) {
    if (!G) return;
    var soft = !ready; /* movimiento reducido: sin rebote elástico */
    var host = el.closest('.prod') || el;
    var hint = document.querySelector('.drag-hint');
    var sx = 0, sy = 0, lastX = 0, lastT = 0, moved = 0, active = false, still = 0;
    var clamp = function (v, a) { return Math.max(-a, Math.min(a, v)); };
    el.tabIndex = el.tabIndex < 0 ? 0 : el.tabIndex;
    el.setAttribute('role', 'button');

    function settleBack() {
      G.to(el, { x: 0, y: 0, rotation: 0, scale: 1, overwrite: 'auto',
        duration: soft ? 0.4 : o.duration, ease: soft ? 'power2.out' : 'elastic.out(1, 0.42)' });
    }
    function wobble() {
      G.timeline({ defaults: { overwrite: 'auto' } })
        .to(el, { scale: 1.06, duration: 0.15, ease: 'power2.out' })
        .to(el, { keyframes: { rotation: [0, -9, 7, -4, 2, 0] }, duration: soft ? 0.3 : 0.9, ease: 'none' }, 0)
        .to(el, { scale: 1, duration: 0.5, ease: soft ? 'power2.out' : 'elastic.out(1, 0.5)' }, 0.15);
    }
    function used() { if (hint) hint.classList.add('is-gone'); }

    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      active = true; moved = 0;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      sx = e.clientX - G.getProperty(el, 'x');
      sy = e.clientY - G.getProperty(el, 'y');
      lastX = e.clientX; lastT = performance.now();
      host.style.zIndex = ++topZ;
      el.classList.add('is-dragging');
      G.to(el, { scale: 1.06, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('pointermove', function (e) {
      if (!active) return;
      var now = performance.now(), dt = Math.max(now - lastT, 8);
      var vx = (e.clientX - lastX) / dt * 16; /* px por fotograma */
      lastX = e.clientX; lastT = now;
      var x = e.clientX - sx, y = e.clientY - sy;
      moved = Math.max(moved, Math.abs(x) + Math.abs(y));
      G.to(el, { x: x, y: y, rotation: clamp(vx * 1.4, 20), duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
      clearTimeout(still);
      still = setTimeout(function () { if (active) G.to(el, { rotation: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); }, 90);
      if (moved > 6) used();
    });
    function end() {
      if (!active) return;
      active = false; clearTimeout(still);
      el.classList.remove('is-dragging');
      if (moved < 6) { G.to(el, { x: 0, y: 0, duration: 0.3, overwrite: 'auto' }); wobble(); used(); }
      else settleBack();
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end); /* el navegador tomó el gesto para hacer scroll */
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wobble(); used(); }
    });
    if (window.matchMedia('(hover: hover)').matches) {
      el.addEventListener('pointerenter', function () { if (!active) G.to(el, { scale: 1.03, duration: 0.4, ease: 'power3.out', overwrite: 'auto' }); });
      el.addEventListener('pointerleave', function () { if (!active) G.to(el, { scale: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }); });
    }
  }, true);

  /* ---------- aplicar ---------- */
  function apply(scope) {
    var els = Array.prototype.slice.call((scope || document).querySelectorAll('[data-motion]'));
    if (scope && scope.nodeType === 1 && scope.hasAttribute('data-motion')) els.unshift(scope); /* incluye la raíz */
    els.forEach(function (el) {
      el.dataset.motion.split(/\s+/).forEach(function (name) {
        var m = registry[name];
        if (!m) { if (name) console.warn('[motions] desconocido:', name); return; }
        if (!ready && !m.staticSafe) return;
        try { m.fn(el, opts(el, m.d)); } catch (e) { console.error('[motions]', name, e); }
      });
    });
  }

  var cleanups = [];
  function onCleanup(f) { cleanups.push(f); }
  function cleanup() {
    cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error('[motions] cleanup', e); } });
    if (ST) ST.getAll().forEach(function (t) { t.kill(); });
  }

  window.Motion = {
    register: register, apply: apply, scramble: runScramble, ready: ready, mobile: mobile, reduce: reduce,
    when: when, opts: opts, num: num, prepScramble: prepScramble, textNodes: textNodes,
    onCleanup: onCleanup, cleanup: cleanup,
    list: function () { return Object.keys(registry); }
  };

  if (!window.MOTION_MANUAL) apply(document);
  if (ready) {
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
