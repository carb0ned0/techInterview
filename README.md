<img src="icons/logo.svg" width="72" alt="">

# Tech Interview Course

A free, open course that prepares you for tech interviews from zero: coding (Python), DSA, low-level and system design, core computer science, AI and the modern stack, and behavioural rounds. It runs entirely in your browser: no sign-up, no server.

**Live site:** https://carb0ned0.github.io/techInterview/
**One-file offline copy:** https://carb0ned0.github.io/techInterview/interview-course.html (save the page and open it from disk)

## Install it as an app on your phone

The course installs like an app. It gets an icon on your home screen, opens full screen, and works offline after the first visit (Python included).

- **Android (Chrome):** open the live site, open the browser menu and tap **Install app** (or **Add to Home screen**). You can also use **Settings → Data & app → Install app**.
- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**.
- **Computer (Chrome / Edge):** click the install icon at the right of the address bar.

On phones and in the app, navigation works like a reading app: **swipe right (or tap the menu button)** for the menu, which opens with your progress and a **Continue** button; on a lesson, **swipe left (or tap the contents button)** for the lesson's contents, grouped by its four steps, where a tap scrolls straight to that part. On a computer, a column of small dashes at the right edge marks every section and shows which one you're in: point at it to see the list, and click to jump. **Pin** the panel and it stays: the page narrows smoothly to make room instead of being covered. What the panel shows depends on the page: a lesson's contents and steps, a chapter's lessons, or your progress and what's next. **Press and hold** an entry, then slide up or down, to scrub through the contents: a bubble shows where you'll land, and letting go jumps there. Both panels open below the top bar, so it stays visible. The back and forward buttons are left to the phone's Back gesture there (computers keep them). Rows and buttons ripple when you press them. A row of extra keys above the editor gives you Tab, outdent, brackets, `:` `=` quotes, arrows and undo. The app and the website share the same progress.

**Themes:** Settings → Appearance has seven themes (Light, Dark, System, AMOLED black, Nord, Sepia and Forest) and six accent colours, with deep blue as the default. Every theme keeps text contrast at WCAG AA (4.5:1) or better.

### Android app

[`android/`](android/) is a small native Android app (about 200 KB). It shows the live course, so every lesson, problem and fix on the website reaches the app straight away, with no app update needed. On top of the website it adds:

- an animated splash screen and an adaptive icon (with a themed icon on Android 13+);
- status and navigation bars in the colours of the theme you picked;
- swiping in from the middle of either side of the screen opens the menu (left) or the lesson's contents (right) instead of going Back; the rest of each side still means Back;
- the phone's Back button closes an open menu, contents or panel first, then moves back through the pages you visited, and leaves the app only from the start;
- a clear **You're offline** / **Can't reach the course** screen with **Try again** instead of a browser error page (after the first visit it works offline);
- Export saves through Android's file picker, and Import opens it;
- links that leave the course open in a Custom Tab;
- your phone's text size is respected, and TalkBack reads every control;
- **touch feedback**: a light tick when you scrub through a lesson's contents or tap the lesson bar, a press when you tick a step or open a panel, and a confirm when you finish a lesson (it follows the phone's own touch-feedback setting, and **Settings → Appearance → Vibration feedback** turns it off; on the website, Android Chrome uses a short vibration instead);
- **daily reminder** (**Settings → Data & app → Daily reminder**, off until you turn it on): one notification a day at the time you pick, such as "Continue 2.5 Functions · 3 reviews due · 4-day streak". It's skipped on days you've already studied, and tapping it opens that lesson. It survives a restart, and on Android 13+ it asks for notification permission when you turn it on;
- a **home-screen widget** (2×2, resizes to 4×2): a ring with your course %, lessons done, streak and reviews due, and a button that opens your next lesson. It follows light and dark mode;
- **app updates**: once a day the app looks for a newer version on this project's GitHub Releases (a release tagged `app-vN`, where N is the version code) and offers **Download**. Android installs it over the old app and keeps your progress. **Settings → Data & app → App version → Check for a new app version** checks straight away. Nothing about you is sent.

