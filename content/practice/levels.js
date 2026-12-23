// Practice levels: which problems each lesson has, in which order, and what else each one uses.
// LVL(lesson, level 1, level 2, level 3, level 4)
//   1 Learn the tool   only this lesson's idea; the lesson's exercise comes first
//   2 Use it           the same idea in a new situation
//   3 Combine it       this lesson plus earlier ones
//   4 Master it        unusual uses, few clues (a bonus)
// Each level is a list of problem ids in order. "id+lesson+lesson" also uses those earlier lessons;
// "~0" is the lesson's first written task. A problem belongs to the lesson that lists it here.
// tools/draft_levels.py drafts a line for new problems; check it by hand before adding it.
var LEVELS = {};
var LVL = (id, ...lv) => { LEVELS[id] = lv.map(s => s.split(" ").filter(Boolean).map(x => { const [k, ...also] = x.split("+"); return { k, also }; })); };


// ---------- 1. How to solve and explain a problem ----------
LVL("method.framework", "xa1 bme-framework-1", "bme-framework-2 lm1", "bme-framework-3 ~0", "lm2");
LVL("method.thinkaloud", "xa2 bme-thinkaloud-1 bme-thinkaloud-2 zm1", "bme-thinkaloud-3 zm2", "~0", "lm3");
LVL("method.bigo", "xa3 bme-bigo-1 bme-bigo-2", "bme-bigo-3", "~0", "lm4");
LVL("method.process", "xa6 zm7", "bme-process-1 bme-process-2 zm6 lm7", "bme-process-3 ~0", "lm8");
LVL("method.learn", "xa8 bme-learn-1 bme-learn-2", "zm11 zm10 bme-learn-3 lm10", "~0", "lm11");
LVL("method.stuck", "xa4 bme-stuck-1", "zm3 zm4 bme-stuck-2 bme-stuck-3", "~0", "lm5");
LVL("method.testing", "xa5 me1 bme-testing-1 bme-testing-2", "zm5 bme-testing-3", "", "lm6");
LVL("method.edgecases", "xa10 bme-edgecases-1 bme-edgecases-2 zm14", "me2 lm13", "bme-edgecases-3", "lm14");
LVL("method.rubric", "xa7 bme-rubric-1 bme-rubric-2 zm8", "zm9", "bme-rubric-3 ~0", "lm9");
LVL("method.mock", "xa11 lm15", "zm15 zm16 bme-mock-1", "bme-mock-2 bme-mock-3 ~0", "lm16");
LVL("method.recognise", "xa9 zm12 bme-recognise-1", "bme-recognise-2 zm13", "bme-recognise-3 ~0", "lm12");

// ---------- 2. Python from zero ----------
LVL("py.start", "xa12 py1 bpy-start-1", "bpy-start-2 py2 lp1", "bpy-start-3", "lp2");
LVL("py.vars", "xa13 py3 bpy-vars-1", "bpy-vars-2 py4 lp3 bpy-vars-3", "", "lp4");
LVL("py.control", "xa14 py6 bpy-control-1", "bpy-control-2 py5 w6 lp5", "bpy-control-3", "lp6");
LVL("py.loops", "xa15 lw6 bpy-loops-1 lw2 lw3 w2", "lw1 lw5 py8 bpy-loops-2 w11 w9 py7 lp7 lw7 bpy-loops-3", "", "lp8");
LVL("py.functions", "xa16 py10 bpy-functions-1", "py9", "bpy-functions-2 bpy-functions-3", "lp9");
LVL("py.lists", "xa17 py12 bpy-lists-1 bpy-lists-2", "py11 lw4 lw9 w10 lp10 lw8 bpy-lists-3", "", "lp11");
LVL("py.dicts", "xa18 py14 w4 pc1 pc7", "py13 bpy-dicts-1 pc3 pc6 pc12", "bpy-dicts-2 bpy-dicts-3", "lp12");
LVL("py.strings", "xa19 py15 w3 bpy-strings-1", "bpy-strings-2 pc10 w1 pc5 py16", "bpy-strings-3", "lp13");
LVL("py.comprehension", "xa20 py17 py19 w5", "lp14 py18+py.strings bpy-comprehension-1+py.dicts bpy-comprehension-2+py.dicts", "bpy-comprehension-3+py.dicts", "lp15");
LVL("py.errors", "xa21 py20", "py21 bpy-errors-1+py.strings bpy-errors-2", "bpy-errors-3", "lp16+py.comprehension+py.strings");
LVL("py.files", "xa26 bpy-files-1 py30 pc11", "", "py31+py.dicts bpy-files-2+py.errors+py.dicts bpy-files-3+py.dicts", "lp22+py.errors+py.dicts");
LVL("py.modules", "xa22 py22 bpy-modules-1 bpy-modules-2", "lp17 py23+py.strings", "bpy-modules-3", "lp18+py.comprehension");
LVL("py.venv", "xa27 bpy-venv-1 bpy-venv-2 lp23", "py32 zm20", "bpy-venv-3", "lp24+py.dicts");
LVL("py.sorting", "xa23 py24 bpy-sorting-1 so3", "", "bpy-sorting-2 bpy-sorting-3 py25+py.strings", "lp19+py.strings");
LVL("py.collections", "xa24 bpy-collections-1", "bpy-collections-2 bpy-collections-3 lp20 py27+py.sorting", "pc2+py.sorting+py.strings", "py26");
LVL("py.recursion", "xa25 w8 py28", "bpy-recursion-1 w7 bpy-recursion-2+py.comprehension py29+py.comprehension", "bpy-recursion-3+py.dicts pc4+py.dicts", "lp21+py.sorting");
LVL("py.classes", "xa28", "py33+py.dicts py34+py.errors bpy-classes-1+py.errors", "lp25+py.errors bpy-classes-2+py.errors bpy-classes-3", "lp26");

// ---------- 3. Tools of the trade ----------
LVL("swe.cli", "xi1", "ni1+py.strings", "zf1+py.sorting+py.dicts en16+py.sorting+py.comprehension+py.strings ~0", "ni2+py.errors+py.dicts+py.strings");
LVL("swe.git", "xi2", "zf2 ni3+py.sorting+py.dicts+py.comprehension", "en17+py.classes+py.dicts ~0", "ni4+py.dicts+py.comprehension");
LVL("swe.vscode", "xi13", "zf15+py.sorting+py.dicts+py.comprehension", "zf14+py.files+py.strings ~0", "ni20+py.sorting+py.dicts+py.comprehension");
LVL("swe.clean", "xi4", "zf4+py.errors+py.dicts+py.comprehension", "en19+py.dicts+py.comprehension", "ni7+py.sorting+py.comprehension");
LVL("swe.testing", "xi5", "zf5 ni8+py.classes", "en20+py.dicts+py.comprehension ~0", "ni9+py.errors+py.dicts+py.comprehension");
LVL("swe.debug", "xi7", "zf7+py.dicts+py.comprehension+py.strings", "en22+py.comprehension ~0", "ni11+py.comprehension");
LVL("swe.agile", "xi11 zf12", "en25", "ni16+py.classes+py.errors+py.dicts", "ni17+py.errors+py.sorting+py.comprehension");

