/* Safe, per-browser storage. Every access is guarded so the site still works
   when storage is blocked (private windows, strict settings, previews). */
(function () {
  'use strict';
  var KEY = 'bjork-dd-v1';
  var mem = {};

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) mem = JSON.parse(raw) || {};
    } catch (e) { mem = {}; }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ }
  }
  load();

  var Store = {
    get: function (k, d) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d; },
    set: function (k, v) { mem[k] = v; save(); return v; },
    update: function (k, fn, d) { return Store.set(k, fn(Store.get(k, d))); },
    remove: function (k) { delete mem[k]; save(); },
    reset: function (keep) {
      var kept = {};
      (keep || []).forEach(function (k) { if (k in mem) kept[k] = mem[k]; });
      mem = kept; save();
    }
  };

  window.App = window.App || {};
  window.App.store = Store;
})();
