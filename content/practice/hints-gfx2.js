// Graphics practice, part 2: curves, GPU programming and XR (exercises, new ladder problems and hints).
{
// ---------- gfx.bezier ----------
P({id:"xi24",tp:"eng",c:"gfx.bezier",t:"CSS easing curves (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`CSS <code>cubic-bezier(x1, y1, x2, y2)</code> describes an easing curve from (0, 0) to (1, 1) with control points (x1, y1) and (x2, y2). This code has <b>three bugs</b>. <code>bez(a, b, c, d, t)</code> is one coordinate of a cubic Bézier in Bernstein form: (1−t)³a + 3(1−t)²t·b + 3(1−t)t²·c + t³d. <code>slope(a, b, c, d, t)</code> is its derivative: 3[(1−t)²(b−a) + 2(1−t)t(c−b) + t²(d−c)]. <code>ease(x1, y1, x2, y2, x)</code> answers "at time fraction x, how far along is the animation?": find the t whose x-coordinate equals x by bisection (60 halvings of [0, 1]; the x-coordinate increases with t), then return the y-coordinate at that t, rounded to 3.`,
sig:"bez(a, b, c, d, t), slope(a, b, c, d, t), ease(x1, y1, x2, y2, x)",
st:R`def bez(a, b, c, d, t):
    u = 1 - t
    return u ** 3 * a + 3 * u * u * t * b + 2 * u * t * t * c + t ** 3 * d

def slope(a, b, c, d, t):
    u = 1 - t
    return 3 * (u * u * (b - a) + u * t * (c - b) + t * t * (d - c))

def ease(x1, y1, x2, y2, x):
    lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if bez(0, x1, x2, 1, mid) < x:
            hi = mid
        else:
            lo = mid
    return round(bez(0, y1, y2, 1, (lo + hi) / 2), 3)`,
T:[["[round(bez(0, 0.25, 0.75, 1, t), 3) for t in (0, 0.25, 0.5, 1)]","[0.0, 0.227, 0.5, 1.0]"],["round(bez(0, 1, 1, 0, 0.5), 3)","0.75"],["[round(slope(0, 0, 1, 1, t), 3) for t in (0, 0.5, 1)]","[0, 1.5, 0]"],["ease(0, 0, 1, 1, 0.3)","0.3"],["[ease(0.42, 0, 1, 1, x) for x in (0.25, 0.5, 0.75)]","[0.093, 0.315, 0.622]"],["[ease(0.25, 0.1, 0.25, 1, x) for x in (0, 0.5, 1)]","[0.0, 0.802, 1.0]"]],
h:["Bernstein weights for a cubic are 1, 3, 3, 1.","The derivative's middle term has a factor of 2.","If x(mid) is too small, the answer is to the right: move lo up."],
hz:["Each coordinate of a cubic Bézier is a weighted sum of four control values, with weights (1−t)³, 3(1−t)²t, 3(1−t)t², t³ that always add to 1. CSS easing curves are parametric, so to get y for a given time x you must first solve x(t) = x for t, which bisection does reliably because x(t) is monotonic.","Check the weights against the formula: every cubic weight should be part of (u + t)³ expanded. Differentiate term by term to check slope. In bisection, think about which half contains the answer when the midpoint's x is below the target.","Change the <code>2 * u * t * t * c</code> term to <code>3 * u * t * t * c</code>; add the factor <code>2 *</code> to the middle term of slope; and swap the branches: if bez(…, mid) &lt; x then <code>lo = mid</code>, else <code>hi = mid</code>."],
sol:R`def bez(a, b, c, d, t):
    u = 1 - t
    return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d

def slope(a, b, c, d, t):
    u = 1 - t
    return 3 * (u * u * (b - a) + 2 * u * t * (c - b) + t * t * (d - c))

def ease(x1, y1, x2, y2, x):
    lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if bez(0, x1, x2, 1, mid) < x:
            lo = mid
        else:
            hi = mid
    return round(bez(0, y1, y2, 1, (lo + hi) / 2), 3)`,
why:`<code>cubic-bezier(0.42, 0, 1, 1)</code> is CSS <code>ease-in</code>: at half the time it's only about 31% of the way. Browsers solve x(t) = x with a few Newton steps using exactly this slope function and fall back to bisection when the slope is near zero.`,
w:["Treat the easing curve as y = f(x) and plug x in as t.","Solve x(t) = x first (bisection on a monotonic curve), then evaluate y(t).",["Bernstein weights 1, 3, 3, 1","derivative weights (b−a), 2(c−b), (d−c), times 3","bisection: too-small x means search the right half"],"Using x as t directly: it only works for the linear curve cubic-bezier(0, 0, 1, 1)."]});

P({id:"ni37",tp:"eng",c:"gfx.bezier",t:"Parse a simple SVG path",d:"E",pr:1,
p:`An SVG path's <code>d</code> attribute is a list of commands. Support the absolute straight-line commands: <code>M x y</code> (move to), <code>L x y</code> (line to), <code>H x</code> (horizontal line to x), <code>V y</code> (vertical line to y) and <code>Z</code> (close: line back to the start of the current subpath). Numbers are separated by spaces and/or commas; commands may be written next to numbers (<code>M0,0L10,0</code>). Write <code>parse_path(d)</code> returning a list of subpaths, each a list of (x, y) float points (Z appends the subpath's first point), and <code>perimeter(d)</code>: the total length of all line segments, rounded to 3. A command letter followed by more coordinate pairs than it needs repeats (for M, extra pairs are treated as L).`,
sig:"parse_path(d), perimeter(d)",
st:R`def parse_path(d):
    pass

def perimeter(d):
    pass`,
cons:["Only M, L, H, V, Z (uppercase) appear","Numbers may be negative or have decimals","len(d) ≤ 10⁵"],
T:[["parse_path('M 0 0 L 10 0 L 10 5 Z')","[[(0.0, 0.0), (10.0, 0.0), (10.0, 5.0), (0.0, 0.0)]]"],["parse_path('M0,0H4V3Z')","[[(0.0, 0.0), (4.0, 0.0), (4.0, 3.0), (0.0, 0.0)]]"],["perimeter('M0,0H4V3Z')","12.0"],["parse_path('M 0 0 10 0 10 10')","[[(0.0, 0.0), (10.0, 0.0), (10.0, 10.0)]]"],["parse_path('M 0 0 L 1 1 M 5 5 L 6 5 Z')","[[(0.0, 0.0), (1.0, 1.0)], [(5.0, 5.0), (6.0, 5.0), (5.0, 5.0)]]"],["perimeter('M -1.5 0 L 1.5 0 M 0 0 V -2')","5.0"]],
h:["re.findall(r'[MLHVZ]|-?[0-9.]+', d) gives tokens.","Keep the current command and reuse it when numbers follow.","Start a new subpath at each M."],
hz:["SVG paths are a tiny language: a command letter, then numbers. Tokenising (splitting into letters and numbers) is the hard part; after that it's a loop with a 'current point', a 'current command' and the start of the current subpath for Z.","Tokenise with a regular expression. Walk tokens with an index: a letter sets the current command (Z acts at once); otherwise read as many numbers as the command needs (M and L take 2, H and V take 1) and update the point. After an M's first pair, the command becomes L. Track subpaths as lists.","tokens = re.findall(r'[MLHVZ]|-?\\d*\\.?\\d+', d). Loop: if token is 'Z': append subpath[0]; elif a letter: cmd = token; else: M → start a new subpath with (x, y), cmd = 'L'; L → append (x, y); H → append (x, current y); V → append (current x, y). perimeter: sum of math.dist over consecutive points in each subpath."],
sol:R`import math
import re

def parse_path(d):
    tokens = re.findall(r"[MLHVZ]|-?\d*\.?\d+", d)
    paths, cmd, i = [], None, 0
    while i < len(tokens):
        tok = tokens[i]
        if tok == "Z":
            paths[-1].append(paths[-1][0])
            i += 1
        elif tok in "MLHV":
            cmd = tok
            i += 1
        elif cmd == "M":
            paths.append([(float(tokens[i]), float(tokens[i + 1]))])
            cmd = "L"
            i += 2
        elif cmd == "L":
            paths[-1].append((float(tokens[i]), float(tokens[i + 1])))
            i += 2
        elif cmd == "H":
            paths[-1].append((float(tok), paths[-1][-1][1]))
            i += 1
        else:
            paths[-1].append((paths[-1][-1][0], float(tok)))
            i += 1
    return paths

def perimeter(d):
    return round(sum(math.dist(a, b) for p in parse_path(d) for a, b in zip(p, p[1:])), 3)`,
why:`Every icon in an SVG sprite is a path string like these. Real paths add relative lowercase commands (m, l, h, v), curves (C, S, Q, T) and arcs (A), which renderers flatten into line segments (the next problem) before filling them.`,
w:["Split on spaces and hope the commands are separated.","Tokenise into letters and numbers, then interpret with a current command and current point.",["regex tokens","a letter sets the command; Z closes at once","M starts a subpath and switches to L","H/V reuse the other coordinate of the current point"],"Not repeating the command when extra numbers follow: 'M 0 0 10 0' is a move and then a line."]});

P({id:"ni38",tp:"eng",c:"gfx.bezier",t:"Adaptive flattening of a cubic Bézier",d:"H",pr:1,
p:`Renderers draw curves as many short line segments. Evenly spaced samples waste segments on straight parts and miss detail on tight bends; <b>adaptive subdivision</b> fixes that. Write <code>flatness(p0, p1, p2, p3)</code>: the larger of the distances from p1 and p2 to the <b>line</b> through p0 and p3 (if p0 == p3, the distance to p0). Write <code>split(p0, p1, p2, p3)</code>: de Casteljau at t = 0.5, returning the two halves as two 4-tuples of points. Write <code>flatten(p0, p1, p2, p3, tol)</code>: if flatness ≤ tol or the recursion depth has reached 16, emit the segment to p3; otherwise split and flatten both halves. Return the list of points from p0 to p3, each component rounded to 3.`,
sig:"flatness(p0, p1, p2, p3), split(p0, p1, p2, p3), flatten(p0, p1, p2, p3, tol)",
st:R`def flatness(p0, p1, p2, p3):
    pass

def split(p0, p1, p2, p3):
    pass

def flatten(p0, p1, p2, p3, tol):
    pass`,
cons:["Points are 2-tuples of numbers","tol > 0"],
T:[["flatness((0, 0), (1, 0), (2, 0), (3, 0))","0.0"],["round(flatness((0, 0), (0, 2), (4, 2), (4, 0)), 3)","2.0"],["split((0, 0), (0, 2), (4, 2), (4, 0))","(((0, 0), (0.0, 1.0), (1.0, 1.5), (2.0, 1.5)), ((2.0, 1.5), (3.0, 1.5), (4.0, 1.0), (4, 0)))"],["flatten((0, 0), (1, 0), (2, 0), (3, 0), 0.1)","[(0.0, 0.0), (3.0, 0.0)]"],["flatten((0, 0), (0, 2), (4, 2), (4, 0), 1.0)","[(0.0, 0.0), (2.0, 1.5), (4.0, 0.0)]"],["len(flatten((0, 0), (0, 2), (4, 2), (4, 0), 0.01))","27"],["len(flatten((0, 0), (0, 2), (4, 2), (4, 0), 0.01)) > len(flatten((0, 0), (0, 2), (4, 2), (4, 0), 0.1))","True"]],
h:["Distance from p to line ab = |cross(b − a, p − a)| / |b − a|.","split: midpoints of the control polygon, then of those, then of those.","Recurse with a depth counter; emit only the end point of each flat piece, starting the list with p0."],
hz:["A cubic Bézier always lies inside the convex hull of its control points, so if the two inner control points are close to the chord, the whole curve is close to a straight line. Splitting a Bézier at t = 0.5 with de Casteljau gives two smaller Béziers that are flatter, so recursion converges where the curve bends most.","flatness uses the point-to-line distance (a 2-D cross product over the chord length). split computes three levels of midpoints: the left half is (p0, m01, m012, m0123) and the right half is (m0123, m123, m23, p3). flatten is a recursive helper that appends end points to a shared list.","mid(a, b) = ((a.x + b.x)/2, (a.y + b.y)/2). split: a = mid(p0, p1), b = mid(p1, p2), c = mid(p2, p3), ab = mid(a, b), bc = mid(b, c), m = mid(ab, bc); return (p0, a, ab, m), (m, bc, c, p3). go(q, depth): if flatness(*q) ≤ tol or depth == 16: out.append(q[3]) else: l, r = split(*q); go(l, depth + 1); go(r, depth + 1). out starts as [p0]; round at the end."],
sol:R`import math

def _dist_to_line(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy)
    if n == 0:
        return math.dist(p, a)
    return abs(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) / n

def flatness(p0, p1, p2, p3):
    return max(_dist_to_line(p1, p0, p3), _dist_to_line(p2, p0, p3))

def _mid(a, b):
    return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)

def split(p0, p1, p2, p3):
    a, b, c = _mid(p0, p1), _mid(p1, p2), _mid(p2, p3)
    ab, bc = _mid(a, b), _mid(b, c)
    m = _mid(ab, bc)
    return (tuple(p0), a, ab, m), (m, bc, c, tuple(p3))

def flatten(p0, p1, p2, p3, tol):
    out = [tuple(p0)]
    def go(q, depth):
        if flatness(*q) <= tol or depth == 16:
            out.append(q[3])
        else:
            left, right = split(*q)
            go(left, depth + 1)
            go(right, depth + 1)
    go((p0, p1, p2, p3), 0)
    return [(round(x, 3) + 0.0, round(y, 3) + 0.0) for x, y in out]`,
why:`A straight 'curve' needs a single segment however small the tolerance, while the arch gets more segments as the tolerance shrinks, placed where it bends. Font rasterisers, SVG renderers and vector-graphics GPUs all flatten this way (or with closed-form estimates of how many segments are needed).`,
w:["Sample a fixed number of points per curve.","Split recursively until each piece's control points lie within the tolerance of its chord.",["flatness = max distance of p1, p2 from the chord","split at t = 0.5 with three levels of midpoints","recurse with a depth limit","collect end points in order, starting with p0"],"Measuring distance to the segment's midpoint or using the endpoints only: a curve whose control points are far off can still have close endpoints."]});

PX("en36",{cons:["1 ≤ len(points) ≤ 20","0 ≤ t ≤ 1","1 ≤ n ≤ 10⁴"],hz:[
"A Bézier curve of any degree can be evaluated by repeated linear interpolation (de Casteljau): interpolate between each pair of neighbouring control points at t, then between those results, until one point is left. Flattening samples the curve; its length is approximated by the polyline through the samples.",
"bezier loops while more than one point remains, replacing the list with the interpolations of consecutive pairs. flatten calls bezier at t = i/n for i = 0…n. length sums distances between consecutive samples.",
"bezier: pts = floats; while len(pts) &gt; 1: pts = [lerp(p, q, t) for p, q in zip(pts, pts[1:])]; return rounded pts[0] (+ 0.0). flatten: [bezier(points, i/n) for i in range(n + 1)]. length: round(sum(math.dist(a, b) for consecutive samples), 3)."]});
PX("zf27",{cons:["Points are 2-tuples","samples ≥ 1","len(points) ≥ 2"],hz:[
"Unlike Bézier curves, a Catmull–Rom spline passes through its control points: each segment between P1 and P2 uses the neighbours P0 and P3 to set the tangents. Duplicating the end points gives the first and last segments a neighbour to use.",
"catmull evaluates the cubic formula once per coordinate. spline pads the list with copies of the first and last points, then for each consecutive window of four points samples t = 0, 1/samples, … (excluding 1, which is the next segment's start), and finally appends the last point.",
"catmull: per coordinate f(a, b, c, d) = 0.5·(2b + (−a + c)t + (2a − 5b + 4c − d)t² + (−a + 3b − 3c + d)t³), rounded (+ 0.0). spline: pts = [first] + points + [last]; for i in 1 … len(pts) − 3: for s in range(samples): append catmull(pts[i−1], pts[i], pts[i+1], pts[i+2], s/samples); append the last point as floats."]});

// ---------- gfx.cuda ----------
P({id:"xi25",tp:"eng",c:"gfx.cuda",t:"2-D indexing and grid-stride loops (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Two CUDA idioms, simulated in Python. Fill the blanks. <code>pixel_of(bx, by, tx, ty, bdx, bdy, width)</code>: for an image kernel launched with 2-D blocks of bdx × bdy threads, thread (tx, ty) in block (bx, by) handles column <code>bx·bdx + tx</code> and row <code>by·bdy + ty</code>; return (row, col, linear index row·width + col). <code>grid_stride(tid, total, n)</code>: with a <b>grid-stride loop</b>, thread tid of <code>total</code> threads processes elements tid, tid + total, tid + 2·total, … below n; return them. <code>saxpy(a, x, y, blocks, threads)</code> computes out[i] = a·x[i] + y[i] by running every simulated thread's grid-stride loop, so a small grid still covers a big array.`,
sig:"pixel_of(bx, by, tx, ty, bdx, bdy, width), grid_stride(tid, total, n), saxpy(a, x, y, blocks, threads)",
st:R`def pixel_of(bx, by, tx, ty, bdx, bdy, width):
    col = bx * bdx + tx
    row = by * ___ + ty
    return row, col, row * ___ + col

def grid_stride(tid, total, n):
    return list(range(tid, n, ___))

def saxpy(a, x, y, blocks, threads):
    out = [None] * len(x)
    total = blocks * threads
    for b in range(blocks):
        for t in range(threads):
            tid = ___
            for i in grid_stride(tid, total, len(x)):
                out[i] = a * x[i] + y[i]
    return out`,
T:[["pixel_of(0, 0, 3, 2, 16, 16, 100)","(2, 3, 203)"],["pixel_of(2, 1, 5, 7, 16, 8, 100)","(15, 37, 1537)"],["grid_stride(3, 8, 30)","[3, 11, 19, 27]"],["grid_stride(9, 8, 30)","[9, 17, 25]"],["saxpy(2, [1, 2, 3, 4, 5], [10, 10, 10, 10, 10], 1, 2)","[12, 14, 16, 18, 20]"],["saxpy(1, list(range(1000)), [0] * 1000, 2, 32) == list(range(1000))","True"]],
h:["The row uses the block's y index and the block height.","The linear index is row × width + col.","The stride is the total number of threads; tid = b · threads + t."],
hz:["Each CUDA thread works out which element it owns from its block and thread indexes. For images it's natural to use 2-D blocks. A grid-stride loop lets a fixed-size grid process an array of any size: each thread jumps ahead by the total number of threads, which also keeps neighbouring threads on neighbouring elements (coalesced).","pixel_of mirrors the 1-D formula in each dimension, then flattens row-major. grid_stride is a range with step = total. saxpy runs every (block, thread) pair, computes its global id and lets it handle its elements.","Blanks, in order: <code>bdy</code>, <code>width</code>, <code>total</code>, <code>b * threads + t</code>."],
sol:R`def pixel_of(bx, by, tx, ty, bdx, bdy, width):
    col = bx * bdx + tx
    row = by * bdy + ty
    return row, col, row * width + col

def grid_stride(tid, total, n):
    return list(range(tid, n, total))

def saxpy(a, x, y, blocks, threads):
    out = [None] * len(x)
    total = blocks * threads
    for b in range(blocks):
        for t in range(threads):
            tid = b * threads + t
            for i in grid_stride(tid, total, len(x)):
                out[i] = a * x[i] + y[i]
    return out`,
why:`Grid-stride loops are NVIDIA's recommended default: the same kernel works for any n, you can size the grid to the GPU (e.g. a few blocks per multiprocessor) rather than to the data, and a launch with one thread becomes an easy-to-debug serial loop. Thread 9 of 8 gets nothing, which is the bounds check doing its job.`,
w:["Launch exactly one thread per element and hope n fits.","Compute a global index from block and thread ids, and stride by the total thread count.",["col = bx·bdx + tx, row = by·bdy + ty","linear = row·width + col","grid-stride: range(tid, n, total)","tid = block·threads + thread"],"Striding by the block size instead of the total thread count: blocks then overlap and redo each other's work."]});

P({id:"ni39",tp:"eng",c:"gfx.cuda",t:"Launch shapes and Amdahl's law",d:"E",pr:1,
p:`Write <code>launch_2d(w, h, bx, by)</code> for an image kernel with bx × by thread blocks: return <code>(grid_x, grid_y, threads, idle)</code> where the grid sizes round up (⌈w/bx⌉, ⌈h/by⌉), threads is the total launched and idle the threads with no pixel. Then <code>amdahl(p, n)</code>: if a fraction p of a program can run in parallel on n processors, the speed-up is 1 / ((1 − p) + p / n), rounded to 2. And <code>max_speedup(p)</code>: the limit as n → ∞, 1 / (1 − p), rounded to 2 (return <code>float("inf")</code> when p = 1).`,
sig:"launch_2d(w, h, bx, by), amdahl(p, n), max_speedup(p)",
st:R`def launch_2d(w, h, bx, by):
    pass

def amdahl(p, n):
    pass

def max_speedup(p):
    pass`,
cons:["1 ≤ w, h ≤ 10⁵, 1 ≤ bx, by ≤ 1024","0 ≤ p ≤ 1, n ≥ 1"],
T:[["launch_2d(1920, 1080, 16, 16)","(120, 68, 2088960, 15360)"],["launch_2d(100, 100, 32, 8)","(4, 13, 13312, 3312)"],["[amdahl(0.95, 1), amdahl(0.95, 8), amdahl(0.95, 10000)]","[1.0, 5.93, 19.96]"],["[max_speedup(0.5), max_speedup(0.95), max_speedup(1) == float('inf')]","[2.0, 20.0, True]"]],
h:["Ceiling division: -(-w // bx).","threads = grid_x · grid_y · bx · by.","The serial part (1 − p) never gets faster."],
hz:["GPU launches are rounded up to whole blocks, so some threads at the edges do nothing (that's what the bounds check is for). Amdahl's law says the part of a program that stays serial caps the total speed-up, however many cores you add.","launch_2d uses ceiling division in each dimension and multiplies to get the total; idle is the total minus w·h. amdahl is one formula; max_speedup is the same with p/n → 0.","launch_2d: gx = −(−w // bx), gy = −(−h // by); threads = gx·gy·bx·by; idle = threads − w·h. amdahl: round(1 / ((1 − p) + p / n), 2). max_speedup: inf if p == 1 else round(1 / (1 − p), 2)."],
sol:R`def launch_2d(w, h, bx, by):
    gx, gy = -(-w // bx), -(-h // by)
    threads = gx * gy * bx * by
    return gx, gy, threads, threads - w * h

def amdahl(p, n):
    return round(1 / ((1 - p) + p / n), 2)

def max_speedup(p):
    return float("inf") if p == 1 else round(1 / (1 - p), 2)`,
why:`A 1080p frame with 16×16 blocks launches 68 rows of blocks for 67.5 rows of pixels: 15,360 idle threads. And a program that's 95% parallel can never run more than 20× faster, which is why moving the remaining CPU steps (and the data transfers) onto the GPU matters so much.`,
w:["Launch w·h / block threads and ignore the serial part.","Round launches up to whole blocks and bound the speed-up by the serial fraction.",["grid = ceil(w/bx) × ceil(h/by)","idle = launched − pixels","speed-up = 1/((1 − p) + p/n)","limit = 1/(1 − p)"],"Plain integer division for the grid: the last partial row and column of pixels never get processed."]});

P({id:"ni40",tp:"eng",c:"gfx.cuda",t:"Tiled matrix multiply: counting global memory loads",d:"H",pr:1,
p:`Simulate the classic shared-memory optimisation. For n×n matrices A and B, write <code>naive_loads(n)</code>: in a naive kernel each of the n² output elements reads a full row of A and a full column of B from global memory, so the number of loads is 2n³. Write <code>tiled_matmul(A, B, T)</code>: split C into T×T tiles (one thread block each). For each output tile, loop over the k-tiles: load the T×T tile of A (rows of this output tile, columns of this k-tile) and of B (rows of this k-tile, columns of this output tile) into 'shared memory', counting one global load per element that exists (tiles at the edges may be partial when T doesn't divide n; missing elements count as 0 and aren't loaded), then accumulate the partial products. Return <code>(C, loads)</code>. Finally <code>reduction_factor(n, T)</code>: naive loads ÷ tiled loads, rounded to 2.`,
sig:"naive_loads(n), tiled_matmul(A, B, T), reduction_factor(n, T)",
st:R`def naive_loads(n):
    pass

def tiled_matmul(A, B, T):
    pass

def reduction_factor(n, T):
    pass`,
cons:["1 ≤ n ≤ 64, A and B are n×n lists of numbers","1 ≤ T ≤ n"],
T:[["naive_loads(4)","128"],["tiled_matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]], 1)","([[19, 22], [43, 50]], 16)"],["tiled_matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]], 2)","([[19, 22], [43, 50]], 8)"],["tiled_matmul(I3, M3, 2)","([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 36)"],["[reduction_factor(16, 1), reduction_factor(16, 4), reduction_factor(16, 16)]","[1.0, 4.0, 16.0]"],["reduction_factor(10, 4)","3.33"],["tiled_matmul(M3, M3, 2)[0] == tiled_matmul(M3, M3, 3)[0]","True"]],
h:["Tile indexes go from 0 to ceil(n / T) − 1.","A tile covers rows ti·T … min(n, (ti + 1)·T) − 1.","Count loads when copying A and B elements into the tile buffers."],
hz:["In the naive kernel every thread reads its own row and column, so each element of A and B is fetched from slow global memory n times. Tiling has a block load a tile of A and a tile of B once into fast shared memory, and every thread in the block reuses them T times, cutting global loads by a factor of about T.","Loop over output tiles (ti, tj) and, inside, over k-tiles tk. Copy the relevant A and B elements into small tile buffers (counting loads, padding missing ones with 0), then for each (i, j) in the output tile add Σ_k a_tile[i][k]·b_tile[k][j]. Use ceiling division for the number of tiles.","nt = ceil(n / T). For ti, tj, tk in range(nt): build a_t[i][k] = A[ti·T + i][tk·T + k] if both indexes &lt; n (loads += 1) else 0, and b_t similarly with B[tk·T + k][tj·T + j]. Then for each i, j with r = ti·T + i &lt; n and c = tj·T + j &lt; n: C[r][c] += Σ a_t[i][k]·b_t[k][j]. reduction_factor: build zero matrices of size n, run tiled_matmul, divide 2n³ by its loads."],
setup:R`I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
M3 = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]`,
sol:R`import math

def naive_loads(n):
    return 2 * n ** 3

def tiled_matmul(A, B, T):
    n = len(A)
    nt = math.ceil(n / T)
    C = [[0] * n for _ in range(n)]
    loads = 0
    for ti in range(nt):
        for tj in range(nt):
            for tk in range(nt):
                a_t = [[0] * T for _ in range(T)]
                b_t = [[0] * T for _ in range(T)]
                for i in range(T):
                    for k in range(T):
                        r, c = ti * T + i, tk * T + k
                        if r < n and c < n:
                            a_t[i][k] = A[r][c]
                            loads += 1
                        r, c = tk * T + i, tj * T + k
                        if r < n and c < n:
                            b_t[i][k] = B[r][c]
                            loads += 1
                for i in range(T):
                    for j in range(T):
                        r, c = ti * T + i, tj * T + j
                        if r < n and c < n:
                            C[r][c] += sum(a_t[i][k] * b_t[k][j] for k in range(T))
    return C, loads

def reduction_factor(n, T):
    Z = [[0] * n for _ in range(n)]
    return round(naive_loads(n) / tiled_matmul(Z, Z, T)[1], 2)`,
why:`For 16×16 matrices, tiles of 4 cut global loads 4× and a single 16×16 tile cuts them 16×. Real kernels are limited by shared-memory size (typically 32×32 tiles of floats) and add register tiling, double buffering and tensor cores on top: that's the gap between a textbook kernel and cuBLAS.`,
w:["Compute each output element independently with its own row and column reads.","Load tiles of A and B once per block and reuse them for a whole tile of outputs.",["number of tiles = ceil(n/T)","for each output tile and k-tile, copy A and B tiles, counting real loads","pad missing edge elements with 0","accumulate partial products into C"],"Counting padded zeros as loads: partial edge tiles don't read memory outside the matrix."]});

PX("en37",{cons:["1 ≤ n ≤ 10⁹, 1 ≤ block ≤ 1024","0 ≤ block_idx, block_dim ≤ 1024","1 ≤ len(values) ≤ 10⁵"],hz:[
"A CUDA launch has a grid of blocks, each with blockDim threads; a thread's global id is blockIdx × blockDim + threadIdx. Launches round up to whole blocks, leaving some idle threads. A parallel reduction adds pairs in rounds, halving the number of active elements each round, so n values need about log₂ n rounds.",
"launch_config is a ceiling division plus a subtraction. global_ids is a list comprehension. For tree_sum, pad the array with zeros to the next power of two, then repeatedly halve the size, adding the upper half onto the lower half, counting rounds.",
"launch_config: blocks = ceil(n / block); return blocks, blocks·block − n. global_ids: [block_idx·block_dim + t for t in range(block_dim)]. tree_sum: size = next power of two ≥ len; a = values + zeros; steps = 0; while size &gt; 1: size //= 2; a[i] += a[i + size] for i &lt; size; steps += 1. Return (a[0], steps)."]});
PX("zf28",{cons:["stride ≥ 0, offset ≥ 0"],hz:[
"A warp's 32 loads are served in aligned 128-byte segments. If neighbouring threads read neighbouring 4-byte floats, the whole warp needs one segment (coalesced). Strides and misalignment spread the addresses over more segments, wasting bandwidth.",
"Compute each thread's byte address, 4·(offset + i·stride), map it to its segment by integer division by 128, and count distinct segments. Efficiency compares the 128 useful bytes with the bytes actually fetched (segments × 128).",
"transactions: len({(4·(offset + i·stride)) // 128 for i in range(32)}). efficiency: round(32·4 / (transactions(stride, offset)·128), 3)."]});

// ---------- gfx.ar ----------
P({id:"xi26",tp:"eng",c:"gfx.ar",t:"Smoothly blending head rotations with slerp (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Headsets predict and smooth orientation by interpolating quaternions (w, x, y, z). Fill the blanks in <code>slerp(q0, q1, t)</code> (spherical linear interpolation): normalise both; if their dot product is negative, negate q1 (q and −q are the same rotation, and this takes the shorter way round); if the dot is above 0.9995 the rotations are nearly equal, so lerp and normalise; otherwise with θ = acos(dot), the result is (sin((1 − t)θ)·q0 + sin(tθ)·q1) / sin θ. Return components rounded to 3. <code>angle_between(q0, q1)</code> is the rotation angle between two orientations in degrees, 2·acos(|dot|), rounded to 1. <code>axis_angle(axis, deg)</code> builds a quaternion.`,
sig:"slerp(q0, q1, t), angle_between(q0, q1), axis_angle(axis, deg)",
st:R`import math

def _norm(q):
    n = math.sqrt(sum(c * c for c in q))
    return tuple(c / n for c in q)

def axis_angle(axis, deg):
    ax = _norm(axis)
    h = math.radians(deg) / 2
    return (math.cos(h),) + tuple(math.sin(h) * a for a in ax)

def slerp(q0, q1, t):
    q0, q1 = _norm(q0), _norm(q1)
    d = sum(a * b for a, b in zip(q0, q1))
    if d < 0:
        q1, d = tuple(-c for c in q1), ___
    if d > 0.9995:
        r = _norm(tuple(a + (b - a) * t for a, b in zip(q0, q1)))
    else:
        th = math.acos(d)
        s0, s1 = math.sin((1 - t) * th), math.sin(___ * th)
        r = tuple((s0 * a + s1 * b) / math.sin(___) for a, b in zip(q0, q1))
    return tuple(round(c, 3) + 0.0 for c in r)

def angle_between(q0, q1):
    d = abs(sum(a * b for a, b in zip(_norm(q0), _norm(q1))))
    return round(math.degrees(2 * math.acos(min(1.0, ___))), 1)`,
T:[["slerp((1, 0, 0, 0), axis_angle((0, 0, 1), 90), 0.5)","(0.924, 0.0, 0.0, 0.383)"],["slerp((1, 0, 0, 0), axis_angle((0, 0, 1), 90), 0) == (1.0, 0.0, 0.0, 0.0)","True"],["angle_between((1, 0, 0, 0), slerp((1, 0, 0, 0), axis_angle((0, 1, 0), 120), 0.25))","30.0"],["slerp((1, 0, 0, 0), (-1, 0, 0, 0), 0.5)","(1.0, 0.0, 0.0, 0.0)"],["angle_between(axis_angle((0, 0, 1), 10), axis_angle((0, 0, 1), 350))","20.0"],["slerp(axis_angle((0, 0, 1), 10), axis_angle((0, 0, 1), 350), 0.5)","(1.0, 0.0, 0.0, 0.0)"]],
h:["Negating q1 also negates the dot product.","The second weight uses t.","Divide by sin θ."],
hz:["Interpolating Euler angles gives wobbly, uneven motion and can hit gimbal lock. Quaternions represent rotations as points on a 4-D sphere; slerp moves along the sphere at constant speed. Because q and −q are the same rotation, checking the dot product's sign picks the shorter of the two arcs.","Normalise, fix the sign, then either do a cheap normalised lerp (when the angle is tiny and sin θ ≈ 0 would be unstable) or apply the slerp weights. The angle between two orientations is twice the angle between their quaternions.","Blanks, in order: <code>-d</code>, <code>t</code>, <code>th</code>, <code>d</code>."],
sol:R`import math

def _norm(q):
    n = math.sqrt(sum(c * c for c in q))
    return tuple(c / n for c in q)

def axis_angle(axis, deg):
    ax = _norm(axis)
    h = math.radians(deg) / 2
    return (math.cos(h),) + tuple(math.sin(h) * a for a in ax)

def slerp(q0, q1, t):
    q0, q1 = _norm(q0), _norm(q1)
    d = sum(a * b for a, b in zip(q0, q1))
    if d < 0:
        q1, d = tuple(-c for c in q1), -d
    if d > 0.9995:
        r = _norm(tuple(a + (b - a) * t for a, b in zip(q0, q1)))
    else:
        th = math.acos(d)
        s0, s1 = math.sin((1 - t) * th), math.sin(t * th)
        r = tuple((s0 * a + s1 * b) / math.sin(th) for a, b in zip(q0, q1))
    return tuple(round(c, 3) + 0.0 for c in r)

def angle_between(q0, q1):
    d = abs(sum(a * b for a, b in zip(_norm(q0), _norm(q1))))
    return round(math.degrees(2 * math.acos(min(1.0, d))), 1)`,
why:`Rotations of 10° and 350° about z are only 20° apart, and slerp halfway between them gives the identity (0°), not 180°: that's the sign check at work. Headset runtimes use slerp to predict the pose at display time and engines use it to blend animations.`,
w:["Interpolate yaw, pitch and roll angles separately.","Slerp between unit quaternions, taking the shorter arc.",["normalise both","if dot &lt; 0, negate q1 and the dot","nearly equal: normalised lerp","else weights sin((1 − t)θ)/sin θ and sin(tθ)/sin θ"],"Skipping the sign check: half the time the interpolation spins the long way round."]});

P({id:"ni41",tp:"eng",c:"gfx.ar",t:"Eye positions, latency and pixels per degree",d:"E",pr:1,
p:`Three numbers every XR developer checks. <code>eyes(head, yaw_deg, ipd)</code>: the head is at (x, y, z) and turned by yaw about the vertical y axis; at yaw 0 it looks down −z and its right vector is (1, 0, 0); in general right = (cos yaw, 0, −sin yaw). Each eye sits ipd/2 along ∓right; return (left, right) eye positions, each component rounded to 4. <code>latency_ok(stages_ms, limit=20)</code>: return (total rounded to 2, total ≤ limit) for a motion-to-photon pipeline. <code>ppd(pixels, fov_deg)</code>: average pixels per degree across a display, rounded to 1 (human 20/20 vision resolves about 60).`,
sig:"eyes(head, yaw_deg, ipd), latency_ok(stages_ms, limit=20), ppd(pixels, fov_deg)",
st:R`def eyes(head, yaw_deg, ipd):
    pass

def latency_ok(stages_ms, limit=20):
    pass

def ppd(pixels, fov_deg):
    pass`,
cons:["ipd > 0 (metres)","stage times ≥ 0","pixels ≥ 1, 0 < fov_deg ≤ 360"],
T:[["eyes((0, 1.6, 0), 0, 0.064)","((-0.032, 1.6, 0.0), (0.032, 1.6, 0.0))"],["eyes((0, 1.6, 0), 90, 0.064)","((0.0, 1.6, 0.032), (0.0, 1.6, -0.032))"],["eyes((1, 1.7, 2), 180, 0.06)","((1.03, 1.7, 2.0), (0.97, 1.7, 2.0))"],["[latency_ok([2, 4, 11.1, 3]), latency_ok([1, 2, 8.3, 2])]","[(20.1, False), (13.3, True)]"],["[ppd(1832, 100), ppd(3840, 110)]","[18.3, 34.9]"]],
h:["right = (cos θ, 0, −sin θ) with θ in radians.","left = head − right·ipd/2.","pixels / fov_deg."],
hz:["Stereo rendering places two virtual cameras one interpupillary distance (IPD) apart, along the head's right vector, which turns with the head. Comfort depends on the total motion-to-photon latency staying under about 20 ms, and sharpness on pixels per degree.","Compute the right vector from the yaw, scale it by half the IPD, subtract it for the left eye and add it for the right. latency_ok sums the stages. ppd divides pixels by degrees.","eyes: r = (cos θ, 0, −sin θ); h = ipd/2; left = head − r·h, right = head + r·h, rounded to 4 (+ 0.0). latency_ok: total = sum; (round(total, 2), total ≤ limit). ppd: round(pixels / fov_deg, 1)."],
sol:R`import math

def eyes(head, yaw_deg, ipd):
    th = math.radians(yaw_deg)
    r = (math.cos(th), 0.0, -math.sin(th))
    h = ipd / 2
    left = tuple(round(p - c * h, 4) + 0.0 for p, c in zip(head, r))
    right = tuple(round(p + c * h, 4) + 0.0 for p, c in zip(head, r))
    return left, right

def latency_ok(stages_ms, limit=20):
    total = sum(stages_ms)
    return round(total, 2), total <= limit

def ppd(pixels, fov_deg):
    return round(pixels / fov_deg, 1)`,
why:`Turned 90° to the left (looking down −x), the eyes line up along z instead of x. Headsets around 18–25 pixels per degree look slightly soft next to the eye's ~60, which is why text in VR must be bigger, and why foveated rendering, which spends pixels only where you look, matters so much.`,
w:["Offset the eyes along the world x axis regardless of head rotation.","Offset along the head's rotated right vector; budget latency; compare pixel density with the eye.",["right = (cos yaw, 0, −sin yaw)","eyes at head ∓ right·ipd/2","sum latency stages and compare with the limit","pixels per degree = pixels / fov"],"Using the world x axis: when the user turns, the eyes end up one behind the other and stereo depth breaks."]});

PX("en38",{cons:["axis is non-zero","Angles in degrees","hz > 0, stage times ≥ 0"],hz:[
"A unit quaternion (w, x, y, z) = (cos(θ/2), sin(θ/2)·axis) represents a rotation by θ. Rotating a vector is q · (0, v) · q*, where q* negates the vector part, and multiplying quaternions composes rotations. Frame budgets are 1000/hz milliseconds.",
"quat normalises the axis and builds the half-angle form. qmul is the Hamilton product (four formulas). rotate wraps v as a pure quaternion, multiplies on both sides and returns the vector part. fits compares the sum of stage times with the budget.",
"quat: (cos h,) + sin h·axis/|axis| with h = radians(deg)/2. qmul: w = w1w2 − x1x2 − y1y2 − z1z2, x = w1x2 + x1w2 + y1z2 − z1y2, y = w1y2 − x1z2 + y1w2 + z1x2, z = w1z2 + x1y2 − y1x2 + z1w2. rotate: qmul(qmul(q, (0,) + v), conj)[1:], rounded. frame_budget_ms: round(1000/hz, 2). fits: sum(stage_ms) ≤ 1000/hz."]});
PX("zf29",{cons:["fx, fy > 0","depth > 0 for unproject"],hz:[
"A pinhole camera maps a 3-D point to pixels by dividing by depth (Z) and scaling by the focal lengths, then shifting by the principal point. AR uses these intrinsics to draw virtual objects over the camera image; unprojecting a pixel with a known depth recovers the 3-D point.",
"project applies the two formulas after rejecting points with Z ≤ 0. unproject inverts them: subtract the principal point, divide by the focal length and multiply by the depth.",
"project: if Z ≤ 0: None; return (round(fx·X/Z + cx, 1), round(fy·Y/Z + cy, 1)). unproject: (round((u − cx)·depth/fx, 3), round((v − cy)·depth/fy, 3), depth)."]});
}