The widget and reminder show a few numbers the course page hands to the app (course %, lessons done, next lesson, reviews due, streak, studied today). They stay on the phone.

**What updates by itself, and what needs a new APK.** The app shows the live website, so new lessons, problems, design changes and fixes reach every installed app, any version, the next time it opens. Things the phone itself does (edge swipes, touch feedback, the reminder, the widget, the update check) live in the APK: an app older than 1.2 needs the new APK installed once over the old one. The app icon, splash screen and widget colours are part of the APK too (the current ones came with 1.5). It's signed with the same key, so nothing is lost. From 1.2 on, the app tells you when there's a newer APK.

It only opens the course's own address over HTTPS, refuses bad certificates, and has no access to files beyond the ones you pick. Build it with `cd android && ./gradlew assembleRelease` (Android SDK 35, Java 17+); to try changes against a local copy, `./gradlew assembleDebug -PstartUrl=http://localhost:8765/` with `adb reverse tcp:8765 tcp:8765` (add `-PupdateUrl=http://localhost:8765/release.json` to try the update offer against a made-up release). To ship an app update, raise `versionCode` and `versionName` in `android/app/build.gradle.kts`, build the signed release, and attach the APK to a GitHub release tagged `app-v<versionCode>`. The **Android app** workflow builds and lints it on every change and keeps the debug APK as a download. Release signing reads `android/keystore.properties`, which is never committed. Keep the key safe: an update must be signed with the same key.

## Updates

New versions download in the background. When one is ready, a pop-up appears over whatever you're doing: **A new version is ready**. It has one button, **Update now**. Your progress, the code you wrote and your answers are kept: they live in the browser's storage, which updates don't touch. While a new version downloads, a thin bar at the top of the page fills up file by file. Tapping **Update now** shows the steps as they happen (saving your progress, installing, restarting) with a progress bar, and then the page reloads on the same lesson or problem, scrolled to the same spot, with a short "Updated" note. If you open the app and haven't touched it yet, it updates silently instead.

## Sync across devices

**Settings → Data & app → Sync across devices** keeps the same progress on your phone and computer. There is no account and no sign-in:

1. On your first device, tap **Turn on sync**. You get a sync code like `K7QM-2XPA-9RTD-4HCW-MZ3N`. Save it in a password manager or write it down: it is the only key to your progress.
2. On every other device, tap **I have a code** and enter it.

The **sync button** in the top bar shows the state at a glance: a green dot when synced, an orange dot when you have changes that haven't been synced yet, a red dot if the last try failed, and it spins while syncing. Tap it to sync now. With sync off, it opens the sync settings.

There are two modes:

- **Automatic** (default): syncs about 2 minutes after you make progress, when you leave the app with unsynced changes, and when you come back if the last sync was more than 5 minutes ago. That is usually 4–10 requests a day per learner.
- **Manual**: never contacts the server unless you tap the sync button or **Sync now**. One tap is one read, plus one write if something changed.

**What is synced:** solved problems and when you solved them, the code you wrote for each problem, lessons started and finished, Test-yourself answers, exercises, checkpoints, the review schedule, mock-interview results, your activity streak, STAR stories, saved AI questions and your settings. There are no passwords or tokens in it.

**Privacy:** everything is encrypted on your device (AES-256-GCM, with a key derived from your code) before it is uploaded. The server stores only unreadable bytes under a hash of the code, so neither it nor its owner can read your progress, and nobody can recover it if you lose the code. **Turn off on this device** stops syncing there; **Delete from server** removes your copy. Reset progress also turns sync off on that device.

**Hosting it (once, free):** the sync server is a small Cloudflare Worker in [`sync/`](sync/README.md) with a D1 database. Cloudflare's free plan covers 100,000 requests and 100,000 database writes a day and 5 GB of storage, which is roughly 10,000 daily learners in Automatic mode, and more in Manual. Until it is deployed and its address is put in `SYNC_URL` in `js/sync.js`, the setting says sync isn't set up, and **Export / Import** still moves progress by file. Inside Claude, progress is saved to your Claude account instead.

## What's inside

