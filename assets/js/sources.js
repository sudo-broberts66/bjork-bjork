/* Reference list. Every citation in the site points here.
   Each entry was checked (authors, year, venue, volume, pages, DOI) before publishing. */
(function () {
  'use strict';
  var App = window.App;

  var R = {
    bjorkyan2014: {
      short: 'Bjork &amp; Yan, 2014', group: 'quote',
      text: 'Bjork, R. A., &amp; Yan, V. X. (2014). The increasing importance of learning how to learn. In M. A. McDaniel, R. F. Frey, S. M. Fitzpatrick, &amp; H. L. Roediger (Eds.), <i>Integrating cognitive science with innovative teaching in STEM disciplines</i>. Washington University in St. Louis.',
      url: 'https://openscholarship.wustl.edu/circle_book/10',
      note: 'Source of the quote on the home page. The sentence is often attributed to Elizabeth and Robert Bjork together; it appears in this chapter by Robert Bjork and Veronica Yan, and it sums up the idea that runs through the Bjorks’ joint work.'
    },
    bjork1992: {
      short: 'Bjork &amp; Bjork, 1992', group: 'theory',
      text: 'Bjork, R. A., &amp; Bjork, E. L. (1992). A new theory of disuse and an old theory of stimulus fluctuation. In A. F. Healy, S. M. Kosslyn, &amp; R. M. Shiffrin (Eds.), <i>From learning processes to cognitive processes: Essays in honor of William K. Estes</i> (Vol. 2, pp. 35–67). Erlbaum.'
    },
    bjork2011: {
      short: 'Bjork &amp; Bjork, 2011', group: 'theory',
      text: 'Bjork, E. L., &amp; Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher, R. W. Pew, L. M. Hough, &amp; J. R. Pomerantz (Eds.), <i>Psychology and the real world: Essays illustrating fundamental contributions to society</i> (pp. 56–64). Worth.',
      url: 'https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf'
    },
    bjork2020: {
      short: 'Bjork &amp; Bjork, 2020', group: 'theory',
      text: 'Bjork, R. A., &amp; Bjork, E. L. (2020). Desirable difficulties in theory and practice. <i>Journal of Applied Research in Memory and Cognition, 9</i>(4), 475–479.',
      doi: '10.1016/j.jarmac.2020.09.003'
    },
    soderstrom2015: {
      short: 'Soderstrom &amp; Bjork, 2015', group: 'theory',
      text: 'Soderstrom, N. C., &amp; Bjork, R. A. (2015). Learning versus performance: An integrative review. <i>Perspectives on Psychological Science, 10</i>(2), 176–199.',
      doi: '10.1177/1745691615569000'
    },
    kornell2008: {
      short: 'Kornell &amp; Bjork, 2008', group: 'evidence',
      text: 'Kornell, N., &amp; Bjork, R. A. (2008). Learning concepts and categories: Is spacing the “enemy of induction”? <i>Psychological Science, 19</i>(6), 585–592.',
      doi: '10.1111/j.1467-9280.2008.02127.x'
    },
    roediger2006: {
      short: 'Roediger &amp; Karpicke, 2006', group: 'evidence',
      text: 'Roediger, H. L., &amp; Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. <i>Psychological Science, 17</i>(3), 249–255.',
      doi: '10.1111/j.1467-9280.2006.01693.x'
    },
    rowland2014: {
      short: 'Rowland, 2014', group: 'evidence',
      text: 'Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. <i>Psychological Bulletin, 140</i>(6), 1432–1463.',
      doi: '10.1037/a0037559'
    },
    cepeda2006: {
      short: 'Cepeda et al., 2006', group: 'evidence',
      text: 'Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., &amp; Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. <i>Psychological Bulletin, 132</i>(3), 354–380.',
      doi: '10.1037/0033-2909.132.3.354'
    },
    rohrer2007: {
      short: 'Rohrer &amp; Taylor, 2007', group: 'evidence',
      text: 'Rohrer, D., &amp; Taylor, K. (2007). The shuffling of mathematics problems improves learning. <i>Instructional Science, 35</i>, 481–498.',
      doi: '10.1007/s11251-007-9015-8'
    },
    slamecka1978: {
      short: 'Slamecka &amp; Graf, 1978', group: 'evidence',
      text: 'Slamecka, N. J., &amp; Graf, P. (1978). The generation effect: Delineation of a phenomenon. <i>Journal of Experimental Psychology: Human Learning and Memory, 4</i>(6), 592–604.',
      doi: '10.1037/0278-7393.4.6.592'
    },
    smith1978: {
      short: 'Smith, Glenberg, &amp; Bjork, 1978', group: 'evidence',
      text: 'Smith, S. M., Glenberg, A., &amp; Bjork, R. A. (1978). Environmental context and human memory. <i>Memory &amp; Cognition, 6</i>(4), 342–353.',
      doi: '10.3758/BF03197465'
    },
    kerr1978: {
      short: 'Kerr &amp; Booth, 1978', group: 'evidence',
      text: 'Kerr, R., &amp; Booth, B. (1978). Specific and varied practice of motor skill. <i>Perceptual and Motor Skills, 46</i>(2), 395–401.',
      doi: '10.1177/003151257804600201'
    },
    dunlosky2013: {
      short: 'Dunlosky et al., 2013', group: 'evidence',
      text: 'Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., &amp; Willingham, D. T. (2013). Improving students’ learning with effective learning techniques: Promising directions from cognitive and educational psychology. <i>Psychological Science in the Public Interest, 14</i>(1), 4–58.',
      doi: '10.1177/1529100612453266'
    },
    pashler2008: {
      short: 'Pashler et al., 2008', group: 'evidence',
      text: 'Pashler, H., McDaniel, M., Rohrer, D., &amp; Bjork, R. (2008). Learning styles: Concepts and evidence. <i>Psychological Science in the Public Interest, 9</i>(3), 105–119.',
      doi: '10.1111/j.1539-6053.2009.01038.x'
    },
    kornell2009: {
      short: 'Kornell, Hays, &amp; Bjork, 2009', group: 'boundary',
      text: 'Kornell, N., Hays, M. J., &amp; Bjork, R. A. (2009). Unsuccessful retrieval attempts enhance subsequent learning. <i>Journal of Experimental Psychology: Learning, Memory, and Cognition, 35</i>(4), 989–998.',
      doi: '10.1037/a0015729'
    },
    deslauriers2019: {
      short: 'Deslauriers et al., 2019', group: 'evidence',
      text: 'Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., &amp; Kestin, G. (2019). Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. <i>Proceedings of the National Academy of Sciences, 116</i>(39), 19251–19257.',
      doi: '10.1073/pnas.1821936116'
    },
    kirkjohnson2019: {
      short: 'Kirk-Johnson et al., 2019', group: 'evidence',
      text: 'Kirk-Johnson, A., Galla, B. M., &amp; Fraundorf, S. H. (2019). Perceiving effort as poor learning: The misinterpreted-effort hypothesis of how experienced effort and perceived learning relate to study strategy choice. <i>Cognitive Psychology, 115</i>, 101237.',
      doi: '10.1016/j.cogpsych.2019.101237'
    },
    /* --- When difficulty is undesirable --- */
    kalyuga2003: {
      short: 'Kalyuga et al., 2003', group: 'boundary',
      text: 'Kalyuga, S., Ayres, P., Chandler, P., &amp; Sweller, J. (2003). The expertise reversal effect. <i>Educational Psychologist, 38</i>(1), 23–31.',
      doi: '10.1207/S15326985EP3801_4'
    },
    chen2018: {
      short: 'Chen et al., 2018', group: 'boundary',
      text: 'Chen, O., Castro-Alonso, J. C., Paas, F., &amp; Sweller, J. (2018). Undesirable difficulty effects in the learning of high-element interactivity materials. <i>Frontiers in Psychology, 9</i>, 1483.',
      doi: '10.3389/fpsyg.2018.01483'
    },
    debruin2017: {
      short: 'de Bruin &amp; van Merriënboer, 2017', group: 'boundary',
      text: 'de Bruin, A. B. H., &amp; van Merriënboer, J. J. G. (2017). Bridging cognitive load and self-regulated learning research: A complementary approach to contemporary issues in educational research. <i>Learning and Instruction, 51</i>, 1–9.'
    },
    carvalho2014: {
      short: 'Carvalho &amp; Goldstone, 2014', group: 'boundary',
      text: 'Carvalho, P. F., &amp; Goldstone, R. L. (2014). Putting category learning in order: Category structure and temporal arrangement affect the benefit of interleaved over blocked study. <i>Memory &amp; Cognition, 42</i>(3), 481–495.',
      doi: '10.3758/s13421-013-0371-0'
    },
    brunmair2019: {
      short: 'Brunmair &amp; Richter, 2019', group: 'boundary',
      text: 'Brunmair, M., &amp; Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. <i>Psychological Bulletin, 145</i>(11), 1029–1052.',
      doi: '10.1037/bul0000209'
    },
    diemand2011: {
      short: 'Diemand-Yauman et al., 2011', group: 'boundary',
      text: 'Diemand-Yauman, C., Oppenheimer, D. M., &amp; Vaughan, E. B. (2011). Fortune favors the bold (and the italicized): Effects of disfluency on educational outcomes. <i>Cognition, 118</i>(1), 111–115.',
      doi: '10.1016/j.cognition.2010.09.012'
    },
    rummer2016: {
      short: 'Rummer et al., 2016', group: 'boundary',
      text: 'Rummer, R., Schweppe, J., &amp; Schwede, A. (2016). Fortune is fickle: Null-effects of disfluency on learning outcomes. <i>Metacognition and Learning, 11</i>(1), 57–70.',
      doi: '10.1007/s11409-015-9151-5'
    },
    xie2018: {
      short: 'Xie et al., 2018', group: 'boundary',
      text: 'Xie, H., Zhou, Z., &amp; Liu, Q. (2018). Null effects of perceptual disfluency on learning outcomes in a text-based educational context: A meta-analysis. <i>Educational Psychology Review, 30</i>, 745–771.',
      doi: '10.1007/s10648-018-9442-x',
      note: 'A later reanalysis found reporting errors in this meta-analysis; its null result for transfer held up, while its recall and moderator results are less certain (Weissgerber, Brunmair, &amp; Rummer, 2021).'
    },
    weissgerber2021: {
      short: 'Weissgerber et al., 2021', group: 'boundary',
      text: 'Weissgerber, S. C., Brunmair, M., &amp; Rummer, R. (2021). Null and void? Errors in meta-analysis on perceptual disfluency and recommendations to improve meta-analytical reproducibility. <i>Educational Psychology Review, 33</i>.',
      doi: '10.1007/s10648-020-09579-1'
    }
  };
  App.REFS = R;

  App.formatRef = function (r) {
    var link = r.doi ? 'https://doi.org/' + r.doi : r.url;
    return r.text + (link ? ' <a href="' + link + '" target="_blank" rel="noopener">' + (r.doi ? 'doi:' + r.doi : 'Read online') + '</a>' : '');
  };

  var GROUPS = [
    ['quote', 'The quote'],
    ['theory', 'Theory and reviews'],
    ['evidence', 'Key evidence'],
    ['boundary', 'When difficulty is undesirable: boundary conditions']
  ];

  function surname(r) { return r.text.replace(/<[^>]+>/g, '').toLowerCase(); }

  App.register('sources', {
    title: 'Sources',
    render: function (root, params) {
      var target = params[0];
      root.innerHTML =
        '<header class="view-head"><div class="eyebrow">References</div><h1 tabindex="-1">Sources</h1>' +
        '<p class="lede">Peer-reviewed articles and scholarly chapters behind every claim on this site. Select a DOI to open the original.</p></header>' +
        '<div class="callout"><p><strong>About the quote.</strong> ' + R.bjorkyan2014.note + '</p></div>' +
        GROUPS.map(function (g) {
          var items = Object.keys(R).filter(function (k) { return R[k].group === g[0]; })
            .sort(function (a, b) { return surname(R[a]).localeCompare(surname(R[b])); });
          return '<h2>' + g[1] + '</h2><ul class="ref-list">' + items.map(function (k) {
            return '<li id="ref-' + k + '"' + (k === target ? ' class="is-target"' : '') + '>' + App.formatRef(R[k]) +
              (R[k].note && k !== 'bjorkyan2014' ? '<br><span class="muted small">' + R[k].note + '</span>' : '') + '</li>';
          }).join('') + '</ul>';
        }).join('') +
        '<p class="muted small" style="margin-top:2rem">Models and charts marked “illustrative” on this site are teaching simplifications inspired by these sources. They are not data from the studies.</p>';
      if (target) {
        var el = document.getElementById('ref-' + target);
        if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 30);
      }
    }
  });
})();
