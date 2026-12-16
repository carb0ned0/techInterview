// Practice for the graphics and mobile lessons: colour spaces and blending, the DCT and
// zigzag order, GOP dependencies, projection and z-buffers, lighting, 2D transforms, the
// fixed-timestep loop, collisions, ray-sphere hits, Bézier curves, GPU thread indexing,
// quaternions; then navigation stacks, reducers, lifecycles, background work, list
// virtualisation, flex layout, service worker caching, offline sync and push delivery.

// ---------- gfx.color ----------
P({id:"en27",tp:"eng",c:"gfx.color",t:"Hex colours, grey levels and alpha blending",d:"E",pr:1,p:`Write <code>hex_to_rgb("#ff8800")</code> → (255, 136, 0) and <code>rgb_to_hex((255, 136, 0))</code> → "#ff8800"; <code>grey(rgb)</code> using perceptual luma round(0.299 R + 0.587 G + 0.114 B); and <code>over(fg, alpha, bg)</code>: alpha-composite fg on bg, each channel round(alpha × fg + (1 − alpha) × bg).`,
sig:"over(fg, alpha, bg)",st:R`def hex_to_rgb(h):
    pass

def rgb_to_hex(rgb):
    pass

def grey(rgb):
    pass

def over(fg, alpha, bg):
    pass`,
T:[["hex_to_rgb('#ff8800')","(255, 136, 0)"],["rgb_to_hex((0, 128, 255))","'#0080ff'"],["[grey(c) for c in [(255, 0, 0), (0, 255, 0), (0, 0, 255)]]","[76, 150, 29]"],["over((255, 0, 0), 0.25, (0, 0, 255))","(64, 0, 191)"]],
h:[`int(h[1:3], 16); format with f"{v:02x}".`],
sol:R`def hex_to_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def rgb_to_hex(rgb):
    return "#" + "".join(f"{v:02x}" for v in rgb)

def grey(rgb):
    r, g, b = rgb
    return round(0.299 * r + 0.587 * g + 0.114 * b)

def over(fg, alpha, bg):
    return tuple(round(alpha * f + (1 - alpha) * b) for f, b in zip(fg, bg))`,
why:`Images are grids of numbers. Eyes are most sensitive to green, so pure green looks twice as bright as pure red in greyscale. Alpha compositing ("over") is how every UI layer, sprite and video overlay is combined. Strictly, blending should happen in linear light rather than gamma-encoded sRGB values, which is why naive blends look too dark.`,
w:["Averaging R, G and B for greyscale.","Weight channels by perceived brightness; blend with alpha per channel.",["Parse/format hex pairs","Weighted luma","alpha·fg + (1−alpha)·bg"],"Real pipelines convert sRGB to linear before blending."]});

// ---------- gfx.jpeg ----------
P({id:"en28",tp:"eng",c:"gfx.jpeg",t:"The DCT and quantisation behind JPEG",d:"H",pr:1,p:`Write <code>dct(xs)</code>: the 1-D DCT-II of n values, X_k = c_k Σ x_i cos(π (2i + 1) k / 2n) with c_0 = √(1/n) and c_k = √(2/n), rounded to 2 decimals. Then <code>compress(xs, q)</code>: quantise each coefficient as round(X_k / q) and return the list of integers, and <code>zigzag(n)</code>: the order JPEG reads an n×n block, as a list of (row, col) going along anti-diagonals and alternating direction (starting (0,0), (0,1), (1,0), (2,0), (1,1), (0,2), …).`,
sig:"dct(xs)",st:R`import math

def dct(xs):
    pass

def compress(xs, q):
    pass

def zigzag(n):
    pass`,
T:[["dct([10, 10, 10, 10])","[20.0, 0.0, 0.0, 0.0]"],["dct([1, 2, 3, 4])","[5.0, -2.23, 0.0, -0.16]"],["compress([52, 55, 61, 66, 70, 61, 64, 73], 10)","[18, -1, -1, -1, 1, 0, 0, 0]"],["zigzag(3)","[(0, 0), (0, 1), (1, 0), (2, 0), (1, 1), (0, 2), (1, 2), (2, 1), (2, 2)]"]],
h:[`Zigzag: for diagonal s = r + c from 0 to 2n−2, list cells with r + c = s; reverse every other diagonal.`],
sol:R`import math

def dct(xs):
    n = len(xs)
    out = []
    for k in range(n):
        c = math.sqrt(1 / n) if k == 0 else math.sqrt(2 / n)
        out.append(round(c * sum(x * math.cos(math.pi * (2 * i + 1) * k / (2 * n)) for i, x in enumerate(xs)), 2) + 0.0)
    return out

def compress(xs, q):
    return [round(v / q) for v in dct(xs)]

def zigzag(n):
    order = []
    for s in range(2 * n - 1):
        cells = [(r, s - r) for r in range(n) if 0 <= s - r < n]
        order += cells if s % 2 else cells[::-1]
    return order`,
why:`Smooth image regions have most of their energy in a few low-frequency DCT coefficients. JPEG quantises the high frequencies coarsely (our eyes barely notice), producing many zeros; reading the block in zigzag order groups those zeros at the end, where run-length and entropy coding squash them. That's lossy compression: quantisation throws information away, and blocking artefacts appear at high compression.`,
w:["Storing every pixel value with full precision.","Transform to frequencies, quantise away detail the eye won't miss, encode the zeros cheaply.",["DCT-II with orthonormal scaling","Divide by the quantiser and round","Zigzag to cluster high-frequency zeros"],"A constant signal has only a DC coefficient."]});

// ---------- gfx.video ----------
P({id:"en29",tp:"eng",c:"gfx.video",t:"Which frames does a decoder need?",d:"M",pr:1,p:`A GOP is a string of frame types like "IBBPBBP" in display order. I frames are self-contained; P frames reference the previous I or P frame; B frames reference both the previous and the next I/P frame. Write <code>needed(gop, k)</code> returning the sorted indexes of all frames that must be decoded to show frame k (including k, following references recursively). Then <code>stream_mb(bitrate_mbps, minutes)</code>: size in megabytes, rounded to 1 decimal.`,
sig:"needed(gop, k)",st:R`def needed(gop, k):
    pass

def stream_mb(bitrate_mbps, minutes):
    pass`,
T:[["needed('IBBPBBP', 0)","[0]"],["needed('IBBPBBP', 6)","[0, 3, 6]"],["needed('IBBPBBP', 4)","[0, 3, 4, 6]"],["needed('IPPPIPP', 6)","[4, 5, 6]"],["stream_mb(5, 10)","375.0"]],
h:[`refs(i): for P, the nearest earlier I/P; for B, the nearest earlier and later I/P. DFS from k.`],
sol:R`def needed(gop, k):
    def refs(i):
        t = gop[i]
        if t == "I":
            return []
        prev = next(j for j in range(i - 1, -1, -1) if gop[j] in "IP")
        if t == "P":
            return [prev]
        nxt = next((j for j in range(i + 1, len(gop)) if gop[j] in "IP"), None)
        return [prev] + ([nxt] if nxt is not None else [])
    seen, stack = set(), [k]
    while stack:
        i = stack.pop()
        if i not in seen:
            seen.add(i)
            stack += refs(i)
    return sorted(seen)

def stream_mb(bitrate_mbps, minutes):
    return round(bitrate_mbps * minutes * 60 / 8, 1)`,
why:`Video codecs save space by storing differences from other frames: B frames are the smallest, I frames the largest. That's why seeking jumps to keyframes, why one corrupted I frame smears the following seconds, and why streaming sets keyframe intervals (2–4 s) to match segment boundaries for adaptive bitrate switching.`,
w:["Thinking each video frame is a full image.","Frames reference other frames; decode the reference chain.",["P → previous anchor","B → previous and next anchors","Follow references to an I frame"],"B frames force decoding a later frame first: decode order differs from display order."]});

// ---------- gfx.pipeline ----------
P({id:"en30",tp:"eng",c:"gfx.pipeline",t:"Project points and resolve depth with a z-buffer",d:"M",pr:1,p:`Write <code>project(point, f, width, height)</code>: a camera at the origin looks down −z; a point (x, y, z) with z &lt; 0 maps to screen pixel (round(width/2 + f·x/−z), round(height/2 − f·y/−z)); return None if z ≥ 0 (behind the camera). Then <code>zbuffer(fragments, width, height)</code>: fragments are (x, y, depth, colour); keep for each pixel the colour of the nearest fragment (smallest depth); return rows of colours with "." for empty pixels, as a list of strings.`,
sig:"zbuffer(fragments, width, height)",st:R`def project(point, f, width, height):
    pass

def zbuffer(fragments, width, height):
    pass`,
T:[["project((0, 0, -5), 100, 640, 480)","(320, 240)"],["project((1, 1, -2), 100, 640, 480)","(370, 190)"],["project((1, 1, 3), 100, 640, 480)","None"],["zbuffer([(0, 0, 5.0, 'R'), (1, 0, 2.0, 'R'), (1, 0, 1.0, 'B'), (2, 1, 3.0, 'G'), (0, 0, 9.0, 'B')], 3, 2)","['RB.', '..G']"]],
h:[`Keep a depth grid initialised to infinity.`],
sol:R`def project(point, f, width, height):
    x, y, z = point
    if z >= 0:
        return None
    return round(width / 2 + f * x / -z), round(height / 2 - f * y / -z)

def zbuffer(fragments, width, height):
    depth = [[float("inf")] * width for _ in range(height)]
    color = [["."] * width for _ in range(height)]
    for x, y, d, c in fragments:
        if d < depth[y][x]:
            depth[y][x], color[y][x] = d, c
    return ["".join(row) for row in color]`,
why:`GPUs transform vertices (perspective divides by depth, so far things look smaller), rasterise triangles into fragments, and use a depth buffer to decide what's visible per pixel, regardless of draw order. Precision of the depth buffer is why distant overlapping surfaces flicker (z-fighting).`,
w:["Sorting all objects back to front (painter's algorithm), which fails for intersecting shapes.","Project with a perspective divide; keep the nearest depth per pixel.",["Divide x and y by −z, scale by focal length","Screen y grows downward","Depth test per fragment"],"Points behind the camera must be clipped, not projected."]});

