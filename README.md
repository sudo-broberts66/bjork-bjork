# Make It Hard, In a Good Way

An interactive guide to **desirable difficulties** for college students and educators, built around this sentence:

> "The most important message is that learners should break away from the misconception that the most effective ways of learning are those that make learning easy."
> — Robert A. Bjork & Veronica X. Yan (2014), *The increasing importance of learning how to learn*

The sentence is often attributed to Elizabeth and Robert Bjork together. It comes from the chapter above, and it sums up the idea that runs through the Bjorks' joint work on desirable difficulties.

## Four pathways

| Pathway | What you do |
| --- | --- |
| **Experience it** | Take two short experiments. *Whose painting is it?* compares blocked and interleaved study (after Kornell & Bjork, 2008). *Re-read or recall?* compares restudy and retrieval practice, with predictions and an optional delayed test (after Roediger & Karpicke, 2006). |
| **Understand the science** | Six sections: storage vs. retrieval strength (with a simulator), performance vs. learning, a spacing simulator, the five desirable difficulties, **when difficulty is undesirable** (four evidence-based boundary conditions and a scenario sorter), and why we get fooled. |
| **Myth vs. reality** | Ten common beliefs about learning, each with a confidence rating, an explanation, and its source. |
| **Apply it** | Students get a spaced, interleaved, retrieval-based study plan (print, copy, or `.ics` calendar export). Educators get a course plan with a week-by-week spaced quiz map, guardrails, and a message explaining the approach to students. |

A **Student / Educator** toggle in the header changes the framing, examples, and the Apply tool.

## Running it

It's a static site with no build step and no dependencies.

- **Locally:** open `index.html` in a browser. It works from `file://`.
- **GitHub Pages:** Settings → Pages → deploy from this branch, root folder.

Progress, experiment results, reflections, and saved plans stay in the browser's `localStorage`. If storage is blocked, the site still works and simply doesn't remember anything. Nothing is sent anywhere. The only external request is for Google Fonts, and the site falls back to system fonts without it.

## Files

```
index.html               page shell, header, citation dialog
assets/styles.css        design tokens, light/dark themes, layout, print styles
assets/js/store.js       safe localStorage wrapper
assets/js/router.js      hash router, role/theme/progress, shared helpers, citations
assets/js/sources.js     reference list (single source of truth) and the Sources page
assets/js/hub.js         home page
assets/js/experience.js  the two experiments
assets/js/science.js     the six science sections and simulators
assets/js/quiz.js        myth vs. reality quiz
assets/js/apply.js       student study planner and educator course planner
```

To add or fix a citation, edit `assets/js/sources.js`. Every in-text citation (`App.cite('id')`) opens that entry.

## Accuracy notes

- Citations were checked (authors, year, venue, volume, pages, DOI) before publishing.
- The storage-strength simulator, the spacing simulator, and the performance-vs-learning chart are **illustrative models**, labeled as such on the page. They are not data from the studies.
- The experiments are demonstrations. With six items per condition, an individual's result is noisy, and the page says so.

## Sources

**The quote**
- Bjork, R. A., & Yan, V. X. (2014). The increasing importance of learning how to learn. In M. A. McDaniel, R. F. Frey, S. M. Fitzpatrick, & H. L. Roediger (Eds.), *Integrating cognitive science with innovative teaching in STEM disciplines*. Washington University in St. Louis. https://openscholarship.wustl.edu/circle_book/10

**Theory and reviews**
- Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher et al. (Eds.), *Psychology and the real world* (pp. 56–64). Worth.
- Bjork, R. A., & Bjork, E. L. (1992). A new theory of disuse and an old theory of stimulus fluctuation. In A. F. Healy et al. (Eds.), *From learning processes to cognitive processes* (Vol. 2, pp. 35–67). Erlbaum.
- Bjork, R. A., & Bjork, E. L. (2020). Desirable difficulties in theory and practice. *Journal of Applied Research in Memory and Cognition, 9*(4), 475–479. https://doi.org/10.1016/j.jarmac.2020.09.003
- Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance: An integrative review. *Perspectives on Psychological Science, 10*(2), 176–199. https://doi.org/10.1177/1745691615569000