// ---------- 4. Core patterns ----------
LVL("dsa.arrays", "xb12 a5 a7", "bdsa-arrays-1 bdsa-arrays-2 a8 a9", "bdsa-arrays-3", "la6");
LVL("dsa.hashing", "xb13 h3 a4 lx1 bdsa-hashing-1 la1", "h5 la2 h1 h2 a6 la3 a10 a3 bdsa-hashing-2+py.sorting h7+py.collections h4+py.collections+py.sorting", "bdsa-hashing-3 a1+py.collections h6+py.collections+py.sorting", "lx18");
LVL("dsa.strings", "xb14 ls4 st12 ls2 st9 bdsa-strings-1", "st10 st2 ls1 st5 st1 bdsa-strings-2 st4 ls3 st6 st11 st7 ls5 ls6 st8 st3+dsa.hashing st13+dsa.hashing+py.collections", "bdsa-strings-3+py.sorting st14+py.sorting", "lx19");
LVL("dsa.two", "xb15 lt4 t3 t2 t10", "t4 t9 lt1 bdsa-two-1 bdsa-two-2 t1 t8 lt2 lt7 t6+py.sorting lt3+py.sorting", "t5+py.sorting lt5+py.sorting t7+py.sorting bdsa-two-3+py.sorting", "lx20");
LVL("dsa.window", "xb16 lsw3 bdsa-window-1 r1", "lsw1 sw1 lsw2 r3 lsw5 r2 bdsa-window-2 bdsa-window-3 r4 sw2 sw3 sw6 lsw4", "sw4+py.collections sw5+py.collections", "lsw6 lsw7+py.collections");
LVL("dsa.prefix", "xb17 la4 bdsa-prefix-1 bdsa-prefix-2", "la7 a2", "bdsa-prefix-3+dsa.hashing la5+dsa.hashing", "lx21+dsa.hashing");
LVL("dsa.stack", "xb18 s1 lk1 lk2", "s3 bdsa-stack-1 sk7 s2 sk4 sk2 sk5 lk5 s4+py.classes", "bdsa-stack-2 bdsa-stack-3", "lx22");
LVL("dsa.queue", "xb20 bdsa-queue-1 lk6", "bdsa-queue-2 pc8+py.classes sk6+py.classes", "lk7+dsa.hashing pc9+py.classes oc6+py.classes+py.collections", "bdsa-queue-3 lx23+dsa.prefix");
LVL("dsa.ll", "xb21 ll1 ll4 bdsa-ll-1", "ll14 bdsa-ll-2 ll3 ll7 ll9 ll2 ll5 ll10 ll8 ll12 ll11 ll13", "ll6 bdsa-ll-3", "lx24");
LVL("dsa.recursion", "xb22 bdsa-recursion-1 bdsa-recursion-2 zm17", "bt1", "bdsa-recursion-3+py.sorting", "lx25+py.sorting");
LVL("dsa.sort", "xb23 bdsa-sort-1 lx2", "so1", "bdsa-sort-2+dsa.recursion bdsa-sort-3+py.sorting so4+dsa.recursion so2+dsa.recursion", "lx26+py.sorting");
LVL("dsa.bsearch", "xb24 bs1 bdsa-bsearch-1", "bdsa-bsearch-2 bs6 bs2 bs9 bs5 bs8 bs11 bs7 bdsa-bsearch-3 bs3 bs4 bs10", "bs12+dsa.hashing+py.classes+py.collections", "bs13+py.sorting");

// ---------- 5. Python in depth ----------
LVL("pydeep.names", "xpd1 bpd-names-1 lpd1", "zp1", "pd1+dsa.recursion bpd-names-2+dsa.recursion bpd-names-3", "lpd2+dsa.recursion");
LVL("pydeep.oop", "xpd2", "bpd-oop-1 pd2", "bpd-oop-2 bpd-oop-3 zp2", "lpd3");
LVL("pydeep.dunder", "xpd3", "lpd4 bpd-dunder-1", "pd3 zp3 bpd-dunder-2 bpd-dunder-3", "lpd5");
LVL("pydeep.decorators", "xpd4 bpd-decorators-1 lpd6", "pd4 pd5", "bpd-decorators-2 bpd-decorators-3", "lpd7");
LVL("pydeep.generators", "xpd5 pd6 bpd-generators-1", "pd7", "bpd-generators-2 bpd-generators-3", "lpd8+dsa.queue");
LVL("pydeep.context", "xpd6 lpd9", "bpd-context-1 pd8 zp4", "bpd-context-2 bpd-context-3", "lpd10");
LVL("pydeep.gil", "xpd7 bpd-gil-1 pd9", "zp5 lpd11", "bpd-gil-2 bpd-gil-3", "lpd12+dsa.queue");
LVL("pydeep.threads", "xpd8", "lpd13 pd10 bpd-threads-1+dsa.queue bpd-threads-2", "zp6+dsa.hashing bpd-threads-3+dsa.recursion+dsa.hashing", "lpd14+dsa.recursion");
LVL("pydeep.async", "xpd9 lpd15", "zp7 bpd-async-1+pydeep.generators", "bpd-async-2 bpd-async-3", "pd11+dsa.queue");
LVL("pydeep.typing", "xpd10 bpd-typing-1", "pd12", "bpd-typing-2 bpd-typing-3 lpd16+dsa.hashing", "zp8+dsa.recursion");
LVL("pydeep.pytest", "xpd11 bpd-pytest-1", "zp9 pd13 bpd-pytest-2", "bpd-pytest-3", "lpd17");
LVL("pydeep.memory", "xpd12", "bpd-memory-1 pd14 lpd18+dsa.stack", "bpd-memory-2 zp10+dsa.stack bpd-memory-3+dsa.stack", "lpd19");
LVL("pydeep.bytecode", "xpd13 lpd20 bpd-bytecode-1", "pd15 bpd-bytecode-2", "bpd-bytecode-3 zp11+dsa.hashing", "lpd21+dsa.recursion");

