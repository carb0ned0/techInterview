# Interactive parts of lessons

Every lesson's part is one `PLAY({...})`; `js/play.js` does everything else (stepping, playing, questions, sliders,
drawing, moving, keyboard, screen readers). The parts of one domain share files (`dsa1.js`, `dsa2.js`, …), which the app
fetches when a lesson needs them. `dsa.graph` (in `dsa1.js`), `hld.cap` (action buttons, drawings) and `behav.star` (a lesson without code) are the three to copy from.

To add one, write `<lesson id>.js` in a folder of its own, check it there, then let the tool put it in place:

```
node tests/play.js --dir=<folder> --only=<lesson id>     # drafts
python3 tools/play.py <folder>                           # adds or replaces, updates list.js and sw.js
python3 tools/play.py --out <folder> <lesson id>         # takes one out again, to change it
```

With `--only` the test looks at every single step on a phone and on a computer: no text over another, no table cut off. Without it, only
at a few steps, to be quick; `--every` looks at all steps of all parts (run it after a change to `js/play.js` or `css/site.css`).

**The idea:** one picture, two views. *Everyday* tells it as one scene from daily life. *Code* shows the same picture with the
real names, and highlights the line of Python that runs. Any text can be a plain string (same in both views) or `{ e, c }`.

| Field | What it is |
|---|---|
| `id` | the lesson id |
| `name`, `story` | `{ e, c }`: a title (60 letters at most) and a story of 130 letters at most that sets the scene, no more |
| `task` | `{ e, c }`, 110 letters at most: what the learner has to DO here. "How to play" begins with it |
| `press` | `{ e, c }`, 110 letters: what pressing things in the picture does. Needed when there is `tap`. "What can I press?" and "How to play" show it |
| `watch` | `{ e, c }`, 110 letters: what to look for while it moves. It stands on the left during the demonstration, as "Watch for" |
| `got` | `{ e, c }`, 220 letters: what the learner just saw, in one to three sentences. The end of the demonstration shows it |
| `quiz` | `{ q, opts: [2 to 4 of { e, c } or text], a: index of the right one, why }`: one question for the end of "Your turn", which can be answered without the picture. The page mixes the options (lines and numbers keep their order), so no option may speak of "the first one" |
| `aim` | may be missing. `{ e, c }` or text, 110 letters: what the learner will be able to do. The title of the first stage; without it, `name` stands there |
| `link` | may be missing. `{ e, c }` or text, 180 letters: what the picture has to do with the lesson. It stands at the end of the demonstration, under `got` |
| `turn` | may be missing. `{ inp, e, c }`: the example of "Your turn". `inp` is a whole input, other than `start`, and its run asks at least one question; the sentence (110 letters) says what is different this time. Without it: the first of `tries` whose run has 5 steps or more and a question, else `start` once more |
| `tall` | only when the picture really can't be made smaller: why |
| `start` | the first input: a plain object. It should already be interesting |
| `inputs` | controls: `{ k, n, t }` with `t`: `"range"` / `"num"` (`min`, `max`, `step`, `fmt(v, code)`), `"text"`, `"list"` (numbers or words with commas; `raw: true` keeps "7.0" as typed), `"many"` (`opts` as for pick; the value is a list), `"pick"` (`opts: [[value, label], …]`, `num: true` for numbers) |
| `fix(inp, key)` | tidy an input after a change (sort it, keep things in range, move a second value along). Every control shows the tidied values at once |
| `check(inp)` | `""`, or a short sentence saying what is wrong with it |
| `tries` | buttons `{ n, inp }` with inputs worth seeing: edge cases, the surprising case |
| `random(r)` | a random input; `r()` is a number from 0 to 1 |
| `keep: true` | stay on the same step when the input changes. Without it, a change on the last step shows the new last step, and a change anywhere else starts again. A part with `acts` always starts again, so it usually wants `keep: true` |
| `restart: true` | always play from step 1 after a change, also on the last step: for inputs that choose a whole new story |
| `code` | the Python shown, or a function `inp => code`. Lines of 62 letters at most. `lang: "sql"` or `"js"` for those, `"text"` (a config file, HTML, shell) or `"prose"` (sentences) with `pane: "what it is"` |
| `second: ["Interview", "speak"]` | for a lesson without code: the name and icon of the second view (12 letters at most). `code` can then be left out |
| `run(inp, add)` | does the real algorithm and records steps with `add(lines, state, everyday, code, question)`; returns the result |
| `draw(state, { inp, code, i, end })` | the picture for one step: a list of boards (below) |
| `tap(key, state, inp, xy)` | something in the picture was pressed: return `{ inp }` or `{ act: key }`. `state` is the state after the last action, not the one of the step that is shown |
| `acts(state, { inp, code })`, `act(state, key, add, inp, { skipped })` | for simulations: buttons `{ k, n, ic, off, more }` the learner can press at any time, and what each does. `act` changes `state` and adds steps; the state must hold everything needed to go on. `skipped`: they pressed before the last run had finished playing |
| `goals` | 2 or 3 challenges `{ n, ok(x), by }`. `n` is the text, without a full stop at the end. `x` has `inp, s, i, steps, end, result, acts`. `by` is one way to do it: `{ inp, acts, at }`, and "Show me" plays it. May be missing: `hint` (`{ e, c }`, 110 letters: where to begin, without giving the answer away; without it the page names the controls to change) and `how` (`{ e, c }`, 180 letters: why this way works, shown at the end of "Show me" and once the challenge is done). An example under *Try* or *Random* never ticks one, only what the learner changes or presses afterwards does |
| `think`, `life` | 2 to 4 short points each: how to think about such problems, and where this turns up in life |
| `map`, `limit` | 3 to 8 pairs (everyday thing, name in code), and where the everyday picture stops being true |
| `pre`, `py(inp, acts)` | hidden imports or helpers, and the Python call that must give the same result as `run` (several lines: put it in `RESULT`). With actions, set `out(R)` to say which result to compare. `tol` allows rounding. When `code` isn't Python, `pre` holds a small model in Python that works the result out again |
| `js(inp, acts)` | the same for `lang: "js"`: a JavaScript expression |
| `nopy` | only when nothing in the lesson can be worked out by a program: say why |