// ---------- gfx.shaders ----------
P({id:"en31",tp:"eng",c:"gfx.shaders",t:"Write a lighting shader (Phong)",d:"M",pr:1,p:`Write <code>shade(normal, light_dir, view_dir, base, ambient=0.1, shininess=16)</code> returning an RGB tuple of ints clamped to 0–255: normalise the vectors; diffuse = max(0, n·l); reflect r = 2(n·l)n − l; specular = max(0, r·v)^shininess (0 if n·l ≤ 0); colour = base × (ambient + diffuse) + 255 × 0.5 × specular per channel, rounded. Vectors point away from the surface.`,
sig:"shade(normal, light_dir, view_dir, base, ambient=0.1, shininess=16)",
T:[["shade((0, 0, 1), (0, 0, 1), (0, 0, 1), (200, 50, 50))","(255, 182, 182)"],["shade((0, 0, 1), (0, 0, -1), (0, 0, 1), (200, 50, 50))","(20, 5, 5)"],["shade((0, 0, 1), (1, 0, 1), (0, 0, 1), (100, 100, 100))","(81, 81, 81)"]],
h:[`Write small helpers dot, norm and scale. Clamp with max(0, min(255, v)).`],
sol:R`import math
def shade(normal, light_dir, view_dir, base, ambient=0.1, shininess=16):
    def norm(v):
        l = math.sqrt(sum(c * c for c in v))
        return tuple(c / l for c in v)
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))
    n, l, v = norm(normal), norm(light_dir), norm(view_dir)
    ndl = dot(n, l)
    diffuse = max(0.0, ndl)
    spec = 0.0
    if ndl > 0:
        r = tuple(2 * ndl * nc - lc for nc, lc in zip(n, l))
        spec = max(0.0, dot(r, v)) ** shininess
    return tuple(max(0, min(255, round(b * (ambient + diffuse) + 255 * 0.5 * spec))) for b in base)`,
why:`A fragment shader runs this kind of function for every pixel, millions of times per frame, in parallel on the GPU. Ambient fakes indirect light, diffuse depends on the angle to the light (Lambert), and specular adds the shiny highlight. Modern engines use physically based rendering, but the vector maths is the same.`,
w:["Colouring every pixel of an object the same flat colour.","Compute light per pixel from the normal, light and view directions.",["Normalise vectors","Diffuse = max(0, n·l)","Specular from the reflection vector"],"A light behind the surface gives only ambient."]});

// ---------- gfx.math ----------
P({id:"en32",tp:"eng",c:"gfx.math",t:"2D transforms and field of view",d:"M",pr:1,p:`Using 3×3 homogeneous matrices (lists of rows): write <code>translate(tx, ty)</code>, <code>rotate(deg)</code> (counter-clockwise), <code>scale(sx, sy)</code>, <code>matmul(a, b)</code>, and <code>apply(m, point)</code> returning the transformed point rounded to 2 decimals. Then <code>in_view(pos, facing_deg, fov_deg, target, max_dist)</code>: True if target is within max_dist and the angle between the facing direction and the direction to the target is at most fov/2 (use the dot product).`,
sig:"apply(m, point)",st:R`import math

def translate(tx, ty):
    pass

def rotate(deg):
    pass

def scale(sx, sy):
    pass

def matmul(a, b):
    pass

def apply(m, point):
    pass

def in_view(pos, facing_deg, fov_deg, target, max_dist):
    pass`,
T:[["apply(rotate(90), (1, 0))","(0.0, 1.0)"],["apply(matmul(translate(5, 0), rotate(90)), (1, 0))","(5.0, 1.0)"],["apply(matmul(rotate(90), translate(5, 0)), (1, 0))","(0.0, 6.0)"],["apply(scale(2, 3), (1, 1))","(2.0, 3.0)"],["[in_view((0, 0), 0, 90, t, 10) for t in [(5, 1), (5, 6), (0, 5), (20, 0)]]","[True, False, False, False]"]],
h:[`matmul(a, b) applied to a point means "b first, then a".`],
sol:R`import math

def translate(tx, ty):
    return [[1, 0, tx], [0, 1, ty], [0, 0, 1]]

def rotate(deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]]

def scale(sx, sy):
    return [[sx, 0, 0], [0, sy, 0], [0, 0, 1]]

def matmul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

def apply(m, point):
    x, y = point
    v = (x, y, 1)
    return tuple(round(sum(m[i][k] * v[k] for k in range(3)), 2) + 0.0 for i in range(2))

def in_view(pos, facing_deg, fov_deg, target, max_dist):
    dx, dy = target[0] - pos[0], target[1] - pos[1]
    dist = math.hypot(dx, dy)
    if dist == 0:
        return True
    if dist > max_dist:
        return False
    fx, fy = math.cos(math.radians(facing_deg)), math.sin(math.radians(facing_deg))
    cos_angle = (dx * fx + dy * fy) / dist
    return cos_angle >= math.cos(math.radians(fov_deg / 2)) - 1e-9`,
why:`Homogeneous coordinates let translation, rotation and scaling all be matrix multiplications, so a whole chain collapses into one matrix applied to every vertex. Order matters: rotate-then-translate differs from translate-then-rotate. The dot product turns "is the enemy in front of me?" into one multiplication and a comparison with cos(fov/2), no trigonometry per target.`,
w:["Hand-coding each transform and getting the order wrong.","Represent transforms as 3×3 matrices; compose by multiplication.",["Build translate/rotate/scale matrices","Multiply to compose (rightmost first)","Field of view via the dot product"],"(5, 6) is about 50° off-axis, outside a 90° field of view."]});

// ---------- gfx.gameloop ----------
P({id:"en33",tp:"eng",c:"gfx.gameloop",t:"Fixed timestep with an accumulator",d:"M",pr:1,p:`Write <code>run_loop(frame_times, dt, max_steps=5)</code>: frame_times are the real seconds each rendered frame took. Each frame adds its time to an accumulator, then runs physics updates of exactly dt while accumulator ≥ dt (at most max_steps per frame; if the cap is hit, drop the leftover time to avoid a spiral of death). After updating, the render interpolation factor alpha = accumulator / dt. Return a list of <code>(updates, alpha rounded to 2)</code> per frame.`,
sig:"run_loop(frame_times, dt, max_steps=5)",
T:[["run_loop([0.016, 0.016, 0.016], 0.01)","[(1, 0.6), (2, 0.2), (1, 0.8)]"],["run_loop([0.5], 0.01)","[(5, 0.0)]"],["run_loop([0.004, 0.004, 0.004], 0.01)","[(0, 0.4), (0, 0.8), (1, 0.2)]"]],
h:[`Floating-point: compare with a small tolerance, or work in integer microseconds.`],
sol:R`def run_loop(frame_times, dt, max_steps=5):
    acc, out = 0.0, []
    for ft in frame_times:
        acc += ft
        steps = 0
        while acc >= dt - 1e-12 and steps < max_steps:
            acc -= dt
            steps += 1
        if steps == max_steps and acc >= dt:
            acc = 0.0
        out.append((steps, round(max(acc, 0.0) / dt, 2) + 0.0))
    return out`,
why:`Tying physics to frame rate makes games run faster on fast machines and explode on slow frames. A fixed timestep keeps physics deterministic and stable, while rendering runs as fast as possible and interpolates between the last two physics states using alpha. The step cap prevents a slow frame from causing ever more catch-up work.`,
w:["position += velocity each frame, so speed depends on frame rate.","Accumulate real time; step physics in fixed increments; interpolate rendering.",["Add frame time to the accumulator","Step while ≥ dt, up to a cap","alpha = leftover / dt"],"Without the cap, one long frame can freeze the game permanently."]});

// ---------- gfx.physics ----------
P({id:"en34",tp:"eng",c:"gfx.physics",t:"Collisions and a bouncing ball",d:"M",pr:1,p:`Write <code>aabb_overlap(a, b)</code> for boxes (x, y, w, h); <code>circle_rect(cx, cy, r, rect)</code> using the closest point on the rectangle; and <code>bounce(y, vy, g, dt, steps, restitution)</code>: semi-implicit Euler (vy += g·dt, then y += vy·dt) for a ball above a floor at y = 0 (g negative); when y &lt; 0, set y = 0 and vy = −vy × restitution. Return the list of y positions rounded to 2 decimals.`,
sig:"bounce(y, vy, g, dt, steps, restitution)",st:R`def aabb_overlap(a, b):
    pass

def circle_rect(cx, cy, r, rect):
    pass

def bounce(y, vy, g, dt, steps, restitution):
    pass`,
T:[["[aabb_overlap((0, 0, 2, 2), b) for b in [(1, 1, 2, 2), (2, 0, 1, 1), (3, 3, 1, 1)]]","[True, False, False]"],["[circle_rect(cx, cy, 1, (0, 0, 4, 2)) for cx, cy in [(5, 1), (5.5, 1), (4.6, 2.6), (2, 1)]]","[True, False, True, True]"],["bounce(1.0, 0.0, -10, 0.1, 6, 0.5)","[0.9, 0.7, 0.4, 0.0, 0.1, 0.1]"]],
h:[`Closest point: clamp the circle centre into the rectangle; compare the squared distance with r².`],
sol:R`def aabb_overlap(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    return ax < bx + bw and bx < ax + aw and ay < by + bh and by < ay + ah

def circle_rect(cx, cy, r, rect):
    x, y, w, h = rect
    px, py = max(x, min(cx, x + w)), max(y, min(cy, y + h))
    return (cx - px) ** 2 + (cy - py) ** 2 <= r * r

def bounce(y, vy, g, dt, steps, restitution):
    out = []
    for _ in range(steps):
        vy += g * dt
        y += vy * dt
        if y < 0:
            y, vy = 0.0, -vy * restitution
        out.append(round(y, 2) + 0.0)
    return out`,
why:`Games check collisions with simple shapes (boxes, circles) long before precise meshes, and use spatial grids or trees to avoid testing every pair. Semi-implicit Euler (velocity first, then position) is the standard cheap integrator because it stays stable where plain Euler gains energy. Fast objects can tunnel through thin walls between steps, which continuous collision detection fixes.`,
w:["Pixel-perfect collision checks on everything.","Simple shape tests, and update velocity before position.",["AABB: overlap on both axes","Circle-rect: clamp to the closest point","Euler step with a bounce"],"Touching edges (x + w == other x) count as not overlapping here."]});