// ---------- 6. Trees, graphs, heaps and dynamic programming ----------
LVL("dsa.monostack", "xb19 lk3 bdsa-monostack-1", "sk3 bdsa-monostack-2 lk4 sk1", "", "lk8 bdsa-monostack-3 lt6");
LVL("dsa.tree", "xb25 tr1 tr2 bdsa-tree-1 tr3", "tr7 tr4 tr13 tr6 tr8 bdsa-tree-2+dsa.queue", "bdsa-tree-3 tr12+dsa.queue tr5+dsa.queue", "lx27");
LVL("dsa.bst", "xb26 tr14 bdsa-bst-1 bdsa-bst-2", "tr9 tr15 tr10", "tr11+dsa.stack bdsa-bst-3+dsa.stack", "lx28");
LVL("dsa.heap", "xb27 bdsa-heap-1 hp3", "hp4 hp12 hp8 hp1 hp10 hp11 bdsa-heap-2 hp2 hp9", "hp7+dsa.sort bdsa-heap-3+dsa.sort", "hp5+dsa.sort");
LVL("dsa.graph", "xb28 g2", "bdsa-graph-1+dsa.sort g9+dsa.hashing bdsa-graph-2+dsa.hashing+dsa.sort", "bdsa-graph-3+dsa.hashing g8+dsa.hashing", "lx29+dsa.recursion+dsa.sort");
LVL("dsa.topo", "xb29 lx3 bdsa-topo-1", "g5 g6", "bdsa-topo-2+dsa.heap bdsa-topo-3", "lx30+dsa.recursion");
LVL("dsa.back", "xb33 bt8", "bt6 bt2 bt7 bt5 bt4 bt11 bt13 bdsa-back-1+dsa.hashing+dsa.sort bdsa-back-2", "bt9+dsa.sort bt3+dsa.hashing bdsa-back-3+dsa.hashing bt10+dsa.sort", "bt12+dsa.hashing");
LVL("dsa.greedy", "xb34 gr2", "gr6 gr5 gr1 gr7 gr8 gr4 gr11 gr3+dsa.sort bdsa-greedy-1+dsa.sort", "gr9+dsa.sort gr10+dsa.sort bdsa-greedy-2+dsa.sort bdsa-greedy-3", "gr12");
LVL("dsa.intervals", "xb35 in3 bdsa-intervals-1 bdsa-intervals-2", "in1 in5 in2", "bdsa-intervals-3 in4+dsa.heap", "lx32");
LVL("dsa.dp", "xb36 dp1 dp4", "bdsa-dp-1 bdsa-dp-2 dp2 bdsa-dp-3 dp6 dp12 dp3 dp11", "dp7+dsa.hashing", "lx33");
LVL("dsa.bits", "xb38 mb2", "mb1 mb9 bdsa-bits-1 bdsa-bits-2 mb3 lx16 bdsa-bits-3", "", "lx35");
LVL("dsa.matrix", "xb39 mx4 mx7 mx5", "bdsa-matrix-1 bdsa-matrix-2 mx6 mx1 mx11 mx10 mx9 mx2", "g3+dsa.recursion mx3+dsa.hashing mx8+dsa.hashing bdsa-matrix-3+dsa.stack g1+dsa.stack g4+dsa.queue", "lx36+dsa.graph+dsa.hashing");
LVL("dsa.math", "xb40 mb5 bdsa-math-1", "bdsa-math-2 mb7 mb4 mb11 mb10 mb6 mb8+dsa.hashing", "bdsa-math-3", "lx37");
LVL("dsa.patterns", "xb42", "zm18 bdsa-patterns-1+dsa.hashing bdsa-patterns-2 bdsa-patterns-3 lx46+dsa.dp", "zm19+dsa.stack ~0", "lx39+dsa.sort");
LVL("dsa.fastslow", "xb43 bdsa-fastslow-1 bdsa-fastslow-2 lx9", "dx3 dx4", "bdsa-fastslow-3", "lx40");
LVL("dsa.quickselect", "xb44 bdsa-quickselect-1 lx10", "dx5 dx6", "bdsa-quickselect-2 bdsa-quickselect-3", "lx41");

// ---------- 7. Advanced algorithms ----------
LVL("dsa.dijkstra", "xb30 bdsa-dijkstra-1 lx4", "bdsa-dijkstra-2+dsa.heap", "g11+dsa.heap g7+dsa.matrix bdsa-dijkstra-3+dsa.heap", "g10+dsa.hashing");
LVL("dsa.shortest", "xb46 lx12", "bdsa-shortest-1 bdsa-shortest-2 bdsa-shortest-3 dx9", "dx10", "lx42+dsa.heap+dsa.matrix");
LVL("dsa.unionfind", "xb31", "lx5 ad8 ad4 ad3 bdsa-unionfind-1+dsa.sort bdsa-unionfind-2", "bdsa-unionfind-3+dsa.sort", "lx31");
LVL("dsa.mst", "xb47", "dx11 lx13+dsa.stack+dsa.hashing", "dx12+dsa.unionfind+dsa.sort bdsa-mst-1+dsa.unionfind+dsa.sort bdsa-mst-2+dsa.unionfind+dsa.sort bdsa-mst-3", "lx43+dsa.unionfind+dsa.sort");
LVL("dsa.trie", "xb32", "lx6 bdsa-trie-1 ad5", "ad1 bdsa-trie-2+dsa.sort bdsa-trie-3 ad2+dsa.bsearch+dsa.sort", "ad7+dsa.matrix");
LVL("dsa.strmatch", "xb48 lx14", "bdsa-strmatch-1 dx13", "bdsa-strmatch-2 bdsa-strmatch-3 dx14+dsa.bits+dsa.hashing+dsa.sort", "lx44");
LVL("dsa.dp2", "xb37", "dp5 dp8 bdsa-dp2-1 bdsa-dp2-2 lx7+dsa.matrix", "dp9", "lx34 bdsa-dp2-3");
LVL("dsa.knapsack", "xb49 lx15", "dx15 bdsa-knapsack-1 dp10 dp13 dx16", "bdsa-knapsack-2+dsa.sort bdsa-knapsack-3", "lx45");
LVL("dsa.twoheaps", "xb45", "bdsa-twoheaps-1 bdsa-twoheaps-2 lx11+dsa.bsearch", "bdsa-twoheaps-3 lx17+dsa.sort", "hp6 dx8+dsa.sort dx7+dsa.bsearch+dsa.sort");
LVL("dsa.segtree", "xb41", "lx8 bdsa-segtree-1 dx2", "bdsa-segtree-2 bdsa-segtree-3 dx1 ad6", "ad9+dsa.hashing+dsa.sort lx38+dsa.bsearch+dsa.hashing+dsa.sort");

// ---------- 8. OOP, SOLID and design patterns ----------
LVL("lld.oop", "xc1 blld-oop-1 oc1", "o1 ld1 o2 oc2", "blld-oop-2 blld-oop-3 oc5 oc3+dsa.bsearch", "lo25");
LVL("lld.solid", "xc2 blld-solid-1 ld3", "ld2 blld-solid-2", "blld-solid-3", "lo26");
LVL("lld.uml", "xc3 blld-uml-1 zl1", "", "zl2+pydeep.typing blld-uml-2+dsa.stack blld-uml-3 ~0", "lo27");
LVL("lld.composition", "xc4 blld-composition-1", "ld4 zl3", "blld-composition-2 blld-composition-3 lo22", "lo28");
LVL("lld.creational", "xc5", "blld-creational-1 lo1", "ld5 blld-creational-2 blld-creational-3 ld6", "lo29");
LVL("lld.strategy", "xc6 blld-strategy-1", "ld7 zl4 lo23", "blld-strategy-2 blld-strategy-3", "lo30");
LVL("lld.observer", "xc7", "lo2 blld-observer-1 blld-observer-2 ld8 zl5", "blld-observer-3+dsa.queue", "lo31");
LVL("lld.approach", "xc12 zl9 blld-approach-1", "zl10", "blld-approach-2 blld-approach-3 ~0", "lo36");
LVL("lld.parking", "xc14 blld-parking-1 lo5", "zl12", "blld-parking-2 blld-parking-3 ld15 ~0", "lo37");
LVL("lld.library", "xc15 lo6 blld-library-1", "blld-library-2", "blld-library-3 ld16 zl13+dsa.queue", "lo38");
LVL("lld.vending", "xc16 blld-vending-1 lo7", "zl14", "blld-vending-2 blld-vending-3", "ld17");
LVL("lld.lru", "xc27", "blld-lru-1 lo18 x2", "blld-lru-2+dsa.queue blld-lru-3", "ld29");