A question is `{ q, opts: [{ e, c } or text, …], a: index of the right one, why }`, asked just before its step is shown.
`lines` are 1-based line numbers of `code`, in the order they run (`null`: none).

## The card and the window

In the lesson stands only a small card: the picture as it begins (nothing in it can be pressed), the first sentence of `story`, and one button. It opens a window over the whole screen with two columns. On the left: the four stages, what to do now, the sentence of this step, *So far* (the sentences of the steps before, each leads back to its step), and below them the tools as tabs. On the right: the picture with Back, Next and Play under it. From 1500 px on, the code gets a column of its own. On a phone the picture is on top, the words below it, the buttons at the bottom, and the tools come in a sheet that leaves the picture in view.
The picture, the sentence and Next are on one screen, also at 360x640. The window measures the largest step before it shows the first one, so nothing moves while people step, and it enlarges the picture where there is room. A picture that is higher than its place scrolls inside it: give the reason in `tall` if yours needs that.

## Four stages

People learn by seeing, doing the same, changing something and then doing it alone. So every part has four stages, and `js/play.js` builds them from the fields above. All four can be opened at any time, and one button leads to the next:

1. **Watch**: `aim`, `story`, `watch`, and a Start button. Then the run of `start`, without questions. Nothing can be pressed in the picture. At the end: `got` and `link`.
2. **Your turn**: another example (`turn`), now with the questions. Each answer is marked at once, with the reason. At the end: how many were right, and the `quiz`.
3. **Change it**: the first challenge with its `hint`, at the end of the run of `start`, with the controls open. A short line says what each change did ("Size is now 8"), and the picture, the sentence and *So far* are those of the new run at once.
4. **On your own**: the other challenges, all controls, *Try* and *Random*, and the way to the practice. *New example* asks the questions again with a fresh input, as often as people like.

