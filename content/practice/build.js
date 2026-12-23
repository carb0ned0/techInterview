// Build-ups: one bigger program written in 3–4 parts. Each part adds a piece; its tests keep every
// earlier part's tests, and its reference solution is the earlier code plus the new piece (or, with
// full:true, a complete rewrite). Part 2 onwards starts from your own code for the previous part.
// SER(series id, {c: lesson, tp: topic, sn: what you build}, [part, part, ...])
var SER = (ser, base, parts) => {
  let T = [], sol = "", setup;
  parts.forEach((q, i) => {
    const own = q.T.filter(t => !T.some(x => x[0] === t[0]));   // some files repeat the earlier parts' tests
    const o = Object.assign({ pr: 2 }, base, q, { ser, pt: i + 1, nown: own.length });
    o.T = own.concat(T); T = o.T.slice();   // its own tests first, so its examples are its own
    sol = q.full || !sol ? q.sol : sol.replace(/\s+$/, "") + "\n\n" + q.sol; o.sol = sol;
    if (q.setup != null) setup = q.setup; if (setup != null) o.setup = setup;
    delete o.full; P(o);
  });
};
// PX(id, {...}): add fields (3-level hints hz, constraints cons) to a problem defined in an earlier file.
var PX = (id, o) => { const p = PB.find(x => x.id === id); if (p) Object.assign(p, o); };
