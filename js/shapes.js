// The course's signs: one abstract shape for each kind of thing a learner meets. Quarter circles and soft corners, like the icon.
// Blue shapes: take something in. Apricot shapes: your turn. The only pointed one is a warning.
// Sh("watch") → the shape as inline SVG. Decorative: the words beside it carry the meaning. Colours and sizes are in css/site.css.
const SHAPES = {
  start: ["Start here", "The problem this lesson solves", '<path d="M7 43V23a17 17 0 0 1 34 0v20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>'],
  watch: ["Watch", "A video", '<path d="M8 9c0-4 3-6 7-4 13 5 24 11 26 16 1 2 1 4 0 6-2 5-13 11-26 16-4 2-7 0-7-4z"/>'],
  read: ["Read", "An explanation or an example", '<path d="M5 41V23A18 18 0 0 1 23 5h18a2 2 0 0 1 2 2v18a18 18 0 0 1-18 18H7a2 2 0 0 1-2-2z"/>'],
  keep: ["Remember", "The few things to keep", '<path d="M24 5a19 19 0 1 1 0 38H7a2 2 0 0 1-2-2V24A19 19 0 0 1 24 5z"/>'],
  play: ["Play", "A picture you can press and change", '<path d="M22 22h-8.5a9 9 0 0 1 0-18A8.5 8.5 0 0 1 22 12.5zM26 22v-8.5a9 9 0 0 1 18 0 8.5 8.5 0 0 1-8.5 8.5zM26 26h8.5a9 9 0 0 1 0 18 8.5 8.5 0 0 1-8.5-8.5zM22 26v8.5a9 9 0 0 1-18 0A8.5 8.5 0 0 1 12.5 26z"/>'],
  solve: ["Do it", "Code to write, or a problem to solve", '<path d="M5.7 44A1.7 1.7 0 0 1 4 42.3V34.5A12.7 12.7 0 0 1 16.7 21.8a4.3 4.3 0 0 0 4.3-4.3A13.5 13.5 0 0 1 34.5 4h7.8A1.7 1.7 0 0 1 44 5.7v7.8A12.7 12.7 0 0 1 31.3 26.2a4.3 4.3 0 0 0-4.3 4.3A13.5 13.5 0 0 1 13.5 44z"/>'],
  check: ["Check yourself", "Questions: close the ring", '<path d="M24 4v10a10 10 0 1 0 10 10h10A20 20 0 1 1 24 4z"/><path d="M29 4.7A20 20 0 0 1 43.3 19H33a10 10 0 0 0-4-4z" opacity=".45"/>'],
  say: ["Say it", "Explain it out loud", '<path d="M24.5 6v36a2 2 0 0 1-2 2 20 20 0 0 1 0-40 2 2 0 0 1 2 2zM30.5 13v22a2 2 0 0 0 2 2 13 13 0 0 0 0-26 2 2 0 0 0-2 2z"/>'],
  careful: ["Careful", "A mistake many people make", '<path d="M21.5 6c1-3 4-3 5 0 3 14 8 24 18 32 3 3 1 6-3 5-12-3-23-3-35 0-4 1-6-2-3-5 10-8 15-18 18-32z"/>'],
};
const Sh = (k, cls = "") => `<svg class="sh sh-${k}${cls ? " " + cls : ""}" viewBox="0 0 48 48" aria-hidden="true">${SHAPES[k][2]}</svg>`;
// a heading with its sign
const H2 = (k, text) => `<h2 class="hsh">${Sh(k)}${text}</h2>`;
// what is in a lesson, and what each shape means (course page): one quiet line that opens
const shapesHTML = () => `<details class="shkey"><summary>${["read", "play", "careful"].map(k => Sh(k)).join("")}<b>What's in a lesson</b></summary><p>Each lesson opens with a real problem, then teaches it: an explanation, a picture you can play with, the best video on it, an example, code to try, practice problems from easy to hard, questions to test yourself, and a summary. A lesson is done when you've done its four steps: learn, practise, test yourself, summary. It's mastered when the level 4 problems are solved too and every question is right.</p><p class="small">The same shapes show you which is which. The main colour: take it in. Apricot: your turn. Pointed and red: careful.</p><ul>${Object.keys(SHAPES).map(k => `<li>${Sh(k)}<span><b>${SHAPES[k][0]}</b><span class="small">${SHAPES[k][1]}</span></span></li>`).join("")}</ul></details>`;
const STEPSH = { learn: "read", practice: "solve", test: "check", recap: "keep" };   // the four steps of a lesson
// the sign in front of a title in index.html, <h1 data-sh="solve">: called there, below the pages
const fillSigns = () => document.querySelectorAll("h1[data-sh]").forEach(e => { e.classList.add("hsh"); e.insertAdjacentHTML("afterbegin", Sh(e.dataset.sh)); });