// ---------- 9. Low-level design case studies ----------
LVL("lld.decorator", "xc8 blld-decorator-1", "ld9", "blld-decorator-2 blld-decorator-3 zl6", "lo32+pydeep.decorators+dsa.dp");
LVL("lld.state", "xc9 lo3 blld-state-1", "ld10 zl7", "blld-state-2 blld-state-3", "lo33");
LVL("lld.adapter", "xc10 blld-adapter-1 ld11", "zl8 blld-adapter-2 blld-adapter-3 lo24", "", "lo34");
LVL("lld.proxy", "xc30", "ld32 blld-proxy-1 zl26", "blld-proxy-2+pydeep.decorators blld-proxy-3", "lo49");
LVL("lld.command", "xc11", "blld-command-1 blld-command-2 ld13+dsa.ll", "blld-command-3 ld12", "lo35");
LVL("lld.template", "xc28", "ld30 blld-template-1", "blld-template-2 zl24 blld-template-3", "lo47");
LVL("lld.composite", "xc29 lo19 blld-composite-1", "ld31", "blld-composite-2 blld-composite-3 zl25", "lo48");
LVL("lld.concurrency", "xc13 blld-concurrency-1 lo4", "ld14", "blld-concurrency-2 blld-concurrency-3", "zl11+dsa.queue");
LVL("lld.locker", "xc17 blld-locker-1 lo8", "zl15", "blld-locker-2 blld-locker-3 ld18", "lo39");
LVL("lld.elevator", "xc18 lo9 blld-elevator-1", "ld19 blld-elevator-2 zl16", "blld-elevator-3", "lo40");
LVL("lld.snake", "xc19 lo10 blld-snake-1", "ld20", "blld-snake-2+dsa.stack blld-snake-3 zl17+dsa.queue", "lo41+dsa.queue");
LVL("lld.tictactoe", "xc20", "ld21 lo11+dsa.matrix blld-tictactoe-1+dsa.matrix", "ld22+dsa.matrix blld-tictactoe-2+dsa.matrix blld-tictactoe-3 x1+dsa.matrix", "lo42+dsa.dp+dsa.recursion");
LVL("lld.chess", "xc31 lo20 blld-chess-1", "blld-chess-2", "blld-chess-3 ld33", "zl27");
LVL("lld.splitwise", "xc21 lo12 blld-splitwise-1", "zl18", "blld-splitwise-2 blld-splitwise-3", "ld23");
LVL("lld.movie", "xc22 lo13 blld-movie-1", "zl19", "blld-movie-2 blld-movie-3", "ld24");
LVL("lld.hotel", "xc32 blld-hotel-1 lo21", "blld-hotel-2 blld-hotel-3 zl28", "ld34", "lo50+pydeep.generators");
LVL("lld.ratelimiter", "xc23 lo14 oc4 blld-ratelimiter-1", "blld-ratelimiter-2 blld-ratelimiter-3 ld25", "zl20+dsa.queue", "lo43");
LVL("lld.logger", "xc24 lo15 blld-logger-1", "blld-logger-2 zl21", "blld-logger-3 ld26", "lo44+dsa.recursion");
LVL("lld.atm", "xc25 blld-atm-1 lo16", "ld27", "blld-atm-2 blld-atm-3 zl22", "lo45");
LVL("lld.notify", "xc26 lo17 blld-notify-1", "ld28 zl23", "blld-notify-2 blld-notify-3", "lo46");

// ---------- 10. How computers work ----------
LVL("hw.binary", "xf33 hw2 hw3 hw1", "nf48+dsa.bits", "", "nf49+dsa.bits");
LVL("hw.numbers", "xf48", "hw22+dsa.bits", "hw23+dsa.bits hw21+dsa.bits", "nf68+dsa.bits");
LVL("hw.logic", "xf34", "hw4+dsa.bits", "hw5+dsa.bits", "nf50+dsa.bits");
LVL("hw.transistor", "xf35 zs24", "hw6", "~0", "nf51");
LVL("hw.cpu", "xf37 zs26", "hw8", "", "nf53");
LVL("hw.chips", "xf36 hw7", "zs25", "", "nf52");
LVL("hw.cache", "xf38 hw10", "hw9", "", "nf54");
LVL("hw.memory", "xf39", "hw11 zs27+dsa.bits", "~0", "nf55");
LVL("hw.storage", "xf40 hw12 zs28", "nf56", "", "nf57");
LVL("hw.gpu", "xf41 hw13", "zs29", "", "nf58");
LVL("hw.embedded", "xf45", "hw18 zs32 nf63+dsa.bits", "", "nf64");

// ---------- 11. Operating systems ----------
LVL("os.intro", "xf1 sy1 zs1", "nf1", "~0", "nf2+dsa.queue");
LVL("os.process", "xf2 nf3", "zs2", "sy2+dsa.stack ~0", "nf4");
LVL("os.ipc", "xf14", "nf20 sy22 zs8", "", "nf21");
LVL("os.linux", "xf12 sy21 sy20", "nf17", "", "nf18");
LVL("os.containers", "xf16 sy24 zs10", "nf24", "~0", "nf25");
LVL("os.concurrency", "xf3 sy3", "nf5+dsa.heap+dsa.queue", "", "zs3+dsa.recursion");
LVL("os.race", "xf4", "sy4 nf6+dsa.queue", "", "sy5");
LVL("os.scheduling", "xf7 sy9", "sy10+dsa.queue", "sy11+dsa.heap", "nf10+dsa.queue");
LVL("os.stackheap", "xf9 sy15", "nf12+dsa.recursion", "", "sy16");
LVL("os.fs", "xf11", "sy19 nf15+dsa.bits", "sy18+dsa.stack", "nf16");
LVL("os.semaphore", "xf5", "zs4 nf7+dsa.queue", "sy6+dsa.queue ~0", "nf8+dsa.queue");
LVL("os.deadlock", "xf6 nf9", "sy7", "", "sy8");
LVL("os.vm", "xf8 sy12", "sy13", "sy14+dsa.queue", "nf11+dsa.bits");
LVL("os.syscalls", "xf10 sy17", "zs5", "nf13", "nf14");
LVL("os.io", "xf15 nf22", "zs9+pydeep.generators", "sy23+dsa.queue", "nf23");
LVL("os.boot", "xf13", "zs7 zs6", "~0", "nf19+dsa.recursion");

// ---------- 12. Computer networks ----------
LVL("net.internet", "xf17 nw1", "zs11+dsa.bits", "", "nf26");
LVL("net.url", "xf18", "zs12 nw2", "~0", "nf27");
LVL("net.osi", "xf19 nw3", "zs13+dsa.bits", "", "nf28+dsa.bits");
LVL("net.ip", "xf20", "nf29", "nw4+dsa.bits nw5+dsa.bits", "nf30+dsa.bits");
LVL("net.dns", "xf21 nf31", "nw6 nw7", "", "nf32+dsa.recursion");
LVL("net.tcpudp", "xf22 zs14", "nw8", "", "nf33");
LVL("net.http", "xf24 nf36", "nw10 zs16", "", "nf37");
LVL("net.httpcodes", "xf31 nw18", "zs22", "", "nf45");
LVL("net.handshake", "xf23 nf34", "zs15 nw9", "", "nf35");
LVL("net.tls", "xf26 nf39", "nw12", "", "zs18");
LVL("net.proxy", "xf30 nf43", "nw17 zs21", "", "nf44");
LVL("net.troubleshoot", "xf32 nw19 zs23", "nf46", "~0", "nf47");
LVL("net.http2", "xf25 nw11", "zs17", "", "nf38");
LVL("net.sockets", "xf27 zs19", "nw13", "~0", "nf40");
LVL("net.nat", "xf28 zs20", "nw14", "", "nf41+dsa.ll");
LVL("net.routing", "xf29 nw16", "nw15+dsa.bits", "", "nf42+dsa.heap");

