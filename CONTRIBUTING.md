# Contributing

Thanks for helping! Most contributions are content: a new concept, a better question or follow-up, a problem, a design. Content lives in plain JavaScript files under `content/`. The course is **Python-only** for coding.

## Add a coding problem

Add one `P({...})` call to the matching `content/dsa-*.js` file:

```js
P({id:"w99", tp:"warm", t:"Count the vowels", d:"E", pr:2,
  p:`Return how many vowels are in <code>s</code>, ignoring case.`,
  sig:"count_vowels(s)",
  T:[["count_vowels('hello')","2"], ["count_vowels('')","0"], ["count_vowels('AEIOU')","5"]],
  h:[`Loop with <code>for ch in s.lower():</code>`],
  sol:R`def count_vowels(s):
    return sum(ch in "aeiou" for ch in s.lower())`,
  why:`One pass: O(n) time, O(1) space.`,
  lc:"optional-leetcode-slug"});
```

| Field | Meaning |
|---|---|
| `id` | Unique, short. Never change it once published: saved progress uses it. |
| `tp` | Topic id from `content/topics.js`. |
| `d` | Difficulty: `E`, `M` or `H`. |
| `pr` | Priority: 1 must do, 2 very likely, 3 good to know, 4 nice to have. |
| `p` | The statement, as HTML, in your own words. Don't copy text from other sites. |
| `sig` | Function signature. The starter code is `def <sig>: pass`. |
| `st` | Optional: custom starter code, used instead of `sig`. |
| `T` | Tests, as `[call, expected]` pairs of Python expressions. Run uses the first 2, Submit uses all of them. |
| `h` | Hints, from gentle to strong. |
| `hz` | The three steps of the Hints tab: `[what you need to know, how it fits together, the plan]`. Never the answer. |
| `sol`, `why` | Reference solution and its Big-O. `R` is `String.raw`. |
| `pre` | Optional helpers: `"ll"` for linked lists, `"tree"` for binary trees. |
| `setup`, `norm` | Optional: extra code run before the tests, and output normalisation. |

A problem also needs at least three tests, a written walkthrough (a line in `content/walk-*.js`), three hints in `hz`, and its place under its lesson in `content/practice/levels.js` (`tools/draft_levels.py` drafts the line). Then run `python3 tools/hints.py`: it moves `hz` into `content/hints/`, so that the hints load when the problem opens and not with the page. To change a hint later, edit it there. `npm run test:content` says what is missing.

## Add a concept to the tech map

Concepts live in `content/atlas/c-*.js`, one file per group of domains. Add one `CON({...})` call (or use the file's short helper):

```js
CON({id:"db.indexes", d:"db", lv:2, pr:1, n:"Indexes and B-trees",
  eli5:`An index is the alphabetical index at the back of a book…`,
  body:`<p>Full explanation as HTML…</p>`,
  keys:["One-line takeaways."],
  code:R`print("optional runnable Python; import sqlite3 works too")`,
  steps:[["1. Step title", "<p>HTML</p>"]],            // optional step-by-step walkthrough
  q:[{q:"Interview question?", a:"<p>Model answer.</p>",
      f:[["Follow-up question?", "Its answer."]]}],
  rel:{c:["dsa.bst"], p:["tr9"], lld:["parking"], dsa:["tree"]},
  vx:["extra.video.key"]});
```

A new concept joins the course automatically: `content/atlas/path.js` is the syllabus, and each chapter takes every concept of its domain and level range. Its place in a chapter follows its level, then its order in the file. `npm run test:content` fails if a concept fits no chapter. A chapter's `at` (its name in links) and `cp` (its checkpoint's number) never change, also when it moves.

| Field | Meaning |
|---|---|
| `id` | `<domain>.<name>`. It is also the key of its video in `content/atlas/videos.js`. Never change a published id. |
| `lv` | Level: 0 Zero, 1 Foundations, 2 Interview-ready, 3 Deep, 4 Expert. |
| `q` | Questions with model answers and follow-ups. At least 4 questions (the tests insist on that), with 2+ follow-ups. |
| `rel` | Related concepts, problems, designs and DSA topics. |

**Videos:** English only, from the best tutor for that topic. Add the query to `tools/videos/make_queries.py` (or a hand pick to `tools/videos/manual.json`), run `python3 tools/videos/apply.py`, then `npm run videos:check`. `node tests/content.js` checks everything else.


## Add depth to a lesson

Three sections make a lesson deeper. They show in **Read**, after the example, and load only when the lesson opens. Write them as one small file, `<lesson id>.js`, in a folder of your own:

```js
// ==== core ====
MORE({id:"dsa.bsearch",                                  // optional: parts that the page needs from the start
  tl:`The lesson in plain words, for somebody with two minutes.`,
  chk:[{k:"pick", q:"One question from memory?", o:["…", "…", "…"], a:1, why:"The reason."}],
  deep:`<p>How it really works, one level below the body.</p>`});
// ==== depth ====
MORE({id:"dsa.bsearch",
  wk:{t:"The smallest truck that ships everything in 3 days",          // a worked example, 3 to 7 steps
      h:`<p>The task, with its input.</p>`,
      steps:[["1. A question with a yes or no answer", `<p>HTML…</p>`], ["2. Trace it", `<table class="trace">…</table>`],
             ["3. The code", `<pre><code class="py">def f(x): ...\n\nf(3)  # -> 6</code></pre>`]]},
  faq:[["How do I know that I may binary search?", `<p>The answer, 80 to 560 letters.</p>`]],   // 3 to 5 questions people ask
  myth:[["Binary search only finds a value in a list", `What is true, 50 to 360 letters.`]]});   // 2 to 4 mistaken ideas
```

Then `python3 tools/depth.py <folder>` puts the first part in `content/atlas/w-short.js` and the second in `content/depth/`, and updates the lists. To change a text that is already there: `python3 tools/depth.py --out <folder> <lesson id>`, edit, and put it back the same way.

| Field | Meaning |
|---|---|
| `wk` | One example on the lesson's basic idea, taken slowly: the slow way first, what to carry along, a trace of the input in a table, the code, the cost. Use an example the lesson doesn't already have. Lessons about behaviour and careers show the thing itself instead of code: before and after, in a `<blockquote>` or a table. |
| `faq` | Real questions a learner has after the lesson ("why is `append` O(1) if the list is sometimes copied?"), each with a short answer. |
| `myth` | `[what people think, what is true]`. Ideas that sound right and aren't. Don't repeat the lesson's common mistakes. |
| `tl` | The short version for **Quick**, 80 to 700 letters: what it is, a picture from daily life, the one thing to remember. Every lesson needs one, and it stands alone. |
| `chk` | The question that "Did it land?" asks. One is enough: the main idea, from memory. |
| `deep` | The detailed explanation, for a lesson that has none. |

End every code block of a worked example with a line `expression  # -> value`: `python3 tests/practice.py` runs the code and compares. Write `&lt;` and `&gt;` inside `<pre>`. Work out every number in a trace table by running the code, never by hand.

Every lesson has `wk`, `faq`, `myth`, `tl` and `chk`, and `tests/content.js` insists on them, so a new lesson needs them too. It also needs a `hook`, a `sum`, three goals (`obj`), two common mistakes (`pit`), three terms (`gl`), six Test-yourself questions of mixed kinds, an exercise, a best video (`vbest`), and three problems: an easy, a medium and a hard one. `npm run test:content` lists what is missing. No test insists on an interactive part: `node tools/todo.js` lists the lessons without one. The start and end text of interactive parts (`watch`, `got`, `quiz`) is explained in [`content/play/README.md`](content/play/README.md).

## Add an LLD design

Add a `D({...})` call to `content/lld.js`. Copy an existing one such as `parking`: requirements, classes, runnable code and talking points.

## Change how something looks or moves

The colours, corners and shadows are variables at the top of `css/site.css`; the motion is in `js/motion.js` and under "the motion kit" in the same style sheet. Use those, and a new page fits in by itself, in all six themes and six accents.

- **One thing leads.** Each screen has one filled button (`.go`): what the learner should do next. Everything else is a quiet button or a link.
- **Order by type and space, not by boxes.** Thin lines (`--hair`) between rows, a card only for something that stands on its own. No coloured bars, no labels in capitals.
- **Colour is information.** The accent means "press here" or "you are here", apricot (`--spark`) means "your turn", green is a small tick, red is something wrong.
- **The leaf** (`border-radius: var(--leaf)`, or `--leaf2` when something is written inside) is the logo's corner. It belongs to small marks and number tiles.
- **Things move as the logo does:** in two soft steps from the lower left to the upper right. `Motion.rise(el)` lets a block arrive, `Lgo("busy", 40)` is the logo that climbs while something loads, `Lgo("join", 64)` the one whose leaves join when something is finished. A page's own blocks rise by themselves once their class is in `Motion.ITEMS`.
- **Test all three settings** (Settings → Appearance → Animations): Full, Gentle (only fades) and Off (nothing, and every state looks finished).
- When you replace a rule, delete the old one instead of overriding it.

## Before you open a pull request

```bash
npm install && npx playwright install chromium
npm run test:content
python3 tests/practice.py
npm run test:walk
npm test
```

The tests submit every reference solution, so a wrong `T` or `sol` fails CI.

Did you change ids, questions or options? Learners keep their progress when the site changes, so what they have solved, answered and ticked must still count. This opens progress from the published version with yours, and GitHub does the same for every pull request:

```bash
git worktree add /tmp/old origin/main
npm run test:upgrade -- /tmp/old
```

When you rewrite the options of a question, keep the right one in its place: the saved answer is its number.

Are the tests of a new problem strict enough? `python3 tools/wrong_answers.py <problem id>` puts typical mistakes into the solution (`<` for `<=`, a forgotten check for empty input, no sort) and shows which of them pass, each with a call that would catch it. Add such a call only if the text and the limits allow its input and settle its result.
