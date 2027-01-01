// ==== gfx.raytracing ====
HZ("xi23",
"Every ray–surface test substitutes the ray o + t·d into the surface's equation and solves for t. Shadows need just one more ray: from the hit point toward the light. If something is in the way before reaching the light, the point is in shadow.",
"For the plane, the dot product of (point − p0) with n is zero on the plane; solve that linear equation for t and reject parallel rays and hits behind the origin. For shadows, use an unnormalised direction light − p, so t = 1 is exactly the light and only 0 &lt; t &lt; 1 blocks it.",
"Blanks, in order: <code>o</code>, <code>d</code>, <code>light</code>, <code>&lt;</code>.");
HZ("ni35",
"Each pixel corresponds to a point on an image plane one unit in front of the camera. The field of view sets how tall that plane is (2·tan(fov/2)) and the aspect ratio stretches it horizontally. Pixel centres sit at +0.5, and the y axis flips because rows count downward.",
"Map the pixel centre to −1…1 in both directions (flipping y), scale by tan(fov/2) and by the aspect ratio in x, put z = −1, normalise. The corner angle is acos of the dot product of two unit directions.",
"_raw: s = tan(radians(fov)/2); x = (2(i + 0.5)/w − 1)·(w/h)·s; y = (1 − 2(j + 0.5)/h)·s; v = (x, y, −1) divided by its length. ray_dir rounds (add 0.0). corner_angle: a = _raw(0, 0), b = _raw(w − 1, h − 1); degrees(acos(clamp(a·b))) rounded to 1.");
HZ("zf26",
"Reflection mirrors the direction about the normal: remove twice the component along the normal. Refraction bends the ray by Snell's law, n1 sin θ1 = n2 sin θ2; going from a denser to a less dense medium at a steep enough angle there is no solution, which is total internal reflection.",
"reflect is one vector formula using d·n. refract computes cos θ_i from the dot product, then k = 1 − eta²(1 − cos²θ_i), which is cos²θ_t; a negative k means total internal reflection. Otherwise combine eta·d with a multiple of n.",
"reflect: k = 2·(d·n); tuple(round(a − k·b, 3) + 0.0). refract: cos_i = −d·n; k = 1 − eta²(1 − cos_i²); if k &lt; 0: None; f = eta·cos_i − √k; tuple(round(eta·a + f·b, 3) + 0.0).");
HZ("en35",
"A ray is origin + t·direction. Substituting it into the sphere equation |p − c|² = r² gives a quadratic in t; its discriminant tells you whether the ray misses, grazes or crosses the sphere, and the smallest positive root is the visible hit.",
"Compute a, b and c of the quadratic from the direction and the vector from the centre to the origin. If the discriminant is negative, return None; otherwise try the smaller root, then the larger (for an origin inside the sphere). render loops over pixels, builds each pixel's direction and marks hits.",
"oc = origin − center; a = d·d; b = 2·d·oc; c = oc·oc − r²; disc = b² − 4ac; if disc &lt; 0: None; for t in ((−b − √disc)/2a, (−b + √disc)/2a): if t &gt; 1e-9: return round(t, 3). render: for j, for i: d = (−1 + 2(i + 0.5)/w, 1 − 2(j + 0.5)/h, −1); '#' if hit else '.'.");
HZ("ni36",
"Whitted-style ray tracing: at each hit, compute direct light (with a shadow ray to check visibility) and, for shiny surfaces, recursively trace a reflected ray, mixing the results by reflectivity. A depth limit stops two mirrors bouncing forever.",
"Break it into helpers: vector maths; a sphere intersection that returns the smallest t &gt; 1e-6; nearest_hit over the scene. trace normalises d, finds the hit (or returns sky), computes p and n, casts the shadow ray, builds the local colour, and if reflective and depth remains, recurses with the reflected direction and blends.",
"trace: d = norm(d); hit = nearest(scene, o, d); None → sky. t, (c, rad, col, refl) = hit; p = o + t·d; n = (p − c)/rad; l = norm(light); q = p + 1e-4·n; diffuse = 0 if nearest(scene, q, l) else max(0, n·l); local = [ch·(0.1 + 0.9·diffuse)]; if refl &gt; 0 and depth &gt; 0: r = d − 2(d·n)n; rc = trace(scene, q, r, light, depth − 1); return [lc·(1 − refl) + x·refl]. shade rounds each channel (add 0.0).");
// ==== gfx.bezier ====
HZ("xi24",
"Each coordinate of a cubic Bézier is a weighted sum of four control values, with weights (1−t)³, 3(1−t)²t, 3(1−t)t², t³ that always add to 1. CSS easing curves are parametric, so to get y for a given time x you must first solve x(t) = x for t, which bisection does reliably because x(t) is monotonic.",
"Check the weights against the formula: every cubic weight should be part of (u + t)³ expanded. Differentiate term by term to check slope. In bisection, think about which half contains the answer when the midpoint's x is below the target.",
"Change the <code>2 * u * t * t * c</code> term to <code>3 * u * t * t * c</code>; add the factor <code>2 *</code> to the middle term of slope; and swap the branches: if bez(…, mid) &lt; x then <code>lo = mid</code>, else <code>hi = mid</code>.");
HZ("zf27",
"Unlike Bézier curves, a Catmull–Rom spline passes through its control points: each segment between P1 and P2 uses the neighbours P0 and P3 to set the tangents. Duplicating the end points gives the first and last segments a neighbour to use.",
"catmull evaluates the cubic formula once per coordinate. spline pads the list with copies of the first and last points, then for each consecutive window of four points samples t = 0, 1/samples, … (excluding 1, which is the next segment's start), and finally appends the last point.",
"catmull: per coordinate f(a, b, c, d) = 0.5·(2b + (−a + c)t + (2a − 5b + 4c − d)t² + (−a + 3b − 3c + d)t³), rounded (+ 0.0). spline: pts = [first] + points + [last]; for i in 1 … len(pts) − 3: for s in range(samples): append catmull(pts[i−1], pts[i], pts[i+1], pts[i+2], s/samples); append the last point as floats.");
HZ("en36",
"A Bézier curve of any degree can be evaluated by repeated linear interpolation (de Casteljau): interpolate between each pair of neighbouring control points at t, then between those results, until one point is left. Flattening samples the curve; its length is approximated by the polyline through the samples.",
"bezier loops while more than one point remains, replacing the list with the interpolations of consecutive pairs. flatten calls bezier at t = i/n for i = 0…n. length sums the distances between consecutive samples, taken before any rounding, so keep the loop in a helper that returns the exact point.",
"bezier: pts = floats; while len(pts) &gt; 1: pts = [lerp(p, q, t) for p, q in zip(pts, pts[1:])]; return rounded pts[0] (+ 0.0). flatten: [bezier(points, i/n) for i in range(n + 1)]. length: round(sum(math.dist(a, b) for consecutive exact samples), 3).");
HZ("ni37",
"SVG paths are a tiny language: a command letter, then numbers. Tokenising (splitting into letters and numbers) is the hard part; after that it's a loop with a 'current point', a 'current command' and the start of the current subpath for Z.",
"Tokenise with a regular expression. Walk tokens with an index: a letter sets the current command (Z acts at once); otherwise read as many numbers as the command needs (M and L take 2, H and V take 1) and update the point. After an M's first pair, the command becomes L. Track subpaths as lists.",
"tokens = re.findall(r'[MLHVZ]|-?\\d*\\.?\\d+', d). Loop: if token is 'Z': append subpath[0]; elif a letter: cmd = token; else: M → start a new subpath with (x, y), cmd = 'L'; L → append (x, y); H → append (x, current y); V → append (current x, y). perimeter: sum of math.dist over consecutive points in each subpath.");
HZ("ni38",
"A cubic Bézier always lies inside the convex hull of its control points, so if the two inner control points are close to the chord, the whole curve is close to a straight line. Splitting a Bézier at t = 0.5 with de Casteljau gives two smaller Béziers that are flatter, so recursion converges where the curve bends most.",
"flatness uses the point-to-line distance (a 2-D cross product over the chord length). split computes three levels of midpoints: the left half is (p0, m01, m012, m0123) and the right half is (m0123, m123, m23, p3). flatten is a recursive helper that appends end points to a shared list.",
"mid(a, b) = ((a.x + b.x)/2, (a.y + b.y)/2). split: a = mid(p0, p1), b = mid(p1, p2), c = mid(p2, p3), ab = mid(a, b), bc = mid(b, c), m = mid(ab, bc); return (p0, a, ab, m), (m, bc, c, p3). go(q, depth): if flatness(*q) ≤ tol or depth == 16: out.append(q[3]) else: l, r = split(*q); go(l, depth + 1); go(r, depth + 1). out starts as [p0]; round at the end.");
// ==== gfx.cuda ====
HZ("xi25",
"Each CUDA thread works out which element it owns from its block and thread indexes. For images it's natural to use 2-D blocks. A grid-stride loop lets a fixed-size grid process an array of any size: each thread jumps ahead by the total number of threads, which also keeps neighbouring threads on neighbouring elements (coalesced).",
"pixel_of mirrors the 1-D formula in each dimension, then flattens row-major. grid_stride is a range with step = total. saxpy runs every (block, thread) pair, computes its global id and lets it handle its elements.",
"Blanks, in order: <code>bdy</code>, <code>width</code>, <code>total</code>, <code>b * threads + t</code>.");
HZ("ni39",
"GPU launches are rounded up to whole blocks, so some threads at the edges do nothing (that's what the bounds check is for). Amdahl's law says the part of a program that stays serial caps the total speed-up, however many cores you add.",
"launch_2d uses ceiling division in each dimension and multiplies to get the total; idle is the total minus w·h. amdahl is one formula; max_speedup is the same with p/n → 0.",
"launch_2d: gx = −(−w // bx), gy = −(−h // by); threads = gx·gy·bx·by; idle = threads − w·h. amdahl: round(1 / ((1 − p) + p / n), 2). max_speedup: inf if p == 1 else round(1 / (1 − p), 2).");
HZ("zf28",
"A warp's 32 loads are served in aligned 128-byte segments. If neighbouring threads read neighbouring 4-byte floats, the whole warp needs one segment (coalesced). Strides and misalignment spread the addresses over more segments, wasting bandwidth.",
"Compute each thread's byte address, 4·(offset + i·stride), map it to its segment by integer division by 128, and count distinct segments. Efficiency compares the 128 useful bytes with the bytes actually fetched (segments × 128).",
"transactions: len({(4·(offset + i·stride)) // 128 for i in range(32)}). efficiency: round(32·4 / (transactions(stride, offset)·128), 3).");
HZ("en37",
"A CUDA launch has a grid of blocks, each with blockDim threads; a thread's global id is blockIdx × blockDim + threadIdx. Launches round up to whole blocks, leaving some idle threads. A parallel reduction adds pairs in rounds, halving the number of active elements each round, so n values need about log₂ n rounds.",
"launch_config is a ceiling division plus a subtraction. global_ids is a list comprehension. For tree_sum, pad the array with zeros to the next power of two, then repeatedly halve the size, adding the upper half onto the lower half, counting rounds.",
"launch_config: blocks = ceil(n / block); return blocks, blocks·block − n. global_ids: [block_idx·block_dim + t for t in range(block_dim)]. tree_sum: size = next power of two ≥ len; a = values + zeros; steps = 0; while size &gt; 1: size //= 2; a[i] += a[i + size] for i &lt; size; steps += 1. Return (a[0], steps).");
HZ("ni40",
"In the naive kernel every thread reads its own row and column, so each element of A and B is fetched from slow global memory n times. Tiling has a block load a tile of A and a tile of B once into fast shared memory, and every thread in the block reuses them T times, cutting global loads by a factor of about T.",
"Loop over output tiles (ti, tj) and, inside, over k-tiles tk. Copy the relevant A and B elements into small tile buffers (counting loads, padding missing ones with 0), then for each (i, j) in the output tile add Σ_k a_tile[i][k]·b_tile[k][j]. Use ceiling division for the number of tiles.",
"nt = ceil(n / T). For ti, tj, tk in range(nt): build a_t[i][k] = A[ti·T + i][tk·T + k] if both indexes &lt; n (loads += 1) else 0, and b_t similarly with B[tk·T + k][tj·T + j]. Then for each i, j with r = ti·T + i &lt; n and c = tj·T + j &lt; n: C[r][c] += Σ a_t[i][k]·b_t[k][j]. reduction_factor: build zero matrices of size n, run tiled_matmul, divide 2n³ by its loads.");
// ==== gfx.ar ====
HZ("xi26",
"Interpolating Euler angles gives wobbly, uneven motion and can hit gimbal lock. Quaternions represent rotations as points on a 4-D sphere; slerp moves along the sphere at constant speed. Because q and −q are the same rotation, checking the dot product's sign picks the shorter of the two arcs.",
"Normalise, fix the sign, then either do a cheap normalised lerp (when the angle is tiny and sin θ ≈ 0 would be unstable) or apply the slerp weights. The angle between two orientations is twice the angle between their quaternions.",
"Blanks, in order: <code>-d</code>, <code>t</code>, <code>th</code>, <code>d</code>.");
HZ("ni41",
"Stereo rendering places two virtual cameras one interpupillary distance (IPD) apart, along the head's right vector, which turns with the head. Comfort depends on the total motion-to-photon latency staying under about 20 ms, and sharpness on pixels per degree.",
"Compute the right vector from the yaw, scale it by half the IPD, subtract it for the left eye and add it for the right. latency_ok sums the stages. ppd divides pixels by degrees.",
"eyes: r = (cos θ, 0, −sin θ); h = ipd/2; left = head − r·h, right = head + r·h, rounded to 4 (+ 0.0). latency_ok: total = sum; (round(total, 2), total ≤ limit). ppd: round(pixels / fov_deg, 1).");
HZ("zf29",
"A pinhole camera maps a 3-D point to pixels by dividing by depth (Z) and scaling by the focal lengths, then shifting by the principal point. AR uses these intrinsics to draw virtual objects over the camera image; unprojecting a pixel with a known depth recovers the 3-D point.",
"project applies the two formulas after rejecting points with Z ≤ 0. unproject inverts them: subtract the principal point, divide by the focal length and multiply by the depth.",
"project: if Z ≤ 0: None; return (round(fx·X/Z + cx, 1), round(fy·Y/Z + cy, 1)). unproject: (round((u − cx)·depth/fx, 3), round((v − cy)·depth/fy, 3), round(depth, 3)).");
HZ("en38",
"A unit quaternion (w, x, y, z) = (cos(θ/2), sin(θ/2)·axis) represents a rotation by θ. Rotating a vector is q · (0, v) · q*, where q* negates the vector part, and multiplying quaternions composes rotations. Frame budgets are 1000/hz milliseconds.",
"quat normalises the axis and builds the half-angle form. qmul is the Hamilton product (four formulas). rotate wraps v as a pure quaternion, multiplies on both sides and returns the vector part. fits compares the sum of stage times with the budget.",
"quat: (cos h,) + sin h·axis/|axis| with h = radians(deg)/2. qmul: w = w1w2 − x1x2 − y1y2 − z1z2, x = w1x2 + x1w2 + y1z2 − z1y2, y = w1y2 − x1z2 + y1w2 + z1x2, z = w1z2 + x1y2 − y1x2 + z1w2. rotate: qmul(qmul(q, (0,) + v), conj)[1:], rounded. frame_budget_ms: round(1000/hz, 2). fits: sum(stage_ms) ≤ 1000/hz.");
