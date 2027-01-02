# What is still left to do

The numbers and the lists of lessons come from the project itself: `node tools/todo.js` counts again and writes them here. The other points have a box to tick when they are done and live.

## 1. The short version

<!-- list:short -->

| # | Work | How much is left | Priority |
|---|---|---|---|
| 2 | Decisions, releases and a look on a real phone | 4 points | first |
| 3 | Bring the older interactive parts to the simple style | nothing | high |
| 4 | Start and end text for the interactive parts | nothing | high |
| 5 | New interactive parts | nothing | high |
| 6 | Worked example, questions and myths for each lesson | nothing | medium |
| 7 | Small gaps in the lesson text | 1 point | medium |
| 8 | Coding problems | nothing | medium |
| 9 | App, sync, tests and documents | 5 points | medium |

<!-- /list -->

**Already finished, so not in this list:** all 398 lessons with text, examples, practice and Test-yourself questions; 2,576 coding problems, each solved again in the fair-tests check; the coding page; sync; the installable website; Android app 1.5; the walkthrough for every lesson.

**By chapter**

<!-- list:chapters -->

| Chapter | Lessons | Interactive | Still to make | Old style | Start and end text missing | Depth missing |
|---|---|---|---|---|---|---|
| 1 Python from zero | 17 | 17 | 0 | 0 | 0 | 0 |
| 2 Tools of the trade | 7 | 7 | 0 | 0 | 0 | 0 |
| 3 Core patterns | 12 | 12 | 0 | 0 | 0 | 0 |
| 4 Python in depth | 13 | 13 | 0 | 0 | 0 | 0 |
| 5 Trees, graphs, heaps and dynamic programming | 16 | 16 | 0 | 0 | 0 | 0 |
| 6 Advanced algorithms | 10 | 10 | 0 | 0 | 0 | 0 |
| 7 OOP, SOLID and design patterns | 12 | 12 | 0 | 0 | 0 | 0 |
| 8 Low-level design case studies | 20 | 20 | 0 | 0 | 0 | 0 |
| 9 How computers work | 11 | 11 | 0 | 0 | 0 | 0 |
| 10 Operating systems | 16 | 16 | 0 | 0 | 0 | 0 |
| 11 Computer networks | 16 | 16 | 0 | 0 | 0 | 0 |
| 12 Databases and SQL | 17 | 17 | 0 | 0 | 0 | 0 |
| 13 Programming languages and compilers | 11 | 11 | 0 | 0 | 0 | 0 |
| 14 System design fundamentals | 14 | 14 | 0 | 0 | 0 | 0 |
| 15 Distributed systems | 9 | 9 | 0 | 0 | 0 | 0 |
| 16 System design case studies | 29 | 29 | 0 | 0 | 0 | 0 |
| 17 Web development | 17 | 17 | 0 | 0 | 0 | 0 |
| 18 Mobile development | 9 | 9 | 0 | 0 | 0 | 0 |
| 19 Cloud and DevOps | 14 | 14 | 0 | 0 | 0 | 0 |
| 20 Security | 15 | 15 | 0 | 0 | 0 | 0 |
| 21 Engineering practice | 7 | 7 | 0 | 0 | 0 | 0 |
| 22 Data engineering | 13 | 13 | 0 | 0 | 0 | 0 |
| 23 Machine learning | 21 | 21 | 0 | 0 | 0 | 0 |
| 24 LLMs and AI engineering | 22 | 22 | 0 | 0 | 0 | 0 |
| 25 Graphics, games and GPU computing | 12 | 12 | 0 | 0 | 0 | 0 |
| 26 Hardware in depth | 5 | 5 | 0 | 0 | 0 | 0 |
| 27 How to solve and explain a problem | 11 | 11 | 0 | 0 | 0 | 0 |
| 28 Behavioural interviews and communication | 14 | 14 | 0 | 0 | 0 | 0 |
| 29 Career and learning | 8 | 8 | 0 | 0 | 0 | 0 |
| **Total** | **398** | **398** | **0** | **0** | **0** | **0** |

<!-- /list -->

"Old style" means that the part has no task of its own and shows a general line instead. These parts are included in the next column.

## 2. Decisions and releases