// ---------- 13. Databases and SQL ----------
LVL("db.intro", "xe10 sq1", "zd7 bdb-intro-1 bdb-intro-2 ldb10", "bdb-intro-3", "ldb14");
LVL("db.sql", "xe11 sq2 sq3", "sq4 bdb-sql-1 bdb-sql-2 bdb-sql-3 ldb11", "", "ldb15");
LVL("db.joins", "xe12 sq5 bdb-joins-1", "sq6 sq7 sq8 bdb-joins-2 bdb-joins-3", "", "ldb16");
LVL("db.groupby", "xe13 bdb-groupby-1 sq11", "sq9 sq10 bdb-groupby-2 ldb12 bdb-groupby-3", "", "ldb17+db.joins");
LVL("db.er", "xe16 bdb-er-1", "ldb3+db.groupby+db.joins", "bdb-er-2 bdb-er-3+db.joins sq18+db.groupby+db.joins ~0", "sq19+db.groupby+db.joins");
LVL("db.keys", "xe25 bdb-keys-1 ldb9", "sq22", "bdb-keys-2 bdb-keys-3", "zd13");
LVL("db.window", "xe14 bdb-window-1 ldb1", "bdb-window-2 bdb-window-3 sq12 sq14", "sq13+db.groupby", "ldb18+db.groupby");
LVL("db.cte", "xe15", "sq15 bdb-cte-1+db.groupby+db.joins ldb2+db.groupby+db.joins", "bdb-cte-2+db.joins sq17+db.groupby+db.joins", "bdb-cte-3+db.joins sq16+db.joins");
LVL("db.sqlinterview", "xe26", "bdb-sqlinterview-1+db.groupby sq33+db.window", "sq35+db.groupby sq32+db.window bdb-sqlinterview-2+db.joins+db.window+db.cte", "bdb-sqlinterview-3+db.joins sq34+db.window");
LVL("db.normalization", "xe17 sq20 bdb-normalization-1", "sq21 bdb-normalization-2", "bdb-normalization-3", "ldb19");
LVL("db.indexes", "xe18 bdb-indexes-1 sq24", "sq23", "bdb-indexes-2+dsa.bsearch bdb-indexes-3+dsa.bsearch", "ldb13");
LVL("db.acid", "xe20 ldb5 bdb-acid-1", "zd9 sq26", "bdb-acid-2 bdb-acid-3", "ldb21");
LVL("db.nosql", "xe23 bdb-nosql-1 sq31 bdb-nosql-2", "zd12", "bdb-nosql-3 ~0", "ldb23");
LVL("db.explain", "xe19 bdb-explain-1 ldb4", "bdb-explain-2 bdb-explain-3 sq25", "zd8", "ldb20");
LVL("db.isolation", "xe21 bdb-isolation-1 ldb6", "bdb-isolation-2 zd10", "bdb-isolation-3", "sq27+dsa.recursion");
LVL("db.mvcc", "xe22 bdb-mvcc-1 ldb7", "sq28 bdb-mvcc-2 zd11", "bdb-mvcc-3", "ldb22");
LVL("db.lsm", "xe24 ldb8 bdb-lsm-1", "sq29 sq30", "bdb-lsm-2 bdb-lsm-3", "ldb24");

// ---------- 14. Programming languages and compilers ----------
LVL("lang.interpreter", "xb1 nb1", "lg1", "zp12", "nb2+dsa.stack");
LVL("lang.compiler", "xb2 nb3", "lg2", "", "lk9 lg3");
LVL("lang.typing", "xb3", "nb4 lg4", "zp13+dsa.recursion", "nb5+dsa.recursion");
LVL("lang.paradigms", "xb4 nb6", "lg5", "zp14+dsa.recursion", "nb7+dsa.recursion");
LVL("lang.memory", "xb5", "zp15 nb8+dsa.stack", "lg6+dsa.stack", "nb9");
LVL("lang.gc", "xb6 nb10", "lg7+dsa.stack", "zp16+dsa.stack", "nb11");
LVL("lang.c", "xb7 nb12", "lg8 zp17", "", "nb13");
LVL("lang.go", "xb8", "lg9 nb14+dsa.queue", "zp18+dsa.queue", "nb15+dsa.heap");
LVL("lang.jvm", "xb11", "zp22+dsa.bits", "nb19+dsa.bits ~0", "zp23");
LVL("lang.rust", "xb9", "nb16", "zp19", "lg10");
LVL("lang.wasm", "xb10", "nb17", "zp20+dsa.stack zp21+dsa.bits ~0", "nb18+dsa.stack");

// ---------- 15. System design fundamentals ----------
LVL("hld.intro", "xd1 bhld-intro-1 zh1", "bhld-intro-2", "bhld-intro-3 zh2+dsa.recursion ~0", "lh31");
LVL("hld.scaling", "xd3 bhld-scaling-1", "sd3 zh3", "bhld-scaling-2 bhld-scaling-3", "lh33");
LVL("hld.estimation", "xd2 sd2 sd1 bhld-estimation-1", "lh28", "bhld-estimation-2 bhld-estimation-3 ~0", "lh32");
LVL("hld.lb", "xd4 lh1 bhld-lb-1", "sd4 bhld-lb-2 sd5", "", "bhld-lb-3 lh34+dsa.bsearch");
LVL("hld.caching", "xd5 lh2", "bhld-caching-1 sd8 sd6 sd7", "bhld-caching-2 bhld-caching-3", "lh35");
LVL("hld.cdn", "xd6 lh3 bhld-cdn-1", "sd9 zh4", "bhld-cdn-2 bhld-cdn-3", "lh36");
LVL("hld.sqlnosql", "xd7 bhld-sqlnosql-1 zh5", "zh6 lh29", "bhld-sqlnosql-2 bhld-sqlnosql-3 ~0", "lh37");
LVL("hld.datamodel", "xd8 bhld-datamodel-1 lh4", "zh7 sd10", "bhld-datamodel-2 bhld-datamodel-3", "lh38");
LVL("hld.cap", "xd12 lh7 bhld-cap-1", "bhld-cap-2 bhld-cap-3 zh11", "zh10 ~0", "lh41");
LVL("hld.queues", "xd13 sd15", "sd16 bhld-queues-1+dsa.bsearch+dsa.queue", "bhld-queues-2+dsa.bsearch bhld-queues-3", "lh42");
LVL("hld.api", "xd15 bhld-api-1", "lh8 sd19 bhld-api-2 sd20", "bhld-api-3", "lh44");
LVL("hld.blob", "xd17 lh9 bhld-blob-1", "sd22 zh13", "bhld-blob-2 bhld-blob-3", "lh46");
LVL("hld.ratelimit", "xd21 lh12 bhld-ratelimit-1", "sd27", "bhld-ratelimit-2+dsa.queue bhld-ratelimit-3 sd26+dsa.queue", "lh50");
LVL("hld.url", "xd24", "lh14 bhld-url-1 zh18", "bhld-url-2 bhld-url-3 sd37 ~0", "lh52");

// ---------- 16. Distributed systems ----------
LVL("dist.intro", "xe1 bdist-intro-1 sd60", "", "bdist-intro-2 bdist-intro-3 zd1+dsa.stack", "lq9");
LVL("dist.consistency", "xe2 bdist-consistency-1 lq1 bdist-consistency-2", "sd61 zd2", "bdist-consistency-3", "lq10");
LVL("dist.quorum", "xe3 sd62", "bdist-quorum-1 bdist-quorum-2 zd3 lq8", "bdist-quorum-3", "lq11");
LVL("dist.gossip", "xe9 lq7 bdist-gossip-1 bdist-gossip-2", "bdist-gossip-3 sd71 zd6", "", "lq17");
LVL("dist.mapreduce", "xe7 lq5 bdist-mapreduce-1 bdist-mapreduce-2", "sd69", "bdist-mapreduce-3 zd4+pydeep.generators", "lq15");
LVL("dist.blockchain", "xe8 bdist-blockchain-1 lq6", "bdist-blockchain-2", "bdist-blockchain-3 sd70 zd5+dsa.bits", "lq16+dsa.recursion");
LVL("dist.consensus", "xe4 bdist-consensus-1 lq2", "sd64 bdist-consensus-2 sd63", "", "lq12 bdist-consensus-3");
LVL("dist.clocks", "xe5 lq3", "bdist-clocks-1 bdist-clocks-2 sd65 sd66", "bdist-clocks-3", "lq13");
LVL("dist.2pc", "xe6 lq4 bdist-2pc-1", "sd67 sd68 bdist-2pc-2", "bdist-2pc-3", "lq14");