// ---------- gfx.raytracing ----------
P({id:"en35",tp:"eng",c:"gfx.raytracing",t:"Ray–sphere intersection and a tiny render",d:"M",pr:1,p:`Write <code>hit_sphere(origin, direction, center, radius)</code> returning the nearest positive t where the ray origin + t·direction hits the sphere (solve the quadratic), rounded to 3 decimals, or None. Then <code>render(w, h)</code>: for each pixel (i, j) shoot a ray from (0, 0, 0) toward (−1 + 2(i + 0.5)/w, 1 − 2(j + 0.5)/h, −1) at a sphere centred (0, 0, −2) of radius 1; return rows of "#" for hits and "." for misses.`,
sig:"hit_sphere(origin, direction, center, radius)",st:R`import math

def hit_sphere(origin, direction, center, radius):
    pass

def render(w, h):
    pass`,
T:[["hit_sphere((0, 0, 0), (0, 0, -1), (0, 0, -3), 1)","2.0"],["hit_sphere((0, 0, 0), (0, 1, 0), (0, 0, -3), 1)","None"],["hit_sphere((0, 0, -3), (0, 0, -1), (0, 0, -3), 1)","1.0"],["render(11, 7)","['...........', '.....#.....', '...#####...', '..#######..', '...#####...', '.....#.....', '...........']"]],
h:[`a = d·d, b = 2 d·(o − c), c = (o − c)·(o − c) − r². Try the smaller root first, then the larger (the ray may start inside).`],
sol:R`import math

def hit_sphere(origin, direction, center, radius):
    oc = [o - c for o, c in zip(origin, center)]
    a = sum(d * d for d in direction)
    b = 2 * sum(d * o for d, o in zip(direction, oc))
    c = sum(o * o for o in oc) - radius * radius
    disc = b * b - 4 * a * c
    if disc < 0:
        return None
    for t in ((-b - math.sqrt(disc)) / (2 * a), (-b + math.sqrt(disc)) / (2 * a)):
        if t > 1e-9:
            return round(t, 3)
    return None

def render(w, h):
    rows = []
    for j in range(h):
        row = ""
        for i in range(w):
            d = (-1 + 2 * (i + 0.5) / w, 1 - 2 * (j + 0.5) / h, -1)
            row += "#" if hit_sphere((0, 0, 0), d, (0, 0, -2), 1) is not None else "."
        rows.append(row)
    return rows`,
why:`Ray tracing follows light backwards from the camera through each pixel and asks what it hits; reflections, refractions and shadows fall out naturally by casting more rays. It used to be offline-only (films); GPUs with RT cores now do it in real time, with denoisers cleaning up the few samples per pixel.`,
w:["Thinking ray tracing needs special software.","Shoot a ray per pixel; solve geometry intersections analytically.",["Set up the quadratic","Discriminant < 0 → miss","Nearest positive root"],"A ray starting inside the sphere hits on the far side (the larger root)."]});

// ---------- gfx.bezier ----------
P({id:"en36",tp:"eng",c:"gfx.bezier",t:"Bézier curves with de Casteljau",d:"M",pr:1,p:`Write <code>bezier(points, t)</code> evaluating a Bézier curve of any degree at t with de Casteljau's algorithm (repeated linear interpolation), returning a point rounded to 3 decimals. Then <code>flatten(points, n)</code> returning n + 1 evenly spaced samples (t = 0, 1/n, …, 1), and <code>length(points, n)</code>: the polyline length of the flattened curve, rounded to 3 decimals.`,
sig:"bezier(points, t)",st:R`def bezier(points, t):
    pass

def flatten(points, n):
    pass

def length(points, n):
    pass`,
setup:R`CURVE = [(0, 0), (0, 1), (1, 1), (1, 0)]`,
T:[["bezier(CURVE, 0.5)","(0.5, 0.75)"],["bezier(CURVE, 0)","(0.0, 0.0)"],["bezier([(0, 0), (10, 0)], 0.3)","(3.0, 0.0)"],["flatten([(0, 0), (2, 2), (4, 0)], 2)","[(0.0, 0.0), (2.0, 1.0), (4.0, 0.0)]"],["length(CURVE, 100)","2.0"]],
h:[`While more than one point remains, replace the list with lerps of neighbouring pairs.`],
sol:R`import math

def bezier(points, t):
    pts = [tuple(map(float, p)) for p in points]
    while len(pts) > 1:
        pts = [tuple(a + (b - a) * t for a, b in zip(p, q)) for p, q in zip(pts, pts[1:])]
    return tuple(round(c, 3) + 0.0 for c in pts[0])

def flatten(points, n):
    return [bezier(points, i / n) for i in range(n + 1)]

def length(points, n):
    s = flatten(points, n)
    return round(sum(math.dist(a, b) for a, b in zip(s, s[1:])), 3)`,
why:`Bézier curves describe every font glyph, SVG path, vector logo and animation easing curve. De Casteljau's repeated interpolation is numerically stable and also splits curves in two. Renderers flatten curves into short line segments; the number of segments trades smoothness for speed.`,
w:["Storing curves as thousands of points.","Store a few control points; evaluate by repeated interpolation.",["Lerp neighbouring pairs until one point remains","Sample t evenly to flatten","Sum segment lengths"],"Even t spacing doesn't mean even spacing along the curve."]});

// ---------- gfx.cuda ----------
P({id:"en37",tp:"eng",c:"gfx.cuda",t:"GPU thread indexing and parallel reduction",d:"M",pr:1,p:`Write <code>launch_config(n, block)</code> returning <code>(blocks, idle_threads)</code> for a 1-D kernel over n elements: blocks = ceil(n / block). Write <code>global_ids(block_idx, block_dim)</code> returning the global thread ids in that block (blockIdx × blockDim + threadIdx). Then <code>tree_sum(values)</code> simulating a parallel reduction: in each step, element i adds element i + stride for all i &lt; stride, with stride halving from the next power of two ÷ 2 (treat missing elements as 0); return <code>(total, steps)</code>.`,
sig:"tree_sum(values)",st:R`import math

def launch_config(n, block):
    pass

def global_ids(block_idx, block_dim):
    pass

def tree_sum(values):
    pass`,
T:[["launch_config(1000, 256)","(4, 24)"],["global_ids(2, 4)","[8, 9, 10, 11]"],["tree_sum([1, 2, 3, 4, 5, 6, 7, 8])","(36, 3)"],["tree_sum([5, 1, 2])","(8, 2)"],["tree_sum([7])","(7, 0)"]],
h:[`Pad to a power of two with zeros; while size > 1, halve.`],
sol:R`import math

def launch_config(n, block):
    blocks = math.ceil(n / block)
    return blocks, blocks * block - n

def global_ids(block_idx, block_dim):
    return [block_idx * block_dim + t for t in range(block_dim)]

def tree_sum(values):
    size = 1
    while size < len(values):
        size *= 2
    a = list(values) + [0] * (size - len(values))
    steps = 0
    while size > 1:
        size //= 2
        for i in range(size):
            a[i] += a[i + size]
        steps += 1
    return a[0], steps`,
why:`GPUs run thousands of threads at once, grouped into blocks; each thread computes its global index to pick its element, and kernels must guard against the idle threads past the end. Summing a million numbers takes 20 parallel steps instead of a million sequential ones. Performance also depends on memory: neighbouring threads should read neighbouring addresses (coalescing).`,
w:["Looping over elements one by one on a GPU.","One thread per element; combine results in log₂(n) parallel steps.",["Blocks = ceil(n / block size)","global id = block × blockDim + thread","Halve the active range each step"],"Always guard with if (i < n) in the kernel."]});