- [x] **The chapter rule.** A chapter needs every lesson done **and** its checkpoint passed (5 of 6 mixed problems; the one chapter with only five needs all of them). Decided: it stays. The rule is one function, `chState` in `js/course.js`.
- [x] **May Learn be ticked by hand?** Yes: "Did it land?" ticks it, and so does the box under it.
- [ ] **Does review feel right after a week?** Got it comes back tomorrow, Shaky or a wrong answer after 4 hours, then after 1, 3, 7, 16, 35 and 90 days. Each lesson adds up to 5 cards.
- [ ] **Make a GitHub release for the Android app** (optional): tag `app-v6`, with the 1.5 APK attached. There is no release yet, so "Check for a new app version" in the app has nothing to find.
- [ ] **Keep the Android signing key safe**, in two private places and never in this repository. Without it no update can be installed over an app that is already on a phone.
- [ ] **Try version 1.5 on a real phone** with the new lessons: the widget, the daily reminder, the edge swipes, and one lesson from start to end.

## 3. Bring the older interactive parts to the simple style

Each needs `task` (what do I do here?), `press` (what does pressing the picture do?), `more: true` on extra tables, and drawings where they help. The rules are in `content/play/README.md`. At the start the picture, the sentence and Next must fit on one phone screen.

<!-- list:old -->

Nothing is left here.

<!-- /list -->

- [x] Open each one as a newcomer: is the task clear, and does the sentence match the picture? A second reader did that for each part.
- [x] When all are done, make `task` obligatory in `tests/play.js`.

## 4. Start and end text for the interactive parts

Chapter 3 is the model: `content/play/dsa1.js` and `dsa2.js`. Each part needs three short texts:

- `watch`: what to look at while it runs
- `got`: what you just saw, for the end card
- `quiz`: one question about the idea, with the reason for the answer

`tests/play.js` fails when a part lacks one of them.

<!-- list:text -->

Nothing is left here.

<!-- /list -->

- [x] At the end, make the three texts obligatory in `tests/play.js`.

## 5. New interactive parts

Each is a small program with its own picture, two views (Everyday and Code), three challenges, and a check against real Python. Write them in the new style from the start, with `task`, `press`, `watch`, `got` and `quiz`. Parts without code can copy `behav.star`.

The chapters of system design, LLMs and machine learning come first, then the order of the course.

<!-- list:parts -->

Nothing is left here.

<!-- /list -->

## 6. Depth for the lessons

A worked example step by step (`wk`), questions people ask (`faq`) and mistaken ideas (`myth`). Every lesson has them (`content/depth/`), and `CONTRIBUTING.md` explains the format.

<!-- list:depth -->

Nothing is left here.

<!-- /list -->

- [x] Run every number in a worked example. `tests/practice.py` runs its code.
- [x] The tests insist on all of it, for every lesson (`tests/content.js`).

## 7. Small gaps in the lesson text

- [x] **A question for "Did it land?"** <!-- list:chk -->398 lessons have check questions (`chk`) and ask one there.<!-- /list -->
- [x] **A short version for Quick.** <!-- list:tl -->398 lessons have a short version of their own (`tl`).<!-- /list -->
- [x] **Detailed explanation** (`deep`) is missing in these lessons:

<!-- list:deep -->

Nothing is left here.

<!-- /list -->

- [x] **A video or lecture for `lld.library`**, the only lesson with neither.
- [x] **Videos that play without YouTube.** 389 lessons have a lecture or a talk from an open archive, 161 of them chosen by hand (`tools/novideo-talks.json` says why, and what it leaves out). Each one was read or looked through, checked by a second reader and played in a browser. A speech recogniser checked at the start of the topic that it is in English and on the topic. For nine lessons nothing good was found: `swe.designdoc`, `lld.parking`, `lld.locker`, `lld.splitwise`, `lld.notify`, `dsa.fastslow`, `behav.project`, `behav.amazon`, `behav.questions`.
- [x] **Search example** (`hld.search`): the lesson says queries intersect the word lists (AND), but the example joins them (OR). Say why, or make them agree. See `content/atlas/c-hld.js` and `x-hld1.js`.
- [ ] **Links that rot.** Run `npm run videos:check` (YouTube) and `python3 tools/novideo.py --refresh` (the other archives) once a month. Last run of both: 31 December 2026, every video is there.

## 8. Coding problems

No right answer is known to be rejected. These points came up in the check.

**Tests that are too easy to pass:**

