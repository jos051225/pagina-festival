/* ==========================================================
   Catálogo de motions "cuartocedro" (M100–M109) · extiende motions-base.js (M01–M17 + M37),
   motions-casas.js (M18–M36) y motions-empresa.js (M81–M99; aquí solo se usan M98, M99 y
   Motion.scrambleTo, sin visor 3D).
   Uso: data-motion="nombre" + parámetros comunes (data-scrub, data-duration…).
   Reglas: nunca pin ni control del scroll; scrub 0,5–0,8 solo en un rango; se animan
   transform / opacity / filter / clip-path. Con prefers-reduced-motion o sin GSAP
   (html.still) todo queda en su estado final y lo funcional sigue andando.
   Este archivo no contiene textos visibles: los lee de atributos data-* rellenados desde los JSON.
   APIs: Motion.flyToBadge / flyToBadgeChain (M101) · Motion.filterReflow (M102) · Motion.slatWipe (M104)
   Fichas completas: MOTIONS_cuartocedro.md
   ========================================================== */
(function () {
  'use strict';
  var M = window.Motion;
  if (!M) { console.error('[motions-cuartocedro] falta motions-base.js'); return; }
  var G = window.gsap, ST = window.ScrollTrigger;
  var ready = M.ready;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var plantilla = function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }); };

  /* ================== M100 room-light-wipe [EXTENSIÓN] · recorrido ==================
     Tres fotos del mismo cuarto con el mismo encuadre, apiladas (.rl-layer con data-moment en
     orden: mañana, tarde, noche). Un barrido clip-path de izquierda a derecha, atado al scroll,
     descubre la tarde (primer tercio del recorrido) y luego la noche (segundo tercio); el último
     tercio se queda en la noche. Recorrido: al subir, retrocede.
     Rango: desde scroll 0 hasta que el 60 % de la foto cruza el 20 % superior de la ventana
     (data-end-foto / data-end-vista). Etiqueta [data-rl-label] [data-m] → .is-on + aria-current.
     Sin pin, sin altura extra. Con html.still no se ejecuta: el CSS deja la tarde fija. */
  M.register('room-light-wipe', { scrub: 0.6 }, function (el, o) {
    var capas = $$('.rl-layer', el);
    if (capas.length < 2) return;
    var sec = el.closest('section') || el.parentElement;
    var marcas = $$('[data-rl-label] [data-m]', sec);
    var costura = $('.rl-seam', el);
    var kFoto = M.num(el.dataset.endFoto, 0.6), kVista = M.num(el.dataset.endVista, 0.2);
    var n = capas.length - 1, actual = '';
    var OCULTA = 'inset(0% 100% 0% 0%)', VISIBLE = 'inset(0% 0% 0% 0%)';
    function fin() {
      var r = el.getBoundingClientRect(), top = r.top + (window.scrollY || 0);
      return Math.max(200, Math.round(top + r.height * kFoto - window.innerHeight * kVista));
    }
    function marcar(p) {
      var i = clamp(Math.floor(p * (n + 1) + 0.5), 0, n), m = capas[i].dataset.moment;
      if (m === actual) return; actual = m;
      marcas.forEach(function (x) {
        var on = x.dataset.m === m;
        x.classList.toggle('is-on', on);
        if (on) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
      });
      el.dataset.momento = m;
    }
    var tl = G.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        start: 0, end: fin, scrub: o.scrub, invalidateOnRefresh: true,
        onUpdate: function (s) {
          marcar(s.progress);
          if (costura) costura.style.opacity = (s.progress > 0.004 && s.progress < n / (n + 1) - 0.004) ? 1 : 0;
        },
        onRefresh: function (s) { el.dataset.rlEnd = Math.round(s.end); marcar(s.progress); }
      }
    });
    capas.slice(1).forEach(function (c, i) {
      tl.fromTo(c, { clipPath: OCULTA }, { clipPath: VISIBLE }, i);
      if (costura) tl.fromTo(costura, { x: 0 }, { x: function () { return el.offsetWidth; }, immediateRender: false }, i);
    });
    tl.to({}, { duration: 1 });
    marcar(0);
    M.onCleanup(function () { if (costura) costura.style.opacity = 0; });
  });

  /* ================== M101 quote-fly-to-badge [EXTENSIÓN] · interacción · v2 encadenable ==================
     Una miniatura de la foto de la pieza sale de su sitio (o de `desde`), sube y cae en arco sobre
     el contador de la cabecera (solo transform y opacity) y al llegar dispara M98.
     Motion.flyToBadge(img, contador, alLlegar, desde)
     Motion.flyToBadgeChain([{ img, desde }], contador, alLlegarCadaUna, alFinal): varias miniaturas
     en secuencia (0,16 s entre salidas). alLlegar se llama siempre, una vez por miniatura.
     Con html.still: sin vuelo; los números cambian al instante y el contador recibe .is-pulse. */
  function pulso(badge) { if (badge) { badge.classList.remove('is-pulse'); void badge.offsetWidth; badge.classList.add('is-pulse'); } }
  M.flyToBadge = function (src, badge, done, desde) {
    done = done || function () {};
    if (!ready || !badge || !(src || desde)) { done(); pulso(badge); return; }
    var a = (desde || src).getBoundingClientRect(), b = badge.getBoundingClientRect();
    var lado = clamp((src ? src.getBoundingClientRect().width : 200) * 0.28, 56, 96);
    var g = document.createElement('div');
    g.className = 'fly-thumb'; g.setAttribute('aria-hidden', 'true');
    if (src) {
      var im = document.createElement('img');
      im.alt = ''; im.src = src.currentSrc || src.src; im.style.objectPosition = getComputedStyle(src).objectPosition;
      g.appendChild(im);
    }
    document.body.appendChild(g);
    var x0 = a.left + a.width / 2 - lado / 2, y0 = clamp(a.top + a.height / 2, 80, window.innerHeight - 80) - lado / 2;
    var x1 = b.left + b.width / 2 - lado / 2, y1 = b.top + b.height / 2 - lado / 2;
    var dist = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
    var dur = clamp(dist / 900, 0.55, 0.95), t0 = 0.14;
    var cima = Math.max(6, Math.min(y0, y1) - clamp(40 + Math.abs(x1 - x0) * 0.12, 40, 130));
    G.set(g, { width: lado, height: lado, x: x0, y: y0, scale: 0.6, opacity: 0 });
    G.timeline({ onComplete: function () {
        g.remove(); done();
        if (M.badgeBump) {
          M.badgeBump(badge);
          /* M98 deja un translate(0,0) en línea: se limpia al terminar su rebote (0,64 s) */
          G.delayedCall(0.72, function () { if (!G.isTweening(badge)) G.set(badge, { clearProps: 'transform' }); });
        }
      } })
      .to(g, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)' }, 0)
      .to(g, { x: x1, duration: dur, ease: 'power1.inOut' }, t0)
      .to(g, { y: cima, duration: dur * 0.45, ease: 'power2.out' }, t0)
      .to(g, { y: y1, duration: dur * 0.55, ease: 'power2.in' }, t0 + dur * 0.45)
      .to(g, { scale: 0.24, duration: dur * 0.55, ease: 'power2.in' }, t0 + dur * 0.45)
      .to(g, { opacity: 0, duration: 0.1, ease: 'none' }, t0 + dur - 0.08);
  };
  M.flyToBadgeChain = function (lista, badge, cada, alFinal) {
    cada = cada || function () {};
    var quedan = lista.length;
    var uno = function () { cada(); if (--quedan === 0 && alFinal) alFinal(); };
    if (!ready) { lista.forEach(uno); pulso(badge); return; }
    lista.forEach(function (v, i) { G.delayedCall(i * 0.16, function () { M.flyToBadge(v.img, badge, uno, v.desde); }); });
  };
  M.register('quote-fly-to-badge', {}, function () {}, true);

  /* ================== M102 filter-reflow-flip [EXTENSIÓN] · interacción · v2 filtra y ordena ==================
     En la rejilla (hijos .cat-slot con data-id). Motion.filterReflow(rejilla, idsEnOrden, inmediato):
     muestra solo esas piezas, en ese orden. FLIP: las que salen se encogen y se apagan (0,22 s); se
     reordenan las casillas y se aplica `hidden`; las que quedan viajan de su sitio anterior al nuevo
     (0,55 s, power3.inOut) y las que entran aparecen con escala (0,4 s). Se anima la tarjeta (primer
     hijo), no la casilla, para no chocar con el scrub de M08. Con html.still: cambio inmediato. */
  M.register('filter-reflow-flip', { duration: 0.55 }, function (el, o) { el._flipDur = o.duration; }, true);
  M.filterReflow = function (grid, ids, inmediato) {
    if (!grid) return;
    var slots = $$(':scope > .cat-slot', grid);
    var porId = {}; slots.forEach(function (s) { porId[s.dataset.id] = s; });
    var keep = ids.map(function (id) { return porId[id]; }).filter(Boolean);
    var card = function (s) { return s.firstElementChild || s; };
    var cards = slots.map(card);
    function aplicar() {
      keep.forEach(function (s) { grid.appendChild(s); });
      slots.forEach(function (s) { if (keep.indexOf(s) < 0) { s.hidden = true; grid.appendChild(s); } else s.hidden = false; });
      if (ST) ST.refresh();
    }
    if (!ready || inmediato || !G) { if (G) { G.killTweensOf(cards); G.set(cards, { clearProps: 'transform,opacity' }); } aplicar(); return; }
    var antes = new Map();
    slots.forEach(function (s) { if (!s.hidden) antes.set(s, s.getBoundingClientRect()); });
    var fuera = slots.filter(function (s) { return !s.hidden && keep.indexOf(s) < 0; }).map(card);
    G.killTweensOf(cards); G.set(cards, { clearProps: 'transform,opacity' });
    var tl = G.timeline();
    if (fuera.length) tl.to(fuera, { scale: 0.9, opacity: 0, duration: 0.22, ease: 'power2.in' });
    tl.call(function () {
      aplicar();
      if (fuera.length) G.set(fuera, { clearProps: 'transform,opacity' });
      keep.forEach(function (s) {
        var c = card(s), a = antes.get(s), b = s.getBoundingClientRect();
        if (!a) { G.fromTo(c, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'power3.out', delay: 0.12, clearProps: 'transform,opacity' }); return; }
        var dx = a.left - b.left, dy = a.top - b.top;
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        G.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: grid._flipDur || 0.55, ease: 'power3.inOut', clearProps: 'transform' });
      });
    });
  };

  /* ================== M103 quote-compose-preview [EXTENSIÓN] · estado ==================
     Equivalente de M93 sin 3D ni Netlify: vive en el panel de la bolsa. Con cada cambio de la lista
     (window.BOLSA) o de los campos nombre/nota recompone el mensaje numerado [data-cot-msg], el enlace
     wa.me de demostración [data-cot-wa] y el total [data-cot-total] (Motion.scrambleTo si el panel
     está abierto). [data-cot-copiar] copia y confirma con su data-ok; los avisos salen de
     data-msg-ok / data-msg-error de la raíz. Con html.still: mismos datos, sin scramble. */
  M.register('quote-compose-preview', {}, function (el) {
    var B = window.BOLSA; if (!B) return;
    var pre = $('[data-cot-msg]', el), wa = $('[data-cot-wa]', el), cp = $('[data-cot-copiar]', el), tot = $('[data-cot-total]', el);
    var nombre = $('[name="nombre"]', el), nota = $('[name="nota"]', el), vivo = $('[data-cot-vivo]', el);
    var ultimo = null, textoCopiar = null, timer = 0;
    function act() {
      var vacia = !B.cuenta();
      var t = B.mensaje({ nombre: nombre ? nombre.value.trim() : '', nota: nota ? nota.value.trim() : '' });
      el.classList.toggle('is-vacia', vacia);
      if (pre) pre.textContent = t;
      if (wa) {
        if (vacia) { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); }
        else { wa.href = 'https://wa.me/' + B.numero + '?text=' + encodeURIComponent(t); wa.removeAttribute('aria-disabled'); }
      }
      if (cp) cp.disabled = vacia;
      var total = B.totalTexto();
      if (tot && total !== ultimo) {
        var abierto = !!el.closest('.is-open');
        if (ultimo !== null && abierto && M.scrambleTo) M.scrambleTo(tot, total, 0.5); else tot.textContent = total;
        ultimo = total;
      }
    }
    function copiar() {
      var t = pre.textContent;
      if (textoCopiar === null) textoCopiar = cp.textContent;
      function ok() {
        cp.textContent = cp.dataset.ok; cp.classList.add('is-ok');
        if (vivo) vivo.textContent = el.dataset.msgOk;
        clearTimeout(timer);
        timer = setTimeout(function () { cp.textContent = textoCopiar; cp.classList.remove('is-ok'); if (vivo) vivo.textContent = ''; }, 2000);
      }
      function respaldo() {
        var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
        el.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (_) { if (vivo) vivo.textContent = el.dataset.msgError; }
        ta.remove(); cp.focus();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, respaldo); else respaldo();
    }
    B.alCambiar(act);
    [nombre, nota].forEach(function (i) { if (i) i.addEventListener('input', act); });
    if (cp) cp.addEventListener('click', copiar);
    act();
  }, true);

  /* ================== M104 slat-wipe-page-transition [EXTENSIÓN] · transición ==================
     Motion.slatWipe(pintar): 7 listones verticales con los tonos del muestrario (.slat, colores en
     CSS desde --tono-*) bajan juntos y cubren la pantalla (0,30 s), se ejecuta pintar() (la vista
     nueva se dibuja tapada) y siguen bajando y la descubren (0,02 s de pausa + 0,30 s). Total ≈ 0,65 s.
     v2.5: escalonado de 4 ms por listón (24 ms en total): en ningún fotograma dos vecinos difieren más
     de ≈ 3 % de la altura (antes, 18 ms por listón daban una escalera de hasta ≈ 17 %); se distinguen
     por color, no por altura. Animado con Web Animations (no GSAP) para poder pausar GSAP mientras
     dura: la vista nueva no empieza sus revelados (M21, M15…) hasta que no queda ningún listón.
     La capa tiene pointer-events: none y se elimina al terminar (0 nodos, 0 transforms). Si llega otra
     navegación en medio, la anterior se completa al instante. No corre en la carga inicial ni en
     tarjeta→ficha (ahí manda M35). Con html.still: corte directo. */
  var enCurso = null;
  var CUBRE = 'cubic-bezier(.55, .085, .68, .53)', DESCUBRE = 'cubic-bezier(.25, .46, .45, .94)'; /* ≈ power2.in / power2.out */
  M.slatWipe = function (pintar) {
    if (enCurso) enCurso();
    if (!ready || !G || !document.body.animate) { pintar(); return; }
    var capa = document.createElement('div');
    capa.className = 'slats'; capa.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 7; i++) { var s = document.createElement('i'); s.className = 'slat'; capa.appendChild(s); }
    document.body.appendChild(capa);
    var tablas = Array.prototype.slice.call(capa.children), anims = [], hecho = false, terminado = false, pausado = false;
    function pinta() {
      if (hecho) return; hecho = true;
      pintar();
      /* se pausa DESPUÉS de pintar: los estados iniciales (gsap.set) ya quedaron aplicados bajo los listones
         y los revelados quedan congelados en su inicio (con la línea de tiempo pausada, un set no se dibuja) */
      if (!G.globalTimeline.paused()) { G.globalTimeline.pause(); pausado = true; }
    }
    function limpiar() {
      if (terminado) return; terminado = true;
      anims.forEach(function (a) { a.cancel(); });
      capa.remove();
      if (pausado) G.globalTimeline.resume();
      enCurso = null;
    }
    function mover(desde, hasta, curva, espera) {
      var lote = tablas.map(function (t, k) {
        return t.animate([{ transform: 'translateY(' + desde + ')' }, { transform: 'translateY(' + hasta + ')' }],
          { duration: 300, delay: espera + k * 4, easing: curva, fill: 'both' });
      });
      anims = anims.concat(lote);
      return Promise.all(lote.map(function (a) { return a.finished; }));
    }
    enCurso = function () { pinta(); limpiar(); };
    mover('-101%', '0%', CUBRE, 0).then(function () {
      if (terminado) return;
      pinta();
      return mover('0%', '101%', DESCUBRE, 20).then(limpiar);
    }).catch(function () {});
  };
  M.register('slat-wipe-page-transition', {}, function () {}, true);

  /* M35 · respaldo FLIP sin View Transitions (?novt), v2.5. Antes, la capa crecía a pantalla completa
     y la ficha (con su panel) aparecía debajo a mitad de camino: dos cajas. Ahora: se pinta la ficha,
     se mide su foto y una sola capa con la foto viaja del rectángulo de la tarjeta al de la ficha
     (0,7 s); la ficha entra con un fundido; su foto se muestra y su panel aparece al final.
     Web Animations (pausable en pruebas). La capa se elimina al terminar. */
  if (M.expand) M.expand.vuela = function (src, desde, pos, pintar) {
    var html = document.documentElement;
    html.classList.add('vt-pieza');
    pintar();
    var dest = document.querySelector('.ficha-media');
    var fin = function () { html.classList.remove('vt-pieza'); };
    if (!dest || !ready || !document.body.animate) { fin(); return; }
    var r = dest.getBoundingClientRect();
    var capa = document.createElement('div');
    capa.className = 'flip-layer flip-foto';
    capa.setAttribute('aria-hidden', 'true');
    var img = document.createElement('img'); img.alt = ''; img.src = src; img.style.objectPosition = pos || '50% 50%';
    capa.appendChild(img);
    dest.classList.add('en-vuelo');
    document.body.appendChild(capa);
    var caja = function (b) { return { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' }; };
    var app = document.getElementById('app');
    var entra = app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 250, easing: 'ease', fill: 'backwards' });
    var vuelo = capa.animate([caja(desde), caja(r)], { duration: 700, easing: 'cubic-bezier(.87, 0, .13, 1)', fill: 'both' });
    var listo = false;
    var terminar = function () {
      if (listo) return; listo = true;
      dest.classList.remove('en-vuelo'); capa.remove(); fin();
    };
    vuelo.finished.then(terminar, terminar);
    entra.finished.catch(function () {});
  };

  /* ================== M105 room-hotspots [EXTENSIÓN] · interacción ==================
     Sobre la foto de un ambiente: .hs (left/top en %) con .hs-btn (anillo que late: animación CSS,
     pausada fuera de pantalla con IntersectionObserver y quieta con html.still) y .hs-card.
     Tocar, pasar el ratón o llegar con Tab abre la tarjeta (clip-path circle desde la esquina del
     punto, 0,35 s); una abierta a la vez; Esc o × la cierran y devuelven el foco al punto; al salir
     el foco de la pareja punto+tarjeta, se cierra. En pantallas ≤ 620 px la tarjeta es una hoja
     inferior (CSS) y se descubre desde abajo. Con html.still: abre y cierra sin animación. */
  M.register('room-hotspots', { duration: 0.35 }, function (el, o) {
    var puntos = $$('.hs', el), abierto = null, timer = 0;
    var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var hoja = function () { return window.matchMedia('(max-width: 620px)').matches; };
    function origen(h) {
      if (hoja()) return '50% 100%';
      return (h.dataset.lado === 'izq' ? '100%' : '0%') + ' ' + (h.dataset.v === 'arriba' ? '100%' : '0%');
    }
    function abrir(h) {
      clearTimeout(timer);
      if (abierto === h) return;
      cerrar(abierto);
      abierto = h;
      var c = $('.hs-card', h);
      c.hidden = false; h.classList.add('is-open');
      $('.hs-btn', h).setAttribute('aria-expanded', 'true');
      if (ready) { var or = origen(h); G.fromTo(c, { clipPath: 'circle(0% at ' + or + ')' }, { clipPath: 'circle(150% at ' + or + ')', duration: o.duration, ease: 'power3.out', clearProps: 'clipPath' }); }
    }
    function cerrar(h, foco) {
      if (!h) return;
      var c = $('.hs-card', h), b = $('.hs-btn', h);
      if (G) G.killTweensOf(c);
      c.hidden = true; h.classList.remove('is-open');
      b.setAttribute('aria-expanded', 'false');
      if (abierto === h) abierto = null;
      if (foco) b.focus();
    }
    puntos.forEach(function (h) {
      var b = $('.hs-btn', h), puntero = false;
      b.addEventListener('pointerdown', function () { puntero = true; });
      b.addEventListener('focus', function () { if (!puntero) abrir(h); puntero = false; });
      b.addEventListener('click', function () { if (abierto === h && !hover) cerrar(h); else abrir(h); });
      $('.hs-x', h).addEventListener('click', function () { cerrar(h, true); });
      h.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierto === h) { e.stopPropagation(); cerrar(h, true); } });
      h.addEventListener('focusout', function (e) { if (abierto === h && !h.contains(e.relatedTarget) && e.relatedTarget) cerrar(h); });
      if (hover) {
        h.addEventListener('mouseenter', function () { abrir(h); });
        h.addEventListener('mouseleave', function () { timer = setTimeout(function () { if (abierto === h && !h.contains(document.activeElement)) cerrar(h); }, 260); });
      }
    });
    function fuera(e) { if (abierto && !abierto.contains(e.target)) cerrar(abierto); }
    document.addEventListener('pointerdown', fuera);
    var io = new IntersectionObserver(function (es) { el.classList.toggle('is-fuera', !es[0].isIntersecting); });
    io.observe(el);
    M.onCleanup(function () { document.removeEventListener('pointerdown', fuera); io.disconnect(); clearTimeout(timer); });
  }, true);

  /* ================== M106 tone-compare-divider [EXTENSIÓN] · interacción ==================
     Dos capas con la MISMA foto de veta y un color multiplicado encima (background-blend-mode:
     multiply), una sobre otra; la de la derecha se recorta con clip-path inset(0 0 0 p%). El divisor
     (role="slider") se arrastra (pointer, touch-action: pan-y), o se mueve con ← → (5 %, Mayús 10 %),
     Inicio y Fin. Los tonos se eligen con dos grupos de radios. Al entrar en pantalla por primera vez,
     una pista: el divisor va a 34 %, a 66 % y vuelve a 50 % (1,6 s), salvo que ya se haya tocado.
     Textos del slider: plantillas data-texto-slider / data-texto-valor. Con html.still: sin pista. */
  M.register('tone-compare-divider', {}, function (el) {
    var stage = $('.cmp-stage', el), A = $('.cmp-a', el), Bc = $('.cmp-b', el), h = $('.cmp-handle', el);
    var p = 50, tocado = false, pista = null;
    var tSlider = el.dataset.textoSlider, tValor = el.dataset.textoValor;
    function tono(grupo) {
      var r = $('input[name="' + grupo + '"]:checked', el), lab = r.closest('label');
      return { c: lab.querySelector('i').style.getPropertyValue('--c'), n: lab.textContent.trim() };
    }
    function pintar() {
      var a = tono('cmp-a'), b = tono('cmp-b');
      A.style.setProperty('--c', a.c); Bc.style.setProperty('--c', b.c);
      var na = $('[data-cmp-n="a"]', el), nb = $('[data-cmp-n="b"]', el);
      if (na) na.textContent = a.n; if (nb) nb.textContent = b.n;
      h.setAttribute('aria-label', plantilla(tSlider, { a: a.n, b: b.n }));
      fijar(p);
    }
    function fijar(v) {
      p = clamp(v, 0, 100);
      Bc.style.clipPath = 'inset(0 0 0 ' + p.toFixed(2) + '%)';
      h.style.transform = 'translateX(' + (p / 100 * stage.clientWidth).toFixed(1) + 'px)';
      h.setAttribute('aria-valuenow', Math.round(p));
      h.setAttribute('aria-valuetext', plantilla(tValor, { n: Math.round(p), a: tono('cmp-a').n }));
    }
    function desdeX(x) { var r = stage.getBoundingClientRect(); fijar((x - r.left) / r.width * 100); }
    function parar() { tocado = true; if (pista) { pista.kill(); pista = null; } }
    var arrastre = false;
    stage.addEventListener('pointerdown', function (e) { if (e.button > 0) return; parar(); arrastre = true; try { stage.setPointerCapture(e.pointerId); } catch (_) {} desdeX(e.clientX); });
    stage.addEventListener('pointermove', function (e) { if (arrastre) desdeX(e.clientX); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { stage.addEventListener(t, function () { arrastre = false; }); });
    h.addEventListener('keydown', function (e) {
      var paso = e.shiftKey ? 10 : 5, k = e.key;
      var nuevo = k === 'ArrowRight' || k === 'ArrowUp' ? p + paso : k === 'ArrowLeft' || k === 'ArrowDown' ? p - paso : k === 'Home' ? 0 : k === 'End' ? 100 : null;
      if (nuevo === null) return;
      e.preventDefault(); parar(); fijar(nuevo);
    });
    el.addEventListener('change', function (e) { if (e.target.matches('input[type="radio"]')) pintar(); });
    var ro = new ResizeObserver(function () { fijar(p); }); ro.observe(stage);
    M.onCleanup(function () { ro.disconnect(); if (pista) pista.kill(); });
    pintar();
    if (ready) M.when(stage, { start: 'top 75%', trigger: 'view' }, function () {
      if (tocado) return;
      var o = { v: 50 };
      pista = G.timeline({ onComplete: function () { pista = null; } })
        .to(o, { v: 34, duration: 0.5, ease: 'power2.inOut', onUpdate: function () { fijar(o.v); } })
        .to(o, { v: 66, duration: 0.6, ease: 'power2.inOut', onUpdate: function () { fijar(o.v); } })
        .to(o, { v: 50, duration: 0.5, ease: 'power2.inOut', onUpdate: function () { fijar(o.v); } });
    });
  }, true);

  /* ================== M107 dimension-ruler-draw [EXTENSIÓN] · revelado ==================
     En la ficha: una regla por medida (.regla-barra con width proporcional a la medida mayor, que
     calcula la plantilla). Al entrar en pantalla cada barra se dibuja de izquierda a derecha con
     clip-path inset (0,9 s, power3.inOut, 0,15 s entre barras) y, al terminar, su número aparece
     con Motion.scrambleTo (0,5 s). Revelado: se queda dibujado. Con html.still: dibujado desde el inicio. */
  M.register('dimension-ruler-draw', { duration: 0.9, stagger: 0.15, start: 'top 88%' }, function (el, o) {
    var barras = $$('.regla-barra', el), nums = $$('.regla-n', el);
    G.set(barras, { clipPath: 'inset(0% 100% 0% 0%)' });
    G.set(nums, { opacity: 0 });
    M.when(el, o, function () {
      barras.forEach(function (b, i) {
        G.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: o.duration, ease: 'power3.inOut', delay: i * o.stagger, onComplete: function () {
          G.set(b, { clearProps: 'clipPath' });
          var n = nums[i]; if (!n) return;
          G.set(n, { opacity: 1 });
          if (M.scrambleTo) M.scrambleTo(n, n.dataset.n, 0.5); else n.textContent = n.dataset.n;
        } });
      });
    });
  });

  /* ================== M108 tree-ring-progress [EXTENSIÓN] · recorrido ==================
     En la lista de pasos del taller (junto a M26). Busca en su sección los SVG [data-anillos]:
     "todos" (el grande, en la tarjeta de fotos) muestra k+1 anillos; el de cada paso j muestra j+1
     anillos cuando el paso activo k ≥ j (si no, solo la médula). Cada anillo crece de dentro hacia
     fuera (scale 0,55→1 + opacity, 0,5 s, 0,06 s entre anillos) y al subir se recoge en orden
     inverso. Escucha motion:active (M26). Sustituye al marcador numérico (el número queda en sr-only).
     Con html.still: todos los anillos visibles. */
  M.register('tree-ring-progress', { duration: 0.5 }, function (el, o) {
    var host = el.closest('section') || el;
    var svgs = $$('[data-anillos]', host);
    var total = $$('li', el).length;
    function mostrar(k, inst) {
      svgs.forEach(function (svg) {
        var who = svg.dataset.anillos, j = +who;
        var n = who === 'todos' ? k + 1 : (j <= k ? j + 1 : 0);
        var rs = $$('.an-r', svg);
        rs.forEach(function (c, i) {
          var on = i < n;
          if (c._on === on) return; c._on = on;
          var props = on ? { scale: 1, opacity: 1 } : { scale: 0.55, opacity: 0 };
          if (inst || !ready || !G) {
            if (G) G.set(c, Object.assign({ transformOrigin: '50% 50%' }, props));
            else { c.style.opacity = props.opacity; c.style.transform = 'scale(' + props.scale + ')'; }
          } else {
            G.to(c, Object.assign({ transformOrigin: '50% 50%', duration: o.duration, ease: on ? 'power2.out' : 'power2.in', overwrite: true,
              delay: on ? Math.max(0, i - (n - 2)) * 0.06 : (rs.length - i) * 0.03 }, props));
          }
        });
      });
      el.dataset.anillosK = k;
    }
    if (!ready) { mostrar(total - 1, true); return; }
    function on(e) { mostrar(e.detail.index); }
    host.addEventListener('motion:active', on);
    M.onCleanup(function () { host.removeEventListener('motion:active', on); });
    mostrar(0, true);
  }, true);

  /* ================== M109 studio-room-iris [EXTENSIÓN] · interacción ==================
     En la ficha de las piezas con foto «en su cuarto»: dos fotos apiladas (.fv-estudio, .fv-cuarto)
     y dos botones (.fv-btn, aria-pressed). Al cambiar, la foto que entra se descubre con un
     clip-path circle que nace en el botón pulsado (0 % → 150 %, 0,7 s, power3.inOut) y la otra se
     oculta al terminar. Con html.still: cambio directo. */
  M.register('studio-room-iris', { duration: 0.7 }, function (el, o) {
    var fotos = { estudio: $('.fv-estudio', el), cuarto: $('.fv-cuarto', el) };
    var btns = $$('.fv-btn', el), actual = 'estudio';
    function ir(v, btn) {
      if (v === actual || !fotos[v]) return;
      var entra = fotos[v], sale = fotos[actual];
      actual = v; el.dataset.vista = v;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.vista === v)); });
      entra.style.visibility = 'visible'; entra.style.zIndex = 2; sale.style.zIndex = 1;
      if (!ready) { sale.style.visibility = 'hidden'; return; }
      var r = btn.getBoundingClientRect(), m = el.getBoundingClientRect();
      var at = ((r.left + r.width / 2 - m.left) / m.width * 100).toFixed(1) + '% ' + ((r.top + r.height / 2 - m.top) / m.height * 100).toFixed(1) + '%';
      G.killTweensOf(entra);
      G.fromTo(entra, { clipPath: 'circle(0% at ' + at + ')' }, { clipPath: 'circle(150% at ' + at + ')', duration: o.duration, ease: 'power3.inOut',
        onComplete: function () { if (actual === v) sale.style.visibility = 'hidden'; G.set(entra, { clearProps: 'clipPath' }); } });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { ir(b.dataset.vista, b); }); });
  }, true);
})();
