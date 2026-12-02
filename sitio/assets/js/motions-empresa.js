/* ==========================================================
   Catálogo de motions "empresa" (M81–M96) · extiende motions-base.js (M01–M17 + M37),
   motions-casas.js (M18–M36) y motions-restaurante.js (M69–M80).
   Uso: data-motion="nombre" + data-delay / data-duration / data-trigger / data-start / data-scrub.
   Reglas: nunca pin ni control del scroll; scrub 0,5–0,8 solo en rango; nada de efectos
   "líquidos" (sin blobs, displacement ni morphs). Con prefers-reduced-motion (html.still)
   todo queda en su estado final y lo funcional (personalizador, ficha, carrusel) sigue andando.
   APIs: Motion.scrambleTo (M95) · Motion.cortina (M87) · Motion.ficha (M86) · Motion.reel (M88)
         Motion.ajustar (M81) · Motion.partirLineas (M90)
   ========================================================== */
(function () {
  'use strict';
  var M = window.Motion;
  if (!M) { console.error('[motions-empresa] falta motions-base.js'); return; }
  var G = window.gsap, ST = window.ScrollTrigger;
  var ready = M.ready, mobile = M.mobile;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var V = function () { return window.VISTAS; };
  var cm = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };

  /* ================== M95 kana-scramble (utilidad + motion) ==================
     El texto se desordena con caracteres basura (latinos y kana, como en "Estilo del fondo")
     y se resuelve letra a letra. Una sola copia del texto: al terminar queda el texto exacto. */
  var GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>=', KANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロン';
  function scrambleTo(el, texto, dur, kana) {
    if (!el) return;
    if (el._scrRaf) cancelAnimationFrame(el._scrRaf);
    if (!ready) { el.textContent = texto; return; }
    var pool = kana ? GL + KANA : GL, n = texto.length, t0 = performance.now(), ult = 0;
    dur = dur || 0.7;
    if (!el.getAttribute('aria-label') && el.tagName !== 'SPAN') el.setAttribute('aria-label', texto);
    function f(now) {
      var t = (now - t0) / 1000;
      if (now - ult > 40) {
        ult = now;
        var out = '';
        for (var i = 0; i < n; i++) {
          var c = texto[i], ti = (i / Math.max(1, n)) * dur * 0.75 + 0.08;
          out += (t >= ti || !/\S/.test(c)) ? c : pool[(Math.random() * pool.length) | 0];
        }
        el.textContent = out;
      }
      if (t < dur + 0.1) el._scrRaf = requestAnimationFrame(f);
      else { el.textContent = texto; el._scrRaf = 0; }
    }
    el._scrRaf = requestAnimationFrame(f);
  }
  M.scrambleTo = scrambleTo;
  M.register('kana-scramble', { duration: 0.9 }, function (el, o) {
    var t = el.textContent;
    el.setAttribute('aria-label', t);
    M.when(el, o, function () { scrambleTo(el, t, o.duration, true); });
  });

  /* ================== M81 pixel-title-collage ==================
     Título pixel a sangre: .fit se ajusta al ancho del contenedor (data-fit="no" lo evita).
     Entrada por filas: un recorte escalonado (steps) baja como un barrido de píxeles. Lo pisa
     un bloque (pieza 3D o imagen) por CSS: z-index superior. */
  function ajustar(el) {
    var fit = el.querySelector('.fit');
    if (!fit || el.dataset.fit === 'no') return;
    fit.style.fontSize = '100px';
    var w = fit.getBoundingClientRect().width, cw = el.clientWidth;
    if (w > 0 && cw > 0) fit.style.fontSize = (100 * cw / w * 0.995).toFixed(2) + 'px';
  }
  M.ajustar = ajustar;
  M.register('pixel-title-collage', { duration: 0.85 }, function (el, o) {
    ajustar(el);
    var t = 0, re = function () { clearTimeout(t); t = setTimeout(function () { ajustar(el); if (ST) ST.refresh(); }, 120); };
    window.addEventListener('resize', re);
    if (document.fonts) document.fonts.ready.then(function () { ajustar(el); });
    M.onCleanup(function () { window.removeEventListener('resize', re); });
    if (!ready) return;
    G.set(el, { clipPath: 'inset(-25% -4% 100% -4%)' });
    M.when(el, o, function () {
      G.to(el, { clipPath: 'inset(-25% -4% -25% -4%)', duration: o.duration, ease: 'steps(7)', clearProps: 'clipPath' });
    });
  }, true);

  /* v4 · bloqueo táctil para capas modales (ficha, menú): en un teléfono, un gesto que empieza en una zona
     sin desplazamiento (o en una que ya llegó a su tope) se encadena a la página aunque <html> tenga
     overflow:hidden. Aquí solo se deja pasar el gesto dentro de `zona` y mientras le quede recorrido. */
  M.bloquearToques = function (capa, zona) {
    var y0 = 0;
    capa.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    capa.addEventListener('touchmove', function (e) {
      if (e.touches.length > 1) return;
      var z = e.target.closest(zona), dy = e.touches[0].clientY - y0;
      /* v4.3: si la zona más cercana no desplaza (p. ej. display: contents), sube a la siguiente que coincida */
      while (z && z.scrollHeight <= z.clientHeight && z.parentElement && z.parentElement.closest(zona)) z = z.parentElement.closest(zona);
      if (!z || !capa.contains(z)) { if (e.cancelable) e.preventDefault(); return; }
      var arriba = z.scrollTop <= 0 && dy > 0, abajo = z.scrollTop + z.clientHeight >= z.scrollHeight - 1 && dy < 0;
      if ((arriba || abajo) && e.cancelable) e.preventDefault();
    }, { passive: false });
  };

  /* ================== M82 glass-header-dropdown ==================
     Header flotante de vidrio estático. Desplegables de cristal (hover con puntero fino, clic y
     teclado: Enter/Espacio abre, ↓ entra, Esc cierra). Se compacta al bajar 40 px. Menú móvil. */
  M.register('glass-header-dropdown', {}, function (el) {
    if (el._hd) return; el._hd = true;
    var dds = $$('.dd', el);
    function cerrar(salvo) {
      dds.forEach(function (d) { if (d !== salvo) { d.classList.remove('is-abierto'); $('button', d).setAttribute('aria-expanded', 'false'); } });
    }
    dds.forEach(function (d) {
      var b = $('button', d), t = 0;
      function abrir() { clearTimeout(t); cerrar(d); d.classList.add('is-abierto'); b.setAttribute('aria-expanded', 'true'); }
      function luego() { clearTimeout(t); t = setTimeout(function () { d.classList.remove('is-abierto'); b.setAttribute('aria-expanded', 'false'); }, 180); }
      b.addEventListener('click', function () { if (d.classList.contains('is-abierto')) { d.classList.remove('is-abierto'); b.setAttribute('aria-expanded', 'false'); } else abrir(); });
      if (fine) { d.addEventListener('pointerenter', abrir); d.addEventListener('pointerleave', luego); }
      d.addEventListener('focusout', function (e) { if (!d.contains(e.relatedTarget)) luego(); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { cerrar(); b.focus(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); abrir(); var its = $$('.dd-item', d), k = its.indexOf(document.activeElement); (its[k + 1] || its[0]).focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); var its2 = $$('.dd-item', d), k2 = its2.indexOf(document.activeElement); if (k2 > 0) its2[k2 - 1].focus(); else b.focus(); }
      });
      $$('a', d).forEach(function (a) { a.addEventListener('click', function () { cerrar(); }); });
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) cerrar(); });
    var comp = false;
    function chk() { var c = (window.scrollY || 0) > 40; if (c !== comp) { comp = c; el.classList.toggle('is-compacto', c); } }
    window.addEventListener('scroll', chk, { passive: true }); chk();
    /* v4 · menú móvil a pantalla completa: diálogo modal por encima del header, con su propio ✕.
       Abre con un panel que cae por clip-path (como M74) y las filas suben 16 px con fundido en
       secuencia (escalonado solo en el tiempo). Foco atrapado, Esc cierra, scroll del cuerpo
       bloqueado y restaurado, se cierra al navegar. Con movimiento reducido aparece directo. */
    var mb = $('.cab-menu', el), mm = document.getElementById('menu-movil'), mmAnim = null;
    M.bloquearToques(mm, '#menu-movil');
    function focos() { return $$('a[href], button:not([disabled])', mm).filter(function (x) { return x.offsetParent !== null; }); }
    function menu(abrir, devolver) {
      if (abrir === !mm.hidden && !mmAnim) return;
      if (mmAnim) { mmAnim.kill(); mmAnim = null; }
      mb.setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        mm.hidden = false;
        document.documentElement.classList.add('menu-abierto');
        if (ready) {
          G.set(mm, { clearProps: 'opacity' });
          mmAnim = G.timeline({ onComplete: function () { mmAnim = null; } })
            .fromTo(mm, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'expo.out', clearProps: 'clipPath' })
            .fromTo($$('.mm-lista > li, .mm-pie > *:not([hidden])', mm), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.045, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }, 0.1);
        }
        var a = $('.mm-lista a', mm); if (a) a.focus();
      } else {
        var fin = function () {
          mm.hidden = true; mmAnim = null;
          document.documentElement.classList.remove('menu-abierto');
          if (devolver) mb.focus();
        };
        if (ready) mmAnim = G.to(mm, { clipPath: 'inset(0 0 100% 0)', duration: 0.28, ease: 'power2.in', onComplete: function () { G.set(mm, { clearProps: 'clipPath' }); fin(); } });
        else fin();
      }
    }
    mb.addEventListener('click', function () { menu(mb.getAttribute('aria-expanded') !== 'true'); });
    mm.addEventListener('click', function (e) {
      if (e.target.closest('[data-mm-cerrar]')) menu(false, true);
      else if (e.target.closest('a')) menu(false);
    });
    mm.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); menu(false, true); }
      if (e.key === 'Tab') {
        var f = focos(), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mm.hidden && !mm.contains(document.activeElement)) menu(false, true); });
    window.addEventListener('resize', function () { if (!mm.hidden && window.innerWidth > 1080) menu(false); });
    M.cerrarMenus = function () { cerrar(); if (!mm.hidden) menu(false); };
  }, true);

  /* ================== M91 grain-gradient-cursor-bg ==================
     Degradado y grano son CSS estáticos (el ruido no se anima). Solo el brillo magenta tenue
     (opacidad ≤ .08) sigue al cursor con retraso. */
  M.register('grain-gradient-cursor-bg', {}, function (el) {
    var b = $('.fondo-brillo', el);
    if (!b || !ready || !fine) return;
    var qx = G.quickTo(b, 'x', { duration: 1.4, ease: 'power3.out' }), qy = G.quickTo(b, 'y', { duration: 1.4, ease: 'power3.out' });
    G.set(b, { x: window.innerWidth * 0.8, y: window.innerHeight * 0.2 });
    window.addEventListener('pointermove', function (e) { qx(e.clientX); qy(e.clientY); }, { passive: true });
  }, true);

  /* ================== M94 dark-window-pop ==================
     En secciones con data-ventanas="N": N ventanitas oscuras con una etiqueta mínima aparecen
     (escala vertical desde arriba) al entrar la sección y se recogen al salir; parallax suave.
     Puramente decorativas (aria-hidden), en los márgenes, detrás del contenido. */
  var ETQ = ['objeto', 'pantalla', 'idea', 'cm', 'pla · mate', '<html>', 'boceto', 'escala 1:1', 'color', 'cotización', 'render', 'v.01'];
  var semilla = 7;
  function rnd() { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; }
  M.register('dark-window-pop', {}, function () {}, false);
  M.ventanas = function (scope) {
    if (!ready || mobile) return;
    $$('[data-ventanas]', scope).forEach(function (sec, si) {
      var n = parseInt(sec.dataset.ventanas, 10) || 2, vs = [];
      sec.style.position = sec.style.position || 'relative';
      /* solo en el margen libre a los lados del contenido; si no cabe, no se dibujan */
      var env = sec.querySelector('.envoltura'), cont = env ? env.firstElementChild || env : sec;
      var margen = env ? Math.min(cont.getBoundingClientRect().left, window.innerWidth - cont.getBoundingClientRect().right) : 0;
      if (margen < 70) return;
      for (var i = 0; i < n; i++) {
        var v = document.createElement('div'), izq = (i + si) % 2 === 0;
        v.className = 'ventana'; v.setAttribute('aria-hidden', 'true');
        var w = 38 + rnd() * Math.min(70, margen - 46), h = 34 + rnd() * 70;
        v.style.width = w + 'px'; v.style.height = h + 'px';
        v.style.top = (8 + rnd() * 74) + '%';
        v.style[izq ? 'left' : 'right'] = (6 + rnd() * Math.max(0, margen - w - 20)) + 'px';
        v.innerHTML = '<span>' + ETQ[(si * 3 + i) % ETQ.length] + '</span>';
        sec.insertBefore(v, sec.firstChild); vs.push(v);
      }
      G.set(vs, { scaleY: 0, autoAlpha: 0 });
      ST.create({ trigger: sec, start: 'top 75%', end: 'bottom 20%',
        onToggle: function (s) {
          G.to(vs, { scaleY: s.isActive ? 1 : 0, autoAlpha: s.isActive ? 1 : 0, duration: s.isActive ? 0.45 : 0.3, ease: s.isActive ? 'expo.out' : 'power2.in', stagger: 0.09, overwrite: true });
        } });
      vs.forEach(function (v, k) {
        G.fromTo(v, { y: 40 + k * 20 }, { y: -40 - k * 20, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
      });
    });
  };

  /* ================== M96 pixel-marquee ==================
     Marquesina CSS (dos copias, -50 %), separadores de píxel. Se pausa fuera de pantalla.
     Con movimiento reducido queda quieta. */
  M.register('pixel-marquee', {}, function (el) {
    var io = new IntersectionObserver(function (es) { el.classList.toggle('is-pausada', !es[0].isIntersecting); });
    io.observe(el); M.onCleanup(function () { io.disconnect(); });
  }, true);

  /* ================== M92 hero-glass-piece-float ==================
     El símbolo del logo extruido (cromo oscuro, barra magenta, píxel arena) flota en el hero,
     pisa el título y sigue el cursor; al bajar gira un poco (recorrido). Sin WebGL o con
     movimiento reducido: imagen pre-renderizada (img/modelos/heroe.webp). */
  M.register('hero-glass-piece-float', {}, function (el) {
    if (!ready || !window.Visor || !window.Visor.webgl) return;
    var vivo = true;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      window.Visor.heroe.montar(el).then(function () {
        if (!vivo) return;
        el.classList.add('con-gl');
        G.fromTo(window.Visor.lienzo(), { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'expo.out', clearProps: 'opacity,visibility,transform' });
      }).catch(function () {});
    });
    io.observe(el);
    M.onCleanup(function () { vivo = false; io.disconnect(); window.Visor.heroe.desmontar(el); el.classList.remove('con-gl'); });
  }, true);

  /* ================== M83 badge-live-customizer ==================
     Nombre → malla 3D en vivo (placa redondeada + letras en relieve, llavero con orificio),
     cambio de color con tween, vistas Frente/Arriba/Lado con cámara animada, rotación
     automática, medidas finales en cm con regla y moneda reales en la escena. */
  M.register('badge-live-customizer', {}, function (el) {
    var VS = window.Visor, CH = window.CHAPA, COL = window.COLORES;
    var host = $('.gl-host', el), aviso = $('.perso-aviso', el), inp = $('#ch-nombre', el), ayuda = $('#ch-ayuda', el);
    var medEl = $('[data-medidas]', el), form = $('[data-form-chapa]', el), autoB = $('[data-auto]', el);
    var resEl = $('[data-ch-resumen]', el), notaEl = $('#ch-nota', el), cantEl = $('#ch-cant', el);
    var e = { texto: 'VALERIA', tipo: 'llavero', escala: 'm', letra: 'clasica', color: 'magenta', ext: false, colorLetras: 'grafito' };
    var med = null, montado = false, cant = 1;
    var escala = function () { return CH.escalas.filter(function (s) { return s.id === e.escala; })[0]; };
    function e3d() {
      return { texto: e.texto, tipo: e.tipo, base: escala().base, letra: e.letra, color: COL[e.color].hex, colorLetras: e.ext ? COL[e.colorLetras].hex : null };
    }
    function estimar() { /* sin 3D: estimación del largo para el mensaje */
      var B = escala().base, H = B * 0.36, n = Math.max(1, (e.texto || 'NOMBRE').length);
      return { L: Math.max(B * 0.5, B * n / 6), H: H, T: (e.tipo === 'llavero' ? 0.36 : 0.42) + 0.16 };
    }
    /* v2.5: la pieza se convierte en una línea de la cotización */
    function linea() {
      return { tipo: '3d-personalizada', pieza: e.tipo, nombre: e.texto, escala: e.escala, letra: e.letra, color: e.color,
        colorLetras: e.ext ? e.colorLetras : null, medidas: med || estimar(), nota: notaEl.value, cantidad: cant };
    }
    function texto() {
      if (!e.texto) return 'Escribe un nombre para añadir la pieza.';
      var m = med || estimar();
      return 'Se añadirá: ' + (e.tipo === 'llavero' ? 'Llavero' : 'Placa') + ' «' + e.texto + '» · ' + cm(m.L) + ' cm · ' + COL[e.color].nombre.toLowerCase() +
        (e.ext ? ' / letras ' + COL[e.colorLetras].nombre.toLowerCase() : '') + ' · ×' + cant;
    }
    function refrescar() {
      if (montado) med = VS.chapa.actualizar(e3d()) || med;
      var m = med || estimar();
      medEl.textContent = cm(m.L) + ' × ' + cm(m.H) + ' × ' + cm(m.T) + ' cm';
      resEl.textContent = texto();
    }
    function pulsar(btn, attr) {
      $$('[' + attr + ']', btn.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    }
    inp.addEventListener('input', function () {
      var crudo = inp.value, limpio = crudo.toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÜÑ\-]/g, '').slice(0, CH.max);
      if (limpio !== crudo.toUpperCase()) { ayuda.textContent = 'Solo letras (con tildes y Ñ), números y guion; sin espacios.'; ayuda.classList.add('es-error'); }
      else { ayuda.textContent = 'Letras (con tildes y Ñ), números y guion.'; ayuda.classList.remove('es-error'); }
      if (inp.value !== limpio) { var p = inp.selectionStart; inp.value = limpio; try { inp.setSelectionRange(p, p); } catch (_) {} }
      e.texto = limpio; refrescar();
    });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !el.contains(b)) return;
      var d = b.dataset;
      if (d.tipo) { e.tipo = d.tipo; pulsar(b, 'data-tipo'); refrescar(); }
      else if (d.escala) { e.escala = d.escala; pulsar(b, 'data-escala'); refrescar(); }
      else if (d.letra) { e.letra = d.letra; pulsar(b, 'data-letra'); refrescar(); }
      else if (d.color) { e.color = d.color; pulsar(b, 'data-color'); $('[data-color-nombre]', el).textContent = COL[d.color].nombre; refrescar(); }
      else if (d.colorLetras) { e.colorLetras = d.colorLetras; pulsar(b, 'data-color-letras'); $('[data-color-letras-nombre]', el).textContent = COL[d.colorLetras].nombre; refrescar(); }
      else if (d.vista) { pulsar(b, 'data-vista'); autoB.setAttribute('aria-pressed', 'false'); VS && VS.chapa.vista(d.vista); }
      else if (b.hasAttribute('data-auto')) { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); VS && VS.chapa.auto(on); }
      else if (d.cant) { cant = clamp(cant + parseInt(d.cant, 10), 1, 99); cantEl.textContent = cant; refrescar(); }
      else if (b.hasAttribute('data-otra')) anadir('otra');
      else if (b.hasAttribute('data-solo')) anadir('solo');
    });
    $('[data-extension]', el).addEventListener('change', function (ev) {
      e.ext = ev.target.checked; $('[data-letras-color]', el).hidden = !e.ext; refrescar();
    });
    /* añadir sin salir del visor; «otra» deja el nombre vacío con el color y la escala previos */
    function anadir(modo) {
      if (!e.texto) { ayuda.textContent = 'Escribe al menos una letra para añadir la pieza.'; ayuda.classList.add('es-error'); inp.focus(); return; }
      var res = window.COTIZACION.ui.agregar(linea());
      if (res.error) return;
      cant = 1; cantEl.textContent = '1'; notaEl.value = '';
      if (modo === 'otra') { inp.value = ''; e.texto = ''; refrescar(); inp.focus(); ayuda.textContent = 'Listo. Escribe el siguiente nombre.'; ayuda.classList.remove('es-error'); }
      else refrescar();
      if (modo === 'solo') location.hash = '#/contacto';
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); anadir(); });
    function sin3d(txt) { aviso.hidden = false; aviso.innerHTML = '<p>' + txt + '</p>'; }
    if (!VS || !VS.webgl) { sin3d('Tu navegador no muestra 3D, pero puedes armar y cotizar tu pieza igual: las medidas son aproximadas.'); refrescar(); return; }
    var vivo = true;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || montado) return;
      io.disconnect();
      VS.chapa.montar(host, e3d()).then(function (m) {
        if (!vivo) return;
        montado = true; med = m; refrescar();
        VS.chapa.alUsar(function () { autoB.setAttribute('aria-pressed', 'false'); VS.chapa.auto(false); });
      }).catch(function () { sin3d('No se pudo cargar el visor 3D. Puedes cotizar igual; las medidas son aproximadas.'); });
    }, { rootMargin: '200px' });
    io.observe(host);
    refrescar();
    M.onCleanup(function () { vivo = false; io.disconnect(); if (montado) VS.chapa.desmontar(host); });
  }, true);

  /* ================== M84 shelf-cubby-hover-light ==================
     Luz cálida arena (CSS, opacidad .22) + levitación 5 px y giro de 2° (CSS) + parallax
     interno: fondo, sombra y figura se desplazan a distinta profundidad con el puntero. */
  M.register('shelf-cubby-hover-light', {}, function (el) {
    if (!ready || !fine) return;
    $$('.cubo', el).forEach(function (c) {
      var capas = $$('[data-prof]', c).map(function (k) {
        var p = parseFloat(k.dataset.prof);
        return { x: G.quickTo(k, 'x', { duration: 0.6, ease: 'power3.out' }), y: G.quickTo(k, 'y', { duration: 0.6, ease: 'power3.out' }), p: p };
      });
      c.addEventListener('pointermove', function (ev) {
        var r = c.getBoundingClientRect(), nx = (ev.clientX - r.left) / r.width * 2 - 1, ny = (ev.clientY - r.top) / r.height * 2 - 1;
        capas.forEach(function (k) { k.x(nx * k.p * 7); k.y(ny * k.p * 4); });
      });
      c.addEventListener('pointerleave', function () { capas.forEach(function (k) { k.x(0); k.y(0); }); });
    });
  }, true);

  /* ================== M85 shelf-zoom-into-cubby ==================
     Clic → el mueble se escala y desplaza hasta que el cubículo ocupa la pantalla; el resto se
     desenfoca y oscurece; luego se abre la ficha (M86). Cierre: zoom inverso.
     En celular el zoom se simplifica: la ficha sube como hoja inferior. */
  var EST = { el: null, base: null };
  function zoomA(cubo, dur) {
    var est = EST.el; if (!est) return;
    $$('.cubo', est).forEach(function (c) { c.classList.toggle('is-activo', c === cubo); });
    est.classList.add('is-zoom');
    if (!ready || mobile || EST.ir) return;   /* v4.1: con el carrusel móvil (M100) no hay zoom de mueble */
    if (!EST.base) { G.set(est, { x: 0, y: 0, scale: 1 }); EST.base = est.getBoundingClientRect(); }
    var b = EST.base, cw = cubo.offsetWidth, ch = cubo.offsetHeight, ox = cubo.offsetLeft, oy = cubo.offsetTop;
    var s = Math.min(window.innerWidth * 0.94 / cw, window.innerHeight * 0.8 / ch);
    var x = window.innerWidth / 2 - b.left - s * (ox + cw / 2), y = window.innerHeight / 2 + 20 - b.top - s * (oy + ch / 2);
    G.to(est, { x: x, y: y, scale: s, duration: dur == null ? 0.8 : dur, ease: 'expo.inOut', overwrite: true });
  }
  function zoomFuera(dur) {
    var est = EST.el; if (!est) return;
    est.classList.remove('is-zoom');
    $$('.cubo', est).forEach(function (c) { c.classList.remove('is-activo'); });
    EST.base = null;
    if (EST.ir) return;   /* v4.1: el transform del mueble es del carrusel M100 */
    if (!ready) { G && G.set(est, { clearProps: 'transform' }); return; }
    G.to(est, { x: 0, y: 0, scale: 1, duration: dur == null ? 0.7 : dur, ease: 'expo.inOut', overwrite: true, clearProps: 'transform' });
  }
  M.register('shelf-zoom-into-cubby', {}, function (el) {
    EST.el = el; EST.base = null;
    el.addEventListener('click', function (ev) {
      var c = ev.target.closest('button.cubo'); if (!c) return;
      M.ficha.abrir(+c.dataset.i, c);
    });
    M.onCleanup(function () { EST.el = null; EST.base = null; });
  }, true);

  /* ================== M100 shelf-swipe-carousel (v4.1) ==================
     Solo en celular (≤ 767 px, o horizontal pequeño ≤ 900 × 500): la estantería pasa a carrusel
     de una pieza a la vez sobre el MISMO DOM (los .cubo de M84/M85). El panel del mueble queda
     fijo como ventana (.estante-escena) y la fila de cubículos se desplaza con transform
     (0,45 s power3.out); la pieza que entra funde y escala 0,96 → 1, las demás quedan a 0,35.
     Flechas ‹ › (44 px, sin bucle), puntos que saltan, contador «01 / 06», deslizar con un dedo
     (umbral 15 % del ancho o velocidad > 0,45 px/ms), ← → con el foco en el carrusel.
     touch-action: pan-y → el scroll vertical sigue siendo de la página. Las piezas fuera de
     vista llevan aria-hidden + inert; aria-live anuncia «Pieza 2 de 6: Frost».
     Se monta/desmonta con matchMedia; al desmontar no quedan listeners, estilos ni controles.
     Con still: cambio directo sin tween. */
  M.register('shelf-swipe-carousel', {}, function (est) {
    var mq = window.matchMedia('(max-width: 767px), (max-width: 900px) and (max-height: 500px)');
    var C = null;
    function nombre(c) {
      if (!c.hasAttribute('data-i')) return 'Tu idea aquí';
      var m = window.MODELOS[+c.dataset.i]; return m ? m.nombre : '';
    }
    function poner(el, props, dur) {
      if (!G) { if (props.x != null) el.style.transform = 'translateX(' + props.x + 'px)'; if (props.opacity != null) el.style.opacity = props.opacity; return; }
      G.killTweensOf(el);
      if (ready && dur) G.to(el, Object.assign({ duration: dur, ease: 'power3.out' }, props)); else G.set(el, props);
    }
    function montar() {
      if (C) return;
      var escena = est.parentNode, cubos = $$(':scope > .cubo', est), n = cubos.length;
      var ac = new AbortController(), sig = { signal: ac.signal };
      C = { i: 0, ac: ac, escena: escena, cubos: cubos };
      escena.classList.add('es-carrusel');
      escena.setAttribute('role', 'region'); escena.setAttribute('aria-roledescription', 'carrusel');
      escena.setAttribute('aria-label', 'La estantería: una pieza a la vez'); escena.tabIndex = 0;
      var ctrl = document.createElement('div'); ctrl.className = 'carr-ctrl';
      ctrl.innerHTML = '<button type="button" class="carr-flecha" data-carr="-1" aria-label="Pieza anterior">‹</button>' +
        '<div class="carr-pos"><div class="carr-puntos" role="group" aria-label="Elegir pieza">' +
        cubos.map(function (c, k) { return '<button type="button" data-carr-ir="' + k + '" aria-label="Pieza ' + (k + 1) + ': ' + nombre(c) + '"><i></i></button>'; }).join('') +
        '</div><span class="carr-cont" aria-hidden="true"></span></div>' +
        '<button type="button" class="carr-flecha" data-carr="1" aria-label="Pieza siguiente">›</button>' +
        '<p class="carr-vivo" aria-live="polite"></p>';
      escena.parentNode.insertBefore(ctrl, escena.nextSibling);
      C.ctrl = ctrl;
      function paso() { return cubos.length > 1 ? cubos[1].offsetLeft - cubos[0].offsetLeft : est.offsetWidth; }
      function ir(k, inmediato, anunciar) {
        k = clamp(k, 0, n - 1); var cambia = k !== C.i; C.i = k;
        poner(est, { x: -k * paso() }, inmediato ? 0 : 0.45);
        cubos.forEach(function (c, j) {
          var on = j === k;
          c.classList.toggle('is-actual', on);
          c.setAttribute('aria-hidden', String(!on)); c.inert = !on;
          if (on && cambia && ready && !inmediato) { G.killTweensOf(c); G.fromTo(c, { opacity: 0.35, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }); }
          else poner(c, { opacity: on ? 1 : 0.35, scale: 1 }, inmediato ? 0 : 0.35);
        });
        $$('[data-carr]', ctrl).forEach(function (b) {
          b.setAttribute('aria-disabled', String(b.dataset.carr === '-1' ? k === 0 : k === n - 1));
        });
        $$('[data-carr-ir]', ctrl).forEach(function (b, j) { b.setAttribute('aria-current', j === k ? 'true' : 'false'); });
        $('.carr-cont', ctrl).textContent = V().n2(k) + ' / ' + V().n2(n - 1);
        if (anunciar !== false) $('.carr-vivo', ctrl).textContent = 'Pieza ' + (k + 1) + ' de ' + n + ': ' + nombre(cubos[k]);
      }
      C.ir = ir; EST.ir = function (k, inmediato) { ir(k, inmediato); };
      ctrl.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.carr) { if (b.getAttribute('aria-disabled') !== 'true') ir(C.i + parseInt(b.dataset.carr, 10)); }
        else if (b.dataset.carrIr) ir(parseInt(b.dataset.carrIr, 10));
      }, sig);
      escena.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault(); ir(C.i + (ev.key === 'ArrowRight' ? 1 : -1));
      }, sig);
      /* deslizar: el eje se decide a los 8 px; si es vertical se deja a la página */
      var arr = null, arrastro = false;
      escena.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        arr = { x: e.clientX, y: e.clientY, t: performance.now(), base: -C.i * paso(), eje: null, dx: 0, v: 0, id: e.pointerId }; arrastro = false;
      }, sig);
      escena.addEventListener('pointermove', function (e) {
        if (!arr || e.pointerId !== arr.id) return;
        var dx = e.clientX - arr.x, dy = e.clientY - arr.y;
        if (!arr.eje && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
          arr.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (arr.eje === 'x') { arrastro = true; if (G) G.killTweensOf(est); try { escena.setPointerCapture(e.pointerId); } catch (_) {} }
        }
        if (arr.eje !== 'x') return;
        var borde = (C.i === 0 && dx > 0) || (C.i === n - 1 && dx < 0);
        arr.dx = dx; arr.v = dx / Math.max(1, performance.now() - arr.t);
        poner(est, { x: arr.base + (borde ? dx * 0.3 : dx) }, 0);
      }, sig);
      var soltar = function (e) {
        if (!arr || e.pointerId !== arr.id) return;
        var a = arr; arr = null;
        if (a.eje !== 'x') return;
        var d = 0;
        if (Math.abs(a.dx) > paso() * 0.15 || Math.abs(a.v) > 0.45) d = a.dx < 0 ? 1 : -1;
        ir(C.i + d, false, d !== 0);
      };
      escena.addEventListener('pointerup', soltar, sig);
      escena.addEventListener('pointercancel', soltar, sig);
      /* tras un arrastre, el clic que sigue no abre la ficha */
      escena.addEventListener('click', function (ev) { if (arrastro) { arrastro = false; ev.preventDefault(); ev.stopPropagation(); } }, { capture: true, signal: ac.signal });
      if (window.ResizeObserver) { C.ro = new ResizeObserver(function () { if (!arr) ir(C.i, true, false); }); C.ro.observe(escena); }
      ir(0, true, false);
    }
    function desmontar() {
      if (!C) return;
      C.ac.abort(); if (C.ro) C.ro.disconnect();
      if (G) { G.killTweensOf(est); G.set(est, { clearProps: 'transform' }); }
      est.style.transform = '';
      C.cubos.forEach(function (c) {
        if (G) { G.killTweensOf(c); G.set(c, { clearProps: 'opacity,transform' }); }
        c.style.opacity = ''; c.classList.remove('is-actual'); c.removeAttribute('aria-hidden'); c.inert = false;
      });
      var e = C.escena; e.classList.remove('es-carrusel');
      ['role', 'aria-roledescription', 'aria-label', 'tabindex'].forEach(function (a) { e.removeAttribute(a); });
      C.ctrl.parentNode.removeChild(C.ctrl); C = null; EST.ir = null;
    }
    function cambio() { if (mq.matches) montar(); else desmontar(); }
    cambio();
    mq.addEventListener('change', cambio);
    M.onCleanup(function () { mq.removeEventListener('change', cambio); desmontar(); });
    /* lectura para las pruebas */
    M.carrusel = { pos: function () { return C ? C.i : null; }, activo: function () { return !!C; } };
  }, true);

  /* ================== M86 model-detail-viewer ==================
     Ficha con visor orbital real (arrastrar, zoom limitado, sin pan), medidas en cm (arena),
     descripción, colores que recolorean la malla, Cotizar, anterior/siguiente sin volver a la
     estantería. Esc o ✕ cierran. Diálogo modal con foco atrapado. */
  M.ficha = (function () {
    var F = { abierta: false, i: 0, color: null };
    function crear() {
      if (F.el) return;
      var d = document.createElement('div');
      d.className = 'ficha'; d.hidden = true;
      d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ficha-t');
      d.innerHTML = '<div class="ficha-velo" data-cerrar></div><div class="ficha-caja">' +
        '<div class="ficha-visor"><div class="gl-host" role="img" aria-label="Modelo 3D. Arrastra para girarlo; usa los botones para acercar o alejar."></div><div class="perso-aviso" hidden></div>' +
          '<div class="ficha-ctrl"><button type="button" data-z="0.85" aria-label="Acercar">+</button><button type="button" data-z="1.18" aria-label="Alejar">−</button><button type="button" data-rot aria-pressed="true" aria-label="Rotación automática" style="font-size:11px;padding:0 12px">AUTO</button></div>' +
          '<p class="et ficha-pista">Arrastra para girar</p></div>' +
        /* v4.3: .ficha-desliza (lo que se desplaza en escritorio) y .ficha-fijo (acciones ancladas al fondo);
           en tableta y celular ambos son display: contents y la hoja sigue como en la v4 */
        '<div class="ficha-info"><div class="ficha-desliza"><p class="et" data-f-num></p><h2 id="ficha-t" data-f-nom></h2><p class="et et-arena" data-f-tipo></p>' +
          '<div class="ficha-medidas"><span class="et">Medidas del modelo armado</span><span class="medida" data-f-med></span><span class="ayuda">ancho × alto × fondo</span></div>' +
          '<p data-f-desc></p></div>' +
          '<div class="ficha-fijo"><fieldset><legend>Colores disponibles · <span data-f-colnom></span></legend><div class="muestras" data-f-cols role="group" aria-label="Color"></div></fieldset>' +
          /* v4: barra de acción (fija al fondo de la hoja en tableta y celular) con el color elegido */
          '<div class="ficha-barra"><p class="ficha-barra-col" aria-hidden="true"><i data-f-colmuestra></i><span>Color · <b data-f-colnom2></b></span></p>' +
            '<div class="cot-anadir"><div class="cot-paso" role="group" aria-label="Cantidad"><button type="button" data-f-cant="-1" aria-label="Una menos">−</button><output class="cot-cant" data-f-cantv aria-live="polite">1</output><button type="button" data-f-cant="1" aria-label="Una más">+</button></div>' +
            '<button type="button" class="btn btn-acento" data-f-anadir>Añadir a la cotización</button></div></div>' +
          '<div class="ficha-acc">' +
            '<div class="cot-anadir-sec"><button type="button" data-f-otra>Añadir y elegir otro color</button><button type="button" data-f-solo>Cotizar solo esto →</button></div>' +
            '<p class="nota-precio">Se cotiza al contactarnos, según la escala.</p>' +
            '<div class="ficha-nav"><button type="button" data-f-nav="-1" aria-label="Modelo anterior">←</button><span class="et" data-f-pos></span><button type="button" data-f-nav="1" aria-label="Modelo siguiente">→</button></div></div></div>' +
        '</div><span class="ficha-asa" aria-hidden="true"></span><button type="button" class="ficha-cerrar" data-cerrar aria-label="Cerrar ficha">✕</button></div>';
      document.body.appendChild(d);
      /* Esc cierra aunque el foco haya quedado fuera del diálogo */
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && F.abierta && !d.contains(document.activeElement)) cerrar(); });
      F.el = d; F.host = $('.gl-host', d); F.aviso = $('.perso-aviso', d); F.caja = $('.ficha-caja', d);
      M.bloquearToques(d, '.ficha-desliza, .ficha-info');
      /* v4 · celular: deslizar el asa hacia abajo cierra la hoja (más de 90 px); si no, vuelve */
      var asa = $('.ficha-asa', d), sw = null;
      asa.addEventListener('pointerdown', function (e) { sw = { y: e.clientY, dy: 0 }; try { asa.setPointerCapture(e.pointerId); } catch (_) {} });
      asa.addEventListener('pointermove', function (e) { if (!sw) return; sw.dy = Math.max(0, e.clientY - sw.y); F.caja.style.transform = 'translateY(' + sw.dy + 'px)'; });
      var soltar = function () {
        if (!sw) return; var dy = sw.dy; sw = null;
        if (dy > 90) { F.caja.style.transform = ''; cerrar(); }
        else if (ready) G.fromTo(F.caja, { y: dy }, { y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform' });
        else F.caja.style.transform = '';
      };
      asa.addEventListener('pointerup', soltar); asa.addEventListener('pointercancel', soltar);
      d.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-cerrar], button'); if (!b) return;
        if (b.hasAttribute('data-cerrar')) return cerrar();
        if (b.dataset.z) window.Visor.modelo.zoom(parseFloat(b.dataset.z));
        if (b.hasAttribute('data-rot')) { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); window.Visor.modelo.auto(on); }
        if (b.dataset.fNav) mover(parseInt(b.dataset.fNav, 10));
        if (b.dataset.col) colorear(b.dataset.col);
        if (b.dataset.fCant) { F.cant = clamp((F.cant || 1) + parseInt(b.dataset.fCant, 10), 1, 99); $('[data-f-cantv]', F.el).textContent = F.cant; }
        if (b.hasAttribute('data-f-anadir')) cotizar();
        if (b.hasAttribute('data-f-otra')) cotizar('otra');
        if (b.hasAttribute('data-f-solo')) cotizar('solo');
      });
      d.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); cerrar(); }
        if (ev.key === 'Tab') { /* foco atrapado */
          var f = $$('button:not([hidden]), [href]', d).filter(function (x) { return x.offsetParent !== null; });
          var a = f[0], z = f[f.length - 1];
          if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
          else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
        }
        if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && !ev.target.closest('input, textarea')) mover(ev.key === 'ArrowRight' ? 1 : -1);
      });
    }
    /* v4: nombre y muestra del color elegido en la leyenda y en la barra de acción */
    function pintarColor() {
      var c = window.COLORES[F.color];
      $('[data-f-colnom]', F.el).textContent = c.nombre;
      $('[data-f-colnom2]', F.el).textContent = c.nombre;
      $('[data-f-colmuestra]', F.el).style.setProperty('--c', c.hex);
    }
    function rellenar(anim) {
      var Ms = window.MODELOS, m = Ms[F.i], COL = window.COLORES;
      F.color = m.colores[0]; F.cant = 1; var cv = $('[data-f-cantv]', F.el); if (cv) cv.textContent = '1';
      $('[data-f-num]', F.el).textContent = V().n2(F.i) + ' · Diseño propio';
      var nom = $('[data-f-nom]', F.el);
      if (anim) scrambleTo(nom, m.nombre.toUpperCase(), 0.6, true); else nom.textContent = m.nombre.toUpperCase();
      nom.setAttribute('aria-label', m.nombre);
      $('[data-f-tipo]', F.el).textContent = m.tipo;
      $('[data-f-med]', F.el).textContent = V().medidas(m.medidas);
      $('[data-f-desc]', F.el).textContent = m.desc;
      pintarColor();
      $('.ficha-info', F.el).scrollTop = 0; $('.ficha-desliza', F.el).scrollTop = 0;
      $('[data-f-cols]', F.el).innerHTML = m.colores.map(function (k, j) {
        return '<button type="button" class="muestra" data-col="' + k + '" aria-pressed="' + (j === 0) + '" aria-label="' + COL[k].nombre + '" style="--c:' + COL[k].hex + '"><span></span></button>';
      }).join('');
      $('[data-f-pos]', F.el).textContent = (F.i + 1) + ' / ' + Ms.length;
      if (anim && ready) G.fromTo($$('[data-f-tipo], .ficha-medidas, [data-f-desc]', F.el), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' });
    }
    function visor() {
      var VS = window.Visor, m = window.MODELOS[F.i];
      var respaldo = function (txt) {
        F.aviso.hidden = false;
        F.aviso.innerHTML = '<div><img src="img/modelos/' + m.archivo + '.webp" alt="' + V().esc(m.nombre) + ', vista de tres cuartos"><p>' + txt + '</p></div>';
      };
      F.aviso.hidden = true;
      if (!VS || !VS.webgl) return respaldo('Tu navegador no muestra 3D; esta es una vista fija del modelo.');
      if (location.protocol === 'file:') return respaldo('El visor 3D necesita abrir el sitio con <b>iniciar.bat</b> o ya publicado. Mientras, una vista fija.');
      var p = F.montado ? VS.modelo.mostrar(m, window.COLORES[F.color].hex) : VS.modelo.montar(F.host, m, window.COLORES[F.color].hex);
      F.montado = true;
      p.catch(function () { respaldo('No se pudo cargar el modelo 3D; esta es una vista fija.'); });
      $('[data-rot]', F.el).setAttribute('aria-pressed', String(!M.reduce));
    }
    function abrir(i, cubo) {
      crear();
      F.i = i; F.origen = cubo; F.abierta = true;
      rellenar(false);
      if (cubo) zoomA(cubo);
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.classList.add('ficha-abierta');
      var mostrar = function () {
        F.el.hidden = false;
        $('.ficha-desliza', F.el).scrollTop = 0;
        $('.ficha-info', F.el).scrollTop = 0;   /* v4: con la hoja ya visible (oculta, el navegador lo ignora) */
        /* solo opacidad (no visibility): así el foco no se pierde durante la entrada */
        if (ready) {
          G.fromTo($('.ficha-velo', F.el), { opacity: 0 }, { opacity: 1, duration: 0.35 });
          G.fromTo(F.caja, { opacity: 0, y: mobile ? 80 : 24, scale: mobile ? 1 : 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'expo.out' });
        }
        $('.ficha-cerrar', F.el).focus();
        visor();
      };
      if (ready && !mobile && !EST.ir && cubo) G.delayedCall(0.62, mostrar); else mostrar();
    }
    function mover(d) {
      var n = window.MODELOS.length;
      F.i = (F.i + d + n) % n;
      rellenar(true); visor();
      if (EST.ir) EST.ir(F.i, true);   /* v4.1: el carrusel de atrás sigue a la ficha */
      if (EST.el) { var c = $('.cubo[data-i="' + F.i + '"]', EST.el); if (c) { F.origen = c; zoomA(c, 0.55); } }
    }
    function colorear(k) {
      F.color = k;
      $$('[data-col]', F.el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.col === k)); });
      pintarColor();
      if (window.Visor && F.montado) window.Visor.modelo.color(window.COLORES[k].hex);
    }
    /* v2.5: el modelo y su color pasan a la lista; la ficha sigue abierta */
    function cotizar(modo) {
      var m = window.MODELOS[F.i];
      var res = window.COTIZACION.ui.agregar({ tipo: '3d-catalogo', modelo: m.id, color: F.color, cantidad: F.cant || 1 });
      if (res.error) return;
      F.cant = 1; $('[data-f-cantv]', F.el).textContent = '1';
      /* v4 · en celular el aviso flotante se oculta con la hoja abierta: el botón confirma */
      var bt = $('[data-f-anadir]', F.el);
      if (window.innerWidth <= 760 && bt) {
        clearTimeout(F.tOk); bt.textContent = '✓ Añadido a tu cotización'; bt.classList.add('is-ok');
        F.tOk = setTimeout(function () { bt.textContent = 'Añadir a la cotización'; bt.classList.remove('is-ok'); }, 1600);
      }
      if (modo === 'otra') { var c = $('[data-col]:not([aria-pressed="true"])', F.el) || $('[data-col]', F.el); if (c) c.focus(); }
      if (modo === 'solo') { cerrar(true); location.hash = '#/contacto'; }
    }
    function cerrar(rapido) {
      if (!F.abierta) return;
      F.abierta = false;
      /* v3: el cierre termina por la animación o, si un fotograma pesado la retrasa, a los 400 ms */
      var hecho = false;
      var fin = function () {
        if (hecho || F.abierta) return; hecho = true;
        F.el.hidden = true;
        if (window.Visor && F.montado) window.Visor.modelo.desmontar(F.host);
        F.montado = false;
        document.documentElement.style.overflow = '';
        document.documentElement.classList.remove('ficha-abierta');
      };
      if (ready && !rapido) {
        F.el.style.pointerEvents = 'none'; setTimeout(function () { F.el.style.pointerEvents = ''; }, 420);
        G.to(F.caja, { opacity: 0, y: mobile ? 80 : 16, duration: 0.3, ease: 'power2.in' });
        G.to($('.ficha-velo', F.el), { opacity: 0, duration: 0.3, onComplete: fin });
        setTimeout(fin, 400);
        zoomFuera();
      } else { fin(); zoomFuera(0); }
      if (F.origen && !rapido && document.contains(F.origen)) F.origen.focus({ preventScroll: true });
    }
    return { abrir: abrir, cerrar: cerrar, abierta: function () { return F.abierta; } };
  })();

  /* ================== M87 pixel-block-page-transition ==================
     Cortina de bloques de píxel (rejilla que se enciende y apaga en diagonal) entre rutas;
     el título de la vista nueva entra por su propio motion. ≈ 0,62 s en total; si llega otra
     navegación, la anterior se completa al instante. No bloquea teclado ni scroll
     (pointer-events: none). Movimiento reducido: fundido de 120 ms. */
  M.cortina = (function () {
    var el, celdas = [], tl = null, pend = null, cols = 0, filas = 0, vw = 0;
    function construir() {
      el = el || $('.cortina');
      var s = window.innerWidth < 760 ? 46 : 72;
      cols = Math.ceil(window.innerWidth / s); filas = Math.ceil(window.innerHeight / s); vw = window.innerWidth;
      el.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'; el.style.gridTemplateRows = 'repeat(' + filas + ',1fr)';
      el.innerHTML = new Array(cols * filas + 1).join('<i></i>');
      celdas = $$('i', el);
    }
    function pasar(cambiar) {
      if (tl) { tl.kill(); tl = null; G.set(celdas, { opacity: 0 }); }
      if (pend) { var p0 = pend; pend = null; p0(); }
      var main = document.getElementById('vista');
      if (!G) { cambiar(); return; }
      if (!ready) {
        G.killTweensOf(main);
        G.to(main, { opacity: 0, duration: 0.06, onComplete: function () { cambiar(); G.to(main, { opacity: 1, duration: 0.06, clearProps: 'opacity' }); } });
        return;
      }
      if (!celdas.length || vw !== window.innerWidth) construir();
      pend = cambiar;
      tl = G.timeline({ onComplete: function () { tl = null; } })
        .to(celdas, { opacity: 1, duration: 0.01, stagger: { grid: [filas, cols], from: 'start', amount: 0.26 } })
        .add(function () { var p = pend; pend = null; if (p) p(); })
        .to(celdas, { opacity: 0, duration: 0.01, stagger: { grid: [filas, cols], from: 'start', amount: 0.3 } }, '+=0.04');
    }
    return { pasar: pasar };
  })();

  /* ================== M88 project-reel-carousel · REEMPLAZADO EN v2 POR M97 (se conserva el código) ==================
     Carrusel central (como la referencia: vertical, el activo grande y nítido, vecinos
     pequeños y velados). En los bordes: número, servicios, lista de marcas, rubro y año; los
     textos cambian por scramble letra a letra. Flechas, teclado (← →), arrastre y rueda
     horizontal. La rueda vertical NO se captura: el scroll de la página sigue siendo tuyo. */
  M.reel = { vuelo: null };
  M.register('project-reel-carousel', {}, function (el) {
    var P = window.PROYECTOS, pista = $('.reel-pista', el), items = $$('.reel-item', el), n = items.length;
    var q = new URLSearchParams((location.hash.split('?')[1]) || '');
    var cur = clamp(parseInt(q.get('p'), 10) || 0, 0, n - 1), est = { pos: cur }, arr = null, movido = 0;
    function pintar() {
      var h = items[0].offsetHeight || pista.clientHeight * 0.6;
      items.forEach(function (it, i) {
        var d = i - est.pos, ad = Math.abs(d);
        var sc = 1 - Math.min(1, ad) * 0.52 - Math.max(0, ad - 1) * 0.1;
        var y = Math.sign(d) * (Math.min(1, ad) * (h * 0.5 + h * 0.26 + 14) + Math.max(0, ad - 1) * (h * 0.48 + 14));
        it.style.transform = 'translate3d(0,' + (y - h / 2).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
        it.style.zIndex = String(10 - Math.round(ad * 2));
        it.style.visibility = ad > 2.2 ? 'hidden' : 'visible';
        $('.reel-velo', it).style.opacity = Math.min(0.72, ad * 0.6).toFixed(2);
      });
    }
    function textos(anim) {
      var p = P[cur], t = anim ? scrambleTo : function (e, s) { e.textContent = s; };
      t($('[data-reel-num]', el), V().n2(cur) + ' / ' + V().n2(n - 1), 0.45);
      t($('[data-reel-serv]', el), 'MARCA · DISEÑO WEB', 0.5);
      t($('[data-reel-rubro]', el), p.rubro, 0.5);
      t($('[data-reel-anio]', el), p.anio + ' · Proyecto demostrativo', 0.6);
      t($('[data-reel-nombre]', el), p.nombre + (p.url ? '' : ' · demo en preparación'), 0.5);
      $$('.reel-lista li', el).forEach(function (li, i) { li.classList.toggle('is-activo', i === cur); });
      items.forEach(function (it, i) { it.dataset.cursor = i === cur ? 'Abrir' : 'Ver'; it.tabIndex = i === cur ? 0 : -1; });
      $('[data-reel="-1"]', el).disabled = cur === 0; $('[data-reel="1"]', el).disabled = cur === n - 1;
    }
    function ir(k, anim) {
      k = clamp(k, 0, n - 1);
      var cambio = k !== cur; cur = k;
      if (ready && anim !== false) G.to(est, { pos: cur, duration: 0.75, ease: 'expo.out', onUpdate: pintar, overwrite: true });
      else { est.pos = cur; pintar(); }
      if (cambio) textos(true);
    }
    function abrir(i) {
      var img = $('img', items[i]);
      M.reel.vuelo = { rect: img.getBoundingClientRect(), src: 'img/web/' + P[i].id + '/pagina-1.webp' };
      location.hash = '#/web/' + P[i].id;
    }
    items.forEach(function (it, i) {
      it.addEventListener('click', function (e) { if (movido > 6) { e.preventDefault(); return; } if (i === cur) abrir(i); else ir(i); });
    });
    $$('[data-reel]', el).forEach(function (b) { b.addEventListener('click', function () { ir(cur + parseInt(b.dataset.reel, 10)); }); });
    pista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(cur - 1); }
      else if (e.key === 'Enter' && e.target === pista) { e.preventDefault(); abrir(cur); }
    });
    /* arrastre: con ratón vale el eje dominante; en táctil solo el horizontal (el vertical es scroll) */
    pista.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      arr = { x: e.clientX, y: e.clientY, p0: est.pos, tipo: e.pointerType }; movido = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!arr) return;
      var dx = e.clientX - arr.x, dy = e.clientY - arr.y;
      var d = arr.tipo === 'mouse' ? (Math.abs(dx) > Math.abs(dy) ? -dx : -dy) : -dx;
      if (arr.tipo !== 'mouse' && Math.abs(dy) > Math.abs(dx)) return;
      movido = Math.max(movido, Math.abs(d));
      if (movido > 6) { pista.classList.add('is-arrastre'); est.pos = clamp(arr.p0 + d / (items[0].offsetHeight * 0.8), -0.3, n - 0.7); pintar(); }
    });
    var soltar = function () {
      if (!arr) return; arr = null; pista.classList.remove('is-arrastre');
      if (movido > 6) ir(Math.round(est.pos)); setTimeout(function () { movido = 0; }, 0);
    };
    window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
    var rueda = 0, ultimaRueda = 0;
    pista.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; /* vertical: scroll normal de la página */
      e.preventDefault();
      var ahora = performance.now(); rueda += e.deltaX;
      if (Math.abs(rueda) > 60 && ahora - ultimaRueda > 380) { ir(cur + (rueda > 0 ? 1 : -1)); rueda = 0; ultimaRueda = ahora; }
    }, { passive: false });
    var re = function () { pintar(); };
    window.addEventListener('resize', re);
    M.onCleanup(function () { window.removeEventListener('resize', re); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar); });
    est.pos = cur; pintar(); textos(false);
    if (ready) G.from(items, { autoAlpha: 0, y: 40, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.25, clearProps: 'opacity,visibility' });
    if (M.cursorChip) M.cursorChip();
  }, true);


  /* ================== M97 curved-wafer-reel-autoplay (v2 · reemplaza a M88) ==================
     Vista general de proyectos: anillo horizontal de "obleas" (láminas finas curvadas sobre un
     cilindro) que gira solo (data-velocidad s por vuelta), frena al pasar el cursor
     (data-frenado = fracción de la velocidad), se arrastra, responde a flechas, botones y rueda
     horizontal, y retoma solo. La lámina más cercana al frente es la activa: sus datos cambian por
     scramble. Clic en una lámina → su detalle (vuelo M89). Parámetros: data-radio (35),
     data-arco (1 = sigue el cilindro; 0 = plana), data-velocidad (32), data-frenado (0.15).
     Un solo contexto WebGL (el compartido); pausa fuera de pantalla. Sin WebGL: tarjetas CSS 3D.
     Movimiento reducido: sin giro automático, solo navegación manual. */
  M.register('curved-wafer-reel-autoplay', {}, function (el) {
    var P = window.PROYECTOS, VS = window.Visor, host = $('.oblea-host', el), resp = $('.oblea-respaldo', el);
    var d = el.dataset, q = new URLSearchParams((location.hash.split('?')[1]) || '');
    var n = P.length, ini = clamp(parseInt(q.get('p'), 10) || 0, 0, n - 1), cur = -1, vivo = true, modo = null;
    var num = $('[data-reel-num]', el), nom = $('[data-reel-nombre]', el), rub = $('[data-reel-rubro]', el), anio = $('[data-reel-anio]', el);
    var botones = $$('.oblea-lista button', el);
    function textos(k, anim) {
      if (k === cur) return; cur = k;
      var p = P[k], t = anim ? scrambleTo : function (e, s) { e.textContent = s; };
      t(num, V().n2(k) + ' / ' + V().n2(n - 1), 0.45);
      t(nom, p.marca, 0.55);
      t(rub, p.rubro, 0.5);
      t(anio, p.anio + ' · Proyecto demostrativo' + (p.url ? '' : ' · demo en preparación'), 0.6);
      botones.forEach(function (b, i) { b.classList.toggle('is-activo', i === k); if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    function abrir(k, rect) {
      M.reel.vuelo = rect && rect.width > 40 ? { rect: rect, src: 'img/web/' + P[k].id + '/pagina-1.webp' } : null;
      location.hash = '#/web/' + P[k].id;
    }
    /* ---- respaldo CSS 3D (sin WebGL) ---- */
    var R = { pos: ini, raf: 0, hover: false, ult: 0 };
    function respaldo() {
      modo = 'css'; resp.hidden = false; host.hidden = true;
      var cards = $$('.oblea-css', resp);
      function pintar() {
        cards.forEach(function (c, i) {
          var dd = ((i - R.pos) % n + n) % n; if (dd > n / 2) dd -= n;
          c.style.transform = 'translate(-50%,-50%) translateX(' + (dd * 64).toFixed(1) + '%) translateZ(' + (-Math.abs(dd) * 160).toFixed(0) + 'px) rotateY(' + (-dd * 26).toFixed(1) + 'deg)';
          c.style.zIndex = String(10 - Math.round(Math.abs(dd) * 2)); c.style.opacity = Math.abs(dd) > 1.7 ? '0' : '1';
        });
        textos(((Math.round(R.pos) % n) + n) % n, true);
      }
      function bucle(now) {
        var dt = Math.min(0.05, (now - (R.ult || now)) / 1000); R.ult = now;
        if (ready && !R.hover && now > (R.pausa || 0)) R.pos += dt * n / (+d.velocidad || 32);
        pintar(); if (vivo) R.raf = requestAnimationFrame(bucle);
      }
      resp.addEventListener('pointerenter', function () { R.hover = true; });
      resp.addEventListener('pointerleave', function () { R.hover = false; });
      cards.forEach(function (c, i) { c.addEventListener('click', function () { abrir(i, c.getBoundingClientRect()); }); });
      R.ir = function (k) { R.pos = k; R.pausa = performance.now() + 3000; pintar(); };
      R.paso = function (dd) { R.pos = Math.round(R.pos) + dd; R.pausa = performance.now() + 2600; pintar(); };
      pintar(); R.raf = requestAnimationFrame(bucle);
    }
    function paso(dd) { if (modo === 'gl') VS.anillo.paso(dd); else if (R.paso) R.paso(dd); }
    function ir(k) { if (modo === 'gl') VS.anillo.ir(k); else if (R.ir) R.ir(k); }
    $$('[data-reel]', el).forEach(function (b) { b.addEventListener('click', function () { paso(parseInt(b.dataset.reel, 10)); }); });
    botones.forEach(function (b, i) {
      b.addEventListener('focus', function () { ir(i); });
      b.addEventListener('mouseenter', function () { ir(i); });
      b.addEventListener('click', function () { abrir(i, null); });
    });
    el.addEventListener('keydown', function (e) {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); }
    });
    textos(ini, false);
    if (!VS || !VS.webgl) { respaldo(); }
    else {
      var movil = window.innerWidth < 760;
      VS.anillo.montar(host, {
        proyectos: P, inicial: ini, auto: true,
        /* v4 · celular: lámina central grande (72 % del ancho) y una vecina asomando a cada lado. Radio 22 y la
           cámara casi en el centro del cilindro: 8 láminas por vuelta (45° entre láminas, antes 30°) y hueco real;
           arco 1 (las láminas siguen el cilindro y no se cruzan) y giro 1,6 veces más lento */
        radio: movil ? (+d.radioMovil || 22) : (+d.radio || 35), arco: movil ? (+d.arcoMovil || 1) : (+d.arco || 1),
        separacion: movil ? (+d.separacionMovil || 0) : 0, llenado: movil ? [+d.llenadoMovil || 0.72, 0.66] : null,
        velocidad: (+d.velocidad || 32) * (movil ? 1.6 : 1), frenado: d.frenado == null ? 0.15 : +d.frenado,
        alActivo: function (k) { textos(k, true); },
        alAbrir: abrir,
        alHover: function (on) { if (on) host.setAttribute('data-cursor', 'Abrir'); else host.removeAttribute('data-cursor'); }
      }).then(function () { if (!vivo) { VS.anillo.desmontar(host); return; } modo = 'gl'; if (ready) G.from(host, { autoAlpha: 0, duration: 0.9, ease: 'power2.out', clearProps: 'opacity,visibility' }); })
        .catch(function () { if (vivo) respaldo(); });
    }
    if (M.cursorChip) M.cursorChip();
    M.onCleanup(function () { vivo = false; cancelAnimationFrame(R.raf); if (modo === 'gl') VS.anillo.desmontar(host); });
  }, true);

  /* ================== M89 tilted-screen-scroll ==================
     Detalle de proyecto: barra de carga a todo el ancho; la imagen elegida vuela desde el
     carrusel, crece y se inclina en perspectiva; luego la captura completa de la página se
     desplaza dentro del marco inclinado con el scroll (scrub 0,6). El marco va sticky en su
     columna mientras la columna de texto avanza a ritmo normal: nada se fija ni se alarga. */
  M.register('tilted-screen-scroll', { scrub: 0.6 }, function (el, o) {
    var pant = $('.det-pantalla', el), cap = $('.det-captura', el), marco = $('.det-marco', el);
    /* v2: Esc vuelve a la vista general con este proyecto al frente */
    var esc = function (e) { if (e.key === 'Escape' && !(M.ficha && M.ficha.abierta()) && !document.querySelector('.dd.is-abierto') && document.getElementById('menu-movil').hidden) { var i = window.PROYECTOS.findIndex(function (p) { return p.id === el.dataset.proyecto; }); location.hash = '#/web?p=' + Math.max(0, i); } };
    document.addEventListener('keydown', esc); M.onCleanup(function () { document.removeEventListener('keydown', esc); });
    $$('[data-auto-video]', el).forEach(function (v) {
      if (!ready) { v.controls = true; return; }
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { v.play().catch(function () {}); } else v.pause(); }, { threshold: 0.4 });
      io.observe(v); M.onCleanup(function () { io.disconnect(); });
    });
    if (!ready) { pant.style.overflowY = 'auto'; cap.style.position = 'relative'; return; }
    var barra = $('.carga-barra');
    if (barra) G.fromTo(barra, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut', onComplete: function () { G.to(barra, { autoAlpha: 0, duration: 0.3 }); } });
    var v = M.reel.vuelo; M.reel.vuelo = null;
    if (v && !mobile) {
      var r2 = pant.getBoundingClientRect(), f = document.createElement('div');
      f.className = 'vuelo'; f.innerHTML = '<img src="' + v.src + '" alt="">';
      document.body.appendChild(f);
      G.set(pant, { autoAlpha: 0 });
      G.set(f, { left: v.rect.left, top: v.rect.top, width: v.rect.width, height: v.rect.height, transformPerspective: 1600 });
      G.to(f, { left: r2.left, top: r2.top, width: r2.width, height: r2.height, rotationY: -12, rotationX: 5, duration: 0.95, ease: 'expo.inOut', delay: 0.25,
        onComplete: function () { G.to(pant, { autoAlpha: 1, duration: 0.25 }); G.to(f, { autoAlpha: 0, duration: 0.3, delay: 0.1, onComplete: function () { f.remove(); } }); } });
      M.onCleanup(function () { if (f.parentNode) f.remove(); });
    } else {
      G.from(pant, { rotationY: -38, rotationX: 14, scale: 0.86, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: 0.2 });
    }
    var dist = function () { return Math.max(0, cap.offsetHeight - (pant.clientHeight - 26)); };
    G.to(cap, { y: function () { return -dist(); }, ease: 'none',
      scrollTrigger: mobile ? { trigger: marco, start: 'top 70%', end: 'bottom top', scrub: o.scrub, invalidateOnRefresh: true }
        : { trigger: el, start: 'top top', end: 'bottom bottom', scrub: o.scrub, invalidateOnRefresh: true } });
    $$('img', cap).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { ST.refresh(); }, { once: true }); });
  }, true);

  /* ================== M90 team-chips-portrait-swap ==================
     Chips José / Emilia: la foto nueva entra con recorte (clip) de abajo arriba sobre la
     anterior, el nombre por scramble y la cita y los párrafos reentran por líneas con
     máscara. Al terminar se quitan las máscaras: queda una sola copia de texto limpia. */
  function partirLineas(el) {
    var txt = el.textContent;
    el.innerHTML = txt.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) ? w : '<span class="pl-w">' + w + '</span>'; }).join('');
    var lineas = [], top = null;
    $$('.pl-w', el).forEach(function (w) { var t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lineas.push([]); top = t; } lineas[lineas.length - 1].push(w.textContent); });
    el.innerHTML = lineas.map(function (l) { return '<span class="line"><span class="line-in">' + l.join(' ') + '</span></span>'; }).join('');
    return { ins: $$('.line-in', el), restaurar: function () { el.textContent = txt; } };
  }
  M.partirLineas = partirLineas;
  M.register('team-chips-portrait-swap', {}, function (el) {
    var E = window.EQUIPO, foto = $('.eq-foto', el), cuerpo = $('.eq-cuerpo', el), cur = 0;
    cuerpo.innerHTML = V().persona(E[0]);
    function mostrar(i) {
      if (i === cur) return; cur = i;
      $$('.eq-chips button', el).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.p === i)); });
      var p = E[i];
      cuerpo.innerHTML = V().persona(p);
      var img = new Image(); img.src = p.foto; img.alt = p.alt; img.width = 600; img.height = 750;
      var viejas = $$('img', foto);
      foto.appendChild(img);
      if (!ready) { viejas.forEach(function (v) { v.remove(); }); return; }
      G.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.14 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.95, ease: 'expo.out',
        onComplete: function () { viejas.forEach(function (v) { v.remove(); }); G.set(img, { clearProps: 'clipPath,transform' }); } });
      viejas.forEach(function (v) { G.to(v, { scale: 1.06, duration: 0.95, ease: 'expo.out' }); });
      scrambleTo($('[data-scr]', cuerpo), p.nombre, 0.6);
      $$('[data-lineas]', cuerpo).forEach(function (b, k) {
        var L = partirLineas(b);
        G.from(L.ins, { yPercent: 115, duration: 0.85, ease: 'power4.out', stagger: 0.06, delay: 0.08 + k * 0.1, onComplete: L.restaurar });
      });
      G.from($('.eq-datos', cuerpo), { autoAlpha: 0, y: 12, duration: 0.6, delay: 0.35, ease: 'power3.out' });
    }
    $$('.eq-chips button', el).forEach(function (b) { b.addEventListener('click', function () { mostrar(+b.dataset.p); }); });
    $('.eq-chips', el).addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var k = (cur + (e.key === 'ArrowRight' ? 1 : -1) + E.length) % E.length; mostrar(k); $('[data-p="' + k + '"]', el).focus();
    });
  }, true);

  /* ================== M93 quote-compose-prefill · ampliado en v2.5 ==================
     Página Cotizar: la lista completa y editable (cotizacion.js) + datos de contacto + mensaje
     numerado con TODAS las líneas, que se recompone mientras el cliente no lo edite. WhatsApp y
     correo llevan el texto (recortado si el enlace sería demasiado largo, con «ver detalle en el
     formulario»); el formulario Netlify lleva `cotizacion` (texto) y `cotizacion_json`.
     ?tipo=3d|web solo cambia los accesos para empezar si la lista está vacía. */
  M.register('quote-compose-prefill', {}, function (el) {
    var COT = window.COTIZACION, C = window.CONTACTO, APP = window.APP;
    if (!COT || !el.classList.contains('cot-pagina')) return;
    var q = new URLSearchParams((location.hash.split('?')[1]) || ''), tipo = q.get('tipo');
    var form = $('form[data-form-netlify]', el), f = form.elements;
    var wa = $('[data-canal="whatsapp"]', form), ml = $('[data-canal="email"]', form), falt = $('[data-faltan]', form), rest = $('[data-restablecer]', form), aviso = $('[data-aviso]', form);
    var editado = false;
    function componer() { return COT.mensaje({ nombre: f.nombre.value.trim(), extra: f.extra.value.trim() }); }
    function recortar(t, max) {
      if (encodeURIComponent(t).length <= max) return t;
      var cola = '\n(ver detalle en el formulario)', l = t.split('\n');
      while (l.length > 1 && encodeURIComponent(l.join('\n') + cola).length > max) l.pop();
      return l.join('\n') + cola;
    }
    function enlaces() {
      var t = f.mensaje.value;
      if (C.whatsapp) { wa.href = 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(recortar(t, 1800)); wa.removeAttribute('aria-disabled'); }
      else { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); wa.textContent = 'WhatsApp · Próximamente'; }
      if (C.email) { ml.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Cotización · ' + COT.resumenTipos()) + '&body=' + encodeURIComponent(recortar(t, 1600)); ml.removeAttribute('aria-disabled'); }
      else { ml.removeAttribute('href'); ml.setAttribute('aria-disabled', 'true'); ml.textContent = 'Correo · Próximamente'; }
      f.cotizacion.value = COT.lineas().join('\n');
      f.cotizacion_json.value = COT.json();
    }
    function faltas() {
      var n = COT.faltantes().length;
      falt.hidden = !n;
      if (n) falt.textContent = (n === 1 ? 'Falta el nombre de tu negocio en una página web de la lista.' : 'Falta el nombre de tu negocio en ' + n + ' páginas web de la lista.') + ' Puedes enviarla igual, pero nos ayuda tenerlo.';
    }
    function act() { if (!editado) f.mensaje.value = componer(); rest.hidden = !editado; faltas(); enlaces(); }
    /* accesos para empezar con la lista vacía (según ?tipo=) */
    var emp = $('[data-cot-empezar]', el), h = '';
    if (tipo !== '3d') h += window.PAGINAS_WEB.map(function (p) { return '<button type="button" class="btn btn-linea" data-cotizar-pagina="' + p.id + '">Página web · ' + p.nombre + '</button>'; }).join('');
    if (tipo !== 'web') h += '<a class="btn btn-linea" href="#/3d?ir=personalizador">Llavero o placa con nombre</a><a class="btn btn-linea" href="#/3d?ir=estanteria">Ver piezas 3D</a>';
    if (tipo !== '3d') h += '<a class="btn btn-linea" href="#/web">Ver páginas web</a>';
    emp.innerHTML = h;
    var off = COT.ui.montarLista(el, { alCambiar: act });
    [f.nombre, f.extra].forEach(function (i) { i.addEventListener('input', act); });
    f.mensaje.addEventListener('input', function () { editado = f.mensaje.value.trim() !== ''; rest.hidden = !editado; enlaces(); });
    rest.addEventListener('click', function () { editado = false; act(); f.mensaje.focus(); });
    /* «¿Algo distinto?» → línea libre (con imagen opcional en memoria) */
    function ponerAdjunto() {
      if (f.adjunto.files.length) return;
      var ids = Object.keys(COT.adjuntos); if (!ids.length) return;
      try { var dt = new DataTransfer(); dt.items.add(COT.adjuntos[ids[0]]); f.adjunto.files = dt.files; } catch (_) {}
    }
    var lib = $('[data-form-libre]', el);
    lib.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = lib.elements.descripcion.value.trim(); if (!d) { lib.elements.descripcion.focus(); return; }
      var r = COT.ui.agregar({ tipo: 'libre', descripcion: d });
      if (r.linea && lib.elements.boceto.files[0]) COT.adjuntos[r.linea.id] = lib.elements.boceto.files[0];
      lib.reset(); ponerAdjunto(); act();
    });
    ponerAdjunto();
    $('[data-ya-envie]', el).addEventListener('click', function () {
      if (!COT.lista().length) { aviso.hidden = false; aviso.className = 'aviso'; aviso.textContent = 'Tu lista ya está vacía.'; return; }
      if (window.confirm('¿Ya enviaste tu cotización? Se vaciará la lista de este dispositivo.')) { COT.vaciar(); editado = false; act(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!COT.lista().length && !f.extra.value.trim()) { aviso.hidden = false; aviso.className = 'aviso'; aviso.textContent = 'Tu lista está vacía: añade algo o cuéntanos tu idea en «Algo más».'; return; }
      act(); APP.enviarFormulario(form, [f.nombre, f.contacto]);
    });
    M.onCleanup(off);
    act();
  }, true);

  /* ================== M98 quote-badge-bump (v2.5) ==================
     El contador del header (y del menú) da un salto corto al añadir o sumar: escala 1 → 1,45 en
     0,14 s y vuelve con rebote elástico (0,5 s). API: Motion.badgeBump(el, escala).
     Movimiento reducido: solo cambia el número. */
  M.badgeBump = function (el, escala) {
    if (!ready || !el || el.hidden) return;
    G.killTweensOf(el);
    G.fromTo(el, { scale: 1 }, { keyframes: [{ scale: escala || 1.45, duration: 0.14, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' }], clearProps: 'transform' });
  };
  M.register('quote-badge-bump', { }, function () {}, true);

  /* ================== M99 quote-line-merge (v2.5) ==================
     Respuesta de la lista: al fusionar dos líneas, la existente destella en arena y su cantidad
     rebota; una línea nueva entra subiendo 10 px; al quitar, la línea se pliega (0,3 s) antes de
     desaparecer. API: Motion.lineaFusion(li, fusionada) · Motion.lineaQuitar(li, hecho).
     Movimiento reducido: cambios directos, sin animación. */
  M.lineaFusion = function (li, fusion) {
    if (!ready || !li) return;
    if (fusion) {
      G.fromTo(li, { backgroundColor: 'rgba(242,215,166,.2)', borderColor: 'rgba(242,215,166,.6)' }, { backgroundColor: 'rgba(18,24,33,.7)', borderColor: 'rgba(32,42,54,1)', duration: 1, ease: 'power2.out', clearProps: 'backgroundColor,borderColor' });
      var c = li.querySelector('.cot-cant'); if (c) G.fromTo(c, { scale: 1.6 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
    } else G.from(li, { autoAlpha: 0, y: 10, duration: 0.4, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
  };
  M.lineaQuitar = function (li, hecho) {
    if (!ready || !li) { hecho(); return; }
    G.to(li, { autoAlpha: 0, x: 24, height: 0, paddingTop: 0, paddingBottom: 0, borderWidth: 0, duration: 0.3, ease: 'power2.in', onComplete: hecho });
  };
  M.register('quote-line-merge', { }, function () {}, true);
})();
