# Contributing

Thanks for helping! Most contributions are content: a new problem, a better hint, a design. Content lives in plain JavaScript files under `content/`.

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

Problems with `lang:"js"` are JavaScript problems: their tests and solution are JavaScript.

## Add an LLD design

Add a `D({...})` call to `content/lld.js`. Copy an existing one such as `parking`: requirements, classes, runnable code and talking points.

## Before you open a pull request

```bash
npm install && npx playwright install chromium
npm test
```

The tests submit every reference solution, so a wrong `T` or `sol` fails CI.