- [x] `bme-framework-3`: every test expects `[]`, so an answer that only returns `[]` passes. Add a test with another result.
- [x] Next step for all problems: try typical wrong answers (off by one, empty input forgotten) and see which ones pass. `tools/wrong_answers.py` does it; 857 problems got one to four more tests for what slipped through.

**Text that can be read in two ways.** No test depends on it, so nobody is rejected. One more sentence would help:

- [x] `tr15`: the new value goes in as a leaf
- [x] `in4`: can a meeting start when another ends?
- [x] `wb22`: a stale answer when the ETag also matches
- [x] `sd21`, `sd37`, `sd58`: messages after the last poll; a link shortened again after it expired; a worker with two jobs
- [x] `ml4`, `ml6`: no positive test possible; r² when all values are equal
- [x] `lo38`: the last day of a hold that was passed on
- [x] `lh1`, `lh19`, `lh20`: a server with no checks; the next key exactly `wait` ms later; extra chunks in the old list
- [x] `blld-notify-2`, `blld-hotel-3`, `blld-movie-3`: full ties; skip a film that doesn't fit, or stop?
- [x] `bhld-crawler-2`, `bhld-bloom-2`: does a failed fetch count? is the rounded value used?
- [x] `nw19`: "the six names below" stand above

**Also:**

- [x] `xc26`: the quiet-hours blank only works for hours that cross midnight. Say so.

## 9. App, sync, tests and documents

**Website and sync**

- [x] Try the site in Firefox. The walkthrough, the main pages, the settings and the interactive parts pass there: `BROWSER=firefox npm run test:walk`.
- [ ] Try the site in Safari, on an iPhone and a Mac. `BROWSER=webkit` runs the same checks in Safari's engine, on Windows, macOS, Ubuntu or Debian (once before: `npx playwright install webkit`).
- [ ] Install it on an iPhone and test offline use, sync and Python there.
- [ ] Listen to a whole lesson once with a real screen reader (VoiceOver, NVDA or TalkBack). Names, order and the keyboard's place are checked by section 11 of `tests/walk.js`; how it sounds isn't: the start card, "Did it land?", the recall box and the end card.
- [x] Sync the review schedule by the later review. Only cards sent back to today were still decided by the device that saved last.

**Android**

- [x] The widget and the reminder counted recall cards as "reviews". They now say "cards", like the Today page. One lesson a day comes to about 20 cards a day after a month, some 12 minutes. The phone shows the new words with the next app version.
- [ ] Next version: test on a real phone, raise `versionCode` in `android/app/build.gradle.kts`, build, sign with the same key.

**Tests**

- [x] Serve the page from `http://127.0.0.1` in `tests/e2e.js` for the checks that reload it. Under load, Chromium sometimes gives a reloaded `file://` page an empty storage.
- [ ] Watch the interactive tests on GitHub. The known causes of earlier failures (substitute fonts, one label, the random button) are fixed. The first push to GitHub is the first run there with all 398 parts.
- [x] Add a check for the time and size of the first load. The text of section 6 now loads when a lesson opens and the hints of a problem when the problem opens, so the first load no longer grows with them. The code editor's file (0.19 MB compressed) loads with the first editor.
- [x] Decide on `package-lock.json`: it is in the repository, and the tests on GitHub install from it.

**Documents**

- [x] README: what it says about the interactive parts and the depth sections follows the real state. Every lesson has both.
- [x] README: the numbers of lessons, problems, questions and videos. `node tests/content.js` prints most of them, so compare after larger changes.
- [x] First look at every page on a phone and a computer, in light and dark: 12 faults found and repaired. `tests/e2e.js` now opens 26 pages at 360 px, one of nearly every kind.
- [x] At the end: a last look at every page on a phone and a computer, in light and dark. The cheat sheet got readable code, and empty columns and cramped fields are gone.

## 10. Count again and ship

```bash
node tools/todo.js                          # the numbers and lists of this file
PRACTICE_STRICT=1 node tests/content.js     # lessons, questions, videos and links are complete
python3 tests/practice.py                   # every reference answer and every worked example
node tests/play.js --part=1/4               # interactive parts in the browser (also 2/4, 3/4, 4/4)
npm run test:walk && npm run test:quick     # the walkthrough and the main pages
```

A point is done when its tests pass, someone has looked at it on a phone and a computer in light and dark, GitHub's checks are green, and it is on the live site. A push to `main` runs the tests and puts the site live, so run the tests first.