// ---------- 17. System design case studies ----------
LVL("hld.sharding", "xd9 bhld-sharding-1 sd12", "sd11", "bhld-sharding-2+dsa.bsearch bhld-sharding-3", "lh39");
LVL("hld.replication", "xd10 lh5", "bhld-replication-1 zh8", "bhld-replication-2 bhld-replication-3 sd13", "lh40");
LVL("hld.consistenthash", "xd11", "lh6+dsa.bsearch bhld-consistenthash-1+dsa.bsearch", "bhld-consistenthash-2 bhld-consistenthash-3 zh9+dsa.bsearch", "sd14+dsa.bsearch");
LVL("hld.kafka", "xd14 sd18 bhld-kafka-1", "sd17", "bhld-kafka-2 bhld-kafka-3", "lh43");
LVL("hld.realtime", "xd16 bhld-realtime-1", "zh12 sd21", "bhld-realtime-2 bhld-realtime-3", "lh45");
LVL("hld.search", "xd18 bhld-search-1 lh10", "sd23", "bhld-search-2 bhld-search-3 zh14", "lh47");
LVL("hld.geo", "xd38 lh23", "sd32 bhld-geo-1+dsa.bsearch", "sd31+dsa.bsearch bhld-geo-2+dsa.bsearch+dsa.bits bhld-geo-3", "lh65");
LVL("hld.microservices", "xd19 lh11", "bhld-microservices-1 zh15 sd24", "bhld-microservices-2 bhld-microservices-3", "lh48");
LVL("hld.cqrs", "xd39 lh24", "bhld-cqrs-1 zh26 sd33", "bhld-cqrs-2 bhld-cqrs-3", "lh66");
LVL("hld.availability", "xd20 bhld-availability-1 zh16", "bhld-availability-2 sd25+dsa.recursion", "bhld-availability-3 lh30+dsa.recursion", "lh49");
LVL("hld.metrics", "xd40 zh27 bhld-metrics-1", "sd34 bhld-metrics-2", "bhld-metrics-3", "lh67");
LVL("hld.kvstore", "xd22", "bhld-kvstore-1 sd28 lh13+dsa.bsearch", "bhld-kvstore-2+dsa.bsearch bhld-kvstore-3 ~0", "zh17");
LVL("hld.idgen", "xd23", "bhld-idgen-1 sd30", "bhld-idgen-2 bhld-idgen-3 sd29+dsa.bits", "lh51+dsa.bits");
LVL("hld.chat", "xd25 lh15 bhld-chat-1", "sd38 sd39", "bhld-chat-2 bhld-chat-3 ~0", "lh53");
LVL("hld.feed", "xd26 sd41 bhld-feed-1", "bhld-feed-2", "bhld-feed-3 sd40+dsa.heap ~0", "lh54+dsa.heap");
LVL("hld.youtube", "xd27 bhld-youtube-1 lh16", "zh19 sd42", "bhld-youtube-2 bhld-youtube-3 ~0", "lh55");
LVL("hld.uber", "xd28 bhld-uber-1 zh20", "sd43", "bhld-uber-2 bhld-uber-3 ~0", "lh56");
LVL("hld.notification", "xd29 bhld-notification-1 lh17", "bhld-notification-2 bhld-notification-3 zh21", "sd44 ~0", "lh57");
LVL("hld.scheduler", "xd42 lh26", "sd58 bhld-scheduler-1+dsa.heap", "sd57+dsa.heap bhld-scheduler-2+dsa.heap bhld-scheduler-3 ~0", "lh69");
LVL("hld.crawler", "xd30 lh18 bhld-crawler-1", "zh22", "bhld-crawler-2+dsa.graph bhld-crawler-3 sd45+dsa.graph ~0", "lh58");
LVL("hld.typeahead", "xd31 lh19", "zh23 bhld-typeahead-1+dsa.recursion bhld-typeahead-2", "sd46 bhld-typeahead-3+dsa.recursion ~0", "lh59");
LVL("hld.dropbox", "xd32 bhld-dropbox-1 lh20", "sd48 bhld-dropbox-2 bhld-dropbox-3", "sd47 ~0", "lh60");
LVL("hld.docs", "xd43 bhld-docs-1 lh27", "bhld-docs-2 zh28", "~0", "sd59 bhld-docs-3");
LVL("hld.ticketmaster", "xd33 sd49 bhld-ticketmaster-1", "sd50", "bhld-ticketmaster-2 bhld-ticketmaster-3 ~0", "lh61+dsa.bits");
LVL("hld.payment", "xd34 sd52 bhld-payment-1", "sd51", "bhld-payment-2 bhld-payment-3 ~0", "lh62");
LVL("hld.leaderboard", "xd35 lh21", "zh24 bhld-leaderboard-1+dsa.heap", "bhld-leaderboard-2 bhld-leaderboard-3 sd53+dsa.bsearch ~0", "lh63+dsa.bsearch");
LVL("hld.ratelimiter", "xd36 lh22", "bhld-ratelimiter-1", "bhld-ratelimiter-2 bhld-ratelimiter-3 sd54 ~0", "zh25");
LVL("hld.llmapp", "xd37 bhld-llmapp-1", "sd56 sd55", "bhld-llmapp-2 bhld-llmapp-3 ~0", "lh64");
LVL("hld.bloom", "xd41 lh25", "bhld-bloom-1 sd36 sd35", "bhld-bloom-2 bhld-bloom-3", "lh68+dsa.bits");

// ---------- 18. Web development ----------
LVL("web.how", "xh1", "wb1 wb2", "~0", "nh1");
LVL("web.html", "xh2 wb4", "wb3+dsa.stack", "~0", "nh2+dsa.recursion");
LVL("web.a11y", "xh15", "nh22 wb24", "wb25 ~0", "nh23+dsa.recursion");
LVL("web.css", "xh3 nh3", "wb6 wb5", "~0", "nh4");
LVL("web.js", "xh4", "wb8 nh5+pydeep.decorators", "wb7+dsa.queue", "nh6+dsa.queue");
LVL("web.typescript", "xh16 nh24", "ze7+dsa.recursion", "wb26+dsa.recursion", "nh25+dsa.recursion");
LVL("web.rest", "xh8 wb14", "wb13", "~0", "nh12");
LVL("web.graphql", "xh17", "wb28 nh26+dsa.recursion", "wb27+dsa.recursion ~0", "nh27+dsa.bits");
LVL("web.dom", "xh5", "nh7 wb10 wb9", "", "nh8+dsa.recursion");
LVL("web.react", "xh6 ze1", "wb11", "~0", "nh9+dsa.bsearch");
LVL("web.fastapi", "xh9", "nh13", "wb15 wb16+dsa.recursion ~0", "nh14+dsa.heap");
LVL("web.auth", "xh10 nh15", "ze3", "", "wb17");
LVL("web.cors", "xh12 nh18", "wb19 ze5", "", "nh19");
LVL("web.ssr", "xh7", "nh10 wb12", "ze2+dsa.recursion ~0", "nh11+dsa.recursion");
LVL("web.oauth", "xh11", "nh16 ze4 wb18", "~0", "nh17");
LVL("web.websockets", "xh13 nh20", "ze6", "~0", "wb20+dsa.bits");
LVL("web.perf", "xh14", "wb23 wb22", "wb21+dsa.heap ~0", "nh21+dsa.dp+dsa.recursion");

