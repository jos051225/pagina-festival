/* ==========================================================
   Textos del Festival Pacífico · T(clave, variables)
   Claves: ui.* → content/interfaz.json · tx.* → content/textos.json · marca.* → content/marca.json
   Variables siempre disponibles: {marca} {marcaCompleta} {lema} {aviso} {ficticios} {numero} {moneda} {fechas} {lugar}.
   Plurales: un valor { "cero"?, "uno", "otros" } se elige con la variable n.
   T.aplicar(raíz) rellena [data-t] (texto) y [data-t-aria-label|content|title|alt|placeholder|data-ok].
   build-data.mjs comprueba que toda clave escrita como T('…') o data-t="…" exista.
   ========================================================== */
(function () {
  'use strict';
  var D = window.MAREA;
  var R = { ui: D.ui, tx: D.textos, marca: D.marca };
  var BASE = { marca: D.marca.nombre, marcaCompleta: D.marca.nombreCompleto, lema: D.marca.lema, aviso: D.marca.avisoDemo, ficticios: D.marca.avisoArtistas, numero: D.marca.whatsappDemoLegible, moneda: D.marca.moneda, fechas: D.marca.fechasLargo, lugar: D.marca.lugar };
  var ATTRS = ['aria-label', 'content', 'title', 'alt', 'placeholder', 'data-ok'];
  function get(k) {
    return k.split('.').reduce(function (v, p) { return v == null ? undefined : v[p]; }, R);
  }
  function T(k, vars) {
    var v = get(k);
    vars = vars || {};
    if (v == null) { console.error('[textos] falta la clave', k); return k; }
    if (typeof v === 'object' && !Array.isArray(v) && ('otros' in v)) v = vars.n === 1 ? v.uno : (vars.n === 0 && v.cero != null ? v.cero : v.otros);
    if (typeof v !== 'string') return v;
    return v.replace(/\{(\w+)\}/g, function (m, n) { return n in vars ? vars[n] : (n in BASE ? BASE[n] : m); });
  }
  T.get = get;
  T.aplicar = function (raiz) {
    raiz = raiz || document;
    Array.prototype.forEach.call(raiz.querySelectorAll('[data-t]'), function (el) { el.textContent = T(el.getAttribute('data-t')); });
    ATTRS.forEach(function (a) {
      Array.prototype.forEach.call(raiz.querySelectorAll('[data-t-' + a + ']'), function (el) { el.setAttribute(a, T(el.getAttribute('data-t-' + a))); });
    });
  };
  window.T = T;
})();