// ---------- gfx.ar ----------
P({id:"en38",tp:"eng",c:"gfx.ar",t:"Quaternion rotation and the VR frame budget",d:"H",pr:1,p:`Write <code>quat(axis, deg)</code> returning a unit quaternion (w, x, y, z) for a rotation about a (normalised) axis; <code>qmul(a, b)</code> (Hamilton product); and <code>rotate(v, q)</code> computing q · (0, v) · q* and returning the vector rounded to 3 decimals. Then <code>frame_budget_ms(hz)</code> rounded to 2 decimals, and <code>fits(hz, stage_ms)</code>: True if the sum of pipeline stage times fits in the frame budget.`,
sig:"rotate(v, q)",st:R`import math

def quat(axis, deg):
    pass

def qmul(a, b):
    pass

def rotate(v, q):
    pass

def frame_budget_ms(hz):
    pass

def fits(hz, stage_ms):
    pass`,
T:[["rotate((1, 0, 0), quat((0, 0, 1), 90))","(0.0, 1.0, 0.0)"],["rotate((1, 0, 0), qmul(quat((0, 0, 1), 90), quat((0, 0, 1), 90)))","(-1.0, 0.0, 0.0)"],["rotate((0, 0, -1), quat((0, 1, 0), 90))","(-1.0, 0.0, 0.0)"],["frame_budget_ms(90)","11.11"],["[fits(90, [2, 6, 2.5]), fits(120, [2, 6, 2.5])]","[True, False]"]],
h:[`q = (cos(θ/2), sin(θ/2)·axis). Conjugate: (w, −x, −y, −z).`],
sol:R`import math

def quat(axis, deg):
    n = math.sqrt(sum(a * a for a in axis))
    h = math.radians(deg) / 2
    return (math.cos(h),) + tuple(math.sin(h) * a / n for a in axis)

def qmul(a, b):
    w1, x1, y1, z1 = a
    w2, x2, y2, z2 = b
    return (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
            w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
            w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
            w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2)

def rotate(v, q):
    conj = (q[0], -q[1], -q[2], -q[3])
    r = qmul(qmul(q, (0.0,) + tuple(v)), conj)
    return tuple(round(c, 3) + 0.0 for c in r[1:])

def frame_budget_ms(hz):
    return round(1000 / hz, 2)

def fits(hz, stage_ms):
    return sum(stage_ms) <= 1000 / hz`,
why:`Headsets track head orientation as quaternions: they compose cleanly, interpolate smoothly (slerp) and avoid gimbal lock, unlike Euler angles. VR must render two views within 11 ms at 90 Hz (8.3 ms at 120 Hz) with low motion-to-photon latency, or users feel sick; reprojection (timewarp) re-aims the last frame using the newest head pose when a frame is late.`,
w:["Storing orientation as three Euler angles and composing them.","Use unit quaternions; rotate with q·v·q*.",["Build q from axis and angle","Hamilton product composes rotations","Budget = 1000 / Hz ms"],"Composing two 90° rotations gives 180°."]});

// ---------- mobile.ios ----------
P({id:"en39",tp:"eng",c:"mobile.ios",t:"A navigation stack with deep links",d:"M",pr:1,p:`Model a NavigationStack. Write <code>Nav()</code> with <code>push(screen)</code>, <code>pop()</code> (never pops the root "home"; returns the popped screen or None), <code>pop_to_root()</code>, <code>path()</code> (the list of screens), and <code>open_url(url)</code> handling deep links like "myapp://product/42/reviews": reset to root, then push "product:42", then "reviews" if present; for "myapp://settings" push "settings"; unknown hosts leave the stack unchanged and return False (True otherwise).`,
sig:"Nav()",st:R`class Nav:
    def __init__(self):
        pass

    def push(self, screen):
        pass

    def pop(self):
        pass

    def pop_to_root(self):
        pass

    def path(self):
        pass

    def open_url(self, url):
        pass`,
T:[["(lambda n: (n.push('cart'), n.push('checkout'), n.pop(), n.path())[2:])(Nav())","('checkout', ['home', 'cart'])"],["(lambda n: (n.pop(), n.path()))(Nav())","(None, ['home'])"],["(lambda n: (n.push('search'), n.open_url('myapp://product/42/reviews'), n.path())[1:])(Nav())","(True, ['home', 'product:42', 'reviews'])"],["(lambda n: (n.push('a'), n.open_url('myapp://unknown/1'), n.path())[1:])(Nav())","(False, ['home', 'a'])"]],
h:[`Strip "myapp://" and split the rest on "/".`],
sol:R`class Nav:
    def __init__(self):
        self.stack = ["home"]

    def push(self, screen):
        self.stack.append(screen)

    def pop(self):
        return self.stack.pop() if len(self.stack) > 1 else None

    def pop_to_root(self):
        del self.stack[1:]

    def path(self):
        return list(self.stack)

    def open_url(self, url):
        parts = url.removeprefix("myapp://").split("/")
        if parts[0] == "product" and len(parts) >= 2:
            self.pop_to_root()
            self.push("product:" + parts[1])
            if len(parts) > 2 and parts[2] == "reviews":
                self.push("reviews")
            return True
        if parts[0] == "settings":
            self.pop_to_root()
            self.push("settings")
            return True
        return False`,
why:`SwiftUI's NavigationStack (and Compose Navigation) model navigation as data: a path array you can inspect, save and restore. That makes deep links (from emails, notifications, universal links) a matter of building the right stack, so Back still goes somewhere sensible. Unknown links must fail gracefully rather than crash.`,
w:["Imperatively presenting screens from wherever, so deep links leave a broken back stack.","Model navigation as a stack of values; deep links rebuild the stack.",["Push/pop with a protected root","Parse the URL into parts","Reset, then push the screens the link describes"],"Back from a deep-linked product should go home, not exit."]});

// ---------- mobile.android ----------
P({id:"en40",tp:"eng",c:"mobile.android",t:"Unidirectional data flow for a login screen",d:"M",pr:1,p:`Write a pure reducer <code>reduce(state, action)</code> for a login ViewModel. State is a dict <code>{"email", "password", "loading", "error", "logged_in"}</code>. Actions: ("email", text), ("password", text), ("submit",) → if email lacks "@" set error "Invalid email", elif password shorter than 8 set error "Password too short", else loading True and error None; ("success",) → loading False, logged_in True; ("failure", message) → loading False, error message. Typing clears the error. Never mutate the input state. Also <code>can_submit(state)</code>: both fields non-empty and not loading.`,
sig:"reduce(state, action)",st:R`INITIAL = {"email": "", "password": "", "loading": False, "error": None, "logged_in": False}

def reduce(state, action):
    pass

def can_submit(state):
    pass`,
setup:R`def run(actions):
    s = dict(INITIAL)
    for a in actions:
        s = reduce(s, a)
    return s`,
T:[["run([('email', 'ann'), ('password', 'secret123'), ('submit',)])['error']","'Invalid email'"],["run([('email', 'a@b.io'), ('password', 'secret123'), ('submit',)])['loading']","True"],["run([('email', 'a@b.io'), ('password', 'secret123'), ('submit',), ('failure', 'Wrong password'), ('password', 'x')])","{'email': 'a@b.io', 'password': 'x', 'loading': False, 'error': None, 'logged_in': False}"],["run([('email', 'a@b.io'), ('password', 'secret123'), ('submit',), ('success',)])['logged_in']","True"],["(lambda s: (reduce(s, ('email', 'z')), s['email'])[1])(dict(INITIAL))","''"],["[can_submit(run(a)) for a in [[('email', 'a')], [('email', 'a'), ('password', 'b')], [('email', 'a@b'), ('password', '12345678'), ('submit',)]]]","[False, True, False]"]],
h:[`Start each branch with s = dict(state) and return s.`],
sol:R`INITIAL = {"email": "", "password": "", "loading": False, "error": None, "logged_in": False}

def reduce(state, action):
    s = dict(state)
    kind = action[0]
    if kind in ("email", "password"):
        s[kind], s["error"] = action[1], None
    elif kind == "submit":
        if "@" not in s["email"]:
            s["error"] = "Invalid email"
        elif len(s["password"]) < 8:
            s["error"] = "Password too short"
        else:
            s["loading"], s["error"] = True, None
    elif kind == "success":
        s["loading"], s["logged_in"] = False, True
    elif kind == "failure":
        s["loading"], s["error"] = False, action[1]
    return s

def can_submit(state):
    return bool(state["email"] and state["password"]) and not state["loading"]`,
why:`Jetpack Compose and SwiftUI render UI as a function of state. Keeping that state in a ViewModel updated by a pure reducer (events in, new state out) makes every screen state reproducible and testable without a device, survives configuration changes like rotation, and removes the bugs of scattered mutable UI fields.`,
w:["Updating text fields, spinners and error labels directly from callbacks.","UI = f(state); events go through a pure reducer to produce new state.",["Copy the state","Handle each action","Validation on submit; typing clears errors"],"Never mutate the incoming state: copy first."]});