- **Show me** plays `by` from its first step (a challenge with `acts`: from the first press), says what was changed, and ends with *Now you do it*. It never ticks a challenge.
- The end of *Your turn* is saved as **played** (store key `pzd`), and so is a run of one's own that was brought to its end; challenges are saved beside it. The lesson's to-do line and the chapter list show it. It is a bonus, not one of the lesson's four steps.
- Stage, example and step are kept when the window closes, and over a reload of the page.

`watch`, `got` and `quiz` can be functions of the input, like `name` and `task`, for parts whose input chooses another scene (another question starts unanswered). Options are plain text, without tags. Write them so that they are true for every input, without numbers from the starting input. A `quiz` asks about the idea, not about one step: "the list is twice as long: how many more checks?" works, "which half do you forget now?" doesn't.

## Simple first

People meet the **simple view**: the stage's text, the picture, one sentence, Next. The tabs on the left (on a phone: the button beside Play) open the rest, one at a time:
*Details* (boards and actions marked `more: true`, the step slider, speed), *Code* (the second view), *Change it* (inputs, tries, hint),
*Challenges*, *How to think* (`think`, `life`, `map`). Settings → Interactive parts can start with everything open. So:

- Ask of every board: can the task be understood without it? Then `more: true`. The simple view has one main picture and at most one more.
- At most 3 action buttons without `more: true`: the ones the task speaks of. They appear in the stages *Change it* and *On your own*.
- `task`, `press`, the sentences and the questions never speak of a board or a button that the simple view hides.
- Picture, sentence and Next together fit one phone screen (690 px at 360 wide). The learner's own turn after the end may need 780 px.
- Things with `tap` get a coloured edge and a small hand by themselves (more than 6, or more than 4 small boxes side by side: one sign above the picture). Don't write "(press to …)" in captions.
- `can: "Press a song to swap it"` on a board is the text of that sign (45 letters at most; without it: "Press any box"). Give it whenever the things aren't called box, circle or square.
- `name`, `story`, `task` and `press` can also be a function `inp => ({ e, c })`, for lessons whose input chooses another scene or job.
- **Drawings**: `pic: "house"` puts a drawing from `js/art.js` on cells, list items, grid squares, graph nodes, cards and column names of
  `buckets`, `chat` speakers, `bars`, `lines`, `table` rows, and `{ s: "pic", pic, x, y, r, v }` in a `scene`. Use them for what the everyday story is about (people, places,
  things), and in the code view where a real device or thing is meant (`pic: code ? "database" : "bank"`). The word always stays next to it. Names: the keys in `js/art.js`.
  A graph node with `pic` is a square of 50 (`pw` changes it), its label stands under it: leave 32 px below, 46 with `sub`. `lab: "top"`, `"right"` or `"left"` puts it elsewhere, when a line goes down.

## Boards

Each is `{ t, cap, half, more }` plus its data. `half: true` puts two side by side when there is room. `cls` on anything is one of
`on` (current), `seen` (done), `wait` (waiting), `ok`, `bad`, `dim` (ruled out). `tap: key` makes it a button; add `lbl` to say what pressing does. A screen reader hears the words on the button, then `lbl`, then the state, so `lbl` doesn't need to repeat them.
Give things that move a stable `k`: the same `k` in the next step glides to its new place. In a scene this works for everything that has an `x` and a `y`; lines and shapes made of points jump.

