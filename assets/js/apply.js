/* Pathway 4: Apply it. Students build a study plan; educators build a course plan. */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store;
  var esc = App.esc;
  var cite = App.cite;

  /* ---------- date helpers (local dates, no time zones) ---------- */
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { var p = String(s).split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function dayDiff(a, b) { return Math.round((b - a) / 86400000); }
  function fmt(d) { return DOW[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
  function weekStart(d) { var x = new Date(d); var off = (x.getDay() + 6) % 7; x.setDate(x.getDate() - off); return x; }

  function copyText(text, btn) {
    function done(ok) {
      var old = btn.innerHTML;
      btn.innerHTML = ok ? 'Copied' : 'Copy failed';
      App.announce(ok ? 'Copied to clipboard' : 'Copy failed');
      setTimeout(function () { btn.innerHTML = old; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
    } else fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
      } catch (e) { done(false); }
    }
  }
  function download(name, text, type) {
    try {
      var blob = new Blob([text], { type: type });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) { App.announce('Download is not available in this browser.'); }
  }

  /* ======================================================================
     Student planner
     ====================================================================== */
  var ACTIVITIES = [
    { t: 'Blank-page recall', d: 'Close your notes. Write everything you remember about each topic. Then check your notes and fill the gaps in a different color.' },
    { t: 'Mixed practice questions', d: 'Do practice problems from these topics in shuffled order, so you have to decide which method fits. Check every answer.' },
    { t: 'Flashcard self-test', d: 'Say the answer before you flip. Flip every card, including the ones you missed, and re-test the misses at the end.' },
    { t: 'Explain it', d: 'Teach each topic out loud (to a friend, or an empty chair) without notes. Then check what you left out.' }
  ];
  var CAP = { 20: 2, 30: 3, 45: 4, 60: 5 };
  var OFFSETS = [1, 3, 7, 14, 21];

  function buildStudentPlan(inp) {
    var t0 = today();
    var exam = parseIso(inp.exam);
    if (!exam) return { error: 'Choose a valid exam date.' };
    var span = dayDiff(t0, exam);
    if (span < 1) return { error: 'Choose an exam date after today.' };
    var topics = inp.topics.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 15);
    if (!topics.length) return { error: 'Add at least one topic, one per line.' };
    var avail = [];
    for (var i = 0; i < span; i++) {
      var d = addDays(t0, i);
      if (inp.days.indexOf(d.getDay()) >= 0) avail.push(d);
    }
    if (!avail.length) return { error: 'None of your study days fall before the exam. Select more days.' };
    var cap = CAP[inp.minutes] || 3;
    var lastIdx = avail.length - 1;

    // Map date -> session index
    var idxOf = {};
    avail.forEach(function (d, k) { idxOf[iso(d)] = k; });
    function snap(target) { // first available index on/after target date, before the final review day
      for (var k = 0; k < lastIdx; k++) if (dayDiff(target, avail[k]) >= 0) return k;
      return -1;
    }
    var sessions = avail.map(function (d) { return { date: d, items: [] }; });
    var reviewable = lastIdx > 0 ? lastIdx : 1;
    var introSpan = Math.max(1, Math.floor(reviewable * 0.45));

    topics.forEach(function (tp, ti) {
      var first = Math.min(lastIdx > 0 ? lastIdx - 1 : 0, Math.floor(ti * introSpan / topics.length));
      if (lastIdx === 0) first = 0;
      sessions[first].items.push({ topic: tp, first: true });
      OFFSETS.forEach(function (off) {
        var k = snap(addDays(avail[first], off));
        if (k > first) sessions[k].items.push({ topic: tp, first: false });
      });
    });

    // Enforce capacity: push overflow reviews forward.
    for (var s = 0; s < lastIdx; s++) {
      var items = sessions[s].items;
      // dedupe topics within a session
      var seen = {};
      sessions[s].items = items = items.filter(function (it) { if (seen[it.topic]) return false; seen[it.topic] = 1; return true; });
      while (items.length > cap) {
        var ri = -1;
        for (var q = items.length - 1; q >= 0; q--) if (!items[q].first) { ri = q; break; }
        if (ri < 0) break;
        var moved = items.splice(ri, 1)[0];
        if (s + 1 < lastIdx) sessions[s + 1].items.push(moved);
      }
    }
    // Interleave: sessions with a single topic pick up the least recently practiced earlier topic.
    var lastSeen = {};
    for (var s2 = 0; s2 < lastIdx; s2++) {
      var its = sessions[s2].items;
      if (its.length === 1) {
        var cand = Object.keys(lastSeen).filter(function (t) { return t !== its[0].topic; })
          .sort(function (a, b) { return lastSeen[a] - lastSeen[b]; })[0];
        if (cand) its.push({ topic: cand, first: false, mixed: true });
      }
      its.forEach(function (it) { lastSeen[it.topic] = s2; });
    }
    // Final session: mixed practice test across everything
    sessions[lastIdx].items = topics.map(function (tp) { return { topic: tp, first: false }; });
    sessions[lastIdx].final = true;

    var act = 0;
    var out = sessions.filter(function (x) { return x.items.length; }).map(function (x) {
      if (x.final) return x;
      var hasFirst = x.items.some(function (it) { return it.first; });
      x.activity = hasFirst && x.items.length === 1 ? ACTIVITIES[0] : ACTIVITIES[act++ % ACTIVITIES.length];
      return x;
    });
    return { course: inp.course, exam: exam, sessions: out, span: span, minutes: inp.minutes, topics: topics };
  }

  function planText(p) {
    var lines = ['Study plan: ' + (p.course || 'My course') + ' (exam ' + fmt(p.exam) + ')', ''];
    p.sessions.forEach(function (s) {
      lines.push(fmt(s.date) + ' (~' + p.minutes + ' min): ' + (s.final ? 'Final mixed practice test, all topics. Then sleep.' : s.activity.t + ': ' + s.items.map(function (i) { return i.topic; }).join(', ')));
    });
    lines.push(fmt(p.exam) + ': EXAM');
    lines.push('', 'Rules: close your notes before you check them; mix topics; always check your answers; space it out.');
    return lines.join('\n');
  }

  function planIcs(p) {
    function esc2(s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
    function d8(d) { return iso(d).replace(/-/g, ''); }
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var ev = p.sessions.map(function (s, i) {
      var title = (s.final ? 'Final mixed self-test' : s.activity.t) + ' · ' + (p.course || 'Study');
      var desc = s.final ? 'Mixed practice test across all topics. Check every answer. Then sleep.' : s.activity.d + '\nTopics: ' + s.items.map(function (x) { return x.topic; }).join(', ');
      return ['BEGIN:VEVENT', 'UID:dd-' + d8(s.date) + '-' + i + '@desirable-difficulties', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + d8(s.date), 'DTEND;VALUE=DATE:' + d8(addDays(s.date, 1)),
        'SUMMARY:' + esc2(title), 'DESCRIPTION:' + esc2(desc), 'END:VEVENT'].join('\r\n');
    });
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Make It Hard In a Good Way//Study Plan//EN', 'CALSCALE:GREGORIAN']
      .concat(ev).concat(['END:VCALENDAR']).join('\r\n');
  }

  function renderStudent(el) {
    var saved = store.get('plan_student', null);
    var t0 = today();
    var inp = saved || {
      course: '', exam: iso(addDays(t0, 21)), minutes: 30, days: [1, 2, 3, 4, 5],
      topics: 'Topic 1\nTopic 2\nTopic 3\nTopic 4\nTopic 5\nTopic 6'
    };
    if (saved && parseIso(saved.exam) && dayDiff(t0, parseIso(saved.exam)) < 1) inp.exam = iso(addDays(t0, 21));

    el.innerHTML =
      '<div class="grid-2">' +
        '<form class="card no-print" id="sf" novalidate>' +
          '<h2 style="margin-top:0">Your exam</h2>' +
          '<div class="field"><label for="course">Course</label><input type="text" id="course" placeholder="e.g., Intro to Psychology" value="' + esc(inp.course) + '"></div>' +
          '<div class="field"><label for="exam">Exam date</label><input type="date" id="exam" min="' + iso(addDays(t0, 1)) + '" value="' + esc(inp.exam) + '"></div>' +
          '<div class="field"><label for="topics">Topics, one per line</label><span class="hint" id="topics-hint">Chapters, lectures, or problem types. Up to 15.</span><textarea id="topics" aria-describedby="topics-hint" rows="7">' + esc(inp.topics) + '</textarea></div>' +
          '<div class="field"><label for="minutes">Time per session</label><select id="minutes">' +
            [20, 30, 45, 60].map(function (m) { return '<option value="' + m + '"' + (+inp.minutes === m ? ' selected' : '') + '>' + m + ' minutes</option>'; }).join('') +
          '</select></div>' +
          '<fieldset class="field" style="border:0;padding:0;margin:0 0 1rem"><legend class="label" style="font-weight:700;margin-bottom:6px">Days you can study</legend><div class="days">' +
            [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<label><input type="checkbox" name="day" value="' + d + '"' + (inp.days.indexOf(d) >= 0 ? ' checked' : '') + '> ' + DOW[d] + '</label>'; }).join('') +
          '</div></fieldset>' +
          '<div id="err" role="alert"></div>' +
          '<div class="btn-row" style="margin-bottom:0"><button class="btn btn-primary" type="submit">Build my plan ' + App.icons.arrow + '</button></div>' +
        '</form>' +
        '<div class="card no-print"><h2 style="margin-top:0">How the plan works</h2>' +
          '<ul>' +
            '<li><strong>Spaced:</strong> each topic comes back after about 1, 3, 7, 14, and 21 days, as time allows. ' + cite('cepeda2006') + '</li>' +
            '<li><strong>Retrieval first:</strong> every session starts with your notes closed. ' + cite('roediger2006') + '</li>' +
            '<li><strong>Interleaved:</strong> sessions mix two or more topics so you practice choosing the right approach. ' + cite('rohrer2007') + '</li>' +
            '<li><strong>Feedback built in:</strong> always check your answers. Struggle without feedback isn’t a desirable difficulty. ' + cite('rowland2014') + '</li>' +
          '</ul>' +
          '<p class="muted small">Expect these sessions to feel harder than re-reading. That’s the point. If a topic is brand new or you’re completely stuck, study a worked example first, then come back to self-testing. ' + cite('kalyuga2003') + '</p>' +
        '</div>' +
      '</div>' +
      '<div id="plan-out"></div>';

    var form = App.$('#sf', el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        course: App.$('#course', el).value.trim(),
        exam: App.$('#exam', el).value,
        topics: App.$('#topics', el).value,
        minutes: +App.$('#minutes', el).value,
        days: App.$$('input[name=day]:checked', el).map(function (c) { return +c.value; })
      };
      store.set('plan_student', data);
      var p = buildStudentPlan(data);
      if (p.error) { App.$('#err', el).innerHTML = '<div class="feedback bad">' + p.error + '</div>'; App.$('#plan-out', el).innerHTML = ''; return; }
      App.$('#err', el).innerHTML = '';
      drawPlan(p, true);
      App.progress.mark('apply', 'done');
    });

    function drawPlan(p, scroll) {
      var out = App.$('#plan-out', el);
      var weeks = {};
      var order = [];
      p.sessions.forEach(function (s) {
        var k = iso(weekStart(s.date));
        if (!weeks[k]) { weeks[k] = []; order.push(k); }
        weeks[k].push(s);
      });
      out.innerHTML =
        '<section class="card fade-in" style="margin-top:1.6rem" aria-labelledby="plan-h">' +
          '<h2 id="plan-h" tabindex="-1" style="margin-top:0">Your plan' + (p.course ? ': ' + esc(p.course) : '') + '</h2>' +
          '<p class="muted">' + p.sessions.length + ' sessions of about ' + p.minutes + ' minutes before your exam on <strong>' + fmt(p.exam) + '</strong>.</p>' +
          (p.span < 7 ? '<div class="callout warn"><p><strong>Short runway.</strong> With fewer than 7 days, there’s little room for spacing. This plan does what it can. Next time, start two to three weeks out; the same total time will go further.</p></div>' : '') +
          '<div class="btn-row no-print">' +
            '<button class="btn btn-sm" id="print">Print</button>' +
            '<button class="btn btn-sm" id="copy">Copy as text</button>' +
            '<button class="btn btn-sm" id="ics">Add to calendar (.ics)</button>' +
          '</div>' +
          order.map(function (k) {
            var ws = parseIso(k);
            return '<div class="plan-week"><h3>Week of ' + MON[ws.getMonth()] + ' ' + ws.getDate() + '</h3>' +
              weeks[k].map(function (s) {
                if (s.final) {
                  return '<div class="session"><div class="date">' + fmt(s.date) + '<small>~' + p.minutes + ' min</small></div><div class="what"><strong>Final mixed self-test</strong><span class="muted small">One or two questions from every topic, in random order. Check every answer, note weak spots, then get a full night’s sleep.</span><div class="topics">' + s.items.map(function (i) { return '<span class="topic-pill">' + esc(i.topic) + '</span>'; }).join('') + '</div></div></div>';
                }
                return '<div class="session"><div class="date">' + fmt(s.date) + '<small>~' + p.minutes + ' min</small></div><div class="what">' +
                  '<strong>' + s.activity.t + '</strong><span class="muted small">' + s.activity.d + '</span>' +
                  '<div class="topics">' + s.items.map(function (i) { return '<span class="topic-pill' + (i.first ? ' new' : '') + '">' + esc(i.topic) + (i.first ? ' · first pass' : '') + '</span>'; }).join('') + '</div>' +
                '</div></div>';
              }).join('') + '</div>';
          }).join('') +
          '<div class="session exam"><div class="date">' + fmt(p.exam) + '</div><div class="what"><strong>Exam day</strong><span class="muted small">No new studying needed. A short warm-up recall is fine.</span></div></div>' +
          '<div class="legend" style="margin-top:12px"><span><span class="topic-pill new">topic · first pass</span> first self-test on a topic</span><span><span class="topic-pill">topic</span> spaced review</span></div>' +
        '</section>';
      App.$('#print', out).addEventListener('click', function () { window.print(); });
      App.$('#copy', out).addEventListener('click', function (e) { copyText(planText(p), e.currentTarget); });
      App.$('#ics', out).addEventListener('click', function () { download('study-plan.ics', planIcs(p), 'text/calendar'); });
      if (scroll) { var h = App.$('#plan-h', out); h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: App.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }
    }

    if (saved) { var p = buildStudentPlan(inp); if (!p.error) drawPlan(p, false); }
  }

  /* ======================================================================
     Educator course-plan builder
     ====================================================================== */
  var PRACTICES = [
    { g: 'Retrieval practice', items: [
      { id: 'quiz', t: 'Weekly low-stakes quiz', d: '3–5 questions, little or no grade weight, answers reviewed right after.', refs: ['roediger2006', 'rowland2014'], on: true },
      { id: 'warmup', t: 'Start-of-class retrieval warm-up', d: 'Two or three minutes: “Write down what you remember from last class.” Then discuss.', refs: ['roediger2006'], on: true },
      { id: 'pretest', t: 'Pre-questions before new topics', d: 'Ask students to predict or answer before you teach it; the lesson provides the answers.', refs: ['kornell2009'], on: false }
    ] },
    { g: 'Spacing', items: [
      { id: 'spiral', t: 'Quizzes revisit earlier units', d: 'Each quiz includes items from one and three weeks back, and occasionally further.', refs: ['cepeda2006'], on: true },
      { id: 'cumulative', t: 'Cumulative exams', d: 'Each exam includes earlier material, so spaced review pays off for students.', refs: ['cepeda2006'], on: true }
    ] },
    { g: 'Interleaving and generation', items: [
      { id: 'mixed', t: 'Mixed problem sets', d: 'Once related problem types are each introduced, mix them so students must choose the method.', refs: ['rohrer2007', 'brunmair2019'], on: true },
      { id: 'predict', t: 'Predict-before-reveal in lecture', d: 'Pause before results, demos, or derivations and have students commit to a prediction.', refs: ['slamecka1978'], on: false }
    ] },
    { g: 'Guardrails: keep difficulties desirable', items: [
      { id: 'worked', t: 'Worked examples first, then fade', d: 'For new procedures, show complete worked examples, then partial ones, then independent problems.', refs: ['kalyuga2003', 'chen2018'], on: true },
      { id: 'feedback', t: 'Feedback on every retrieval activity', d: 'No quiz or warm-up without the answers afterward.', refs: ['rowland2014'], on: true }
    ] },
    { g: 'Communication', items: [
      { id: 'explain', t: 'Explain the approach to students', d: 'In week 1 and before the first exam: why practice will feel harder, and why that’s good.', refs: ['deslauriers2019', 'kirkjohnson2019'], on: true }
    ] }
  ];
  function allPractices() { var a = []; PRACTICES.forEach(function (g) { a = a.concat(g.items); }); return a; }

  function studentMessage(course, on) {
    var c = course || 'this course';
    var parts = [];
    parts.push('Welcome to ' + c + '! A quick note on how this course is designed, because some of it may feel harder than you expect.');
    parts.push('Research on learning shows that the study methods that feel easiest, such as re-reading notes or doing twenty problems of the same type in a row, often produce the least lasting learning. Methods that feel harder in the moment produce learning that sticks. Psychologists call these "desirable difficulties."');
    var list = [];
    if (on.quiz) list.push('short, low-stakes quizzes most weeks (practice for your memory, not a judgment of you)');
    if (on.warmup) list.push('a quick recall question at the start of class');
    if (on.spiral || on.cumulative) list.push('earlier material coming back in quizzes' + (on.cumulative ? ' and exams' : ''));
    if (on.mixed) list.push('mixed problem sets where you have to figure out which method applies');
    if (on.pretest || on.predict) list.push('questions before I explain something, which you are not expected to get right yet');
    if (list.length) parts.push('So in ' + c + ' you will see ' + list.join('; ') + '.');
    parts.push('When this feels effortful, or you get things wrong in practice, that is usually a sign it is working, not a sign that you are doing badly. ' + (on.feedback ? 'You will always get the answers and feedback afterward. ' : '') + (on.worked ? 'For new procedures, we will start with worked examples before you practice on your own.' : ''));
    parts.push('Try the same approach on your own: close your notes and test yourself, space your studying over several days, and mix topics. It will feel slower. It works better.');
    return parts.join('\n\n');
  }

  function renderEducator(el) {
    var saved = store.get('plan_educator', null);
    var inp = saved || { course: '', weeks: 15, on: {} };
    if (!saved) allPractices().forEach(function (p) { inp.on[p.id] = p.on; });

    el.innerHTML =
      '<form class="card no-print" id="ef" novalidate>' +
        '<div class="grid-2">' +
          '<div class="field"><label for="ecourse">Course</label><input type="text" id="ecourse" placeholder="e.g., BIO 201: Genetics" value="' + esc(inp.course) + '"></div>' +
          '<div class="field"><label for="eweeks">Weeks in the term</label><input type="number" id="eweeks" min="4" max="20" value="' + (+inp.weeks || 15) + '"></div>' +
        '</div>' +
        '<h2 style="margin-top:.4rem">Choose your practices</h2>' +
        '<p class="muted small">Recommended starting points are pre-selected. Each links to its evidence.</p>' +
        PRACTICES.map(function (g) {
          return '<fieldset style="border:0;padding:0;margin:0 0 1rem"><legend><h3 style="margin:.6rem 0 .2rem;font-size:1.05rem">' + g.g + '</h3></legend>' +
            g.items.map(function (p) {
              return '<label class="check-row"><input type="checkbox" name="pr" value="' + p.id + '"' + (inp.on[p.id] ? ' checked' : '') + '><span><strong>' + p.t + '</strong> <span class="desc">' + p.d + ' ' + cite.apply(null, p.refs) + '</span></span></label>';
            }).join('') + '</fieldset>';
        }).join('') +
        '<div class="btn-row" style="margin-bottom:0"><button class="btn btn-primary" type="submit">Build my course plan ' + App.icons.arrow + '</button></div>' +
      '</form>' +
      '<div id="plan-out"></div>';

    App.$('#ef', el).addEventListener('submit', function (e) {
      e.preventDefault();
      var on = {};
      allPractices().forEach(function (p) { on[p.id] = false; });
      App.$$('input[name=pr]:checked', el).forEach(function (c) { on[c.value] = true; });
      var weeks = Math.max(4, Math.min(20, parseInt(App.$('#eweeks', el).value, 10) || 15));
      var data = { course: App.$('#ecourse', el).value.trim(), weeks: weeks, on: on };
      store.set('plan_educator', data);
      draw(data, true);
      App.progress.mark('apply', 'done');
    });

    function draw(d, scroll) {
      var on = d.on;
      var chosen = allPractices().filter(function (p) { return on[p.id]; });
      var exams = on.cumulative ? [Math.round(d.weeks / 3), Math.round(2 * d.weeks / 3), d.weeks] : [];
      var rows = '';
      if (on.quiz || on.spiral) {
        for (var w = 1; w <= d.weeks; w++) {
          var spaced = on.spiral ? [w - 1, w - 3, w - 7].filter(function (x) { return x >= 1; }) : [];
          var isExam = exams.indexOf(w) >= 0;
          rows += '<tr><th scope="row">' + w + '</th><td>' + (w === 1 ? 'Course intro' : 'Week ' + (w - 1) + ' content') + '</td><td>' + (spaced.length ? spaced.map(function (x) { return 'Wk ' + x; }).join(', ') : '—') + '</td><td>' +
            (isExam ? '<strong>' + (w === d.weeks ? 'Final exam' : 'Exam') + ' (cumulative)</strong>' : (on.mixed && w > 3 ? 'Mixed problem set' : '')) + '</td></tr>';
        }
      }
      var msg = studentMessage(d.course, on);
      var out = App.$('#plan-out', el);
      out.innerHTML =
        '<section class="card fade-in" style="margin-top:1.6rem" aria-labelledby="eplan-h">' +
          '<h2 id="eplan-h" tabindex="-1" style="margin-top:0">Desirable-difficulty plan' + (d.course ? ': ' + esc(d.course) : '') + '</h2>' +
          '<div class="btn-row no-print"><button class="btn btn-sm" id="print">Print</button><button class="btn btn-sm" id="copy-plan">Copy plan as text</button></div>' +
          (chosen.length ? '<h3>Your practices</h3><ul>' + chosen.map(function (p) { return '<li><strong>' + p.t + '.</strong> ' + p.d + ' ' + cite.apply(null, p.refs) + '</li>'; }).join('') + '</ul>'
            : '<div class="callout warn"><p>No practices selected yet. Choose at least one above.</p></div>') +
          (rows ? '<h3>Week-by-week quiz map</h3><p class="muted small">Each quiz mixes new material with items from one, three, and seven weeks back, an expanding schedule.</p>' +
            '<div class="table-scroll"><table class="week-table"><thead><tr><th scope="col">Week</th><th scope="col">New in quiz</th><th scope="col">Spaced review from</th><th scope="col">Also</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '') +
          '<h3>Guardrails</h3><ul>' +
            (on.worked ? '' : '<li><strong>Consider worked examples for new procedures.</strong> Without them, novices facing complex material can be overloaded, and the difficulty stops being desirable. ' + cite('kalyuga2003', 'chen2018') + '</li>') +
            (on.feedback ? '' : '<li><strong>Add feedback to every retrieval activity.</strong> Testing helps most when answers follow. ' + cite('rowland2014') + '</li>') +
            '<li>Interleave <em>confusable</em> topics after each is familiar. Mixing unrelated topics gains little. ' + cite('carvalho2014', 'brunmair2019') + '</li>' +
            '<li>Make the thinking hard, not the materials. Hard-to-read slides don’t help. ' + cite('xie2018') + '</li>' +
            '<li>Expect students to feel they are learning less, especially early. Explain why, and consider waiting until after the first exam to collect mid-term feedback on the approach. ' + cite('deslauriers2019') + '</li>' +
          '</ul>' +
          '<h3>A message for your students</h3>' +
          '<p class="muted small">Edit it to fit your voice. Students who understand why practice feels harder are more likely to stick with it.</p>' +
          '<div class="message-box" id="msg">' + esc(msg) + '</div>' +
          '<div class="btn-row no-print"><button class="btn btn-sm" id="copy-msg">Copy message</button></div>' +
        '</section>';
      App.$('#print', out).addEventListener('click', function () { window.print(); });
      App.$('#copy-msg', out).addEventListener('click', function (e) { copyText(msg, e.currentTarget); });
      App.$('#copy-plan', out).addEventListener('click', function (e) {
        var t = ['Desirable-difficulty plan' + (d.course ? ': ' + d.course : ''), ''];
        chosen.forEach(function (p) { t.push('- ' + p.t + ': ' + p.d); });
        if (rows) {
          t.push('', 'Quiz map:');
          for (var w = 1; w <= d.weeks; w++) {
            var sp = on.spiral ? [w - 1, w - 3, w - 7].filter(function (x) { return x >= 1; }) : [];
            t.push('Week ' + w + ': new' + (sp.length ? ' + review of weeks ' + sp.join(', ') : '') + (exams.indexOf(w) >= 0 ? ' + cumulative exam' : ''));
          }
        }
        t.push('', 'Message to students:', msg);
        copyText(t.join('\n'), e.currentTarget);
      });
      if (scroll) { var h = App.$('#eplan-h', out); h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: App.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }
    }

    if (saved) draw(inp, false);
  }

  App.register('apply', {
    title: 'Apply it',
    render: function (root) {
      App.progress.mark('apply', 'visited');
      var role = App.role();
      root.innerHTML =
        App.viewHead('apply', role === 'educator' ? 'Design desirable difficulty into your course' : 'Build a study plan that makes it hard, in a good way',
          role === 'educator'
            ? 'Choose evidence-based practices, get a week-by-week quiz map with spaced review, guardrails against undesirable difficulty, and a message that explains the approach to students.'
            : 'Enter your exam date and topics. You’ll get a spaced, mixed, self-testing schedule you can print or add to your calendar.') +
        '<div class="seg no-print" role="group" aria-label="Plan type" style="margin-bottom:1.4rem">' +
          '<button type="button" data-r="student" aria-pressed="' + (role === 'student') + '">Student study plan</button>' +
          '<button type="button" data-r="educator" aria-pressed="' + (role === 'educator') + '">Educator course plan</button>' +
        '</div>' +
        '<div id="apply-body"></div>' +
        '<div class="no-print">' + App.nextPaths('apply') + '</div>';
      App.$$('[data-r]', root).forEach(function (b) { b.addEventListener('click', function () { App.setRole(b.getAttribute('data-r')); }); });
      if (role === 'educator') renderEducator(App.$('#apply-body', root));
      else renderStudent(App.$('#apply-body', root));
    }
  });
})();
