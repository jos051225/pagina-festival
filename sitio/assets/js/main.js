/* ==========================================================
   Festival Pacífico · arranque, rutas con hash y controladores de cada página.
   Rutas:  #/                      inicio
           #/lineup?dia=&familia=&escenario=
           #/lineup/<id>           ficha de artista
           #/programa?dia=vie|sab|dom
           #/agenda · #/entradas · #/recinto · #/info
           cualquier otra          404 (no la portada)
   Cada cambio de vista: (M115 o M35) → Motion.cleanup() → pinta → Motion.apply(app)
   → título, aria-current, scroll (arriba, o la posición guardada si se vuelve con Atrás) y foco al <h1>.
   ========================================================== */
(function () {
  'use strict';
  var D = window.MAREA, T = window.T, V = window.VISTAS, E = window.ESTADO, M = window.Motion;
  var ST = window.ScrollTrigger;
  var html = document.documentElement;
  var app = document.getElementById('app');
  var hdr = document.querySelector('.hdr');
  var vivo = document.getElementById('vivo');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var anunciar = function (t) { vivo.textContent = ''; setTimeout(function () { vivo.textContent = t; }, 30); };

  /* ---------- rutas ---------- */
  function leerRuta() {
    var h = location.hash.replace(/^#\/?/, ''), q = '';
    var k = h.indexOf('?');
    if (k >= 0) { q = h.slice(k + 1); h = h.slice(0, k); }
    var p = h.split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (_) { return x; } });
    var params = new URLSearchParams(q);
    if (!p.length) return { vista: 'inicio', clave: 'inicio' };
    if (p[0] === 'lineup' && p.length === 1) return { vista: 'lineup', params: params, clave: 'lineup' };
    if (p[0] === 'lineup' && p.length === 2 && E.util.artista(p[1])) return { vista: 'artista', id: p[1], clave: 'artista:' + p[1] };
    if (p[0] === 'programa' && p.length === 1) return { vista: 'programa', dia: params.get('dia') || '', clave: 'programa' };
    if (p.length === 1 && ['agenda', 'entradas', 'recinto', 'info'].indexOf(p[0]) >= 0) return { vista: p[0], clave: p[0] };
    return { vista: 'nada', clave: 'nada:' + h };
  }
  function construir(r) {
    if (r.vista === 'artista') return V.artista(r.id);
    if (r.vista === 'programa') return V.programa(r.dia);
    if (r.vista === 'nada') return V.noEncontrada();
    return V[r.vista]();
  }

  /* ---------- posiciones de scroll (Atrás restaura) ---------- */
  var posiciones = {}, claveScroll = location.hash, pintando = false, porEnlace = false, rutaActual = null;
  window.addEventListener('scroll', function () { if (!pintando) posiciones[claveScroll] = window.scrollY; }, { passive: true });

  function pintar(r, restaurar, suave) {
    var v = construir(r);
    pintando = true;
    if (M) M.cleanup();
    app.innerHTML = v.html;
    rutaActual = r;
    document.title = v.titulo;
    $$('[data-nav]').forEach(function (a) {
      if (a.dataset.nav === v.nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (M) M.apply(app);
    enlazarVista(r);
    window.scrollTo(0, restaurar || 0);
    if (ST) ST.refresh();
    if (restaurar) window.scrollTo(0, restaurar);
    claveScroll = location.hash;
    pintando = false;
    if (!suave) {
      var h1 = $('h1', app);
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
    document.dispatchEvent(new CustomEvent('motion:view'));
    window.dispatchEvent(new Event('scroll'));
  }
  /* Repinta la vista actual sin transición y sin mover el scroll (agenda, cambio de ancho del line-up) */
  function refrescar(focoSel) {
    if (!rutaActual) return;
    var y = window.scrollY;
    pintar(rutaActual, y, true);
    var f = focoSel && $(focoSel, app);
    if (f) f.focus({ preventScroll: true });
    else if (document.activeElement === document.body) { var h1 = $('h1', app); if (h1) h1.focus({ preventScroll: true }); }
  }

  var primera = true, ultimoClic = null;
  function navegar() {
    var r = leerRuta();
    cerrarMenu();
    if (pedidoAbierto()) cerrarPedido();
    var restaurar = !porEnlace && !primera ? posiciones[location.hash] : 0;
    porEnlace = false;
    var hacer = function () { pintar(r, restaurar); };
    if (primera) { primera = false; hacer(); return; }
    /* M35: tarjeta → ficha (View Transitions o FLIP de una sola capa); M115 en el resto */
    var desde = M && M.expand ? M.expand.from : null;
    if (M && M.expand) M.expand.from = null;
    if (desde && r.vista === 'artista' && M.ready && desde.slug === r.id && document.contains(desde.el) && desde.rect.width > 0) {
      html.dataset.diaVuelo = E.util.artista(r.id).dia;
      if (M.expand.vt) {
        /* el nombre va solo en la imagen (su caja de duotono), nunca en la tarjeta ni en el panel */
        (desde.el.closest('.duo') || desde.el).style.viewTransitionName = 'artista';
        html.classList.add('vt-pieza');
        var vt = document.startViewTransition(hacer);
        var finVt = function () { html.classList.remove('vt-pieza'); };
        vt.finished.then(finVt, finVt);
      } else M.expand.vuela(desde.src, desde.rect, getComputedStyle(desde.el).objectPosition, hacer);
      return;
    }
    var c = ultimoClic; ultimoClic = null;
    if (M && M.iris) M.iris(hacer, c && c.x, c && c.y); else hacer();
  }

  /* ---------- controladores por vista ---------- */
  function enlazarVista(r) {
    pintarAgenda(); pintarPedido();
    if (r.vista === 'lineup') lineup(r.params);
    if (r.vista === 'programa') programa();
    if (r.vista === 'info') acordeon();
  }

  /* Line-up: filtros combinados (M102 hace el FLIP); en escritorio, M26 + M25 se rehacen con la lista filtrada */
  var anchoLineup = window.matchMedia('(min-width: 900px)');
  function lineup(params) {
    var f = { dia: params.get('dia') || '', familia: params.get('familia') || '', escenario: params.get('escenario') || '' };
    var lista = $('#lu-lista', app), cuerpo = $('.lu-cuerpo', app), cont = $('[data-lu-count]', app), vacio = $('[data-lu-vacio]', app);
    var todos = $$('.cat-slot', lista);
    var timer = 0;
    var valido = { dia: E.util.dia, escenario: E.util.escenario, familia: function (v) { return T.get('ui.lineup.generos')[v]; } };
    Object.keys(f).forEach(function (k) { if (f[k] && !valido[k](f[k])) f[k] = ''; });
    function ids() {
      return D.artistas.slice().sort(E.util.orden).filter(function (a) {
        return (!f.dia || a.dia === f.dia) && (!f.familia || a.familia === f.familia) && (!f.escenario || a.escenario === f.escenario);
      }).map(function (a) { return a.id; });
    }
    function rehacerActivo(keep) {
      if (!cuerpo.classList.contains('lu-escritorio')) return;
      /* la lista de M26 y las fotos de M25 se capturan al aplicar: se rehacen solo con los visibles */
      todos.forEach(function (s) { if (keep.indexOf(s.dataset.id) < 0 && s.parentNode) s.parentNode.removeChild(s); });
      if (ST) ST.getAll().forEach(function (t) { if (t.trigger === cuerpo) t.kill(); });
      var ret = $('.lu-retrato-in', cuerpo);
      ret.innerHTML = V.retratos(keep.map(E.util.artista));
      $$('.cat-slot', lista).forEach(function (s) { s.firstElementChild.style.transform = ''; });
      if (M && keep.length) M.apply(cuerpo); /* sin resultados no hay nada que resaltar (M25/M26 necesitan al menos un ítem) */
      if (ST) ST.refresh();
    }
    function aplicar(inmediato) {
      var keep = ids();
      $$('[data-filtro]', app).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === f[b.dataset.filtro])); });
      var activos = !!(f.dia || f.familia || f.escenario);
      cont.textContent = T('ui.lineup.contador', { n: keep.length });
      $$('[data-limpiar]', app).forEach(function (b) { if (!b.closest('[data-lu-vacio]')) b.hidden = !activos; });
      vacio.hidden = keep.length > 0;
      lista.classList.toggle('is-vacia', !keep.length);
      /* todas las casillas vuelven al DOM para que M102 anime salidas y entradas */
      todos.forEach(function (s) { if (!s.parentNode) { s.hidden = true; lista.appendChild(s); } });
      M.filterReflow(lista, keep, inmediato);
      clearTimeout(timer);
      if (inmediato || !M.ready) rehacerActivo(keep); else timer = setTimeout(function () { rehacerActivo(keep); }, 950);
      var q = ['dia', 'familia', 'escenario'].filter(function (k) { return f[k]; }).map(function (k) { return k + '=' + encodeURIComponent(f[k]); });
      var nuevo = '#/lineup' + (q.length ? '?' + q.join('&') : '');
      if (location.hash !== nuevo) { history.replaceState(history.state, '', nuevo); posiciones[nuevo] = window.scrollY; claveScroll = nuevo; }
    }
    $('.filtros', app).addEventListener('click', function (e) {
      var b = e.target.closest('[data-filtro]'); if (!b) return;
      f[b.dataset.filtro] = b.dataset.v; aplicar(false);
    });
    $$('[data-limpiar]', app).forEach(function (b) {
      b.addEventListener('click', function () { f.dia = f.familia = f.escenario = ''; aplicar(false); var c = $('[data-filtro="dia"][data-v=""]', app); if (c) c.focus(); });
    });
    if (M) M.onCleanup(function () { clearTimeout(timer); });
    aplicar(true);
  }
  if (anchoLineup.addEventListener) anchoLineup.addEventListener('change', function () { if (rutaActual && rutaActual.vista === 'lineup') refrescar(); });

  /* Programa: pestañas Vie/Sáb/Dom (flechas, Inicio, Fin), día en la URL, M117 al cambiar */
  function programa() {
    var tabs = $$('[role="tab"]', app);
    function elegir(tab, foco) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls'), app).hidden = !on;
      });
      if (foco) tab.focus();
      var panel = $('#' + tab.getAttribute('aria-controls'), app);
      if (M && M.barrido) M.barrido(panel);
      var nuevo = '#/programa?dia=' + tab.dataset.dia;
      if (location.hash !== nuevo) { history.replaceState(history.state, '', nuevo); claveScroll = nuevo; }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') elegir(t); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k == null) return;
        e.preventDefault(); elegir(tabs[(k + tabs.length) % tabs.length], true);
      });
    });
  }

  /* Info: acordeón accesible */
  function acordeon() {
    $$('.ac-btn', app).forEach(function (b) {
      b.addEventListener('click', function () {
        var abre = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(abre));
        $('#' + b.getAttribute('aria-controls'), app).hidden = !abre;
      });
    });
  }

  /* ---------- Mi agenda: corazones, contador y vista ---------- */
  function pintarAgenda() {
    var n = E.agenda.cuenta();
    $$('[data-badge-agenda]').forEach(function (b) { b.textContent = n; b.classList.toggle('is-cero', !n); });
    $$('[data-agenda-btn]').forEach(function (b) { b.setAttribute('aria-label', T('ui.cabecera.agendaAria', { n: n })); });
    $$('[data-cor]').forEach(function (b) {
      var a = E.util.artista(b.dataset.cor), on = E.agenda.tiene(a.id);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', T(on ? 'ui.agenda.corazonQuitar' : 'ui.agenda.corazonAnadir', { nombre: a.nombre }));
    });
    $$('[data-cor-btn]').forEach(function (b) {
      var on = E.agenda.tiene(b.dataset.corBtn);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = T(on ? 'ui.agenda.quitar' : 'ui.agenda.anadir');
    });
  }
  function alternarAgenda(id, btn) {
    var a = E.util.artista(id); if (!a) return;
    var dentro = E.agenda.alternar(id);
    anunciar(T(dentro ? 'ui.agenda.anadido' : 'ui.agenda.quitado', { nombre: a.nombre }));
    if (btn) { btn.classList.remove('is-latido'); void btn.offsetWidth; btn.classList.add('is-latido'); }
    var badge = $$('[data-badge-agenda]').filter(function (b) { return b.offsetParent !== null; })[0];
    if (dentro && M && M.badgeBump && badge) { M.badgeBump(badge); setTimeout(function () { if (window.gsap && !window.gsap.isTweening(badge)) window.gsap.set(badge, { clearProps: 'transform' }); }, 720); }
    if (rutaActual && rutaActual.vista === 'agenda') {
      var item = btn && btn.closest('.ag-item'), sig = item && (item.nextElementSibling || item.previousElementSibling);
      refrescar(sig ? '.ag-item[data-id="' + sig.dataset.id + '"] .ag-cor' : '[data-ag-copiar]');
    }
  }
  E.agenda.alCambiar(pintarAgenda);
  function copiarTexto(texto, btn, okKey, errKey) {
    var original = btn.textContent;
    function ok() {
      btn.textContent = btn.dataset.ok; btn.classList.add('is-ok'); anunciar(T(okKey));
      setTimeout(function () { btn.textContent = original; btn.classList.remove('is-ok'); }, 1800);
    }
    function respaldo() {
      var ta = document.createElement('textarea'); ta.value = texto; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
      document.body.appendChild(ta); ta.select();
      var hecho = false; try { hecho = document.execCommand('copy'); } catch (_) { hecho = false; }
      ta.remove(); btn.focus();
      if (hecho) ok(); else anunciar(T(errKey));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, respaldo); else respaldo();
  }

  /* ---------- Mi pedido: talones, contador y panel (M32 + M98 + M99 + M113) ---------- */
  var P = E.pedido, panel = document.getElementById('pedido');
  var lista = $('[data-ped-lista]', panel), msg = $('[data-ped-msg]', panel), wa = $('[data-ped-wa]', panel), nombre = $('[data-ped-nombre]', panel);
  var pendientes = 0, ultimoCambio = null;
  function pintarPedido() {
    var n = Math.max(0, P.cuenta() - pendientes);
    $$('[data-badge-pedido]').forEach(function (b) { b.textContent = n; b.classList.toggle('is-cero', !n); });
    $$('[data-abrir-pedido]').forEach(function (b) { b.setAttribute('aria-label', T('ui.entradas.verPedidoAria', { n: P.cuenta() })); });
    $$('[data-total-mini]').forEach(function (t) { t.textContent = E.util.precio(P.total()); });
    P.tipos.forEach(function (t) {
      var c = P.cantidad(t.id);
      $$('[data-cant="' + t.id + '"]').forEach(function (o) { o.textContent = c; });
      $$('[data-menos="' + t.id + '"]', app).forEach(function (b) { b.disabled = !c; });
      $$('[data-mas="' + t.id + '"], [data-add-pase="' + t.id + '"]', app).forEach(function (b) { b.disabled = c >= P.max; });
      $$('[data-en-pedido="' + t.id + '"]').forEach(function (p) { p.textContent = c >= P.max ? T('ui.entradas.maximo', { n: P.max }) : T('ui.entradas.enPedido', { n: c }); });
    });
    pintarPanel();
  }
  function pintarPanel() {
    var ls = P.lineas(), vacio = !ls.length;
    panel.classList.toggle('is-vacio', vacio);
    var previos = {}; $$('li[data-linea]', lista).forEach(function (li) { previos[li.dataset.linea] = +li.dataset.n; });
    lista.innerHTML = ls.map(function (l) {
      return '<li class="ped-linea" data-linea="' + l.id + '" data-n="' + l.cantidad + '"><span class="ped-l-n">' + T('ui.panel.linea', { cantidad: '<b class="ped-cant">' + l.cantidad + '</b>', nombre: l.nombre }) + '</span>' +
        '<span class="ped-l-p">' + E.util.precio(l.subtotal) + '</span>' +
        '<span class="ped-l-acc"><button type="button" class="st-b" data-menos="' + l.id + '" aria-label="' + T('ui.entradas.menos', { nombre: l.nombre }) + '">−</button>' +
        '<button type="button" class="st-b" data-mas="' + l.id + '" aria-label="' + T('ui.entradas.mas', { nombre: l.nombre }) + '"' + (l.cantidad >= P.max ? ' disabled' : '') + '>+</button>' +
        '<button type="button" class="ped-quitar" data-quitar="' + l.id + '">' + T('ui.panel.quitar', { nombre: l.nombre }) + '</button></span></li>';
    }).join('');
    if (ultimoCambio && M && M.lineaFusion) {
      var li = $('li[data-linea="' + ultimoCambio + '"]', lista);
      if (li && pedidoAbierto()) M.lineaFusion(li, ultimoCambio in previos);
    }
    $('[data-ped-total]', panel).textContent = E.util.precio(P.total());
    var t = P.mensaje(nombre.value.trim());
    msg.textContent = t;
    if (vacio) { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); }
    else { wa.href = 'https://wa.me/' + D.marca.whatsappDemo + '?text=' + encodeURIComponent(t); wa.removeAttribute('aria-disabled'); }
    $('[data-ped-copiar]', panel).disabled = vacio;
  }
  P.alCambiar(function (r) { ultimoCambio = r && r.id; pintarPedido(); });
  nombre.addEventListener('input', pintarPanel);
  function anadirPase(btn) {
    var id = btn.dataset.addPase, t = P.tipo(id);
    if (P.cantidad(id) >= P.max) { anunciar(T('ui.entradas.avisoMax', { n: P.max, nombre: t.nombre })); return; }
    pendientes++;
    var r = P.sumar(id, 1);
    if (!r.cambio) { pendientes--; return; }
    anunciar(T('ui.entradas.avisoAnadida', { nombre: t.nombre, total: E.util.precio(P.total()) }));
    var txt = btn.textContent; btn.textContent = T('ui.entradas.anadida'); btn.classList.add('is-ok');
    setTimeout(function () { btn.textContent = txt; btn.classList.remove('is-ok'); }, 1300);
    var destino = $$('[data-badge-pedido]').filter(function (b) { return b.getClientRects().length; })[0];
    M.talon(btn.closest('.talon').querySelector('.talon-stub'), destino, function () { pendientes = Math.max(0, pendientes - 1); pintarPedido(); });
  }
  var fondo = [hdr, app, document.querySelector('.pie')], volverA = null;
  function pedidoAbierto() { return panel.classList.contains('is-open'); }
  function abrirPedido(desde) {
    volverA = desde || document.activeElement;
    cerrarMenu();
    panel.removeAttribute('aria-hidden');
    fondo.forEach(function (n) { if (n) n.setAttribute('inert', ''); });
    pintarPanel();
    M.slideOver.open(panel);
    $('.cp-close', panel).focus({ preventScroll: true });
  }
  function cerrarPedido() {
    if (!pedidoAbierto()) return;
    M.slideOver.close(panel, function () {
      panel.setAttribute('aria-hidden', 'true');
    });
    fondo.forEach(function (n) { if (n) n.removeAttribute('inert'); });
    if (volverA && document.contains(volverA)) volverA.focus({ preventScroll: true });
  }
  panel.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quitar]');
    if (q) {
      var li = q.closest('li'), id = q.dataset.quitar;
      var hecho = function () { P.poner(id, 0); var b = $('[data-quitar]', lista) || $('.cp-close', panel); b.focus(); };
      if (M.lineaQuitar) M.lineaQuitar(li, hecho); else hecho();
      return;
    }
    if (e.target.closest('[data-ped-vaciar]')) { P.vaciar(); $('.cp-close', panel).focus(); return; }
    if (e.target.closest('[data-ped-copiar]')) { var b = e.target.closest('[data-ped-copiar]'); copiarTexto(msg.textContent, b, 'ui.panel.copiaOk', 'ui.panel.copiaError'); return; }
    if (e.target.closest('[data-cerrar-pedido]')) cerrarPedido();
  });
  document.addEventListener('keydown', function (e) {
    if (!pedidoAbierto()) return;
    if (e.key === 'Escape') { cerrarPedido(); return; }
    if (e.key !== 'Tab') return;
    var foc = $$('button:not([disabled]), a[href], input, [tabindex="0"]', panel).filter(function (x) { return x.getClientRects().length; });
    var pri = foc[0], ult = foc[foc.length - 1];
    if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  });

  /* ---------- menú móvil ---------- */
  var botonMenu = $('.hdr-menu');
  function cerrarMenu() { hdr.classList.remove('is-open'); if (botonMenu) botonMenu.setAttribute('aria-expanded', 'false'); }
  if (botonMenu) botonMenu.addEventListener('click', function () {
    var abre = !hdr.classList.contains('is-open');
    hdr.classList.toggle('is-open', abre); botonMenu.setAttribute('aria-expanded', String(abre));
  });
  /* Se cierra con Esc (el foco vuelve al botón), al tocar fuera, al navegar y al pasar a escritorio. No bloquea el scroll. */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && hdr.classList.contains('is-open')) { cerrarMenu(); if (botonMenu) botonMenu.focus(); }
  });
  document.addEventListener('pointerdown', function (e) {
    if (hdr.classList.contains('is-open') && !e.target.closest('.hdr-nav, .hdr-menu')) cerrarMenu();
  });
  var escritorio = window.matchMedia('(min-width: 1000px)');
  var alCambiarAncho = function () { if (escritorio.matches) cerrarMenu(); };
  if (escritorio.addEventListener) escritorio.addEventListener('change', alCambiarAncho); else escritorio.addListener(alCambiarAncho);

  /* ---------- clics globales ---------- */
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-cor]');
    if (c) { alternarAgenda(c.dataset.cor, c); return; }
    var cb = e.target.closest('[data-cor-btn]');
    if (cb) { alternarAgenda(cb.dataset.corBtn, cb); return; }
    var ad = e.target.closest('[data-add-pase]');
    if (ad) { anadirPase(ad); return; }
    var mas = e.target.closest('[data-mas]');
    if (mas && !mas.closest('#pedido')) { P.sumar(mas.dataset.mas, 1); return; }
    if (mas) { P.sumar(mas.dataset.mas, 1); return; }
    var menos = e.target.closest('[data-menos]');
    if (menos) { P.sumar(menos.dataset.menos, -1); if (menos.disabled && menos.closest('#pedido')) { var x = $('.cp-close', panel); if (x) x.focus(); } return; }
    var ap = e.target.closest('[data-abrir-pedido]');
    if (ap) { abrirPedido(ap); return; }
    var agc = e.target.closest('[data-ag-copiar]');
    if (agc) { copiarTexto(E.agenda.texto(), agc, 'ui.agenda.copiaOk', 'ui.agenda.copiaError'); return; }
    if (e.target.closest('[data-ag-vaciar]')) { E.agenda.vaciar(); refrescar(); return; }
    var a = e.target.closest('a[href^="#/"], a[href="#"]');
    if (!a || e.defaultPrevented) return;
    porEnlace = true;
    ultimoClic = e.detail ? { x: e.clientX, y: e.clientY } : null;
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); porEnlace = false; cerrarMenu(); window.scrollTo(0, 0); }
  });
  window.addEventListener('hashchange', navegar);

  /* ---------- arranque ---------- */
  /* Entrada «Sintonía» (M118): solo en #/ como ruta inicial, una vez por sesión (#/?intro=1 la fuerza), con GSAP y
     sin movimiento reducido. La portada se pinta debajo; mientras dura, cabecera, app y pie quedan inert. Al
     terminar dispara motion:intro (M110 arma el cartel, M20 asienta la foto) y pone el foco en el <h1>. */
  T.aplicar(document);
  function introLista() { if (M && M.fireIntro) M.fireIntro(); else window.__introDone = true; }
  if (!M) { /* sin la librería de motions: contenido estático */
    html.classList.add('still');
    M = window.Motion = { ready: false, cleanup: function () {}, apply: function () {}, onCleanup: function () {}, filterReflow: function (g, ids) { Array.prototype.forEach.call(g.children, function (s) { s.hidden = ids.indexOf(s.dataset.id) < 0; }); },
      talon: function (a, b, f) { f(); }, slideOver: { open: function (p) { p.classList.add('is-open'); }, close: function (p, f) { p.classList.remove('is-open'); if (f) f(); } } };
  }
  if (M.apply) { M.apply(hdr); M.apply(panel); }
  var conSintonia = !!(M.ready && M.sintonia && html.classList.contains('con-sintonia') && leerRuta().vista === 'inicio');
  if (!conSintonia) { html.classList.remove('con-sintonia'); introLista(); }
  navegar();
  if (conSintonia) {
    var fondoSin = [hdr, app, document.querySelector('.pie')];
    var molde = document.createElement('div');
    molde.innerHTML = V.sintonia();
    var capa = molde.firstElementChild;
    document.body.appendChild(capa);
    fondoSin.forEach(function (n) { if (n) n.setAttribute('inert', ''); });
    window.__sintoniaMontada = true;
    html.classList.remove('con-sintonia');
    try { window.sessionStorage.setItem('pacifico.sintonia', '1'); } catch (_) { /* sin almacenamiento: volverá a correr */ }
    /* saltar deja la portada en su estado final: cartel armado y foto/nav de M20 asentados */
    var completarPortada = function () {
      var c = $('.cartel', app); if (c && c._pa) c._pa.progress(1);
      if (!window.gsap) return;
      $$('.cartel [data-motion~="hero-zoom-settle"], .hdr-nav a, .hdr-acc > *').forEach(function (n) { window.gsap.getTweensOf(n).forEach(function (t) { t.progress(1); }); });
    };
    M.sintonia.run(capa, {
      antes: function (rapido) {
        fondoSin.forEach(function (n) { if (n) n.removeAttribute('inert'); });
        introLista();
        if (rapido) completarPortada();
      },
      despues: function () {
        var h1 = $('h1', app);
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      }
    });
    setTimeout(function () { if (document.contains(capa)) M.sintonia.saltar(); }, 7000); /* red de seguridad */
  }
  html.classList.add('lista');
})();
