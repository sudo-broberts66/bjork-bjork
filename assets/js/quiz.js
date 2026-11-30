/* Pathway 3: Myth vs. reality. Ten statements, a confidence rating, and evidence for each. */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store;
  var cite = App.cite;

  var ITEMS = [
    {
      s: 'Re-reading your notes and textbook is one of the most effective ways to study.',
      a: 'myth',
      e: 'Re-reading is among the most common study habits, but a major review rated it <strong>low utility</strong>: it builds familiarity more than durable memory. Practice testing and spaced practice were the two techniques rated high utility.',
      student: 'Swap one re-read for a self-test: close the book and write what you remember, then check.',
      educator: 'Students default to re-reading. Teach the alternative explicitly, and give them practice questions to retrieve with.',
      refs: ['dunlosky2013']
    },
    {
      s: 'If practice feels smooth and easy, that’s a good sign you’re learning the material well.',
      a: 'myth',
      e: 'Fluency during practice reflects current performance, not long-term learning. Conditions that make practice feel easy, like blocking and massing, often produce less lasting learning than conditions that make it feel harder.',
      student: 'Judge your studying by a delayed self-test, not by how smoothly the session went.',
      educator: 'Smooth in-class practice is a weak signal of learning; look at delayed, cumulative performance.',
      refs: ['soderstrom2015', 'kornell2008']
    },
    {
      s: 'Tests are for measuring what you know. Taking one doesn’t change how well you’ll remember the material.',
      a: 'myth',
      e: 'Taking a test is itself a powerful learning event. Retrieval practice produces better long-term retention than spending the same time restudying: the <strong>testing effect</strong>.',
      student: 'Use practice tests to learn, not only to check yourself the night before.',
      educator: 'Frequent low-stakes quizzes are a teaching tool, not just an assessment tool.',
      refs: ['roediger2006', 'rowland2014']
    },
    {
      s: 'For long-term retention, spreading study time across several sessions beats cramming the same amount of time into one.',
      a: 'reality',
      e: 'The spacing effect is one of the most robust findings in memory research. The best gap between sessions grows with how long you need to remember the material.',
      student: 'Start earlier, not longer: several short sessions beat one long one.',
      educator: 'Build spaced revisits into the syllabus, and make exams cumulative so spacing pays off.',
      refs: ['cepeda2006']
    },
    {
      s: 'Once you know the methods, mixing different types of problems in one practice session usually leads to better test performance than practicing one type at a time.',
      a: 'reality',
      e: 'Interleaved practice is harder during practice but leads to better later performance, especially when the problem types are similar enough to be confused. It is weaker or absent for very dissimilar categories.',
      student: 'Shuffle practice problems from several sections so you must choose the method.',
      educator: 'Add mixed review sets once each problem type has been introduced.',
      refs: ['rohrer2007', 'brunmair2019']
    },
    {
      s: 'Students learn more when teaching is matched to their preferred learning style (visual, auditory, or kinesthetic).',
      a: 'myth',
      e: 'Learners do have preferences, but a careful review found virtually no evidence for the claim that matching instruction to a learning style improves learning. Few studies even used a design capable of testing it.',
      student: 'Your preference doesn’t limit how you can learn. Choose strategies by evidence, such as retrieval and spacing.',
      educator: 'Match the representation to the content (diagrams for spatial ideas), not to a learner “type.”',
      refs: ['pashler2008']
    },
    {
      s: 'Making errors during practice harms learning, so it’s best to avoid situations where you might get things wrong.',
      a: 'myth',
      e: 'Unsuccessful retrieval attempts can <strong>enhance</strong> later learning, as long as the correct answer follows. Avoiding all errors often means avoiding the challenging retrieval that builds memory.',
      student: 'Attempt the problem before looking at the solution, then study the solution carefully.',
      educator: 'Pretests and prediction questions are worthwhile even when most students get them wrong, if you follow up with the answers.',
      refs: ['kornell2009']
    },
    {
      s: 'Any extra difficulty, like a hard-to-read font, improves learning, because effort is what counts.',
      a: 'myth',
      e: 'Only some difficulties are desirable: those that trigger useful processing and that the learner can overcome. Hard-to-read fonts don’t reliably help, and difficulty that overwhelms a learner’s prior knowledge can hurt.',
      student: 'Make the thinking hard, not the reading. If you’re totally stuck, get a worked example first.',
      educator: 'Remove barriers that add load without learning, and keep the productive challenge.',
      refs: ['bjork2020', 'xie2018', 'chen2018']
    },
    {
      s: 'Students in active-learning classes often feel they learned less than students in polished lectures, even when they actually learned more.',
      a: 'reality',
      e: 'In a study of introductory college physics, students learned more from active instruction but rated their learning lower. The extra cognitive effort was read as a sign of poorer learning.',
      student: 'Feeling confused in an active class doesn’t mean it isn’t working.',
      educator: 'Tell students up front why active methods feel harder; it helps them stick with them.',
      refs: ['deslauriers2019']
    },
    {
      s: 'Worked examples and step-by-step guidance help beginners most, but the same support can become less helpful, or even counterproductive, as learners gain expertise.',
      a: 'reality',
      e: 'This is the <strong>expertise reversal effect</strong>. What reduces overload for novices becomes redundant for experts, so the right level of difficulty shifts as knowledge grows.',
      student: 'Use worked examples when a topic is new, then switch to solving problems on your own.',
      educator: 'Scaffold first, then fade guidance as students gain expertise.',
      refs: ['kalyuga2003']
    }
  ];
  var CONF = [['guess', 'Guessing'], ['fair', 'Fairly sure'], ['certain', 'Certain']];

  App.register('quiz', {
    title: 'Myth vs. reality',
    render: function (root) {
      var st = { i: 0, answers: [] }; // {a, conf, correct}
      var cur = { a: null, conf: null, checked: false };
      App.progress.mark('quiz', 'visited');

      root.innerHTML =
        App.viewHead('quiz', 'Myth or reality?',
          App.forRole('Ten beliefs about studying. Decide whether each is a myth or reality, and say how sure you are. The confident misses are the interesting ones.',
            'Ten widely held beliefs about learning. Check your own assumptions, then consider running it as a class opener: students’ confident misses are a good way into the research.')) +
        '<div id="stage"></div>' +
        '<div id="after"></div>';

      var stage = App.$('#stage', root);

      function draw() {
        if (st.i >= ITEMS.length) return drawSummary();
        var it = ITEMS[st.i];
        stage.innerHTML =
          '<div class="card">' +
            '<div class="step-meta"><span>Statement ' + (st.i + 1) + ' of ' + ITEMS.length + '</span><span>' + st.answers.filter(function (a) { return a.correct; }).length + ' correct so far</span></div>' +
            '<div class="progress-bar" aria-hidden="true"><span style="width:' + App.pct(st.i, ITEMS.length) + '%"></span></div>' +
            '<p class="statement" id="stmt">“' + it.s + '”</p>' +
            '<div class="mr-buttons" role="group" aria-labelledby="stmt">' +
              '<button type="button" class="choice" data-a="myth" aria-pressed="' + (cur.a === 'myth') + '">Myth</button>' +
              '<button type="button" class="choice" data-a="reality" aria-pressed="' + (cur.a === 'reality') + '">Reality</button>' +
            '</div>' +
            '<div class="confidence"><span class="confidence-label" id="conf-l">How sure are you?</span>' +
              '<div class="seg" role="group" aria-labelledby="conf-l">' + CONF.map(function (c) {
                return '<button type="button" data-conf="' + c[0] + '" aria-pressed="' + (cur.conf === c[0]) + '">' + c[1] + '</button>';
              }).join('') + '</div></div>' +
            '<div id="fb" aria-live="polite"></div>' +
            '<div class="btn-row"><button class="btn btn-primary" id="check" ' + (cur.a && cur.conf ? '' : 'disabled') + '>Check</button></div>' +
          '</div>';
        App.$$('[data-a]', stage).forEach(function (b) {
          b.addEventListener('click', function () { if (cur.checked) return; cur.a = b.getAttribute('data-a'); draw(); App.$('[data-a="' + cur.a + '"]', stage).focus(); });
        });
        App.$$('[data-conf]', stage).forEach(function (b) {
          b.addEventListener('click', function () { if (cur.checked) return; cur.conf = b.getAttribute('data-conf'); draw(); App.$('[data-conf="' + cur.conf + '"]', stage).focus(); });
        });
        App.$('#check', stage).addEventListener('click', check);
      }

      function check() {
        var it = ITEMS[st.i];
        if (cur.checked) { st.i++; cur = { a: null, conf: null, checked: false }; draw(); var h = App.$('.statement', stage); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } return; }
        cur.checked = true;
        var correct = cur.a === it.a;
        st.answers.push({ a: cur.a, conf: cur.conf, correct: correct });
        App.$$('[data-a]', stage).forEach(function (b) {
          var v = b.getAttribute('data-a');
          b.classList.toggle('correct', v === it.a);
          b.classList.toggle('wrong', v === cur.a && !correct);
          b.disabled = true;
        });
        App.$$('[data-conf]', stage).forEach(function (b) { b.disabled = true; });
        App.$('#fb', stage).innerHTML =
          '<div class="callout ' + (correct ? 'good' : 'bad') + '" style="margin-top:1.2rem"><p><strong>' + (correct ? '✓ Correct.' : '✗ Not quite.') + ' It’s a ' + it.a + '.</strong> ' + it.e + ' ' + cite.apply(null, it.refs) + '</p>' +
          '<p style="margin-top:.6em"><strong>' + App.forRole('Try this:', 'In your teaching:') + '</strong> ' + App.forRole(it.student, it.educator) + '</p></div>';
        var btn = App.$('#check', stage);
        btn.disabled = false;
        btn.innerHTML = (st.i === ITEMS.length - 1 ? 'See my results ' : 'Next statement ') + App.icons.arrow;
        btn.focus();
      }

      function drawSummary() {
        var correct = st.answers.filter(function (a) { return a.correct; }).length;
        var confMiss = [];
        st.answers.forEach(function (a, i) { if (!a.correct && a.conf !== 'guess') confMiss.push(i); });
        var byConf = {};
        CONF.forEach(function (c) { byConf[c[0]] = { n: 0, c: 0 }; });
        st.answers.forEach(function (a) { byConf[a.conf].n++; if (a.correct) byConf[a.conf].c++; });
        var prev = store.get('quiz_best', null);
        store.set('quiz_best', Math.max(prev || 0, correct));
        store.set('quiz_last', correct);
        App.progress.mark('quiz', 'done');

        stage.innerHTML =
          '<div class="card fade-in">' +
            '<h2 style="margin-top:0">' + correct + ' of ' + ITEMS.length + ' correct</h2>' +
            '<div class="stat-row">' + CONF.map(function (c) {
              var b = byConf[c[0]];
              return '<div class="stat"><div class="k">When ' + c[1].toLowerCase() + '</div><div class="v">' + (b.n ? b.c + '/' + b.n : '—') + '</div></div>';
            }).join('') + '</div>' +
            (confMiss.length
              ? '<h3>Your confident misses</h3><p class="muted">These are the beliefs worth revisiting: you felt sure, and the evidence points the other way.</p><ul class="miss-list">' +
                confMiss.map(function (i) { return '<li>“' + ITEMS[i].s + '” <strong>It’s a ' + ITEMS[i].a + '.</strong> ' + cite.apply(null, ITEMS[i].refs) + '</li>'; }).join('') + '</ul>'
              : '<div class="callout good"><p><strong>No confident misses.</strong> Your confidence tracked the evidence well. Most people are confidently wrong on at least one of these, usually re-reading, fluency, or learning styles.</p></div>') +
            '<div class="callout"><p>Most of these myths share one root: <strong>what feels easy feels effective</strong>. That’s the misconception the Bjork quote asks us to break away from. ' + cite('bjorkyan2014') + '</p></div>' +
            (App.role() === 'educator' ? '<p><strong>Using this in class:</strong> have students answer individually with confidence ratings, then reveal the class distribution before the explanations. Their confident misses make the case better than a lecture would.</p>' : '') +
            '<div class="btn-row"><a class="btn btn-primary" href="#/apply">Put it to work: Apply it ' + App.icons.arrow + '</a><button class="btn" id="again">Take it again</button></div>' +
          '</div>';
        App.$('#again', stage).addEventListener('click', function () { st = { i: 0, answers: [] }; cur = { a: null, conf: null, checked: false }; App.$('#after', root).innerHTML = ''; draw(); });
        App.$('#after', root).innerHTML = App.nextPaths('quiz');
      }

      draw();
    }
  });
})();
