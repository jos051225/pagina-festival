/* ==========================================================
   Festival Pacífico · estado del visitante: Mi agenda y Mi pedido (localStorage, siempre con try/catch).
   window.ESTADO = { util, agenda, pedido }
   - agenda: solo ids de artistas. Orden cronológico (día, hora). Cruce = mismo día y horas solapadas
     (a.inicio < b.fin && b.inicio < a.fin); dos sets contiguos (uno termina cuando empieza el otro) no se cruzan.
   - pedido: cantidades por id de pase (0–max). El precio sale siempre de entradas.json.
   Sin almacenamiento (modo privado, bloqueado): todo funciona en memoria hasta recargar.
   ========================================================== */
(function () {
  'use strict';
  var D = window.MAREA, T = window.T;
  var ORDEN_DIAS = D.programa.dias.map(function (d) { return d.id; });
  var DESDE = minutos(D.programa.horario.desde, 0);

  /* ---------- utilidades ---------- */
  function minutos(h, desde) {
    var p = String(h).split(':'), m = (+p[0]) * 60 + (+p[1]);
    return desde != null && m < desde ? m + 1440 : m;
  }
  var porId = {};
  D.artistas.forEach(function (a) {
    a._i = minutos(a.inicio, DESDE);
    a._f = minutos(a.fin, DESDE); if (a._f <= a._i) a._f += 1440;
    porId[a.id] = a;
  });
  function dia(id) { return D.programa.dias.filter(function (d) { return d.id === id; })[0]; }
  function escenario(id) { return D.programa.escenarios.filter(function (e) { return e.id === id; })[0]; }
  function precio(n) { return D.marca.moneda + ' ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function orden(a, b) { return (ORDEN_DIAS.indexOf(a.dia) - ORDEN_DIAS.indexOf(b.dia)) || (a._i - b._i) || a.nombre.localeCompare(b.nombre, 'es'); }
  function horario(a) { return T('ui.comun.horario', { dia: dia(a.dia).corto, inicio: a.inicio, fin: a.fin }); }
  function seCruzan(a, b) { return a.id !== b.id && a.dia === b.dia && a._i < b._f && b._i < a._f; }

  var almacen = {
    leer: function (k, def) { try { var v = JSON.parse(window.localStorage.getItem('marea.' + k)); return v == null ? def : v; } catch (_) { return def; } },
    guardar: function (k, v) { try { window.localStorage.setItem('marea.' + k, JSON.stringify(v)); } catch (_) { /* sin almacenamiento: queda en memoria */ } }
  };
  function emisor() {
    var fns = [];
    return { on: function (f) { fns.push(f); }, emit: function (x) { fns.forEach(function (f) { try { f(x); } catch (e) { console.error(e); } }); } };
  }

  /* ---------- Mi agenda ---------- */
  var ag = almacen.leer('agenda', []);
  if (!Array.isArray(ag)) ag = [];
  ag = ag.filter(function (id) { return porId[id]; });
  var evA = emisor();
  var agenda = {
    ids: function () { return ag.slice(); },
    tiene: function (id) { return ag.indexOf(id) >= 0; },
    cuenta: function () { return ag.length; },
    alternar: function (id) {
      if (!porId[id]) return false;
      var k = ag.indexOf(id);
      if (k >= 0) ag.splice(k, 1); else ag.push(id);
      almacen.guardar('agenda', ag);
      evA.emit({ id: id, dentro: k < 0 });
      return k < 0;
    },
    vaciar: function () { ag = []; almacen.guardar('agenda', ag); evA.emit({}); },
    lista: function () { return ag.map(function (id) { return porId[id]; }).sort(orden); },
    /* { id: [artistas con los que se cruza] } para una lista cualquiera (también sirve en pruebas) */
    cruces: function (lista) {
      lista = lista || agenda.lista();
      var out = {};
      lista.forEach(function (a) { out[a.id] = lista.filter(function (b) { return seCruzan(a, b); }); });
      return out;
    },
    numCruces: function (lista) {
      lista = lista || agenda.lista(); var n = 0;
      for (var i = 0; i < lista.length; i++) for (var j = i + 1; j < lista.length; j++) if (seCruzan(lista[i], lista[j])) n++;
      return n;
    },
    texto: function () {
      var l = agenda.lista(), c = agenda.cruces(l);
      var out = [T('ui.agenda.textoTitulo')];
      l.forEach(function (a) {
        out.push(T('ui.agenda.textoLinea', { dia: dia(a.dia).corto, inicio: a.inicio, fin: a.fin, nombre: a.nombre, escenario: escenario(a.escenario).nombre }));
        c[a.id].forEach(function (b) { out.push(T('ui.agenda.textoCruce', { otro: b.nombre })); });
      });
      return out.join('\n');
    },
    alCambiar: evA.on
  };

  /* ---------- Mi pedido ---------- */
  var MAX = D.entradas.max || 10;
  var TIPOS = D.entradas.pases.concat([D.entradas.camping]);
  var tipo = function (id) { return TIPOS.filter(function (t) { return t.id === id; })[0]; };
  var ped = almacen.leer('pedido', {});
  if (!ped || typeof ped !== 'object') ped = {};
  Object.keys(ped).forEach(function (k) { if (!tipo(k)) delete ped[k]; else ped[k] = Math.max(0, Math.min(MAX, parseInt(ped[k], 10) || 0)); });
  var evP = emisor();
  var pedido = {
    max: MAX,
    tipos: TIPOS,
    tipo: tipo,
    cantidad: function (id) { return ped[id] || 0; },
    poner: function (id, n) {
      if (!tipo(id)) return { cambio: false };
      var antes = ped[id] || 0, ahora = Math.max(0, Math.min(MAX, n | 0));
      if (ahora) ped[id] = ahora; else delete ped[id];
      almacen.guardar('pedido', ped);
      var r = { id: id, antes: antes, ahora: ahora, cambio: antes !== ahora, tope: n > MAX };
      if (r.cambio) evP.emit(r);
      return r;
    },
    sumar: function (id, d) { return pedido.poner(id, pedido.cantidad(id) + d); },
    vaciar: function () { ped = {}; almacen.guardar('pedido', ped); evP.emit({}); },
    cuenta: function () { return Object.keys(ped).reduce(function (s, k) { return s + ped[k]; }, 0); },
    lineas: function () {
      return TIPOS.filter(function (t) { return ped[t.id]; }).map(function (t) { return { id: t.id, nombre: t.nombre, cantidad: ped[t.id], precio: t.precio, subtotal: ped[t.id] * t.precio }; });
    },
    total: function () { return pedido.lineas().reduce(function (s, l) { return s + l.subtotal; }, 0); },
    mensaje: function (nombre) {
      var l = pedido.lineas();
      var out = [T('ui.panel.msgSaludo')];
      l.forEach(function (x, i) { out.push(T('ui.panel.msgLinea', { i: i + 1, cantidad: x.cantidad, nombre: x.nombre, subtotal: precio(x.subtotal) })); });
      out.push(T('ui.panel.msgTotal', { total: precio(pedido.total()) }));
      if (nombre) out.push(T('ui.panel.msgNombre', { nombre: nombre }));
      return out.join('\n');
    },
    alCambiar: evP.on
  };

  window.ESTADO = {
    util: { minutos: minutos, dia: dia, escenario: escenario, precio: precio, orden: orden, horario: horario, seCruzan: seCruzan, artista: function (id) { return porId[id]; }, DESDE: DESDE },
    agenda: agenda,
    pedido: pedido
  };
})();
