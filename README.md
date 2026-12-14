# Tech Interview Course

A free, open course for coding and system design interviews. It runs entirely in your browser: no sign-up, no server.

**Live site:** https://carb0ned0.github.io/techInterview/
**One-file offline copy:** https://carb0ned0.github.io/techInterview/interview-course.html (save the page and open it from disk)

## Install it as an app on your phone

The course installs like an app. It gets an icon on your home screen, opens full screen, and works offline after the first visit (Python included).

- **Android (Chrome):** open the live site, tap **⋮ → Install app** (or **Add to Home screen**). You can also use **⚙️ Settings → Data & app → Install app**.
- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**.
- **Computer (Chrome / Edge):** click the install icon at the right of the address bar.

On phones, a row of extra keys above the editor gives you Tab, outdent, brackets, `:` `=` quotes, arrows and undo. The app and the website share the same progress. Updates arrive automatically: when a new version is ready, a **Reload** button appears.

## What's inside

- **254 DSA problems** across 21 topics, each tagged by priority (P1 must do → P4 nice to have), difficulty and practice level (🟢 warm-up, 🟡 core, 🔴 challenge).
- **Guided lessons** for the six must-do topics (warm-ups, arrays & hashing, strings, two pointers, sliding window, stacks & queues). Each one climbs from "like you're 5" to expert:
  a story → a real problem → try the obvious way → **🤔 ask yourself** how to do better → the new idea → a **🎬 step-by-step visualizer** → worked code you can run → quick checks → a **practice set** at every level → expert notes → what the topic can't do, which leads to the next one.
- **Exercise types** beyond "write the code": ✏️ fill the blanks, 🐞 fix the bug and 🔍 predict the output. The Practice arena filters by type and level.
- **LeetCode-style workspace** for every problem:
  - Python (Pyodide) and JavaScript
  - Run on the sample tests, Submit on all of them
  - A **Stop** button, with endless-loop protection that names the line
  - Hints and a reference solution with its Big-O
- **VS Code-style editor** (CodeMirror 6). Click **⌨ Shortcuts** in the editor for the full list.

  | Action | Keys |
  |---|---|
  | Move line | Alt+↑/↓ |
  | Copy line | Shift+Alt+↑/↓ |
  | Add cursor above/below | Ctrl+Shift+↑/↓ or Ctrl+Alt+↑/↓ |
  | Select next match | Ctrl+D |
  | Toggle comment | Ctrl+/ |
  | Delete line | Ctrl+Shift+K |
  | Find / replace | Ctrl+F / Ctrl+H |
  | Run / Submit | Ctrl+' / Ctrl+Shift+' |

- **Timer** with Pause, Resume and Reset, as a stopwatch or a 15/25/45-minute countdown.
- **Low-level design (LLD):** 12 runnable designs (parking lot, library, vending machine, locker, elevator, Splitwise, movie booking, rate limiter and more), plus design patterns and an interview script.
- **Lessons and the rest:** simple explanations from scratch, quizzes, a timed mock interview, behavioural story templates and a cheat sheet.
- **Settings** (⚙️), in six tabs: theme, accent colour, text size, reading font, spacing, reading width and animations (auto / full / gentle / off); which sidebar sections and top-bar items you see; editor colours, line numbers, wrapping, auto-close brackets, indent size and the phone key bar; timer, hints, a solution lock, celebrations and hiding solved problems; full guided lessons or quick review.
- **Your progress is saved in your browser** (localStorage): solved problems, your code and finished modules. Settings → Export/Import moves it to another device.

## Roadmap

1. Choose your level: Beginner / New grad (SDE-1) / Mid (SDE-2) / Senior+. Priorities re-rank for the level you pick.
2. High-level system design: fundamentals, about 18 case studies with diagrams, and a timed practice worksheet with a rubric.
3. More LLD designs: hotel, food delivery, ride sharing, chess, file system, cache with TTL, meeting scheduler and more.
4. About 300 DSA problems, with read-only Java and C++ solutions for the top 60.
5. A practice hub with a daily set and spaced repetition.

## Run it locally

Open `index.html` in a browser. That's it: there's no build step, and plain `<script>` tags work from `file://`. Python needs an internet connection the first time, to load Pyodide from its CDN.

## Develop

```bash
npm install
npx playwright install chromium
npm run test:quick   # a sample of problems + safety, editor, timer and saved-progress checks
npm test             # every reference solution must pass Submit
npm run test:pwa     # installable, works offline, update prompt
npm run test:settings  # every setting applies and persists; lessons render
npm run build        # dist/interview-course.html, a single-file copy
```

The project layout:

```
index.html            page shell and static sections
css/site.css          styles (light + dark)
js/store.js           saved progress (localStorage, export/import)
js/app.js             router, workspace, runners, views, settings
js/lesson.js          guided lessons: steps, ask-yourself, visualizer, practice sets
content/learn/*.js    one guided lesson (plus its new exercises) per topic
content/dsa-*.js      problems      content/lld.js  designs
content/topics.js     topic notes   content/lessons.js  lessons, quizzes, stories
vendor/codemirror.js  editor bundle (npm run build:editor from tools/codemirror-entry.js)
manifest.webmanifest  app name, icons and colours for installing
sw.js                 service worker: offline cache, Python cached after first use
icons/                app icons (python3 tools/make_icons.py)
tests/e2e.js          Playwright checks, run by CI on every push
tests/pwa.js          install + offline checks (Chrome's installability report)
tests/settings.js     settings and lesson checks
```

Every push to `main` runs the tests and deploys to GitHub Pages.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a problem or a design.

## License

- Code: [MIT](LICENSE)
- Course text, problems and solutions: [CC BY 4.0](LICENSE-CONTENT)

The problem statements are written in our own words and link to LeetCode for reference.