// ---------- mobile.lifecycle ----------
P({id:"en41",tp:"eng",c:"mobile.lifecycle",t:"Lifecycle events and deferred background work",d:"M",pr:1,p:`Part 1: write <code>lifecycle(events)</code> for an Android-style activity starting in "created". Transitions: start: created/stopped → started; resume: started → resumed; pause: resumed → started; stop: started → stopped; destroy: stopped/created → destroyed. Return the list of states after each event, raising ValueError for an invalid transition. Part 2: <code>schedule(jobs, conditions)</code>: jobs are dicts with name and constraints (subset of "charging", "unmetered", "idle"); conditions is a list of (time, set of satisfied constraints). Each job runs at the first time all its constraints hold; return name → time (None if never), sorted by name.`,
sig:"lifecycle(events)",st:R`def lifecycle(events):
    pass

def schedule(jobs, conditions):
    pass`,
setup:R`def raises(f):
    try:
        f()
    except ValueError:
        return True
    return False
JOBS = [{"name": "backup", "constraints": {"charging", "unmetered"}}, {"name": "sync", "constraints": {"unmetered"}},
        {"name": "ml-index", "constraints": {"charging", "idle", "unmetered"}}, {"name": "ping", "constraints": set()}]
COND = [(0, set()), (10, {"unmetered"}), (20, {"charging"}), (30, {"charging", "unmetered"})]`,
T:[["lifecycle(['start', 'resume', 'pause', 'stop', 'start', 'resume'])","['started', 'resumed', 'started', 'stopped', 'started', 'resumed']"],["raises(lambda: lifecycle(['resume']))","True"],["lifecycle(['start', 'stop', 'destroy'])","['started', 'stopped', 'destroyed']"],["schedule(JOBS, COND)","{'backup': 30, 'ml-index': None, 'ping': 0, 'sync': 10}"]],
h:[`A dict (state, event) → new state.`],
sol:R`T = {("created", "start"): "started", ("stopped", "start"): "started", ("started", "resume"): "resumed",
     ("resumed", "pause"): "started", ("started", "stop"): "stopped", ("stopped", "destroy"): "destroyed",
     ("created", "destroy"): "destroyed"}

def lifecycle(events):
    state, out = "created", []
    for e in events:
        if (state, e) not in T:
            raise ValueError("cannot " + e + " from " + state)
        state = T[(state, e)]
        out.append(state)
    return out

def schedule(jobs, conditions):
    out = {}
    for j in jobs:
        out[j["name"]] = next((t for t, ok in conditions if j["constraints"] <= ok), None)
    return dict(sorted(out.items()))`,
why:`Mobile operating systems pause, stop and kill apps aggressively to save battery and memory, so apps must save state when backgrounded and release resources (camera, location) when paused. Deferrable work (backups, uploads) goes to schedulers like WorkManager and BGTaskScheduler with constraints, so the OS can batch it when the phone is charging on Wi-Fi.`,
w:["Assuming the app keeps running in the background.","Model lifecycle as a state machine; hand deferrable work to the OS scheduler with constraints.",["Valid transitions only","Raise on invalid ones","Run jobs when their constraints are satisfied"],"Jobs with no constraints run immediately."]});

// ---------- mobile.rn ----------
P({id:"en42",tp:"eng",c:"mobile.rn",t:"List virtualisation: what to render",d:"M",pr:1,p:`Long lists only render items near the viewport. Write <code>visible_range(heights, scroll_y, viewport_h, overscan=0)</code>: item i occupies [top_i, top_i + h_i); return <code>(first, last)</code> indexes of items intersecting [scroll_y, scroll_y + viewport_h), extended by overscan items on each side (clamped). Use binary search (bisect) on the item top offsets.`,
sig:"visible_range(heights, scroll_y, viewport_h, overscan=0)",
T:[["visible_range([50] * 100, 0, 200)","(0, 3)"],["visible_range([50] * 100, 1010, 200)","(20, 24)"],["visible_range([50] * 100, 1010, 200, overscan=3)","(17, 27)"],["visible_range([100, 20, 20, 300, 40], 110, 50)","(1, 3)"],["visible_range([50] * 10, 480, 200)","(9, 9)"]],
h:[`tops = prefix sums. first = bisect_right(tops, scroll_y) − 1; last = bisect_left(tops, scroll_y + viewport_h) − 1.`],
sol:R`from bisect import bisect_left, bisect_right
from itertools import accumulate
def visible_range(heights, scroll_y, viewport_h, overscan=0):
    tops = [0] + list(accumulate(heights))[:-1]
    first = max(0, bisect_right(tops, scroll_y) - 1)
    last = max(first, bisect_left(tops, scroll_y + viewport_h) - 1)
    return max(0, first - overscan), min(len(heights) - 1, last + overscan)`,
why:`Rendering 10,000 rows creates 10,000 native views and freezes the app. FlatList, RecyclerView, LazyColumn and SwiftUI's List render only the visible window plus a little overscan, recycling views as you scroll. Known item heights make the offset maths exact; variable heights need measurement and estimation.`,
w:["Mapping over the whole array and rendering every row.","Compute which items intersect the viewport and render only those.",["Prefix sums of heights give tops","Binary search for the first and last visible items","Add overscan for smooth scrolling"],"Use bisect: linear scans on every scroll event add up."]});

// ---------- mobile.flutter ----------
P({id:"en43",tp:"eng",c:"mobile.flutter",t:"Constraints go down, sizes go up",d:"M",pr:1,p:`Simulate Flutter's Row layout. Children are dicts: a fixed child <code>{"width": w}</code> or a flexible one <code>{"flex": f}</code>. Given the parent's max width, write <code>layout_row(children, max_width)</code>: fixed children take their width (clamped so the total never exceeds max_width: a fixed child gets min(width, remaining)); the remaining space is divided among flex children in proportion to flex (floor each share, give leftover pixels to the earliest flex children one by one). Return the list of widths.`,
sig:"layout_row(children, max_width)",
T:[["layout_row([{'width': 48}, {'flex': 1}, {'width': 48}], 360)","[48, 264, 48]"],["layout_row([{'flex': 1}, {'flex': 2}], 100)","[34, 66]"],["layout_row([{'width': 300}, {'width': 200}, {'flex': 1}], 400)","[300, 100, 0]"],["layout_row([{'flex': 1}, {'flex': 1}, {'flex': 1}], 10)","[4, 3, 3]"]],
h:[`First pass for fixed children, second for flex shares, third for leftover pixels.`],
sol:R`def layout_row(children, max_width):
    widths, remaining = [0] * len(children), max_width
    for i, c in enumerate(children):
        if "width" in c:
            widths[i] = min(c["width"], remaining)
            remaining -= widths[i]
    flex = [(i, c["flex"]) for i, c in enumerate(children) if "flex" in c]
    total = sum(f for _, f in flex)
    if total:
        given = 0
        for i, f in flex:
            widths[i] = remaining * f // total
            given += widths[i]
        for i, _ in flex[:remaining - given]:
            widths[i] += 1
    return widths`,
why:`Flutter lays out in one pass: parents pass constraints down, children pick sizes within them and report up, and parents position children. That rule explains Flutter's most common error, "RenderFlex overflowed": fixed children wider than the row. Expanded/Flexible share the remaining space, just like CSS flex-grow.`,
w:["Giving widgets absolute sizes everywhere and getting overflow stripes.","Fixed children first, then share what's left by flex factor.",["Place fixed children","Split remaining space by flex","Distribute rounding leftovers"],"Real Flutter would report an overflow instead of clamping."]});

// ---------- mobile.pwa ----------
P({id:"en44",tp:"eng",c:"mobile.pwa",t:"Service worker caching strategies",d:"M",pr:1,p:`Simulate a service worker. Write <code>fetch(strategy, url, cache, network, online)</code> returning <code>(response, source)</code>, where cache is a dict that may be updated and network is a dict url → fresh response. Strategies: "cache-first" (use cache if present, else network and store); "network-first" (network if online, storing it; else cache); "stale-while-revalidate" (return cache if present, and if online update the cache from network; if no cache, network). Return (None, "error") if nothing is available. Sources: "cache" or "network".`,
sig:"fetch(strategy, url, cache, network, online)",
setup:R`NET = {"/app.js": "app v2", "/api/feed": "feed@10:05"}`,
T:[["(lambda c: (fetch('cache-first', '/app.js', c, NET, True), c))({'/app.js': 'app v1'})","(('app v1', 'cache'), {'/app.js': 'app v1'})"],["(lambda c: (fetch('network-first', '/api/feed', c, NET, False), fetch('network-first', '/api/feed', c, NET, True), c))({'/api/feed': 'feed@09:00'})","(('feed@09:00', 'cache'), ('feed@10:05', 'network'), {'/api/feed': 'feed@10:05'})"],["(lambda c: (fetch('stale-while-revalidate', '/app.js', c, NET, True), fetch('stale-while-revalidate', '/app.js', c, NET, True)))({'/app.js': 'app v1'})","(('app v1', 'cache'), ('app v2', 'cache'))"],["fetch('cache-first', '/missing', {}, NET, False)","(None, 'error')"]],
h:[`Write a helper net() that returns network.get(url) only when online.`],
sol:R`def fetch(strategy, url, cache, network, online):
    fresh = network.get(url) if online else None
    cached = cache.get(url)
    if strategy == "cache-first":
        if cached is not None:
            return cached, "cache"
        if fresh is not None:
            cache[url] = fresh
            return fresh, "network"
    elif strategy == "network-first":
        if fresh is not None:
            cache[url] = fresh
            return fresh, "network"
        if cached is not None:
            return cached, "cache"
    else:
        if cached is not None:
            if fresh is not None:
                cache[url] = fresh
            return cached, "cache"
        if fresh is not None:
            cache[url] = fresh
            return fresh, "network"
    return None, "error"`,
why:`A service worker sits between the page and the network, which is what lets PWAs load instantly and work offline. Versioned static assets suit cache-first; API data suits network-first (fresh when possible, cached when offline); avatars and feeds suit stale-while-revalidate (instant now, fresh next time). This course's own offline mode works this way.`,
w:["Either no offline support or a cache that never updates.","Pick a caching strategy per kind of resource.",["Cache-first for versioned assets","Network-first for data","Stale-while-revalidate for 'fast, fresh next time'"],"Stale-while-revalidate returns the old value now and the new one on the next request."]});

