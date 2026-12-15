# Contributing

Thanks for helping! Most contributions are content: a new concept, a better question or follow-up, a problem, a design. Content lives in plain JavaScript files under `content/`. The course is **Python-only** for coding.

## Add a coding problem

Add one `P({...})` call to the matching `content/dsa-*.js` file:

```js
P({id:"w99", tp:"warm", t:"Count the vowels", d:"E", pr:2,
  p:`Return how many vowels are in <code>s</code>, ignoring case.`,
  sig:"count_vowels(s)",
  T:[["count_vowels('hello')","2"], ["count_vowels('')","0"]],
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
| `sol`, `why` | Reference solution and its Big-O. `R` is `String.raw`. |
| `pre` | Optional helpers: `"ll"` for linked lists, `"tree"` for binary trees. |
| `setup`, `norm` | Optional: extra code run before the tests, and output normalisation. |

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

A new concept joins the course automatically: `content/atlas/path.js` is the syllabus, and each chapter takes every concept of its domain and level range. Its place in a chapter follows its level, then its order in the file. `npm run test:content` fails if a concept fits no chapter.

| Field | Meaning |
|---|---|
| `id` | `<domain>.<name>`. It is also the key of its video in `content/atlas/videos.js`. Never change a published id. |
| `lv` | Level: 0 Zero, 1 Foundations, 2 Interview-ready, 3 Deep, 4 Expert. |
| `q` | Questions with model answers and follow-ups. Aim for 2+ questions and 2+ follow-ups. |
| `rel` | Related concepts, problems, designs and DSA topics. |

**Videos:** English only, from the best tutor for that topic. Add the query to `tools/videos/make_queries.py` (or a hand pick to `tools/videos/manual.json`), run `python3 tools/videos/apply.py`, then `npm run videos:check`. `node tests/content.js` checks everything else.


## Add an LLD design

Add a `D({...})` call to `content/lld.js`. Copy an existing one such as `parking`: requirements, classes, runnable code and talking points.

## Before you open a pull request

```bash
npm install && npx playwright install chromium
npm run test:content
npm test
```

The tests submit every reference solution, so a wrong `T` or `sol` fails CI.
