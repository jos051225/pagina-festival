/* ==========================================================
   Festival Pacífico · vistas (HTML de cada página). Sin prosa: todo texto sale de T() (content/*.json)
   o de los datos (artistas, programa, entradas, recinto, info).
   Cada vista devuelve { html, titulo, nav }. Los motions se declaran con data-motion y los
   aplica el router (main.js) tras pintar.
   ========================================================== */
(function () {
  'use strict';
  var D = window.MAREA, T = window.T, E = window.ESTADO, U = E.util;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var titulo = function (k) { return T('ui.meta.pagina', { pagina: T(k) }); };
  var escritorio = function () { return window.matchMedia('(min-width: 900px)').matches; };
  var DIAS = D.programa.dias, ESCS = D.programa.escenarios;

  /* ---------- imágenes (srcset desde el manifiesto; en el archivo único, desde MAREA_EMBED) ---------- */
  function srcDe(id, w) { var e = window.MAREA_EMBED; return e ? e[id + '-' + w] : 'imagenes/' + id + '-' + w + '.webp'; }
  function foto(id, o) {
    o = o || {};
    var m = D.img[id]; if (!m) return '';
    var emb = window.MAREA_EMBED;
    var ws = Object.keys(m.anchos).map(Number).sort(function (a, b) { return a - b; }).filter(function (w) { return !emb || emb[id + '-' + w]; });
    var a = m.anchos[ws[0]];
    var srcset = ws.map(function (w) { return srcDe(id, w) + ' ' + m.anchos[w].w + 'w'; }).join(', ');
    return '<img' + (o.cls ? ' class="' + o.cls + '"' : '') + ' src="' + srcDe(id, ws[0]) + '" srcset="' + srcset + '" sizes="' + (o.sizes || '100vw') + '" width="' + a.w + '" height="' + a.h + '" alt="' + esc(o.alt || '') + '"' +
      (o.eager ? '' : ' loading="lazy"') + ' decoding="async"' + (o.pos ? ' style="object-position:' + o.pos + '"' : '') + (o.extra || '') + '>';
  }
  var SVG_COR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';
  var SVG_X = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var SVG_FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function corazon(a, cls) {
    var on = E.agenda.tiene(a.id);
    return '<button type="button" class="cor' + (cls ? ' ' + cls : '') + '" data-cor="' + a.id + '" aria-pressed="' + on + '" aria-label="' + esc(T(on ? 'ui.agenda.corazonQuitar' : 'ui.agenda.corazonAnadir', { nombre: a.nombre })) + '">' + SVG_COR + '</button>';
  }
  function duo(a, o) {
    o = o || {};
    return '<div class="duo duo-' + a.dia + (o.cls ? ' ' + o.cls : '') + '">' + foto(a.foto, { alt: o.alt === false ? '' : a.alt, sizes: o.sizes || '(min-width: 900px) 30vw, 50vw', pos: a.posicion, cls: o.imgCls, eager: o.eager }) + '</div>';
  }
  var ficticio = function () { return '<p class="tag-ficticio">' + esc(T('ui.comun.ficticios')) + '</p>'; };
  function cabecera(clave, extra) {
    return '<header class="pag-cab"><h1 class="pag-h1" data-motion="mask-rise-lines">' + esc(T(clave + '.h1')) + '</h1>' +
      '<p class="pag-intro" data-motion="word-blur-reveal">' + esc(T(clave + '.intro')) + '</p>' + (extra || '') + '</header>';
  }
  var metaArtista = function (a) { return esc(U.horario(a)) + ' · ' + esc(U.escenario(a.escenario).corto); };

  /* Tarjeta de artista (portada, line-up móvil): foto con duotono del día, enlace con M35 y corazón aparte */
  function tarjeta(a, o) {
    o = o || {};
    var H = o.h || 'h3';
    return '<article class="ta dia-' + a.dia + '">' +
      '<a class="ta-link" href="#/lineup/' + a.id + '" data-motion="card-to-detail-expand" data-slug="' + a.id + '">' +
      duo(a, { cls: 'ta-media', sizes: o.sizes, alt: false }) +
      '<span class="ta-txt"><span class="ta-dia">' + metaArtista(a) + '</span><' + H + ' class="ta-nombre">' + esc(a.nombre) + '</' + H + '>' +
      '<span class="ta-meta">' + esc(a.genero) + (a.cabeza ? ' · ' + esc(T('ui.comun.cabeza')) : '') + '</span></span></a>' +
      corazon(a, 'ta-cor') + '</article>';
  }

  /* ======================= INICIO ======================= */
  function inicio() {
    var C = T.get('tx.inicio.cartel'), m = D.marca;
    var cabezas = D.artistas.filter(function (a) { return a.cabeza; }).sort(U.orden);
    var nombres = D.artistas.slice().sort(U.orden).map(function (a) { return '<li>' + esc(a.nombre) + '</li>'; }).join('');
    var cuenta =
      '<div class="cuenta" data-motion="digit-roll-countdown" data-objetivo="' + m.apertura + '" data-fin="' + m.fin + '" data-plantilla="' + esc(T('ui.cuenta.accesible')) + '"' +
      ' data-en-curso="' + esc(T('ui.cuenta.enCurso')) + '" data-en-curso-pie="' + esc(T('ui.cuenta.enCursoPie')) + '" data-terminado="' + esc(T('ui.cuenta.terminado')) + '" data-terminado-pie="' + esc(T('ui.cuenta.terminadoPie')) + '">' +
      '<p class="cuenta-antes" data-cuenta-antes>' + esc(T('ui.cuenta.antes')) + '</p>' +
      '<div class="cuenta-num" aria-hidden="true">' + ['dias', 'horas', 'min', 'seg'].map(function (u, i) {
        return '<span class="cu-g" data-u="' + 'dhms'[i] + '"><span class="cu-ds"></span><span class="cu-l" data-uno="' + esc(T('ui.cuenta.' + u, { n: 1 })) + '" data-otros="' + esc(T('ui.cuenta.' + u, { n: 2 })) + '">' + esc(T('ui.cuenta.' + u, { n: 2 })) + '</span></span>';
      }).join('') + '</div>' +
      '<p class="cuenta-pie" data-cuenta-pie>' + esc(T('ui.cuenta.pie')) + '</p>' +
      '<time class="sr-only" datetime="' + m.apertura + '" data-cuenta-txt aria-live="polite"></time></div>';

    var html =
      '<div class="view view-inicio">' +
      /* --- cartel (M110 + M116, M06, M20, M111). El <h1> es la insignia (alt con el nombre completo); el gran
             texto display son las fechas. Orden del DOM = orden visual: sello, fechas, días, foto, lugar, cuenta --- */
      '<section class="cartel" data-theme="dark" data-motion="poster-assemble grain-glow-bounded">' +
      '<div class="fondo-brillo" aria-hidden="true"></div>' +
      '<div class="cartel-grid">' +
      '<div class="cb cb-sello">' +
      '<h1 class="cartel-h1">' + foto('logo-pacifico', { alt: m.logoAlt, cls: 'cartel-sello', sizes: '(min-width: 900px) min(38vw, 560px), min(80vw, 360px)', eager: true, extra: ' data-pa="sello" fetchpriority="high"' }) + '</h1>' +
      '</div>' +
      '<div class="cb cb-fechas" data-pa="bloque" data-pa-desde="arriba">' +
      '<p class="cartel-ceja" data-pa="texto">' + esc(C.ceja) + '</p>' +
      '<p class="cartel-fechas"><span class="cartel-dd" data-pa="nombre"><span class="skew" data-motion="scroll-velocity-skew">' + esc(C.fechas) + '</span></span></p>' +
      '</div>' +
      '<ul class="cb cb-dias" data-pa="bloque" data-pa-desde="der">' + C.dias.map(function (d) { return '<li class="dia-tira dia-tira-' + d.dia + '" data-pa="texto">' + esc(d.texto) + '</li>'; }).join('') + '</ul>' +
      '<figure class="cb cb-foto" data-pa="foto" data-pa-inicio="polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)">' +
      '<div class="cartel-foto-in" data-motion="parallax-depth" data-speed="0.94">' + foto(C.foto, { alt: C.alt, sizes: '(min-width: 900px) 36vw, 100vw', eager: true, extra: ' data-motion="hero-zoom-settle" data-nav=".hdr-nav a, .hdr-acc > *"' }) + '</div>' +
      '<span class="textura" aria-hidden="true"></span></figure>' +
      '<div class="cb cb-lugar" data-pa="bloque" data-pa-desde="abajo">' +
      '<p class="cartel-lema" data-pa="texto">' + esc(C.lema) + '</p>' +
      '<p class="cartel-lugar" data-pa="texto">' + esc(C.lugar) + ' <small>' + esc(C.lugarNota) + '</small></p>' +
      '<p class="cartel-cta" data-pa="texto"><a class="btn btn-noche" href="#/entradas" data-motion="corner-ticks-button">' + esc(C.cta) + '</a><a class="btn btn-linea-noche" href="#/lineup">' + esc(C.cta2) + '</a></p>' +
      '</div>' +
      '<div class="cb cb-cuenta" data-pa="bloque" data-pa-desde="der">' + cuenta + '</div>' +
      '</div></section>' +
      /* --- marquesina (M111 + M96) --- */
      '<section class="marq-sec" data-theme="light" aria-label="' + esc(T('tx.inicio.marquesinaAria')) + '">' +
      '<div class="marq" data-motion="scroll-velocity-skew pixel-marquee"><div class="marq-pista"><ul class="marq-lista">' + nombres + '</ul><ul class="marq-lista" aria-hidden="true">' + nombres + '</ul></div></div></section>' +
      /* --- manifiesto (M27 + M17) --- */
      '<section class="mani" data-theme="light" data-motion="section-handoff"><div class="handoff-inner envoltura">' +
      '<p class="ceja">' + esc(T('tx.inicio.manifiesto.ceja')) + '</p><p class="mani-txt" data-motion="scrub-text-fill">' + esc(T('tx.inicio.manifiesto.texto')) + '</p></div></section>' +
      /* --- cabezas de cartel (M08) --- */
      '<section class="cab" data-theme="dark"><div class="envoltura">' +
      '<div class="sec-cab-fila"><header class="sec-cab"><p class="ceja">' + esc(T('tx.inicio.cabezas.ceja')) + '</p><h2 class="sec-h2"><span class="skew" data-motion="scroll-velocity-skew">' + esc(T('tx.inicio.cabezas.titulo')) + '</span></h2>' + ficticio() + '</header>' +
      '<p><a class="btn btn-linea" href="#/lineup" data-motion="corner-ticks-button">' + esc(T('ui.comun.verTodo')) + '</a></p></div>' +
      '<ul class="cab-lista" data-motion="card-stagger-rise" data-offsets="0">' + cabezas.map(function (a) { return '<li>' + tarjeta(a, { sizes: '(min-width: 900px) 30vw, 90vw' }) + '</li>'; }).join('') + '</ul></div></section>' +
      /* --- tres días --- */
      '<section class="dias" data-theme="dark"><div class="envoltura">' +
      '<header class="sec-cab"><p class="ceja">' + esc(T('tx.inicio.dias.ceja')) + '</p><h2 class="sec-h2">' + esc(T('tx.inicio.dias.titulo')) + '</h2></header>' +
      '<ul class="dias-lista" data-motion="card-stagger-rise" data-offsets="0">' + DIAS.map(function (d) {
        var cab = D.artistas.filter(function (a) { return a.dia === d.id && a.cabeza; })[0];
        return '<li><a class="dia-b dia-b-' + d.id + '" href="#/programa?dia=' + d.id + '"><span class="dia-b-n">' + esc(d.nombre) + '</span><span class="dia-b-tema">' + esc(d.tema) + '</span>' +
          '<span class="dia-b-frase">' + esc(d.frase) + '</span><span class="dia-b-cab">' + esc(T('ui.comun.cabeza')) + ': ' + esc(cab.nombre) + ' · ' + esc(cab.inicio) + '</span>' + SVG_FLECHA + '</a></li>';
      }).join('') + '</ul></div></section>' +
      /* --- entradas --- */
      '<section class="ent-ini" data-theme="light"><div class="envoltura">' +
      '<div class="sec-cab-fila"><header class="sec-cab"><p class="ceja">' + esc(T('tx.inicio.entradas.ceja')) + '</p><h2 class="sec-h2">' + esc(T('tx.inicio.entradas.titulo')) + '</h2></header>' +
      '<p><a class="btn btn-coral" href="#/entradas" data-motion="corner-ticks-button">' + esc(T('ui.comun.verEntradas')) + '</a></p></div>' +
      '<ul class="ent-ini-lista" data-motion="card-stagger-rise" data-offsets="0">' + D.entradas.pases.map(function (p) {
        return '<li><a class="pase-mini pase-' + p.color + '" href="#/entradas"><span class="pase-mini-n">' + esc(p.nombre) + '</span>' +
          '<span class="pase-mini-p" data-motion="type-scramble">' + esc(U.precio(p.precio)) + '</span><span class="pase-mini-d">' + esc(p.detalle) + '</span><span class="textura" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul>' +
      '<p class="sec-nota">' + esc(T('tx.inicio.entradas.nota')) + '</p></div></section>' +
      /* --- recinto --- */
      '<section class="rec-ini" data-theme="dark"><div class="envoltura rec-ini-grid">' +
      '<figure class="rec-ini-foto">' + foto(T('tx.inicio.recinto.foto'), { alt: T('tx.inicio.recinto.alt'), sizes: '(min-width: 900px) 55vw, 100vw' }) + '</figure>' +
      '<div class="rec-ini-txt"><p class="ceja">' + esc(T('tx.inicio.recinto.ceja')) + '</p><h2 class="sec-h2">' + esc(T('tx.inicio.recinto.titulo')) + '</h2>' +
      '<p>' + esc(T('tx.inicio.recinto.texto')) + '</p><p><a class="btn btn-coral" href="#/recinto">' + esc(T('ui.comun.verRecinto')) + '</a></p></div></div></section>' +
      '</div>';
    return { html: html, titulo: T('ui.meta.titulo'), nav: 'inicio' };
  }

  /* ======================= LINE-UP ======================= */
  function chips(nombre, opciones, etiqueta) {
    return '<div class="filtro"><span class="filtro-t" id="f-' + nombre + '">' + esc(etiqueta) + '</span><div class="chips" role="group" aria-labelledby="f-' + nombre + '">' +
      opciones.map(function (o) { return '<button type="button" class="chip" data-filtro="' + nombre + '" data-v="' + o[0] + '" aria-pressed="false">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>';
  }
  function lineup() {
    var lista = D.artistas.slice().sort(U.orden);
    var esc1 = escritorio();
    var gen = T.get('ui.lineup.generos');
    var html =
      '<div class="view view-lineup"><section class="lu-sec" data-theme="dark"><div class="envoltura">' +
      cabecera('tx.lineup', ficticio()) +
      '<div class="filtros" role="group" aria-label="' + esc(T('ui.lineup.filtrosAria')) + '">' +
      chips('dia', [['', T('ui.lineup.todos')]].concat(DIAS.map(function (d) { return [d.id, d.nombre]; })), T('ui.lineup.dia')) +
      chips('familia', [['', T('ui.lineup.todos')]].concat(Object.keys(gen).map(function (k) { return [k, gen[k]]; })), T('ui.lineup.genero')) +
      chips('escenario', [['', T('ui.lineup.todos')]].concat(ESCS.map(function (e) { return [e.id, e.corto]; })), T('ui.lineup.escenario')) +
      '<div class="filtros-pie"><p class="lu-count" data-lu-count aria-live="polite"></p><button type="button" class="btn-texto" data-limpiar hidden>' + esc(T('ui.lineup.limpiar')) + '</button></div>' +
      '</div></div>' +
      '<div class="lu-cuerpo envoltura' + (esc1 ? ' lu-escritorio' : '') + '">' +
      '<ul class="lu-lista" id="lu-lista" data-motion="filter-reflow-flip' + (esc1 ? ' list-active-highlight" data-range=".lu-cuerpo" data-start="top 50%" data-end="bottom 70%' : '') + '">' +
      lista.map(function (a) {
        return '<li class="cat-slot" data-id="' + a.id + '"><article class="lu-item dia-' + a.dia + '">' +
          '<a class="lu-link" href="#/lineup/' + a.id + '" data-motion="card-to-detail-expand" data-slug="' + a.id + '">' +
          duo(a, { cls: 'lu-media', sizes: '(min-width: 900px) 1px, 50vw', alt: false }) +
          '<span class="lu-nombre">' + esc(a.nombre) + '</span><span class="lu-meta">' + metaArtista(a) + ' · ' + esc(a.genero) + '</span></a>' +
          corazon(a, 'lu-cor') + '</article></li>';
      }).join('') + '</ul>' +
      (esc1 ? '<aside class="lu-retrato" aria-hidden="true"><div class="lu-retrato-in" data-motion="portrait-swap-safe" data-sync=".lu-cuerpo">' + retratos(lista) + '</div>' +
        '<div class="eq" data-motion="equalizer-bars" data-barras="16"></div></aside>' : '') +
      '</div>' +
      '<div class="envoltura lu-vacio" data-lu-vacio hidden><p>' + esc(T('ui.lineup.vacio')) + '</p><button type="button" class="btn btn-coral" data-limpiar>' + esc(T('ui.lineup.limpiar')) + '</button></div>' +
      '</section></div>';
    return { html: html, titulo: titulo('tx.lineup.titulo'), nav: 'lineup' };
  }
  function retratos(lista) {
    /* v2: sin pie de foto (la lista ya dice nombre y horario); la foto la cambia M119 */
    return lista.map(function (a) { return '<div class="pc-img">' + duo(a, { sizes: '420px', alt: false }) + '</div>'; }).join('');
  }

  /* ======================= FICHA DE ARTISTA ======================= */
  function artista(id) {
    var a = U.artista(id);
    if (!a) return noEncontrada();
    var mismoDia = D.artistas.filter(function (x) { return x.dia === a.dia; }).sort(U.orden);
    var k = mismoDia.indexOf(a), prev = mismoDia[k - 1], next = mismoDia[k + 1];
    var on = E.agenda.tiene(a.id), dia = U.dia(a.dia), e = U.escenario(a.escenario);
    var pn = function (x, cls, clave) {
      if (!x) return '<span class="ar-pn-vacio"></span>';
      return '<a class="ar-pn-a ' + cls + '" href="#/lineup/' + x.id + '"><span class="ar-pn-t">' + esc(T(clave)) + '</span><span class="ar-pn-n">' + esc(x.nombre) + '</span><span class="ar-pn-h">' + esc(x.inicio) + ' · ' + esc(U.escenario(x.escenario).corto) + '</span></a>';
    };
    var html =
      '<div class="view view-artista dia-' + a.dia + '"><section class="ar" data-theme="dark"><div class="envoltura">' +
      '<p class="ar-volver"><a href="#/lineup">' + esc(T('ui.artista.volver')) + '</a></p>' +
      '<div class="ar-grid">' +
      '<figure class="ficha-media duo duo-' + a.dia + '">' + foto(a.foto, { alt: a.alt, sizes: '(min-width: 900px) 44vw, 100vw', pos: a.posicion, cls: 'fv', eager: true }) + '</figure>' +
      '<div class="ar-info">' + ficticio() +
      '<h1 class="ar-nombre" data-motion="mask-rise-lines">' + esc(a.nombre) + '</h1>' +
      (a.cabeza ? '<p class="ar-cabeza">' + esc(T('ui.comun.cabeza')) + '</p>' : '') +
      '<dl class="ar-datos"><div><dt>' + esc(T('ui.artista.cuando')) + '</dt><dd>' + esc(dia.largo) + ' · <span data-motion="type-scramble">' + esc(a.inicio + '–' + a.fin) + '</span></dd></div>' +
      '<div><dt>' + esc(T('ui.artista.donde')) + '</dt><dd>' + esc(e.nombre) + ' · ' + esc(e.lugar) + '</dd></div>' +
      '<div><dt>' + esc(T('ui.artista.genero')) + '</dt><dd>' + esc(a.genero) + '</dd></div></dl>' +
      '<p class="ar-desc" data-motion="word-blur-reveal">' + esc(a.descripcion) + '</p>' +
      '<div class="eq eq-ficha" data-motion="equalizer-bars" data-barras="20"></div>' +
      '<p class="ar-acc"><button type="button" class="btn btn-coral ar-agenda" data-cor-btn="' + a.id + '" aria-pressed="' + on + '">' + SVG_COR + '<span>' + esc(T(on ? 'ui.agenda.quitar' : 'ui.agenda.anadir')) + '</span></button></p>' +
      '</div></div>' +
      '<nav class="ar-pn" aria-label="' + esc(T('ui.artista.navAria')) + '">' + pn(prev, 'ar-prev', 'ui.artista.anterior') + pn(next, 'ar-next', 'ui.artista.siguiente') + '</nav>' +
      '</div></section></div>';
    return { html: html, titulo: T('ui.meta.pagina', { pagina: a.nombre }), nav: 'lineup' };
  }

  /* ======================= PROGRAMA ======================= */
  function programa(diaSel) {
    if (!U.dia(diaSel)) diaSel = DIAS[0].id;
    var desde = U.DESDE, hasta = U.minutos(D.programa.horario.hasta, desde); if (hasta <= desde) hasta += 1440;
    var total = hasta - desde, horas = [];
    for (var m = desde; m <= hasta; m += 60) horas.push(m);
    var hh = function (m) { return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':00'; };
    var panel = function (d) {
      return '<div class="pg-panel" role="tabpanel" id="pg-panel-' + d.id + '" aria-labelledby="pg-tab-' + d.id + '"' + (d.id === diaSel ? '' : ' hidden') + '>' +
        '<p class="pg-frase">' + esc(d.frase) + '</p>' +
        '<div class="pg-rejilla" role="group" aria-label="' + esc(T('ui.programa.rejillaAria', { dia: d.nombre })) + '">' +
        '<div class="pg-horas" aria-hidden="true">' + horas.map(function (m) { return '<span style="--x:' + ((m - desde) / total).toFixed(4) + '">' + hh(m) + '</span>'; }).join('') + '</div>' +
        '<div class="pg-scan-zona" aria-hidden="true"><span class="pg-scan"></span></div>' +
        ESCS.map(function (e) {
          var sets = D.artistas.filter(function (a) { return a.dia === d.id && a.escenario === e.id; }).sort(U.orden);
          return '<div class="pg-fila"><h3 class="pg-esc">' + esc(e.nombre) + ' <small>' + esc(e.lugar) + '</small></h3><ul class="pg-pista">' +
            (sets.length ? sets.map(function (a) {
              return '<li class="pg-set dia-' + a.dia + (a.cabeza ? ' is-cabeza' : '') + '" style="--ini:' + ((a._i - desde) / total).toFixed(4) + ';--dur:' + ((a._f - a._i) / total).toFixed(4) + '">' +
                '<a class="pg-link" href="#/lineup/' + a.id + '"><span class="pg-hora">' + esc(a.inicio + '–' + a.fin) + '</span><span class="pg-nombre">' + esc(a.nombre) + '</span></a>' + corazon(a, 'pg-cor') + '</li>';
            }).join('') : '<li class="pg-nada">' + esc(T('ui.programa.nada')) + '</li>') + '</ul></div>';
        }).join('') + '</div></div>';
    };
    var html =
      '<div class="view view-programa"><section class="pg" data-theme="dark"><div class="envoltura">' + cabecera('tx.programa', ficticio()) +
      '<div class="pg-tabs" role="tablist" aria-label="' + esc(T('ui.programa.tabsAria')) + '">' + DIAS.map(function (d) {
        var sel = d.id === diaSel;
        return '<button type="button" role="tab" class="pg-tab pg-tab-' + d.id + '" id="pg-tab-' + d.id + '" aria-controls="pg-panel-' + d.id + '" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '" data-dia="' + d.id + '">' +
          '<span class="pg-tab-c">' + esc(d.corto) + '</span><span class="pg-tab-t">' + esc(d.tema) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="pg-cuerpo" data-motion="hour-scan-reveal">' + DIAS.map(panel).join('') + '</div>' +
      '</div></section></div>';
    return { html: html, titulo: titulo('tx.programa.titulo'), nav: 'programa' };
  }

  /* ======================= MI AGENDA ======================= */
  function agenda() {
    var l = E.agenda.lista(), c = E.agenda.cruces(l), n = l.length;
    var cuerpo;
    if (!n) {
      cuerpo = '<div class="ag-vacio"><figure class="ag-vacio-foto">' + foto(T('tx.agenda.vacioFoto'), { alt: T('tx.agenda.vacioAlt'), sizes: '(min-width: 900px) 40vw, 100vw' }) + '</figure>' +
        '<div class="ag-vacio-txt"><h2 class="sec-h2">' + esc(T('tx.agenda.vacioTitulo')) + '</h2><p>' + esc(T('tx.agenda.vacioTexto')) + '</p>' +
        '<p><a class="btn btn-coral ag-cta" href="#/lineup">' + esc(T('tx.agenda.vacioCta')) + '</a></p></div></div>';
    } else {
      var nc = E.agenda.numCruces(l);
      cuerpo = '<p class="ag-resumen"><span>' + esc(T('ui.agenda.contador', { n: n })) + '</span> · <span class="' + (nc ? 'ag-aviso' : '') + '">' + esc(T('ui.agenda.crucesResumen', { n: nc })) + '</span></p>' +
        DIAS.filter(function (d) { return l.some(function (a) { return a.dia === d.id; }); }).map(function (d) {
          return '<h2 class="ag-dia ag-dia-' + d.id + '">' + esc(d.nombre) + ' <small>' + esc(d.tema) + '</small></h2><ol class="ag-lista">' +
            l.filter(function (a) { return a.dia === d.id; }).map(function (a) {
              var e = U.escenario(a.escenario);
              return '<li class="ag-item dia-' + a.dia + (c[a.id].length ? ' has-cruce' : '') + '" data-id="' + a.id + '">' +
                '<a class="ag-foto" href="#/lineup/' + a.id + '" data-motion="card-to-detail-expand" data-slug="' + a.id + '" tabindex="-1" aria-hidden="true">' + duo(a, { sizes: '120px', alt: false }) + '</a>' +
                '<div class="ag-txt"><p class="ag-hora">' + esc(a.inicio + '–' + a.fin) + ' · ' + esc(e.nombre) + '</p><h3 class="ag-nombre"><a href="#/lineup/' + a.id + '">' + esc(a.nombre) + '</a></h3>' +
                c[a.id].map(function (b) { return '<p class="ag-cruce" role="note">' + esc(T('ui.agenda.cruce', { otro: b.nombre, escenario: U.escenario(b.escenario).corto, inicio: b.inicio, fin: b.fin })) + '</p>'; }).join('') +
                '</div>' + corazon(a, 'ag-cor') + '</li>';
            }).join('') + '</ol>';
        }).join('') +
        '<div class="ag-copiar"><p class="ag-previa-t" id="ag-previa-t">' + esc(T('ui.agenda.previa')) + '</p><pre class="ag-texto" data-ag-texto tabindex="0" aria-labelledby="ag-previa-t">' + esc(E.agenda.texto()) + '</pre>' +
        '<p class="ag-botones"><button type="button" class="btn btn-coral" data-ag-copiar data-ok="' + esc(T('ui.agenda.copiado')) + '">' + esc(T('ui.agenda.copiar')) + '</button>' +
        '<button type="button" class="btn btn-linea" data-ag-vaciar>' + esc(T('ui.agenda.vaciar')) + '</button></p></div>';
    }
    var html = '<div class="view view-agenda"><section class="ag" data-theme="dark"><div class="envoltura">' + cabecera('tx.agenda', ficticio()) + cuerpo + '</div></section></div>';
    return { html: html, titulo: titulo('tx.agenda.titulo'), nav: 'agenda' };
  }

  /* ======================= ENTRADAS ======================= */
  function talon(p, extra) {
    var P = E.pedido, n = P.cantidad(p.id);
    return '<article class="talon talon-' + (p.color || 'papel') + (extra ? ' ' + extra.cls : '') + '" data-pase="' + p.id + '">' +
      '<div class="talon-cuerpo">' + (extra ? extra.foto : '') +
      '<p class="talon-ceja">' + esc(T('ui.entradas.talon')) + ' · ' + esc(D.marca.nombre) + ' ' + esc(D.marca.edicion) + '</p>' +
      '<h2 class="talon-nombre">' + esc(p.nombre) + '</h2><p class="talon-detalle">' + esc(p.detalle) + '</p>' +
      (p.incluye ? '<ul class="talon-incluye">' + p.incluye.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<span class="textura" aria-hidden="true"></span></div>' +
      '<div class="talon-stub">' +
      '<p class="talon-precio"><span data-motion="type-scramble">' + esc(U.precio(p.precio)) + '</span>' + (extra ? ' <small>' + esc(T('ui.entradas.porPersona')) + '</small>' : '') + '</p>' +
      '<div class="stepper"><button type="button" class="st-b" data-menos="' + p.id + '" aria-label="' + esc(T('ui.entradas.menos', { nombre: p.nombre })) + '"' + (n ? '' : ' disabled') + '>−</button>' +
      '<output class="st-n" data-cant="' + p.id + '" aria-label="' + esc(T('ui.entradas.cantidadAria', { nombre: p.nombre })) + '">' + n + '</output>' +
      '<button type="button" class="st-b" data-mas="' + p.id + '" aria-label="' + esc(T('ui.entradas.mas', { nombre: p.nombre })) + '"' + (n >= P.max ? ' disabled' : '') + '>+</button></div>' +
      '<button type="button" class="btn btn-noche talon-add" data-add-pase="' + p.id + '"' + (n >= P.max ? ' disabled' : '') + '>' + esc(T('ui.entradas.anadir')) + '</button>' +
      '<p class="talon-en" data-en-pedido="' + p.id + '">' + esc(T('ui.entradas.enPedido', { n: n })) + '</p>' +
      '</div></article>';
  }
  function entradas() {
    var X = D.entradas, cam = X.camping;
    var html =
      '<div class="view view-entradas"><section class="en" data-theme="light"><div class="envoltura">' + cabecera('tx.entradas') +
      '<figure class="en-foto">' + foto(T('tx.entradas.foto'), { alt: T('tx.entradas.fotoAlt'), sizes: '(min-width: 900px) 60vw, 100vw', eager: true }) + '<span class="textura" aria-hidden="true"></span></figure>' +
      '<div class="en-grid"><div class="en-pases" data-motion="ticket-stub-tear">' +
      X.pases.map(function (p) { return talon(p); }).join('') +
      '<h2 class="en-sub">' + esc(T('tx.entradas.campingTitulo')) + '</h2>' +
      talon(cam, { cls: 'talon-camping', foto: '<figure class="talon-foto">' + foto(cam.foto, { alt: cam.alt, sizes: '(min-width: 900px) 30vw, 90vw' }) + '</figure>' }) +
      '</div>' +
      '<aside class="en-resumen"><button type="button" class="en-pedido-btn" data-abrir-pedido aria-haspopup="dialog"><span class="en-pedido-t">' + esc(T('ui.entradas.verPedido')) + '</span>' +
      '<span class="hdr-badge" data-badge-pedido>0</span><span class="en-pedido-total" data-total-mini></span></button>' +
      '<ul class="en-notas">' + T.get('tx.entradas.notas').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></aside>' +
      '</div></div></section></div>';
    return { html: html, titulo: titulo('tx.entradas.titulo'), nav: 'entradas' };
  }

  /* ======================= RECINTO ======================= */
  function plano() {
    var L = function (k) { return esc(T('ui.recinto.' + k)); };
    var palmera = function (x, y, s) { return '<g class="m-palma" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M0 0v-26"/><path d="M0-26c-8-6-16-4-20 2M0-26c8-6 16-4 20 2M0-26c-3-9-10-12-15-11M0-26c3-9 10-12 15-11"/></g>'; };
    var carpa = function (x, y, c) { return '<path class="m-carpa m-' + c + '" d="M' + x + ' ' + y + 'l14-20 14 20z"/>'; };
    var s = '<svg class="plano-svg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
      '<rect class="m-tierra" width="1000" height="620"/>' +
      '<rect class="m-via" width="1000" height="44"/><path class="m-via-linea" d="M430 22H1000"/><text class="m-txt m-txt-claro" x="24" y="30">' + L('via') + '</text>' +
      '<path class="m-hierba" d="M640 60H1000V300C930 310 860 296 790 300 720 304 680 280 640 270Z"/>' +
      '<path class="m-arena" d="M0 360C160 340 320 372 500 356 680 340 840 368 1000 350V520H0Z"/>' +
      '<path class="m-mar" d="M0 520C120 506 240 528 380 516 520 504 660 530 800 514 900 504 960 512 1000 508V620H0Z"/>' +
      '<path class="m-ola" d="M40 560q30-10 60 0t60 0M260 584q30-10 60 0t60 0M520 556q30-10 60 0t60 0M760 582q30-10 60 0t60 0"/>' +
      '<text class="m-txt m-txt-claro" x="40" y="604">' + L('mar') + '</text><text class="m-txt" x="40" y="400">' + L('playa') + '</text>' +
      '<path class="m-sendero" d="M500 44V170M500 170C420 200 300 230 210 248M500 170C560 200 640 240 660 260M500 170V420M500 300C600 330 760 380 850 440M660 260C720 240 780 210 830 190"/>' +
      '<circle class="m-arbol" cx="170" cy="236" r="78"/><circle class="m-arbol2" cx="128" cy="210" r="40"/><circle class="m-arbol2" cx="212" cy="200" r="34"/>' +
      '<rect class="m-tarima" x="138" y="262" width="66" height="26" rx="3"/>' +
      [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect class="m-quiosco" x="' + (300 + i * 24) + '" y="250" width="18" height="20" rx="2"/>'; }).join('') +
      '<rect class="m-mesa" x="300" y="284" width="138" height="8" rx="4"/><rect class="m-mesa" x="300" y="300" width="138" height="8" rx="4"/>' +
      carpa(760, 160, 'coral') + carpa(796, 170, 'ambar') + carpa(832, 150, 'magenta') + carpa(868, 168, 'coral') + carpa(904, 150, 'ambar') + carpa(782, 206, 'magenta') + carpa(818, 214, 'coral') + carpa(856, 204, 'ambar') + carpa(892, 214, 'magenta') +
      '<rect class="m-vip" x="436" y="372" width="128" height="18" rx="3"/>' +
      '<path class="m-escenario" d="M430 400h140l10 40H420z"/><rect class="m-escenario-techo" x="424" y="392" width="152" height="10" rx="2"/>' +
      '<rect class="m-torre" x="836" y="410" width="30" height="44"/><rect class="m-torre" x="840" y="396" width="22" height="14"/>' +
      '<rect class="m-servicio" x="648" y="244" width="26" height="22" rx="4"/><rect class="m-servicio" x="282" y="96" width="26" height="22" rx="4"/><rect class="m-servicio" x="606" y="98" width="26" height="22" rx="4"/>' +
      '<path class="m-puerta" d="M470 44v24h60V44"/>' +
      palmera(40, 352, 1.1) + palmera(92, 340) + palmera(946, 342, 1.2) + palmera(980, 330) + palmera(620, 300, 0.9) + palmera(300, 350, 0.8) +
      '</svg>';
    return s;
  }
  function recinto() {
    var P = D.recinto.puntos, tipos = T.get('ui.recinto.tipos');
    var html =
      '<div class="view view-recinto"><section class="re" data-theme="light"><div class="envoltura">' + cabecera('tx.recinto') +
      '<div class="plano-marco"><div class="plano" data-motion="room-hotspots" role="group" aria-label="' + esc(T('ui.recinto.planoAria', { n: P.length })) + '">' + plano() +
      '<div class="hs-capa">' + P.map(function (p) {
        return '<div class="hs hs-' + p.tipo + '" style="left:' + p.x + '%;top:' + p.y + '%" data-lado="' + p.lado + '" data-v="' + p.v + '" data-punto="' + p.id + '">' +
          '<button type="button" class="hs-btn" aria-expanded="false" aria-controls="hs-c-' + p.id + '" aria-label="' + esc(T('ui.recinto.puntoAria', { nombre: p.nombre })) + '"><span class="hs-anillo"></span><span class="hs-punto"></span></button>' +
          '<div class="hs-card' + (p.foto ? '' : ' sin-foto') + '" id="hs-c-' + p.id + '" role="group" aria-label="' + esc(p.nombre) + '" hidden>' +
          (p.foto ? '<div class="hs-mini">' + foto(p.foto, { alt: p.alt || '', sizes: '96px' }) + '</div>' : '') +
          '<div class="hs-txt"><span class="hs-tipo">' + esc(tipos[p.tipo]) + '</span><strong>' + esc(p.nombre) + '</strong><p>' + esc(p.texto) + '</p></div>' +
          '<button type="button" class="hs-x" aria-label="' + esc(T('ui.recinto.cerrar')) + '">' + SVG_X + '</button></div></div>';
      }).join('') + '</div></div></div>' +
      '<div class="re-leyenda"><h2 class="re-h2">' + esc(T('ui.recinto.leyenda')) + '</h2><ul>' + P.map(function (p) { return '<li class="ley-' + p.tipo + '"><span class="ley-i" aria-hidden="true"></span>' + esc(p.nombre) + ' <small>' + esc(tipos[p.tipo]) + '</small></li>'; }).join('') + '</ul></div>' +
      '<div class="re-camping"><figure class="re-foto">' + foto(D.entradas.camping.foto, { alt: D.entradas.camping.alt, sizes: '(min-width: 900px) 45vw, 100vw' }) + '</figure>' +
      '<div class="re-camping-txt"><h2 class="re-h2">' + esc(T('tx.recinto.campingTitulo')) + '</h2><p>' + esc(T('tx.recinto.campingTexto')) + '</p><p><a class="btn btn-coral re-cta" href="#/entradas">' + esc(T('tx.recinto.campingCta')) + '</a></p></div></div>' +
      '<div class="re-llegar"><h2 class="re-h2">' + esc(T('tx.recinto.llegarTitulo')) + '</h2><ul>' + T.get('tx.recinto.llegar').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div></section></div>';
    return { html: html, titulo: titulo('tx.recinto.titulo'), nav: 'recinto' };
  }

  /* ======================= INFO ======================= */
  function info() {
    var I = D.info, demo = '<span class="tag-demo">' + esc(T('ui.info.demo')) + '</span>';
    var html =
      '<div class="view view-info"><section class="in" data-theme="light"><div class="envoltura in-grid">' + cabecera('tx.info') +
      '<div class="in-faq"><h2 class="in-h2">' + esc(T('ui.info.preguntas')) + '</h2><div class="acordeon">' + I.preguntas.map(function (q) {
        return '<div class="ac-item"><h3 class="ac-h"><button type="button" class="ac-btn" aria-expanded="false" aria-controls="ac-' + q.id + '" id="ac-b-' + q.id + '"><span>' + esc(q.p) + '</span><span class="ac-ico" aria-hidden="true"></span></button></h3>' +
          '<div class="ac-panel" id="ac-' + q.id + '" role="region" aria-labelledby="ac-b-' + q.id + '" hidden><p>' + esc(q.r) + '</p></div></div>';
      }).join('') + '</div></div>' +
      '<div class="in-lado"><div class="in-bloque"><h2 class="in-h2">' + esc(T('ui.info.normas')) + ' ' + demo + '</h2><ul class="in-lista">' + I.normas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="in-bloque"><h2 class="in-h2">' + esc(T('ui.info.accesibilidad')) + ' ' + demo + '</h2><ul class="in-lista">' + I.accesibilidad.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="in-bloque"><h2 class="in-h2">' + esc(T('ui.info.contacto')) + '</h2><ul class="in-lista">' + T.get('tx.info.contacto').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
      '</div></section></div>';
    return { html: html, titulo: titulo('tx.info.titulo'), nav: 'info' };
  }

  /* ======================= 404 ======================= */
  function noEncontrada() {
    var html = '<div class="view view-404"><section class="nf" data-theme="dark"><div class="envoltura">' +
      '<p class="nf-num" aria-hidden="true">404</p><h1 class="pag-h1" data-motion="mask-rise-lines">' + esc(T('ui.noEncontrada.titulo')) + '</h1>' +
      '<p class="pag-intro">' + esc(T('ui.noEncontrada.texto')) + '</p><p><a class="btn btn-coral" href="#/">' + esc(T('ui.noEncontrada.cta')) + '</a></p></div></section></div>';
    return { html: html, titulo: T('ui.meta.pagina', { pagina: T('ui.noEncontrada.titulo') }), nav: '' };
  }

  /* ======================= ENTRADA «SINTONÍA» (M118) =======================
     Capa de la entrada: visor con las fotos de las 5 emisoras (duotono del día del artista), la foto final a
     sangre, una copia de la foto del cartel (destino del traspaso), banda 82–112 MHz con cifras 88–108 y marcas
     de emisora, aguja, nombre, lectura, aviso y botón «Saltar». Posiciones en la banda: calc(var(--p) × MHz). */
  function sintonia() {
    var S = T.get('ui.sintonia'), DESDE = 82, HASTA = 112;
    var at = function (f) { return 'left:calc(var(--p) * ' + (f - DESDE).toFixed(2) + ')'; };
    var cifras = '';
    for (var f = 88; f <= 108; f++) cifras += '<span class="sin-cifra' + (f % 2 ? ' is-menor' : '') + '" style="' + at(f) + '">' + f + '</span>';
    var fin = S.final, nombreFin = T('ui.sintonia.final.nombre');
    var fotos = S.emisoras.map(function (e, i) {
      var a = U.artista(e.id);
      return '<div class="sin-foto duo duo-' + a.dia + '" data-i="' + i + '" data-freq="' + e.freq + '" data-nombre="' + esc(a.nombre) + '">' +
        '<img src="' + srcDe(a.foto, 640) + '" alt="" width="640" height="' + D.img[a.foto].anchos[640].h + '" decoding="async" style="object-position:' + a.posicion + '"></div>';
    }).join('');
    var marcas = S.emisoras.map(function (e) { return '<i class="sin-marca" style="' + at(e.freq) + '"></i>'; }).join('') + '<i class="sin-marca is-final" style="' + at(fin.freq) + '"></i>';
    return '<div class="sintonia" data-desde="' + DESDE + '">' +
      '<div class="sin-capa" aria-hidden="true">' +
      '<div class="sin-fondo"></div><div class="sin-grano"></div><div class="sin-marco"></div>' +
      '<div class="sin-visor">' + fotos +
      '<div class="sin-foto sin-final" data-freq="' + fin.freq + '" data-nombre="' + esc(nombreFin) + '">' + foto(fin.foto, { sizes: '100vw', eager: true }) + '</div>' +
      '<div class="sin-destino">' + foto(fin.foto, { sizes: '(min-width: 900px) 36vw, 100vw', eager: true }) + '</div>' +
      '<div class="sin-ruido"></div></div>' +
      '<div class="sin-ondas"><i></i><i></i><i></i></div>' +
      '<div class="sin-sombra"></div>' +
      foto('logo-pacifico', { cls: 'sin-sello', sizes: '(min-width: 900px) min(38vw, 560px), min(80vw, 360px)', eager: true }) +
      '<div class="sin-dial"><div class="sin-banda" style="width:calc(var(--p) * ' + (HASTA - DESDE) + ')">' + cifras + marcas + '</div></div>' +
      '<div class="sin-aguja"></div>' +
      '<p class="sin-nombre"></p>' +
      '</div>' +
      '<div class="sin-pie"><div class="sin-lect" aria-hidden="true"><p class="sin-lectura" data-plantilla="' + esc(S.lectura) + '">' + esc(T('ui.sintonia.lectura', { freq: '88.0' })) + '</p>' +
      '<p class="sin-aviso">' + esc(S.aviso) + '</p></div>' +
      '<button type="button" class="sin-saltar" aria-label="' + esc(S.saltarAria) + '">' + esc(S.saltar) + '</button></div>' +
      '</div>';
  }

  window.VISTAS = { sintonia: sintonia, inicio: inicio, lineup: lineup, retratos: retratos, artista: artista, programa: programa, agenda: agenda, entradas: entradas, recinto: recinto, info: info, noEncontrada: noEncontrada, talon: talon };
})();
