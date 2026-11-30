/* Pathway 1: Experience it. Two short experiments the learner takes themselves.
   1. Painter styles: blocked vs. interleaved study (after Kornell & Bjork, 2008)
   2. Word pairs: restudy vs. retrieval practice (after Roediger & Karpicke, 2006) */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store;
  var esc = App.esc;

  /* ======================================================================
     Shared helpers
     ====================================================================== */
  function markProgress() {
    var p = store.get('exp_painters');
    var r = store.get('exp_retrieval');
    var done = p && p.done && r && r.immediate;
    App.progress.mark('experience', done ? 'done' : 'visited');
  }

  function keepInView(stage) {
    var r = stage.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.6) {
      window.scrollTo({ top: window.scrollY + r.top - 12, behavior: 'auto' });
    }
  }

  // Timer that can pause. onTick(fraction), onDone().
  function makeTimer(ms, onTick, onDone) {
    var elapsed = 0, id = null, last = 0;
    function loop() {
      var now = Date.now();
      elapsed += now - last; last = now;
      onTick(Math.min(1, elapsed / ms));
      if (elapsed >= ms) { stop(); onDone(); }
    }
    function start() { if (id) return; last = Date.now(); id = setInterval(loop, 50); }
    function stop() { if (id) { clearInterval(id); id = null; } }
    return { start: start, stop: stop, running: function () { return !!id; } };
  }

  function resultBar(label, n, d, color, striped) {
    var pct = App.pct(n, d);
    return '<div class="rbar' + (striped ? ' pred' : '') + '" style="--c:' + color + '">' +
      '<span class="label">' + label + '</span>' +
      '<span class="track" role="img" aria-label="' + esc(label) + ': ' + n + ' of ' + d + '"><span class="fill" data-w="' + pct + '"></span></span>' +
      '<span class="val">' + n + '/' + d + '</span></div>';
  }
  function animateBars(root) {
    setTimeout(function () {
      App.$$('.fill[data-w]', root).forEach(function (f) { f.style.width = f.getAttribute('data-w') + '%'; });
    }, 60);
  }

  function reflection(key, prompt) {
    var saved = store.get('reflect_' + key, '');
    return '<div class="field" style="margin-top:1.6rem"><label for="reflect-' + key + '">' + prompt + '</label>' +
      '<span class="hint">Optional. Saved only in this browser.</span>' +
      '<textarea id="reflect-' + key + '" data-reflect="' + key + '">' + esc(saved) + '</textarea></div>';
  }
  function bindReflections(root) {
    App.$$('[data-reflect]', root).forEach(function (t) {
      t.addEventListener('input', function () { store.set('reflect_' + t.getAttribute('data-reflect'), t.value); });
    });
  }

  /* ======================================================================
     Experiment 1: Painter styles
     ====================================================================== */
  var PALETTES = {
    warm: ['#c2410c', '#e8891c', '#d9481f', '#b91c1c', '#f2ad7c', '#7c2d12'],
    cool: ['#1d4e89', '#0e7490', '#5b3fb8', '#3b8fd9', '#94c3ec', '#123a5c'],
    earth: ['#4d7c0f', '#8b6b4a', '#a0522d', '#5f6b4e', '#d2b083', '#3f4a2a']
  };
  var PAL_KEYS = ['warm', 'cool', 'earth'];
  var SHAPES = ['circle', 'rect', 'tri'];
  var ARTISTS = [
    { name: 'Ilsa Marrow', pal: 'warm', shape: 'circle', layout: 'scatter' },
    { name: 'Tomas Vey', pal: 'warm', shape: 'rect', layout: 'diagonal' },
    { name: 'Odile Fenn', pal: 'cool', shape: 'tri', layout: 'grid' },
    { name: 'Ruka Anders', pal: 'cool', shape: 'circle', layout: 'center' },
    { name: 'Pia Lorne', pal: 'earth', shape: 'rect', layout: 'bands' },
    { name: 'Dev Kasimi', pal: 'earth', shape: 'tri', layout: 'diagonal' }
  ];

  function gauss(rand) { return (rand() + rand() + rand() - 1.5) * 1.15; }
  function pick(arr, rand) { return arr[Math.floor(rand() * arr.length)]; }

  function position(layout, rand) {
    var x, y;
    switch (layout) {
      case 'diagonal': {
        var t = rand();
        x = 18 + t * 164 + gauss(rand) * 6; y = 132 - t * 114 + gauss(rand) * 13; break;
      }
      case 'grid': {
        var c = Math.floor(rand() * 5), r = Math.floor(rand() * 4);
        x = 24 + c * 38 + gauss(rand) * 3; y = 22 + r * 35 + gauss(rand) * 3; break;
      }
      case 'center':
        x = 100 + gauss(rand) * 30; y = 75 + gauss(rand) * 22; break;
      case 'bands':
        x = 12 + rand() * 176; y = pick([36, 75, 114], rand) + gauss(rand) * 5; break;
      default:
        x = 12 + rand() * 176; y = 12 + rand() * 126;
    }
    return [Math.max(6, Math.min(194, x)), Math.max(6, Math.min(144, y))];
  }

  function shapeSvg(type, x, y, s, rot, fill, op) {
    var tr = 'transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(0) + ')"';
    var common = ' fill="' + fill + '" fill-opacity="' + op.toFixed(2) + '"';
    if (type === 'circle') return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (s * 0.62).toFixed(1) + '"' + common + '/>';
    if (type === 'rect') {
      var w = s * 1.25, h = s * (0.6 + (rot % 7) / 10);
      return '<rect x="' + (-w / 2).toFixed(1) + '" y="' + (-h / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" ' + tr + common + '/>';
    }
    var k = s * 0.8;
    return '<polygon points="0,' + (-k).toFixed(1) + ' ' + (k * 0.87).toFixed(1) + ',' + (k * 0.5).toFixed(1) + ' ' + (-k * 0.87).toFixed(1) + ',' + (k * 0.5).toFixed(1) + '" ' + tr + common + '/>';
  }

  function painting(ai, seed, label) {
    var a = ARTISTS[ai];
    var rand = App.rng(seed * 7919 + ai * 104729 + 13);
    var n = 11 + Math.floor(rand() * 8);
    var body = '';
    // a soft wash, the same for everyone, so the canvas is not a cue
    body += '<rect width="200" height="150" fill="#fbf8f1"/>';
    for (var i = 0; i < 3; i++) {
      var y0 = rand() * 150;
      body += '<path d="M0 ' + y0.toFixed(0) + ' Q100 ' + (rand() * 150).toFixed(0) + ' 200 ' + (rand() * 150).toFixed(0) + '" stroke="#2d2a26" stroke-opacity=".12" stroke-width="' + (0.6 + rand()).toFixed(1) + '" fill="none"/>';
    }
    for (var j = 0; j < n; j++) {
      var type = rand() < 0.7 ? a.shape : pick(SHAPES, rand);
      var pal = rand() < 0.8 ? a.pal : pick(PAL_KEYS, rand);
      var fill = pick(PALETTES[pal], rand);
      var p = position(rand() < 0.82 ? a.layout : 'scatter', rand);
      var s = 10 + rand() * 20;
      body += shapeSvg(type, p[0], p[1], s, rand() * 360, fill, 0.72 + rand() * 0.25);
    }
    return '<svg viewBox="0 0 200 150" role="img" aria-label="' + esc(label || 'Abstract painting') + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }

  // Interleave items so the same artist never appears twice in a row when avoidable.
  function interleave(items, rand) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var s = App.shuffle(items, rand), ok = true;
      for (var i = 1; i < s.length; i++) if (s[i].ai === s[i - 1].ai) { ok = false; break; }
      if (ok) return s;
    }
    return App.shuffle(items, rand);
  }

  function buildPainterSession() {
    var seed = Math.floor(Math.random() * 1e9);
    var rand = App.rng(seed);
    var blocked = [], inter = [];
    [[0, 1], [2, 3], [4, 5]].forEach(function (pair) {
      if (rand() < 0.5) { blocked.push(pair[0]); inter.push(pair[1]); } else { blocked.push(pair[1]); inter.push(pair[0]); }
    });
    blocked = App.shuffle(blocked, rand);
    var PER = 4;
    function items(ai) { var out = []; for (var k = 0; k < PER; k++) out.push({ ai: ai, k: k }); return out; }
    var mixed = interleave([].concat(items(inter[0]), items(inter[1]), items(inter[2])), rand);
    var seq = [].concat(items(blocked[0]), mixed.slice(0, 6), items(blocked[1]), mixed.slice(6), items(blocked[2]));
    var test = [];
    for (var ai = 0; ai < 6; ai++) { test.push({ ai: ai, k: 50 }); test.push({ ai: ai, k: 51 }); }
    test = interleave(test, rand);
    return { seed: seed, blocked: blocked, inter: inter, seq: seq, test: test, i: 0, answers: [], judgment: null };
  }

  function renderPainters(root) {
    var S = null;        // session
    var phase = 'intro';
    var timer = null;
    var STUDY_MS = 3500;

    function stopTimer() { if (timer) { timer.stop(); timer = null; } }

    function draw() {
      stopTimer();
      var stage = App.$('#stage', root);
      if (phase === 'intro') drawIntro(stage);
      else if (phase === 'study') drawStudy(stage);
      else if (phase === 'judge') drawJudge(stage);
      else if (phase === 'test') drawTest(stage);
      else if (phase === 'results') drawResults(stage);
      if (phase !== 'intro') keepInView(stage);
    }

    function drawIntro(stage) {
      var prev = store.get('exp_painters');
      stage.innerHTML =
        '<div class="card">' +
          '<h2 style="margin-top:0">How it works</h2>' +
          '<ol>' +
            '<li><strong>Study (about 90 seconds).</strong> You’ll see 24 paintings by six invented artists, each shown for a few seconds with the artist’s name. Three artists’ paintings appear <em>back to back</em> (blocked). The other three are <em>mixed together</em> (interleaved).</li>' +
            '<li><strong>Predict.</strong> Tell us which schedule you think helped you more.</li>' +
            '<li><strong>Test.</strong> Name the artist for 12 paintings you have <em>never seen</em>. No feedback until the end.</li>' +
          '</ol>' +
          '<p class="muted small">Your goal is to learn each artist’s <em>style</em>, not to memorize particular paintings. This task is visual. If you use a screen reader, the word-pair experiment works fully without sight.</p>' +
          (prev && prev.done ? '<div class="callout"><p>Last time: blocked ' + prev.blockedCorrect + '/6, interleaved ' + prev.interCorrect + '/6. Run it again with fresh paintings if you like.</p></div>' : '') +
          '<div class="btn-row"><button class="btn btn-primary" id="go">Start studying ' + App.icons.arrow + '</button></div>' +
        '</div>';
      App.$('#go', stage).addEventListener('click', function () {
        S = buildPainterSession(); phase = 'study'; draw();
      });
    }

    function drawStudy(stage) {
      var item = S.seq[S.i];
      var a = ARTISTS[item.ai];
      var isBlocked = S.blocked.indexOf(item.ai) >= 0;
      stage.innerHTML =
        '<div class="card">' +
          '<div class="step-meta"><span>Study · painting ' + (S.i + 1) + ' of ' + S.seq.length + '</span>' +
            '<span class="tag ' + (isBlocked ? 'restudy' : 'test') + '">' + (isBlocked ? 'Blocked' : 'Mixed') + '</span></div>' +
          '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(S.i, S.seq.length) + '%"></span></div>' +
          '<div class="painting-stage">' +
            '<div class="painting">' + painting(item.ai, S.seed + item.k, 'Painting by ' + a.name) + '</div>' +
            '<div class="artist-caption" aria-live="polite"><small>Painted by</small>' + esc(a.name) + '</div>' +
          '</div>' +
          '<div class="timer-bar" aria-hidden="true"><span id="tb"></span></div>' +
          '<div class="btn-row" style="justify-content:center">' +
            '<button class="btn btn-sm" id="pause" aria-pressed="false">Pause</button>' +
            '<button class="btn btn-sm" id="next">Next ' + App.icons.arrow + '</button>' +
          '</div>' +
        '</div>';
      var tb = App.$('#tb', stage);
      function advance() {
        stopTimer();
        S.i++;
        if (S.i >= S.seq.length) { S.i = 0; phase = 'judge'; }
        draw();
      }
      timer = makeTimer(STUDY_MS, function (f) { tb.style.width = (f * 100) + '%'; }, advance);
      timer.start();
      App.$('#next', stage).addEventListener('click', advance);
      App.$('#pause', stage).addEventListener('click', function (e) {
        var b = e.currentTarget;
        if (timer.running()) { timer.stop(); b.textContent = 'Resume'; b.setAttribute('aria-pressed', 'true'); }
        else { timer.start(); b.textContent = 'Pause'; b.setAttribute('aria-pressed', 'false'); }
      });
    }

    function groupBox(title, ids) {
      return '<div class="group-box"><h4>' + title + '</h4><p class="small muted" style="margin:0 0 8px">' +
        ids.map(function (ai) { return esc(ARTISTS[ai].name); }).join(', ') + '</p>' +
        '<div class="thumbs" aria-hidden="true">' + ids.map(function (ai) { return '<div class="thumb">' + painting(ai, S.seed + 0) + '</div>'; }).join('') + '</div></div>';
    }

    function drawJudge(stage) {
      var opts = [
        ['blocked', 'The artists I saw back to back (blocked)'],
        ['inter', 'The artists that were mixed together (interleaved)'],
        ['same', 'About the same']
      ];
      stage.innerHTML =
        '<div class="card">' +
          '<h2 style="margin-top:0">Before the test: which schedule helped you more?</h2>' +
          '<div class="group-list">' + groupBox('Blocked', S.blocked) + groupBox('Mixed', S.inter) + '</div>' +
          '<div class="option-list" role="radiogroup" aria-label="Your prediction">' +
            opts.map(function (o) {
              return '<button type="button" class="option" role="radio" aria-checked="' + (S.judgment === o[0]) + '" data-j="' + o[0] + '"><span class="mark" aria-hidden="true"></span><span>' + o[1] + '</span></button>';
            }).join('') +
          '</div>' +
          '<div class="btn-row"><button class="btn btn-primary" id="go" ' + (S.judgment ? '' : 'disabled') + '>Start the test ' + App.icons.arrow + '</button></div>' +
        '</div>';
      App.$$('[data-j]', stage).forEach(function (b) {
        b.addEventListener('click', function () { S.judgment = b.getAttribute('data-j'); draw(); App.$('[data-j="' + S.judgment + '"]', root).focus(); });
      });
      App.$('#go', stage).addEventListener('click', function () { phase = 'test'; S.i = 0; draw(); });
    }

    function drawTest(stage) {
      var item = S.test[S.i];
      var order = [0, 1, 2, 3, 4, 5];
      stage.innerHTML =
        '<div class="card">' +
          '<div class="step-meta"><span>Test · painting ' + (S.i + 1) + ' of ' + S.test.length + '</span><span>New paintings, no feedback yet</span></div>' +
          '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(S.i, S.test.length) + '%"></span></div>' +
          '<div class="painting-stage">' +
            '<div class="painting">' + painting(item.ai, S.seed + item.k, 'Test painting ' + (S.i + 1)) + '</div>' +
            '<p style="margin:0;font-weight:700" id="who">Who painted this?</p>' +
            '<div class="choice-grid" role="group" aria-labelledby="who">' +
              order.map(function (ai) { return '<button type="button" class="choice" data-ai="' + ai + '">' + esc(ARTISTS[ai].name) + '</button>'; }).join('') +
            '</div>' +
          '</div>' +
        '</div>';
      var locked = false;
      App.$$('[data-ai]', stage).forEach(function (b) {
        b.addEventListener('click', function () {
          if (locked) return; locked = true;
          b.setAttribute('aria-pressed', 'true');
          S.answers.push({ ai: item.ai, chose: +b.getAttribute('data-ai') });
          setTimeout(function () {
            S.i++;
            if (S.i >= S.test.length) { finish(); phase = 'results'; }
            draw();
            var first = App.$('[data-ai]', root);
            if (first) first.focus();
          }, 220);
        });
      });
    }

    function finish() {
      var bc = 0, ic = 0;
      S.answers.forEach(function (a) {
        if (a.ai !== a.chose) return;
        if (S.blocked.indexOf(a.ai) >= 0) bc++; else ic++;
      });
      store.set('exp_painters', { done: true, blockedCorrect: bc, interCorrect: ic, judgment: S.judgment, at: Date.now() });
      markProgress();
    }

    function drawResults(stage) {
      var r = store.get('exp_painters');
      var bc = r.blockedCorrect, ic = r.interCorrect;
      var jText = { blocked: 'blocked study', inter: 'mixed (interleaved) study', same: 'that both schedules would work about the same' }[r.judgment];
      var verdict;
      if (ic > bc) {
        verdict = '<div class="callout good"><p><strong>Mixing won for you: ' + ic + ' vs. ' + bc + '.</strong> ' +
          (r.judgment === 'inter' ? 'And you predicted it. That puts you in the minority; most people expect the opposite.' :
            'Yet you predicted ' + jText + '. That gap between what felt effective and what worked is the misconception Bjork describes.') + '</p></div>';
      } else if (ic === bc) {
        verdict = '<div class="callout"><p><strong>A tie: ' + ic + ' vs. ' + bc + '.</strong> With only six test paintings per schedule, one lucky or unlucky guess can swing the result. Research needs many people, not one, to see an effect reliably. Here is what happened across many participants.</p></div>';
      } else {
        verdict = '<div class="callout warn"><p><strong>Blocking won for you this time: ' + bc + ' vs. ' + ic + '.</strong> That happens: six paintings per schedule is a tiny sample, and the effect is an average across people, not a guarantee for every person every time. Here is what happened across many participants.</p></div>';
      }
      stage.innerHTML =
        '<div class="card fade-in">' +
          '<h2 style="margin-top:0">Your results</h2>' +
          '<div class="result-bars">' +
            resultBar('Blocked artists', bc, 6, 'var(--sci)') +
            resultBar('Mixed artists', ic, 6, 'var(--exp)') +
          '</div>' +
          '<p class="muted small">Chance is 1 in 6 per painting, so about 1/6 correct by guessing alone. You predicted ' + jText + ' would help more.</p>' +
          verdict +
          '<h3>What the research found</h3>' +
          '<p>In the study this demo is based on, people learned painters’ styles with each artist’s works either massed together or spaced among other artists’ works. Spacing and interleaving produced better classification of new paintings. Yet participants rated massing as more effective, <strong>even after their own test results showed the opposite</strong>. ' + App.cite('kornell2008') + '</p>' +
          '<p>Mixing works here because seeing different artists side by side draws your attention to what <em>distinguishes</em> them. Blocking feels fluent because each next painting looks like the last one, and that fluency is easy to mistake for learning.</p>' +
          '<div class="callout"><p><strong>A boundary condition.</strong> These artists were designed to be confusable (pairs share a palette). Interleaving helps most when categories are similar and easy to mix up. For very different categories, its advantage shrinks or reverses. ' + App.cite('carvalho2014', 'brunmair2019') + ' <a href="#/science/backfire">More on when difficulty backfires</a>.</p></div>' +
          (App.role() === 'educator'
            ? '<h3>For your course</h3><p>Students experience this exact illusion with practice problems. In a classic study, students who practiced math problems blocked by type did better during practice but much worse on a test a week later than students whose problems were mixed. ' + App.cite('rohrer2007') + ' Consider mixed problem sets once each problem type has been introduced, and tell students in advance that they will feel less fluent.</p>'
            : '<h3>For your studying</h3><p>Textbook problem sets are usually blocked: twenty problems on one method, then twenty on the next. Once you know the methods, try mixing problems from different sections so you have to decide <em>which</em> method applies. That decision is what exams test. ' + App.cite('rohrer2007') + '</p>') +
          reflection('painters', App.forRole('Where in your own studying do you “block”? What could you mix instead?', 'Where in your course is practice blocked by topic? Where could it be mixed?')) +
          '<div class="btn-row">' +
            '<a class="btn btn-primary" href="#/experience/retrieval">Next experiment: word pairs ' + App.icons.arrow + '</a>' +
            '<button class="btn" id="again">Run it again</button>' +
          '</div>' +
        '</div>';
      animateBars(stage);
      bindReflections(stage);
      App.$('#again', stage).addEventListener('click', function () { S = buildPainterSession(); phase = 'study'; draw(); });
    }

    root.innerHTML =
      App.viewHead('experience', 'Experiment 1: Whose painting is it?',
        'Learn six artists’ styles, then identify new paintings. Half the artists you’ll study back to back, half mixed together. Which works better? Predict first.') +
      '<p><a href="#/experience">' + App.icons.back + ' All experiments</a></p>' +
      '<div id="stage"></div>';
    App.progress.mark('experience', 'visited');
    markProgress();
    draw();
    return stopTimer;
  }

  /* ======================================================================
     Experiment 2: Word pairs, restudy vs. retrieval practice
     ====================================================================== */
  var PAIRS = [
    ['malvo', 'window'], ['tesk', 'river'], ['parune', 'ladder'], ['vimbo', 'candle'],
    ['ulsa', 'mirror'], ['dulek', 'basket'], ['fenra', 'bridge'], ['kozzi', 'feather'],
    ['lamut', 'garden'], ['sibra', 'hammer'], ['rhovan', 'key'], ['zelpi', 'cloud']
  ];
  var DELAY_MIN = 10;

  function norm(s) {
    return String(s || '').toLowerCase().trim().replace(/^(a|an|the)\s+/, '').replace(/[^a-z]/g, '');
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }
  function isCorrect(given, target) {
    var g = norm(given), t = norm(target);
    if (!g) return false;
    if (g === t || g === t + 's') return true;
    return t.length >= 5 && lev(g, t) <= 1;
  }
  function fmtElapsed(ms) {
    var m = Math.floor(ms / 60000);
    if (m < 60) return m + ' minute' + (m === 1 ? '' : 's');
    var h = Math.floor(m / 60);
    if (h < 48) return h + ' hour' + (h === 1 ? '' : 's');
    var d = Math.floor(h / 24);
    return d + ' days';
  }

  App.retrievalDelayedStatus = function () {
    var r = store.get('exp_retrieval');
    if (!r || !r.immediate || r.delayed) return null;
    var el = Date.now() - r.testedAt;
    return { ready: el >= DELAY_MIN * 60000, elapsedLabel: fmtElapsed(el), minutesLeft: Math.max(0, Math.ceil(DELAY_MIN - el / 60000)) };
  };

  function renderRetrieval(root) {
    var phase, timer = null, S;
    var STUDY_MS = 4000;
    function stopTimer() { if (timer) { timer.stop(); timer = null; } }

    function newSession() {
      var rand = App.rng(Math.floor(Math.random() * 1e9));
      var idx = App.shuffle(PAIRS.map(function (_, i) { return i; }), rand);
      var assign = {};
      idx.forEach(function (pi, n) { assign[pi] = n < 6 ? 'restudy' : 'test'; });
      return {
        assign: assign,
        studyOrder: App.shuffle(PAIRS.map(function (_, i) { return i; }), rand),
        practiceOrder: App.shuffle(PAIRS.map(function (_, i) { return i; }), rand),
        testOrder: App.shuffle(PAIRS.map(function (_, i) { return i; }), rand),
        i: 0, practiceAnswers: {}, finalAnswers: {}, predict: { restudy: 3, test: 3 }
      };
    }

    function score(answers, order) {
      var out = { restudy: 0, test: 0 };
      order.forEach(function (pi) { if (isCorrect(answers[pi], PAIRS[pi][1])) out[S.assign[pi]]++; });
      return out;
    }

    function draw() {
      stopTimer();
      var stage = App.$('#stage', root);
      ({ intro: drawIntro, study: drawStudy, practice: drawPractice, predict: drawPredict, final: drawFinal, results: drawResults, delayed: drawDelayed })[phase](stage);
      if (phase !== 'intro' && !(phase === 'results' && !S.i && !S.studyOrder)) keepInView(stage);
    }

    function drawIntro(stage) {
      stage.innerHTML =
        '<div class="card">' +
          '<h2 style="margin-top:0">How it works</h2>' +
          '<ol>' +
            '<li><strong>Study.</strong> 12 words from an invented language, each with its English meaning (about a minute).</li>' +
            '<li><strong>Practice.</strong> You’ll <em>re-read</em> six of the pairs. For the other six, you’ll see only the invented word and <em>try to recall</em> the meaning, then see the answer.</li>' +
            '<li><strong>Predict.</strong> Estimate how many of each set you’ll remember in a couple of days.</li>' +
            '<li><strong>Test now, and again later.</strong> A quick test now, and an optional delayed test when you come back (after at least ' + DELAY_MIN + ' minutes; tomorrow is better). Your list is saved in this browser.</li>' +
          '</ol>' +
          '<div class="btn-row"><button class="btn btn-primary" id="go">Start studying ' + App.icons.arrow + '</button></div>' +
        '</div>';
      App.$('#go', stage).addEventListener('click', function () { S = newSession(); phase = 'study'; draw(); });
    }

    function pairCard(pi, showMeaning, tag) {
      return '<div class="pair-card">' + (tag || '') +
        '<div class="pair-word" lang="x-invented">' + PAIRS[pi][0] + '</div>' +
        '<div class="pair-arrow">means</div>' +
        '<div class="pair-meaning">' + (showMeaning ? PAIRS[pi][1] : '?') + '</div></div>';
    }

    function timedStep(stage, label, idx, total, pi, tag, onDone) {
      stage.innerHTML =
        '<div class="card">' +
          '<div class="step-meta"><span>' + label + ' · ' + (idx + 1) + ' of ' + total + '</span></div>' +
          '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(idx, total) + '%"></span></div>' +
          '<div aria-live="polite">' + pairCard(pi, true, tag) + '</div>' +
          '<div class="timer-bar" aria-hidden="true"><span id="tb"></span></div>' +
          '<div class="btn-row" style="justify-content:center"><button class="btn btn-sm" id="pause" aria-pressed="false">Pause</button><button class="btn btn-sm" id="next">Next ' + App.icons.arrow + '</button></div>' +
        '</div>';
      var tb = App.$('#tb', stage);
      timer = makeTimer(STUDY_MS, function (f) { tb.style.width = (f * 100) + '%'; }, onDone);
      timer.start();
      App.$('#next', stage).addEventListener('click', function () { stopTimer(); onDone(); });
      App.$('#pause', stage).addEventListener('click', function (e) {
        var b = e.currentTarget;
        if (timer.running()) { timer.stop(); b.textContent = 'Resume'; b.setAttribute('aria-pressed', 'true'); }
        else { timer.start(); b.textContent = 'Pause'; b.setAttribute('aria-pressed', 'false'); }
      });
    }

    function drawStudy(stage) {
      var pi = S.studyOrder[S.i];
      timedStep(stage, 'Study', S.i, PAIRS.length, pi, '', function () {
        S.i++;
        if (S.i >= PAIRS.length) { S.i = 0; phase = 'practice'; }
        draw();
      });
    }

    function drawPractice(stage) {
      var pi = S.practiceOrder[S.i];
      var cond = S.assign[pi];
      function next() {
        S.i++;
        if (S.i >= PAIRS.length) { S.i = 0; phase = 'predict'; }
        draw();
      }
      if (cond === 'restudy') {
        return timedStep(stage, 'Practice', S.i, PAIRS.length, pi, '<span class="tag restudy">Re-read</span>', next);
      }
      stage.innerHTML =
        '<div class="card">' +
          '<div class="step-meta"><span>Practice · ' + (S.i + 1) + ' of ' + PAIRS.length + '</span></div>' +
          '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(S.i, PAIRS.length) + '%"></span></div>' +
          '<form id="f" class="painting-stage" autocomplete="off">' +
            pairCard(pi, false, '<span class="tag test">Recall it</span>') +
            '<label for="ans" class="visually-hidden">English meaning of ' + PAIRS[pi][0] + '</label>' +
            '<input type="text" id="ans" class="answer-input" placeholder="Type the meaning" autocapitalize="off" spellcheck="false">' +
            '<div id="fb" aria-live="polite" style="width:100%;max-width:420px"></div>' +
            '<div class="btn-row" style="justify-content:center"><button class="btn btn-primary" id="check" type="submit">Check</button></div>' +
          '</form>' +
        '</div>';
      var input = App.$('#ans', stage);
      input.focus();
      var checked = false;
      App.$('#f', stage).addEventListener('submit', function (e) {
        e.preventDefault();
        if (checked) { next(); return; }
        checked = true;
        S.practiceAnswers[pi] = input.value;
        var ok = isCorrect(input.value, PAIRS[pi][1]);
        input.readOnly = true;
        App.$('#fb', stage).innerHTML = '<div class="feedback ' + (ok ? 'good' : 'bad') + '">' +
          (ok ? 'Yes: ' : (input.value.trim() ? 'Not quite. ' : 'Blank is fine; the attempt still counts. ')) +
          '<strong>' + PAIRS[pi][0] + '</strong> means <strong>' + PAIRS[pi][1] + '</strong>.</div>';
        var btn = App.$('#check', stage);
        btn.innerHTML = 'Next ' + App.icons.arrow;
        btn.focus();
      });
    }

    function drawPredict(stage) {
      stage.innerHTML =
        '<div class="card">' +
          '<h2 style="margin-top:0">Predict: what will you remember in two days?</h2>' +
          '<p class="muted">Six pairs you <strong>re-read</strong>; six you <strong>tried to recall</strong>. Without looking back, estimate how many of each you’ll remember two days from now.</p>' +
          slider('restudy', 'Re-read pairs') + slider('test', 'Recalled pairs') +
          '<div class="btn-row"><button class="btn btn-primary" id="go">Take the test now ' + App.icons.arrow + '</button></div>' +
        '</div>';
      App.$$('input[type=range]', stage).forEach(function (r) {
        r.addEventListener('input', function () {
          S.predict[r.name] = +r.value;
          App.$('#out-' + r.name, stage).textContent = r.value + ' of 6';
        });
      });
      App.$('#go', stage).addEventListener('click', function () { S.i = 0; phase = 'final'; draw(); });
    }
    function slider(name, label) {
      return '<div class="field"><label for="sl-' + name + '">' + label + ': <output id="out-' + name + '">' + S.predict[name] + ' of 6</output></label>' +
        '<input type="range" id="sl-' + name + '" name="' + name + '" min="0" max="6" step="1" value="' + S.predict[name] + '"></div>';
    }

    function testForm(stage, label, order, answers, onDone) {
      var pi = order[S.i];
      stage.innerHTML =
        '<div class="card">' +
          '<div class="step-meta"><span>' + label + ' · ' + (S.i + 1) + ' of ' + order.length + '</span><span>No feedback until the end</span></div>' +
          '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(S.i, order.length) + '%"></span></div>' +
          '<form id="f" class="painting-stage" autocomplete="off">' +
            pairCard(pi, false, '') +
            '<label for="ans" class="visually-hidden">English meaning of ' + PAIRS[pi][0] + '</label>' +
            '<input type="text" id="ans" class="answer-input" placeholder="Type the meaning, or leave blank" autocapitalize="off" spellcheck="false">' +
            '<div class="btn-row" style="justify-content:center"><button class="btn btn-primary" type="submit">' + (S.i === order.length - 1 ? 'Finish' : 'Next') + ' ' + App.icons.arrow + '</button></div>' +
          '</form>' +
        '</div>';
      var input = App.$('#ans', stage);
      input.focus();
      App.$('#f', stage).addEventListener('submit', function (e) {
        e.preventDefault();
        answers[pi] = input.value;
        S.i++;
        if (S.i >= order.length) onDone(); else draw();
      });
    }

    function drawFinal(stage) {
      testForm(stage, 'Test', S.testOrder, S.finalAnswers, function () {
        var sc = score(S.finalAnswers, S.testOrder);
        store.set('exp_retrieval', {
          assign: S.assign, predict: S.predict, immediate: sc, testedAt: Date.now(),
          answers: S.finalAnswers
        });
        markProgress();
        phase = 'results'; draw();
      });
    }

    function drawResults(stage) {
      var r = store.get('exp_retrieval');
      S = S || { assign: r.assign };
      S.assign = r.assign;
      var st = App.retrievalDelayedStatus();
      var im = r.immediate;
      var delayedBlock;
      if (r.delayed) {
        delayedBlock = '';
      } else if (st && st.ready) {
        delayedBlock = '<div class="banner"><p><strong>Your delayed test is ready</strong> (' + st.elapsedLabel + ' since your first test).</p><button class="btn btn-sm btn-primary" id="delayed">Take the delayed test</button></div>';
      } else {
        delayedBlock = '<div class="callout"><p><strong>Come back later for the part that matters.</strong> The delayed test unlocks in ' + (st ? st.minutesLeft : DELAY_MIN) + ' minute' + (st && st.minutesLeft === 1 ? '' : 's') + '; tomorrow is even better. Your words are saved in this browser, and the home page will remind you. Meanwhile, try another pathway.</p></div>';
      }

      var compare = r.delayed ? delayedCompare(r) : '';

      stage.innerHTML =
        '<div class="card fade-in">' +
          '<h2 style="margin-top:0">Your results ' + (r.delayed ? '' : 'so far') + '</h2>' +
          '<h3>Immediate test</h3>' +
          '<div class="result-bars">' +
            resultBar('Re-read', im.restudy, 6, 'var(--sci)') +
            resultBar('Recalled', im.test, 6, 'var(--exp)') +
          '</div>' +
          '<h3>What you predicted for two days from now</h3>' +
          '<div class="result-bars">' +
            resultBar('Re-read', r.predict.restudy, 6, 'var(--sci)', true) +
            resultBar('Recalled', r.predict.test, 6, 'var(--exp)', true) +
          '</div>' +
          '<div class="legend"><span style="--c:var(--sci)"><span class="sw"></span>Re-read</span><span style="--c:var(--exp)"><span class="sw"></span>Recalled</span><span style="--c:var(--muted)"><span class="sw striped"></span>Prediction</span></div>' +
          compare +
          (r.delayed ? '' : immediateExplain(im, r.predict)) +
          delayedBlock +
          '<h3>What the research found</h3>' +
          '<p>Students read short prose passages, then either re-read them or took a recall test with no feedback. On a test five minutes later, <strong>re-reading did better</strong>. After two days and after one week, <strong>testing did better</strong>. Students who re-read also predicted they would remember more. ' + App.cite('roediger2006') + '</p>' +
          '<p>A meta-analysis of hundreds of comparisons confirms the testing effect is robust, and larger when tests come with feedback, as yours did during practice. ' + App.cite('rowland2014') + '</p>' +
          (App.role() === 'educator'
            ? '<h3>For your course</h3><p>Every low-stakes quiz is a learning event, not only a measurement. Short, frequent, low-stakes retrieval with feedback (a few questions at the start of class, or a weekly quiz that includes older material) turns this effect into a habit for students.</p>'
            : '<h3>For your studying</h3><p>Close the book and try to recall before you re-read. Flashcards, blank-page brain dumps, and practice questions all count, as long as you check your answers afterward.</p>') +
          reflection('retrieval', App.forRole('Which felt more effective while you were doing it: re-reading or recalling? Why do you think that is?', 'How could you build retrieval practice into the first five minutes of each class?')) +
          '<div class="btn-row">' +
            '<a class="btn btn-primary" href="#/science">Understand why: the science ' + App.icons.arrow + '</a>' +
            '<button class="btn" id="restart">Start over with new pairs</button>' +
          '</div>' +
        '</div>';
      animateBars(stage);
      bindReflections(stage);
      var d = App.$('#delayed', stage);
      if (d) d.addEventListener('click', function () { S.i = 0; S.delayedAnswers = {}; S.testOrder = App.shuffle(PAIRS.map(function (_, i) { return i; })); phase = 'delayed'; draw(); });
      App.$('#restart', stage).addEventListener('click', function () {
        if (!r.delayed && !window.confirm('Start over? Your saved word list and pending delayed test will be replaced.')) return;
        store.remove('exp_retrieval'); S = newSession(); phase = 'study'; draw();
      });
    }

    function immediateExplain(im, pred) {
      var msg;
      if (im.restudy > im.test) msg = 'Re-reading came out ahead on the immediate test. That matches the research: right after studying, re-reading often wins. The question is what happens after a delay.';
      else if (im.restudy === im.test) msg = 'A tie on the immediate test. Right after studying, the two methods often look similar. The difference tends to appear after a delay.';
      else msg = 'Recall practice is already ahead. In the research the advantage usually grows after a delay, so the later test is the real check.';
      var predMsg = pred.restudy >= pred.test
        ? ' You also predicted re-reading would hold up at least as well, a common judgment, because re-read material feels familiar.'
        : ' You predicted recall would hold up better, which is the less common, and usually more accurate, prediction.';
      return '<div class="callout"><p>' + msg + predMsg + '</p></div>';
    }

    function delayedCompare(r) {
      var im = r.immediate, de = r.delayed;
      var lost = { restudy: im.restudy - de.restudy, test: im.test - de.test };
      return '<h3>Delayed test, ' + esc(r.delayedLabel || 'later') + '</h3>' +
        '<div class="result-bars">' +
          resultBar('Re-read', de.restudy, 6, 'var(--sci)') +
          resultBar('Recalled', de.test, 6, 'var(--exp)') +
        '</div>' +
        '<div class="stat-row">' +
          '<div class="stat"><div class="k">Re-read: change</div><div class="v">' + (lost.restudy > 0 ? '−' + lost.restudy : '+' + (-lost.restudy)) + '</div></div>' +
          '<div class="stat"><div class="k">Recalled: change</div><div class="v">' + (lost.test > 0 ? '−' + lost.test : '+' + (-lost.test)) + '</div></div>' +
        '</div>' +
        '<div class="callout"><p>' +
          (de.test > de.restudy ? 'After the delay, the pairs you practiced recalling held up better. Re-reading felt fine in the moment; retrieval built storage that lasted.'
            : de.test === de.restudy ? 'After the delay, the two sets came out even. With six words per set, small differences are noise.'
              : 'After the delay, re-read pairs did better for you this time. Six words per set is a small sample; the research effect is an average over many people and materials.') +
          ' One caveat: your immediate test was itself retrieval practice for <em>all</em> twelve pairs, which shrinks the difference compared with the original studies.</p></div>';
    }

    function drawDelayed(stage) {
      var r = store.get('exp_retrieval');
      S.assign = r.assign;
      testForm(stage, 'Delayed test', S.testOrder, S.delayedAnswers, function () {
        var sc = score(S.delayedAnswers, S.testOrder);
        r.delayed = sc;
        r.delayedLabel = fmtElapsed(Date.now() - r.testedAt) + ' later';
        store.set('exp_retrieval', r);
        markProgress();
        phase = 'results'; draw();
      });
    }

    root.innerHTML =
      App.viewHead('experience', 'Experiment 2: Re-read or recall?',
        'Learn twelve words in an invented language. Re-read some; try to recall others. Then see which ones you keep.') +
      '<p><a href="#/experience">' + App.icons.back + ' All experiments</a></p>' +
      '<div id="stage"></div>';
    App.progress.mark('experience', 'visited');

    var saved = store.get('exp_retrieval');
    if (saved && saved.immediate) { S = { assign: saved.assign }; phase = 'results'; }
    else phase = 'intro';
    draw();
    return stopTimer;
  }

  /* ======================================================================
     Overview
     ====================================================================== */
  function renderOverview(root) {
    var p = store.get('exp_painters');
    var r = store.get('exp_retrieval');
    var st = App.retrievalDelayedStatus();
    function status(done, extra) {
      return done ? '<span class="chip done">✓ Done</span>' + (extra || '') : '<span class="chip">Not started</span>';
    }
    root.innerHTML =
      App.viewHead('experience', 'Feel the difficulty, then see the payoff',
        App.forRole('Reading that easy studying is misleading is one thing. Catching your own judgment being fooled is more convincing. Take two short experiments: predict what will work, then check.',
          'Take the experiments your students would take. Each mirrors a classic study, and each reveals the gap between what <em>feels</em> effective and what <em>is</em>. Both work as in-class demonstrations.')) +
      '<div class="paths">' +
        '<a class="path-card path-experience" href="#/experience/painters">' +
          '<h3>1. Whose painting is it?</h3>' +
          '<p>Blocked vs. interleaved study. Learn six artists’ styles, then identify paintings you’ve never seen. After Kornell &amp; Bjork (2008).</p>' +
          '<div class="meta">' + status(p && p.done, p && p.done ? '<span class="chip">Blocked ' + p.blockedCorrect + '/6 · Mixed ' + p.interCorrect + '/6</span>' : '') + '<span class="chip">≈ 5 min</span><span class="go">' + (p && p.done ? 'Open' : 'Start') + ' ' + App.icons.arrow + '</span></div>' +
        '</a>' +
        '<a class="path-card path-experience" href="#/experience/retrieval">' +
          '<h3>2. Re-read or recall?</h3>' +
          '<p>Restudy vs. retrieval practice, with predictions and an optional delayed test. After Roediger &amp; Karpicke (2006).</p>' +
          '<div class="meta">' + status(r && r.immediate, st && st.ready ? '<span class="chip progress">Delayed test ready</span>' : (r && r.delayed ? '<span class="chip done">Delayed test done</span>' : '')) + '<span class="chip">≈ 6 min + later</span><span class="go">' + (r && r.immediate ? 'Open' : 'Start') + ' ' + App.icons.arrow + '</span></div>' +
        '</a>' +
      '</div>' +
      (App.role() === 'educator'
        ? '<div class="callout" style="margin-top:1.6rem"><p><strong>Using these in class.</strong> Have students predict before the reveal, then poll the room: how many expected blocking or re-reading to win? Pool results across the class to show the average effect, which individual results are too small to show reliably.</p></div>'
        : '') +
      App.nextPaths('experience');
    App.progress.mark('experience', 'visited');
    markProgress();
  }

  App.register('experience', {
    title: function (params) {
      return params[0] === 'painters' ? 'Experiment: Whose painting is it?' : params[0] === 'retrieval' ? 'Experiment: Re-read or recall?' : 'Experience it';
    },
    render: function (root, params) {
      if (params[0] === 'painters') return renderPainters(root);
      if (params[0] === 'retrieval') return renderRetrieval(root);
      return renderOverview(root);
    }
  });
})();