// ---------- 19. Mobile development ----------
LVL("mobile.intro", "xi27 zf31 zf30", "ni42", "~0", "ni43+dsa.recursion");
LVL("mobile.pwa", "xi33", "zf37", "en44", "ni53");
LVL("mobile.ios", "xi28", "ni44", "zf32 en39+dsa.stack", "ni45+dsa.graph+dsa.stack");
LVL("mobile.android", "xi29", "ni46 zf33 en40", "", "ni47+dsa.stack");
LVL("mobile.lifecycle", "xi30", "ni48 zf34 en41", "", "ni49");
LVL("mobile.push", "xi35", "zf39 en46 ni55+dsa.queue", "", "ni56");
LVL("mobile.rn", "xi31", "zf35", "en42+dsa.bsearch+dsa.prefix", "ni50+dsa.bsearch");
LVL("mobile.flutter", "xi32", "ni51 en43", "zf36+dsa.stack", "ni52");
LVL("mobile.sd", "xi34", "ni54 zf38", "~0", "en45");

// ---------- 20. Cloud and DevOps ----------
LVL("cloud.intro", "xh18 en1", "ze8", "", "nh28");
LVL("cloud.aws", "xh19 nh29", "en2 ze9", "~0", "nh30");
LVL("cloud.vpc", "xh29 nh47", "ze18", "en13", "nh48");
LVL("cloud.iam", "xh30 nh49", "en14 ze19", "~0", "nh50");
LVL("cloud.vm", "xh20 nh31", "ze10 en3", "", "nh32");
LVL("cloud.docker", "xh21", "nh33 en4", "ze11 ~0", "nh34");
LVL("cloud.cicd", "xh24 nh38", "en8", "ze13+dsa.recursion ~0", "nh39");
LVL("cloud.k8s", "xh22", "nh35 en6 en5", "~0", "nh36");
LVL("cloud.serverless", "xh23 ze12", "en7", "", "nh37+dsa.heap");
LVL("cloud.terraform", "xh25", "nh40 ze14 en9", "", "nh41");
LVL("cloud.observability", "xh27 nh44", "ze16", "en11+dsa.recursion ~0", "nh45");
LVL("cloud.gitops", "xh26 nh42", "ze15", "en10+dsa.recursion", "nh43");
LVL("cloud.sre", "xh28 ze17", "en12", "~0", "nh46");
LVL("cloud.cost", "xh31 nh51", "ze20 en15", "~0", "nh52");

// ---------- 21. Security ----------
LVL("sec.intro", "xh32 ze21 sc18", "nh53", "", "nh54");
LVL("sec.threatmodel", "xh45", "nh74 sc17", "ze31+dsa.recursion ~0", "nh75+dsa.recursion");
LVL("sec.owasp", "xh33 nh55", "ze22 sc15", "~0", "nh56");
LVL("sec.sqli", "xh34", "nh57+db.sql", "sc1+db.sql ze23+db.sql", "nh58");
LVL("sec.xss", "xh35", "nh59 sc3", "", "sc2");
LVL("sec.authz", "xh37", "sc5 nh62+dsa.stack", "ze25 ~0", "nh63+dsa.recursion");
LVL("sec.passwords", "xh38", "sc7", "sc6+dsa.bits", "nh64");
LVL("sec.hashing", "xh39", "ze26 sc8", "", "nh65");
LVL("sec.firewall", "xh42 nh69", "ze28 sc12", "", "nh70+dsa.graph");
LVL("sec.csrf", "xh36", "nh60", "ze24+sec.hashing sc4+sec.hashing", "nh61");
LVL("sec.publickey", "xh40", "nh66 sc10", "~0", "sc9");
LVL("sec.ddos", "xh41", "nh67 ze27 sc11", "", "nh68+dsa.queue");
LVL("sec.zerotrust", "xh43", "ze29", "sc13", "nh71");
LVL("sec.supply", "xh44", "nh72", "ze30 sc14+sec.hashing", "nh73+dsa.graph");
LVL("sec.secrets", "xh46", "ze32 nh76+dsa.recursion", "sc16 ~0", "nh77");

// ---------- 22. Engineering practice ----------
LVL("swe.gitadv", "xi3", "zf3 ni5+dsa.stack", "en18+dsa.bsearch+dsa.graph+dsa.stack", "ni6+dsa.bsearch");
LVL("swe.tdd", "xi6", "zf6 en21", "", "ni10");
LVL("swe.regex", "xi8 ni12", "zf8 en23", "", "ni13");
LVL("swe.review", "xi9", "zf9 ni14", "~0", "en24");
LVL("swe.semver", "xi12", "ni18", "en26 zf13+swe.regex", "ni19+dsa.recursion");
LVL("swe.refactor", "xi14", "ni21 zf17 zf16", "~0", "ni22");
LVL("swe.designdoc", "xi10 zf10", "zf11", "~0", "ni15");

// ---------- 23. Data engineering ----------
LVL("data.intro", "xg44", "za14", "za15 ~0", "ng68");
LVL("data.pandas", "xg45", "za16 ml56", "~0", "ng69");
LVL("data.stats", "xg46 ml57", "ml58", "", "ng70");
LVL("data.abtest", "xg47", "ml59 ml60 ng71+sec.hashing", "~0", "ng72");
LVL("data.metrics", "xg55", "ml68 ml69", "~0", "ng86");
LVL("data.etl", "xg48 ng73", "za17 ml61", "", "ng74+swe.regex");
LVL("data.quality", "xg56", "ng87 za24 ml70", "", "ng88");
LVL("data.warehouse", "xg49 za18", "ml62", "", "ng75");
LVL("data.star", "xg50", "ng76 za19 ml63", "", "ng77");
LVL("data.parquet", "xg51", "ng78 za20 ml64", "", "ng79");
LVL("data.spark", "xg52 za21", "ml65", "ng80", "ng81");
LVL("data.streaming", "xg53", "ng82 za22 ml66", "", "ng83");
LVL("data.airflow", "xg54 za23", "ng84", "ml67", "ng85+dsa.dp+dsa.recursion");