// ---------- mobile.sd ----------
P({id:"en45",tp:"eng",c:"mobile.sd",t:"Offline-first sync with a queue",d:"H",pr:1,p:`An app records edits offline in a queue of <code>(record_id, field, value, client_time)</code>. Write <code>sync(server, queue)</code>: server maps record_id → {field: (value, time)}. Apply each queued edit per field with last-writer-wins by time (ties: keep the server value); return <code>(new_server, applied, rejected)</code> counts, without mutating the inputs. Then <code>batch(queue, max_batch)</code>: coalesce the queue so only the latest edit per (record, field) is kept (by position in the queue), then split into batches of at most max_batch, preserving order of last occurrence.`,
sig:"sync(server, queue)",st:R`def sync(server, queue):
    pass

def batch(queue, max_batch):
    pass`,
setup:R`SERVER = {"note1": {"title": ("Groceries", 100), "body": ("milk", 100)}}
QUEUE = [("note1", "title", "Shopping", 90), ("note1", "body", "milk, eggs", 120), ("note2", "title", "Ideas", 130),
         ("note1", "body", "milk, eggs, tea", 125)]`,
T:[["sync(SERVER, QUEUE)","({'note1': {'title': ('Groceries', 100), 'body': ('milk, eggs, tea', 125)}, 'note2': {'title': ('Ideas', 130)}}, 3, 1)"],["SERVER['note1']['body']","('milk', 100)"],["batch(QUEUE, 2)","[[('note1', 'title', 'Shopping', 90), ('note2', 'title', 'Ideas', 130)], [('note1', 'body', 'milk, eggs, tea', 125)]]"]],
h:[`Deep-copy one level: {k: dict(v) for k, v in server.items()}.`],
sol:R`def sync(server, queue):
    out = {k: dict(v) for k, v in server.items()}
    applied = rejected = 0
    for rid, field, value, t in queue:
        rec = out.setdefault(rid, {})
        if field in rec and rec[field][1] >= t:
            rejected += 1
        else:
            rec[field] = (value, t)
            applied += 1
    return out, applied, rejected

def batch(queue, max_batch):
    last = {}
    for i, e in enumerate(queue):
        last[(e[0], e[1])] = i
    kept = [queue[i] for i in sorted(last.values())]
    return [kept[i:i + max_batch] for i in range(0, len(kept), max_batch)]`,
why:`Mobile networks drop constantly, so good apps write locally first and sync in the background. Coalescing edits saves battery and data; field-level last-writer-wins keeps concurrent edits to different fields; device clocks drift, so production systems prefer server-assigned versions, hybrid logical clocks or CRDTs for anything important.`,
w:["Blocking the UI on network calls and losing edits when offline.","Write locally, queue changes, coalesce, sync with a conflict rule.",["Per-field last-writer-wins","Count applied and rejected edits","Coalesce to the latest edit per field, then batch"],"The title edit at time 90 loses to the server's newer value at 100."]});

// ---------- mobile.push ----------
P({id:"en46",tp:"eng",c:"mobile.push",t:"Deliver push notifications politely",d:"M",pr:1,p:`Write <code>deliver(notifications, devices, invalid_tokens, now_hour)</code>. Notifications are dicts with user, title, priority ("high"/"normal") and optional collapse_key; devices maps user → list of (token, quiet_start, quiet_end) with quiet hours in local hours (a range like 22 → 7 wraps midnight). For each notification in order, send to each device token of the user unless the token is invalid (then drop it from future use) or it's quiet hours and priority isn't high (defer it). If a later notification for the same user has the same collapse_key, it replaces the earlier one (only the latest is sent). Return <code>(sent, deferred, removed_tokens)</code>: sent and deferred are lists of (token, title), removed_tokens a sorted list.`,
sig:"deliver(notifications, devices, invalid_tokens, now_hour)",
setup:R`DEVICES = {"ann": [("t1", 22, 7), ("t2", 0, 0)], "bo": [("t3", 9, 17)]}
NOTES = [{"user": "ann", "title": "3 new likes", "priority": "normal", "collapse_key": "likes"},
         {"user": "ann", "title": "5 new likes", "priority": "normal", "collapse_key": "likes"},
         {"user": "ann", "title": "Security alert", "priority": "high"},
         {"user": "bo", "title": "Your order shipped", "priority": "normal"}]`,
T:[["deliver(NOTES, DEVICES, {'t2'}, 23)","([('t1', 'Security alert'), ('t3', 'Your order shipped')], [('t1', '5 new likes')], ['t2'])"],["deliver(NOTES, DEVICES, set(), 12)[1]","[('t3', 'Your order shipped')]"],["len(deliver(NOTES, DEVICES, set(), 12)[0])","4"]],
h:[`Quiet if start == end: never; if start < end: start ≤ h < end; else h ≥ start or h < end. Resolve collapse keys first by keeping the last notification per (user, key).`],
sol:R`def deliver(notifications, devices, invalid_tokens, now_hour):
    last = {}
    for i, n in enumerate(notifications):
        if n.get("collapse_key"):
            last[(n["user"], n["collapse_key"])] = i
    keep = [n for i, n in enumerate(notifications)
            if not n.get("collapse_key") or last[(n["user"], n["collapse_key"])] == i]
    def quiet(s, e):
        if s == e:
            return False
        return s <= now_hour < e if s < e else (now_hour >= s or now_hour < e)
    sent, deferred, removed = [], [], set()
    for n in keep:
        for token, s, e in devices.get(n["user"], []):
            if token in invalid_tokens or token in removed:
                removed.add(token)
                continue
            if quiet(s, e) and n["priority"] != "high":
                deferred.append((token, n["title"]))
            else:
                sent.append((token, n["title"]))
    return sent, deferred, sorted(removed)`,
why:`Push goes through Apple's APNs and Google's FCM using device tokens that expire or get revoked; servers must delete tokens the provider reports as invalid or delivery rates rot. Collapse keys stop a burst of "new like" notifications from flooding a phone, and respecting quiet hours (with an exception for genuinely urgent alerts) keeps users from disabling notifications altogether.`,
w:["Sending every event as its own notification at any hour.","Collapse duplicates, respect quiet hours, prune dead tokens.",["Keep the latest per collapse key","Skip and remove invalid tokens","Defer non-urgent notifications in quiet hours"],"Quiet hours that wrap midnight need the 'or' condition."]});

