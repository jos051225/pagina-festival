/* ==========================================================
   Catálogo de motions "marea" (M110–M119) · Festival Pacífico · extiende motions-base.js (M01–M17 + M37),
   motions-casas.js (M18–M36), motions-empresa.js (M81–M99) y motions-cuartocedro.js (M100–M109).
   Todos [EXTENSIÓN]. Fichas completas: MOTIONS_marea.md
   Reglas: nunca pin ni control del scroll; se animan transform / opacity / filter / clip-path.
   Con prefers-reduced-motion o sin GSAP (html.still) todo queda en su estado final y lo
   funcional (cuenta regresiva, pedido) sigue andando sin animación.
   Este archivo no contiene textos visibles: los lee de atributos data-* rellenados desde los JSON.
   APIs: Motion.talon (M113) · Motion.iris (M115) · Motion.barrido (M117) · Motion.sintonia (M118)
   ========================================================== */
(function () {
  'use strict';
  var M = window.Motion;
  if (!M) { console.error('[motions-marea] falta motions-base.js'); return; }
  var G = window.gsap, ST = window.ScrollTrigger;
  var ready = M.ready;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var plantilla = function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }); };
  var escala = function () { return window.MAREA_TIEMPO || 1; }; /* pruebas: alarga M115 para fotografiarlo */

  /* Bucle que se pausa fuera de pantalla y con la pestaña oculta: alterna .is-pausada */
  function pausable(el) {
    var visible = false;
    function act() { el.classList.toggle('is-pausada', !visible || document.hidden); }
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; act(); });
    io.observe(el);
    document.addEventListener('visibilitychange', act);
    act();
    M.onCleanup(function () { io.disconnect(); document.removeEventListener('visibilitychange', act); });
  }

  /* ================== M110 poster-assemble [EXTENSIÓN] · revelado (carga) · v2 ==================
     El cartel de portada se arma por capas en ≤ 1,2 s, una sola vez por carga del sitio:
       0,00 s  bloques de color [data-pa="bloque"]: clip-path inset desde su lado (data-pa-desde:
               izq|der|arriba|abajo), 0,45 s, escalonado 0,07 s, expo.out
       0,05 s  insignia [data-pa="sello"] (dentro del <h1>): «estampa» ligera, escala 1,12 → 1, giro −4° → 0 y
               opacidad 0 → 1, 0,45 s, back.out(1.4)
       0,10 s  foto [data-pa="foto"]: clip-path polygon desde una franja (data-pa-inicio) hasta su
               polígono final del CSS, 0,6 s, power3.out
       0,25 s  letras de las fechas [data-pa="nombre"] suben desde una máscara (yPercent 105 → 0),
               0,55 s, escalonado 0,05 s, power4.out (una sola copia del texto: cada letra es un span)
       0,45 s  textos [data-pa="texto"]: opacidad 0 → 1 e y 12 → 0, 0,4 s, escalonado 0,05 s
     Con la entrada «Sintonía» (html.con-sintonia al aplicar), la foto y la insignia ya llegan colocadas por
     M118: M110 no las toca y arma el resto alrededor. Espera a la carga (data-trigger="intro"); no se repite.
     el._pa expone la línea de tiempo (M118 la completa al saltar). Al terminar no deja transform ni
     clip-path en línea (clearProps) y marca data-armado="1". Sin JS o con html.still el CSS ya es el cartel armado. */
  M.register('poster-assemble', { duration: 1.2, trigger: 'intro' }, function (el, o) {
    if (window.__cartelArmado) { el.dataset.armado = '1'; return; }
    window.__cartelArmado = true;
    var entrega = document.documentElement.classList.contains('con-sintonia');
    var bloques = $$('[data-pa="bloque"]', el), textos = $$('[data-pa="texto"]', el);
    var foto = entrega ? null : $('[data-pa="foto"]', el), sello = entrega ? null : $('[data-pa="sello"]', el);
    var nombre = $('[data-pa="nombre"]', el), letras = [];
    if (nombre) {
      M.textNodes(nombre).forEach(function (n) {
        var frag = document.createDocumentFragment();
        n.nodeValue.split('').forEach(function (c) {
          var s = document.createElement('span'); s.className = 'pa-l'; s.textContent = c === ' ' ? ' ' : c; /* el espacio no colapsa dentro de un inline-block */ frag.appendChild(s); letras.push(s);
        });
        n.parentNode.replaceChild(frag, n);
      });
      nombre.classList.add('pa-mascara');
    }
    var DESDE = { izq: 'inset(0% 100% 0% 0%)', der: 'inset(0% 0% 0% 100%)', arriba: 'inset(0% 0% 100% 0%)', abajo: 'inset(100% 0% 0% 0%)' };
    var finalFoto = foto ? getComputedStyle(foto).clipPath : 'none';
    bloques.forEach(function (b) { G.set(b, { clipPath: DESDE[b.dataset.paDesde] || DESDE.izq }); });
    if (foto && finalFoto !== 'none') G.set(foto, { clipPath: foto.dataset.paInicio });
    if (sello) G.set(sello, { opacity: 0, scale: 1.12, rotation: -4, transformOrigin: '50% 50%' });
    G.set(letras, { yPercent: 105 });
    G.set(textos, { opacity: 0, y: 12 });
    var d = o.duration / 1.2;
    var tl = G.timeline({ paused: true, onComplete: function () {
      G.set(bloques.concat(foto ? [foto] : []), { clearProps: 'clipPath' });
      G.set(letras.concat(textos, sello ? [sello] : []), { clearProps: 'transform,opacity' });
      el.dataset.armado = '1';
      el.dataset.paMs = Math.round(performance.now() - (el._paT0 || performance.now()));
    } });
    tl.to(bloques, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45 * d, ease: 'expo.out', stagger: 0.07 * d }, 0);
    if (sello) tl.to(sello, { opacity: 1, duration: 0.15 * d, ease: 'none' }, 0.05 * d)
      .to(sello, { scale: 1, rotation: 0, duration: 0.45 * d, ease: 'back.out(1.4)' }, 0.05 * d);
    if (foto && finalFoto !== 'none') tl.to(foto, { clipPath: finalFoto, duration: 0.6 * d, ease: 'power3.out' }, 0.1 * d);
    tl.to(letras, { yPercent: 0, duration: 0.55 * d, ease: 'power4.out', stagger: 0.05 * d }, 0.25 * d);
    tl.to(textos, { opacity: 1, y: 0, duration: 0.4 * d, ease: 'power2.out', stagger: 0.05 * d }, 0.45 * d);
    el._pa = tl;
    M.when(el, o, function () { el._paT0 = performance.now(); el.dataset.paInicio = '1'; tl.play(); });
    M.onCleanup(function () { if (tl.progress() < 1) tl.progress(1); });
  });

  /* ================== M111 scroll-velocity-skew [EXTENSIÓN] · recorrido ==================
     El elemento se inclina (skewX) según la velocidad del scroll (px/s ÷ 300 grados, con signo) con un
     máximo de data-max (6°) y vuelve a 0 cuando el scroll se detiene (120 ms sin cambios, 0,4 s).
     Solo lee la velocidad: nunca modifica el scroll. Un ScrollTrigger por elemento, activo solo
     mientras el elemento cruza la ventana; al salir queda en 0. Con html.still no se aplica. */
  M.register('scroll-velocity-skew', { max: 6 }, function (el) {
    var max = clamp(M.num(el.dataset.max, 6), 0, 6), t = 0;
    var q = G.quickTo(el, 'skewX', { duration: 0.4, ease: 'power3.out' }); /* power3.out no rebasa: el valor queda entre el actual y el destino */
    var volver = function () { q(0); };
    ST.create({ trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: function (s) { q(clamp(-s.getVelocity() / 300, -max, max)); clearTimeout(t); t = setTimeout(volver, 120); },
      onToggle: function (s) { if (!s.isActive) { clearTimeout(t); q(0); } } });
    M.onCleanup(function () { clearTimeout(t); });
  });

  /* ================== M112 digit-roll-countdown [EXTENSIÓN] · estado ==================
     Cuenta regresiva real hasta data-objetivo (ISO con zona, p. ej. 2027-08-13T16:00:00-05:00).
     Cada unidad [data-u="d|h|m|s"] tiene dígitos en máscaras (.cu-slot > .cu-col con 0–9 apilados);
     el dígito cambia moviendo la columna con translateY (transición CSS 0,5 s; quieta con html.still).
     Rótulos en plural desde data-uno / data-otros. Accesible: los números son aria-hidden y un
     <time data-cuenta-txt> con aria-live="polite" se reescribe como mucho una vez por minuto
     (plantilla data-plantilla con {d} {h} {m}). Entre objetivo y data-fin: estado data-en-curso;
     después de data-fin: data-terminado (textos y pies en data-*-pie).
     Late una vez por segundo solo con la cuenta en pantalla y la pestaña visible.
     Con html.still: números fijos al pintar (no late), sin transición. */
  M.register('digit-roll-countdown', {}, function (el) {
    var objetivo = Date.parse(el.dataset.objetivo), fin = Date.parse(el.dataset.fin);
    var txt = $('[data-cuenta-txt]', el), pie = $('[data-cuenta-pie]', el), antes = $('[data-cuenta-antes]', el), num = $('.cuenta-num', el);
    var unidades = { d: 3, h: 2, m: 2, s: 2 }, slots = {};
    Object.keys(unidades).forEach(function (u) {
      var g = $('[data-u="' + u + '"] .cu-ds', el); if (!g) return;
      g.innerHTML = '';
      slots[u] = [];
      for (var i = 0; i < unidades[u]; i++) {
        var s = document.createElement('span'); s.className = 'cu-slot';
        var c = document.createElement('span'); c.className = 'cu-col';
        for (var k = 0; k < 10; k++) { var n = document.createElement('span'); n.textContent = k; c.appendChild(n); }
        s.appendChild(c); g.appendChild(s); slots[u].push(c);
      }
    });
    var ultimoMin = null, estado = '';
    function partes(ms) {
      var t = Math.max(0, Math.floor(ms / 1000));
      return { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
    }
    function poner(u, v) {
      var cols = slots[u]; if (!cols) return;
      var str = String(Math.min(v, Math.pow(10, cols.length) - 1)).padStart(cols.length, '0');
      cols.forEach(function (c, i) {
        c.style.transform = 'translateY(' + (-10 * +str[i]) + '%)';
        c.parentNode.classList.toggle('is-cero-izq', u === 'd' && i < cols.length - 1 && str.slice(0, i + 1).replace(/0/g, '') === '');
      });
      var lab = $('[data-u="' + u + '"] .cu-l', el);
      if (lab) lab.textContent = v === 1 ? lab.dataset.uno : lab.dataset.otros;
    }
    function fijarEstado(e) {
      if (estado === e) return; estado = e; el.dataset.estado = e;
      if (e === 'antes') return;
      var t = e === 'curso' ? el.dataset.enCurso : el.dataset.terminado;
      if (num) num.hidden = true;
      if (antes) { antes.textContent = t; antes.classList.add('cuenta-estado'); }
      if (pie) pie.textContent = e === 'curso' ? el.dataset.enCursoPie : el.dataset.terminadoPie;
      if (txt) txt.textContent = t;
    }
    function tick() {
      var ahora = Date.now();
      if (ahora >= fin) { fijarEstado('fin'); return; }
      if (ahora >= objetivo) { fijarEstado('curso'); return; }
      fijarEstado('antes');
      var p = partes(objetivo - ahora);
      poner('d', p.d); poner('h', p.h); poner('m', p.m); poner('s', p.s);
      var clave = p.d + ':' + p.h + ':' + p.m;
      if (txt && clave !== ultimoMin) { ultimoMin = clave; txt.textContent = plantilla(el.dataset.plantilla, p); }
    }
    tick();
    if (!ready) return;
    var timer = 0, visible = false;
    function act() {
      var corre = visible && !document.hidden && estado === 'antes';
      if (corre && !timer) { tick(); timer = setInterval(tick, 1000); }
      if (!corre && timer) { clearInterval(timer); timer = 0; }
    }
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; act(); });
    io.observe(el);
    document.addEventListener('visibilitychange', act);
    M.onCleanup(function () { io.disconnect(); clearInterval(timer); document.removeEventListener('visibilitychange', act); });
  }, true);

  /* ================== M113 ticket-stub-tear [EXTENSIÓN] · interacción ==================
     Motion.talon(talon, contador, alLlegar): una copia del talón [.talon-stub] se desprende por la
     perforación (borde izquierdo en zigzag con clip-path, traslación 14 px y giro 6° en 0,18 s) y vuela
     en arco al contador del pedido (idea de M101: x lineal, y sube y cae, escala 1 → 0,22), se apaga al
     llegar y se elimina (0 nodos). alLlegar() se llama siempre; luego M98 hace saltar el contador.
     El talón original no se mueve: se puede volver a añadir. Con html.still: sin vuelo, el contador
     cambia al instante y recibe .is-pulse. */
  var ZIGZAG = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 3% 92%, 0% 84%, 3% 76%, 0% 68%, 3% 60%, 0% 52%, 3% 44%, 0% 36%, 3% 28%, 0% 20%, 3% 12%, 0% 4%)';
  var RECTO = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 92%, 0% 84%, 0% 76%, 0% 68%, 0% 60%, 0% 52%, 0% 44%, 0% 36%, 0% 28%, 0% 20%, 0% 12%, 0% 4%)';
  function pulso(b) { if (b) { b.classList.remove('is-pulse'); void b.offsetWidth; b.classList.add('is-pulse'); } }
  M.talon = function (talon, contador, alLlegar) {
    alLlegar = alLlegar || function () {};
    if (!ready || !talon || !contador || !contador.getClientRects().length) { alLlegar(); pulso(contador); return; }
    var a = talon.getBoundingClientRect(), b = contador.getBoundingClientRect();
    var copia = talon.cloneNode(true);
    copia.removeAttribute('id'); $$('[id]', copia).forEach(function (n) { n.removeAttribute('id'); });
    copia.setAttribute('aria-hidden', 'true'); copia.setAttribute('inert', '');
    copia.classList.add('talon-vuelo');
    copia.style.width = a.width + 'px'; copia.style.height = a.height + 'px';
    document.body.appendChild(copia);
    var x1 = b.left + b.width / 2 - a.width / 2, y1 = b.top + b.height / 2 - a.height / 2;
    var dur = clamp(Math.hypot(x1 - a.left, y1 - a.top) / 1000, 0.5, 0.85);
    var cima = Math.max(8, Math.min(a.top, y1) - 90);
    G.set(copia, { x: a.left, y: a.top, rotation: 0, clipPath: RECTO, transformOrigin: '0% 50%' });
    G.timeline({ onComplete: function () {
        copia.remove(); alLlegar();
        if (M.badgeBump) { M.badgeBump(contador); G.delayedCall(0.72, function () { if (!G.isTweening(contador)) G.set(contador, { clearProps: 'transform' }); }); }
      } })
      .to(copia, { clipPath: ZIGZAG, x: a.left + 14, y: a.top - 6, rotation: 6, duration: 0.18, ease: 'power2.out' }, 0)
      .to(copia, { x: x1, duration: dur, ease: 'power1.inOut' }, 0.18)
      .to(copia, { y: cima, duration: dur * 0.42, ease: 'power2.out' }, 0.18)
      .to(copia, { y: y1, duration: dur * 0.58, ease: 'power2.in' }, 0.18 + dur * 0.42)
      .to(copia, { scale: 0.22, rotation: -4, duration: dur, ease: 'power2.in' }, 0.18)
      .to(copia, { opacity: 0, duration: 0.12, ease: 'none' }, 0.18 + dur - 0.1);
  };
  M.register('ticket-stub-tear', {}, function () {}, true);

  /* ================== M114 equalizer-bars [EXTENSIÓN] · bucle ==================
     Barras de ecualizador decorativas, SIN AUDIO: data-barras (12) spans con scaleY animado por CSS
     (keyframes con 4 alturas, duraciones 0,9–1,5 s y retrasos distintos por barra). El bucle se pausa
     fuera de pantalla y con la pestaña oculta (.is-pausada → animation-play-state). aria-hidden.
     Con html.still: barras quietas en alturas fijas. Idempotente (se puede volver a aplicar). */
  M.register('equalizer-bars', {}, function (el) {
    if (!el.children.length) {
      var n = clamp(parseInt(el.dataset.barras, 10) || 12, 4, 32);
      for (var i = 0; i < n; i++) { var b = document.createElement('i'); b.style.setProperty('--k', i); b.style.setProperty('--h', (0.25 + ((i * 37) % 60) / 100).toFixed(2)); el.appendChild(b); }
    }
    el.setAttribute('aria-hidden', 'true');
    if (el._eq) return; el._eq = true;
    if (ready) pausable(el);
  }, true);

  /* ================== M115 spotlight-iris-page-transition [EXTENSIÓN] · transición ==================
     Motion.iris(pintar, x, y): un disco coral nace en el punto del clic (o el centro) y cubre la pantalla
     con clip-path: circle() (0,36 s, curva de entrada); con la pantalla tapada se ejecuta pintar() y se
     pausa la línea de tiempo global de GSAP (los revelados de la vista nueva no empiezan); tras 30 ms el
     disco se abre desde el mismo punto (agujero que crece, clip-path: path(evenodd …), 0,36 s, salida) y
     se elimina la capa: 0 nodos y GSAP reanudado. Total ≈ 0,75 s. Sin escalonado, una sola capa con
     pointer-events: none (no bloquea clics ni teclado). Una navegación nueva en medio completa la
     anterior al instante. No corre en la carga ni en tarjeta→ficha (manda M35). Con html.still: corte. */
  var enCurso = null;
  function circuloLleno(x, y, r) { return 'circle(' + r.toFixed(1) + 'px at ' + x + 'px ' + y + 'px)'; }
  function agujero(x, y, r, w, h) {
    r = Math.max(0.01, r);
    return 'path(evenodd, "M0 0H' + w + 'V' + h + 'H0Z M' + (x - r).toFixed(1) + ' ' + y + 'a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (2 * r).toFixed(1) + ' 0a' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 1 0 ' + (-2 * r).toFixed(1) + ' 0Z")';
  }
  var entra = function (t) { return t * t * t; }, sale = function (t) { return 1 - Math.pow(1 - t, 3); };
  M.iris = function (pintar, x, y) {
    if (enCurso) enCurso();
    if (!ready || !G) { pintar(); return; }
    var w = window.innerWidth, h = window.innerHeight;
    x = x == null ? w / 2 : clamp(x, 0, w); y = y == null ? h / 2 : clamp(y, 0, h);
    var R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 2;
    var capa = document.createElement('div');
    capa.className = 'iris'; capa.setAttribute('aria-hidden', 'true');
    capa.style.clipPath = circuloLleno(x, y, 0);
    document.body.appendChild(capa);
    var raf = 0, pintado = false, terminado = false, pausado = false, t0 = performance.now();
    var DUR = 360 * escala(), PAUSA = 30 * escala();
    function pinta() {
      if (pintado) return; pintado = true;
      pintar();
      if (!G.globalTimeline.paused()) { G.globalTimeline.pause(); pausado = true; }
    }
    function limpiar() {
      if (terminado) return; terminado = true;
      cancelAnimationFrame(raf); capa.remove();
      if (pausado) G.globalTimeline.resume();
      enCurso = null;
      document.documentElement.dataset.irisMs = Math.round(performance.now() - t0);
    }
    function paso(now) {
      var t = now - t0;
      if (t < DUR) capa.style.clipPath = circuloLleno(x, y, R * entra(t / DUR));
      else if (t < DUR + PAUSA) { capa.style.clipPath = 'none'; pinta(); }
      else if (t < 2 * DUR + PAUSA) { pinta(); capa.style.clipPath = agujero(x, y, R * sale((t - DUR - PAUSA) / DUR), w, h); }
      else { pinta(); limpiar(); return; }
      raf = requestAnimationFrame(paso);
    }
    enCurso = function () { pinta(); limpiar(); };
    raf = requestAnimationFrame(paso);
  };
  M.register('spotlight-iris-page-transition', {}, function () {}, true);

  /* ================== M116 grain-glow-bounded [EXTENSIÓN] · derivado de M91 ==================
     Igual que M91 grain-gradient-cursor-bg (degradado y grano en CSS estático; brillo tenue que sigue al
     cursor con quickTo 1,4 s power3.out), con tres cambios para una SPA: el brillo [.fondo-brillo] solo
     escucha el puntero mientras el elemento está en pantalla y la pestaña visible, la escucha se quita al
     cambiar de vista (M91 deja el listener vivo en cada visita) y las coordenadas son relativas al
     elemento. Solo con puntero fino. Con html.still: brillo quieto en su sitio del CSS. */
  M.register('grain-glow-bounded', {}, function (el) {
    var b = $('.fondo-brillo', el);
    if (!b || !ready || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var qx = G.quickTo(b, 'x', { duration: 1.4, ease: 'power3.out' }), qy = G.quickTo(b, 'y', { duration: 1.4, ease: 'power3.out' });
    var r = el.getBoundingClientRect();
    G.set(b, { x: r.width * 0.78, y: r.height * 0.3 });
    var activo = false, visible = false;
    function mover(e) { var q = el.getBoundingClientRect(); qx(e.clientX - q.left); qy(e.clientY - q.top); }
    function act() {
      var debe = visible && !document.hidden;
      if (debe && !activo) window.addEventListener('pointermove', mover, { passive: true });
      if (!debe && activo) window.removeEventListener('pointermove', mover);
      activo = debe; el.dataset.brillo = activo ? 'on' : 'off';
    }
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; act(); });
    io.observe(el);
    document.addEventListener('visibilitychange', act);
    M.onCleanup(function () { visible = false; act(); io.disconnect(); document.removeEventListener('visibilitychange', act); });
  }, true);

  /* ================== M117 hour-scan-reveal [EXTENSIÓN] · revelado ==================
     En la rejilla del programa (escenario × hora): al mostrar un día, una línea vertical [.pg-scan]
     recorre las horas de izquierda a derecha (0,7 s, lineal) y cada bloque [.pg-set] aparece con
     clip-path inset (0,35 s) justo cuando la línea pasa por su hora de inicio (--ini, fracción 0–1 del
     horario). En móvil (lista, sin línea visible) los bloques aparecen en orden, 0,05 s entre ellos.
     Motion.barrido(panel) lo repite al cambiar de pestaña. Revelado: queda revelado; sin bucles.
     Con html.still: bloques visibles, línea oculta. */
  M.barrido = function (panel) {
    if (!ready || !panel) return;
    var sets = $$('.pg-set', panel), linea = $('.pg-scan', panel);
    var conLinea = linea && getComputedStyle(linea).display !== 'none';
    G.killTweensOf(sets); if (linea) G.killTweensOf(linea);
    if (conLinea) {
      var pista = linea.parentNode, W = pista.getBoundingClientRect().width;
      G.fromTo(linea, { x: 0, opacity: 1 }, { x: W, duration: 0.7, ease: 'none', onComplete: function () { G.to(linea, { opacity: 0, duration: 0.2 }); } });
    }
    sets.forEach(function (s, i) {
      var ini = parseFloat(getComputedStyle(s).getPropertyValue('--ini')) || 0;
      G.fromTo(s, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, ease: 'power2.out', delay: conLinea ? ini * 0.7 : i * 0.05, clearProps: 'clipPath' });
    });
  };
  M.register('hour-scan-reveal', {}, function (el) {
    var panel = $('[role="tabpanel"]:not([hidden])', el);
    M.when(el, { trigger: 'view', start: 'top 85%', delay: 0 }, function () { M.barrido(panel); });
  });
  /* ================== M118 radio-dial-tune-in [EXTENSIÓN] · carga ==================
     «Sintonía»: se entra al festival sintonizando una radio. Una sola línea de tiempo de 3,6 s sobre azul noche
     (Motion.sintonia.tl; las pruebas hacen tl.pause().seek(t)). Solo transform, opacity, filter y clip-path.
       0,00–0,35  aparecen la banda y el marco del visor (opacidad), la aguja coral (scaleY 0 → 1) y la lectura «88.0 MHz».
       0,35–2,25  la banda se desliza (x, power1.out: rápida al principio y frenando) de 88 a 101,85; la lectura
                  sigue la posición real de la aguja. Al pasar por cada emisora (frecuencias en interfaz.json;
                  su hora sale de invertir la curva) el visor se abre de rendija a ventana (clip-path polygon,
                  0,05 s), muestra la foto duotono del artista con temblor horizontal ±6 px, grano que salta
                  (3 posiciones) y su nombre con scramble (M04); se cierra a los 0,22 s. ≤ 3 aperturas por segundo.
       2,25–2,75  la banda se engancha en 101,7 (back.out(3), 0,3 s), la aguja late (scaleY 1 → 1,35 → 1), el
                  visor se abre a sangre con la foto final y salen tres ondas coral (scale 0,2 → 2,6, opacidad
                  0,6 → 0, escalonadas 0,11 s).
       2,55–3,05  la insignia cae con «estampa»: scale 1,35 → 1, giro −5° → 0, back.out(1.6), y su sombra rebota.
       3,05–3,60  se apagan banda, lectura y botón; el visor se encoge (clip-path) hasta el polígono real de la
                  foto del cartel mientras la foto a sangre funde con una copia colocada sobre la del cartel; la
                  insignia viaja a la posición y tamaño de la del <h1> (medidos al empezar el tramo); la capa se
                  apaga en 0,15 s y desaparece (0 nodos). Si no se puede medir, fundido corto, nunca un salto.
     Saltar (botón, Esc, Enter, Espacio o clic en el fondo): op.antes(true) deja la portada en su estado final y
     la capa se apaga en 0,2 s. Arrastrar la banda (pointer, touch-action:none solo en la banda) pausa la
     línea de tiempo; al soltar, la banda vuelve a su sitio en 0,35 s y la línea de tiempo sigue.
     Motion.sintonia.run(capa, { antes(rapido), despues(rapido) }) · .tl · .aperturas [{ini, fin}] · .finalIni
     · .ultimo ('alineado' | 'fundido') · .saltar(). La decide main.js (solo #/, una vez por sesión, ?intro=1). */
  M.sintonia = { tl: null, aperturas: [], finalIni: 0, ultimo: null, activo: false, saltar: function () {} };
  M.sintonia.run = function (root, op) {
    op = op || {};
    var S = M.sintonia;
    var W = window.innerWidth, H = window.innerHeight, cx = W / 2, movil = W < 900;
    var banda = $('.sin-banda', root), dial = $('.sin-dial', root), aguja = $('.sin-aguja', root), visor = $('.sin-visor', root);
    var fotos = $$('.sin-foto[data-i]', root), final = $('.sin-final', root), destino = $('.sin-destino', root), ruido = $('.sin-ruido', root);
    var marco = $('.sin-marco', root), ondas = $$('.sin-ondas i', root), sello = $('.sin-sello', root), sombra = $('.sin-sombra', root);
    var nombre = $('.sin-nombre', root), lectura = $('.sin-lectura', root), lect = $('.sin-lect', root), boton = $('.sin-saltar', root);
    var desde = M.num(root.dataset.desde, 86);
    var P = parseFloat(getComputedStyle(banda).getPropertyValue('--p')) || 140;
    var fFin = M.num(final.dataset.freq, 101.7), fPaso = fFin + 0.15;
    /* geometría: visor centrado arriba, banda debajo, lectura y botón al pie */
    var vw = movil ? 0.70 * W : 0.38 * W, vh = movil ? 0.50 * H : 0.58 * H;
    var arriba = movil ? Math.max(24, 0.08 * H) : 0.07 * H, vy = arriba + vh / 2;
    var selloW = Math.min(vw * (movil ? 0.8 : 0.74), vh * 0.74);
    var ratio = (+sello.getAttribute('height') / +sello.getAttribute('width')) || 1.045, selloH = selloW * ratio;
    root.style.setProperty('--vl', (cx - vw / 2) + 'px'); root.style.setProperty('--vt', (vy - vh / 2) + 'px'); root.style.setProperty('--vw', vw + 'px'); root.style.setProperty('--vh', vh + 'px');
    root.style.setProperty('--vx', cx + 'px'); root.style.setProperty('--vy', vy + 'px');
    root.style.setProperty('--dial', (arriba + vh + (movil ? 28 : 34)) + 'px'); root.style.setProperty('--sello', selloW + 'px');
    var poly = function (p) { return 'polygon(' + p.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(', ') + ')'; };
    var L = cx - vw / 2, R = cx + vw / 2, T0 = vy - vh / 2, B = vy + vh / 2;
    var RENDIJA = poly([[L, vy - 1], [R, vy - 1], [R, vy + 1], [L, vy + 1]]);
    var VENTANA = poly([[L, T0], [R, T0], [R, B], [L, B]]);
    var LLENO = poly([[0, 0], [W, 0], [W, H], [0, H]]);
    var xDe = function (f) { return cx - (f - desde) * P; };
    var plantilla = lectura.dataset.plantilla || '{freq}', ultimoTxt = '';
    function leer() {
      var t = plantilla.replace('{freq}', (desde + (cx - G.getProperty(banda, 'x')) / P).toFixed(1));
      if (t !== ultimoTxt) { ultimoTxt = t; lectura.textContent = t; }
    }
    function nombrar(txt) {
      nombre._scr = null; nombre.textContent = txt;
      if (txt && !hecho) M.scramble(nombre, 0.32);
    }
    /* destino del traspaso: rectángulos reales del cartel, medidos al empezar el tramo (el usuario pudo hacer scroll) */
    var dest = null;
    function medir() {
      var c = document.querySelector('.cartel'), fs = c && c.querySelector('.cb-foto'), im = fs && fs.querySelector('img'), se = c && c.querySelector('.cartel-sello');
      if (!fs || !im || !se) return null;
      var rf = fs.getBoundingClientRect(), ri = im.getBoundingClientRect(), rs = se.getBoundingClientRect();
      if (rf.width < 10 || rs.width < 10 || rf.bottom < 0 || rf.top > H || rs.bottom < 0) return null;
      var pts = [[0, 0], [100, 0], [100, 100], [0, 100]];
      var m = getComputedStyle(fs).clipPath.match(/polygon\((.*)\)/);
      if (m) { var p = m[1].split(',').map(function (s) { return s.trim().split(/\s+/).map(parseFloat); }); if (p.length === 4 && p.every(function (q) { return q.length === 2; })) pts = p; }
      return { foto: poly(pts.map(function (q) { return [rf.left + q[0] / 100 * rf.width, rf.top + q[1] / 100 * rf.height]; })),
        img: ri, pos: getComputedStyle(im).objectPosition,
        sx: rs.left + rs.width / 2 - selloW / 2, sy: rs.top + rs.height / 2 - selloH / 2, s: rs.width / selloW };
    }
    function prepararDestino() {
      dest = medir(); S.ultimo = dest ? 'alineado' : 'fundido';
      if (!dest) return;
      destino.style.left = dest.img.left + 'px'; destino.style.top = dest.img.top + 'px';
      destino.style.width = dest.img.width + 'px'; destino.style.height = dest.img.height + 'px';
      var di = destino.querySelector('img'); if (di) di.style.objectPosition = dest.pos;
    }

    var hecho = false;
    var tl = G.timeline({ paused: true, onUpdate: leer, onComplete: function () { terminar(false); } });
    S.tl = tl; S.aperturas = []; S.activo = true; S.ultimo = null;
    G.set(banda, { x: xDe(88) });
    G.set(visor, { clipPath: RENDIJA, x: 0 });
    G.set([dial, lect], { opacity: 0 });
    G.set(aguja, { scaleY: 0 });
    G.set(sello, { x: cx - selloW / 2, y: vy - selloH / 2, scale: 1.35, rotation: -5, opacity: 0, transformOrigin: '50% 50%' });
    G.set(sombra, { x: cx - selloW / 2, y: vy + selloH * 0.42, opacity: 0, scaleX: 1.5, transformOrigin: '50% 50%' });
    G.set(fotos.concat([final, destino]), { autoAlpha: 0 });

    /* 0–0,35 · aparece el dial */
    tl.to([dial, marco], { opacity: 1, duration: 0.3, ease: 'power1.out' }, 0.05)
      .to(aguja, { scaleY: 1, duration: 0.3, ease: 'power3.out' }, 0.1)
      .to(lect, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0.15);
    /* 0,35–2,55 · barrido y enganche */
    tl.to(banda, { x: xDe(fPaso), duration: 1.9, ease: 'power1.out' }, 0.35)
      .to(banda, { x: xDe(fFin), duration: 0.3, ease: 'back.out(3)' }, 2.25);
    /* emisoras: hora de paso = inversa de power1.out (cuadrática): q = 1 − (1 − p)² */
    var tPaso = function (f) { var q = clamp((f - 88) / (fPaso - 88), 0, 1); return 0.35 + 1.9 * (1 - Math.sqrt(1 - q)); };
    var SALTOS = [[-38, 22], [27, -31], [-12, -44], [41, 9], [-29, 36], [16, -18]];
    fotos.forEach(function (fo, i) {
      var s = tPaso(+fo.dataset.freq) - 0.09, e = s + 0.22;
      S.aperturas.push({ ini: +s.toFixed(3), fin: +e.toFixed(3) });
      var a = SALTOS[i % SALTOS.length], b = SALTOS[(i + 2) % SALTOS.length], c = SALTOS[(i + 4) % SALTOS.length];
      tl.set(fo, { autoAlpha: 1 }, s)
        .set(ruido, { opacity: 0.1, x: a[0], y: a[1] }, s)
        .fromTo(visor, { clipPath: RENDIJA }, { clipPath: VENTANA, duration: 0.05, ease: 'power2.out', immediateRender: false }, s)
        .to(visor, { keyframes: { x: [0, -6, 6, -4, 4, 0] }, duration: 0.2, ease: 'none' }, s)
        .set(ruido, { x: b[0], y: b[1] }, s + 0.06)
        .set(ruido, { x: c[0], y: c[1] }, s + 0.12)
        .call(nombrar, [fo.dataset.nombre], s)
        .to(visor, { clipPath: RENDIJA, duration: 0.05, ease: 'power2.in' }, e - 0.05)
        .set(fo, { autoAlpha: 0 }, e)
        .set(ruido, { opacity: 0 }, e)
        .call(nombrar, [''], e + 0.05);
    });
    /* 2,25–2,75 · foto final a sangre, aguja que late, ondas */
    S.finalIni = 2.25;
    tl.set(final, { autoAlpha: 1 }, 2.25)
      .fromTo(visor, { clipPath: RENDIJA }, { clipPath: VENTANA, duration: 0.1, ease: 'power2.out', immediateRender: false }, 2.25)
      .to(visor, { clipPath: LLENO, duration: 0.4, ease: 'power3.inOut' }, 2.35)
      .to(marco, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 2.35)
      .call(nombrar, [final.dataset.nombre], 2.3)
      .to(aguja, { keyframes: { scaleY: [1, 1.35, 1] }, duration: 0.3, ease: 'power1.inOut' }, 2.3);
    ondas.forEach(function (o, i) {
      tl.fromTo(o, { scale: 0.2, opacity: 0.6 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: 'power2.out', immediateRender: false }, 2.4 + i * 0.11);
    });
    /* 2,55–3,05 · estampa de la insignia */
    tl.to(sello, { opacity: 1, duration: 0.12, ease: 'none' }, 2.55)
      .to(sello, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.6)' }, 2.55)
      .to(sombra, { opacity: 0.9, scaleX: 0.9, duration: 0.25, ease: 'power2.in' }, 2.55)
      .to(sombra, { opacity: 0.7, scaleX: 1, duration: 0.25, ease: 'power2.out' }, 2.8);
    /* 3,05–3,60 · traspaso al cartel */
    tl.call(prepararDestino, null, 3.04)
      .to([dial, aguja, nombre, lect, boton], { opacity: 0, duration: 0.2, ease: 'power1.out' }, 3.05)
      .to(sombra, { opacity: 0, duration: 0.15, ease: 'power1.out' }, 3.05)
      .set(destino, { autoAlpha: function () { return dest ? 1 : 0; } }, 3.05)
      .to(final, { opacity: function () { return dest ? 0 : 1; }, duration: 0.35, ease: 'power1.inOut' }, 3.05)
      .to(visor, { clipPath: function () { return dest ? dest.foto : LLENO; }, duration: 0.4, ease: 'power3.inOut' }, 3.05)
      .to(sello, { x: function () { return dest ? dest.sx : cx - selloW / 2; }, y: function () { return dest ? dest.sy : vy - selloH / 2; },
        scale: function () { return dest ? dest.s : 1; }, duration: 0.4, ease: 'power3.inOut' }, 3.05)
      .to(root, { opacity: 0, duration: 0.15, ease: 'none' }, 3.45);

    /* ---- arrastrar la banda ---- */
    var arr = null, vuelta = null;
    function bandaEn(t) {
      if (t <= 0.35) return xDe(88);
      if (t >= 2.25) return xDe(fFin);
      var p = (t - 0.35) / 1.9; return xDe(88 + (fPaso - 88) * (1 - (1 - p) * (1 - p)));
    }
    function abajo(e) {
      if (hecho || arr || tl.time() >= 2.15) return;
      arr = { id: e.pointerId, x0: e.clientX, b0: G.getProperty(banda, 'x') };
      tl.pause(); if (vuelta) { vuelta.kill(); vuelta = null; }
      try { dial.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
      dial.classList.add('is-arrastre');
    }
    function mover(e) {
      if (!arr || e.pointerId !== arr.id) return;
      G.set(banda, { x: clamp(arr.b0 + e.clientX - arr.x0, xDe(108), xDe(88)) }); leer();
    }
    function soltar() {
      if (!arr) return;
      arr = null; dial.classList.remove('is-arrastre');
      if (hecho) return;
      vuelta = G.to(banda, { x: bandaEn(tl.time()), duration: 0.35, ease: 'power2.out', onUpdate: leer, onComplete: function () { vuelta = null; if (!hecho) tl.resume(); } });
    }
    dial.addEventListener('pointerdown', abajo);
    dial.addEventListener('pointermove', mover);
    dial.addEventListener('pointerup', soltar);
    dial.addEventListener('pointercancel', soltar);
    dial.addEventListener('lostpointercapture', soltar);

    /* ---- saltar ---- */
    function tecla(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.stopPropagation(); terminar(true); }
    }
    var ancho0 = W;
    function alRedimensionar() { if (Math.abs(window.innerWidth - ancho0) > 40) terminar(true); }
    function terminar(rapido) {
      if (hecho) return; hecho = true;
      document.removeEventListener('keydown', tecla, true);
      window.removeEventListener('resize', alRedimensionar);
      tl.pause();
      if (op.antes) op.antes(rapido);
      var cerrada = false;
      var fin = function () { if (cerrada) return; cerrada = true; if (root.parentNode) root.remove(); S.activo = false; if (op.despues) op.despues(rapido); };
      if (rapido) {
        G.to(root, { opacity: 0, duration: 0.2, ease: 'power1.out', onComplete: fin });
        setTimeout(fin, 320); /* respaldo si el reloj de GSAP está detenido (pestaña oculta, reloj simulado) */
      } else fin();
    }
    S.saltar = function () { terminar(true); };
    boton.addEventListener('click', function (e) { e.stopPropagation(); terminar(true); });
    root.addEventListener('click', function (e) { if (!e.target.closest('.sin-dial, .sin-saltar')) terminar(true); });
    document.addEventListener('keydown', tecla, true);
    window.addEventListener('resize', alRedimensionar);
    boton.focus({ preventScroll: true });
    leer();
    tl.play(0);
    return tl;
  };
  M.register('radio-dial-tune-in', {}, function () {}, true);

  /* ================== M119 portrait-swap-safe [EXTENSIÓN] · estado · derivado de M25 ==================
     Igual que M25 portrait-card-swap (tarjeta vertical con varias .pc-img que cambia cuando M26 emite
     motion:active), pero seguro ante cambios rápidos: un solo índice activo; en cada cambio mata todos los
     tweens de las imágenes (gsap.killTweensOf), fija las demás a autoAlpha 0 al instante y solo la entrante
     funde opacity 0 → 1 y scale 1,04 → 1 (≤ 0,3 s, power2.out). M25 lanzaba un fundido de salida y otro de
     entrada sin matar los anteriores: con scroll rápido competían sobre la misma foto y se quedaban varias
     visibles (medido en la v1: 13 de 17 a los 800 ms). Al volver a aplicarse (filtros: M26/M102 lo rehacen)
     quita el oyente anterior; en cleanup, oyente y tweens fuera. Con html.still no se aplica (el CSS muestra
     solo la primera). */
  M.register('portrait-swap-safe', { duration: 0.3 }, function (el, o) {
    var imgs = $$('.pc-img', el);
    var host = el.closest(el.dataset.sync || 'section') || document;
    if (el._swap) { el._swap.host.removeEventListener('motion:active', el._swap.fn); G.killTweensOf(el._swap.imgs); el._swap = null; }
    if (!imgs.length) return;
    var cur = 0, dur = Math.min(o.duration, 0.3);
    G.killTweensOf(imgs);
    G.set(imgs, { autoAlpha: 0, scale: 1 });
    G.set(imgs[0], { autoAlpha: 1 });
    function on(e) {
      var d = e.detail || {}, n = clamp(Math.floor((d.index || 0) * imgs.length / Math.max(1, d.total || 1)), 0, imgs.length - 1);
      if (n === cur) return;
      cur = n;
      G.killTweensOf(imgs);
      for (var i = 0; i < imgs.length; i++) if (i !== n) G.set(imgs[i], { autoAlpha: 0, scale: 1 });
      G.set(imgs[n], { visibility: 'visible' });
      G.fromTo(imgs[n], { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: dur, ease: 'power2.out' });
    }
    host.addEventListener('motion:active', on);
    el._swap = { host: host, fn: on, imgs: imgs };
    M.onCleanup(function () { host.removeEventListener('motion:active', on); G.killTweensOf(imgs); if (el._swap && el._swap.fn === on) el._swap = null; });
  });
})();
