/* Home: the quote, the big idea, and the four pathways. */
(function () {
  'use strict';
  var App = window.App;

  App.register('home', {
    title: '',
    render: function (root) {
      var role = App.role();
      var rec = role === 'educator'
        ? { science: 'Suggested first stop for educators' }
        : { experience: 'Suggested first stop for students' };

      var delayed = App.retrievalDelayedStatus ? App.retrievalDelayedStatus() : null;
      var banner = '';
      if (delayed && delayed.ready) {
        banner = '<div class="banner"><p><strong>Your delayed word test is ready.</strong> It has been ' + delayed.elapsedLabel +
          ' since you studied the word pairs. See how much stuck.</p><a class="btn btn-sm btn-primary" style="--c:var(--exp)" href="#/experience/retrieval">Take the delayed test</a></div>';
      }

      root.innerHTML =
        '<section class="hero" aria-labelledby="home-title">' +
          '<h1 id="home-title" class="visually-hidden" tabindex="-1">Make It Hard, In a Good Way</h1>' +
          '<figure class="quote fade-in">' +
            '<span class="quote-mark" aria-hidden="true">“</span>' +
            '<blockquote><p>The most important message is that learners should break away from ' +
              '<span class="hl">the misconception that the most effective ways of learning are those that make learning easy.</span></p></blockquote>' +
            '<figcaption>Robert A. Bjork &amp; Veronica X. Yan, 2014 ' + App.cite('bjorkyan2014') +
              '<br><span class="small">The idea behind it, <em>desirable difficulties</em>, comes from decades of work by Elizabeth L. Bjork and Robert A. Bjork at UCLA.</span></figcaption>' +
          '</figure>' +
        '</section>' +

        banner +

        '<section aria-labelledby="idea-h">' +
          '<h2 id="idea-h">The big idea in 60 seconds</h2>' +
          '<div class="big-idea">' +
            '<div class="item"><div class="num">1</div><h3>Easy feels like learning</h3><p>Re-reading, highlighting, and repeating the same problem type feel smooth. That smoothness is <em>performance in the moment</em>, and it fades fast. ' + App.cite('soderstrom2015') + '</p></div>' +
            '<div class="item"><div class="num">2</div><h3>Some struggle builds memory</h3><p>Spacing study out, mixing topics, and testing yourself make practice feel harder and slower, yet they produce learning that lasts and transfers. ' + App.cite('bjork2011') + '</p></div>' +
            '<div class="item"><div class="num">3</div><h3>Not all difficulty is good</h3><p>A difficulty is <em>desirable</em> only if you can rise to it, with enough prior knowledge and feedback. Confusion with no way forward just slows you down. ' + App.cite('bjork2020') + '</p></div>' +
          '</div>' +
        '</section>' +

        '<section aria-labelledby="paths-h">' +
          '<h2 id="paths-h">Choose a pathway</h2>' +
          '<p class="muted" style="max-width:64ch">Four routes through the same idea. Take them in any order. ' +
            (role === 'educator'
              ? 'You’re viewing the <strong>educator</strong> version, which adds teaching moves, course design, and the research details. Switch to Student at the top to see what your students would see.'
              : 'You’re viewing the <strong>student</strong> version. Teaching a course? Switch to Educator at the top.') +
          '</p>' +
          '<div class="paths">' +
            App.PATH_ORDER.map(function (k) { return App.pathCard(k, { rec: rec[k] }); }).join('') +
          '</div>' +
        '</section>';
    }
  });
})();
