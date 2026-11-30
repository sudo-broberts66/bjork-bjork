/* Pathway 2: Understand the science. Six short sections with interactive explainers. */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store;
  var esc = App.esc;
  var cite = App.cite;

  var SECTIONS = [
    { id: 'strength', label: 'Two kinds of strength' },
    { id: 'performance', label: 'Performance vs. learning' },
    { id: 'spacing', label: 'Spacing simulator' },
    { id: 'difficulties', label: 'The desirable difficulties' },
    { id: 'backfire', label: 'When difficulty backfires' },
    { id: 'fooled', label: 'Why we get fooled' }
  ];

  function seen() { return store.get('sci_seen', []); }
  function markSeen(id) {
    var s = seen();
    if (s.indexOf(id) < 0) { s.push(id); store.set('sci_seen', s); }
    var all = SECTIONS.every(function (x) { return seen().indexOf(x.id) >= 0; });
    App.progress.mark('science', all && store.get('sci_sorter_done') ? 'done' : 'visited');
  }

  function subnav(current) {
    var s = seen();
    return '<nav aria-label="Sections"><ol class="subnav">' + SECTIONS.map(function (x, i) {
      return '<li><a href="#/science/' + x.id + '"' + (x.id === current ? ' aria-current="step"' : '') + '>' +
        (s.indexOf(x.id) >= 0 && x.id !== current ? '<span class="tick" aria-label="visited">✓</span>' : (i + 1) + '.') + ' ' + x.label + '</a></li>';
    }).join('') + '</ol></nav>';
  }
  function pager(current) {
    var i = SECTIONS.findIndex(function (x) { return x.id === current; });
    var prev = SECTIONS[i - 1], next = SECTIONS[i + 1];
    return '<div class="pager">' +
      (prev ? '<a class="btn" href="#/science/' + prev.id + '">' + App.icons.back + ' ' + prev.label + '</a>' : '<span></span>') +
      (next ? '<a class="btn btn-primary" href="#/science/' + next.id + '">' + next.label + ' ' + App.icons.arrow + '</a>'
        : '<a class="btn btn-primary" href="#/quiz">Test yourself: Myth vs. reality ' + App.icons.arrow + '</a>') +
    '</div>';
  }

  /* ======================================================================
     1. Storage vs retrieval strength
     ====================================================================== */
  var QUADS = {
    hh: { t: 'High storage · High retrieval', ex: 'Your home address.', d: 'Well learned and easy to bring to mind right now.' },
    hl: { t: 'High storage · Low retrieval', ex: 'A phone number from childhood.', d: 'Hard to recall today, but a single reminder brings it back fast. Relearning is quick because storage strength is high.' },
    lh: { t: 'Low storage · High retrieval', ex: 'The formula you crammed last night.', d: 'Easy to recall right now, so it <em>feels</em> learned. It will fade fast because little has been stored.' },
    ll: { t: 'Low storage · Low retrieval', ex: 'A chapter you skimmed once in September.', d: 'Neither stored well nor accessible. It needs real relearning.' }
  };

  function sectionStrength(el) {
    var sim = { ss: 0.05, rs: 1, day: 0, log: [] };
    var GOAL = 0.8;

    el.innerHTML =
      '<div class="prose">' +
        '<p>The Bjorks’ <strong>New Theory of Disuse</strong> says every memory has two separate strengths ' + cite('bjork1992') + ':</p>' +
        '<ul>' +
          '<li><strong>Retrieval strength</strong>: how easily you can bring something to mind <em>right now</em>. It rises quickly and fades quickly.</li>' +
          '<li><strong>Storage strength</strong>: how deeply something is learned and connected to what you know. It builds slowly and, in this theory, is never lost.</li>' +
        '</ul>' +
        '<p>You can only <em>feel</em> retrieval strength, because ease of recall right now is what you notice. The twist: <strong>storage strength grows most when retrieval strength is low</strong>, when recalling takes effort. Studying something you can already recall easily adds very little.</p>' +
      '</div>' +
      '<h3>The four combinations</h3><p class="muted small">Select a box.</p>' +
      '<div class="quad" role="group" aria-label="Storage and retrieval strength combinations">' +
        '<span></span><span class="axis">High retrieval</span><span class="axis">Low retrieval</span>' +
        '<span class="axis y">High storage</span>' + quadBtn('hh') + quadBtn('hl') +
        '<span class="axis y">Low storage</span>' + quadBtn('lh') + quadBtn('ll') +
      '</div>' +
      '<div class="callout" id="quad-desc" aria-live="polite"><p>Select a box to see what that combination means.</p></div>' +

      '<h2>Try it: build storage strength</h2>' +
      '<p class="prose">You just learned a new fact, so retrieval strength is at 100% and storage strength is near zero. Your goal: get storage strength to <strong>' + (GOAL * 100) + '%</strong> in as few actions as you can. Watch what each action adds.</p>' +
      '<div class="card">' +
        '<div class="meters">' +
          '<div class="meter ss"><span class="label"><strong>Storage strength</strong></span><span class="track" role="img" id="ss-track"><span class="fill" id="ss"></span></span><span class="val" id="ss-v"></span></div>' +
          '<div class="meter rs"><span class="label"><strong>Retrieval strength</strong></span><span class="track" role="img" id="rs-track"><span class="fill" id="rs"></span></span><span class="val" id="rs-v"></span></div>' +
        '</div>' +
        '<div class="btn-row" role="group" aria-label="Actions">' +
          '<button class="btn btn-sm" data-act="restudy">Re-read it now</button>' +
          '<button class="btn btn-sm" data-act="recall">Try to recall it</button>' +
          '<button class="btn btn-sm" data-act="wait1">Wait 1 day</button>' +
          '<button class="btn btn-sm" data-act="wait3">Wait 3 days</button>' +
          '<button class="btn btn-sm" data-act="reset" style="--c:var(--muted)">Reset</button>' +
        '</div>' +
        '<div id="sim-status" aria-live="polite" class="small muted" style="margin-bottom:8px"></div>' +
        '<ul class="sim-log" id="sim-log" aria-label="Action log"></ul>' +
      '</div>' +
      '<p class="muted small">Illustrative model inspired by the New Theory of Disuse: gains in storage strength are larger when retrieval strength is lower, recall with feedback adds more than re-reading, and higher storage strength slows forgetting. The numbers are not from a study.</p>';

    function quadBtn(k) {
      return '<button type="button" class="cell" data-q="' + k + '" aria-pressed="false"><strong>' + QUADS[k].ex + '</strong><span>' + QUADS[k].t + '</span></button>';
    }
    App.$$('[data-q]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        App.$$('[data-q]', el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var q = QUADS[b.getAttribute('data-q')];
        App.$('#quad-desc', el).innerHTML = '<p><strong>' + q.t + '.</strong> ' + q.d + '</p>';
      });
    });

    function draw(status) {
      App.$('#ss', el).style.width = (sim.ss * 100) + '%';
      App.$('#rs', el).style.width = (sim.rs * 100) + '%';
      App.$('#ss-v', el).textContent = Math.round(sim.ss * 100) + '%';
      App.$('#rs-v', el).textContent = Math.round(sim.rs * 100) + '%';
      App.$('#ss-track', el).setAttribute('aria-label', 'Storage strength ' + Math.round(sim.ss * 100) + ' percent');
      App.$('#rs-track', el).setAttribute('aria-label', 'Retrieval strength ' + Math.round(sim.rs * 100) + ' percent');
      App.$('#sim-log', el).innerHTML = sim.log.slice().reverse().map(function (l) {
        return '<li><span>' + l.text + '</span>' + (l.gain != null ? '<span class="gain">storage +' + Math.round(l.gain * 100) + '</span>' : '') + '</li>';
      }).join('');
      var nAct = sim.log.filter(function (l) { return l.gain != null; }).length;
      var st = 'Day ' + sim.day + ' · ' + nAct + ' study action' + (nAct === 1 ? '' : 's');
      if (sim.ss >= GOAL) st = '<strong style="color:var(--good)">Goal reached on day ' + sim.day + ' with ' + sim.log.filter(function (l) { return l.gain != null; }).length + ' study actions.</strong> Notice which actions added the most: the effortful ones, after some forgetting.';
      App.$('#sim-status', el).innerHTML = status || st;
    }

    function act(a) {
      if (a === 'reset') { sim = { ss: 0.05, rs: 1, day: 0, log: [] }; draw(); return; }
      if (a === 'wait1' || a === 'wait3') {
        var days = a === 'wait1' ? 1 : 3;
        sim.day += days;
        sim.rs = sim.rs * Math.exp(-days / (0.6 + 6 * sim.ss));
        sim.log.push({ text: 'Waited ' + days + ' day' + (days > 1 ? 's' : '') + ': retrieval strength fell to ' + Math.round(sim.rs * 100) + '%' });
      } else if (a === 'restudy') {
        var g = 0.25 * (1 - sim.rs) * (1 - sim.ss) + 0.015;
        sim.ss = Math.min(1, sim.ss + g); sim.rs = 1;
        sim.log.push({ text: 'Re-read it' + (g < 0.05 ? ': easy, and it added almost nothing' : ''), gain: g });
      } else if (a === 'recall') {
        var before = sim.rs, gain, text;
        if (before >= 0.3) {
          gain = 0.45 * (1 - before) * (1 - sim.ss) + 0.02;
          text = 'Recalled it (it took ' + (before > 0.85 ? 'no' : before > 0.6 ? 'a little' : 'real') + ' effort)';
        } else {
          gain = 0.15 * (1 - sim.ss);
          text = 'Couldn’t recall it, then checked the answer';
        }
        sim.ss = Math.min(1, sim.ss + gain); sim.rs = 1;
        sim.log.push({ text: text, gain: gain });
      }
      draw();
    }
    App.$$('[data-act]', el).forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-act')); }); });
    draw('Day 0 · You just learned it. Try an action.');
  }

  /* ======================================================================
     2. Performance vs learning (illustrative chart)
     ====================================================================== */
  function sectionPerformance(el) {
    var W = 640, H = 300, L = 48, R = 20, T = 20, B = 52;
    var xs = ['Practice 1', 'Practice 2', 'Practice 3', 'Practice 4', 'Test, 1 week later'];
    var easy = [70, 82, 88, 92, 45];
    var hard = [45, 58, 66, 72, 70];
    function x(i) { return L + i * ((W - L - R) / (xs.length - 1)); }
    function y(v) { return T + (100 - v) / 100 * (H - T - B); }
    function line(data, color, dash) {
      return '<polyline fill="none" stroke="' + color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"' + (dash ? ' stroke-dasharray="2 0"' : '') + ' points="' + data.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>' +
        data.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="5" fill="' + color + '"/>'; }).join('');
    }
    var grid = [0, 25, 50, 75, 100].map(function (v) {
      return '<line class="grid-line" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    }).join('');
    var labels = xs.map(function (t, i) { return '<text x="' + x(i) + '" y="' + (H - B + 22) + '" text-anchor="middle">' + t + '</text>'; }).join('');
    var gap = '<rect x="' + (x(3) + (x(4) - x(3)) * 0.5) + '" y="' + T + '" width="' + ((x(4) - x(3)) * 0.5 + 10) + '" height="' + (H - T - B) + '" fill="var(--surface-2)" opacity=".6"/>';

    el.innerHTML =
      '<div class="prose">' +
        '<p><strong>Performance</strong> is what you can do during or right after practice. <strong>Learning</strong> is the lasting change that shows up later, after a delay or in a new situation. The two can come apart: conditions that make practice look good can produce little lasting learning, and conditions that make practice look worse can produce more. ' + cite('soderstrom2015') + '</p>' +
      '</div>' +
      '<div class="chart-wrap">' +
        '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="perf-t perf-d">' +
          '<title id="perf-t">Illustrative pattern: performance during practice vs. later learning</title>' +
          '<desc id="perf-d">Easy, blocked practice rises from 70 to 92 percent during practice but drops to 45 percent on a test a week later. Effortful, mixed practice rises from 45 to 72 percent and holds at 70 percent a week later.</desc>' +
          gap + grid + labels +
          '<line class="axis-line" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>' +
          line(easy, 'var(--sci)') + line(hard, 'var(--exp)') +
          '<text x="' + (x(3) + 8) + '" y="' + (y(92) - 10) + '" style="fill:var(--sci);font-weight:700">Easy, blocked</text>' +
          '<text x="' + (x(3) + 8) + '" y="' + (y(72) + 22) + '" style="fill:var(--exp);font-weight:700">Effortful, mixed</text>' +
        '</svg>' +
        '<p class="muted small" style="margin:6px 0 0">Illustrative pattern, not data from a single study. It shows the shape reported in studies such as ' + cite('rohrer2007', 'kornell2008') + '.</p>' +
      '</div>' +
      '<div class="grid-2" style="margin-top:1.4rem">' +
        '<div class="card"><h3>A classic example</h3><p>Students practiced math problems either blocked by type or shuffled together. The blocked group did much better <em>during practice</em>, yet much worse on a test a week later. ' + cite('rohrer2007') + '</p></div>' +
        '<div class="card"><h3>Why it matters</h3><p>' + App.forRole(
          'If you judge your studying by how well practice is going, you will keep choosing methods that make practice go well, and those are often the ones that leave you least prepared for the exam.',
          'If we judge teaching by how smoothly class goes or how well students do on in-class practice, we will drift toward methods that produce performance, not learning. Delayed, cumulative assessment is the better signal.') + '</p></div>' +
      '</div>';
  }

  /* ======================================================================
     3. Spacing simulator
     ====================================================================== */
  function sectionSpacing(el) {
    var EXAM = 14, END = 44;
    var PRESETS = {
      cram: { label: 'Cram: days 11, 12, 13', days: [11, 12, 13] },
      early: { label: 'Bunched early: days 1, 2, 3', days: [1, 2, 3] },
      spaced: { label: 'Spaced: days 2, 6, 13', days: [2, 6, 13] }
    };
    var reviews = PRESETS.spaced.days.slice();

    function model(revs) {
      // Stability-based forgetting curve. Each review boosts stability more when recall has dropped further.
      var S = 1, last = 0, pts = [], sorted = revs.slice().sort(function (a, b) { return a - b; });
      var events = sorted.map(function (d) { return d; });
      var ri = 0;
      for (var t = 0; t <= END; t += 0.25) {
        while (ri < events.length && events[ri] <= t) {
          var R = Math.exp(-(events[ri] - last) / S);
          S = S * (1 + 2.5 * (1 - R)) + 0.5;
          last = events[ri]; ri++;
        }
        pts.push([t, Math.exp(-(t - last) / S)]);
      }
      function at(day) { var p = pts[Math.round(day / 0.25)]; return p ? p[1] : 0; }
      return { pts: pts, exam: at(EXAM), month: at(END) };
    }

    el.innerHTML =
      '<div class="prose">' +
        '<p>Spreading the same amount of study across time beats massing it together for long-term retention. That is one of the most reliable findings in learning research. The best gap between sessions grows with how long you need to remember: the longer the horizon, the wider the spacing. ' + cite('cepeda2006') + '</p>' +
        '<p>Each review counts for more when some forgetting has happened first, as in the storage-strength demo. Schedule three reviews of a topic before an exam on day 14 and compare what you’d remember on exam day and a month later.</p>' +
      '</div>' +
      '<div class="card">' +
        '<div class="btn-row" role="group" aria-label="Preset schedules" style="margin-top:0">' +
          Object.keys(PRESETS).map(function (k) { return '<button class="btn btn-sm" data-preset="' + k + '">' + PRESETS[k].label + '</button>'; }).join('') +
        '</div>' +
        '<p class="small muted" id="tl-label" style="margin:0">Or choose review days yourself (up to 4). Day 0 is your first study session.</p>' +
        '<div class="timeline" role="group" aria-labelledby="tl-label" id="tl"></div>' +
        '<div class="chart-wrap" style="padding:8px"><svg class="chart" id="sp-chart" viewBox="0 0 640 260" role="img" aria-labelledby="sp-t"><title id="sp-t">Predicted recall over time</title></svg></div>' +
        '<div class="legend" style="margin-top:8px"><span style="--c:var(--sci)"><span class="sw"></span>Your schedule</span><span><svg width="22" height="10" aria-hidden="true" style="vertical-align:middle;margin-right:6px"><line x1="0" y1="5" x2="22" y2="5" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4"/></svg>Cramming (days 11\u201313), for comparison</span></div>' +
        '<div class="stat-row" aria-live="polite" id="sp-stats"></div>' +
      '</div>' +
      '<p class="muted small">Illustrative model, not data: recall decays exponentially, and each review raises stability more when recall had dropped further. Real forgetting depends on the material and the learner. ' + cite('cepeda2006') + ' summarizes the actual evidence.</p>';

    var tl = App.$('#tl', el);
    function drawTimeline() {
      var html = '';
      for (var d = 0; d < EXAM; d++) {
        if (d === 0) { html += '<button type="button" disabled aria-label="Day 0: first study session">Learn</button>'; continue; }
        var on = reviews.indexOf(d) >= 0;
        html += '<button type="button" data-day="' + d + '" aria-pressed="' + on + '" aria-label="Day ' + d + (on ? ', review scheduled' : '') + '">' + d + '</button>';
      }
      tl.innerHTML = html;
    }
    tl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-day]');
      if (!b) return;
      var d = +b.getAttribute('data-day');
      var i = reviews.indexOf(d);
      if (i >= 0) reviews.splice(i, 1);
      else { if (reviews.length >= 4) reviews.shift(); reviews.push(d); }
      update();
      var nb = App.$('[data-day="' + d + '"]', tl); if (nb) nb.focus();
    });
    App.$$('[data-preset]', el).forEach(function (b) {
      b.addEventListener('click', function () { reviews = PRESETS[b.getAttribute('data-preset')].days.slice(); update(); });
    });

    function update() {
      drawTimeline();
      var m = model(reviews);
      var cram = model(PRESETS.cram.days);
      var W = 640, H = 260, L = 44, R = 16, T = 14, B = 40;
      function x(t) { return L + t / END * (W - L - R); }
      function y(v) { return T + (1 - v) * (H - T - B); }
      function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join(' '); }
      var svg = '<title id="sp-t">Predicted recall over time. Your schedule: ' + Math.round(m.exam * 100) + '% on exam day, ' + Math.round(m.month * 100) + '% a month later.</title>' +
        [0, .25, .5, .75, 1].map(function (v) { return '<line class="grid-line" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (v * 100) + '%</text>'; }).join('') +
        '<line x1="' + x(EXAM) + '" x2="' + x(EXAM) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>' +
        '<text x="' + (x(EXAM) + 6) + '" y="' + (T + 12) + '" style="fill:var(--ink);font-weight:700">Exam</text>' +
        '<line x1="' + x(END) + '" x2="' + x(END) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 4"/>' +
        '<text x="' + (x(END) - 6) + '" y="' + (T + 12) + '" text-anchor="end">1 month later</text>' +
        [0, 7, 14, 21, 28, 35, 42].map(function (d) { return '<text x="' + x(d) + '" y="' + (H - B + 18) + '" text-anchor="middle">day ' + d + '</text>'; }).join('') +
        '<path d="' + path(cram.pts) + '" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>' +
        '<path d="' + path(m.pts) + '" fill="none" stroke="var(--sci)" stroke-width="3"/>' +
        reviews.map(function (d) { return '<circle cx="' + x(d) + '" cy="' + y(1) + '" r="5" fill="var(--sci)"/>'; }).join('') +
        '<circle cx="' + x(0) + '" cy="' + y(1) + '" r="5" fill="var(--ink)"/>';
      App.$('#sp-chart', el).innerHTML = svg;
      App.$('#sp-stats', el).innerHTML =
        '<div class="stat"><div class="k">Exam day (day 14)</div><div class="v">' + Math.round(m.exam * 100) + '%</div></div>' +
        '<div class="stat"><div class="k">A month after</div><div class="v">' + Math.round(m.month * 100) + '%</div></div>' +
        '<div class="stat"><div class="k">Cramming, for comparison</div><div class="v" style="font-size:1.2rem;padding-top:6px">' + Math.round(cram.exam * 100) + '% → ' + Math.round(cram.month * 100) + '%</div></div>';
    }
    update();
  }

  /* ======================================================================
     4. The desirable difficulties
     ====================================================================== */
  var DD = [
    {
      k: 'S', name: 'Spacing', sub: 'Spread study sessions out instead of massing them.',
      what: 'Return to the same material across days or weeks instead of in one long session.',
      why: 'Some forgetting between sessions makes each retrieval harder, and harder retrieval builds more storage strength.',
      ex: 'Instead of a 4-hour review the night before a biology exam, four 1-hour sessions spread across two weeks.',
      student: 'Put short reviews of earlier chapters on your calendar, not just the current one.',
      educator: 'Revisit earlier units in homework and quizzes; make finals cumulative.',
      refs: ['cepeda2006']
    },
    {
      k: 'I', name: 'Interleaving', sub: 'Mix related topics or problem types in one session.',
      what: 'Alternate between problem types or categories, such as t-tests, chi-square, and ANOVA, instead of practicing one type at a time.',
      why: 'Mixing forces you to decide which approach fits each problem and to notice what distinguishes similar categories.',
      ex: 'A statistics problem set where each problem could need any of the last three tests covered.',
      student: 'Once you know the methods, shuffle practice problems from several sections.',
      educator: 'Add mixed review sets after related problem types have each been introduced.',
      refs: ['kornell2008', 'rohrer2007', 'brunmair2019']
    },
    {
      k: 'R', name: 'Retrieval practice', sub: 'Test yourself instead of re-reading.',
      what: 'Pull information out of memory with quizzes, flashcards, practice problems, or blank-page recall.',
      why: 'Retrieving strengthens the memory and the route back to it. Checking the answer afterward fixes errors.',
      ex: 'After reading a chapter on the French Revolution, close the book and write its causes from memory, then check.',
      student: 'Replace a re-read with a self-test. Always check your answers.',
      educator: 'Frequent low-stakes quizzes with feedback; start-of-class recall prompts.',
      refs: ['roediger2006', 'rowland2014']
    },
    {
      k: 'G', name: 'Generation', sub: 'Produce answers before being shown them.',
      what: 'Try to generate an answer, a prediction, or an explanation before you see the solution.',
      why: 'Information you produce yourself is remembered better than information you only read, and even failed attempts prime you to learn the answer.',
      ex: 'Predict the result of an economics policy change before the lecture explains it.',
      student: 'Try practice problems before reading the worked solution; predict, then check.',
      educator: 'Pose a question before the explanation; use short pretests at the start of a unit.',
      refs: ['slamecka1978', 'kornell2009']
    },
    {
      k: 'V', name: 'Varying conditions', sub: 'Change the context and form of practice.',
      what: 'Practice in different places, with different examples and formats, and with different problem wordings.',
      why: 'Variation stops memory from depending on one specific context and supports transfer to new situations.',
      ex: 'Children who practiced tossing beanbags at varied distances did better at a new target distance than children who practiced only at that distance.',
      student: 'Study in more than one place; practice with problems worded differently from the textbook’s.',
      educator: 'Vary examples, representations, and question formats across the course.',
      refs: ['kerr1978', 'smith1978']
    }
  ];

  function sectionDifficulties(el) {
    var role = App.role();
    el.innerHTML =
      '<div class="prose"><p>The Bjorks call these <strong>desirable difficulties</strong>: conditions that slow apparent progress during practice but improve long-term retention and transfer ' + cite('bjork2011') + '. Open each one for what it is, why it works, and how to use it.</p></div>' +
      '<div class="dd-cards">' + DD.map(function (d, i) {
        return '<details class="dd"' + (i === 0 ? ' open' : '') + '><summary><span class="ico" aria-hidden="true">' + d.k + '</span><span><h3>' + d.name + '</h3><p>' + d.sub + '</p></span><span class="chev">' + App.icons.chev + '</span></summary>' +
          '<div class="dd-body"><dl>' +
            '<dt>What it is</dt><dd>' + d.what + '</dd>' +
            '<dt>Why it works</dt><dd>' + d.why + '</dd>' +
            '<dt>College example</dt><dd>' + d.ex + '</dd>' +
            '<dt>' + (role === 'educator' ? 'In your course' : 'Try this') + '</dt><dd>' + (role === 'educator' ? d.educator : d.student) + '</dd>' +
            '<dt>Evidence</dt><dd>' + cite.apply(null, d.refs) + '</dd>' +
          '</dl></div></details>';
      }).join('') + '</div>' +
      '<div class="callout warn" style="margin-top:1.6rem"><p><strong>The word that matters is “desirable.”</strong> Each of these helps only when the learner can meet the challenge. The next section covers when difficulty stops helping. ' + cite('bjork2020') + '</p></div>';
  }

  /* ======================================================================
     5. When difficulty backfires (boundary conditions + sorter)
     ====================================================================== */
  var BOUNDARIES = [
    {
      t: 'Too little prior knowledge',
      p: 'Difficulty helps when there’s enough working memory left to process it. With complex material (lots of interacting elements) and little background knowledge, added difficulty can overload working memory and backfire. The guidance that helps novices, such as worked examples, can become unnecessary or even harmful for more expert learners: the <em>expertise reversal effect</em>.',
      refs: ['kalyuga2003', 'chen2018', 'debruin2017']
    },
    {
      t: 'Retrieval with no way to succeed or correct',
      p: 'Testing builds learning best when attempts are followed by feedback. Failing to retrieve can still help, but mainly when the correct answer follows. Struggling with no feedback mostly means practicing errors.',
      refs: ['rowland2014', 'kornell2009']
    },
    {
      t: 'Interleaving the wrong things',
      p: 'Interleaving helps most when categories are similar and easy to confuse, because mixing highlights the differences. For very dissimilar categories, blocking can work as well or better, and a meta-analysis advises caution with some materials such as expository texts and word lists.',
      refs: ['carvalho2014', 'brunmair2019']
    },
    {
      t: 'Difficulty for its own sake',
      p: 'Hard-to-read fonts were once reported to improve retention. Later replications and a meta-analysis found no reliable benefit. Effort helps only when it goes into processing that builds understanding, such as retrieving, comparing, or generating, not into decoding a hard-to-read page.',
      refs: ['diemand2011', 'rummer2016', 'xie2018']
    }
  ];

  var SCENARIOS = [
    {
      s: 'First week of organic chemistry. Students get a mixed set of reaction-mechanism problems with no worked examples, no hints, and no answer key.',
      a: 'undesirable',
      e: 'Interleaving and generation can help, but these students lack the prior knowledge to engage with the difficulty, and there is no feedback. With this much element interactivity, the load swamps working memory. Better: start with worked examples, fade the guidance, and then mix problem types once each is familiar.',
      refs: ['kalyuga2003', 'chen2018']
    },
    {
      s: 'Weekly five-question, low-stakes quizzes covering this week’s material and one or two earlier units, with answers discussed right after.',
      a: 'desirable',
      e: 'Retrieval practice, spacing (earlier units come back), and feedback, all in one routine. This is the core pattern the research supports.',
      refs: ['roediger2006', 'rowland2014', 'cepeda2006']
    },
    {
      s: 'An instructor switches the lecture slides to a hard-to-read font so students will “process more deeply.”',
      a: 'undesirable',
      e: 'Perceptual disfluency doesn’t reliably improve learning. The added effort goes into reading the slide, not into thinking about the content.',
      refs: ['rummer2016', 'xie2018']
    },
    {
      s: 'Before a lecture on supply shocks, students answer three prediction questions. Most get them wrong. The lecture then explains the answers.',
      a: 'desirable',
      e: 'Unsuccessful retrieval attempts followed by the correct answer improve later learning. The wrong guesses prepare students to notice and remember the explanation.',
      refs: ['kornell2009']
    },
    {
      s: 'A student quizzes themselves with flashcards but never flips a card they can’t recall. They just move on.',
      a: 'undesirable',
      e: 'Self-testing is right; skipping the feedback is not. Without the answer, a failed retrieval teaches little and errors go uncorrected. Flip every card.',
      refs: ['rowland2014', 'kornell2009']
    },
    {
      s: 'After t-tests, chi-square, and ANOVA have each been taught, a statistics problem set mixes all three so students must decide which test applies.',
      a: 'desirable',
      e: 'These are similar, easily confused categories that students already know individually. That is exactly where interleaving helps most: choosing the method is the skill exams demand.',
      refs: ['rohrer2007', 'brunmair2019', 'carvalho2014']
    }
  ];

  function sectionBackfire(el) {
    var answers = store.get('sci_sorter', {});
    el.innerHTML =
      '<div class="prose">' +
        '<p>“Desirable” is doing real work in “desirable difficulties.” The Bjorks stress that many difficulties are undesirable. A difficulty is desirable when it triggers the encoding and retrieval processes that support learning <strong>and</strong> the learner is equipped to respond to it successfully. ' + cite('bjork2011', 'bjork2020') + '</p>' +
        '<p>Research since then has mapped where the line falls. Four boundary conditions, each with peer-reviewed evidence:</p>' +
      '</div>' +
      '<div class="boundary">' + BOUNDARIES.map(function (b, i) {
        return '<div class="card"><h3>' + (i + 1) + '. ' + b.t + '</h3><p>' + b.p + '</p><p class="small" style="margin:0">' + cite.apply(null, b.refs) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="callout"><p><strong>The rule of thumb.</strong> ' + App.forRole(
        'Struggle <em>with</em> feedback, not struggle in the dark. If you can’t make progress at all, get a worked example or help first, then come back to the harder practice.',
        'Scaffold first, then fade. Pair every retrieval opportunity with feedback. Interleave confusable topics once each is familiar. And put the effort into thinking about the content, not into decoding the materials.') + '</p></div>' +

      '<h2>Sort it: desirable or undesirable?</h2>' +
      '<p class="prose">Six scenarios from college courses. Decide for each one, then see the reasoning and evidence.</p>' +
      '<div id="sorter">' + SCENARIOS.map(function (sc, i) {
        return '<div class="sorter-item" id="sc-' + i + '">' +
          '<p class="scenario"><strong>' + (i + 1) + '.</strong> ' + sc.s + '</p>' +
          '<div class="mr-buttons" role="group" aria-label="Scenario ' + (i + 1) + '">' +
            '<button type="button" class="choice" data-sc="' + i + '" data-v="desirable">Desirable</button>' +
            '<button type="button" class="choice" data-sc="' + i + '" data-v="undesirable">Undesirable</button>' +
          '</div>' +
          '<div class="verdict" aria-live="polite"></div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div id="sorter-score" aria-live="polite"></div>' +
      '<details style="margin-top:1.6rem"><summary><strong>Evidence for this section</strong></summary><ul class="ref-mini" style="margin-top:.8rem">' +
        ['bjork2011', 'bjork2020', 'kalyuga2003', 'chen2018', 'debruin2017', 'rowland2014', 'kornell2009', 'carvalho2014', 'brunmair2019', 'diemand2011', 'rummer2016', 'xie2018', 'weissgerber2021'].map(function (k) {
          return '<li>' + App.formatRef(App.REFS[k]) + '</li>';
        }).join('') +
      '</ul></details>';

    function show(i) {
      var sc = SCENARIOS[i], given = answers[i];
      var item = App.$('#sc-' + i, el);
      App.$$('[data-sc="' + i + '"]', item).forEach(function (b) {
        var v = b.getAttribute('data-v');
        b.setAttribute('aria-pressed', String(v === given));
        b.classList.toggle('correct', v === sc.a);
        b.classList.toggle('wrong', v === given && v !== sc.a);
      });
      var right = given === sc.a;
      App.$('.verdict', item).innerHTML = '<div class="callout ' + (right ? 'good' : 'bad') + '" style="margin:0"><p><span class="verdict-label">' + (right ? '✓ Right: ' : '✗ Not quite: ') + 'this is ' + sc.a + '.</span> ' + sc.e + ' ' + cite.apply(null, sc.refs) + '</p></div>';
    }
    function score() {
      var n = Object.keys(answers).length;
      if (n < SCENARIOS.length) { App.$('#sorter-score', el).innerHTML = ''; return; }
      var c = SCENARIOS.filter(function (sc, i) { return answers[i] === sc.a; }).length;
      store.set('sci_sorter_done', true);
      markSeen('backfire');
      App.$('#sorter-score', el).innerHTML = '<div class="callout good"><p><strong>' + c + ' of ' + SCENARIOS.length + ' sorted correctly.</strong> The pattern: the good difficulties make you <em>think about the content</em> and come with a path to success (prior knowledge, feedback). The bad ones add effort without either.</p></div>';
    }
    Object.keys(answers).forEach(function (i) { show(+i); });
    score();
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sc]');
      if (!b) return;
      var i = +b.getAttribute('data-sc');
      if (answers[i]) return; // first answer counts
      answers[i] = b.getAttribute('data-v');
      store.set('sci_sorter', answers);
      show(i);
      score();
    });
  }

  /* ======================================================================
     6. Why we get fooled
     ====================================================================== */
  function sectionFooled(el) {
    el.innerHTML =
      '<div class="prose">' +
        '<p>If desirable difficulties work so well, why don’t people choose them? Because the signals we use to judge our own learning point the wrong way.</p>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><h3>Fluency feels like mastery</h3><p>When material is easy to process, such as re-reading familiar notes or solving the fifth problem of the same type, it <em>feels</em> known. That feeling reflects current retrieval strength, not storage strength. In the painter study, most people still rated massing as more effective after their own test showed otherwise. ' + cite('kornell2008') + '</p></div>' +
        '<div class="card"><h3>Effort feels like failure</h3><p>Learners often read the effort of a strategy as a sign that they’re learning poorly, which steers them away from effective but effortful strategies such as interleaving and retrieval practice. ' + cite('kirkjohnson2019') + '</p></div>' +
        '<div class="card"><h3>Even in real classrooms</h3><p>In introductory college physics, students in active-learning sessions learned more than students in polished lectures, yet <em>felt</em> they had learned less. The extra cognitive effort was taken as a sign of poorer learning. ' + cite('deslauriers2019') + '</p></div>' +
        '<div class="card"><h3>' + App.forRole('What to do about it', 'What this means for teaching') + '</h3><p>' + App.forRole(
          'Don’t trust the feeling. Trust a delayed test. If you can recall and use it tomorrow, without notes, you’ve learned it. Expect good studying to feel slower and harder.',
          'Tell students in advance that effective practice will feel harder and slower, and why. Without that framing, they may abandon the methods, or rate the course lower. Show them the evidence, including their own results from a demo like the ones in this site.') + '</p></div>' +
      '</div>' +
      '<div class="callout" style="margin-top:1.6rem"><p>This is the misconception the quote is about. Easy feels effective, so we prefer it. Bjork’s advice is to break away from that feeling: the most effective ways of learning are often not the ones that make learning easy. ' + cite('bjorkyan2014') + '</p></div>';
  }

  var RENDER = {
    strength: sectionStrength, performance: sectionPerformance, spacing: sectionSpacing,
    difficulties: sectionDifficulties, backfire: sectionBackfire, fooled: sectionFooled
  };
  var TITLES = {
    strength: 'Storage strength and retrieval strength',
    performance: 'Performance is not learning',
    spacing: 'Spacing: when you study matters',
    difficulties: 'The desirable difficulties',
    backfire: 'When difficulty is undesirable',
    fooled: 'Why we get fooled'
  };

  App.register('science', {
    title: function (params) { return TITLES[params[0]] || 'Understand the science'; },
    render: function (root, params) {
      var id = RENDER[params[0]] ? params[0] : 'strength';
      var intro = id === 'strength' && !params[0];
      root.innerHTML =
        App.viewHead('science', TITLES[id],
          intro ? App.forRole('Six short sections on why easy studying misleads you, and what works instead. Each has something to try.',
            'Six short sections: the theory, the core evidence, the boundary conditions, and the metacognitive illusions that make desirable difficulties a hard sell.') : '') +
        subnav(id) +
        '<section id="sci-body" class="fade-in"></section>' +
        pager(id) +
        (id === 'fooled' ? App.nextPaths('science') : '');
      RENDER[id](App.$('#sci-body', root));
      markSeen(id);
    }
  });
})();