A complete, Python-only preparation system that starts from zero and goes all the way to expert, across every area of tech.

- **The course:** 9 parts, 29 chapters and 398 lessons in order: a course outline, a page per chapter and a page per lesson. It runs from "how to solve a problem" and Python from zero through DSA, design, CS fundamentals, system design, the modern stack, AI and interview day. Every lesson has the same shape (below), and nothing is locked, so you can start anywhere. The course page shows your progress overall, per part and per chapter (a dot per lesson), the chapter page shows each lesson's four steps, and the menu shows the same at a glance. The back and forward buttons in the header (on computers) go back and forward and return you to the same spot on each page.
- **What counts as done:** a lesson has four steps, each a quarter of its progress bar: **Learn** (answer "Did it land?" with Got it or Shaky, or tick the box under it), **Practice** (the exercise plus levels 1 to 3; level 4 is a bonus), **Test yourself** (answer every question) and **Summary** (tick "I've read the summary"). Untick something and the bar goes back. **A chapter needs two things:** every lesson done, and its **checkpoint** passed (5 of 6 mixed problems, solved again without the lessons open). With the lessons done it says **Checkpoint left**; with both, **Chapter complete**. **Mastered** means the level 4 problems are solved too and every answer was right.
- **One set of marks, everywhere** (menu, course, chapters, tech map, tracker): an empty ring is not started, a part-filled ring is in progress, a green tick is done, a green star is mastered. Done and mastered have the same colour, and the word stands next to the mark on lesson rows.
- **Practice you can check:** every one of the 398 lessons has **runnable Python problems with expected output**: at least three per lesson, from first use to unusual use, plus a fill-in or find-the-bug exercise; **2,293 written for the lessons themselves** plus the 283-problem DSA bank, **2,576 in all**. Every problem has three hint levels (the concepts → how they connect → the idea of the approach), and its solution unlocks only once your code passes. Test yourself mixes multiple choice, "what does this print?" (1,168 of them, each run by the tests) and questions about code. There are also 1,588 interview questions. When you open a problem from a lesson, a side list shows every problem in that chapter, lesson by lesson and level by level (on phones it's behind the **Chapter** button), and the arrows beside it step through the lesson in order and then into the next lesson. Problems opened from the Practice arena keep the arena's order. Each problem shows its tests and the expected results, runs in the browser and tells you which tests pass, so you learn by writing code until it is right rather than by reading answers. They cover everything from SQL injection and JWT signing to Kubernetes reconcile loops, A/B test analysis, attention and KV-cache sizing, Raft, consistent hashing, triangle rasterisation, offline sync, and even behavioural tools (a STAR checker, RICE prioritisation, spaced repetition). Lessons also have **118 written exercises** (design a system, write a STAR story) with worked answers, and coding lessons link **319 free LeetCode problems** (each checked to be free, not Premium).
- **How a lesson teaches:**
  - **The problem first.** A scenario and the problem it raises, then what this lesson teaches about it, then "What you'll learn".
  - **Four steps**, in a bar that stays on screen: **Learn · Practice · Test · Summary**. Each segment fills as you finish that step, and a hair-thin line under it shows how far down the page you've read.
  - **One next step, always.** A button at the top of the lesson, and again at the end of Learn, Practice and Test, names the one thing to do now: "Read the idea", "See it move", "Did it land?", "Level 2: …", "Test yourself: 3 questions left", "Next lesson: …".
  - **Learn, in three forms.** **Quick** is a two-minute version built from what every lesson has: the idea in plain words, the few things to know, one example and the mistake most people make. **Read** is the full text: the plain-words explanation, a **detailed explanation**, one **example** that shows everything, and common mistakes. **Watch** puts the video first (the best one found for the topic, plus more from the same teacher). Switch on the lesson; Settings → Learning → **Lessons open as** keeps your choice. In every form come **Try it** (runnable code to change and break) and an **exercise** (fill the blanks or fix the bug, checked by tests).
  - **Play with it** (being added to every lesson; lessons that have it say "interactive" in the chapter list, and "(played)" once you've reached its end). It comes after the explanation. One moving picture with two views: **Everyday** tells it as a scene from daily life (which bus can you still catch?), **Code** shows the same picture with the real names and the Python line that runs. It **starts with a card**: what this is, what you do, what to watch for, and when you're done. Then step, play, go back, answer "what happens next?" and change the data by pressing it. It **ends with a card**: what you just saw, one question about the idea, then the next challenge and the way to the practice. How they're made: [`content/play/README.md`](content/play/README.md).
  - **Did it land?** Learn ends with one question to answer from memory and an honest rating. **Got it** and **Shaky** finish the step. **Lost** doesn't: it offers the same idea in another form (the short version, the picture, the video, or a prompt for an AI to explain it differently).
  - **More depth** (Chapter 4 so far, more chapters to follow): a **worked example** traced step by step, the **questions people ask**, and **mistaken ideas** that sound right but aren't.
  - **Practice.** Four levels, like getting good with a tool: **Learn the tool** (just this lesson's idea) → **Use it** (a new situation) → **Combine it** (with earlier lessons; the page says which) → **Master it** (unusual uses, a bonus). Every problem stands alone; functions it needs from another problem are already written for you, and the page says what they do. Written tasks open their model answer only after you've written an attempt.
  - **Test yourself.** A mix of question kinds: multiple choice, **what does this code print?** (type the output), and short questions about a piece of code (which line is wrong, what a value ends up as). Your first answer locks in and is marked with the reason; reset one question or all of them to try again.
  - **Practise with AI.** Grade my explanation (judged against the whole lesson), explain it differently, a new question, follow-ups, a real-world example.
  - **Summary.** What you learned, the points to remember, and a glossary.
  - *The new content for each part (opening problems, mixed Test-yourself questions, exercises, summaries, researched videos) is being written domain by domain; until a lesson has it, the page uses what that lesson already has.*
- **A coding page that stays out of the way:** the problem on the left, the editor at the top right, the test cases and results under it. You can drag the dividers.
  - **Description** has the title, chips (difficulty, the lesson it comes from, other lessons it uses), the problem, its own **examples** (named inputs and the output, tables for SQL, step by step for classes) and its **constraints**. The lesson chip shows only when the problem really comes from a lesson.
  - **Hints** opens three hints one at a time: what you need to know, how it fits together, and the plan.
  - **Learn** holds the lesson's idea and video, so it's one click away and not in the way.
  - **Solution** is locked until your code passes every test. Then it shows the walkthrough, the reference solution and why it works, so you can compare.
  - **Submissions** keeps your earlier attempts, and **Notes** keeps what you write down about a problem.
  - **Test cases** shows each case by input name, and lets you add your own. A failed case shows your output beside the expected one, with the difference marked.
  - On a phone the problem and the editor are two tabs.
- **Remembering it:** see [How the course makes things stick](#how-the-course-makes-things-stick) below. In short: a lesson's key points and terms come back as **recall cards** after a day, then after 3, 7, 16, 35 and 90 days; a lesson opens with a **warm-up** of two questions from the one before; the **summary** stays folded until you've tried to say it; solved problems come back as **Re-solve** after 3, 10 and 30 days, with a blank editor; and each chapter ends with a **checkpoint** of mixed problems.
- **Today's plan:** one list to go through from the top. First **Keep what you've learned**: the cards that are due, problems to solve again, lessons you marked Shaky or Lost, and chapter checkpoints that are waiting. Then **Learn something new**: the next lesson, one coding problem, and one idea to explain out loud.
- **Tech map (Atlas): 23 domains, 398 concepts, each graded L0 Zero → L4 Expert.**
  - Domains: interview method, Python from zero, Python in depth, languages and compilers, engineering practice, DSA, OOP and low-level design, system design, distributed systems, databases and SQL, operating systems, networking, hardware, machine learning, LLMs and AI engineering, web, mobile, cloud and DevOps, security, data engineering, graphics and games, behavioural, career.
  - Every concept has a **reference video from a top English-language tutor** (each one checked to exist on YouTube), a plain-words explanation, the full explanation, key points, runnable code (SQL runs too, with SQLite in the browser), and **interview questions with follow-ups**.
  - System design and LLD case studies go **step by step** (requirements → estimates → API → data → design → deep dives → trade-offs).
- **Question drill:** interview questions from the lessons you've started (1,000+ in all) and 1,250+ follow-ups with spaced repetition (Again / Hard / Good / Easy). Filter by domain, concept or level. **Another question** asks the AI for a fresh question on the same concept and saves it.
- **AI coach:** an interviewer for coding, concepts, LLD, HLD and behavioural rounds, plus teach-me and code-review modes. It asks, follows up and gives feedback. Every lesson also ends with a small AI section: grade my explanation, explain it differently, new question, follow-ups, real-world example.
- **Tracker:** streak, 16-week activity heatmap, level per domain, items due, weak spots, every concept by status.
- **Trends:** curated tools and shifts in AI, platforms, languages, security and hardware, a weekly routine, the best sources, and a **live AI briefing with web search**.
- **283 runnable Python DSA problems** across 20 topics, with priorities, levels, three-level hints and a **walkthrough video** after you solve it (or the pattern's concept video). Guided lessons for the six must-do topics, and fill-in, fix-the-bug and predict exercises.
- **The editor:** Python (Pyodide) in the browser, Run and Submit, a Stop button with endless-loop protection, a VS Code-style editor (CodeMirror 6), and a timer.

  | Action | Keys |
  |---|---|
  | Move line | Alt+↑/↓ |
  | Copy line | Shift+Alt+↑/↓ |
  | Add cursor above/below | Ctrl+Shift+↑/↓ or Ctrl+Alt+↑/↓ |
  | Select next match | Ctrl+D |
  | Toggle comment | Ctrl+/ |
  | Find / replace | Ctrl+F / Ctrl+H |
  | Run / Submit | Ctrl+' / Ctrl+Shift+' |

- **No YouTube? Still works.** If YouTube is blocked where you are, the app notices and switches to **university lectures that play on the page**: 389 full lectures from Harvard CS50 and MIT OpenCourseWare, matched to 228 lessons and streamed from cdn.cs50.net and archive.org, not YouTube. Settings → Learning → Videos lets you pick Automatic, YouTube, University lectures, Mirror (a volunteer Invidious server) or **Text only**. Nothing depends on the videos: every lesson has a written version of what its video teaches, and **every one of the 283 problems has a written walkthrough** (start simple → the key idea → step by step → watch out → a check on the first example), also shown at the top of the Solution tab.
- **Low-level design:** 12 runnable designs with walkthrough videos, design patterns and an interview script. Plus a timed mock interview, behavioural templates and a cheat sheet.
- **Settings** for theme, fonts, editor, timer, sidebar (including panels that slide out when the mouse rests at the left or right edge) and lessons. **Progress is saved in your browser** and can be exported. In the Claude artifact version it also syncs across your devices.

## How the course makes things stick

Reading a lesson and ticking a box feels like learning, and mostly isn't: people judge how well they know something by how easy it felt to read (Koriat & Bjork, 2005). The course is built on what has held up in learning research instead. The broadest review, Dunlosky and others (2013), compared ten study techniques: **practice testing** and **spaced practice** came out on top, mixing topics and explaining to yourself were promising, and rereading, highlighting and summarising did little.

| What the research found | What the course does |
|---|---|
| **Getting something back out of memory strengthens it more than reading it again**, even without feedback (Roediger & Karpicke, 2006). | "Did it land?" starts with a question to answer from memory. The summary stays folded until you've tried to say it. Recall cards ask for a lesson's key points and terms. Every lesson has a Test yourself, and the solution to a problem opens only when your code passes. |
| **Reviews spread out over time beat the same reviews in one go**, and the best gap grows with how long you want to remember (Cepeda and others, 2006). | A lesson's cards come back after 1, 3, 7, 16, 35 and 90 days, sooner if you miss one. Solved problems come back after 3, 10 and 30 days. Today's plan puts everything that is due first. |
| **Getting it right once is not enough**: recalling it correctly again in later sessions is what makes it last (Rawson & Dunlosky, 2011). | A card that you rate Again or Hard comes back sooner, and a lesson you marked Shaky or Lost stays on Today's plan until you answer Got it. |
| **Mixing kinds of problems feels harder and teaches more**, because you also practise choosing the method (Rohrer & Taylor, 2007). | Reviews mix cards from different lessons. A chapter isn't finished until its checkpoint is passed: problems from the whole chapter, in no order. |
| **Beginners learn more from studying a worked example than from solving the same problem cold** (Sweller & Cooper, 1985). | Lessons show an example before the practice, and chapters reworked in depth add one traced step by step. Practice level 1 starts with a fill-the-blanks exercise. |
| **Trying to answer before you're taught helps, even when the answer is wrong** (Richland, Kornell & Kao, 2009). | Each lesson opens with the problem it solves, and the picture stops a few times to ask "what happens next?" before it shows the step. |
| **Feelings of knowing are unreliable** (Koriat & Bjork, 2005). | A wrong answer to the "Did it land?" question brings the lesson back the same day, whatever rating you give yourself. |

References: Cepeda, Pashler, Vul, Wixted & Rohrer (2006), Psychological Bulletin 132(3), [doi:10.1037/0033-2909.132.3.354](https://doi.org/10.1037/0033-2909.132.3.354). Dunlosky, Rawson, Marsh, Nathan & Willingham (2013), Psychological Science in the Public Interest 14(1), [doi:10.1177/1529100612453266](https://doi.org/10.1177/1529100612453266). Koriat & Bjork (2005), Journal of Experimental Psychology: Learning, Memory, and Cognition 31(2), [doi:10.1037/0278-7393.31.2.187](https://doi.org/10.1037/0278-7393.31.2.187). Rawson & Dunlosky (2011), Journal of Experimental Psychology: General 140(3), [doi:10.1037/a0023956](https://doi.org/10.1037/a0023956). Richland, Kornell & Kao (2009), Journal of Experimental Psychology: Applied 15(3), [doi:10.1037/a0016496](https://doi.org/10.1037/a0016496). Roediger & Karpicke (2006), Psychological Science 17(3), [doi:10.1111/j.1467-9280.2006.01693.x](https://doi.org/10.1111/j.1467-9280.2006.01693.x). Rohrer & Taylor (2007), Instructional Science 35, [doi:10.1007/s11251-007-9015-8](https://doi.org/10.1007/s11251-007-9015-8). Sweller & Cooper (1985), Cognition and Instruction 2(1), [doi:10.1207/s1532690xci0201_3](https://doi.org/10.1207/s1532690xci0201_3).

The gaps between reviews (1, 3, 7, 16, 35, 90 days) are the drill's own schedule, chosen for an interview some weeks or months away. They are a sensible default, not a measured optimum for this course.

## AI features

AI features work when the course runs as a Claude artifact (they use Claude through the artifact runtime: no API key needed). On the plain website, every AI box offers **Copy prompt** instead: paste the prompt into any AI chat you like.

## Run it locally

Open `index.html` in a browser. That's it: there's no build step, and plain `<script>` tags work from `file://`. Python needs an internet connection the first time, to load Pyodide from its CDN.

## Develop

```bash
npm install
npx playwright install chromium
npm run test:quick   # a sample of problems + safety, editor, timer and saved-progress checks
npm test             # every reference solution must pass Submit (about 15 minutes; `node tests/e2e.js --part=1/4` … `4/4` split the solutions)
npm run test:pwa     # installable, works offline, update prompt
npm run test:play      # interactive lessons: the picture gives the same result as real Python, on phone and computer
node tests/play.js --report  # which interactive parts still show stand-in text on their start and end cards
npm run test:walk      # the lesson as a walkthrough: forms, next step, "Did it land?", recall cards, Today's plan, marks
npm run test:settings  # every setting applies and persists; lessons render
npm run test:smooth   # swipes, long lists, sync without jumps, random taps on a phone-size page
npm run test:content # every concept, question, follow-up, video key, link and practice set is valid
PRACTICE_STRICT=1 npm run test:content  # also fail if any lesson has too few runnable problems
python3 tests/practice.py  # every lesson problem's reference solution passes its tests (CPython)
python3 tools/leetcode.py  # re-check the linked LeetCode problems are free; writes content/practice/lc.js
python3 tools/novideo.py   # rebuild the no-YouTube lecture list (checks every MP4 link)
npm run videos:check # every YouTube video still exists (oEmbed)
npm run build        # dist/interview-course.html, a single-file copy
python3 tools/fetch_pyodide.py  # Python runtime files to publish with the Claude artifact (vendor/pyodide/)
```

The project layout:

```
index.html            page shell and static sections
css/site.css          styles (light + dark)
js/store.js           saved progress (localStorage, export/import, Claude artifact sync)
js/ai.js              AI helpers (Claude in the artifact; copy prompt / open in Claude elsewhere)
js/atlas.js           Today, Atlas, concepts, drill, tracker, coach, trends
js/course.js          the course: outline and chapter pages, lesson order, practice per lesson, when a chapter is finished
js/walk.js            the lesson as a walkthrough: Quick / Read / Watch, the next step, "Did it land?", warm-up, recall cards
js/solve.js           the coding page: description, hints, editor, test cases, results, submissions
js/examples.js        turns tests into examples a person can read
js/icons.js           the icon set (Lucide), made by tools/make_ui_icons.py
js/shapes.js          the signs: one abstract shape for each kind of thing in a lesson (read, watch, play, do it, careful...)
js/app.js             router, workspace, runners, views, settings
js/lesson.js          guided lessons: steps, ask-yourself, visualizer, practice sets
content/learn/*.js    one guided lesson (plus its new exercises) per topic
content/dsa-*.js      problems      content/lld.js  designs
content/walk-*.js     written walkthrough for every problem (no video needed)
content/topics.js     topic notes   content/lessons.js  lessons, quizzes, stories
content/practice/     practice per lesson: P(...) runnable problems with tests, PRAC(...) exercises and LeetCode links, lc.js;
                      ladder-*.js (more problems per lesson), build.js + build-*.js (problems that share one small program, each on its own),
                      levels.js (which lesson and level every problem belongs to; tools/draft_levels.py drafts it),
                      cons-*.js (constraints; tools/draft_constraints.py drafts them, tests/practice.py checks them against the tests)
content/atlas/        domains.js, path.js (the course syllabus), c-*.js (concepts by domain), videos.js,
                      pvideos.js (problem walkthroughs), novid.js (lectures without YouTube), trends.js,
                      x-*.js / y-*.js (MORE(...): extra examples, questions, objectives, traced examples, checks)
tools/find_videos.py  YouTube search over trusted channels; tools/videos/* builds videos.js
tools/check_videos.py verifies every video id with YouTube oEmbed
vendor/codemirror.js  editor bundle (npm run build:editor from tools/codemirror-entry.js)
manifest.webmanifest  app name, icons and colours for installing
sw.js                 service worker: offline cache, Python cached after first use
icons/                the logo and app icons (python3 tools/make_icons.py)
tests/e2e.js          Playwright checks, run by CI on every push (problems, editor, progress, learning features)
tests/pwa.js          install + offline checks (Chrome's installability report)
tests/settings.js     settings and lesson checks
tests/smooth.js       touch, scrolling and "nothing jumps" checks with real touch input
tests/content.js      course content checks (ids, questions, videos, links, problems per lesson, lesson structure, practice levels, depth sections)
tests/walk.js         the lesson walkthrough, the review schedule (with the clock moved on), Today's plan and the marks
tests/practice.py     runs every problem's reference solution against its tests, every "what does this print?" question, and the code of every worked example
```

Every push to `main` runs the tests and deploys to GitHub Pages.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a concept, a problem or a design.

## What is left to do

[TODO.md](TODO.md) lists everything that is still open, by lesson and by priority.

## License

- Code: [MIT](LICENSE)
- Course text, problems and solutions: [CC BY 4.0](LICENSE-CONTENT)
- Fonts in `vendor/fonts`: SIL Open Font License (see the file there)

The problem statements are written in our own words and link to LeetCode for reference.