// ---------- practice sets ----------
PRAC("gfx.color", {q:[
["How are colours represented in images?", "Usually as red, green and blue channels per pixel, 8 bits each (0–255), sometimes with an alpha channel for transparency. HDR and wide-gamut formats use more bits per channel."],
["What is gamma, and why does sRGB use it?", "Human vision is more sensitive to differences in dark tones. sRGB encodes values non-linearly (gamma ≈ 2.2) so more of the 256 levels go to darks. Lighting and blending maths should happen in linear space."],
["RGB vs HSV vs CMYK?", "RGB is additive light for screens. HSV/HSL describe hue, saturation and brightness, which is intuitive for colour pickers. CMYK is subtractive ink for printing."],
["What is alpha compositing?", "Combining a foreground with transparency over a background: result = α·fg + (1 − α)·bg per channel (the 'over' operator). Premultiplied alpha stores colour already multiplied by alpha, avoiding fringe artefacts."],
["What is colour depth, and what is banding?", "Bits per channel. With too few levels (8-bit gradients across a large area), smooth gradients show visible steps called banding; dithering or higher bit depths fix it."],
]});
PRAC("gfx.jpeg", {q:[
["How does JPEG compression work?", "Convert to a luminance/chrominance colour space and downsample colour, split into 8×8 blocks, apply the DCT, quantise coefficients (lossy step), zigzag-order them, and entropy-code (Huffman) the result."],
["Lossy vs lossless compression?", "Lossless (PNG, WebP lossless) reconstructs the exact original, good for graphics, text and screenshots. Lossy (JPEG, WebP, AVIF) discards information people barely notice, giving much smaller photos."],
["Why is PNG better than JPEG for screenshots and logos?", "Sharp edges and flat colours compress well losslessly and produce visible ringing and blocking artefacts with JPEG's DCT."],
["What do WebP and AVIF offer?", "Modern formats with better compression than JPEG at the same quality (AVIF often ~50% smaller), plus transparency and HDR support. Serve them with fallbacks via the picture element."],
["What is chroma subsampling?", "Storing colour information at lower resolution than brightness (4:2:0 halves colour resolution both ways), exploiting the eye's lower sensitivity to colour detail."],
]});
PRAC("gfx.video", {q:[
["What are I, P and B frames?", "I frames are complete images; P frames store differences from previous frames; B frames use both previous and future frames. Inter-frame compression is why video is far smaller than a sequence of JPEGs."],
["What is a codec vs a container?", "A codec compresses the streams (H.264, H.265/HEVC, AV1 for video; AAC, Opus for audio). A container (MP4, MKV, WebM) packages streams, subtitles and metadata together."],
["How does adaptive bitrate streaming work?", "Video is encoded at several qualities and split into short segments (HLS, DASH). The player measures bandwidth and buffer and picks the quality for each next segment, switching smoothly."],
["What is the trade-off between AV1, HEVC and H.264?", "Newer codecs compress better (AV1 ~30% smaller than HEVC, ~50% smaller than H.264) but need more compute to encode and hardware decoders on devices. H.264 still plays everywhere."],
["Why does live streaming have latency, and how is it reduced?", "Encoding, segmenting, CDN propagation and player buffers add seconds. Low-latency HLS/DASH use smaller chunks; WebRTC achieves sub-second latency for interactive use."],
]});
PRAC("gfx.pipeline", {q:[
["What are the main stages of the real-time graphics pipeline?", "Input assembly, vertex shading (transform vertices to screen space), primitive assembly and clipping, rasterisation into fragments, fragment shading (colour per pixel), depth/stencil testing and blending into the framebuffer."],
["What is a depth buffer?", "A per-pixel buffer storing the depth of the nearest surface drawn so far; new fragments are kept only if they're closer, so visibility is correct regardless of draw order."],
["What are the model, view and projection matrices?", "Model moves an object from its local space into the world; view moves the world relative to the camera; projection maps the camera's view volume to clip space, adding perspective."],
["What is a draw call, and why minimise them?", "A command from CPU to GPU to draw a batch of geometry. Each has CPU and driver overhead, so engines batch and instance objects to draw many with few calls."],
["Vulkan/DirectX 12/Metal vs OpenGL?", "Modern low-level APIs give explicit control over memory, synchronisation and multithreaded command recording, reducing driver overhead at the cost of more complex code. OpenGL hides more but is older and less efficient."],
]});
PRAC("gfx.shaders", {q:[
["What is a shader?", "A small program running on the GPU for each vertex, pixel or work item in parallel: vertex shaders transform positions, fragment shaders compute pixel colours, compute shaders do general work."],
["What is the Phong lighting model?", "Light is ambient (constant fill) plus diffuse (proportional to the cosine between normal and light) plus specular (a highlight based on the reflection direction and view direction)."],
["What is physically based rendering (PBR)?", "Shading based on physical principles (energy conservation, microfacet models) with material parameters like albedo, roughness and metalness, so materials look consistent under any lighting."],
["Why should shaders avoid branching?", "GPUs execute groups of threads in lockstep; if threads in a group take different branches, both paths run (divergence), wasting time."],
["What are normal maps?", "Textures storing surface normal directions per pixel, so a flat low-polygon surface reacts to light as if it had fine detail like bumps and scratches."],
]});
PRAC("gfx.math", {q:[
["What does the dot product tell you?", "How aligned two vectors are: a·b = |a||b|cos θ. Positive means roughly the same direction, zero perpendicular, negative opposite. Used for lighting, field-of-view checks and projections."],
["What does the cross product give you?", "A vector perpendicular to both inputs, with length |a||b|sin θ. Used for surface normals, determining winding (back-face culling) and building camera frames."],
["Why use homogeneous coordinates?", "Adding an extra coordinate lets translation, rotation, scaling and perspective all be expressed as matrix multiplications, so transforms compose into one matrix."],
["What is linear interpolation (lerp)?", "Blending between two values: a + (b − a)·t for t from 0 to 1. Used for animation, colour blending and smoothing movement."],
["Why do quaternions beat Euler angles for rotation?", "They avoid gimbal lock, compose efficiently, and interpolate smoothly (slerp). Euler angles are intuitive for input but problematic for composition and interpolation."],
]});
PRAC("gfx.gameloop", {x:[["Design a game's main loop", "Design the main loop for a 2D action game that must behave identically on 60 Hz and 144 Hz monitors and support replays.", "Use a fixed timestep for simulation (e.g. 120 updates per second) with an accumulator: each frame, add real elapsed time, run fixed updates while accumulator ≥ dt (cap steps to avoid a spiral of death), then render interpolating between the previous and current state with alpha = accumulator/dt. Process input once per update and record it with the update number. Keep the simulation deterministic (no frame-time-dependent logic, seeded random numbers, fixed iteration order), so a replay is just the initial state plus the recorded inputs. Render runs as fast as vsync allows; audio and networking run on their own threads or schedules. Pause by stopping updates while still rendering."]], q:[
["What does a game loop do?", "Repeatedly processes input, updates the game state, and renders a frame, many times per second."],
["Variable vs fixed timestep?", "Variable timestep scales updates by frame time: simple, but physics becomes non-deterministic and unstable on slow frames. Fixed timestep updates in constant increments for stable, reproducible simulation, decoupled from rendering."],
["What is the spiral of death?", "When updates take longer than real time, the accumulator keeps growing, requiring more updates per frame, which take even longer. Capping steps per frame breaks the cycle."],
["Why interpolate when rendering?", "With fixed updates, render frames fall between simulation states; interpolating by the leftover fraction gives smooth motion on any refresh rate."],
["What is an entity-component-system (ECS)?", "An architecture where entities are ids, components are plain data, and systems process all entities with certain components, giving cache-friendly, flexible game code."],
]});
PRAC("gfx.physics", {q:[
["What are broad phase and narrow phase in collision detection?", "Broad phase quickly finds pairs that might collide using simple bounds and spatial structures (grids, BVHs, sweep and prune); narrow phase does exact tests on those pairs."],
["What is tunnelling, and how do you prevent it?", "A fast object moving past a thin wall between two frames without ever overlapping it. Prevent with continuous collision detection (sweeping shapes along their path), smaller timesteps, or thicker colliders."],
["Explicit Euler vs semi-implicit Euler vs Verlet?", "Explicit Euler updates position with the old velocity and gains energy (unstable). Semi-implicit updates velocity first, then position, and is stable enough for games. Verlet uses previous positions and suits cloth and ropes."],
["How do you resolve a collision once detected?", "Separate the objects along the collision normal (by penetration depth) and adjust velocities with an impulse based on mass and restitution, plus friction along the tangent."],
["What is an AABB?", "An axis-aligned bounding box: a rectangle or box aligned with the axes. Overlap tests are very cheap, so AABBs are used for broad-phase checks and simple games."],
]});
PRAC("gfx.raytracing", {q:[
["How does ray tracing work?", "For each pixel, cast a ray from the camera into the scene, find the nearest intersection, and compute colour by casting further rays toward lights (shadows), reflections and refractions."],
["Ray tracing vs rasterisation?", "Rasterisation projects triangles onto the screen: very fast, but effects like reflections and shadows need tricks. Ray tracing simulates light paths: physically accurate effects, but expensive. Modern games combine them (hybrid rendering)."],
["What is path tracing?", "A Monte Carlo form of ray tracing that randomly samples many light paths per pixel, including indirect bounces, to produce photorealistic global illumination; noisy at low sample counts."],
["What is a BVH, and why does ray tracing need one?", "A bounding volume hierarchy: a tree of nested boxes around geometry. Rays skip whole branches they don't hit, making intersection logarithmic instead of testing every triangle."],
["How do games ray trace in real time?", "Hardware RT cores accelerate BVH traversal and intersections, few rays per pixel are cast, and AI denoisers and upscalers (DLSS, FSR) reconstruct clean images."],
]});
PRAC("gfx.bezier", {q:[
["What is a Bézier curve?", "A smooth curve defined by control points: it starts at the first and ends at the last, pulled toward the others. Quadratic curves have three points, cubic four."],
["Where are Bézier curves used?", "Font outlines (TrueType uses quadratic, PostScript/OpenType CFF cubic), SVG paths, vector illustration tools, CSS animation easing functions, and motion paths."],
["What is de Casteljau's algorithm?", "Evaluating a Bézier curve by repeatedly linearly interpolating between neighbouring control points at parameter t, until one point remains. It's stable and also splits a curve into two."],
["Why do vector graphics scale without losing quality?", "They store shapes mathematically (paths and curves) rather than pixels, so they're rendered fresh at any resolution."],
["What are splines, and how do they differ from a single Bézier curve?", "Splines join multiple curve segments with continuity conditions, giving local control over long smooth paths (B-splines, Catmull-Rom splines pass through the points)."],
]});
PRAC("gfx.cuda", {q:[
["How does a GPU differ from a CPU?", "A CPU has a few powerful cores optimised for low latency on sequential, branchy code. A GPU has thousands of simpler cores optimised for throughput on data-parallel work."],
["What are threads, blocks and grids in CUDA?", "A kernel launches a grid of blocks; each block contains threads that can share fast shared memory and synchronise. Each thread computes its index from blockIdx, blockDim and threadIdx."],
["What is memory coalescing?", "When neighbouring threads access neighbouring memory addresses, the GPU combines them into few wide transactions. Scattered accesses waste bandwidth, often the main bottleneck."],
["Why is moving data between CPU and GPU expensive?", "The PCIe bus is much slower than GPU memory. Keep data on the GPU across operations, batch transfers, and overlap transfers with computation."],
["Why do GPUs dominate deep learning?", "Neural networks are dominated by large matrix multiplications, which parallelise perfectly; GPUs (with tensor cores) perform them orders of magnitude faster than CPUs."],
]});
PRAC("gfx.ar", {q:[
["VR vs AR vs mixed reality?", "VR replaces your view with a virtual world. AR overlays digital content on the real world (phones, glasses). Mixed reality anchors virtual objects that interact with the real environment."],
["Why is latency so important in VR?", "If the image lags head movement (motion-to-photon latency above ~20 ms), the mismatch between vision and the inner ear causes discomfort and motion sickness."],
["What is reprojection (timewarp)?", "Warping the last rendered frame using the latest head-tracking data just before display, hiding latency and occasional dropped frames."],
["How does AR know where to place objects?", "Visual-inertial odometry and SLAM combine camera images and motion sensors to track the device's position and map surfaces (planes, meshes), so virtual objects stay anchored."],
["What is foveated rendering?", "Rendering full detail only where the eye is looking (tracked by eye tracking) and lower detail in the periphery, greatly reducing GPU work."],
]});
PRAC("mobile.intro", {x:[["Choose a mobile tech stack", "A startup wants iOS and Android apps for a marketplace with chat, payments, maps and push notifications, built by a team of 4 web developers. Native, React Native, Flutter or a PWA? Justify.", "React Native (with Expo) is a strong fit: the team already knows JavaScript/TypeScript and React, one codebase covers both platforms, mature libraries exist for maps, push (Expo Notifications/FCM), payments (Stripe SDK) and chat, and over-the-air updates speed iteration. Flutter is equally capable but means learning Dart. Fully native (Swift + Kotlin) gives the best platform fit but needs two specialised teams. A PWA is cheapest but weaker for push on iOS, background work, app store discovery and some native APIs. Plan for native modules where needed, and share business logic and API clients with the web app."]], q:[
["Native vs cross-platform development?", "Native (Swift for iOS, Kotlin for Android) gives the best performance, platform look and immediate access to new APIs, but needs two codebases. Cross-platform (React Native, Flutter, Kotlin Multiplatform) shares code across platforms with some trade-offs."],
["What makes mobile development different from web development?", "Limited battery, memory and flaky networks; app store review and slow update rollout; OS lifecycle that kills background apps; device fragmentation; touch-first UX; and platform guidelines."],
["What is app store review, and how does it affect releases?", "Apple and Google review apps before release, which takes hours to days. Users update slowly, so old versions stay in use: APIs must stay backward-compatible, and teams use feature flags and staged rollouts."],
["Why must mobile apps support old API versions?", "Many users don't update apps immediately; servers must keep supporting old clients (versioned APIs, minimum version checks with forced update prompts as a last resort)."],
["How do you test mobile apps?", "Unit tests for logic, UI tests (XCUITest, Espresso, Maestro), testing on real devices and emulators across OS versions and screen sizes, beta channels (TestFlight, Play testing tracks), and crash reporting in production."],
]});
PRAC("mobile.ios", {q:[
["SwiftUI vs UIKit?", "SwiftUI is declarative: describe UI as a function of state and the framework updates it. UIKit is the older imperative framework with more control and maturity. New apps usually use SwiftUI, dropping to UIKit where needed."],
["What do @State, @Binding and @Observable do in SwiftUI?", "@State holds local view state; @Binding passes a two-way reference to state owned elsewhere; @Observable models (Observation framework) let views react to changes in shared objects."],
["What are Swift optionals?", "Types that may hold a value or nil (String?), forcing you to handle absence explicitly with if let, guard let, ?? defaults, or optional chaining, preventing null-pointer crashes."],
["How does memory management work in Swift?", "Automatic reference counting (ARC) frees objects when no strong references remain. Retain cycles (two objects referencing each other, often via closures) leak memory; break them with weak or unowned references."],
["What is Swift concurrency (async/await, actors)?", "Structured concurrency with async functions, tasks and actors that protect mutable state from data races, with the MainActor for UI updates, replacing callback-heavy code."],
]});
PRAC("mobile.android", {q:[
["What is Jetpack Compose?", "Android's modern declarative UI toolkit in Kotlin: composable functions describe UI from state and recompose when state changes, replacing XML layouts."],
["What is a ViewModel, and why use one?", "A class that holds UI state and logic, survives configuration changes like rotation, and exposes state (StateFlow) to the UI, keeping activities and composables thin."],
["What are Kotlin coroutines and Flow?", "Coroutines provide lightweight asynchronous code with suspend functions and structured concurrency (viewModelScope); Flow is a cold asynchronous stream of values for reactive data."],
["What is the recommended Android app architecture?", "Layers: UI (composables + ViewModels with unidirectional data flow), an optional domain layer of use cases, and a data layer of repositories over local (Room) and remote (Retrofit/Ktor) sources, with dependency injection (Hilt)."],
["How do you handle Android's device fragmentation?", "Support a sensible minimum API level, use Jetpack libraries that backport features, test on varied screen sizes and OS versions, use responsive layouts (window size classes), and monitor crashes by device."],
]});
PRAC("mobile.lifecycle", {q:[
["Describe the Android activity lifecycle.", "onCreate → onStart → onResume (in foreground), then onPause → onStop when leaving, onDestroy when finished. The system may kill a stopped app's process at any time to reclaim memory."],
["What are the iOS app states?", "Not running, inactive (foreground but not receiving events), active, background (brief execution time), and suspended (in memory but not executing), from which the system may terminate it."],
["How do you preserve state when the OS kills your app?", "Save UI state (SavedStateHandle/rememberSaveable on Android, SceneStorage/state restoration on iOS) and persist important data to disk promptly, so the app restores where the user left off."],
["How should apps do background work?", "Use OS schedulers (WorkManager, BGTaskScheduler) with constraints for deferrable work, foreground services for user-visible ongoing tasks on Android, and push notifications to trigger syncs, rather than keeping the app awake."],
["Why do mobile OSes restrict background execution?", "To protect battery life, performance and privacy; unrestricted background apps drained batteries and tracked users."],
]});
PRAC("mobile.rn", {q:[
["How does React Native work?", "You write React components in JavaScript/TypeScript that render real native views. The new architecture (JSI, Fabric, TurboModules) lets JavaScript call native code directly and synchronously."],
["What is Expo?", "A framework and toolchain on top of React Native providing preconfigured native modules, a development client, cloud builds (EAS) and over-the-air updates, making most apps possible without touching native code."],
["How do you make React Native lists fast?", "Use FlatList or FlashList (virtualised), provide stable keys and getItemLayout when heights are known, memoise row components, avoid inline functions and heavy work in renders, and optimise images."],
["What are over-the-air updates?", "Shipping JavaScript and asset changes directly to installed apps without an app store release (Expo Updates). Native code changes still need a store release, and store rules limit what may change."],
["When would you write a native module?", "When you need a platform API or SDK not exposed by existing libraries, or performance-critical work (image processing, audio) better done in Swift/Kotlin."],
]});
PRAC("mobile.flutter", {q:[
["How does Flutter differ from React Native?", "Flutter draws every pixel itself with its own rendering engine (Impeller) using Dart, giving consistent visuals across platforms; React Native renders platform-native views using JavaScript."],
["What are StatelessWidget and StatefulWidget?", "A StatelessWidget is configured only by its inputs; a StatefulWidget has a State object holding mutable data, and calling setState schedules a rebuild."],
["What does 'constraints go down, sizes go up, parent sets position' mean?", "Flutter's layout rule: a parent passes size constraints to each child, the child chooses its size within them and reports it, and the parent positions the child."],
["What state management options does Flutter have?", "setState for local state, InheritedWidget at the core, and libraries like Provider, Riverpod and Bloc for app-wide state, each separating business logic from widgets."],
["Why use const constructors in Flutter?", "Const widgets are created once and reused, so Flutter can skip rebuilding them, improving performance."],
]});
PRAC("mobile.pwa", {q:[
["What is a progressive web app?", "A website that uses modern web capabilities (service worker, web app manifest, HTTPS) to be installable, work offline and feel app-like, without an app store."],
["What does a service worker do?", "A script running in the background between the page and the network: it intercepts requests to serve cached responses, enabling offline use and fast loads, and handles push messages and background sync."],
["What is the web app manifest?", "A JSON file describing the app's name, icons, theme colours, start URL and display mode, so browsers can install it to the home screen like a native app."],
["What are the limitations of PWAs compared with native apps?", "Weaker access to some device APIs, background execution and Bluetooth/NFC (especially on iOS), less app store discoverability, and push notification support that varies by platform."],
["Cache-first vs network-first vs stale-while-revalidate?", "Cache-first serves cached content immediately (static assets). Network-first tries the network and falls back to cache (fresh data). Stale-while-revalidate serves the cache instantly and updates it in the background."],
]});
PRAC("mobile.sd", {x:[["Design a mobile photo-sharing app", "Design the mobile side of an Instagram-like app: feed, photo upload, offline support, and keeping battery and data usage low.", "<b>Architecture:</b> unidirectional data flow (ViewModels), repository layer with a local database (Room/Core Data/SQLite) as the source of truth; UI observes the database. <b>Feed:</b> paginated API with cursors; cache pages locally; prefetch the next page and images near the viewport; image loading library with memory and disk caches and downsampling to display size; request appropriately sized images from a CDN. <b>Upload:</b> compress and resize on device, upload in the background (WorkManager/background URLSession) with resumable chunked uploads and retries with backoff; show optimistic posts immediately. <b>Offline:</b> read from the local cache; queue likes, comments and posts in an outbox, sync when online, resolve conflicts on the server. <b>Efficiency:</b> batch network calls, use push to trigger syncs instead of polling, respect metered connections and low-power mode. <b>Other:</b> analytics batching, crash reporting, feature flags, forced-upgrade path for old app versions."]], q:[
["What is different about mobile system design interviews?", "They focus on the client: architecture layers, offline support, caching, pagination, image loading, background work, battery and data usage, app updates and backward compatibility, as well as API design between app and server."],
["How do you design an app to work offline?", "Make the local database the source of truth, read from it, queue writes in an outbox, sync in the background when connectivity returns, and define conflict resolution."],
["How do you load images efficiently on mobile?", "Request sizes matching the display, use memory and disk caches, decode off the main thread, downsample, use modern formats, and prefetch images just ahead of scrolling."],
["How should mobile apps paginate data?", "Cursor-based pagination with page sizes suited to the screen, prefetching the next page as the user nears the end, caching pages locally, and handling new items arriving at the top."],
["REST vs GraphQL for mobile APIs?", "GraphQL lets each screen fetch exactly the data it needs in one request, saving round trips on slow networks; REST is simpler and cache-friendly. A backend-for-frontend can tailor REST endpoints for mobile."],
]});
PRAC("mobile.push", {q:[
["How do push notifications work end to end?", "The app registers with the OS to get a device token, sends it to your server; the server sends notifications to Apple's APNs or Google's FCM with that token; the provider delivers to the device, which displays it or wakes the app."],
["What's the difference between notification and data messages?", "Notification messages are displayed by the OS automatically. Data (silent) messages deliver a payload to the app to handle, e.g. to trigger a sync, and are throttled by the OS."],
["How do you keep device tokens accurate?", "Refresh tokens on app start and when the OS rotates them, associate them with the logged-in user, and delete tokens the provider reports as invalid or unregistered."],
["How do you avoid annoying users with notifications?", "Ask for permission in context, let users choose categories, collapse duplicates, batch digests, respect quiet hours and time zones, and rate-limit marketing."],
["How would you send a notification to 10 million users?", "Queue the job, fan out in batches to workers that call APNs/FCM with connection pooling and rate limits, use topics or multicast where possible, retry transient failures with backoff, prune invalid tokens, and track delivery and open rates."],
]});