// ---------- 24. Machine learning ----------
LVL("ml.intro", "xg1 ml1", "ng1 za1+sec.hashing", "~0", "ng2");
LVL("ml.linalg", "xg2 ml2 ml3", "ng3", "", "ng4");
LVL("ml.probability", "xg3 ml4 ml5", "ng5", "", "ng6");
LVL("ml.linreg", "xg4 ml6", "ng7", "", "za2");
LVL("ml.gd", "xg5", "za3 ml7", "", "ng8");
LVL("ml.nn", "xg13 ng18", "ml19 za7", "", "ng19");
LVL("ml.logreg", "xg6", "ml8 ml9", "", "ng9");
LVL("ml.metrics", "xg7 ml10", "ml11", "", "ng10");
LVL("ml.overfit", "xg8 ml12 ml13", "ng11+dsa.dp", "", "ng12");
LVL("ml.features", "xg19 ng28", "za12 ml26", "", "ng29");
LVL("ml.trees", "xg9", "ml15 ml14", "", "ng13+dsa.recursion");
LVL("ml.knn", "xg20 ml27", "ml28", "", "ng30");
LVL("ml.kmeans", "xg11 ng15", "ml17 za5", "", "ng16");
LVL("ml.backprop", "xg14 ng20", "za8", "", "ml20+dsa.recursion");
LVL("ml.cnn", "xg15 ng21", "za9 ml21", "", "ng22");
LVL("ml.rnn", "xg21 ng31", "ml29", "", "za13");
LVL("ml.boosting", "xg10", "ng14 za4", "", "ml16");
LVL("ml.pca", "xg12", "ng17 za6", "", "ml18");
LVL("ml.recsys", "xg16 ng23", "ml23 ml22", "", "ng24");
LVL("ml.rl", "xg17 ng25", "ml24", "", "za10");
LVL("ml.mlsd", "xg18 ng26", "ml25", "za11+dsa.bsearch ~0", "ng27");

// ---------- 25. LLMs and AI engineering ----------
LVL("llm.intro", "xg22 zg1", "ml30 ng32", "", "ng33");
LVL("llm.tokens", "xg23 ng34", "zg2", "", "ml31");
LVL("llm.embeddings", "xg24 ml32", "zg3", "", "ng35");
LVL("llm.prompting", "xg29 ml38", "zg7", "~0", "ng43+swe.regex");
LVL("llm.structured", "xg43 ng66", "ml55", "zg18+swe.regex", "ng67");
LVL("llm.aicoding", "xg42", "ml54 ng65+swe.regex", "", "zg17+swe.regex");
LVL("llm.attention", "xg25 ng36", "zg4", "", "ml33");
LVL("llm.transformer", "xg26", "ng37 ml34 ml35", "", "ng38");
LVL("llm.rag", "xg30 ml39", "ml40+swe.regex", "~0", "ng44+swe.regex");
LVL("llm.vectordb", "xg31 ng45", "zg8 ml41", "", "ng46");
LVL("llm.agents", "xg34", "ml45 ng51+swe.regex", "zg10+swe.regex ~0", "ng52");
LVL("llm.hallucination", "xg37", "ng56", "ml49+swe.regex zg12+swe.regex", "ng57");
LVL("llm.gpt", "xg27 ng39", "zg5", "ml36 ~0", "ng40");
LVL("llm.training", "xg28 ml37 zg6", "ng41", "", "ng42");
LVL("llm.finetune", "xg32", "ng47 ml42", "zg9", "ng48");
LVL("llm.inference", "xg33", "ml44 ml43 ng49+dsa.bsearch", "", "ng50");
LVL("llm.mcp", "xg35 ng53", "ml46", "zg11+dsa.recursion", "ng54");
LVL("llm.evals", "xg36 ml48", "ml47+swe.regex", "~0", "ng55");
LVL("llm.safety", "xg38 ng58", "ml50+swe.regex", "zg13+swe.regex", "ng59");
LVL("llm.reasoning", "xg39", "ml51 ng60 zg14+swe.regex", "", "ng61+swe.regex+dsa.recursion");
LVL("llm.multimodal", "xg40 ml52", "zg15", "", "ng62");
LVL("llm.diffusion", "xg41 ng63", "zg16 ml53", "", "ng64");

// ---------- 26. Graphics, games and GPU computing ----------
LVL("gfx.color", "xi15 en27", "zf18", "", "ni23");
LVL("gfx.jpeg", "xi16", "ni24 zf19", "", "en28");
LVL("gfx.video", "xi17 zf20", "en29+dsa.stack", "", "ni25");
LVL("gfx.pipeline", "xi18 ni26", "en30 zf21", "", "ni27");
LVL("gfx.math", "xi20", "ni29 zf23", "en32+dsa.matrix", "ni30");
LVL("gfx.gameloop", "xi21 ni31", "en33 zf24", "~0", "ni32+dsa.heap");
LVL("gfx.shaders", "xi19", "zf22 en31", "", "ni28");
LVL("gfx.physics", "xi22", "ni33 zf25 en34", "", "ni34");
LVL("gfx.raytracing", "xi23", "ni35 zf26", "en35", "ni36+dsa.recursion");
LVL("gfx.bezier", "xi24", "zf27 en36 ni37+swe.regex", "", "ni38+dsa.recursion");
LVL("gfx.cuda", "xi25 ni39", "zf28 en37", "", "ni40");
LVL("gfx.ar", "xi26", "ni41 zf29", "", "en38");

// ---------- 27. Hardware in depth ----------
LVL("hw.ai", "xf42 zs30", "hw14", "", "nf59");
LVL("hw.isa", "xf43", "nf60+dsa.bits", "hw15+dsa.bits zs31+dsa.bits", "nf61");
LVL("hw.pipeline", "xf44 hw17", "hw16", "", "nf62");
LVL("hw.8bit", "xf46", "nf65+dsa.bits", "hw19+dsa.bits zs33+dsa.bits ~0", "nf66+dsa.bits");
LVL("hw.quantum", "xf47 nf67", "hw20", "", "zs34+dsa.bits");

// ---------- 28. Behavioural interviews and communication ----------
LVL("behav.explain", "xj1", "zb1+swe.regex", "zb2+swe.regex ~0", "nj1+dsa.recursion");
LVL("behav.tellme", "xj3 zb3", "zb4+swe.regex", "~0", "nj4");
LVL("behav.whyus", "xj4 zb5", "zb6+swe.regex", "nj5+swe.regex ~0", "nj6");
LVL("behav.questions", "xj9 zb15 zb16", "nj13", "~0", "nj14");
LVL("behav.star", "xj2", "en47+swe.regex", "nj2+swe.regex ~0", "nj3+dsa.recursion");
LVL("behav.conflict", "xj5 zb8", "nj7 zb7+swe.regex", "~0", "nj8");
LVL("behav.failure", "xj6", "zb9", "zb10+swe.regex ~0", "nj9+dsa.dp+dsa.recursion");
LVL("behav.project", "xj7", "nj10 zb11+swe.regex zb12+swe.regex", "~0", "nj11+dsa.graph");
LVL("behav.leadership", "xj11", "zb17 zb18", "~0", "nj17+dsa.recursion");
LVL("behav.ambiguity", "xj12 zb19 zb20", "nj18", "~0", "nj19");
LVL("behav.amazon", "xj8 zb14", "zb13", "~0", "nj12+swe.regex");
LVL("behav.feedback", "xj13", "zb22 zb21+swe.regex", "~0", "nj20+swe.regex");
LVL("behav.weakness", "xj14 zb23", "zb24", "~0", "nj21");
LVL("behav.salary", "xj10 nj15", "en49", "~0", "nj16");

// ---------- 29. Career and learning ----------
LVL("career.resume", "xj15", "en48", "nj22+swe.regex ~0", "nj23");
LVL("career.learning", "xj19 zb32", "zb31", "~0", "nj29");
LVL("career.projects", "xj16 zb26", "zb25 nj24", "~0", "nj25");
LVL("career.network", "xj17 zb27", "zb28 nj26", "~0", "nj27");
LVL("career.process", "xj21", "zb35 zb36", "~0", "nj32+dsa.recursion");
LVL("career.trends", "xj20 zb33 zb34", "nj30+swe.regex", "~0", "nj31");
LVL("career.levels", "xj18 zb30", "zb29", "~0", "nj28+swe.regex");
LVL("career.onboarding", "xj22 zb37", "zb38", "~0", "nj33");