- `cells`: `items: [{ v, sub, cls, tap, k }]`, `ptr: { name: index }`, `idx: true` for positions, `empty`
- `list`: `kind: "stack" | "queue" | "plain"`, `items` (text or `{ v, sub, k, cls }`)
- `vars`: `items: [[name, value, cls]]`
- `grid`: `cells: [[{ v, cls, tap }]]`, `rows`, `cols` (labels)
- `table`: `cols`, `rows: [{ k, cells, cls, tap, ic, lbl }]` (`null` shows NULL); `wrap: true` lets long cells take a second line
- `graph`: `h` (height; the width is always 360), `nodes: [{ k, x, y, v, sub, cls, tap, r, box: true, ic, hide: true }]` (`hide`: an invisible point, for lines with a corner; a circle that can be pressed needs `r` of 15 or more), `edges: [{ a, b, v, dir, cls, tap }]`, `msgs: [{ k, a, b, v, cls, stop }]` (a message that travels from a to b; new `k` each time; `stop: .5` when it is lost half way), `mw` (widest, in pixels)
- `time`: `max`, `lanes: [{ n, bars: [{ a, b, v, cls }] }]`, `now`, `tick`
- `plot`: `x: [min, max]`, `y: [min, max]`, `lines: [{ pts, cls }]`, `dots: [{ k, x, y, v, cls }]`, `xn`, `tap: true` (calls `tap("plot", …, [x, y])`). The names of dots (`v`) step aside for each other by themselves
- `text`: `v`
- `buckets`: `cols: [{ n, items: [{ v, sub, cls, tap, k }], cls, tap }]`: cards in columns, for sorting and matching
- `chat`: `items: [{ who, v, me: true, sub, cls, k }]`: people or programs talking
- `seq`: `who: [names]`, `msgs: [{ a: 0, b: 1, v, cls, stop, k }]`: messages between them, downwards in time; without `b` it is a note. Labels of about 24 letters
- `bars`: `items: [{ n, v, show, cls, k }]`, `max`, `log: true` (say so in `cap`), `min` (for log: the smallest value)
- `lines`: `items: [{ v, sub, cls, tap, k }]`, `num: true`, `prose: true`: a log, a file, printed output, sentences
- `frames`: `items: [{ n, vars: [[name, value, cls]], cls, k }]`: the calls of a running program, newest on top
- `scene`: `x: [min, max]`, `y`, `h`, `axes: true`, `down: true`, `shapes: [{ s: "poly", pts, open } | { s: "line" | "arrow", a, b, v } | { s: "circle", x, y, r, v } | { s: "dot", x, y, v } | { s: "text", x, y, v }]` with `cls`, `fill`, `line`, `k`; `tap: true` calls `tap("scene", …, [x, y])` Shapes and words without `tap` let a press through to what lies under them.
- `pixels`: `rows: [["#rrggbb" or null]]`, `mark: [[x, y]]`, `tap: true` calls `tap("pixels", …, [x, y])`

Edges of a `graph` can bend: `bend: 30` (two lines between the same two nodes: the same number on both keeps them apart), and
`a` equal to `b` draws a loop. `PLAYER.layTree(root, kids, { w, top, dy, gap })` gives the places of the nodes of a tree.

## Rules

- The animation must be the real algorithm on the learner's own input, never a recording.
- Everyday text is true, plain and short, in words a 14-year-old knows, with no code words. Code text uses the exact names in the code.
- Every step says what happens **and why**. One or two sentences are best, three short ones are fine. The tests stop at 330 letters.
- The sentence adds the reason; it doesn't read out what the picture already shows.
- Two steps one after the other never have the same sentence: name what is different this time (who, which box, which number). In the starting run the tests check it. Where it can still happen with other inputs, the app writes "Again" or "3rd time" in front.
- What the learner typed goes into a sentence or a question with `<` as `&lt;`. Pictures do that by themselves.
- 2 to 4 questions in a run, at the moments where people go wrong; the reason teaches.
- Never show something by colour alone. No emojis. Icons only from `js/icons.js`.
- About 60 moving things at most, 8 to 25 steps for the starting input.
- Anything done by pressing a point in a picture (`plot`, `scene`, `pixels`) must also be possible with an input or a button.
- What is only a model (invented delays, prices, scores) says so in `limit`, and never looks like a measured fact.
