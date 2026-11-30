/* Core: hash router, shared helpers, role + theme + progress, citation dialog. */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store;
  var SITE = 'Make It Hard, In a Good Way';

  /* ---------- tiny helpers ---------- */
  App.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  App.$ = function (sel, root) { return (root || document).querySelector(sel); };
  App.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  App.announce = function (msg) {
    var live = document.getElementById('live');
    if (!live) return;
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 30);
  };
  App.reducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* Seeded PRNG (mulberry32) so generated material is reproducible. */
  App.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  App.shuffle = function (arr, rand) {
    var a = arr.slice(); rand = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  App.pct = function (n, d) { return d ? Math.round((n / d) * 100) : 0; };

  /* ---------- icons ---------- */
  App.icons = {
    experience: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
    science: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5a3 3 0 0 0-5.8 1A3 3 0 0 0 4 10.6a3.5 3.5 0 0 0 1.6 5.9A3 3 0 0 0 12 18z"/><path d="M12 4.5a3 3 0 0 1 5.8 1 3 3 0 0 1 2.2 5.1 3.5 3.5 0 0 1-1.6 5.9A3 3 0 0 1 12 18z"/><path d="M12 4.5V20"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.9"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
    apply: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  /* ---------- pathways ---------- */
  App.PATHS = {
    experience: {
      label: 'Experience it', time: '≈ 15 min',
      blurb: {
        student: 'Two short experiments you take yourself. Feel which kind of studying seems to work, then see what actually worked.',
        educator: 'Take the experiments your students would take, and see the gap between what feels effective and what is.'
      }
    },
    science: {
      label: 'Understand the science', time: '≈ 20 min',
      blurb: {
        student: 'Why easy studying fools you: storage vs. retrieval strength, spacing, interleaving, and when difficulty backfires.',
        educator: 'The theory, the key studies, and the boundary conditions, including when difficulty becomes undesirable.'
      }
    },
    quiz: {
      label: 'Myth vs. reality', time: '≈ 8 min',
      blurb: {
        student: 'Ten common beliefs about studying. Rate your confidence and find out which ones are misconceptions.',
        educator: 'Ten widely held beliefs about learning. A quick check of your own assumptions, and a ready-made class activity.'
      }
    },
    apply: {
      label: 'Apply it', time: '≈ 10 min',
      blurb: {
        student: 'Build a spaced, mixed, self-testing study plan for your next exam, ready to print or add to your calendar.',
        educator: 'Build a course plan with low-stakes quizzing, spacing, and interleaving, plus a message explaining it to students.'
      }
    }
  };
  App.PATH_ORDER = ['experience', 'science', 'quiz', 'apply'];

  /* ---------- role ---------- */
  App.role = function () { return store.get('role', 'student'); };
  App.setRole = function (r) {
    if (r !== 'student' && r !== 'educator') return;
    store.set('role', r);
    syncRoleToggle();
    App.announce('Showing the ' + r + ' view.');
    App.rerender();
  };
  App.forRole = function (student, educator) { return App.role() === 'educator' ? educator : student; };
  function syncRoleToggle() {
    App.$$('#role-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-role') === App.role()));
    });
  }

  /* ---------- theme ---------- */
  var THEMES = ['system', 'light', 'dark'];
  function applyTheme() {
    var t = store.get('theme', 'system');
    if (t === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-label', 'Color theme: ' + t + '. Activate to change.');
  }

  /* ---------- progress ---------- */
  var RANK = { none: 0, visited: 1, done: 2 };
  App.progress = {
    get: function (path) { return (store.get('progress', {})[path]) || 'none'; },
    mark: function (path, status) {
      store.update('progress', function (p) {
        p = p || {};
        if ((RANK[status] || 0) > (RANK[p[path] || 'none'] || 0)) p[path] = status;
        return p;
      }, {});
    },
    chip: function (path) {
      var s = App.progress.get(path);
      if (s === 'done') return '<span class="chip done">✓ Completed</span>';
      if (s === 'visited') return '<span class="chip progress">In progress</span>';
      return '<span class="chip">Not started</span>';
    }
  };

  /* ---------- shared UI ---------- */
  App.pathCard = function (key, opts) {
    opts = opts || {};
    var p = App.PATHS[key];
    return '<a class="path-card path-' + key + (opts.compact ? ' compact' : '') + '" href="#/' + key + '">' +
      '<div style="display:flex;gap:12px;align-items:center">' +
        '<span class="icon">' + App.icons[key] + '</span>' +
        '<div><h3>' + p.label + '</h3>' + (opts.rec ? '<span class="rec">' + opts.rec + '</span>' : '') + '</div>' +
      '</div>' +
      (opts.compact ? '' : '<p>' + p.blurb[App.role()] + '</p>') +
      '<div class="meta">' + App.progress.chip(key) + '<span class="chip">' + p.time + '</span>' +
        '<span class="go">' + (App.progress.get(key) === 'none' ? 'Start' : 'Open') + ' ' + App.icons.arrow + '</span></div>' +
    '</a>';
  };
  App.nextPaths = function (current) {
    var others = App.PATH_ORDER.filter(function (k) { return k !== current; });
    return '<section class="next-paths" aria-labelledby="next-h">' +
      '<h2 id="next-h" style="margin-top:0">Keep going: another pathway</h2>' +
      '<div class="paths">' + others.map(function (k) { return App.pathCard(k, { compact: true }); }).join('') + '</div>' +
    '</section>';
  };
  App.viewHead = function (key, title, lede) {
    return '<header class="view-head">' +
      '<div class="eyebrow">' + App.icons[key] + ' ' + App.PATHS[key].label + '</div>' +
      '<h1 tabindex="-1">' + title + '</h1>' +
      (lede ? '<p class="lede">' + lede + '</p>' : '') +
    '</header>';
  };

  /* ---------- citations ---------- */
  App.cite = function () {
    var ids = Array.prototype.slice.call(arguments);
    var last = ids.length - 1;
    return ids.map(function (id, i) {
      var r = App.REFS && App.REFS[id];
      var inner = r ? '<button type="button" class="cite" data-cite="' + id + '" aria-label="Source: ' + r.short.replace(/&amp;/g, 'and') + '">' + r.short + '</button>' : App.esc(id);
      return '<span class="cite-wrap">' + (i === 0 ? '(' : '') + inner + (i === last ? ')' : ';') + '</span>';
    }).join(' ');
  };
  function openCite(id) {
    var r = App.REFS[id];
    var dlg = document.getElementById('cite-dialog');
    if (!r || !dlg) return;
    document.getElementById('cite-dialog-body').innerHTML = '<p class="ref">' + App.formatRef(r) + '</p>' +
      (r.note ? '<p class="muted small">' + r.note + '</p>' : '');
    document.getElementById('cite-dialog-all').setAttribute('href', '#/sources/' + id);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else location.hash = '#/sources/' + id;
  }

  /* ---------- router ---------- */
  App.views = {};
  App.register = function (name, view) { App.views[name] = view; };
  var cleanup = null;
  var first = true;

  function parse() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    return { name: parts[0] || 'home', params: parts.slice(1) };
  }

  function route() {
    var r = parse();
    var view = App.views[r.name] || App.views.home;
    var name = App.views[r.name] ? r.name : 'home';
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } }
    cleanup = null;
    var root = document.getElementById('app');
    root.className = 'wrap view view-' + name;
    root.innerHTML = '';
    var out = view.render(root, r.params);
    if (typeof out === 'function') cleanup = out;
    var t = view.title ? (typeof view.title === 'function' ? view.title(r.params) : view.title) : '';
    document.title = t ? t + ' · ' + SITE : SITE;
    App.$$('.main-nav a').forEach(function (a) {
      if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!first) {
      window.scrollTo(0, 0);
      var h1 = root.querySelector('h1');
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
    first = false;
  }
  App.route = route;
  App.rerender = function () {
    var y = window.scrollY;
    var wasFirst = first; first = true; route(); first = wasFirst;
    window.scrollTo(0, y);
  };
  App.go = function (hash) {
    if (location.hash === hash) route(); else location.hash = hash;
  };

  /* ---------- start ---------- */
  App.start = function () {
    applyTheme();
    syncRoleToggle();

    document.getElementById('role-toggle').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-role]');
      if (b) App.setRole(b.getAttribute('data-role'));
    });
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var t = store.get('theme', 'system');
      var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
      store.set('theme', next);
      applyTheme();
      App.announce('Color theme: ' + next);
    });
    document.getElementById('reset-progress').addEventListener('click', function () {
      if (window.confirm('Clear your progress, results, and saved plans in this browser?')) {
        store.reset(['theme', 'role']);
        App.announce('Progress cleared.');
        App.go('#/');
      }
    });
    document.addEventListener('click', function (e) {
      var c = e.target.closest('[data-cite]');
      if (c) { e.preventDefault(); openCite(c.getAttribute('data-cite')); }
    });
    var dlg = document.getElementById('cite-dialog');
    document.getElementById('cite-dialog-close').addEventListener('click', function () { dlg.close(); });
    document.getElementById('cite-dialog-all').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    window.addEventListener('hashchange', route);
    route();
  };
})();
