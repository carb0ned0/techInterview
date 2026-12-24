# Interactive parts of lessons

One file per lesson. It calls `PLAY({...})`; `js/play.js` does everything else (stepping, playing, questions, sliders,
drawing, moving, keyboard, screen readers). `bsearch.js` and `graph.js` are the two to copy from.
Load the file in `index.html` (after `js/play.js`) and add it to the list in `sw.js`. Check it with
`node tests/play.js --only=<lesson id>`.

**The idea:** one picture, two views. *Everyday* tells it as one scene from daily life. *Code* shows the same picture with the
real names, and highlights the line of Python that runs. Any text can be a plain string (same in both views) or `{ e, c }`.

| Field | What it is |
|---|---|
| `id` | the lesson id |
| `name`, `story` | `{ e, c }`: a title (60 letters at most) and one or two sentences that set the scene |
| `start` | the first input: a plain object. It should already be interesting |
| `inputs` | controls: `{ k, n, t }` with `t`: `"range"` / `"num"` (`min`, `max`, `step`, `fmt(v, code)`), `"text"`, `"list"` (numbers or words with commas), `"pick"` (`opts: [[value, label], …]`, `num: true` for numbers) |
| `fix(inp, key)` | tidy an input after a change (sort it, keep things in range) |
| `check(inp)` | `""`, or a short sentence saying what is wrong with it |
| `tries` | buttons `{ n, inp }` with inputs worth seeing: edge cases, the surprising case |
| `random(r)` | a random input; `r()` is a number from 0 to 1 |
| `keep: true` | stay on the same step when the input changes. Without it, a change on the last step shows the new last step, and a change anywhere else starts again |
| `code` | the Python shown, or a function `inp => code`. Lines of 62 letters at most. `lang: "sql"` for SQL |
| `run(inp, add)` | does the real algorithm and records steps with `add(lines, state, everyday, code, question)`; returns the result |
| `draw(state, { inp, code, i, end })` | the picture for one step: a list of boards (below) |
| `tap(key, state, inp, xy)` | something in the picture was pressed: return `{ inp }` or `{ act: key }` |
| `acts(state, { inp, code })`, `act(state, key, add, inp, { skipped })` | for simulations: buttons `{ k, n, ic, off }` the learner can press at any time, and what each does. `act` changes `state` and adds steps; the state must hold everything needed to go on. `skipped`: they pressed before the last run had finished playing |
| `goals` | 2 or 3 challenges `{ n, ok(x), by }`. `x` has `inp, s, i, steps, end, result, acts`. `by` is one way to do it: `{ inp, acts, at }` |
| `think`, `life` | 2 to 4 short points each: how to think about such problems, and where this turns up in life |
| `map`, `limit` | 3 to 8 pairs (everyday thing, name in code), and where the everyday picture stops being true |
| `pre`, `py(inp, acts)` | hidden imports or helpers, and the Python call that must give the same result as `run` (several lines: put it in `RESULT`). With actions, set `out(R)` to say which result to compare. `tol` allows rounding |

A question is `{ q, opts: [{ e, c } or text, …], a: index of the right one, why }`, asked just before its step is shown.
`lines` are 1-based line numbers of `code`, in the order they run (`null`: none).

## Boards

Each is `{ t, cap, half }` plus its data. `half: true` puts two side by side when there is room. `cls` on anything is one of
`on` (current), `seen` (done), `wait` (waiting), `ok`, `bad`, `dim` (ruled out). `tap: key` makes it a button; add `lbl` to say what pressing does.
Give things that move a stable `k`: the same `k` in the next step glides to its new place.

- `cells`: `items: [{ v, sub, cls, tap, k }]`, `ptr: { name: index }`, `idx: true` for positions, `empty`
- `list`: `kind: "stack" | "queue" | "plain"`, `items` (text or `{ v, sub, k, cls }`)
- `vars`: `items: [[name, value, cls]]`
- `grid`: `cells: [[{ v, cls, tap }]]`, `rows`, `cols` (labels)
- `table`: `cols`, `rows: [{ k, cells, cls, tap, ic, lbl }]` (`null` shows NULL)
- `graph`: `h` (height; the width is always 360), `nodes: [{ k, x, y, v, sub, cls, tap, r, box: true, ic }]`, `edges: [{ a, b, v, dir, cls, tap }]`, `msgs: [{ k, a, b, v, cls, stop }]` (a message that travels from a to b; new `k` each time; `stop: .5` when it is lost half way), `mw` (widest, in pixels)
- `time`: `max`, `lanes: [{ n, bars: [{ a, b, v, cls }] }]`, `now`, `tick`
- `plot`: `x: [min, max]`, `y: [min, max]`, `lines: [{ pts, cls }]`, `dots: [{ k, x, y, v, cls }]`, `xn`, `tap: true` (calls `tap("plot", …, [x, y])`)
- `text`: `v`

## Rules

- The animation must be the real algorithm on the learner's own input, never a recording.
- Everyday text is true, plain and short, in words a 14-year-old knows, with no code words. Code text uses the exact names in the code.
- Every step says what happens **and why**. Two sentences at most, 330 letters.
- 2 to 4 questions in a run, at the moments where people go wrong; the reason teaches.
- Never show something by colour alone. No emojis. Icons only from `js/icons.js`.
- About 60 moving things at most, 8 to 25 steps for the starting input.