**Key evidence**
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
- Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. (2019). Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. *PNAS, 116*(39), 19251–19257. https://doi.org/10.1073/pnas.1821936116
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266
- Kerr, R., & Booth, B. (1978). Specific and varied practice of motor skill. *Perceptual and Motor Skills, 46*(2), 395–401. https://doi.org/10.1177/003151257804600201
- Kirk-Johnson, A., Galla, B. M., & Fraundorf, S. H. (2019). Perceiving effort as poor learning. *Cognitive Psychology, 115*, 101237. https://doi.org/10.1016/j.cogpsych.2019.101237
- Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science, 19*(6), 585–592. https://doi.org/10.1111/j.1467-9280.2008.02127.x
- Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: Concepts and evidence. *Psychological Science in the Public Interest, 9*(3), 105–119. https://doi.org/10.1111/j.1539-6053.2009.01038.x
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science, 17*(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science, 35*, 481–498. https://doi.org/10.1007/s11251-007-9015-8
- Slamecka, N. J., & Graf, P. (1978). The generation effect: Delineation of a phenomenon. *JEP: Human Learning and Memory, 4*(6), 592–604. https://doi.org/10.1037/0278-7393.4.6.592
- Smith, S. M., Glenberg, A., & Bjork, R. A. (1978). Environmental context and human memory. *Memory & Cognition, 6*(4), 342–353. https://doi.org/10.3758/BF03197465

**When difficulty is undesirable: boundary conditions**
- Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin, 145*(11), 1029–1052. https://doi.org/10.1037/bul0000209
- Carvalho, P. F., & Goldstone, R. L. (2014). Putting category learning in order. *Memory & Cognition, 42*(3), 481–495. https://doi.org/10.3758/s13421-013-0371-0
- Chen, O., Castro-Alonso, J. C., Paas, F., & Sweller, J. (2018). Undesirable difficulty effects in the learning of high-element interactivity materials. *Frontiers in Psychology, 9*, 1483. https://doi.org/10.3389/fpsyg.2018.01483
- de Bruin, A. B. H., & van Merriënboer, J. J. G. (2017). Bridging cognitive load and self-regulated learning research. *Learning and Instruction, 51*, 1–9.
- Diemand-Yauman, C., Oppenheimer, D. M., & Vaughan, E. B. (2011). Fortune favors the bold (and the italicized). *Cognition, 118*(1), 111–115. https://doi.org/10.1016/j.cognition.2010.09.012
- Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist, 38*(1), 23–31. https://doi.org/10.1207/S15326985EP3801_4
- Kornell, N., Hays, M. J., & Bjork, R. A. (2009). Unsuccessful retrieval attempts enhance subsequent learning. *JEP: Learning, Memory, and Cognition, 35*(4), 989–998. https://doi.org/10.1037/a0015729
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432–1463. https://doi.org/10.1037/a0037559
- Rummer, R., Schweppe, J., & Schwede, A. (2016). Fortune is fickle: Null-effects of disfluency on learning outcomes. *Metacognition and Learning, 11*(1), 57–70. https://doi.org/10.1007/s11409-015-9151-5
- Weissgerber, S. C., Brunmair, M., & Rummer, R. (2021). Null and void? Errors in meta-analysis on perceptual disfluency. *Educational Psychology Review, 33*. https://doi.org/10.1007/s10648-020-09579-1
- Xie, H., Zhou, Z., & Liu, Q. (2018). Null effects of perceptual disfluency on learning outcomes in a text-based educational context: A meta-analysis. *Educational Psychology Review, 30*, 745–771. https://doi.org/10.1007/s10648-018-9442-x

---

Not affiliated with or endorsed by the Bjork Learning and Forgetting Lab.
