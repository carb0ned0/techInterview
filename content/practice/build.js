// Problem sets: three problems around one small program (a receipt, a cache, a saga…). Each one stands
// alone: its own title, description, examples and tests. When a problem uses a function or class that
// an earlier problem of the set asks for, that code is GIVEN: it runs before the learner's code, and the
// page lists it with what it does. full:true = write the whole thing yourself, nothing is given.
// SER(set id, {c: lesson, tp: topic}, [problem, problem, ...])
var SER = (set, base, items) => {
  let given = "", tests = [], setup;
  const before = [];                                             // {id, names it defines}
  items.forEach(q => {
    const own = q.T.filter(t => !tests.some(x => x[0] === t[0]));   // some files repeat the earlier tests
    const o = Object.assign({ pr: 2 }, base, q, { set });
    o.T = q.full ? own.concat(tests) : own;                       // a rewrite must still do what the simpler version did
    if (q.setup != null) setup = q.setup; if (setup != null) o.setup = setup;
    if (!q.full && given) {
      o.given = given;
      const mine = defs(q.st || ""), text = [q.p, q.sol].concat(o.T.map(t => t[0])).join("\n");
      o.gv = before.map(b => [b.id, b.names.filter(n => !mine.includes(n) && new RegExp("\\b" + n + "\\b").test(text))]).filter(x => x[1].length);
    }
    delete o.full; delete o.sn; P(o);
    before.push({ id: q.id, names: defs(q.sol) });
    given = q.full || !given ? q.sol : given.replace(/\s+$/, "") + "\n\n" + q.sol; tests = own.concat(tests);
  });
};
var defs = src => [...src.matchAll(/^(?:def|class)\s+(\w+)|^([A-Z][A-Z_]+)\s*=/gm)].map(m => m[1] || m[2]);
// PX(id, {...}): add fields (3-level hints hz, constraints cons, example explanations xp) to a problem defined in an earlier file.
var PX = (id, o) => { const p = PB.find(x => x.id === id); if (p) Object.assign(p, o); };
// CNS(text): constraints for many problems, one "id: limit | limit" per line (content/practice/cons-*.js).
var CNS = text => text.trim().split("\n").forEach(l => { const i = l.indexOf(": "), p = PB.find(x => x.id === l.slice(0, i)); if (p) p.cons = l.slice(i + 2).split(" | ").map(x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;")); else CNS.bad.push(l.slice(0, i)); });
CNS.bad = [];
// TX(id, [call, expected], ...): add test cases to a problem defined in an earlier file.
var TX = (id, ...t) => { const p = PB.find(x => x.id === id); if (p) p.T = p.T.concat(t); };
