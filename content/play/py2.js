// ==== py.modules ====
{
// Modules: one file asks for others. Where Python looks, what runs on import, why only once, and what __name__ is.
(() => {
  const SERVE = `print("self-test of scores.py")`, WHO = {   // [everyday, code] names of everything that can be imported
    scores: ["sauce", "scores"], statistics: ["dough", "statistics"], numpy: ["cheese", "numpy"] };
  // the files as one listing. Every line has a name, so that a step can point at it
  const files = ({ asks, guard, own }) => { const has = k => asks.includes(k), G = guard === "yes"; return [
    ["", "# report.py"], ...(has("scores") ? [["scores", "import scores"]] : []), ["statistics", "import statistics"], ...(has("again") ? [["again", "import scores"]] : []), ...(has("numpy") ? [["numpy", "import numpy as np"]] : []), ["use", `print(statistics.median([4, 9, 6]))`], ["", ""],
    ["", "# scores.py"], ["s1", `print("scores.py runs as", __name__)`], ["s2", "best = 9"], ...(G ? [["g", `if __name__ == "__main__":`]] : []), ["t", (G ? "    " : "") + SERVE],
    ...(own ? [["", ""], ["", "# statistics.py (yours, not Python's)"], ["o", `print("my notes from maths class")`]] : [])]; };
  PLAY({
    id: "py.modules",
    name: ({ run }) => ({ e: run === "scores" ? "Only sauce tonight, no pizza" : "Where do the recipes for a pizza come from?", c: "import: where it looks, what runs, and how often" }),
    story: ({ run, asks }) => {
      if (run === "scores") return { e: "You make only the sauce. On other days, the pizza recipe asks for the very same sauce recipe.", c: "You start <code>scores.py</code> yourself. On other days, <code>report.py</code> imports the same file." };
      const sauce = asks.includes("scores") || asks.includes("again"), cheese = asks.includes("numpy"), L = sauce && cheese ? "sauce, dough and cheese" : sauce ? "sauce and dough" : cheese ? "dough and cheese" : "dough";
      return { e: `You make pizza. Its recipe asks for ${L}. ${L === "dough" ? "Dough" : "Each"} has its own recipe.`, c: "<code>report.py</code> imports other files. Python has to find each one, run it, and keep it for later." };
    },
    aim: { e: "See where Python looks for a module, and why its code runs only once.", c: "See where <code>import</code> looks for a file, what it runs, and how often." },
    link: { e: "A recipe is a module, and asking for it is an import. It's looked for in a fixed order and followed once. The cookbook that came with the kitchen is the standard library.", c: "A module is a file. <code>import</code> looks for it in a fixed order, runs it once and keeps it. After that, everyone who imports it gets the same module." },
    task: ({ run }) => run === "scores" ? { e: "Find out if the sauce is put on the table.", c: "Find out if the self-test at the end of <code>scores.py</code> runs." }
      : { e: "Find out where each recipe is found, and how often it is followed.", c: "Work out where Python finds each module, and how often its file runs." },
    press: { e: "Press Pizza or Sauce to make it. Press your own Dough, or the Cheese, to add or remove that recipe.", c: "Press <code>report.py</code> or <code>scores.py</code> to run it. Press <code>numpy</code> or your own <code>statistics</code> to add or remove it." },
    watch: ({ run, guard }) => run === "scores" ? { e: "What happens to the sauce at the end. Is it the same on a night when you make pizza?", c: "The output of <code>scores.py</code>. Is it the same when <code>report.py</code> imports the file?" }
      : guard === "yes" ? { e: "The places 1, 2 and 3. In which one is each recipe found?", c: "The places 1, 2 and 3. In which one is each module found?" }
      : { e: "The list of what happened. Does every line in it belong to making a pizza?", c: "The output. Which lines come from files that <code>report.py</code> only imports?" },
    got: ({ run, guard, asks, own, inst }) => run === "scores" ? { e: "The recipe you open yourself is tonight's dish. A recipe that another one asks for is only helping. With the question \"am I tonight's dish?\", one recipe can do both jobs.", c: "In the file you start, <code>__name__</code> is <code>\"__main__\"</code>. In an imported file it's the module's own name. With <code>if __name__ == \"__main__\":</code> one file can be both a program and a helper." }
      : asks.includes("numpy") && !inst ? { e: "You look in your folder, then in the cookbook, then in the booklets you bought. If none of them has the recipe, everything stops there: nobody makes up what is missing.", c: "Python searches your folder, then the standard library, then the installed packages. If the name is in none of them, <code>import</code> raises <code>ModuleNotFoundError</code>. Check the spelling, then whether it's installed." }
      : own ? { e: "You take the first recipe with the right name and stop looking. So your own Dough hides the one in the cookbook, and you only notice it when you bake.", c: "Python takes the first file with the right name, and your folder comes first. So your own <code>statistics.py</code> hides the real one. The import still works, and the error only comes when you use it." }
      : guard === "no" && (asks.includes("scores") || asks.includes("again")) ? { e: "The first time you ask for a recipe, all of it is followed. So the sauce recipe also put sauce on the table while you were still making the pizza. A recipe that helps others should ask: am I tonight's dish?", c: "The first <code>import</code> of a file runs all of it, the self-test at its end too. Later imports reuse the loaded module. What only belongs to a direct start goes under <code>if __name__ == \"__main__\":</code>." }
      : { e: "You look for each recipe in the same places, in the same order, and follow it once, however often it's asked for. A line that is only for tonight's dish should ask first: am I tonight's dish?", c: "<code>import</code> searches the places in <code>sys.path</code> in order and runs a file once. Later imports reuse the loaded module. What only belongs to a direct start goes under <code>if __name__ == \"__main__\":</code>." },
    quiz: { q: { e: "Pizza and pasta both take their sauce from the pot on the counter. For the pizza, you stir chilli into the pot. Which sauce does the pasta get after that?", c: "In one program, <code>a.py</code> and <code>b.py</code> both <code>import settings</code>. Then <code>a.py</code> sets <code>settings.mode = \"test\"</code>. What does <code>b.py</code> read from <code>settings.mode</code> now?" },
      opts: [{ e: "The one with chilli: there's only one pot", c: "\"test\", because both share one module" }, { e: "A fresh one without chilli, made for the pasta", c: "The old value, because each import makes a copy" }, { e: "None, because this pot is for the pizza", c: "\"test\", but only after a second import" }], a: 0,
      why: { e: "The sauce is cooked once, and everyone who asks gets it from the same pot. That saves work. But whoever changes the pot changes it for everyone else too.", c: "<code>settings.py</code> runs once, at the first import. Every later import hands out the same module, so all files share what is in it. A change in one file is seen by all the others." } },
    start: { run: "report", guard: "yes", asks: ["scores", "again", "numpy"], own: 0, inst: 1 },
    inputs: [
      { k: "run", n: { e: "Tonight's dish", c: "Run" }, t: "pick", opts: [["report", { e: "Pizza", c: "report.py" }], ["scores", { e: "Only the sauce", c: "scores.py" }]] },
      { k: "guard", n: { e: "The sauce recipe says", c: "The last lines of scores.py" }, t: "pick", opts: [["no", { e: "Put it on the table", c: "Always run the test" }], ["yes", { e: "Only if it's tonight's dish", c: "With if __name__ …" }]] },
      { k: "asks", n: { e: "The pizza also asks for", c: "report.py also imports" }, t: "many", opts: [["scores", { e: "Sauce", c: "scores" }], ["again", { e: "Sauce again, for the edge", c: "scores, again" }], ["numpy", { e: "Cheese", c: "numpy" }]] },
    ],
    turn: { inp: { run: "report", guard: "no", asks: ["scores", "again"], own: 0, inst: 1 }, e: "A pizza without cheese, and the sauce recipe asks nothing before its last line. What happens now?", c: "No numpy, and no <code>if __name__</code> in <code>scores.py</code>. What does the import run now?" },
    tries: [
      { n: { e: "A second recipe called Dough", c: "Your own statistics.py" }, inp: { run: "report", guard: "yes", asks: ["scores"], own: 1, inst: 1 } },
      { n: { e: "No recipe for the cheese", c: "numpy isn't installed" }, inp: { run: "report", guard: "yes", asks: ["scores", "numpy"], own: 0, inst: 0 } },
      { n: { e: "Only the sauce", c: "Run scores.py itself" }, inp: { run: "scores", guard: "yes", asks: ["scores", "again"], own: 0, inst: 1 } },
    ],
    random(r) { return { run: r() < .8 ? "report" : "scores", guard: r() < .5 ? "yes" : "no", asks: ["scores", "again", "numpy"].filter(() => r() < .6), own: r() < .4 ? 1 : 0, inst: r() < .7 ? 1 : 0 }; },
    hint: { e: "Press Pizza or Sauce to make that tonight. Press your own Dough recipe or the Cheese booklet to put it there or take it away.", c: "Press <code>report.py</code> or <code>scores.py</code> to run it. Press your own <code>statistics.py</code> or <code>numpy</code> to add or remove it." },
    code: inp => files(inp).map(l => l[1]).join("\n"),
    run(inp, add) {
      const names = files(inp).map(l => l[0]), at = (...L) => L.map(k => names.indexOf(k) + 1), G = inp.guard === "yes", s = { calls: [], mods: [], out: [], past: [], found: null, want: null, err: null };
      const say = (e, c, cls) => s.out.push({ e, c, cls });
      const loaded = n => s.mods.some(m => m.k === n);
      const served = main => {   // the last lines of scores.py
        const yes = main || !G; if (yes) say(main ? "The sauce is on the table" : "Oops: sauce on the table too early", "self-test of scores.py", main ? "" : "bad");
        add(G ? yes ? at("g", "t") : at("g") : at("t"), s,
          main ? G ? "The recipe asks: am I tonight's dish? <b>Yes</b>, you opened it for its own sake. So the sauce is put on the table for a taste." : "The last line says: put it on the table. Tonight that's fine, because the sauce is what you wanted."
            : G ? "The last line puts the sauce on the table. But first it asks: am I tonight's dish? <b>No</b>, the pizza is. So this line is skipped, and the sauce is only a helper." : "The last line says: put it on the table. So a bowl of sauce stands there, all alone, <b>in the middle of making pizza</b>. The recipe doesn't know that it's only helping.",
          main ? G ? "<code>__name__</code> is <code>\"__main__\"</code>, because this is the file you started. So the block runs." : "Without a guard, the last line always runs. When you start the file yourself, that's what you want."
            : G ? "<code>__name__</code> is <code>\"scores\"</code>, not <code>\"__main__\"</code>. So the block is skipped, and only the useful parts are taken over." : "This line isn't inside a function or an <code>if</code>, so the import runs it too. That's how a <b>self-test ends up in your report</b>.",
          { q: { e: `The last line of the sauce recipe: "Put it on the table${G ? ", if it's tonight's dish" : ""}." Does that happen now?`, c: `The end of scores.py prints "self-test…"${G ? " under if __name__ == \"__main__\"" : ""}. Does that happen now?` }, opts: main ? [{ e: "Yes, it's what you're making", c: "Yes, this file was started" }, { e: "No, the pizza comes first", c: "No, report.py comes first" }] : [{ e: "Yes", c: "Yes" }, { e: "No, this is for a pizza", c: "No, this is only an import" }], a: main ? 0 : G ? 1 : 0,
            why: main ? { e: "Nobody else asked for the sauce tonight. You opened this recipe yourself.", c: "The file you start always gets the name \"__main__\", whatever it's called on disk." } : G ? { e: "The recipe makes a difference between being the dish and helping with one.", c: "On import, __name__ is the module's own name, so the comparison is false." } : { e: "Whoever follows a recipe does every line in it. There's no line that makes a difference.", c: "An import runs the whole file from top to bottom. It doesn't only pick out the functions." } });
      };
      const cook = main => {
        s.calls.push({ n: "scores", main }); if (!main) s.mods.push({ k: "scores", done: false });
        s.found = null; s.want = null; s.past = [];
        say("The sauce is cooked", `scores.py runs as ${main ? "__main__" : "scores"}`);
        add(at("s1", "s2"), s, main ? "You follow it from top to bottom, and the sauce is cooked. The pizza recipe stays closed: nothing here asks for it." : "The pizza has to wait. You follow the sauce recipe <b>line by line, from the top</b>, and the sauce is cooked.", main ? "It runs from top to bottom. <code>report.py</code> isn't touched, since nothing here imports it." : "<code>report.py</code> waits in its first lines while <code>scores.py</code> runs <b>from top to bottom</b>. Its <code>__name__</code> is <code>\"scores\"</code>, the name in the import.");
        served(main); s.calls.pop(); if (!main) s.mods.find(m => m.k === "scores").done = true;
      };
      const R = () => ({ out: s.out.map(o => o.c).filter(Boolean), err: s.err, mods: s.mods.map(m => m.k).sort() });
      if (inp.run === "scores") {
        add(null, { ...s, calls: [{ n: "scores", main: true }] }, "Tonight you only want the sauce. You open its recipe yourself, so it's tonight's dish.", "You start this file yourself: <code>python scores.py</code>. So Python calls it <code>\"__main__\"</code>.");
        cook(true);
        add(null, s, G ? "Done. The same recipe works both ways: on its own it serves the sauce, and for a pizza it only cooks it." : "Done, and all is well tonight. But this recipe never asks if it's tonight's dish. So it would also put the sauce on the table in the middle of making a pizza.", G ? "Done. The same file is a program when you start it, and a quiet helper when another file imports it." : "Done. This looks fine as long as you start <code>scores.py</code> yourself. If <code>report.py</code> imports it, the self-test runs there too.");
        return R();
      }
      s.calls.push({ n: "report", main: true });
      add(null, s, "You open the pizza recipe yourself, so pizza is <b>tonight's dish</b>. It begins with the things it needs from other recipes.", "You start <code>python report.py</code>. The file you start always gets the name <code>\"__main__\"</code>. Its first lines are imports.");
      for (const ask of ["scores", "statistics", "again", "numpy"]) {
        if (ask !== "statistics" && !inp.asks.includes(ask)) continue;
        const n = ask === "again" ? "scores" : ask, [E, C] = WHO[n]; s.want = n; s.found = null; s.past = [];
        if (loaded(n)) {
          s.found = "mods";
          add(at(ask), s, "The pizza needs more sauce, for the edge. It <b>already stands on the counter</b>, so you take it from there. Nobody opens the sauce recipe again.", "<code>scores</code> is already in <code>sys.modules</code>. So Python doesn't search and doesn't run the file: it hands out <b>the same module</b> again.",
            { q: { e: "The pizza asks for sauce a second time. What do you do?", c: "import scores comes a second time. What does Python do?" }, opts: [{ e: "Cook it once more", c: "Run scores.py once more" }, { e: "Take what is already there", c: "Take the loaded module" }, { e: "Complain: you had it already", c: "Raise an error" }], a: 1, why: { e: "One pot is enough for everyone who asks. Cooking twice would only cost time.", c: "The first import stored the module. So ten files can import it, and its code still runs only once." } });
          continue;
        }
        if (n === "scores") {
          s.found = "own";
          add(at(ask), s, "The pizza needs sauce. None is ready on the counter, so you look for a recipe. You always begin in <b>your own folder</b>, and there it is.", "Python looks in <code>sys.modules</code> first: not loaded yet. Then it searches the places in <code>sys.path</code>. The first is <b>the folder of the file you started</b>.");
          cook(false);
        } else if (n === "statistics") {
          if (inp.own) {
            s.found = "own";
            add(at(ask), s, "The pizza needs dough, and a recipe called Dough is right there <b>in your own folder</b>. You stop looking. You never get to the one in the cookbook.", "Your folder has a <code>statistics.py</code>, and your folder comes first. Python takes it and <b>stops searching</b>, so the real one is never found.",
              { q: { e: "There are two recipes called Dough: yours, about play dough, and the one in the cookbook. Which one do you get?", c: "There are two files called statistics.py. Which one does import statistics give you?" }, opts: [{ e: "The cookbook's, it's the real one", c: "Python's own, it's the real one" }, { e: "Yours, you look there first", c: "Yours, that place comes first" }, { e: "Both, one after the other", c: "Both, one after the other" }], a: 1, why: { e: "You look for the name and take the first one you see. What's written on it, you only find out later.", c: "The search goes by name and order only. That's why you never call a file random.py or json.py." } });
            s.mods.push({ k: n, done: false }); s.calls.push({ n: "statistics", main: false }); say("Play dough is mixed", "my notes from maths class"); s.found = null; s.want = null;
            add(at("o"), s, "You do what it says and mix <b>play dough</b>. Nothing seems wrong yet: you got something that is called dough.", "Your file runs, and it becomes the module <code>statistics</code>. No error yet: <b>the name fits</b>, and Python checks nothing else.");
            s.calls.pop(); s.mods.find(m => m.k === n).done = true;
          } else {
            s.past = ["own"]; s.found = "std"; s.mods.push({ k: n, done: true }); say("The dough is ready", null);
            add(at(ask), s, "The pizza needs dough. There's no such recipe in your folder, so you go on to <b>the big cookbook</b> that came with the kitchen. It has one.", "No <code>statistics.py</code> in your folder, so the search goes on to <b>the standard library</b>, which came with Python. That file only defines things for others to use, so it prints nothing.",
              { q: { e: "The pizza needs dough, and your own folder has no recipe for it. What do you do now?", c: "Your folder has no statistics.py. What does import statistics do now?" }, opts: [{ e: "Look in the next place", c: "Search the next place" }, { e: "Stop: there is no dough", c: "Raise an error at once" }, { e: "Go on without dough", c: "Skip this import" }], a: 0, why: { e: "There are three places to look in. You only stop if none of them has it.", c: "sys.path is a list of places. Python tries them in order, and only fails after the last one." } });
          }
        } else {
          s.past = ["own", "std"];
          if (inp.inst) { s.found = "site"; s.mods.push({ k: n, done: true }); say("The cheese is grated", null); add(at(ask), s, "The pizza needs cheese. Not in your folder, not in the cookbook, but in <b>a booklet you bought</b>. That's the last place you look.", "Not in your folder, not in the standard library, but in the last place: <b>installed packages</b>. It's there because someone ran <code>pip install numpy</code>."); }
          else {
            s.past.push("site"); s.err = "ModuleNotFoundError"; say("Stop: there is no recipe for cheese", null, "bad");
            add(at(ask), s, "The pizza needs cheese. You have looked <b>in all three places</b>, and there's no recipe for it. So you have to stop: there will be no pizza tonight.", "All places are searched and nothing is called <code>numpy</code>: <code>ModuleNotFoundError</code>. Either the name is misspelled or the package isn't installed <b>for this Python</b>.");
            return R();
          }
        }
      }
      s.want = null; s.found = null; s.past = [];
      if (inp.own) {
        s.err = "AttributeError"; say("Stop: you can't bake play dough", null, "bad");
        add(at("use"), s, "Now the dough goes into the oven, and only here it turns out to be <b>play dough</b>. Give your own recipe another name, and the cookbook's will be found.", "<code>AttributeError</code>: module <code>statistics</code> has no attribute <code>median</code>. The line is fine: <b>your own file hides the real module</b>. Rename your file.");
        return R();
      }
      say("The pizza is in the oven", "6");
      add(at("use"), s, "Everything is on the counter, so now comes the pizza itself. Each helper was made <b>once</b>, before it was needed.", "All imports are done, so now the report's own work begins. <code>statistics.median</code>: the name in front of the dot says which module it comes from.");
      const early = !G && loaded("scores"); if (early || inp.asks.includes("scores") && inp.asks.includes("again")) add(null, s, early ? "The pizza is fine, but sauce was served in the middle of it. The sauce recipe has to ask first: <b>am I tonight's dish?</b> Then it can help without serving itself." : "The pizza is done. Sauce was asked for twice, but cooked only once. And it stayed off the table, because its recipe asks if it's tonight's dish.", early ? "The report works, but a <b>self-test is in its output</b>. It came from the import. Under <code>if __name__ == \"__main__\":</code> it would stay quiet." : `The report is clean. <code>scores.py</code> ran once, and its test stayed quiet, because its <code>__name__</code> wasn't <code>"__main__"</code>.`);
      return R();
    },
    draw(s, { inp, code }) {
      const v = (e, c) => code ? c : e, cur = s.calls.length ? s.calls[s.calls.length - 1].n : "", X = [60, 180, 300], Y = code ? [62, 120, 178] : [64, 142, 220], W = ["own", "std", "site"];
      // a place to look: in the everyday view a drawing with its name beside it
      const place = (i, pic, e, c) => { const k = W[i], cls = s.found === k ? "on" : s.past.includes(k) ? "seen" : "dim"; return code ? [{ k: "p" + i, x: X[i], y: 20, bw: 114, box: true, v: `${i + 1} ${c}`, cls }] : [{ k: "p" + i, x: X[i] - 43, y: 20, pic, pw: 32, lab: "right", v: `${i + 1} ${e}`, cls: cls === "dim" ? "" : cls }]; };
      // a file: running, waiting for another one, just found, already loaded, or not there
      const file = (k, n, i, row, e, c, x = {}) => {
        const call = s.calls.find(q => q.n === n), hit = s.want === n && s.found === W[i], here = n !== "statistics" || (i ? !inp.own : inp.own), done = here && s.mods.some(m => m.k === n && m.done);
        return { k, x: X[i], y: Y[row], box: true, bw: 98, v: v(e, c), cls: hit ? "ok" : i || !call ? (done && s.found === "mods" && s.want === n ? "on" : "") : cur === n ? "on" : "wait", ...(call && !i ? { sub: v(call.main ? "tonight's dish" : "only helping", call.main ? '"__main__"' : `"${n}"`) } : done ? { sub: v("on the counter", "loaded") } : {}), ...x }; };
      const draw = pic => code ? {} : { pic, pw: 40 };
      return [
        { t: "graph", k: "where", can: v("Press a recipe to make, add or remove it", "Press a file to run, add or remove it"), h: code ? 218 : 270, mw: 460, edges: [], cap: v("Where you look for a recipe: 1, then 2, then 3", "sys.path: Python searches 1, then 2, then 3"), alt: v("Three places with recipes", "Three places with files"), nodes: [
          ...place(0, "folder", "folder", "your folder"), ...place(1, "book", "cookbook", "standard lib"), ...place(2, "notebook", "booklet", "installed"),
          file("report", "report", 0, 0, "Pizza", "report.py", { ...draw("pizza"), tap: "r-report", lbl: v("Make the pizza", "Run report.py") }),
          file("scores", "scores", 0, 1, "Sauce", "scores.py", { ...draw("pan"), tap: "r-scores", lbl: v("Make only the sauce", "Run scores.py") }),
          file("mine", "statistics", 0, 2, "Dough", "statistics", { ...draw("bowl"), tap: "own", lbl: inp.own ? v("Your recipe called Dough: take it away", "Your own statistics.py: remove it") : v("Put a recipe of your own called Dough here", "Add a statistics.py of your own"), ...(inp.own ? {} : { cls: "dim", sub: "add yours" }) }),
          file("std", "statistics", 1, 0, "Dough", "statistics", draw("bowl")),
          file("np", "numpy", 2, 0, "Cheese", "numpy", { ...draw("cheese"), tap: "inst", lbl: inp.inst ? v("Cheese booklet: give it away", "numpy: uninstall it") : v("Buy the cheese booklet", "Install numpy"), ...(inp.inst ? {} : { cls: "dim", sub: v("not bought", "missing") }) })] },
        { t: "list", k: "mods", more: true, kind: "plain", cap: v("Ready on the counter", "sys.modules (already loaded)"), items: s.mods.filter(m => code || m.done).map(m => ({ k: m.k, v: v(m.k === "statistics" && inp.own ? "play dough" : WHO[m.k][0], m.k), cls: s.found === "mods" && s.want === m.k ? "on" : "seen" })), empty: v("nothing yet", "nothing of ours yet") },
        { t: "lines", k: "out", prose: !code, cap: v("What happened", "Output"), items: s.out.map((o, i) => ({ k: i, v: v(o.e, o.c), cls: o.cls || "" })).filter(o => o.v).concat(code && s.err ? [{ k: "err", v: s.err, cls: "bad" }] : []), empty: v("nothing yet", "nothing printed yet") },
      ];
    },
    tap(k, s, inp) { if (k[1] === "-") inp.run = k.slice(2); else { inp[k] = inp[k] ? 0 : 1; inp.run = "report"; if (k === "inst" && !inp.asks.includes("numpy")) inp.asks = [...inp.asks, "numpy"]; } return { inp }; },
    goals: [
      { n: { e: "Make everything stop because one recipe can't be found anywhere", c: "Make report.py stop with a ModuleNotFoundError" }, ok: x => x.end && x.result.err === "ModuleNotFoundError", by: { inp: { run: "report", guard: "yes", asks: ["scores", "again", "numpy"], own: 0, inst: 0 } },
        hint: { e: "Which recipe do you only have because you bought a booklet?", c: "Which module is only there because somebody installed it?" }, how: { e: "Without the booklet, no place has a recipe for cheese. You look in all three places, and then you have to stop: no pizza tonight.", c: "<code>numpy</code> isn't installed any more. Python searches all the places in order, finds no such name, and stops with a <code>ModuleNotFoundError</code>." } },
      { n: { e: "Spoil the pizza although no recipe is missing", c: "Make report.py stop with an error although every module is found" }, ok: x => x.end && x.result.err === "AttributeError", by: { inp: { run: "report", guard: "yes", asks: ["scores", "again"], own: 1, inst: 1 } },
        hint: { e: "You take the first recipe with the right name. What if your own folder had one, too?", c: "Python takes the first file with the right name. What if your own folder had one, too?" }, how: { e: "It puts a recipe called Dough into your own folder. You look there first, so you get play dough, and never come to the cookbook.", c: "It adds your own <code>statistics.py</code>. Your folder is searched first, so Python takes that file, and it has no <code>median</code>." } },
      { n: { e: "Get the sauce on the table although its recipe asks \"am I tonight's dish?\"", c: "Get the self-test printed although it's under the guard" }, ok: x => x.end && x.inp.guard === "yes" && x.result.out.some(o => /self-test/.test(o)), by: { inp: { run: "scores", guard: "yes", asks: ["scores", "again"], own: 0, inst: 1 } },
        hint: { e: "When would the answer to \"am I tonight's dish?\" be yes?", c: "In which file is __name__ equal to \"__main__\"?" }, how: { e: "It makes only the sauce. You opened that recipe yourself, so it is tonight's dish, and its last line counts.", c: "It runs <code>scores.py</code> itself. The file you start gets the name <code>\"__main__\"</code>, so the block under the <code>if</code> runs." } },
    ],
    think: ["An import <b>runs the file</b>. Ask of every line outside a function: should this happen to everyone who imports me?", "When a well-known module suddenly \"has no attribute\", look for a file of your own with the same name.", "\"No module named …\" means: every place was searched. Check the spelling, then whether it's installed for the Python you're running.", "Before you write a tool yourself, look in the standard library: <code>collections</code>, <code>heapq</code>, <code>itertools</code> and <code>math</code> are already there."],
    life: ["Test tools such as pytest import your file to find the tests in it. With a guard, your program doesn't start at that moment.", "Many command-line programs in Python end with <code>if __name__ == \"__main__\":</code> and one call.", "In a Python notebook you can run <code>import</code> again after changing the file, and nothing changes: the loaded module is reused. Restart the notebook's Python to load it afresh."],
    map: [["A recipe", "A module: one <code>.py</code> file"], ["Your folder, the cookbook, the bought booklets", "The places in <code>sys.path</code>, in this order"], ["Following a recipe from top to bottom", "Python runs the module's top-level code"], ["Ready on the counter", "<code>sys.modules</code>: loaded once, used by all"], ["\"Am I tonight's dish?\"", "<code>if __name__ == \"__main__\":</code>"], ["Your own recipe called Dough", "Your own file called <code>statistics.py</code>"]],
    limit: "Sauce runs out, a module doesn't: everyone who imports it shares the same one. And the picture shows only our own imports. The real <code>sys.modules</code> also holds the many modules that Python loads for itself.",
    // the test really writes these files into folders and lets Python's own import find them
    pre: R`import sys, os, io, types, tempfile, shutil, importlib.machinery as im
from contextlib import redirect_stdout
print = lambda *a: None
MINE = ("scores", "statistics", "numpy")
for m in MINE: sys.modules[m] = types.ModuleType(m)
sys.modules["statistics"].median = lambda a: 0
class Shown(im.SourceFileLoader):
    def source_to_code(self, data, path, **k): return compile(data, "<shown>", "exec")
def real(src, run, inst):
    top = tempfile.mkdtemp(); here, site = top + "/here", top + "/site"; os.mkdir(here); os.mkdir(site)
    parts, name = {}, None
    for i, l in enumerate(src.split("\n")):
        if l.startswith("# "): name = l[2:].split()[0]; parts[name] = ["" for _ in range(i)]
        parts[name].append(l)
    for f, L in parts.items(): open(here + "/" + f, "w").write("\n".join(L))
    if inst: open(site + "/numpy.py", "w").write("")
    path, hooks, dont = sys.path[:], sys.path_hooks[:], sys.dont_write_bytecode
    def hook(p):
        if not p.startswith(top): raise ImportError
        return im.FileFinder(p, (Shown, [".py"]))
    for m in MINE: sys.modules.pop(m, None)
    sys.path[:] = [here] + [p for p in path if p and "-packages" not in p] + [site]
    sys.path_hooks.insert(0, hook); sys.dont_write_bytecode = True
    out, err = io.StringIO(), None
    try:
        with redirect_stdout(out): exec(compile(open(f"{here}/{run}.py").read(), "<shown>", "exec"), {"__name__": "__main__"})
    except Exception as e: err = type(e).__name__
    mods = sorted(m for m in MINE if m in sys.modules)
    for m in MINE: sys.modules.pop(m, None)
    sys.path[:], sys.path_hooks[:], sys.dont_write_bytecode = path, hooks, dont; shutil.rmtree(top)
    return {"out": out.getvalue().splitlines(), "err": err, "mods": mods}`,
    py: inp => `real(${JSON.stringify(files(inp).map(l => l[1]).join("\n"))}, "${inp.run}", ${inp.inst ? "True" : "False"})`,
  });
})();
}
// ==== py.venv ====
// Virtual environments: one place holds one version of a package. Two projects that need different versions break each other, until each gets its own box.
(() => {
  const SHELF = ["1.9", "1.10", "2.7"], COAT = { "1.9": "9", "1.10": "10", "2.7": "27" }, num = v => v.split(".").map(Number), major = v => num(v)[0];
  // everything that has two names: [everyday, code]
  const ENV = { global: ["the cupboard", "the global Python"], blog: ["Little King's box", "blog/.venv"], shop: ["Old King's box", "shop/.venv"] }, APP = { blog: ["Little King", "blog"], shop: ["Old King", "shop"] };
  const LIST = { range: ["coat 9 to 19", ">=1.9,<2"], any: ["\"a coat\"", "(any version)"], exact: ["coat 9", "==1.9"], shop: ["coat 20 to 29", ">=2,<3"] };
  const FITS = { range: v => major(v) === 1, any: () => true, exact: v => v === "1.9", shop: v => major(v) === 2 };
  const RUNS = { blog: v => major(v) === 1, shop: v => major(v) === 2 };   // what the programs were really written for
  const first = how => how === "one" ? ["ib", "rb", "is", "rs", "rb"] : ["blog", "ib", "rb", "shop", "is", "rs", "blog", "rb"];
  const CMD = { ib: ["pip install -r blog/requirements.txt"], is: ["pip install -r shop/requirements.txt"], rb: ["python blog/main.py"], rs: ["python shop/main.py"] };
  const lines = ({ how, asks }) => {   // the pane, and for each command the lines it stands on
    const L = ["# blog/requirements.txt", "pydantic" + (asks === "any" ? "" : LIST[asks][1]), "", "# shop/requirements.txt", "pydantic>=2,<3", "", "# typed in the terminal"], at = [], made = [];
    for (const c of first(how)) { const a = CMD[c] || [...(made.includes(c) ? [] : [`python -m venv ${c}/.venv`]), `source ${c}/.venv/bin/activate`]; made.push(c); at.push(a.map((x, i) => L.length + 1 + i)); L.push(...a); }
    return { L, at };
  };
  const code = x => `<code>${x}</code>`, pyd = v => code("pydantic " + v);
  const once = (s, k, q) => { if (!q || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  function step(s, c, inp, put) {
    s.move = null; s.use = null;
    if (c in ENV) {   // open a box (make it first)
      const fresh = s.env[c] === undefined, second = fresh && (s.env.blog !== undefined || s.env.shop !== undefined); if (fresh) s.env[c] = null; s.on = c; const h = s.env[c];
      s.log.push([c === "global" ? "deactivate" : `activate ${c}/.venv`, "", ""]);
      return put(c === "global" ? "You open the big cupboard again. The boxes stay as they are, but the next coat goes into the cupboard or comes out of it." : second ? "A second box, with a hook of its own. You open it, and the first box is closed and stays exactly as it is." : fresh ? `You take an empty box, write ${APP[c][0]} on it and open it. From now on every coat goes <b>into this box</b>, and the actors take theirs from it.` : `You open ${ENV[c][0]} again. ${h ? `Coat ${COAT[h]} is still in it: nobody touched it in the meantime.` : "It's still empty."}`,
        c === "global" ? `${code("deactivate")} goes back to the global Python. Both ${code("pip")} and ${code("python")} mean that one now.` : second ? `A second folder, just as empty as the first one was. Only one environment is active in a terminal, and now that's ${code(c + "/.venv")}.` : fresh ? `${code("python -m venv")} makes a folder with its own Python and its own place for packages. After ${code("activate")}, ${code("pip")} and ${code("python")} mean <b>the ones in this folder</b>.` : `${code("activate")} switches back to ${code(c + "/.venv")}. ${h ? `${pyd(h)} is still there: the other installs went into another folder.` : "Nothing is installed in it yet."}`);
    }
    const app = c[1] === "b" ? "blog" : "shop", e = s.on, old = s.env[e], [E, C] = ENV[e], [AE, AC] = APP[app], asks = app === "blog" ? inp.asks : "shop";
    if (c[0] === "i") {
      const want = asks === "any" ? "pydantic" : "pydantic" + LIST[asks][1].replace("<", "&lt;");
      if (old && FITS[asks](old)) {
        s.log.push([CMD[c][0], "already satisfied: " + old, ""]);
        return put(`Coat ${COAT[old]} hangs in ${E} already, and it fits the list of ${AE}. So nobody goes to the costume shop.`, `${pyd(old)} is already in ${C}, and it satisfies ${code(want)}. So pip installs nothing${asks === "any" ? ". Without a version in the file, <b>any</b> version will do" : ""}.`);
      }
      const got = SHELF.filter(FITS[asks]).pop(), many = SHELF.filter(FITS[asks]).length > 1; s.env[e] = got; s.move = [e, got];
      for (const a of ["blog", "shop"]) if (s.res[a] && s.res[a].e === e) s.res[a] = null;   // that result no longer counts
      s.log.push([CMD[c][0], `${old ? `removed ${old}, ` : ""}installed ${got}`, ""]);
      const q = old ? once(s, "swap", { q: { e: `Coat ${COAT[old]} hangs in ${E}, which has one hook for a king's coat. Now you fetch one for ${AE}. What happens to coat ${COAT[old]}?`, c: `pydantic ${old} is in ${C}. Now pip installs what ${AC} asks for. What happens to ${old}?` }, opts: [{ e: "Both hang there, side by side", c: "Both stay, side by side" }, { e: "It has to go back to the shop", c: "It gets uninstalled" }, { e: "It stays, and the new one is refused", c: "It stays, and pip refuses" }], a: 1, why: { e: "One hook, one coat. Nobody asks who still needs the old one.", c: `One environment holds one version of a package. pip doesn't know that ${RUNS.blog(old) ? "blog" : "shop"}/main.py still needs the old one.` } })
        : e === "shop" && app === "shop" && s.env.blog ? once(s, "own", { q: { e: `You fetch a big coat for Old King, into its own box. What happens to coat ${COAT[s.env.blog]}?`, c: `pip installs for shop, with shop/.venv active. What happens to pydantic ${s.env.blog} in blog/.venv?` }, opts: [{ e: "It goes back, as always", c: "It gets uninstalled" }, { e: "It moves to the cupboard", c: "It moves to the global Python" }, { e: "Nothing at all", c: "Nothing at all" }], a: 2, why: { e: "The new coat goes onto the hook in another box. The hook in Little King's box isn't touched.", c: "pip only looks at the active environment. The other folder isn't opened." } })
        : many && asks === "range" ? once(s, "pick", { q: { e: "The shop has coats 9, 10 and 27. The list says: any coat from 9 to 19. Which one do they give you?", c: "PyPI has 1.9, 1.10 and 2.7. The file says pydantic>=1.9,&lt;2. Which one does pip choose?" }, opts: [{ e: "9", c: "1.9" }, { e: "10", c: "1.10" }, { e: "27", c: "2.7" }], a: 1, why: { e: "You get the newest model that fits the list. 27 is newer, but not on the list.", c: "pip takes the newest version that fits. Version 1.10 means one, ten. That's newer than one, nine, although 1.10 looks smaller." } })
        : null;
      return put(old ? `Coat ${COAT[got]} comes, and the only hook is taken. So coat ${COAT[old]} <b>goes back to the shop</b>, and nobody asks who still needs it.` : `${asks === "any" ? "The list only says \"a coat\", so you get the newest model of all: " : asks === "exact" ? "The list names one single model, so that's what you get: " : many ? "The shop gives you the newest model that fits the list: " : "Only one model fits this list: "}coat ${COAT[got]}. It goes into ${E}, because that's what is open.`,
        old ? `A Python environment holds <b>one version of each package</b>. So pip uninstalls ${pyd(old)} and puts ${code(got)} in its place, without a warning about the other project.` : `${asks === "any" ? "The file names no version, so pip takes the newest of all" : asks === "exact" ? "The file names one exact version, so there's nothing to choose" : `pip takes the newest version that satisfies ${code(want)}`}: ${code(got)}. It goes into ${C}, because that's what is active.`, q);
    }
    const ok = !!old && RUNS[app](old), own = s.env[app]; s.use = app; s.res[app] = { e, ok }; s.log.push([CMD[c][0], ok ? "runs" : !old ? "ModuleNotFoundError" : "ImportError", ok ? "ok" : "bad"]);
    const again = app === "blog" && old && !ok && s.ran.includes("blog@" + e), q = again && e === "global" ? once(s, "again", { q: { e: "Little King plays again. Nobody changed a word of the play. Does it go well?", c: "blog ran a moment ago, and nobody changed its code. Does it still run?" }, opts: [{ e: "Yes, it went well before", c: "Yes, the code is the same" }, { e: "No, not with this coat", c: "No, not with this package" }], a: 1, why: { e: `The play is the same, but its coat is gone. Coat ${COAT[old]} hangs there now.`, c: `The code is the same, but what it imports isn't. ${C[0].toUpperCase() + C.slice(1)} now holds ${old}.` } }) : null;
    if (ok) s.ran.push(app + "@" + e);
    return put(ok ? `${AE} takes the coat from ${e === app ? "its own box" : E}. Coat ${COAT[old]} is the right kind, so the play goes well.` : !old ? `${AE} looks into ${E}, because that's what is open. There is no coat in it, so the play can't begin.${own && RUNS[app](own) ? ` The right one is in ${ENV[app][0]}.` : ""}` : app === "blog" ? `The coat from ${E} is number ${COAT[old]}, made for a grown-up. The child who plays the king <b>trips over it</b>.${again ? " Fetching a coat for one play has spoiled the other." : own && own !== old && RUNS.blog(own) ? " The right one is in Little King's box." : inp.asks === "any" ? " The list never said that it has to be a small one." : " It was fetched for the other play."}` : `The coat from ${E} is number ${COAT[old]}, made for a child. The old king can't even get his arms in.`,
      ok ? `${code("python")} loads packages from ${C}. It finds ${pyd(old)}, which has everything that ${code(AC + "/main.py")} imports.` : !old ? `${code("python")} looks in ${C} only, and pydantic isn't there: ${code("ModuleNotFoundError")}.${own ? ` It's installed in ${code(app + "/.venv")}, but that one isn't active.` : ""}` : app === "blog" ? `${code("from pydantic import BaseSettings")} fails with ${pyd(old)}: that name was moved out in version 2. ${again ? "Installing for one project has <b>broken the other</b>." : own && own !== old && RUNS.blog(own) ? `The right version is in ${code("blog/.venv")}, which isn't active.` : inp.asks === "any" ? "The requirements file never said that <code>blog</code> needs version 1." : "Someone installed for <code>shop</code> while this environment was active."}` : `${code("from pydantic import field_validator")} fails with ${pyd(old)}: that name exists only since version 2.`, q);
  }
  PLAY({
    id: "py.venv",
    name: ({ how }) => ({ e: how === "own" ? "Two plays, and a box for each king's coat" : "Two plays, and only one hook for the king's coat", c: "Two projects need two versions of one package" }),
    story: { e: "Two plays have a king. A child plays Little King, a grown-up plays Old King. Each play has a list that says which coat it needs.", c: "<code>blog</code> was written for version 1 of the package pydantic, <code>shop</code> for version 2. Both live on the same computer." },
    aim: { e: "See why every project should have an environment of its own.", c: "See what an install changes, and what it leaves alone." },
    link: { e: "A play is a project, and its coat is a package in one version. A box is a virtual environment for one project. The cupboard is shared by all. The list says what a project needs.", c: "One environment holds one version of each package. So each project gets its own <code>.venv</code> and a file that lists what it needs." },
    task: { e: "Work out for each play which coat it finds, and if it goes well.", c: "Work out for each run which version it finds, and if it works." },
    press: { e: "Press the cupboard or a box to open it. Coats go into the open one and come out of it.", c: "Press an environment to activate it. <code>pip</code> and <code>python</code> then work with that one." },
    watch: ({ how }) => how === "own" ? { e: "The hook in each box. Does one of them change while you fetch a coat for the other play?", c: "The version in each <code>.venv</code>. Does one of them change while pip installs into the other?" }
      : { e: "The one hook in the cupboard. Which coat hangs there at the moment a play begins?", c: "The one version in the global Python. Which one is there at the moment a project runs?" },
    got: ({ how, asks }) => how === "own" ? asks === "any" ? { e: "A box of its own protects a play's coat from the other play. But a box can't know which coat is the right one: that has to be on the list. You need both: a box and a careful list.", c: "An environment keeps projects apart, but it can't know which version a project needs. That has to be in <code>requirements.txt</code>. You need both: an environment and a file that names the versions." }
        : { e: "With a box for each play, both have the coat they need, in any order. Fetching one never touches the other. You only have to know which box is open before you fetch or play.", c: "With an environment for each project, both run, in any order: an install only changes the active one. So before you install or run, always know which environment is active." }
      : asks === "any" ? { e: "A list that only says \"a coat\" is happy with every coat, the wrong size too. So write down what the play really needs. And while these two plays share one hook, only one of them can have its coat.", c: "A requirement without a version accepts every version, even one that breaks <code>blog</code>. So write down what it needs. And while these two share one environment, only one can have its version." }
      : { e: "When two plays share one hook but need different coats, fetching one takes away the other. Then a play fails although nobody changed a word of it. A box for each play puts an end to that.", c: "One environment holds one version of a package. So an install for one project can break another one, although nobody changed its code. An environment for each project puts an end to that." },
    quiz: { q: { e: "Ten plays have a box each. In one box, you swap the coat for a newer model. Which plays do you have to try out again?", c: "Ten projects have a <code>.venv</code> each. In one of them, you upgrade a package. Which projects do you have to test again?" },
      opts: [{ e: "All ten, because the coats come from one shop", c: "All ten, because they use the same package" }, { e: "Only the play that uses this box", c: "Only the one that uses this environment" }, { e: "None, because a newer coat is always better", c: "None, because a newer version is always better" }], a: 1,
      why: { e: "Only one box has changed, and one play takes its coat from it. But there the coat has to be tried on: a newer one can be the wrong size. With one cupboard for all, you'd have to try out all ten.", c: "The upgrade changed one folder, and one project uses it. But that one needs a test: a new version can drop something it uses. With one shared environment, you'd have to test all ten." } },
    start: { how: "own", asks: "range" },
    inputs: [
      { k: "how", n: { e: "Coats are kept in", c: "Install into" }, t: "pick", opts: [["one", { e: "One cupboard", c: "The global Python" }], ["own", { e: "A box for each play", c: "One .venv each" }]] },
      { k: "asks", n: { e: "Little King's list says", c: "blog/requirements.txt" }, t: "pick", opts: [["range", { e: "Coat 9 to 19", c: ">=1.9,<2" }], ["exact", { e: "Coat 9", c: "==1.9" }], ["any", { e: "\"A coat\"", c: "no version" }]] },
    ],
    turn: { inp: { how: "one", asks: "range" }, e: "Now both plays share one cupboard, and it has one hook. Does each play still find its coat?", c: "Now both projects install into the global Python. Does each one still find its version?" },
    tries: [
      { n: { e: "A list that names one coat", c: "An exact version" }, inp: { how: "own", asks: "exact" } },
      { n: { e: "Own box, careless list", c: "Own .venv, no version" }, inp: { how: "own", asks: "any" } },
      { n: { e: "One cupboard, careless list", c: "Global, no version" }, inp: { how: "one", asks: "any" } },
    ],
    random(r) { return { how: r() < .5 ? "one" : "own", asks: ["range", "exact", "any"][Math.floor(r() * 3)] }; },
    hint: { e: "Press the cupboard or a box to open it. What you fetch goes there, and the actors take their coat from there.", c: "Press an environment to activate it. <code>pip</code> and <code>python</code> then work with that one." },
    lang: "text", pane: "Two files and the terminal",
    code: inp => lines(inp).L.join("\n"),
    run(inp, add) {
      const s = { env: { global: null, blog: undefined, shop: undefined }, on: "global", res: { blog: null, shop: null }, ran: [], log: [], move: null, use: null, asked: [] }, { at } = lines(inp);
      add([2, 5], s, `Coats 9 to 19 are small, 20 to 29 are big. ${inp.how === "own" ? "The cupboard has <b>one hook</b> for a king's coat, and so does every box. Each play will get a box of its own." : "The cupboard is empty and has <b>one hook</b> for a king's coat."}`, "Each project says in its <code>requirements.txt</code> what it needs. Nothing is installed yet, and the global Python is active.");
      first(inp.how).forEach((c, i) => step(s, c, inp, (e, k, q) => add(at[i], s, e, k, q)));
      s.move = null; s.use = null; const B = s.res.blog.ok;
      add(null, s, inp.how === "own" ? B ? "Both plays go well, in any order. Each has a box with its own hook, so fetching a coat for one never takes it away from the other." : "Old King is fine. Little King has a box of its own and still fails, because its <b>list</b> is careless: it doesn't say that the coat has to be small." : B ? "Both plays go well." : `Old King is fine, Little King isn't. ${inp.asks === "any" ? "Its list never said which coat it needs, so nobody fetched another one." : "Fetch its coat again, and the other play goes wrong. With one hook, only one of the two can have its coat."}`,
        inp.how === "own" ? B ? "Both projects run, in any order. Each has its own folder, so an install for one never touches the other." : "An environment keeps projects apart, but it can't guess versions. Write in the file what <code>blog</code> really needs." : `${inp.asks === "any" ? "The file gives no version, so nothing protects <code>blog</code> from version 2." : "Install for <code>blog</code> again and <code>shop</code> breaks: with one environment there's no way out."}`);
      return this.out({ steps: [{ s }] });
    },
    out: R => { const s = R.steps[R.steps.length - 1].s; return [["global", "blog", "shop"].map(e => s.env[e] === undefined ? "-" : s.env[e]), s.on, s.log.map(l => l[1])]; },
    act(s, key, add, inp) { step(s, key, inp, (e, c, q) => add(null, s, e, c, q)); },
    acts: (s, { code }) => [["ib", "Little: get coat", "install blog"], ["rb", "Little: play", "run blog"], ["is", "Old: get coat", "install shop"], ["rs", "Old: play", "run shop"]].map(([k, e, c]) => ({ k, n: { e, c }, ic: k[0] === "i" ? "download" : "play", more: k === "is" })),
    draw(s, { inp, code }) {
      const v = (e, c) => code ? c : e, X = { global: 180, blog: 60, shop: 300 }, BOX = { global: "cupboard", blog: "box", shop: "box" }, N = { global: ["Cupboard", "global"], blog: ["Little's box", "blog/.venv"], shop: ["Old's box", "shop/.venv"] }, r = a => s.res[a];
      const env = e => { const made = s.env[e] !== undefined, h = s.env[e], a = Object.keys(APP).filter(x => r(x) && r(x).e === e);
        return [{ k: e, x: X[e], y: code ? 98 : 102, ...(code ? { box: true, bw: 112 } : { pic: BOX[e], pw: 42 }), v: v(...N[e]), cls: s.on === e ? "on" : made ? "" : "dim", tap: e, lbl: `${v(...N[e])}: ${s.on === e ? v("open now", "active now") : made ? v("open it", "activate it") : v("make it and open it", "create and activate it")}` },
          { k: "h" + e, ...(h && !code ? { x: X[e] - 24, pic: "coat", pw: 36, lab: "right" } : { x: X[e], box: true, bw: code ? 96 : 88 }), y: code ? 134 : 164, v: h ? v("coat " + COAT[h], "pydantic " + h) : made ? v("empty hook", "empty") : v("no box yet", "not made"), cls: s.move && s.move[0] === e ? "seen" : h ? "" : "dim" }]; };
      return [
        { t: "graph", k: "g", h: code ? 254 : 298, mw: 470, can: v("Press the cupboard or a box to open it", "Press an environment to activate it"), cap: v(`Open now: ${ENV[s.on][0]}`, `Active now: ${ENV[s.on][1]}`), alt: v("The costume shop, three places for coats, two plays", "PyPI, three environments and two projects"), nodes: [
          code ? { k: "shelf", x: 180, y: 22, box: true, bw: 240, v: "PyPI: 1.9, 1.10, 2.7", cls: "" } : { k: "shelf", x: 160, y: 24, pic: "shop", pw: 44, lab: "right", v: "Costume shop: 9, 10, 27" }, ...["blog", "global", "shop"].flatMap(env),
          ...["blog", "shop"].map(a => ({ k: "a" + a, x: a === "blog" ? 90 : 270, y: code ? 212 : 234, box: true, bw: 104, pic: code ? undefined : a === "blog" ? "child" : "oldman", v: v(...APP[a]), sub: v("list: ", "") + LIST[a === "blog" ? inp.asks : "shop"][code ? 1 : 0], cls: r(a) ? r(a).ok ? "ok" : "bad" : "" }))],
          edges: [...(s.move ? [{ a: "shelf", b: s.move[0], dir: true, cls: "on" }] : []), ...["blog", "shop"].filter(r).map(a => ({ a: "h" + r(a).e, b: "a" + a, dir: true, cls: s.use === a ? "on" : "" }))],
          msgs: s.move ? [{ k: s.log.length, a: "shelf", b: s.move[0], v: v("coat " + COAT[s.move[1]], s.move[1]), ...(code ? {} : { stop: .5 }) }] : [] },
        { t: "lines", k: "log", more: true, cap: v("What happened (the last three)", "Terminal (the last three)"), items: s.log.map((l, i) => ({ k: i, cls: l[2], ...say(l, code) })).slice(-3), empty: v("nothing yet", "nothing typed yet") },
      ];
      function say([c, o], code) { if (code) return { v: c.replace("pip install -r ", "pip install … ").replace("/requirements.txt", ""), sub: o.replace(/removed ([\d.]+), installed (.*)/, "$1 out, $2 in") || undefined };
        const w = Object.keys(CMD).find(k => CMD[k][0] === c), a = w && APP[w[1] === "b" ? "blog" : "shop"][0]; if (!w) return { v: c === "deactivate" ? "Open the cupboard" : `Open ${/blog/.test(c) ? "Little" : "Old"} King's box` };
        if (w[0] === "r") return { v: "Play " + a, sub: o === "runs" ? "goes well" : o === "ImportError" ? "wrong coat" : "no coat" };
        return { v: "Fetch for " + a, sub: /already/.test(o) ? "fits already" : o.replace("removed ", "").replace("installed ", "").split(", ").map((x, i, L) => COAT[x] + (i < L.length - 1 ? " out" : " in")).join(", ") }; }
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Little King's box holds the right coat. Make the play go wrong anyway", c: "blog/.venv holds version 1. Make blog fail anyway" }, ok: x => x.end && !!x.s.env.blog && major(x.s.env.blog) === 1 && !!x.s.res.blog && !x.s.res.blog.ok, by: { inp: { how: "own", asks: "range" }, acts: ["shop", "rb"] },
        hint: { e: "The actors take the coat from the box that is open. Which box could be open by mistake?", c: "python uses the environment that is active. Which one could be active by mistake?" }, how: { e: "It opens Old King's box, and then Little King plays. The actors take the coat from the open box, and that one is too big.", c: "It activates <code>shop/.venv</code> and runs <code>blog</code>. Python only looks in the active environment, and that one holds version 2." } },
      { n: { e: "Get a big coat into Little King's box by fetching with its own list", c: "Get version 2 into blog/.venv with blog's own requirements file" }, ok: x => x.end && x.s.env.blog === "2.7" && !x.acts.includes("is"), by: { inp: { how: "own", asks: "any" } },
        hint: { e: "The shop gives you the newest coat that fits the list. What if the list says very little?", c: "pip takes the newest version that fits. What if the file says nothing about versions?" }, how: { e: "Now the list only says \"a coat\", so every coat fits. The shop gives you the newest of all, and that's number 27, a big one.", c: "Without a version in the file, every version fits. So pip takes the newest of all: 2.7, and <code>blog</code> can't work with it." } },
      { n: { e: "Start with the one cupboard. Then get both plays to go well at the same time", c: "Start with the global Python. Then get both projects to work without breaking each other" }, ok: x => x.inp.how === "one" && x.end && !!x.s.res.blog && !!x.s.res.shop && x.s.res.blog.ok && x.s.res.shop.ok, by: { inp: { how: "one", asks: "range" }, acts: ["blog", "ib", "rb"] },
        hint: { e: "Two different coats can't hang on one hook. Where could the second one go?", c: "Two versions can't be in one environment. Where could the second one go?" }, how: { e: "It opens a box for Little King, fetches the small coat into it, and plays. The big coat still hangs in the cupboard for Old King.", c: "It makes <code>blog/.venv</code>, installs version 1 there and runs <code>blog</code>. Version 2 stays in the global Python for <code>shop</code>." } },
    ],
    think: ["When something breaks that nobody touched, ask what it <b>shares</b> with other things, and who changed that.", "Before you install or run, ask: <b>which environment is active?</b> <code>python -m pip install …</code> makes sure that pip belongs to the Python you're using.", "Write down what you need, with a limit: <code>requests>=2.31,&lt;3</code>. A lock file goes further and records the exact version of everything.", "The environment folder can be thrown away and made again from the file. So the file goes into Git, and <code>.venv</code> doesn't."],
    life: ["Tools like Poetry and uv make one environment per project for you.", "Node.js projects keep their packages in a folder of their own, called <code>node_modules</code>.", "Automatic tests on a server usually start with an empty environment and install from the project's file. A missing line shows up at once."],
    map: [["The costume shop", "PyPI, where pip gets packages from"], ["The king's coat, model 10", "A package in one version: <code>pydantic 1.10</code>"], ["The big cupboard", "The global Python"], ["A box for one play", "A virtual environment, the folder <code>.venv</code>"], ["The box that is open", "The activated environment"], ["A play's list", "<code>requirements.txt</code> or <code>pyproject.toml</code>"]],
    limit: "This is a small model: the real PyPI has many more versions, and a package usually brings others along. Some systems don't even let pip install into their global Python. And two groups can't use the same coat, but two projects can install the same version.",
    pre: R`FULL = ["1.9", "1.10", "2.7"]
def key(v): return tuple(int(p) for p in v.split("."))
def fits(v, spec):
    for part in filter(None, spec.split(",")):
        op, w = (part[:2], part[2:]) if part[1] == "=" else (part[0], part[1:])
        a, b = key(v), key(w)
        if not {">=": a >= b, "<": a < b, "==": a == b}[op]: return False
    return True
def session(cmds, specs):
    env, on, log = {"global": None}, "global", []
    app = {"b": "blog", "s": "shop"}
    for c in cmds:
        if c in ("global", "blog", "shop"):
            env.setdefault(c, None); on = c; log.append("")
        elif c[0] == "i":
            old, spec = env[on], specs[app[c[1]]]
            if old and fits(old, spec): log.append("already satisfied: " + old)
            else:
                env[on] = max((v for v in FULL if fits(v, spec)), key=key)
                log.append((f"removed {old}, " if old else "") + "installed " + env[on])
        else:
            v, need = env[on], {"b": 1, "s": 2}[c[1]]
            log.append("ModuleNotFoundError" if not v else "runs" if key(v)[0] == need else "ImportError")
    return [[env.get(e, "-") for e in ("global", "blog", "shop")], on, log]`,
    py: (inp, acts) => `session(${JSON.stringify(first(inp.how).concat(acts))}, {"blog": "${inp.asks === "any" ? "" : LIST[inp.asks][1]}", "shop": ">=2,<3"})`,
  });
})();
// ==== py.sorting ====
// Sorting with a key: every person gets a card with what counts, and only the cards are compared, part by part. Equal cards keep their order.
(() => {
  const WHO = ["Zoe", "Ben", "Ana", "Mia", "Leo"], MISS = { Zoe: 2, Ben: 3, Ana: 1, Mia: 4, Leo: 3 }, PIC = { Zoe: "woman", Ben: "man", Ana: "woman", Mia: "child", Leo: "man" };
  // the parts a card can have: value for comparing, [everyday, code] name, what the code line says
  const PART = { more: { f: p => -p.jumps, n: ["jumps, more is better", "-jumps"], w: "jumps" }, less: { f: p => p.jumps, n: ["jumps, fewer first", "jumps"], w: "jumps" }, text: { f: p => String(p.jumps), n: ["jumps, digit by digit", "str(jumps)"], w: "jumps" }, misses: { f: p => p.misses, n: ["misses, fewer first", "misses"], w: "misses" }, name: { f: p => p.name, n: ["name, A to Z", "name"], w: "name" } };
  const parts = inp => inp.second === "none" ? [inp.first] : [inp.first, inp.second], rule = P => P.length > 1 ? `(${P.map(k => PART[k].n[1]).join(", ")})` : PART[P[0]].n[1];
  const lit = v => typeof v === "string" ? `"${v}"` : "" + v, seen = (k, p) => k === "more" ? p.jumps : PART[k].f(p);   // seen: what people read on the card
  const tup = (P, p) => P.length > 1 ? `(${P.map(k => lit(PART[k].f(p))).join(", ")})` : lit(PART[P[0]].f(p)), many = (n, one, more) => `${n} ${n === 1 ? one : more}`, card = (P, p) => P.map(k => k === "name" ? p.name : k === "misses" ? many(p.misses, "miss", "misses") : many(p.jumps, "jump", "jumps")).join(", ");
  const code = x => `<code>${x.replace(/</g, "&lt;")}</code>`;
  PLAY({
    id: "py.sorting",
    name: { e: "Who comes first when two are equal?", c: "sorted() with a key" },
    story: ({ rev }) => ({ e: "After a rope skipping contest you make the ranking. Everybody gets a card with what counts, and only the cards decide.", c: `<code>sorted</code> calls <code>rule</code> once for each player and compares only what comes back, the key. ${rev === "yes" ? "Here the bigger key comes first." : "The smaller key comes first."}` }),
    aim: { e: "See why only what is on the card counts in a ranking, and what happens when two are equal.", c: "See why a sort compares only the keys, and what happens when two keys are equal." },
    link: { e: "The card with what counts is the key. Two things on one card are a tuple. Equal cards never swap places: that's a stable sort, so whoever came first stays in front.", c: "The key says what counts for each item, and only keys are compared. A tuple is compared part by part. Equal keys keep the order they had: the sort is stable." },
    task: ({ first }) => first === "text" ? { e: "Find out if the numbers end up in the right order, and why.", c: "Find out if the numbers end up in the right order, and why." }
      : { e: "When two people have the same number, find out what decides who comes first.", c: "When two players have the same number, find out what decides who comes first." },
    press: { e: "Press a person to let them sign up first.", c: "Press the button in a row to move that player to the front of players." },
    watch: ({ first }) => first === "text" ? { e: "The numbers from top to bottom. Are they in order at the end?", c: "The <code>jumps</code> from top to bottom. Are they in order at the end?" }
      : { e: "People with the same number on their card. Which of them ends up higher, and what decides that?", c: "Players with the same first number in their key. Which one comes first in the end, and why?" },
    got: ({ first, second, rev }) => first === "text" ? { e: "Numbers that are read like words are compared digit by digit, so 10 comes before 9. You did what the rule said, but the rule was wrong. Compare numbers as numbers.", c: "Text is compared character by character, so <code>\"10\"</code> is smaller than <code>\"9\"</code>. <code>sorted</code> did what the key said, but the key was wrong. Turn text into numbers with <code>int()</code> first." }
      : rev === "yes" ? second === "none" ? { e: "When you turn the ranking round, the other end comes first. But two cards that say the same still don't swap: whoever signed up first stays in front.", c: "<code>reverse=True</code> puts the biggest key first. Equal keys still keep the order they had in <code>players</code>: the sort is stable in both directions." }
        : { e: "The second thing on a card only counts when the first is the same. And if you turn the ranking round, everything turns: the second thing too.", c: "A tuple is compared part by part: the second part only counts when the first parts are equal. <code>reverse=True</code> turns all parts round. To turn just one number round, put a minus in front of it." }
      : second === "none" ? { e: "Only what is on the card counts. When two cards say the same, nobody swaps, so whoever signed up first stays in front. If that isn't fair, put a second thing on the card.", c: "Only the keys are compared. Equal keys keep the order they had in <code>players</code>: the sort is stable. If something else should decide between them, make it the second part of the key." }
      : { e: "The second thing on a card only counts when the first is the same. Who signed up first only matters when two whole cards say the same.", c: "A tuple is compared part by part: the second part only counts when the first parts are equal. The order of <code>players</code> only matters when two whole keys are equal." },
    quiz: { q: { e: "Songs are sorted by title. Then you sort them again, by singer. Equal ones never swap places. In which order are the songs of one singer now?", c: "First <code>songs.sort(key=by_title)</code>, then <code>songs.sort(key=by_singer)</code>. In which order are the songs of one singer now?" },
      opts: [{ e: "In no special order, the first sorting is lost", c: "In no fixed order, the second sort undoes the first" }, { e: "In the order in which you got the songs", c: "In the order they had before both sorts" }, { e: "Still in the order of their titles", c: "By title, because equal keys keep their order" }], a: 2,
      why: { e: "When you sort by singer, all songs of one singer are equal, so they keep the order by title. That's a way to sort by two things: first by the less important one, then by the more important one.", c: "For the second sort, all songs of one singer have the same key, and a stable sort keeps their order. The result is the same as with one key: <code>(singer, title)</code>. The less important sort goes first." } },
    start: { first: "more", second: "none", rev: "no", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] },
    inputs: [
      { k: "first", n: { e: "What counts first", c: "First part of the key" }, t: "pick", opts: [["more", { e: "More jumps", c: "-jumps" }], ["less", { e: "Fewer jumps", c: "jumps" }], ["text", { e: "By digits", c: "str(jumps)" }], ["misses", { e: "Fewer misses", c: "misses" }]] },
      { k: "second", n: { e: "If that's the same", c: "Second part" }, t: "pick", opts: [["none", { e: "Nothing", c: "none" }], ["name", { e: "Name, A to Z", c: "name" }], ["misses", { e: "Fewer misses", c: "misses" }]] },
      { k: "rev", n: { e: "Turn the ranking round", c: "reverse" }, t: "pick", opts: [["no", { e: "No", c: "False" }], ["yes", { e: "Yes", c: "True" }]] },
      { k: "jumps", n: { e: "Jumps of Zoe, Ben, Ana, Mia, Leo", c: "jumps of Zoe, Ben, Ana, Mia, Leo" }, t: "list", max: 30 },
    ],
    fix(inp, key) { if (inp.first === "misses" && inp.second === "misses") { if (key === "second") inp.first = "more"; else inp.second = "none"; } return inp; },
    check: ({ jumps }) => Array.isArray(jumps) && jumps.length === 5 && jumps.every(x => Number.isInteger(x) && x >= 0 && x <= 999) ? "" : "Give five whole numbers from 0 to 999, one for each person.",
    turn: { inp: { first: "misses", second: "name", rev: "no", order: ["Leo", "Zoe", "Ben", "Mia", "Ana"], jumps: [90, 75, 90, 100, 75] }, e: "Now fewer misses count, and the name is on the card, too. Who ends up on top?", c: "Now the key is <code>(misses, name)</code>. Who comes first?" },
    tries: [
      { n: { e: "Same jumps: then the name", c: "A tuple as key" }, inp: { first: "more", second: "name", rev: "no", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] } },
      { n: { e: "Turn it all round", c: "reverse=True" }, inp: { first: "less", second: "name", rev: "yes", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] } },
      { n: { e: "Is 100 less than 75?", c: "Numbers as text" }, inp: { first: "text", second: "none", rev: "no", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], o = WHO.map(w => [r(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]), first = p(["more", "less", "text", "misses"]); return { first, second: p(first === "misses" ? ["none", "name"] : ["none", "name", "misses"]), rev: r() < .3 ? "yes" : "no", order: o, jumps: WHO.map(() => p([8, 75, 90, 100, 120])) }; },
    hint: { e: "Press a person to let them sign up first. Then see whose place that changes, and whose it doesn't.", c: "Press the button in a row to move that player to the front of <code>players</code>." },
    code: inp => R`def rule(player):
    name, jumps, misses = player
    return ${rule(parts(inp))}

def ranking(players):
    return sorted(players, key=rule${inp.rev === "yes" ? ", reverse=True" : ""})`,
    run(inp, add) {
      const P = parts(inp), rev = inp.rev === "yes", ppl = inp.order.map((name, i) => ({ name, jumps: inp.jumps[WHO.indexOf(name)], misses: MISS[name], i: i + 1 }));
      const s = { rows: ppl.map(p => ({ ...p })), keys: false, done: 0, now: null, vs: null, end: false }, asked = new Set(), ties = [], told = new Set(); let used = false;
      const ask = (k, q) => { if (asked.has(k) || asked.size > 3) return null; asked.add(k); return q; };
      add([6], s, "The five stand here in the order in which they <b>signed up</b>. Now you need a ranking, so first decide what counts.", `The list is in the order in which it was filled. ${code("sorted")} makes a <b>new</b> list and leaves this one as it is.`);
      s.keys = true; s.done = 1;
      add([2, 3], s, `Everybody gets a card. ${P.length > 1 ? "It has two things on it, the more important one first." : "It has one single thing on it."} From now on you look <b>only at the cards</b>.`, `${code("rule")} is called once for each player. ${P.length > 1 ? `It returns a <b>tuple</b>, the most important part first.` : `It returns <b>one value</b>.`} From now on only these keys are compared.`);
      for (let i = 1; i < 5; i++) for (let j = i; ; j--) {
        if (!j) { break; }
        const a = s.rows[j], b = s.rows[j - 1], cmp = []; let d = 0;
        for (const k of P) { if (d) { cmp.push({ k, r: "skip" }); continue; } const x = PART[k].f(a), y = PART[k].f(b); d = x < y ? -1 : x > y ? 1 : 0; cmp.push({ k, r: d < 0 ? "less" : d ? "more" : "same", x: [seen(k, a), seen(k, b)], y: [lit(x), lit(y)] }); }
        const up = rev ? d > 0 : d < 0, last = cmp.filter(c => c.r !== "skip").pop(), k = last.k, A = a.name, B = b.name, [KA, KB] = [code(tup(P, a)), code(tup(P, b))];
        const two = (x, y) => [{ e: x, c: x }, { e: y, c: y }], in1 = A < B ? 0 : 1, pair = A < B ? two(A, B) : two(B, A), win = up ? in1 : 1 - in1;
        const q = !d ? ask("tie", { q: { e: `The cards of ${B} and ${A} say exactly the same. Who comes first?`, c: `The keys of ${B} and ${A} are equal. Who comes first?` }, opts: [{ e: "The one whose name is first in the alphabet", c: "The one whose name is smaller" }, { e: `${B}, who signed up earlier`, c: `${B}, who is earlier in players` }, { e: "Nobody can know that", c: "Python doesn't promise anything" }], a: 1, why: { e: "The name isn't on the card, so it can't count. Equal cards are never swapped: whoever stood in front stays in front.", c: "The name isn't part of the key. Python's sort is stable: equal keys keep the order they had." } })
          : k === "text" ? ask("text", { q: { e: `The cards are read digit by digit, like words in a dictionary. Which one stands first there, "${a.jumps}" or "${b.jumps}"?`, c: `The keys are text. Which one is smaller, "${a.jumps}" or "${b.jumps}"?` }, opts: [`"${a.jumps}"`, `"${b.jumps}"`], a: d < 0 ? 0 : 1, why: String(a.jumps).startsWith(b.jumps) || String(b.jumps).startsWith(a.jumps) ? { e: "All digits of the shorter one are the same, and then it ends. So it comes first, as \"car\" stands before \"card\" in a dictionary.", c: "Text is compared character by character, from the left. If one text ends before any difference, it's the smaller one: \"10\" is smaller than \"100\"." } : { e: "The first digit that differs decides. How long the number is doesn't matter then.", c: "Text is compared character by character, from the left. That's why \"100\" comes before \"75\". Use int() to get numbers." } })
          : cmp.length > 1 && last === cmp[1] ? ask("second", { q: { e: `${A} and ${B} are equal in the first thing. Which of the two comes first?`, c: `The first parts of both keys are equal. Which player comes first?` }, opts: pair, a: win, why: { e: `Only now the second thing counts: ${PART[k].n[0]}.${rev ? " And the whole ranking is turned round, so that turns too." : ""}`, c: `Then Python compares the second parts.${rev ? " reverse=True turns the whole order round, this part too." : ""}` } })
          : k === "more" && !rev ? ask("minus", { q: { e: `${A} has ${a.jumps} jumps, ${B} has ${b.jumps}. Who comes first?`, c: `The keys are ${last.y[0]} and ${last.y[1]}. Which one is smaller and comes first?` }, opts: [{ e: A, c: last.y[0] }, { e: B, c: last.y[1] }], a: d < 0 ? 0 : 1, why: { e: "More jumps is better here, so the bigger number is on top.", c: "Below zero it's the other way round: -100 is smaller than -90. So the biggest number of jumps comes first." } })
          : k === "misses" && !rev && last === cmp[0] ? ask("misses", { q: { e: `${A} has ${many(a.misses, "miss", "misses")}, ${B} has ${b.misses}. Who comes first?`, c: `The keys are ${tup(P, a)} and ${tup(P, b)}. Who comes first?` }, opts: pair, a: win, why: { e: "Fewer misses are better here. The two numbers are different, so nothing else has to be looked at.", c: "The first parts are different, so they decide at once: the smaller one comes first." } }) : null;
        const word = PART[k].w, both = cmp.length > 1 && last === cmp[1]; if (both) used = true;
        const fresh = !told.has("one") && !!d && !both; if (fresh) told.add("one"); const how = both ? `Both have the same number of ${PART[P[0]].w}, so the second thing decides: ${word}.` : k === "text" ? `Read digit by digit, "${up === rev ? b.jumps : a.jumps}" comes before "${up === rev ? a.jumps : b.jumps}"${rev ? ", but the ranking is turned round" : ""}.` : fresh ? `The number of ${word} decides at once${cmp.length > 1 ? ", so nobody looks at the second thing" : ""}.` : `${last.x[0]} against ${last.x[1]}: that is enough to decide.`;
        if (up) { s.rows[j] = b; s.rows[j - 1] = a; }
        s.done = i + 1; s.now = A; s.vs = { a: A, b: B, cmp, up, d };
        if (!d) ties.push([B, A]);
        const e = !d ? `The two cards say the same, so there's <b>no reason to swap</b>. ${B} signed up earlier and stays in front of ${A}.` : up ? `${how} ${A} moves in front of ${B}.` : `${how} ${A} stays behind ${B}${j > 1 ? ", and so behind everybody above" : ""}.`;
        const c = !d ? `${KA} and ${KB} are <b>equal</b>. A stable sort never swaps equal items, so ${B} stays in front.` : `${both ? "The first parts are equal, so the second parts decide. " : fresh && cmp.length > 1 ? "The first parts differ, so the second ones aren't looked at. " : ""}${code(tup(P, a) + (d < 0 ? " < " : " > ") + tup(P, b))}${rev ? `, and with ${code("reverse=True")} the bigger one comes first` : ""}: ${A} ${up ? "goes in front of" : "stays behind"} ${B}.`;
        add(null, s, e, c, q);
        if (!up) break;
      }
      s.now = null; s.vs = null; s.end = true; s.done = 5; const names = s.rows.map(p => p.name);
      const bad = P[0] === "text" && s.rows.some((p, i) => i && (rev ? p.jumps > s.rows[i - 1].jumps : p.jumps < s.rows[i - 1].jumps)), t = ties[0];
      add(null, s, bad ? "The ranking follows the rule and is still nonsense: the numbers were read like words. Numbers have to be compared as numbers." : t ? `Done. ${t[0]} is above ${t[1]} only because of <b>who signed up first</b>. If that isn't fair, ${P.length > 1 ? "another" : "a second"} thing on the card has to decide.` : P.length > 1 && used ? "Done, and the second thing on the card settled what was equal. So it makes no difference any more who signed up first." : "Done. No two cards were the same, so it doesn't matter who signed up first.",
        bad ? `Correct for text, wrong for numbers. Use ${code("jumps")} itself, or ${code("int(...)")} when the data arrives as text.` : t ? `${t[0]} is before ${t[1]} only because it was so in ${code("players")}. If the name should decide instead, it has to be a part of the key: ${code(`(${PART[P[0]].n[1]}, name)`)}.` : `All keys are different, so the order of ${code("players")} plays no part. ${rev && P.length > 1 ? `${code("reverse=True")} turned <b>both</b> parts round. To turn only a number round, put a minus in front of it.` : ""}`.trim(),
        P.length > 1 && used && !t ? { q: { e: "Suppose the last one in this ranking had signed up first. Would the ranking change?", c: "Suppose the last player here had been the first in players. Would the result change?" }, opts: [{ e: "Yes, signing up first always helps", c: "Yes, the first one always stays in front" }, { e: "No, all cards are different", c: "No, all keys are different" }], a: 1, why: { e: "Who signed up first only matters when two whole cards say the same. With the name on them, no two do.", c: "The old order only matters for equal keys. With the name in the key, no two are equal." } } : null);
      return names;
    },
    draw(s, { inp, code }) {
      const P = parts(inp), v = (e, c) => code ? c : e, vs = s.vs, misses = P.includes("misses");
      return [
        code ? { t: "table", k: "t", can: "Press a button to move that player first", cap: s.end ? "Returned" : s.keys ? "In order so far, then the rest" : "players", cols: ["name", "jumps", "key"],
          rows: s.rows.map((p, i) => ({ k: p.name, tap: p.name, ic: "first", lbl: `Move ${p.name} to the front of players`, cells: [p.name, p.jumps, s.keys ? tup(P, p) : "…"], cls: s.now === p.name ? "on" : s.end || (s.keys && i < s.done) ? "seen" : s.keys ? "wait" : "" })) }
          : { t: "lines", k: "p", prose: true, can: "Press a person to sign them up first", cap: s.end ? "The ranking" : s.keys ? "In order so far. Dashed: still waiting" : "In the order they signed up",
            items: s.rows.map((p, i) => ({ k: p.name, tap: p.name, lbl: `${p.name} signs up first`, pic: PIC[p.name], v: (s.end ? i + 1 + ". " : "") + p.name, sub: s.keys ? `card: ${card(P, p)}` : many(p.jumps, "jump", "jumps") + (misses ? ", " + many(p.misses, "miss", "misses") : ""), cls: s.now === p.name ? "on" : s.end || (s.keys && i < s.done) ? "seen" : s.keys ? "wait" : "" })) },
        { t: "cells", k: "vs", more: true, cap: vs ? v(`${vs.a}'s card next to ${vs.b}'s`, `key of ${vs.a}, key of ${vs.b}`) : v("Comparing two cards", "Comparing two keys"), items: P.map((k, i) => { const c = vs && vs.cmp[i], w = PART[k].n[code ? 1 : 0].split(",")[0];
          return { k: i, v: !c ? "…" : c.r === "skip" ? v("not needed", "not looked at") : v(`${c.x[0]} ${c.r === "same" ? "same as" : "and"} ${c.x[1]}`, `${c.y[0]} ${{ less: "<", more: ">", same: "==" }[c.r]} ${c.y[1]}`), sub: v(i ? "then: " : "first: ", "") + w, cls: !c || c.r === "skip" ? "dim" : c.r === "same" ? "seen" : "on" }; }) },
      ];
    },
    tap(k, s, inp) { inp.order = [k, ...inp.order.filter(x => x !== k)]; return { inp }; },
    goals: [
      { n: { e: "Get Ana above Zoe without changing what counts, and without changing the jumps", c: "Get Ana before Zoe with the key -jumps alone, both with 90" }, ok: x => x.end && x.inp.first === "more" && x.inp.second === "none" && x.inp.rev === "no" && x.inp.jumps[0] === x.inp.jumps[2] && x.result.indexOf("Ana") < x.result.indexOf("Zoe"), by: { inp: { first: "more", second: "none", rev: "no", order: ["Ana", "Zoe", "Ben", "Mia", "Leo"], jumps: [90, 75, 90, 100, 75] } },
        hint: { e: "Their cards say exactly the same. What decides then?", c: "Their keys are equal. What decides then?" }, how: { e: "Ana signs up first now. Ana and Zoe both have 90 jumps, and equal cards never swap. So Ana, who signed up earlier, stays above Zoe.", c: "It puts Ana first in <code>players</code>. Both keys are <code>-90</code>, and a stable sort keeps equal items in the order they had." } },
      { n: { e: "Most jumps on top, and equal ones from A to Z, whoever signed up first", c: "Biggest jumps first, ties by name from A to Z" }, ok: x => x.end && x.inp.first === "more" && x.inp.second === "name" && x.inp.rev === "no" && new Set(x.inp.jumps).size < 5, by: { inp: { first: "more", second: "name", rev: "no", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] } },
        hint: { e: "Equal cards need something more to compare. What would give you A to Z?", c: "Equal keys need one more part. Which part would give you A to Z?" }, how: { e: "The card now says the jumps first, and then the name. The name only counts when the jumps are equal, so signing up first makes no difference.", c: "The key is the tuple <code>(-jumps, name)</code>. The name is only compared when the jumps are equal, so the order of <code>players</code> doesn't matter." } },
      { n: { e: "Most jumps on top, but equal ones from Z to A", c: "Biggest jumps first, but ties by name from Z to A" }, ok: x => x.end && x.inp.first === "less" && x.inp.second === "name" && x.inp.rev === "yes" && new Set(x.inp.jumps).size < 5, by: { inp: { first: "less", second: "name", rev: "yes", order: WHO.slice(), jumps: [90, 75, 90, 100, 75] } },
        hint: { e: "If you turn the ranking round, both things on the card turn. What must they say before that?", c: "<code>reverse=True</code> turns both parts round. What must they be before that?" }, how: { e: "The rule is \"fewer jumps first, then A to Z\", and then the whole ranking is turned round. So both turn: more jumps first, and Z before A.", c: "The key is <code>(jumps, name)</code>, and <code>reverse=True</code> turns both parts round: biggest jumps first, and equal ones from Z to A." } },
    ],
    think: ["Don't ask \"how do I compare two?\" Ask <b>\"what would I write on each one's card?\"</b> That's the key.", "Say the rule aloud: \"most points first, and if equal, by name\". Each \"and if equal\" is one more part of the tuple.", "Only one part should go the other way? Put a <b>minus</b> in front of that number. <code>reverse=True</code> turns everything round.", "If the order looks odd, check whether your numbers are really text: <code>\"100\" < \"75\"</code> is true.".replace("\" < \"", "\" &lt; \"")],
    life: ["Football tables: points first, and if they're equal, other numbers such as the goal difference.", "A phone's contact list can sort by last name, then by first name.", "In a table program you can sort by date, then by customer. Rows that are equal in the last sort usually keep the order of the one before.", "Files called photo1, photo10, photo2: some programs sort the names as text."],
    map: [["A card with only what counts", "The key: what <code>rule(player)</code> returns"], ["Two things on a card, the more important one first", "A tuple such as <code>(-jumps, name)</code>"], ["More is better", "A minus sign: <code>-jumps</code>"], ["Equal cards are never swapped", "A stable sort"], ["The order in which they signed up", "The order of <code>players</code>"], ["Turn the ranking round", "<code>reverse=True</code>"]],
    limit: "You see cards moving up one place at a time. Python's own method, Timsort, compares in a smarter order and needs fewer comparisons for long lists. The result is the same, equal cards included.",
    py: inp => `[p[0] for p in ranking([${inp.order.map(n => `("${n}", ${inp.jumps[WHO.indexOf(n)]}, ${MISS[n]})`).join(", ")}])]`,
  });
})();
// ==== py.collections ====
// The toolkit: four jobs, five ways to do them. Every tool really runs on the learner's cards, and once more on 1,000 cards to count the work.
(() => {
  const c = w => `<code>${w}</code>`, list = L => "[" + L.join(", ") + "]", num = n => n.toLocaleString("en"), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const TOOLS = ["list", "deque", "heapq", "Counter", "bisect"], TE = { list: "Row", deque: "Flag", heapq: "Pyramid", Counter: "Tally", bisect: "Halve" };
  const JOBS = { next: "deque", quick: "heapq", common: "Counter", place: "bisect" }, FN = { next: "in_order", quick: "quickest", common: "most_common", place: "place" };
  // what each tool hands out, and what each job wants
  const GIVES = { deque: "next", heapq: "quick", Counter: "common", bisect: "place" };
  const WANT = { next: { e: "The cards in the order they came", c: "The items in order of arrival" }, quick: { e: "The cards from quick to slow", c: "The items, smallest first" }, common: { e: "The number that comes up most often", c: "The most common item" }, place: { e: "A place in the row", c: "A position in the list" } };
  const low = s => s[0].toLowerCase() + s.slice(1);

  // The algorithms. see(what, details) is called whenever there is something to show; it returns nothing and changes nothing.
  const DO = {
    next: (a, x, see) => { const done = []; let w = 0; while (a.length) { const k = a.length; done.push(a.shift()); w += k; see("take", { w, k }, done); } return [done, w]; },
    deque: (a, x, see) => { const done = []; let w = 0; for (const v of a.slice()) { done.push(v); a.shift(); w++; see("take", { w, k: 1 }, done); } return [done, w]; },
    quick: (a, x, see) => { const done = []; let w = 0; while (a.length) { const k = a.length; let m = 0; a.forEach((v, i) => { if (v[0] < a[m][0]) m = i; }); done.push(a.splice(m, 1)[0]); w += 2 * k; see("take", { w, k: 2 * k }, done); } return [done, w]; },
    heapq: (a, x, see) => {   // the same steps as Python's heapq: down to the bottom along the smaller child, then up again
      const done = []; let w = 0; const sift = (p, end) => { const start = p, it = a[p]; let ch = 2 * p + 1; while (ch < end) { w += ch + 1 < end ? 2 : 1; if (ch + 1 < end && !(a[ch][0] < a[ch + 1][0])) ch++; a[p] = a[ch]; p = ch; ch = 2 * p + 1; } while (p > start) { const q = (p - 1) >> 1; w++; if (!(it[0] < a[q][0])) break; a[p] = a[q]; p = q; } a[p] = it; };
      for (let i = (a.length >> 1) - 1; i >= 0; i--) sift(i, a.length); see("built", { w, k: w }, done);
      while (a.length) { const was = w, last = a.pop(); w++; if (a.length) { done.push(a[0]); a[0] = last; w++; sift(0, a.length); } else done.push(last); see("take", { w, k: w - was, last: last[0], stays: a[0] === last }, done); } return [done, w]; },
    common: (a, x, see) => { let best = null, most = 0, w = 0; a.forEach((v, i) => { const t = a.filter(y => y[0] === v[0]).length, better = t > most; w += a.length; if (better) { best = v[0]; most = t; } see("look", { w, k: a.length, i, t, best, most, better }); }); return [best, w]; },
    Counter: (a, x, see) => { const T = []; let w = 0; a.forEach((v, i) => { const t = T.find(y => y[0] === v[0]); if (t) t[1]++; else T.push([v[0], 1]); w++; see("look", { w, i, T, first: !t }); }); let b = T[0]; for (const t of T) { w++; if (t[1] > b[1]) b = t; } see("best", { w, T, best: b[0] }); return [b[0], w]; },
    place: (a, x, see) => { let p = 0, w = 0; while (p < a.length) { w++; const go = a[p][0] < x; see("walk", { w, i: p, go }); if (!go) break; p++; } return [p, w]; },
    bisect: (a, x, see) => { let lo = 0, hi = a.length, w = 0; while (lo < hi) { const m = (lo + hi) >> 1, right = a[m][0] < x, L = lo, H = hi; if (right) lo = m + 1; else hi = m; w++; see("half", { w, m, right, lo, hi, L, H }); } return [lo, w]; },
  };
  const algo = (job, tool) => tool === "list" ? job : tool, plain = r => Array.isArray(r) ? r.map(v => v[0]) : r;
  // the work for 1,000 cards: really counted, on a fixed mixed-up row
  const BIG = {}, big = (job, tool) => { const k = algo(job, tool); if (!(k in BIG)) { let s = 7; const a = Array.from({ length: 1000 }, (_, i) => [(s = (s * 1103 + 4721) % 65537) % 999 + 1, i]); if (job === "place") a.sort((p, q) => p[0] - q[0]); BIG[k] = DO[k](a, a[500][0], () => {})[1]; } return BIG[k]; };

  const HOW = {
    list: { e: "You use the plain row. Cards hang on numbered hooks, and no hook may stay empty in between.", c: `A plain ${c("list")}: its items sit side by side, without gaps. It can do every job, but not always fast.` },
    deque: { e: "You use a flag: it hangs at the first card of the row and shows who is next.", c: `A ${c("deque")} is made for adding and taking items at either end.` },
    heapq: { e: "You use the pyramid. Only one rule: no card may be slower than the two right below it. So the quickest is always on top.", c: `${c("heapq")} keeps a list as a <b>heap</b>: no parent is bigger than its children. Only ${c("heap[0]")} is sure to be in its place.` },
    Counter: { e: "You use the tally sheet: one line for each number, and one more mark each time it comes up.", c: `A ${c("Counter")} is a dict: each different item is a key, and its value says how often it came up.` },
    bisect: { e: "You halve the row: look at the card in the middle, and forget the half where the new card can't belong.", c: `${c("bisect_left")} searches between ${c("lo")} and ${c("hi")}, and looks only at the middle.` },
  };
  const body = (job, tool) => tool === "deque" ? R`    row, done = deque(nums), []
    while row:
        done.append(row.popleft())
    return done` : tool === "heapq" ? R`    heap, done = list(nums), []
    heapify(heap)
    while heap:
        done.append(heappop(heap))
    return done` : tool === "Counter" ? R`    tally = Counter(nums)
    return tally.most_common(1)[0][0]` : tool === "bisect" ? R`    return bisect_left(nums, x)` : job === "next" ? R`    row, done = list(nums), []
    while row:
        done.append(row.pop(0))
    return done` : job === "quick" ? R`    row, done = list(nums), []
    while row:
        card = min(row)
        row.remove(card)
        done.append(card)
    return done` : job === "common" ? R`    best, most = None, 0
    for card in nums:
        times = nums.count(card)
        if times > most:
            best, most = card, times
    return best` : R`    i = 0
    while i < len(nums) and nums[i] < x:
        i += 1
    return i`;
  const needsX = (job, tool) => tool === "bisect" || tool === "list" && job === "place";

  PLAY({
    id: "py.collections",
    name: { e: "Which tool fits which job?", c: "Counter, deque, heapq, bisect: who does what?" },
    story: ({ job }) => job === "place" ? { e: "A bike workshop. The cards say how many minutes a repair takes, from quick to slow. A new card needs its place.", c: `The numbers in ${c("nums")} are sorted, and ${c("x")} needs its place. The code really runs, and every look is counted.` }
      : { e: "A bike workshop. Each card is a bike that waits. The number says how many minutes the repair takes.", c: `The numbers are in ${c("nums")}. The code really runs, and every look at an item and every move is counted.` },
    aim: { e: "See why the same job can be little work or a lot, depending on the tool you choose.", c: "See why the same job can cost O(n²) or far less, depending on the container." },
    link: { e: "The tools are containers, each made for one job. The flag is a deque, the pyramid is heapq, the tally sheet is a Counter, and halving is bisect. The plain row is a list.", c: "A <code>list</code> can do every job, but not fast. A <code>deque</code> gives you the oldest item, <code>heapq</code> the smallest. <code>Counter</code> counts, <code>bisect</code> finds a place." },
    task: { e: "Find out if the tool gives the right answer, and how much work it needs.", c: "Find out if the container gives the right answer, and how much work it needs." },
    press: { e: "Press a tool to do the job with it. Press a card to make its repair a minute longer.", c: "Press a container to use it. Press a number to make it one bigger." },
    watch: ({ tool }) => tool === "Counter" ? { e: "The number of looks and moves above the tally sheet. How much does each card add to it?", c: `The number of looks and moves above ${c("tally")}. How much does each item add to it?` }
      : { e: "The number of looks and moves above the cards. How much does each card add to it?", c: "The number of looks and moves above the items. How much does each item add to it?" },
    got: ({ job, tool }) => tool === "list" ? job === "place" ? { e: "The plain row gets it right, but each look rules out only one card. So a row that is ten times as long can take ten times as many looks. The cards are in order, and that can save you most of the looks.", c: `A walk along the ${c("list")} gets it right, but each look rules out only one item: O(n). And ${c("nums")} is sorted. A search that makes better use of that needs only O(log n) looks.` }
        : { e: "The plain row gets it right, but each single card costs work with all the others. So twice as many cards mean about four times the work. A tool that is made for the job saves most of that.", c: `A plain ${c("list")} gets it right, but every round goes through the list once more: O(n²). Twice as many items mean about four times the work. A container that is made for the job saves most of it.` }
      : JOBS[job] === tool ? { e: "The tool that is made for the job gets it right, and the longer the row, the more work it saves. To find it, ask what you need again and again: the first, the quickest, how many, or where.", c: "The container that is made for the job gets it right, and the longer the list, the more work it saves. To find it, ask what you need again and again: the oldest, the smallest, how many, or where." }
      : { e: "A tool does the one thing it's made for, whatever job you have in mind. It doesn't complain, it just answers another question. So before you take one, ask what you need again and again.", c: "A container does what it's built for, whatever your function is called. You get no error, just the answer to another question. So ask first what you need again and again, then choose." },
    quiz: { q: { e: "New repairs come in all day, and you always do the quickest one next. What is the best way to keep the cards?", c: "New numbers arrive all the time, and in between you always need the smallest one next. What fits best?" },
      opts: [{ e: "In a pyramid, with the quickest on top", c: "heapq, with heappush and heappop" }, { e: "In a row that you sort once, in the morning", c: "A list that you sort once, at the start" }, { e: "In a row with a flag, first come, first served", c: "A deque, with append and popleft" }], a: 0,
      why: { e: "A new card goes into the pyramid with a few looks, and the quickest is on top again. A row that you sorted once doesn't stay in order when new cards come. And the flag shows the oldest card, not the quickest.", c: `${c("heappush")} and ${c("heappop")} cost O(log n) each, and ${c("heap[0]")} is always the smallest. A list that you sorted once doesn't stay sorted when new numbers come. A ${c("deque")} gives you the oldest one.` } },
    start: { job: "next", tool: "list", nums: [4, 2, 7, 2, 9, 5], x: 6 },
    inputs: [
      { k: "job", n: { e: "The job", c: "The job" }, t: "pick", opts: [["next", { e: "First come, first served", c: "in_order" }], ["quick", { e: "Quickest first", c: "quickest" }], ["common", { e: "Most common time", c: "most_common" }], ["place", { e: "Where does it fit?", c: "place" }]] },
      { k: "nums", n: { e: "Minutes on the cards", c: "The list nums" }, t: "list", max: 20 },
      { k: "x", n: { e: "New card to put in its place", c: "x, for place" }, t: "num", min: 1, max: 9, step: 1 },
    ],
    check: ({ nums, x }) => !Array.isArray(nums) || nums.length < 3 || nums.length > 7 || !nums.every(v => Number.isInteger(v) && v >= 1 && v <= 9) ? "Give three to seven whole numbers from 1 to 9." : Number.isInteger(x) && x >= 1 && x <= 9 ? "" : "The new card needs a whole number from 1 to 9.",
    fix(o, k) { if (k === "x" && o.job !== "place" && o.tool !== "bisect") o.job = "place"; return o; },
    turn: { inp: { job: "next", tool: "deque", nums: [3, 8, 1, 6, 2], x: 6 }, e: "The same job, but now with the flag. What has to move when a card goes out?", c: "The same job, but now with a <code>deque</code>. What has to move when an item goes out?" },
    tries: [
      { n: { e: "Quickest first, plain row", c: "Smallest first, list" }, inp: { job: "quick", tool: "list", nums: [4, 2, 7, 2, 9, 5], x: 6 } },
      { n: { e: "A tool that doesn't fit", c: "The wrong container" }, inp: { job: "next", tool: "heapq", nums: [4, 2, 7, 2, 9, 5], x: 6 } },
      { n: { e: "Where does a 6 go?", c: "Find the place for 6" }, inp: { job: "place", tool: "list", nums: [1, 2, 3, 5, 7, 8, 9], x: 6 } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { job: p(Object.keys(JOBS)), tool: p(TOOLS), nums: Array.from({ length: 3 + Math.floor(r() * 5) }, () => 1 + Math.floor(r() * 9)), x: 1 + Math.floor(r() * 9) }; },
    hint: { e: "Press a tool at the top of the picture to do the same job with it. Press a card to make its repair a minute longer (after 9 it starts again at 1).", c: "Press a container to swap it in. Press a number to make it one bigger (9 goes back to 1)." },
    code: ({ job, tool }) => `def ${FN[job]}(nums${needsX(job, tool) ? ", x" : ""}):\n` + body(job, tool),
    run({ job, tool, nums, x }, add) {
      const a = nums.map((v, i) => [v, i]); if (job === "place") a.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const n = a.length, vals = a.map(v => v[0]), s = { a, all: a.slice(), done: [], w: 0, on: [], ptr: {}, T: null, best: null, fresh: null, off: [], end: null, big: null };
      const wanted = plain(DO[JOBS[job]](a.slice(), x, () => {})[0]), given = plain(DO[algo(job, tool)](a.slice(), x, () => {})[0]);
      const right = tool === "list" || JOBS[job] === tool, same = JSON.stringify(wanted) === JSON.stringify(given), fits = right || same;
      const first = tool === "deque" || tool === "heapq" || tool === "list" && job !== "place" ? [2] : needsX(job, tool) && tool === "list" ? [2] : null;
      if (tool === "deque") s.ptr = { front: 0 };
      if (tool === "bisect") s.ptr = { lo: 0, hi: n };
      const jobE = { next: "The job: repair the bikes in the order they came.", quick: "The job: always repair the quickest one next.", common: "The job: find the time that comes up most often.", place: `The job: these cards are kept in order, from quick to slow. Find the place for a new ${x}.` }[job];
      const jobC = { next: `The job: hand out ${c("nums")} in order of arrival.`, quick: "The job: always hand out the smallest item next.", common: "The job: return the most common item.", place: `The job: ${c("nums")} is sorted. Find the first position where ${c("x")} = ${x} fits.` }[job];
      add(first, s, `${jobE} ${tool === "list" && (job === "common" || job === "place") ? "You use the plain row and go along it card by card." : HOW[tool].e}`, `${jobC} ${HOW[tool].c}`);
      let turn = 0;
      const askGives = () => { if (right || same) return null; const o = [WANT[job], WANT[GIVES[tool]], WANT[Object.keys(WANT).find(k => k !== job && k !== GIVES[tool])]], k = nums[0] % 3, opts = o.slice(k).concat(o.slice(0, k)); return { q: { e: `You use "${TE[tool]}" for this job. What will you get from it?`, c: `This function uses ${tool} for the job. What will it return?` }, opts, a: opts.indexOf(o[1]), why: { e: "A tool does the one thing it's made for. It doesn't know which job you have in mind.", c: "A container does what it's built for, whatever the function is called. Nothing warns you." } }; };
      const see = (what, d, done) => {
        turn++; s.w = d.w; let q = turn === 1 ? askGives() : null;
        if (what === "built") {
          s.on = [0]; s.built = true;
          if (!q && n > 3) q = { q: { e: "Now cards change places until the rule is true everywhere. The quickest is on top then. Where will the second quickest be?", c: "heapify makes a heap of it, with the smallest at heap[0]. Where can the second smallest be?" }, opts: [{ e: "It can be anywhere", c: "At any position" }, { e: "Right below the top", c: "At index 1 or 2" }, { e: "At the very bottom", c: "At the end of the list" }], a: 1, why: { e: "Only the top may be quicker than it. So it has to be one of the two cards right below the top.", c: "Its parent can't be bigger than it, and only heap[0] is that small. So its parent is heap[0]." } };
          add([3], s, `The cards are in the pyramid after ${d.w} ${d.w === 1 ? "look" : "looks"}. They <b>don't have to be sorted</b>: only the top must be right.`, `${c("heapify")} needed ${d.w} ${d.w === 1 ? "look" : "looks"}: O(n). A heap doesn't have to be sorted, but ${c("heap[0]")} is always the smallest.`, q); return;
        }
        if (what === "take") {
          const v = done[done.length - 1], left = a.length; s.done = done; s.on = []; s.fresh = v[1];
          if (tool === "deque") {
            s.ptr = left ? { front: n - left } : {};
            if (!q && turn === 2 && left) q = { q: { e: "The first card is gone. How many cards must move when the next one goes?", c: "popleft() has taken one item. How many items must move at the next popleft()?" }, opts: [{ e: "All the others", c: "All the others" }, { e: "None", c: "None" }, { e: "Half of them", c: "Half of them" }], a: 1, why: { e: "Only the flag goes one place on. The cards can hang where they are.", c: "The deque only notes where its front is now. That's why popleft() is O(1)." } };
            add([3, 4], s, turn === 1 ? `The flag shows who's first: the ${v[0]}. It goes out, and the flag now hangs at the next card.` : left ? turn === 2 ? `The ${v[0]} goes out: one move, however long the row is.` : `The ${v[0]} goes out, and again only the flag moves. ${d.w} moves so far.` : `The last card goes out. ${n} cards, ${d.w} moves.`, turn === 1 ? `${c("popleft()")} hands out the oldest item, ${v[0]}. ${left ? `The front is ${a[0][0]} now.` : ""}` : left ? turn === 2 ? `One move again. ${c("popleft()")} is O(1): the length doesn't matter.` : `${c("popleft()")} hands out ${v[0]}. ${d.w} moves so far, one for each item.` : `${c("row")} is empty. ${n} items took ${d.w} moves: O(n) for all of them together.`, q); return;
          }
          if (tool === "heapq") {
            s.on = left ? [0] : [];
            add([4, 5], s, left > 1 ? `The ${v[0]} on top goes out. ${d.stays ? `The last card, ${d.last}, comes to the top and stays there, because no card is quicker.` : `The last card, ${d.last}, helps to fill the gap, and the quickest of the cards below moves up.`} ${turn === 2 ? "Only one path from top to bottom is looked at, not every card." : `That took ${d.k} looks and moves.`}` : left ? `The ${v[0]} goes out, and one card is left. It's on top now.` : `The last card goes out. ${d.w} looks and moves in all.`, left > 1 ? `${c("heappop")} hands out ${v[0]} and repairs <b>one path</b> down the tree: ${d.k} looks and moves. That's O(log n).` : left ? `${v[0]} is out. One item is left, so there's nothing to compare.` : `${c("heap")} is empty after ${d.w} looks and moves. For n items: O(n log n).`, q); return;
          }
          if (job === "next") {
            if (turn === 1) q = { q: { e: `The first card, ${v[0]}, is taken off its hook. How many of the other cards have to move?`, c: `row.pop(0) takes the first of ${n} items. How many of the others have to move?` }, opts: [{ e: "None", c: "None" }, { e: "Only the next one", c: "Only the next one" }, { e: "Every one of them", c: "Every one of them" }], a: 2, why: { e: "No hook may stay empty. So each card goes one hook to the left.", c: "A list has no gaps, and index 0 must be the first item. So each item moves one place to the left." } };
            add([3, 4], s, left ? turn === 1 ? `The ${v[0]} goes out, and all ${left} others move one hook to the left. That's ${d.k} moves to get <b>one</b> card.` : `Again: the ${v[0]} goes out, and ${left === 1 ? "the last card moves" : `${left} cards move`}. ${d.w} moves so far.` : `The last card goes out. ${d.w} moves for ${n} cards.`, left ? turn === 1 ? `${c("pop(0)")} hands out ${v[0]}, then moves the other ${left} items: ${d.k} moves. It's O(n) for a single item.` : `${c("pop(0)")} again: one item out, ${left} moved. ${d.w} moves so far.` : `${c("row")} is empty after ${d.w} moves. The loop looks harmless, but it's O(n²).`, q); return;
          }
          add([3, 4, 5, 6], s, left ? `Look at every card to find the quickest: ${v[0]}. Take it out and close the gap. ${turn === 1 ? "Then you know nothing about the next one, so you start again." : `${d.w} looks and moves so far.`}` : `The last card goes out. ${d.w} looks and moves in all.`, left ? `${c("min(row)")} looks at all ${left + 1} items, and ${c("remove")} goes through the row again. ${turn === 1 ? "The next round starts from zero." : `${d.w} so far.`}` : `${c("row")} is empty after ${d.w} looks and moves: O(n²).`, q); return;
        }
        if (what === "look") {
          const v = a[d.i][0]; s.on = [d.i];
          if (tool === "Counter") {
            s.T = d.T;
            if (!q && turn === 2) q = { q: { e: "How often do you have to walk along the whole row to count everything?", c: "How often does Counter go through nums?" }, opts: [{ e: "Once for every card", c: "Once for each item" }, { e: "Once for each different number", c: "Once for each different item" }, { e: "Once", c: "Once" }], a: 2, why: { e: "Each card gets its mark as you walk past. You never need to come back to it.", c: "Each item adds 1 to its own count, and a dict finds that count right away." } };
            add(turn === 1 ? [2] : null, s, d.first ? `A ${v}: that's new, so it gets its own line with one mark.` : `Another ${v}: one more mark on its line. No need to look back along the row.`, d.first ? `${c(v)} is a new key, so its count starts at 1.` : `${c(`tally[${v}]`)} goes up by 1. No other item is looked at.`, q); return;
          }
          s.best = d.best;
          if (turn === 2 && n > 2) q = { q: { e: `The first card took ${n} looks. How many will the second one take?`, c: `The first nums.count() looked at ${n} items. How many will the second look at?` }, opts: [String(n), String(n - 1), "1"], a: 0, why: { e: "You start at the beginning again: every card is compared with the whole row.", c: "count() knows nothing about the last round. It goes through the whole list every time." } };
          add(d.better ? [3, 4, 5, 6] : [3, 4, 5], s, `How often is ${v} there? Walk along the whole row: ${d.t} ${d.t === 1 ? "time" : "times"}. ${d.better ? "That's the best so far." : v === d.best ? "But you counted this number before!" : `The ${d.best} stays in front.`} ${d.w} looks.`, `${c(`nums.count(${v})`)} is ${d.t}, and it looks at all ${n} items to find out. ${d.better ? `New best: ${v}.` : v === d.best ? "The same count as before, worked out again." : `${c("best")} stays ${d.best}.`} ${d.w} looks so far.`, q); return;
        }
        if (what === "best") { s.on = []; s.T = d.T; s.best = d.best; add([3], s, `Now look only at the tally sheet. ${d.T.filter(t => t[1] === Math.max(...d.T.map(y => y[1]))).length > 1 ? `Several lines have the most marks, so take the one that was written first: ${d.best}.` : `The ${d.best} has the most marks, and the cards aren't needed any more.`}`, `${c("most_common(1)")} gives a list with one pair (item, count). ${c("[0][0]")} takes the item: ${d.best}.${d.T.filter(t => t[1] === Math.max(...d.T.map(y => y[1]))).length > 1 ? " When counts are equal, the item seen first wins." : ""}`); return; }
        if (what === "walk") {
          s.on = [d.i]; s.ptr = { i: d.i }; s.off = Array.from({ length: d.i }, (_, i) => i);
          const v = a[d.i][0]; add(d.go ? [3, 4] : [3], s, d.go ? `${v} is quicker than ${x}, so the new card belongs further on. One card is ruled out.` : `${v} isn't quicker than ${x}. So the new card goes in here, right in front of it.`, d.go ? `${c(`${v} < ${x}`)}, so ${c("i")} goes up by 1. One look rules out only one item.` : `${v} isn't smaller than ${x}, so the loop stops at ${c(`i = ${d.i}`)}.`, q); return;
        }
        // halving
        s.on = [d.m]; s.ptr = { lo: d.L, mid: d.m, hi: d.H }; s.off = a.map((_, i) => i).filter(i => i < d.lo || i >= d.hi && i !== d.m);
        const v = a[d.m][0], cut = d.H - d.L - (d.hi - d.lo);
        if (!q && turn === 2 && job === "place") q = { q: { e: "One look has ruled out about half of the cards. How many looks would 1,000 cards take?", c: "Each look halves the range. How many looks do 1,000 items take?" }, opts: ["About 500", "About 100", "About 10"], a: 2, why: { e: "1,000, 500, 250, 125 and so on: after about ten halvings nothing is left to search.", c: "1,000 can be halved about 10 times. That's O(log n)." } };
        add(turn === 1 ? [2] : null, s, `The middle one is ${v}. ${d.right ? `The new ${x} is slower, so it belongs further right` : `The new ${x} isn't slower, so it goes in front of it`}. ${cut === 1 ? "One place is" : cut + " places are"} ruled out by one look.${job === "place" ? "" : " But this row isn't in order, so that's only a guess!"}`.replace(" But this row isn't in order, so that's only a guess!", vals.every((v, i) => !i || vals[i - 1] <= v) ? "" : " But this row isn't in order, so that's only a guess!"), `${c("mid")} is ${d.m}, and ${v} is ${d.right ? "" : "not "}smaller than ${x}. So ${d.right ? `${c("lo")} becomes ${d.lo}` : `${c("hi")} becomes ${d.hi}`}, and ${cut} of the positions ${cut === 1 ? "is" : "are"} out.`, q);
      };
      const work = DO[algo(job, tool)](a, x, see)[1];
      // the end
      const slow = tool === "list", B = big(job, "list"), T = big(job, JOBS[job]);
      if (job === "place" && right) s.ptr = { x: given }; s.on = []; s.fresh = null; s.w = work; s.end = { fits, right, given, wanted }; if (right) s.big = slow ? [B, T] : [T, B];
      const guess = Math.round(work / n * 100) * 10;
      const ask = slow && job !== "place" ? { q: { e: `${work} looks and moves for ${n} cards. How many for 1,000 cards?`, c: `${work} looks and moves for ${n} items. How many for 1,000 items?` }, opts: [`About ${num(guess)}`, `About ${num(Math.round(B / 1e5) * 1e5)}`, `About ${num(Math.round(B / 1e5) * 1e7)}`], a: 1, why: { e: "More cards to deal with, and each of them costs more as well. Both grow, so the work grows much faster than the row.", c: "n rounds, and each round goes through up to n items. Ten times as many items is about a hundred times the work." } }
        : tool === "deque" && right ? { q: { e: `${work} moves for ${n} cards. How many for 1,000 cards?`, c: `${work} moves for ${n} items. How many for 1,000 items?` }, opts: ["About 500,000", "1,000", "About 10"], a: 1, why: { e: "One move for each card, and nothing else has to move. Twice as many cards are twice the work, not more.", c: "popleft() is O(1), so n items cost n moves: O(n) for all of them together." } } : null;
      const say = v => Array.isArray(v) ? v.join(", ") : v, retE = Array.isArray(given) || !fits ? "" : job === "common" ? `The answer is ${given}. ` : `Its place is number ${given} (the first place is 0). `;
      const last = tool === "bisect" || tool === "Counter" ? null : tool === "heapq" ? [4, 6] : tool === "deque" || job === "next" ? [3, 5] : job === "quick" || job === "common" ? [3, 7] : given === n ? [3, 5] : [5];
      add(last, s, right ? slow ? `${retE}The answer is right, but look at the bars: another tool needs far less work for a long row.`.replace("The answer is right, but look", retE ? "That's right, but look" : "The answer is right, but look") : `${retE}This tool is made for the job, and the longer the row, the more it helps.` : same ? `The answer is right, but <b>only by luck</b>: with these cards both come out the same. With other cards this tool would get it wrong.` : `You wanted this: ${low(WANT[job].e)}. You got something else: ${low(WANT[GIVES[tool]].e)}. The tool isn't broken, it's made for another job.`,
        right ? slow ? `Returns ${c(Array.isArray(given) ? list(given) : given)}. It's correct, but ${{ next: "O(n²)", quick: "O(n²)", common: "O(n²)", place: "O(n)" }[job]}. Another container needs far less.` : `Returns ${c(Array.isArray(given) ? list(given) : given)}. ${{ next: `${c("popleft()")} is O(1), ${c("list.pop(0)")} is O(n).`, quick: `A pop costs O(log n) instead of O(n).`, common: "One walk, O(n), instead of one walk per item.", place: `O(log n), but only because ${c("nums")} is sorted.` }[job]}` : same ? `Returns the right ${c(Array.isArray(given) ? list(given) : given)}, <b>by luck</b>. ${c(tool)} still does its own thing, so with other numbers the answer can be wrong.` : `Returns ${c(Array.isArray(given) ? list(given) : given)}, but the right answer is ${c(Array.isArray(wanted) ? list(wanted) : wanted)}. No error, just wrong: ${c(tool)} answers a different question.`, ask);
      return given;
    },
    draw(s, { inp, code }) {
      const { job, tool, x } = inp, B = [], so = s.w && !s.end ? `. Looks and moves: ${s.w}` : "", TP = { list: "queue", deque: "flag", heapq: "pyramid", Counter: "tally", bisect: "scissors" };
      // the simple view: the tools and one picture, the one this step speaks of
      const main = !s.end ? tool === "Counter" && s.T ? "tally" : "row" : s.big ? "big" : Array.isArray(s.end.given) ? "done" : "v", tap = i => ({ tap: "n" + i, lbl: code ? "Make this number one bigger" : "Make this repair a minute longer" });
      B.push({ t: "cells", k: "tools", can: code ? "Press a container to use it" : "Press a tool to do the job with it", cap: code ? "Container for " + FN[job] : "Job: " + { next: "first come, first served", quick: "the quickest next", common: "the most common time", place: `the place for a new ${x}` }[job], items: TOOLS.map(t => ({ k: t, v: code ? t : TE[t], pic: code ? undefined : TP[t], cls: t === tool ? "on" : "", tap: "t" + t, lbl: "Use " + (code ? t : TE[t]) })) });
      if (tool === "heapq") {
        const P = [[180, 20], [96, 64], [264, 64], [54, 110], [138, 110], [222, 110], [306, 110]];
        if (s.a.length) B.push({ t: "graph", k: "row", can: code ? "Press a number to make it one bigger" : "Press a card: its repair takes longer", h: s.all.length > 3 ? 134 : 88, mw: 400, cap: s.built ? (code ? "heap, as a tree" : "The quickest is on top") + so : code ? "heap, drawn as a tree (not a heap yet)" : "The pyramid, not put right yet", alt: "Cards in a pyramid", nodes: s.a.map(([v, id], i) => ({ k: "c" + id, x: P[i][0], y: P[i][1], v, r: 16, cls: s.on.includes(i) ? "on" : "", ...tap(id) })), edges: s.a.slice(1).map((v, i) => ({ a: "c" + s.a[i >> 1][1], b: "c" + v[1] })) });
        else B.push({ t: "cells", k: "row", cap: (code ? "heap" : "The pyramid") + so, items: [], empty: code ? "[]" : "no cards left" });
      } else if (tool === "deque") B.push({ t: "cells", k: "row", can: code ? "Press a number to make it one bigger" : "Press a card: its repair takes longer", cap: (code ? "row (a deque)" : s.w ? "The row" : "The row, with a flag at the front") + so, items: s.all.map(([v, id], i) => i < s.done.length ? { v: "·", k: "g" + id, cls: "dim" } : { v, k: "c" + id, ...tap(id) }), ptr: s.ptr });
      else { const G = tool === "list" && (job === "next" || job === "quick"); B.push({ t: "cells", k: "row", can: code ? "Press a number to make it one bigger" : "Press a card: its repair takes longer", empty: code ? "[]" : "no cards left", idx: G || tool === "bisect" || job === "place", cap: (code ? (G ? "row (a list)" : needsX(job, tool) ? `nums, x = ${x}` : "nums") : tool === "bisect" ? `The row. New card: ${x}` : "The row of cards") + so, items: s.a.map(([v, id], i) => ({ v, k: "c" + id, cls: s.on.includes(i) ? "on" : s.off.includes(i) ? "dim" : "", ...tap(id) })), ptr: code || tool !== "bisect" && "i" in s.ptr ? (code ? s.ptr : { here: s.ptr.i }) : "x" in s.ptr ? { here: s.ptr.x } : "mid" in s.ptr ? { look: s.ptr.mid } : {} }); }
      if (tool === "Counter") { if (s.T) B.push({ t: "bars", k: "tally", cap: (code ? "tally" : "The tally sheet") + so, max: Math.max(3, ...s.T.map(t => t[1])), items: s.T.map(([v, k]) => ({ k: "t" + v, n: String(v), v: k, cls: s.best === v ? "ok" : "" })) }); }
      else if (tool === "deque" || tool === "heapq" || job === "next" && tool === "list" || job === "quick" && tool === "list") B.push({ t: "list", k: "done", kind: "plain", cap: code ? "done" : "Handed out, first one on the left", items: s.done.map(([v, id]) => ({ v, k: "c" + id, cls: id === s.fresh ? "on" : s.end ? (s.end.fits ? "ok" : "bad") : "" })), empty: code ? "[]" : "none yet" });
      const V = [[code ? "looks and moves" : "Looks and moves", s.w]];
      if (tool === "list" && job === "common" && s.best !== null) V.push([code ? "best" : "Best so far", s.best]);
      if (s.end && !Array.isArray(s.end.given)) V.push([code ? "returned" : "Answer", s.end.given, s.end.fits ? "ok" : "bad"]);
      if (s.end && !s.end.fits) V.push([code ? "expected" : "Wanted", Array.isArray(s.end.wanted) ? s.end.wanted.join(" ") : s.end.wanted, ""]);
      B.push({ t: "vars", k: "v", items: V });
      if (s.big) B.push({ t: "bars", k: "big", cap: code ? "Looks and moves for 1,000 items" : "The work for 1,000 cards: looks and moves", items: (tool === "list" ? [[code ? "list" : "Row", s.big[0], "on"], [code ? "best one" : "Best tool", s.big[1], ""]] : [[code ? tool : TE[tool], s.big[0], "on"], [code ? "list" : "Row", s.big[1], ""]]).map(([n, v, cls]) => ({ k: "b" + n, n, v, show: num(v), cls })) });
      return B.map(b => ({ ...b, more: b.k !== "tools" && b.k !== main }));
    },
    tap(k, s, inp) { if (k[0] === "t") inp.tool = k.slice(1); else { const i = +k.slice(1); inp.nums[i] = inp.nums[i] % 9 + 1; } return { inp }; },
    goals: [
      { n: { e: "Quickest first: find a tool that needs fewer than 50,000 looks and moves for 1,000 cards", c: "Do quickest with fewer than 50,000 looks and moves for 1,000 items" }, ok: x => x.end && x.inp.job === "quick" && !!x.s.big && x.s.big[0] < 50000, by: { inp: { job: "quick", tool: "heapq", nums: [4, 2, 7, 2, 9, 5], x: 6 } },
        hint: { e: "Which tool always has the quickest card ready, without putting all of them in order?", c: "Which container always has the smallest item ready, without sorting everything?" }, how: { e: "It uses the pyramid. The quickest card is always on top, and after each one only a single path is put right, not the whole row.", c: "It uses <code>heapq</code>. <code>heap[0]</code> is always the smallest, and each pop repairs one path only: O(log n) instead of O(n)." } },
      { n: { e: "A new card belongs at the very end of 6 or more cards. Find that out with at most 3 looks", c: "Find a place equal to len(nums), for 6 or more items, with at most 3 looks" }, ok: x => x.end && x.inp.job === "place" && x.inp.nums.length >= 6 && x.result === x.inp.nums.length && x.s.w <= 3, by: { inp: { job: "place", tool: "bisect", nums: [1, 2, 3, 5, 7, 8], x: 9 } },
        hint: { e: "Which tool rules out half of the cards with one look? And which new card belongs at the very end?", c: "Which search rules out half of the list with one look? And which x belongs at the very end?" }, how: { e: "A 9 is slower than all six cards, so it belongs at the end. \"Halve\" rules out about half of them with each look, so very few looks are enough.", c: "<code>x = 9</code> is bigger than all six items, so its place is 6. <code>bisect_left</code> halves the range with each look, so very few looks are enough." } },
      { n: { e: "First come, first served: change the cards so that even the pyramid gets it right", c: "Choose nums so that in_order is right even with heapq" }, ok: x => x.end && x.inp.job === "next" && x.inp.tool === "heapq" && x.s.end.fits && new Set(x.inp.nums).size > 2, by: { inp: { job: "next", tool: "heapq", nums: [1, 3, 5, 8], x: 6 } },
        hint: { e: "The pyramid always gives you the quickest first. When is that also the one that came first?", c: "A heap always gives you the smallest first. When is that also the oldest one?" }, how: { e: "The cards came from quick to slow. So the quickest is always the one that came first as well, and the pyramid gets it right by luck.", c: "<code>nums</code> is already sorted. So the smallest item is always the oldest one as well, and the heap gives the right order by luck." } },
    ],
    think: ["Ask what you need <b>again and again</b>: the oldest, the smallest, how many, or where. That one word points to the tool.", "Is a slow step hiding in the loop? <code>pop(0)</code>, <code>min()</code>, <code>count()</code> and <code>in</code> on a list all walk through it.", "Need the biggest first? <code>heappop</code> always gives the smallest, so push <code>-x</code>.", "Two more for the same box: <code>defaultdict(list)</code> to put things into groups, and <code>@cache</code> to remember answers you already worked out."],
    life: ["A printer that many people share prints in order of arrival: a queue.", "In an emergency room, the most urgent person goes first, not the one who came first.", "To find a name in a paper phone book you open it in the middle, not on page one.", "Counting votes: one line for each candidate, one mark for each paper."],
    map: [["The plain row on hooks", "A <code>list</code>"], ["The flag at the front", "<code>deque</code> and <code>popleft()</code>"], ["The pyramid with the quickest on top", "<code>heapq</code> and <code>heap[0]</code>"], ["The tally sheet", "<code>Counter</code>"], ["Halving a row that is in order", "<code>bisect_left</code>"], ["Looks and moves", "The cost: O(1), O(log n), O(n), O(n²)"]],
    limit: "Looks and moves show how the work grows. They aren't seconds: Python moves a whole block of a list very fast, so short lists are fine. The work to put the cards into the tool or in order is counted only for the pyramid and the tally sheet.",
    pre: "from collections import Counter, deque\nfrom heapq import heapify, heappop\nfrom bisect import bisect_left",
    py: ({ job, tool, nums, x }) => `${FN[job]}(${job === "place" ? `sorted(${list(nums)})` : list(nums)}${needsX(job, tool) ? ", " + x : ""})`,
  });
})();
// ==== py.recursion ====
// Recursion: people on a narrow path can only talk to the one behind them. Questions go back, answers come forward.
(() => {
  const N = ["Ana", "Ben", "Cho", "Dev", "Eli"], PIC = ["woman", "man", "woman", "man", "child"], MANY = 1200, list = L => "[" + L.join(", ") + "]", tc = L => `<code>total(${list(L)})</code>`;
  // unique answers, with the place of the right one
  const pick = (L, right) => { const o = [...new Set(L)]; return { opts: o.map(String), a: o.indexOf(right) }; };
  PLAY({
    id: "py.recursion",
    name: { e: "How do you count when you can only ask one person?", c: "total(nums): calls that wait for a smaller call" },
    story: { e: "Friends walk one behind the other. Each can only ask the person right behind. How many bottles are there in all?", c: "<code>total</code> adds up a list by calling itself on a shorter one, until the list is empty." },
    aim: { e: "See how a big job gets done when each one does only a small part of it.", c: "See how a function can call itself, and what makes the calls come to an end." },
    link: { e: "Each person is one call of the same function. Asking the person behind is a call with a smaller job. \"Nobody behind me: 0\" is the base case. All who wait are the call stack.", c: "Each call deals with one item and trusts the answer for the shorter list. The base case ends the calling. Until then, all the calls wait on the call stack." },
    task: ({ rule, crowd }) => rule !== "ok" ? { e: "Find out why nobody gets an answer.", c: "Find out why no call ever returns." }
      : crowd === "many" ? { e: "Find out if the first person still gets an answer when the line is very long.", c: "Find out if the first call still returns when the list is very long." }
      : { e: "Work out at each step who waits and who can answer.", c: "Work out at each step which calls wait and which one can return." },
    press: { e: "Press a person to give them one more bottle. After 9 it starts at 0 again.", c: "Press a number to make it one bigger. After 9 it starts at 0 again." },
    watch: { e: "The word under each person. Who waits, and when does somebody say a number for the first time?", c: "The calls in the table. Which ones wait, and when does one of them return for the first time?" },
    got: ({ rule, crowd }) => rule === "nobase" ? { e: "Somewhere the asking has to stop. Without a ready answer for \"nobody is behind me\", the question goes on for ever, and everyone who waits gets nothing.", c: "Without a base case, no call ever returns. The calls pile up until Python stops them with a <code>RecursionError</code>. So write first the case that can answer without another call." }
      : rule === "same" ? { e: "Every question has to be about a shorter line than the one before. Whoever asks the same thing again never comes closer to the end, where an answer is ready.", c: "A base case alone isn't enough: every call needs a smaller input, or it never gets there. <code>total(nums)</code> with the same list calls itself until Python raises a <code>RecursionError</code>." }
      : crowd === "many" ? { e: "The rule was right, but everyone who waits has to keep a number in mind, and only so many can wait at once. For a very long line, somebody has to walk along it and count.", c: "Each open call takes memory until it returns. The function is right, but Python stops at about 1,000 open calls by default. For a longer list, use a loop." }
      : { e: "Nobody counted the whole line. Each one asked about a shorter line, waited, and added only their own bottles. It works because the asking ends: with nobody behind, the answer is 0.", c: "Each call only adds <code>nums[0]</code> to the answer for a shorter list, and trusts that answer. The calls wait until the base case returns 0. Then they finish one by one, the newest first." },
    quiz: { q: { e: "The friends follow the full rule, and each one also shouts their own name once. The person at the end should be heard first. When does each one shout?", c: "You add <code>print(nums[0])</code> to the correct <code>total</code>. The last item of the list should be printed first. Where does the new line go?" },
      opts: [{ e: "Before asking the person behind", c: "Just before the line with the recursive call" }, { e: "After hearing the answer from behind", c: "Just after the line with the recursive call" }, { e: "At any time: the order is always the same", c: "Anywhere: the order is always the same" }], a: 1,
      why: { e: "The questions go from the front to the end, so a shout before asking is heard from the front first. The answers come from the end to the front, and the last person is the first to get one.", c: "What stands before the call runs on the way in: the first item comes first. What stands after it has to wait until the inner call returns, and the innermost call returns first: the last item comes first." } },
    start: { nums: [2, 0, 3, 1], rule: "ok", crowd: "few" },
    inputs: [
      { k: "nums", n: { e: "Bottles, front to back", c: "The list nums" }, t: "list", max: 14 },
      { k: "rule", n: { e: "The rule they follow", c: "Function" }, t: "pick", opts: [["ok", { e: "The full rule", c: "Correct" }], ["nobase", { e: "Nothing about \"nobody\"", c: "No base case" }], ["same", { e: "Ask yourself again", c: "Not smaller" }]] },
      { k: "crowd", n: { e: "How many people", c: "Length" }, t: "pick", opts: [["few", { e: "This group", c: "This list" }], ["many", { e: "1,200 people", c: "1,200 ones" }]] },
    ],
    check: ({ nums }) => !Array.isArray(nums) || !nums.length || nums.length > 5 || !nums.every(x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Give one to five whole numbers from 0 to 9." : "",
    fix(x, k) { if (k === "nums") x.crowd = "few"; if (k === "crowd" && x.crowd === "many") x.rule = "ok"; if (k === "rule" && x.rule !== "ok") x.crowd = "few"; return x; },
    turn: { inp: { nums: [2, 4, 1], rule: "ok", crowd: "few" }, e: "Three friends this time, and other bottles. Who can answer first, and what does Ana say in the end?", c: "A shorter list. Which call returns first, and what does the first call return in the end?" },
    tries: [
      { n: { e: "Ana walks alone", c: "One item" }, inp: { nums: [3], rule: "ok", crowd: "few" } },
      { n: { e: "Forget the rule for \"nobody\"", c: "Remove the base case" }, inp: { nums: [2, 0, 3], rule: "nobase", crowd: "few" } },
      { n: { e: "A very long line", c: "Very deep" }, inp: { nums: [2, 0, 3, 1], rule: "ok", crowd: "many" } },
    ],
    random(r) { const n = 1 + Math.floor(r() * 5), t = r(); return { nums: Array.from({ length: n }, () => Math.floor(r() * 6)), rule: t < .8 ? "ok" : t < .9 ? "nobase" : "same", crowd: t < .1 ? "many" : "few" }; },
    hint: { e: "Press a person to give them one more bottle. After 9 it starts at 0 again.", c: "Press a number to make it one bigger. After 9 it starts at 0 again." },
    code: ({ rule }) => R`def total(nums):
` + (rule === "nobase" ? "" : R`    if not nums:            # base case
        return 0
`) + (rule === "same" ? R`    rest = total(nums)      # not smaller!
` : R`    rest = total(nums[1:])  # smaller
`) + R`    return nums[0] + rest`,
    run({ nums, rule, crowd }, add) {
      const s = { rows: [], at: 0, msg: null, wait: 0, mode: "", bad: false }, n = nums.length, base = rule !== "nobase", L1 = base ? [2, 4] : 2, back = base ? 5 : 3;
      const row = (k, who, own, L, more) => s.rows.push({ k, who, own, L, rest: null, ans: null, ...more });
      const crash = (e, c, q) => { s.bad = true; s.msg = null; add(null, s, e, c, q); return "RecursionError"; };
      const deep = { k: "dots", gap: true };
      if (rule === "same") {
        s.mode = "same";
        row("0", "Ana", nums[0], nums); s.wait = 1; s.msg = [0, 0, "?", 1];
        add(L1, s, "Ana should turn around and ask. But this rule says: ask <b>yourself</b> how many there are from you to the end.", `<code>nums</code> isn't empty, so the base case doesn't fit. The next line calls ${tc(nums)}: the very same list again.`);
        row("1", "Ana", nums[0], nums); s.wait = 2; s.msg = [0, 0, "?", 2];
        add(L1, s, "Now Ana has two questions to answer, and they are the same one. Asking again brought Ana no closer to the end of the line.", "The second call has exactly the same work as the first. The base case is there, but no call ever gets closer to it.",
          { q: { e: "Ana has to ask Ana the same question. When will there be an answer?", c: `total(${list(nums)}) calls total(${list(nums)}). When does it reach the base case?` }, opts: [{ e: "At the second try", c: "In the second call" }, { e: "Never", c: "Never" }, { e: `After asking ${n} ${n === 1 ? "time" : "times"}`, c: `After ${n} ${n === 1 ? "call" : "calls"}` }], a: 1, why: { e: "To answer, Ana first needs the answer. Each question must be about a shorter line.", c: "The list never gets shorter, so not nums is never true. Each call must move towards the base case." } });
        s.rows.push(deep); row("z", "Ana", nums[0], nums); s.wait = 1000; s.msg = [0, 0, "?", 3];
        add(L1, s, "It goes on like this. Every question waits for the next one, and not one of them is ever answered.", "Every call waits for the next one, and each takes a little memory. Python allows about 1,000 calls inside each other.");
        return crash(n > 1 ? "After about 1,000 questions Ana gives up. The others were never asked, although each of them knows their own bottles." : "After about 1,000 questions Ana gives up. Nobody is behind Ana, so the answer from there would be 0. But Ana never turned around.", "<b>RecursionError</b>: maximum recursion depth exceeded. All waiting calls end without a result. The fix is <code>nums[1:]</code>.");
      }
      if (crowd === "many" && base) {
        s.mode = "many"; const name = i => "person " + i;
        for (let i = 1; i <= 3; i++) {
          row(String(i), name(i), 1, null, { left: MANY - i + 1 }); s.wait = i; s.at = i - 1; s.msg = [i - 1, i, "?", i];
          add(L1, s, i === 1 ? "1,200 people, and each has one bottle. The first one keeps 1 in mind, asks the next one and waits." : i === 2 ? "The second does the same. This line is one person shorter." : "So does the third. Each one asks and waits, and nobody has added anything yet.", i === 1 ? "A list of 1,200 ones. The first call needs <code>rest</code>, so it calls <code>total</code> on 1,199 items and waits." : `This call has ${(MANY - i + 1).toLocaleString("en")} items. It waits too, for a call with one item less.`);
        }
        s.rows.push(deep); row("z", "person 1,000 or so", 1, null, { left: "about 200" }); s.wait = 1000; s.at = 3; s.msg = [3, 4, "?", 9];
        add(L1, s, "About 1,000 people are now waiting at the same time. The question has still not reached the end.", "About 1,000 calls are open at the same time. None can finish before the ones after it.");
        return crash("Somebody gives up: too many are waiting at once. So nobody gets an answer, although every single person did the right thing.", "<b>RecursionError</b>. The function is right, but Python stops at about 1,000 calls inside each other. For lists this long, use a loop.",
          { q: { e: "The rule is right, and the line has an end. Do they get the total?", c: "The function is right, and the list has an end. What does Python return?" }, opts: [{ e: "Yes: 1,200 bottles", c: "1200" }, { e: "Yes, but only the first 1,000 are counted", c: "1000" }, { e: "No, too many have to wait at once", c: "Nothing: it stops with an error" }], a: 2, why: { e: "Every waiting person has to remember their number until the answer comes. There's a limit to how many can wait.", c: "Every waiting call takes memory, so Python has a limit: about 1,000 by default." } });
      }
      nums.forEach((v, i) => {
        const L = nums.slice(i), me = N[i], nx = N[i + 1], last = i === n - 1;
        row(String(i), me, v, L); s.at = i; s.wait = i + 1; s.msg = [i, i + 1, "?", "q" + i];
        const e = last ? `${me} ${i ? "is the last one, but follows the same rule" : "follows the rule, even alone"}: keep ${v} in mind, turn around and ask.` : i === 0 ? `Ana has ${v}, and can't see the others. So Ana keeps ${v} in mind, asks ${nx} "How many are there from you to the end?" and waits.` : i === 1 ? `For ${me} it's the same job with a shorter line. ${me} keeps ${v} in mind, asks ${nx} and waits.` : `${me} keeps ${v} in mind and asks ${nx}. Now ${i + 1} people are waiting, and nobody has added anything yet.`;
        const c = `${tc(L)} ${base ? "isn't the base case, so it" : ""} needs <code>rest</code> first. It calls ${tc(L.slice(1))} and <b>waits in the middle</b> of its own work.`;
        add(L1, s, e, c.replace("</code>  needs", "</code> needs"), i === 1 ? { q: { e: `Ana has asked ${me}. What does Ana do now?`, c: `total(${list(nums)}) has called total(${list(L)}). What happens to the first call?` }, opts: [{ e: "Walk on: that was all to do", c: "It's over" }, { e: "Turn around and count the others", c: "Its nums becomes the shorter list" }, { e: `Wait, and keep the ${nums[0]} in mind`, c: "It waits, and keeps its own nums" }], a: 2, why: { e: "Ana's answer needs a number from behind. Until it comes, there is nothing to add.", c: "Each call has its own names. The first one stops at this line until rest has a value." } } : null);
      });
      const L = N[n - 1];
      if (!base) {
        const q = { q: { e: `${L} turns around and sees nobody. The rule says nothing about that. What happens?`, c: "Now nums is [], and [][1:] is [] too. What happens?" }, opts: [{ e: `${L} says 0`, c: "total([]) returns 0" }, { e: "The question goes on without an end", c: "It calls total([]) again and again" }, { e: `Everyone gets an answer, only ${L} doesn't`, c: "It returns the sum so far" }], a: 1, why: { e: "People would think of it themselves. Here we do exactly what the rule says, and it always says: ask the next one.", c: "Nothing in the function says when to stop. Python doesn't guess it." } };
        s.mode = "nobase"; row("e0", "nobody", null, []); s.at = n; s.wait = n + 1; s.msg = [n, n, "?", "e0"];
        add(2, s, "The question is called out to the empty path. The rule always says \"ask the next one\", so it is asked again, behind nobody.", "<code>total([])</code> doesn't stop either. An empty list without its first item is still empty, so it calls <code>total([])</code> again.", q);
        s.rows.push(deep); row("z", "nobody", null, []); s.wait = 1000; s.msg = [n, n, "?", "e1"];
        add(2, s, "And again, and again. No number ever comes back, so nobody can start to add.", "The calls pile up, and each takes a little memory. Python allows about 1,000 calls inside each other.");
        return crash("After about 1,000 questions they give up. One small rule was missing: \"If nobody is behind you, the answer is 0.\"", "<b>RecursionError</b>: maximum recursion depth exceeded. Two lines were missing: <code>if not nums: return 0</code>.");
      }
      row("b", "nobody", null, [], { base: true, ans: 0 }); s.at = n; s.msg = [n, n - 1, "0", "a" + n];
      add([2, 3], s, `Nobody is behind ${L}. For that case the rule has a ready answer: <b>0</b>. Now the asking stops, and answers can come back.`, "The list is empty: that's the <b>base case</b>. It returns 0 at once, without another call.",
        { q: { e: `${L} asks, but nobody is there. Which number should ${L} get?`, c: "What should total([]) return?" }, ...pick([1, 0, "No number at all"], 0), why: { e: "Where nobody walks, there are no bottles. And with a 0 the adding can begin.", c: "The sum of no numbers is 0. Without a number here, no waiting call could ever finish." } });
      let sum = 0;
      for (let i = n - 1; i >= 0; i--) {
        const v = nums[i], rest = sum, r = s.rows[i]; sum += v; r.rest = rest; r.ans = sum; s.at = i; s.wait = i; s.msg = i ? [i, i - 1, String(sum), "a" + i] : null;
        const ask = i === n - 1 && n > 1 ? { q: { e: `The 0 has arrived. What happens now?`, c: "total([]) has returned 0. Which call goes on now?" }, opts: [{ e: "Ana asked first, so Ana adds up first", c: `The first one, total(${list(nums)})` }, { e: `${L} adds up and tells ${N[i - 1]}`, c: `The newest one that waits, total(${list(nums.slice(i))})` }, { e: "Everyone asks once more", c: "All of them at the same time" }], a: 1, why: { e: `Only ${L} has a number from behind. All the others are still waiting.`, c: "A result goes to the call that asked for it. The last one to wait is the first to finish, like a stack." } }
          : i === 0 && n > 2 ? (o => o.opts.length > 1 ? { q: { e: `${N[1]} says ${rest}, and Ana has ${v}. What is the answer for the whole group?`, c: `rest is ${rest} and nums[0] is ${v}. What does the first call return?` }, ...o, why: { e: `${N[1]}'s number already covers ${N[1]} and everybody behind. Ana only adds what Ana carries.`, c: "rest already covers the whole shorter list. This call only adds its own nums[0]." } } : null)(pick([rest, sum, v], sum)) : null;
        add(back, s, i === n - 1 ? `${N[i]} can finish now: ${v} + 0 = ${sum}. ${i ? `${N[i - 1]} hears it, and was waiting for exactly this.` : ""}`.trim() : i ? `${N[i]} still remembers ${v}, adds the ${rest} from behind and says ${sum} to ${N[i - 1]}.` : `Ana adds the ${v} to the ${rest} from behind. Ana never saw the end of the line, but the number is right.`,
          i === n - 1 ? `<code>rest</code> has a value at last, so this call goes on where it stopped: ${v} + 0. ${i ? `Its result becomes <code>rest</code> in the call before.` : ""}`.trim() : `This call goes on with its own <code>nums</code>: ${v} + ${rest} returns ${sum}.${i ? "" : " It was the first to start and is the last to finish."}`, ask);
      }
      s.msg = null; s.done = true;
      add(null, s, `${sum} ${sum === 1 ? "bottle" : "bottles"} in all. ${n > 1 ? "Going back, there were only questions. All the adding happened when the answers came forward." : "Even a line of one works, because \"nobody behind\" has an answer."} ${n > 1 ? "Each one added only their own." : ""}`.trim(), `${tc(nums)} returns ${sum}. It took ${n + 1} calls for ${n} ${n === 1 ? "item" : "items"}, all open at the same time at the deepest point: O(n) stack space.`);
      return sum;
    },
    draw(s, { inp, code }) {
      const { nums } = inp, n = nums.length, many = s.mode === "many", loop = s.mode === "same" || s.mode === "nobase", y = loop ? 78 : 30, nodes = [], edges = [];
      const says = i => { const r = s.rows[i]; return code ? undefined : s.bad ? "no answer" : !r ? "" : r.ans === null ? "waits" : "says " + r.ans; };   // under each person: what they do now
      const cls = i => s.bad ? "bad" : s.done ? "seen" : i === s.at ? "on" : s.rows[i] && s.rows[i].ans === null && i < s.at ? "wait" : s.rows[i] && s.rows[i].ans !== null ? "seen" : "";
      if (many) [0, 1, 2, 3, 4].forEach(i => { nodes.push({ k: "p" + i, x: 32 + 74 * i, y, ...(code || i === 3 ? {} : { pic: ["woman", "man", "child", "", "man"][i], pw: 36 }), v: i === 3 ? "…" : code ? 1 : ["1st", "2nd", "3rd", "", "1,200th"][i], sub: i === 3 ? "" : code ? "item " + (i < 3 ? i + 1 : "1,200") : i < 3 ? says(i) : undefined, cls: s.bad ? "bad" : i === s.at ? "on" : i < s.at ? "wait" : "" }); });
      else { const X = i => 30 + (n > 1 ? Math.min(75, 300 / n) : 90) * i;
        nums.forEach((v, i) => nodes.push({ k: "p" + i, x: X(i), y, ...(code ? { v, sub: `nums[${i}]` } : { pic: PIC[i], pw: 36, v: `${N[i]}: ${v}`, sub: s.mode === "same" && i ? "" : says(i) }), tap: "p" + i, lbl: `${code ? `nums[${i}] is ${v}` : `${N[i]} has ${v}`}: press for one more`, cls: s.mode === "same" ? (s.bad ? "bad" : i ? "" : "on") : cls(i) }));
        nodes.push({ k: "p" + n, x: X(n), y, v: code ? "[]" : "–", sub: code ? "empty" : "nobody", cls: s.bad && s.mode === "nobase" ? "bad" : s.at === n && s.mode !== "same" ? "on" : s.rows[n] && s.rows[n].ans === 0 ? "seen" : "dim" }); }
      for (let i = 0; i + 1 < nodes.length; i++) edges.push({ a: "p" + i, b: "p" + (i + 1), cls: s.msg && Math.min(s.msg[0], s.msg[1]) === i && s.msg[0] !== s.msg[1] ? "on" : "" });
      if (s.mode === "same") edges.push({ a: "p0", b: "p0", dir: true, v: s.wait > 2 ? "again…" : "?", cls: s.bad ? "bad" : "on" }); if (s.mode === "nobase") edges.push({ a: "p" + n, b: "p" + n, dir: true, v: s.wait > n + 1 ? "again…" : "?", cls: s.bad ? "bad" : "on" });
      const what = r => r.gap ? "…" : r.base ? (code ? "base case" : "ready answer") : r.own === null ? (code ? "? + ?" : "no rule") : `${r.own} + ${r.rest === null ? "?" : r.rest}`;
      const nm = r => r.gap ? "…" : !code ? r.who : r.left ? `${r.left.toLocaleString("en")} ones` : list(r.L);
      return [
        { t: "graph", h: y + (code ? 48 : 56), mw: 460, can: code ? "Press a number to make it one bigger" : "Press a person to add a bottle", cap: code ? "The list. ? is a call, a number is a result" : many ? "Everybody has one bottle" : "Ana walks in front. The number: their bottles", alt: "People in a line, each linked to the next", nodes, edges, msgs: s.msg && s.msg[0] !== s.msg[1] ? [{ k: s.msg[3], a: "p" + s.msg[0], b: "p" + s.msg[1], v: s.msg[2], cls: s.msg[2] === "?" ? "" : "ok" }] : [] },
        { t: "table", more: !code, cap: code ? `Calls, newest at the bottom (${s.wait === 1000 ? "about 1,000" : s.wait} waiting)` : `What each one has in mind (${s.wait === 1000 ? "about 1,000" : s.wait} waiting)`, cols: code ? ["nums", "adds", "returns"] : ["Who", "Adds up", "Says"],
          rows: s.rows.map((r, i) => ({ k: r.k, cells: [nm(r), what(r), r.gap ? "…" : s.bad ? (code ? "error" : "nothing") : r.ans === null ? "waits" : r.ans], cls: r.gap ? "" : s.bad ? "bad" : i === s.at && s.mode === "" && !s.done ? "on" : r.ans !== null ? "ok" : "seen" })) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.nums[i] = (inp.nums[i] + 1) % 10; return { inp }; },
    goals: [
      { n: { e: "Change the bottles so that Ben says 5 and Ana says 9", c: "Make the first call return 9 while its rest is 5" }, ok: x => x.end && x.result === 9 && x.inp.nums.length > 1 && x.inp.nums[0] === 4, by: { inp: { nums: [4, 2, 0, 3], rule: "ok", crowd: "few" } },
        hint: { e: "Ben's number covers Ben and everybody behind. How much does Ana have to add to it?", c: "rest covers everything after the first item. What must the first item add to it?" }, how: { e: "Ben, Cho and Dev have 5 together, so Ben says 5. Ana has 4 and adds only that: 9. Ana never has to know who has how many.", c: "<code>nums[1:]</code> adds up to 5, so <code>rest</code> is 5 in the first call. It only adds its own <code>nums[0]</code>, which is 4: 9." } },
      { n: { e: "Four or more people: let them all say the same number, but not 0", c: "Four or more items: every call but the base case returns the same number, not 0" }, ok: x => x.end && x.result > 0 && x.inp.nums.length > 3 && x.inp.nums.slice(0, -1).every(v => !v), by: { inp: { nums: [0, 0, 0, 3], rule: "ok", crowd: "few" } },
        hint: { e: "When does somebody pass on exactly the number they heard from behind?", c: "When does a call return exactly the number it got as rest?" }, how: { e: "Only Dev, the last one, has bottles: 3. Dev says 3, and everybody in front has 0 to add, so the same 3 goes all the way to Ana.", c: "Only the last item isn't 0. Its call returns 3, and every call before it adds 0, so they all return 3." } },
      { n: { e: "Everyone follows the full rule, and still nobody gets an answer", c: "Get a RecursionError from the correct function" }, ok: x => x.end && x.inp.rule === "ok" && x.result === "RecursionError", by: { inp: { nums: [2, 0, 3, 1], rule: "ok", crowd: "many" } },
        hint: { e: "Everyone who asks has to wait. What if very many have to wait at once?", c: "Every open call has to wait. What if the list is very long?" }, how: { e: "It makes the line 1,200 people long. The rule is right, but about 1,000 are waiting at once, and that's too many. So they give up.", c: "It uses a list of 1,200 ones. The function is right, but Python stops at about 1,000 calls inside each other, before the base case." } },
    ],
    think: ["Say in one sentence what the function returns: \"the sum of this list\". Then <b>trust it</b> for the shorter list, and only decide what to add.", "Write the <b>base case first</b>: which input is so small that you know the answer at once?", "Check that every call gets a <b>smaller</b> input. If it doesn't, the base case is never reached.", "For a plain list, a loop is simpler. Recursion pays off when things sit inside things of the same kind, and you can't know how deep."],
    life: ["The size of a folder on your computer: add up its files, and ask every folder inside for its size.", "Replies to replies to a comment: each reply is shown in the same way as the one above it.", "Unpacking after a move: a box holds things and smaller boxes. You open those in the same way."],
    map: [["One person who was asked", "One call of <code>total</code>"], ["The bottles they carry", "<code>nums[0]</code>"], ["The line behind them", "The shorter list <code>nums[1:]</code>"], ["The answer from behind", "<code>rest</code>"], ["\"Nobody is behind me: 0\"", "The base case <code>if not nums: return 0</code>"], ["Everyone who still waits", "The call stack"]],
    limit: "Friends could just shout, and nobody would ask an empty path for ever. Python does exactly what is written. Its limit of about 1,000 open calls is a setting, so the exact number can differ.",
    py: ({ nums, rule, crowd }) => `try:\n    RESULT = total(${crowd === "many" && rule === "ok" ? "[1] * 1200" : list(nums)})\nexcept RecursionError:\n    RESULT = "RecursionError"`,
  });
})();
// ==== py.classes ====
// Classes: one rule card for all, a jar for everyone. The same rule changes only the jar it is used on.
(() => {
  const NAMES = ["mia", "tom", "zoe"], cap = w => w[0].toUpperCase() + w.slice(1), IN = 10, OUT = 25, c = w => `<code>${w}</code>`;
  const list = L => "[" + L.join(", ") + "]", signs = L => L.length ? L.map(x => (x > 0 ? "+" : "−") + Math.abs(x)).join(" ") : "none";
  const pick = (L, right) => { const o = [...new Set(L)]; return { opts: o.map(String), a: o.indexOf(right) }; };
  const FIRST = { ok: ["d0", "d1", "w1", "w0"], noself: ["d0", "w1"], shared: ["d0", "d1", "w0"] };
  const plan = inp => inp.plan && inp.rule === "ok" ? ["d1", "w0", "w1"] : FIRST[inp.rule];   // what is done before the learner acts
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function make(s, i, add, inp) {
    const n = NAMES[i], N = cap(n), rule = inp.rule, given = i < 2, bal = given ? inp.bal[i] : 0;
    const ask = i === 1 && rule === "ok" && inp.bal[0] !== bal ? once(s, "make", { q: { e: `Now Tom gets a jar, made with the same card. It says ${bal}. What will Mia's jar say after that?`, c: `Next is tom = Account("Tom", ${bal}). It runs self.balance = ${bal}. What is mia.balance after that?` }, ...pick([bal, inp.bal[0], inp.bal[0] + bal], inp.bal[0]), why: { e: "\"This jar\" now means Tom's. Nobody touches the number on Mia's.", c: "This time self is the new object. mia is a different object with its own balance." } }) : null;
    s.objs.push({ n, bal: rule === "noself" ? null : bal, hist: [] });
    s.cur = i; s.meth = 0; s.res = ""; s.call = given ? `${n} = Account("${N}", ${bal})` : `${n} = Account("${N}")`;
    const E = rule === "noself" ? i ? `${N}'s jar is made in the same way: a name, but no number. The card has the fault, so every jar gets it.` : `${N} gets a jar with a name on it. But this card says to write the number <b>on a scrap of paper</b>, and that is thrown away when the jar is ready.` : given ? i ? `The same card, used again. Tom's jar gets its own name and its own number: ${bal}.` : `The card only holds the rules, so first we make a jar. Mia and ${bal} are written on <b>this jar</b>, not on the card.` : `Zoe's jar follows the same card. You gave no number, so ${rule === "shared" ? "it starts at 0. But the notes aren't Zoe's: they come from the one notebook" : "the card says: start at 0"}.`;
    const C = rule === "noself" ? i ? `The same again: ${c("balance")} was only a local name, so ${c(n)} has an ${c("owner")} and a ${c("history")}, but no ${c("balance")}.` : `${c("balance = balance")} only sets a local name inside ${c("__init__")}. It's gone when the method ends, and ${c(n)} has no ${c("balance")}.` : given ? i ? `${c("__init__")} runs again, and now ${c("self")} is the new object. What it stores on ${c("self")} belongs to ${c("tom")} alone.` : `Python makes an empty object and calls ${c("__init__")} with it as ${c("self")}. So ${c("self.balance = balance")} stores ${bal} on this object.` : `No balance was given, so the default ${c("balance=0")} is used. ${rule === "shared" ? `But ${c("zoe.history")} is the list in the class, and it already has items.` : `${c("self")} is the new object ${c("zoe")}.`}`;
    add(rule === "shared" ? [4, 5] : [3, 4, 5], s, E, C + (rule === "shared" && i < 2 ? ` It sets no ${c("history")}.` : ""), ask);
  }

  function use(s, key, add, inp) {
    if (key === "new") { s.out.push("made"); make(s, s.objs.length, add, inp); return; }
    const put = key[0] === "d", i = +key[1], o = s.objs[i], n = o.n, N = cap(n), other = s.objs[i ? 0 : 1], O = cap(other.n), rule = inp.rule, had = o.bal, amt = put ? IN : OUT, m = put ? "deposit" : "withdraw", shared = rule === "shared";
    s.cur = i; s.meth = put ? 1 : 2; s.call = `${n}.${m}(${amt})`; s.res = "";
    if (rule === "noself") {
      const q = once(s, "noself", { q: { e: `The rule says: ${put ? "make the number on this jar 10 higher" : "look at the number on this jar"}. What happens at ${N}'s jar?`, c: `${n}.${m}(${amt}) needs self.balance. What happens?` }, opts: [{ e: "The missing number counts as 0", c: "A missing balance counts as 0" }, { e: "The rule can't be followed", c: "An error" }, { e: `It says ${put ? inp.bal[i] + amt : inp.bal[i]} now`, c: `It uses the ${inp.bal[i]} from the start` }], a: 1, why: { e: "There is no number on this jar. The scrap of paper is long gone.", c: "The number was never stored on the object, and Python doesn't guess a value." } });
      s.res = "error"; s.out.push("AttributeError");
      add([put ? 7 : 10], s, `The rule wants the number on this jar, and there is none. ${put ? "So nobody can write a new one. The mistake was made earlier, when the jar was new." : "So nobody can say if there is enough. A different rule, and the same fault behind it."}`, `<b>AttributeError</b>: 'Account' object has no attribute 'balance'. The fault shows up here, but it's in ${c("__init__")}: it should say ${c("self.balance = balance")}.`, q); return;
    }
    if (!s.asked.includes("look")) {
      s.asked.push("look");
      add(null, s, `Now the rule "${put ? "Put in" : "Take out"}" at ${N}'s jar. The card only says "this jar", and right now that is <b>${N}'s</b>.`, `${c(s.call)} finds ${c(m)} in the class and calls it as ${c(`Account.${m}(${n}, ${amt})`)}. So inside the method, ${c("self")} is ${c(n)}.`);
    }
    if (!put && amt > had) {
      const q = other.bal >= amt || i === 1 ? once(s, "no", { q: { e: `${N} wants to take out ${amt}. ${N}'s jar says ${had}, ${O}'s says ${other.bal}. What happens?`, c: `Next: ${n}.withdraw(${amt}). ${n}.balance is ${had}, ${other.n}.balance is ${other.bal}. What happens?` }, opts: [{ e: `${N} gets the coins from ${O}'s jar`, c: `The rest is taken from ${other.n}` }, { e: `${N}'s jar goes down to ${had - amt}`.replace("-", "−"), c: `${n}.balance becomes ${had - amt}` }, { e: "The card says no", c: "It raises an error, and nothing changes" }], a: 2, why: { e: "The rule looks at this jar only, and there isn't enough in it. What others have doesn't count.", c: "The method compares amount with self.balance, and self is this one object. No other object is looked at." } }) : null;
      s.res = "no"; s.out.push("insufficient funds");
      add([10, 11], s, `The card says: first look at <b>this</b> jar. It has only ${had}, so the answer is no, and no number changes.`, `${c("amount > self.balance")} is ${c(`${amt} > ${had}`)}, so ${c("raise")} ends the method here. The object stays as it was. Whoever calls ${c("withdraw")}, this check always runs.`, q); return;
    }
    const now = had + (put ? amt : -amt), v = put ? amt : -amt, seen = shared ? s.shared.slice() : o.hist.slice();
    let q = null;
    if (i === 1 && put && !shared) q = once(s, "own", { q: { e: `${other.used ? "The same rule, now at Tom's jar: put in" : "Now Tom's jar gets"} ${amt}${other.used ? "" : " more"}. Mia's jar says ${other.bal}, Tom's says ${had}. What will Tom's say?`, c: `Next: tom.deposit(${amt}). mia.balance is ${other.bal}, tom.balance is ${had}. What will tom.balance be?` }, ...pick([other.bal + amt, now, amt], now), why: { e: "The rule starts from the number on this jar. What the card was used for before doesn't matter.", c: "self is tom now, so self.balance starts at tom's own value. The class remembers nothing about mia." } });
    if (i === 1 && put && shared && seen.length) q = once(s, "shared", { q: { e: `Mia already put in ${amt}. Now Tom does it for the first time. What will Tom's notes say?`, c: `mia.history is ${list(seen)}. After tom.deposit(${amt}), what is tom.history?` }, opts: [{ e: `Only Tom's own: ${signs([v])}`, c: list([v]) }, { e: "No notes at all", c: "[]" }, { e: `Mia's as well: ${signs(seen.concat(v))}`, c: list(seen.concat(v)) }], a: 2, why: { e: "There is only one notebook, and it hangs next to the card. Everybody writes in it.", c: "history was made once, in the class body. mia and tom have no list of their own, so both find that one." } });
    o.bal = now; (shared ? s.shared : o.hist).push(v); s.res = "ok"; s.out.push("ok"); o.used = true;
    add(put ? [7, 8] : [10, 12, 13], s, shared ? seen.length ? `${N}'s number is right: ${now}. But the notebook now has ${seen.length + 1} notes, and nobody can say whose they are.` : `${N}'s number is right: ${now}. But the note goes into the <b>one notebook on the wall</b>, as if it belonged to everybody.` : put ? `${N}'s number goes from ${had} to ${now}, and the note is stuck on the same jar. ${O}'s jar isn't touched.` : `${had} is enough. ${N}'s number goes down to ${now}. The check and the change belong to one rule, so nobody can forget the check.`,
      shared ? seen.length ? `${c("self.balance")} is ${c(n)}'s own. ${c("mia.history")} and ${c("tom.history")} are the very same list, and it now has ${seen.length + 1} items.` : `${c("self.balance")} is ${c(n)}'s own. But ${c("self.history")} isn't on the object, so Python finds the list in the class, and ${c("append")} changes it for all.` : put ? `${c(`self.balance += ${amt}`)} changes ${c(n)} from ${had} to ${now}. ${c(other.n)} has its own ${c("balance")} and ${c("history")}, so nothing happens there.` : `${c(`${amt} > ${had}`)} is false, so the method goes on: ${c("self.balance")} is now ${now}, and ${c(-amt)} is added to this object's ${c("history")}.`, q);
  }
  const outOf = s => [s.objs.map(o => [cap(o.n), o.bal, s.common ? s.shared : o.hist]), s.out];
  PLAY({
    id: "py.classes",
    name: { e: "One rule card, many jars", c: "One class, many objects: what is self?" },
    story: { e: "Mia and Tom save coins, each in their own jar. One card on the wall has the rules for every jar.", c: `${c("Account")} says what every account has and can do. Each object keeps its own data. ${c("self")} is the object in use.` },
    aim: { e: "See how one set of rules can serve many jars, and each jar still keeps its own number.", c: "See how many objects share one class, and how each still keeps its own data." },
    link: { e: "The rule card is the class, and every jar made with it is an object. A rule on the card is a method. \"This jar\" is self: the jar at which you use the rule.", c: "The class holds the methods once, and each object holds its own data. In <code>mia.deposit(10)</code>, <code>self</code> is <code>mia</code>, so only <code>mia</code> can change." },
    task: { e: "Work out at each step which jar changes, and which one doesn't.", c: "Work out at each call which object changes, and which one doesn't." },
    press: { e: "Press a 10 to put it in that jar, or a 25 to take it out.", c: "Press an amount to call that method on that object." },
    watch: ({ rule }) => rule === "noself" ? { e: "The row Coins. What does a new jar get, and at which step does that cause trouble?", c: "The row <code>balance</code>. What does a new object get, and which call has trouble with it?" }
      : rule === "shared" ? { e: "The row Notes. When one jar is used, whose notes change?", c: "The row <code>history</code>. When a method runs on one object, whose list changes?" }
        : { e: "The words \"this jar\" above the rule card. Whose jar do they mean this time?", c: "The box <code>self</code> below the table. Which object is it this time?" },
    got: ({ rule }) => rule === "noself" ? { e: "What was only on the scrap is gone once the jar is ready, and nobody notices it then. The trouble comes later, at a rule that needs the number. That rule is fine: the mistake is in the rule for new jars.", c: "Without <code>self.</code>, a value is gone when <code>__init__</code> ends, and Python doesn't complain. The error comes later, in a method that is correct. So look for the cause where the attribute should be set." }
      : rule === "shared" ? { e: "The coins stayed apart because each jar has its own number. The notes got mixed up because one notebook serves all. What belongs to one person has to be on that person's jar.", c: "<code>balance</code> is set on <code>self</code>, so each object has its own. <code>history</code> stands in the class body, so there is one list for all. What belongs to one object has to be set on <code>self</code>." }
        : { e: "The card never says \"Mia\" or \"Tom\", only \"this jar\". That's why one card is enough for any number of jars, and each jar still keeps its own number.", c: "The methods never name <code>mia</code> or <code>tom</code>. They say <code>self</code>: the object in front of the dot. So one class is enough for any number of objects, and each keeps its own data." },
    quiz: { q: { e: "The card gets a new rule: \"Give: take 10 out of this jar and put them in the jar you name.\" Tom wants to give Mia 10. What does he do?", c: "<code>Account</code> gets a method <code>give(self, other, amount)</code>. It takes the amount from <code>self</code> and adds it to <code>other</code>. Tom gives Mia 10. Which call is right?" },
      opts: [{ e: "Use it at Mia's jar and name Tom", c: "mia.give(tom, 10)" }, { e: "Use it at any jar: the card knows who gives", c: "give(tom, mia, 10)" }, { e: "Use it at Tom's jar and name Mia", c: "tom.give(mia, 10)" }], a: 2,
      why: { e: "\"This jar\" is the jar at which you use the rule, and here that jar loses coins. Used at Mia's jar, the same rule would take 10 from Mia and give them to Tom.", c: "The object in front of the dot becomes <code>self</code>, and here <code>self</code> loses the money. The brackets fill the rest: <code>other</code> and <code>amount</code>. Without an object and a dot, Python doesn't find <code>give</code>: it's in the class." } },
    start: { rule: "ok", bal: [20, 5] },
    inputs: [
      { k: "rule", n: { e: "The rule card", c: "The class" }, t: "pick", opts: [["ok", { e: "All good", c: "Correct" }], ["noself", { e: "Number on a scrap", c: "Forgets self." }], ["shared", { e: "One notebook", c: "Shared list" }]] },
      { k: "bal", n: { e: "First numbers, Mia and Tom", c: "First balances" }, t: "list", max: 8 },
    ],
    check: ({ bal }) => Array.isArray(bal) && bal.length === 2 && bal.every(x => Number.isInteger(x) && x >= 0 && x <= 90) ? "" : "Give two whole numbers from 0 to 90, one for Mia and one for Tom.",
    turn: { inp: { rule: "ok", bal: [30, 10], plan: 1 }, e: "Other numbers, and this time Tom begins. Which jar does each rule change?", c: "Other balances, and this time <code>tom</code> begins. Which object does each call change?" },
    tries: [
      { n: { e: "Number on a scrap of paper", c: "balance without self." }, inp: { rule: "noself", bal: [20, 5] } },
      { n: { e: "One notebook for everybody", c: "history in the class body" }, inp: { rule: "shared", bal: [20, 5] } },
    ],
    random(r) { const t = r(), n = () => Math.floor(r() * 9) * 5; return { rule: t < .6 ? "ok" : t < .8 ? "noself" : "shared", bal: [n(), n()] }; },
    hint: { e: "Press a 10 to put it in that jar, or a 25 to take it out. You can also change the rule card, and see what goes wrong.", c: "Press an amount to call the method on that object. Change the class to see two common mistakes." },
    code: ({ rule }) => "class Account:\n" + (rule === "shared" ? "    history = []            # in the class: only one!\n" : "") + R`    def __init__(self, owner, balance=0):
        self.owner = owner
` + (rule === "noself" ? "        balance = balance   # self. is missing!\n" : "        self.balance = balance\n") + (rule === "shared" ? "" : "        self.history = []\n") + R`    def deposit(self, amount):
        self.balance += amount
        self.history.append(amount)
    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(-amount)`,
    run(inp, add) {
      const s = { objs: [], cur: -1, meth: -1, call: "", res: "", shared: [], common: inp.rule === "shared", out: [], asked: [] };
      make(s, 0, add, inp); make(s, 1, add, inp);
      for (const k of plan(inp)) use(s, k, add, inp);
      const R0 = outOf(s); s.cur = -1; s.meth = -1; s.res = "";
      s.call = "none";
      add(null, s, inp.rule === "ok" ? "One card, two jars, and they never got mixed up: each rule changed only \"this jar\", the one it was used at." : inp.rule === "noself" ? "One fault on the card, and every jar made with it is broken. The number has to be written on <b>the jar</b>, then the other rules can find it." : "The numbers are fine, the notes are not. Everybody writes in one notebook, so nobody can say whose notes they are. Each jar needs its own.",
        inp.rule === "ok" ? `The methods exist once, in the class. The data exists once <b>per object</b>, and ${c("self")} says whose data it is.` : inp.rule === "noself" ? `Every object made by this class has the same fault. Inside a method, a name you set without ${c("self.")} is only a local variable.` : `The list in the class is one for all objects. The fix is ${c("self.history = []")} in ${c("__init__")}: a new list for each object.`);
      return R0;
    },
    act(s, key, add, inp, { skipped }) {
      let first = skipped;   // pressed in the middle: say that the rest was finished before this
      use(s, key, (l, st, e, c, q) => { add(l, st, first ? "The steps you skipped came first. " + e : e, first ? "The calls you skipped ran first. " + c : c, q); first = false; }, inp);
    },
    acts: s => s.objs.length < 3 ? [{ k: "new", n: { e: "New jar for Zoe", c: 'Account("Zoe")' }, ic: "plus", off: s.objs.length < 2 }] : [],
    draw(s, { inp, code }) {
      const N = s.cur < 0 ? "" : s.objs[s.cur].n, rule = inp.rule, ready = s.objs.length > 1;
      const V = [["call", s.call || "none yet"]]; if (N) V.push(["self", N, "on"]); if (s.res && s.res !== "ok") V.push(["raised", s.res === "no" ? "ValueError" : "AttributeError", "bad"]);
      if (rule === "shared") V.push(["in the class", list(s.shared), ""]);
      const M = [rule === "noself" ? "New: name on this jar, number on a scrap" : "New: name and number on this jar", "Put in: the number on this jar goes up", "Take out: only if this jar has enough"];
      const items = M.map((v, i) => ({ k: "m" + i, v, cls: i === s.meth ? (s.res === "no" || s.res === "error" ? "bad" : "on") : "" }));
      if (rule === "shared") items.push({ k: "wall", v: `The one notebook: ${signs(s.shared)}`, cls: "wait" });
      return [
        // the jars themselves: numbers, notes, and what can be done with each
        { t: "grid", k: "jars", can: code ? "Press an amount to call that method" : "Press a 10 to put in, a 25 to take out", cap: code ? "The objects, and the methods to call" : "The jars, and what you can do with them", cols: s.objs.map(o => code ? o.n : cap(o.n)), rows: (code ? ["balance", "history", "deposit", "withdraw"] : ["Coins", "Notes", "Put in", "Take out"]).slice(0, ready ? 4 : 2),
          cells: [s.objs.map((o, i) => ({ v: o.bal === null ? "none" : o.bal, pic: code || o.bal === null ? undefined : "jar", cls: o.bal === null ? "bad" : i === s.cur ? "on" : "" })),
            s.objs.map((o, i) => { const h = rule === "shared" ? s.shared : o.hist, w = h.length > 2 ? h.slice(-1) : h, d = h.length > 2 ? "… " : ""; return { v: code ? "[" + d + w.join(", ") + "]" : d + signs(w), cls: rule === "shared" && h.length && !o.used ? "bad" : i === s.cur && s.res === "ok" ? "seen" : "" }; })]
            .concat(!ready ? [] : ["d", "w"].map((m, r) => s.objs.map((o, i) => ({ v: r ? OUT : IN, tap: m + i, cls: i === s.cur && s.meth === r + 1 ? (s.res === "ok" ? "ok" : s.res ? "bad" : "on") : "", lbl: code ? `${o.n}.${r ? "withdraw" : "deposit"}(${r ? OUT : IN})` : r ? `Take ${OUT} out of ${cap(o.n)}'s jar` : `Put ${IN} in ${cap(o.n)}'s jar` })))) },
        code ? { t: "vars", cap: "The call, and who self is", items: V } : { t: "lines", prose: true, cap: `The rule card${N ? `. "This jar" is now ${cap(N)}'s` : " on the wall: one for all jars"}`, items },
        { t: "table", more: true, cap: code ? "The objects: each has its own data" : "All the notes", cols: code ? ["object", "balance", "history"] : ["Jar", "Coins", rule === "shared" ? "Notes (on the wall)" : "Notes"], rows: s.objs.map((o, i) => {
          const h = rule === "shared" ? s.shared : o.hist, w = h.length > 4 ? h.slice(-3) : h, more = h.length > 4 ? "… " : "";
          return { k: o.n, cells: [code ? o.n : cap(o.n), o.bal === null ? (code ? "missing" : "no number") : o.bal, code ? "[" + more + w.join(", ") + "]" : more + signs(w)], cls: i === s.cur ? "on" : o.bal === null || rule === "shared" && h.length && !o.used ? "bad" : "" }; }) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Empty both jars: Mia's and Tom's should say 0", c: "Bring mia.balance and tom.balance to exactly 0" }, ok: x => x.acts.length > 0 && x.s.objs[0].bal === 0 && x.s.objs[1].bal === 0, by: { inp: { rule: "ok", bal: [20, 5] }, acts: ["d0", "d0", "w0", "d1", "w1"] },
        hint: { e: "You can only take out 25 at a time. What must a jar say just before that?", c: "withdraw always takes 25. What must the balance be just before that?" }, how: { e: "Mia's jar says 5, so two times 10 make it 25. Tom's says 15, so 10 is enough. Then the rule \"Take out\" is used once at each jar.", c: "<code>mia</code> has 5 and needs two deposits, <code>tom</code> has 15 and needs one. At 25, one <code>withdraw(25)</code> on each object leaves 0." } },
      { n: { e: "Make a jar for Zoe, then bring all three jars to the same number", c: "Create zoe, then make all three balances equal" }, ok: x => x.s.objs.length === 3 && x.inp.rule !== "noself" && x.s.objs.every(o => o.bal === x.s.objs[0].bal && o.bal > 0), by: { inp: { rule: "ok", bal: [20, 5] }, acts: ["new", "d0", "d2", "d2", "d2", "w2", "d2"] },
        hint: { e: "A new jar starts at 0. Which number can all three jars reach with steps of 10 and 25?", c: "zoe starts at 0. Which number can all three reach with +10 and -25?" }, how: { e: "Mia and Tom both end at 15. Zoe's new jar starts at 0: four times 10 in, 25 out, and it says 15, too. Each rule changes one jar only.", c: "<code>mia</code> and <code>tom</code> both end at 15. <code>zoe</code> starts with the default 0: four deposits and one withdrawal make 40 - 25 = 15." } },
      { n: { e: "Find a rule card where Zoe's brand-new jar already has notes", c: "Make a brand-new zoe whose history isn't empty" }, ok: x => x.s.objs.length === 3 && x.inp.rule === "shared" && !x.s.objs[2].used && x.s.shared.length > 0, by: { inp: { rule: "shared", bal: [20, 5] }, acts: ["new"] },
        hint: { e: "Where must the notes hang, so that even a new jar finds some?", c: "Where must the list be stored, so that even a new object finds it?" }, how: { e: "It takes the card with one notebook for all. Mia and Tom have already written in it, so Zoe's new jar seems to have notes as well.", c: "It uses the class with <code>history = []</code> in the class body. That one list already has items, and <code>zoe.history</code> is the same list." } },
    ],
    think: ["Look for <b>data and the rules that change it</b>. If they always go together, make a class of them.", "In every method, ask \"on whose data?\" The answer is always <b>self</b>: the object in front of the dot.", "Each object needs its own? Set it on <code>self</code> in <code>__init__</code>. What stands in the class body is shared by all.", "Put the check inside the method. Then nobody who uses the object can forget it."],
    life: ["In a game, every player has their own points and lives, but jumping works the same for all.", "Each chat on your phone keeps its own name and messages. \"Mute\" is the same action everywhere, but it only mutes the chat you use it on.", "In a shop's program, every basket has its own items, and one set of rules works out the price."],
    map: [["The rule card", "The class <code>Account</code>"], ["One jar", "An object, such as <code>mia</code>"], ["Name, number and notes on a jar", "Attributes: <code>owner</code>, <code>balance</code>, <code>history</code>"], ["A rule on the card", "A method, such as <code>deposit</code>"], ["\"This jar\"", "<code>self</code>"], ["Making a jar", "<code>Account(\"Mia\", 20)</code> runs <code>__init__</code>"]],
    limit: "A person would notice a missing number and ask. A program stops with an error. And this small class still accepts a deposit of a negative amount: a real one checks that too.",
    py: (inp, acts) => { const all = plan(inp).concat(acts); return `v = {"mia": Account("Mia", ${inp.bal[0]}), "tom": Account("Tom", ${inp.bal[1]})}\nout = []\nfor k in ${JSON.stringify(all)}:\n    try:\n        if k == "new":\n            v["zoe"] = Account("Zoe")\n            out.append("made")\n            continue\n        a = v[["mia", "tom", "zoe"][int(k[1])]]\n        a.deposit(${IN}) if k[0] == "d" else a.withdraw(${OUT})\n        out.append("ok")\n    except ValueError as e:\n        out.append(str(e))\n    except AttributeError as e:\n        out.append("AttributeError")\nRESULT = [[[a.owner, getattr(a, "balance", None), a.history] for a in v.values()], out]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
