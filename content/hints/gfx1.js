// ==== gfx.color ====
HZ("xi15",
"sRGB stores values on a curve (roughly a power of 2.2) so that 8 bits give even-looking steps to our eyes. Light adds up linearly, so blending, lighting and resizing should convert to linear values first and back to sRGB at the end.",
"<code>hex_to_rgb</code> parses pairs of hex digits. <code>to_linear</code> and <code>to_srgb</code> are the two halves of the standard curve (a small straight segment near black, then a power curve). <code>mix</code> converts both channels to linear, interpolates, and converts back.",
"Blanks, in order: <code>16</code>, <code>2.4</code>, a clamp of s such as <code>max(0.0, min(1.0, s))</code> (or just <code>s</code>), and <code>to_linear(x) + (to_linear(y) - to_linear(x)) * t</code>.");
HZ("en27",
"A colour is three 8-bit channels; hex notation writes each as two base-16 digits. Perceived brightness weights green most and blue least (luma), and alpha compositing is a weighted average of the foreground and background.",
"Parsing and formatting are inverses: slice pairs of hex digits and <code>int(…, 16)</code>; format each channel with <code>02x</code>. <code>grey</code> is one weighted sum. <code>over</code> applies the same weighted average to each channel pair.",
"hex_to_rgb: <code>int(h[i:i+2], 16)</code> for i in (1, 3, 5). rgb_to_hex: \"#\" + join of <code>f\"{v:02x}\"</code>. grey: round(0.299 r + 0.587 g + 0.114 b). over: tuple of round(alpha·f + (1 − alpha)·b) over zip(fg, bg).");
HZ("zf18",
"HSL describes a colour as hue (angle around the colour wheel), saturation and lightness, which is how designers think; screens need RGB. Python's <code>colorsys</code> converts between them, but it calls the model HLS and uses 0–1 ranges for everything.",
"Scale on the way in (divide by 255, by 360, by 100) and on the way out (multiply and round). Watch the order: colorsys returns (h, l, s). <code>lighten</code> is convert → change l → clamp → convert back → format.",
"rgb_to_hsl: h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255); return round(h·360) % 360, round(s·100), round(l·100). hsl_to_rgb: colorsys.hls_to_rgb(h/360, l/100, s/100), each ×255 and rounded. lighten: parse hex, convert, l = min(1, max(0, l + amount/100)), convert back, format with %02x.");
HZ("ni23",
"Quantising a pixel loses some brightness (its error). Error diffusion carries that error to nearby pixels that are still to be processed, so the average brightness of a region stays right and smooth gradients become patterns of dots instead of bands.",
"Copy the image into floats. Visit pixels in reading order; pick the nearest level; compute err = old − new; add err × 7/16, 3/16, 5/16, 1/16 to the right, below-left, below and below-right pixels when they exist. The output pixel is the chosen level.",
"levels_for(n): <code>[round(255 * i / (n - 1)) for i in range(n)]</code>. dither: <code>a = [list(map(float, r)) for r in img]</code>; for y, for x: old = a[y][x]; new = nearest level; out[y][x] = new; err = old − new; distribute with bounds checks. mean: sum of all values ÷ count, rounded to 1.");
// ==== gfx.jpeg ====
HZ("xi16",
"JPEG's quality setting doesn't change the algorithm, only the quantisation table: lower quality means larger divisors, so more coefficients round to zero. Quantisation is the only lossy step, and PSNR is the usual objective measure of how much was lost.",
"Check each function against the description. Can any table entry become 0? Does <code>int()</code> round −2.6 to −3 the way 'nearest' requires? Is the PSNR formula using 255 or 255²?",
"Wrap the table entry in <code>max(1, …)</code>; use <code>round(c / q)</code> instead of <code>int(c / q)</code>; use <code>255 ** 2</code> in the PSNR formula.");
HZ("ni24",
"Our eyes see fine detail in brightness much better than in colour. Separating brightness (Y) from colour (Cb, Cr) lets JPEG and video codecs store colour at lower resolution with little visible loss.",
"to_ycbcr applies three weighted sums and clamps. subsample walks the output grid; output pixel (i, j) averages the 2×2 input block starting at (2i, 2j). With 4:2:0 each chroma channel has a quarter of the samples.",
"to_ycbcr: compute the three formulas, return tuple(max(0, min(255, round(v)))). subsample: <code>[[round((ch[2*i][2*j] + ch[2*i][2*j+1] + ch[2*i+1][2*j] + ch[2*i+1][2*j+1]) / 4) for j in range(w // 2)] for i in range(h // 2)]</code>. bytes_420: w·h + 2·(w//2)·(h//2).");
HZ("zf19",
"After quantisation the non-zero coefficients sit near the top-left of the block. Reading the block in zigzag order puts them first and the zeros last, and run-length coding then stores each non-zero AC value with the count of zeros before it, ending with an end-of-block marker.",
"zigzag is a sort of the 64 cells by diagonal (i + j), with the direction along the diagonal alternating. rle skips the first value (DC), finds the last non-zero AC value, emits (zeros_before, value) for each non-zero up to there, and appends (0, 0).",
"zigzag: sort cells by (i + j, i if (i + j) is odd else j) and read the values. rle: ac = values[1:]; last = index of the last non-zero (or −1); walk ac[:last + 1] counting zeros, appending (zeros, v) and resetting at each non-zero; finish with (0, 0).");
HZ("en28",
"The DCT rewrites a block of samples as a sum of cosine waves of increasing frequency; smooth data puts almost all its energy in the first coefficient. Quantising (divide and round) zeroes the small high-frequency ones, and the zigzag order puts those zeros together at the end.",
"<code>dct</code> is a double loop: for each frequency k, a weighted sum over all samples with the scale factor c_k. <code>compress</code> divides each coefficient by q and rounds. <code>zigzag</code> walks the anti-diagonals (r + c = s) in turn, reversing direction on alternate diagonals.",
"dct: for k in range(n): c = √(1/n) if k == 0 else √(2/n); X = c·Σ x_i·cos(π(2i + 1)k / 2n); round to 2 (add 0.0 to avoid −0.0). compress: [round(v / q) for v in dct(xs)]. zigzag: for s in range(2n − 1): cells = [(r, s − r) for valid r]; append cells as-is when s is odd, reversed when s is even.");
// ==== gfx.video ====
HZ("xi17",
"Consecutive frames are mostly the same content, moved a little. An encoder searches the previous frame for the best-matching block (motion estimation), stores the offset (motion vector) and encodes only the difference (residual), which is mostly near zero.",
"<code>sad</code> compares pixel by pixel with the offset applied to the previous frame. <code>best_vector</code> loops over all offsets in a square window, skips ones that leave the frame, and keeps the smallest (sad, dx, dy) tuple, so ties break on the smaller offset.",
"Blanks, in order: <code>x + dx + i</code>, <code>r + 1</code>, <code>y + dy + n &lt;= h</code>, <code>&lt;</code>.");
HZ("zf20",
"Raw video size is pixels per frame × frames per second × bits per pixel. With 4:2:0 chroma subsampling a pixel averages 12 bits (8 for brightness, 4 for the shared colour samples). Bitrate × time / 8 gives bytes; the compression ratio compares raw and encoded bitrates.",
"Each function is one formula. Keep units straight: bits → megabits is ÷ 10⁶; megabits → megabytes is ÷ 8.",
"raw_mbps: round(w·h·fps·bits_per_pixel / 1e6, 1). file_mb: round(mbps·seconds/8, 1). ratio: round(w·h·fps·12/1e6 / mbps).");
HZ("en29",
"Predicted frames can't be decoded alone: a P frame needs the previous anchor (I or P), and a B frame needs the anchors on both sides. Those anchors may depend on earlier ones, so showing one frame means decoding a whole chain back to an I frame.",
"Write a helper that returns a frame's direct references (none for I, previous anchor for P, previous and next anchor for B). Then do a graph search from k, collecting every frame you reach. Megabits to megabytes is a divide by 8.",
"refs(i): I → []; prev = nearest j &lt; i with gop[j] in \"IP\"; P → [prev]; B → [prev] plus the nearest anchor after i if any. Stack-based DFS from k with a seen set; return sorted(seen). stream_mb: round(bitrate·minutes·60/8, 1).");
HZ("ni25",
"Adaptive bitrate players balance two risks: picking too high a bitrate stalls playback (the buffer runs dry), picking too low wastes quality. They estimate throughput conservatively (a harmonic mean is pulled down by slow samples) and are more cautious when the buffer is small.",
"Keep the buffer level, the stall total and the list of past throughputs. Each segment: estimate (or take the lowest for the first), choose with the safety factor from the current buffer, compute the download time, update stall and buffer, add the segment's seconds, record the throughput.",
"For each b in bandwidths: if history: w = history[-3:]; est = len(w)/Σ(1/x); safety = 0.9 if buf ≥ 10 else 0.6; fit = [r for r in ladder if r ≤ est·safety]; rate = fit[-1] if fit else ladder[0]. Else rate = ladder[0]. t = rate·seg/b; if t > buf: stall += t − buf; buf = 0 else buf −= t. buf += seg; append b; record rate. Return rates, round(stall, 2), round(buf, 2).");
// ==== gfx.pipeline ====
HZ("xi18",
"Projection matrices put the depth into w, so dividing by w (the perspective divide) makes distant things smaller. Clipping happens before the divide against −w…w. The viewport transform maps the −1…1 square to pixels, flipping y. Back-face culling uses the winding order of the projected triangle.",
"<code>visible</code> checks each coordinate against w. <code>to_ndc</code> divides by w. <code>to_screen</code> shifts and scales x, and does the same for y after flipping it. <code>front_facing</code> is the sign of a 2-D cross product.",
"Blanks, in order: <code>w</code>, <code>w</code>, <code>1</code>, <code>&lt;</code>.");
HZ("ni26",
"The CPU cost of rendering is often in draw calls and state changes, not in the triangles. Engines sort draw lists to keep equal materials together (batching), and draw many copies of one mesh with a single instanced call.",
"state_changes walks the list comparing each material with the previous one. Sorting tuples groups equal materials. Instanced calls are the distinct pairs.",
"state_changes: count i where i == 0 or objs[i][0] != objs[i − 1][0]. sort_for_batching: sorted(objs). instanced_calls: len(set(objs)).");
HZ("en30",
"Perspective projection divides by depth: things twice as far appear half as big. Screen y grows downward, so the projected y is subtracted from the centre. A z-buffer keeps, for each pixel, the depth of the nearest fragment so far and only lets nearer fragments overwrite the colour.",
"<code>project</code> is one formula with an early return for points at or behind the camera. <code>zbuffer</code> keeps two grids (depth and colour) and processes fragments in order, comparing each with the stored depth.",
"project: if z ≥ 0 return None; return (round(width/2 + f·x/−z), round(height/2 − f·y/−z)). zbuffer: depth grid of inf, colour grid of '.'; for (x, y, d, c): if d &lt; depth[y][x]: store both. Return [''.join(row) for row in colour].");
HZ("zf21",
"An edge function tells you which side of a directed edge a point lies on: its sign flips as you cross the line. A point is inside a triangle when it's on the same side of all three edges. GPUs test pixel centres, (x + 0.5, y + 0.5).",
"Compute the three edge functions for each pixel centre. Accept the pixel if they're all ≥ 0 or all ≤ 0, which handles both clockwise and counter-clockwise triangles (and includes points on edges).",
"edge(a, b, p) = (b.x − a.x)(p.y − a.y) − (b.y − a.y)(p.x − a.x). Loop y in range(h), x in range(w): p = (x + 0.5, y + 0.5); e = edge(a, b, p), edge(b, c, p), edge(c, a, p); if all ≥ 0 or all ≤ 0: append (x, y). Return sorted.");
HZ("ni27",
"A rasteriser decides which pixels each triangle covers and interpolates vertex attributes (here depth) across it with barycentric weights. The depth buffer stores the nearest depth seen so far per pixel, which removes hidden surfaces regardless of drawing order.",
"Edge functions do double duty: their signs say whether a point is inside, and divided by the triangle's area they are the barycentric weights. Dividing by the signed area makes all weights non-negative inside for either winding. Interpolated z = w0·z0 + w1·z1 + w2·z2, compared with the buffer.",
"Make depth (inf) and colour ('.') grids. For each triangle: area = E(a, b, c); skip if 0. For each pixel centre p: w0 = E(b, c, p)/area, w1 = E(c, a, p)/area, w2 = E(a, b, p)/area; if all ≥ 0: z = w0·a.z + w1·b.z + w2·c.z; if z &lt; depth: store z and ch. depth_at reuses a shared helper that returns both grids.");
// ==== gfx.math ====
HZ("xi20",
"The dot product measures how much two vectors point the same way (|a||b|cos θ), so its sign answers front/behind and dividing by the lengths gives the angle. The cross product gives a vector perpendicular to both, used for surface normals and for left/right tests.",
"length uses dot with itself. normalize divides by the length. cross is the standard determinant pattern. angle_deg divides the dot by both lengths, clamps for floating-point safety, and converts acos to degrees. side looks only at the sign.",
"Blanks, in order: <code>a</code>, <code>a[0] * b[1] - a[1] * b[0]</code>, <code>c</code>, <code>\"behind\"</code>.");
HZ("ni29",
"Interpolation and its inverse let you convert between ranges: inverse_lerp asks 'how far along a…b is v', and lerp turns that fraction into a value in another range. Angles repeat every 360°, so the shortest turn needs wrapping into a fixed range.",
"lerp and inverse_lerp are one line each; remap composes them. For wrap_angle, Python's <code>%</code> always gives a result in 0…360 for positive 360, then values over 180 become negative.",
"lerp: round(a + (b − a)·t, 3). inverse_lerp: round((v − a)/(b − a), 3). remap: round(a2 + (b2 − a2)·(v − a1)/(b1 − a1), 3). wrap_angle: d = deg % 360; if d &gt; 180: d −= 360; round(d, 3).");
HZ("zf23",
"Barycentric coordinates describe a point as a weighted mix of a triangle's corners, with weights summing to 1. Each weight is the area of the sub-triangle opposite its vertex divided by the whole area. GPUs use exactly these weights to interpolate colours, UVs and normals across a triangle.",
"A signed-area helper (a 2-D cross product) gives all three weights: area(p, b, c)/area(a, b, c) for a, and so on. Outside the triangle one of the sub-areas changes sign, so its weight goes negative. interpolate applies the weights to each component of the vertex values.",
"area(a, b, c) = (b.x − a.x)(c.y − a.y) − (c.x − a.x)(b.y − a.y). u = area(p, b, c)/t, v = area(a, p, c)/t, w = area(a, b, p)/t. barycentric rounds them to 3. interpolate: round(u·x + v·y + w·z, 1) for x, y, z in zip(*values).");
HZ("en32",
"Homogeneous 3×3 matrices let translation, rotation and scale all be matrix multiplications, so they combine into one matrix. Order matters: the rightmost matrix is applied first. The dot product of unit vectors is the cosine of the angle between them, which turns a field-of-view check into one comparison.",
"Write the three matrix builders, a 3×3 multiply and apply (treat the point as (x, y, 1)). For in_view, compute the vector to the target and its length, reject it if too far, build the unit facing vector from the angle, and compare the cosine of the angle with cos(fov/2).",
"translate: [[1,0,tx],[0,1,ty],[0,0,1]]; rotate: [[c,−s,0],[s,c,0],[0,0,1]]; matmul: triple loop; apply: first two rows dotted with (x, y, 1), rounded. in_view: dist = hypot(dx, dy); 0 → True; &gt; max → False; f = (cos θ, sin θ); return (d·f)/dist ≥ cos(fov/2) − 1e-9.");
HZ("ni30",
"A view matrix is just a change of basis: express a point in the camera's own right/up/back axes, measured from the eye. Those axes come from the view direction and a rough 'up' hint, made exactly perpendicular with cross products.",
"Build z from eye − target (the camera looks the opposite way), x from up × z, then y from z × x so all three are perpendicular unit vectors. Check for degenerate inputs before normalising. Camera coordinates are the dot products of (p − eye) with each axis.",
"_axes: z = eye − target; if |z| &lt; 1e-9 raise; z /= |z|; c = cross(up, z); if |c| &lt; 1e-9 raise; x = c/|c|; y = cross(z, x). look_at rounds each axis. to_camera: d = p − eye; return (round(d·x, 3), round(d·y, 3), round(d·z, 3)). Add 0.0 to avoid −0.0.");
// ==== gfx.gameloop ====
HZ("xi21",
"Average FPS hides hitches: 99 fast frames and one 100 ms frame still average over 90 fps, but the player sees a freeze. Engines therefore track frame-time percentiles ('1% lows') and the number of frames over budget, and render with interpolation between fixed physics steps.",
"avg_fps divides the frame count by total time. over_budget compares each frame with 1000/fps. low_fps sorts frame times from longest to shortest, averages the first k and converts back to FPS. sleep_ms is the budget minus the work, floored at zero.",
"Blanks, in order: <code>sum(ms)</code>, <code>1000 / fps</code>, <code>True</code>, <code>max</code>.");
HZ("ni31",
"Polling gives you the state now; game logic usually wants transitions. Comparing this frame's set with the previous one gives edges (pressed, released) and levels (held). Jumping and menu selection should react to edges; movement reacts to held keys.",
"Walk the frames keeping <code>prev</code>. For each frame build the three groups with set operations, label them, sort the combined list, then set prev to this frame.",
"prev = set(); for cur in frames: ev = [(k, 'pressed') for k in cur − prev] + [(k, 'held') for k in cur &amp; prev] + [(k, 'released') for k in prev − cur]; append sorted(ev); prev = cur. jumps: indexes i where ('space', 'pressed') is in key_events(frames)[i].");
HZ("en33",
"Rendering runs as fast as it can, but physics must use a fixed step for stable, reproducible results. The accumulator collects real time and spends it in dt-sized physics steps; the leftover fraction tells the renderer how far to interpolate between the last two physics states.",
"For each frame add its time to the accumulator, then step while it holds at least one dt (with a tiny tolerance), up to max_steps. If the cap was hit and time is still left, throw it away so slow frames can't snowball. alpha is the remaining accumulator divided by dt.",
"acc = 0; for ft: acc += ft; steps = 0; while acc ≥ dt − 1e-12 and steps &lt; max_steps: acc −= dt; steps += 1. If steps == max_steps and acc ≥ dt: acc = 0. Append (steps, round(max(acc, 0)/dt, 2) + 0.0).");
HZ("zf24",
"An entity-component system stores data by component type instead of by object: an entity is just an id, and each component name maps entity ids to values. Systems run over all entities that have a particular set of components.",
"Keep a dict from component name to {entity: value} and a counter for ids. A query intersects the key sets of the requested components. The move system queries (pos, vel) and updates each position.",
"spawn: e = n; n += 1; add each keyword component; return e. add: c.setdefault(name, {})[e] = value. remove: c.get(name, {}).pop(e, None). query: sorted(set.intersection(*[set(c.get(n, {})) for n in names])) or [] for no names. system_move: for e in query('pos', 'vel'): pos = (x + vx·dt, y + vy·dt).");
HZ("ni32",
"A timer system is a priority queue ordered by fire time. Using game time (the sum of dt) instead of the wall clock means pausing, slow motion and replays all work. Scheduling the next repeat from the previous scheduled time keeps a 0.5 s timer exactly on 0.5, 1.0, 1.5… even when frames are uneven.",
"Keep a heap of (time, id). On update, set the new time and pop every entry whose time ≤ now (+ tolerance), skipping cancelled ones. For a repeating timer, decrease its remaining count and, if it has more to go, push it back with time + interval; that new entry is considered in the same loop.",
"after: every(delay, name, times=1) shares the code. every: id += 1; timers[id] = {name, interval, left}; heappush((now + interval, id)). cancel: remove from the dict. update: t += dt; while heap and heap[0][0] ≤ t + 1e-9: when, id = heappop; skip if id not in timers; fired.append(name); left −= 1 if not None; if left == 0: delete, else heappush((when + interval, id)). Return fired.");
// ==== gfx.shaders ====
HZ("xi19",
"A fragment shader can't see its neighbours; it only knows its own coordinates (and uniforms, textures). Procedural patterns come from maths on those coordinates: <code>floor</code> for repeating cells, distance for circles, and smoothstep for soft, anti-aliased edges.",
"<code>render</code> is the GPU's job: call the shader at each pixel centre with normalised coordinates. checker adds the cell indices in u and v and tests parity. disc measures the distance from the centre and passes it through an inverted smoothstep.",
"Blanks, in order: <code>(y + 0.5) / h</code>, <code>0</code>, <code>3</code>, <code>v - 0.5</code>.");
HZ("zf22",
"Shader languages provide tiny helpers used everywhere: clamp (limit a value), mix (linear interpolation) and smoothstep (an S-shaped 0→1 transition between two edges, used for soft edges). Toon shading quantises lighting into a few flat bands.",
"clamp is a max of a min; mix is a + (b − a)·t; smoothstep normalises x into 0…1 between the edges, clamps, and applies t²(3 − 2t). toon clamps the lighting to 0…1, multiplies by the band count, rounds up and divides back.",
"clamp: max(lo, min(hi, x)). mix: a + (b − a)·t. smoothstep: t = clamp((x − e0)/(e1 − e0), 0, 1); round(t·t·(3 − 2t), 4). toon: v = clamp(n_dot_l, 0, 1); round(math.ceil(v·bands)/bands, 3).");
HZ("en31",
"Phong lighting adds three terms: ambient (a constant), diffuse (how directly the light hits the surface, n·l) and specular (a highlight where the reflected light points at the viewer). Every direction must be a unit vector for the dot products to be cosines.",
"Normalise n, l and v. Diffuse is the clamped dot product. Reflect the light direction about the normal, r = 2(n·l)n − l, and raise the clamped r·v to the shininess power, only when the light is in front of the surface. Combine per channel and clamp to 0–255.",
"norm(v) divides by the length; dot is a sum of products. ndl = n·l; diffuse = max(0, ndl); spec = max(0, r·v)^shininess if ndl &gt; 0 else 0; channel = clamp(round(b·(ambient + diffuse) + 127.5·spec), 0, 255).");
HZ("ni28",
"A surface's normal tilts against the slope: where height rises to the right (positive dx), the normal leans left (negative x). Central differences estimate the slope from the neighbours on either side. Lighting then uses the per-pixel normal exactly as if the geometry were really bumpy.",
"Write one helper returning unrounded normals: for each pixel, find left/right and up/down neighbours with clamped indexes, compute dx and dy, build (−s·dx, −s·dy, 1) and normalise. <code>normals</code> rounds those; <code>light</code> dots them with the normalised light direction, adds ambient and scales. Note that at a border the clamped difference only covers one step, still divided by 2.",
"_raw(hmap, s): for y, x: l, r = max(0, x − 1), min(w − 1, x + 1); u, d likewise for rows; dx = (h[y][r] − h[y][l])/2; dy = (h[d][x] − h[u][x])/2; v = (−s·dx, −s·dy, 1); divide by its length. light: n · l̂, clamp at 0, add ambient, min 1, ×255, round. to_rgb: tuple(round((c + 1)/2·255)).");
// ==== gfx.physics ====
HZ("xi22",
"An impulse is an instant change in momentum. Applying equal and opposite impulses to the two bodies (scaled by inverse mass) conserves momentum; the restitution coefficient decides how much of the approach speed comes back as separation speed.",
"First check that the balls are actually approaching (otherwise resolving would pull them together). Compute j from the relative velocity, restitution and inverse masses, then subtract j/m1 from ball 1 and add j/m2 to ball 2.",
"Blanks, in order: <code>&lt;=</code>, <code>1 / m2</code>, <code>+</code>, <code>v2 ** 2</code>.");
HZ("ni33",
"Circles are the cheapest collision shape: two circles overlap exactly when the distance between centres is less than the sum of the radii. Engines then push them apart along the line joining the centres (the contact normal) by the penetration depth, split between them.",
"overlap compares squared values. penetration needs the real distance. separate computes the normal, handles the coincident-centre case with a fixed normal (1, 0), and moves each centre by half the depth in opposite directions.",
"overlap: dx² + dy² &lt; (r1 + r2)². penetration: d = hypot(dx, dy); max(0, r1 + r2 − d) rounded, 0 if not overlapping. separate: if not overlapping return (tuple(c1), tuple(c2)) as floats; n = (dx/d, dy/d) or (1, 0) when d == 0; half = (r1 + r2 − d)/2; return c1 − n·half, c2 + n·half, rounded.");
HZ("zf25",
"Velocity Verlet is a second-order integrator: it uses the acceleration at both the start and the end of the step to update velocity, so it keeps energy almost constant over long runs, unlike plain Euler, which gains or loses energy steadily.",
"Track x, v and the current acceleration. Each step: move x using v and a; compute the new acceleration from the new x; update v with the average of the old and new accelerations; carry the new acceleration forward.",
"a = −k·x/m; xs = [round(x, 4)]; repeat: x += v·dt + 0.5·a·dt²; a2 = −k·x/m; v += 0.5·(a + a2)·dt; a = a2; append round(x, 4). energy: round(0.5·k·x² + 0.5·m·v², 4).");
HZ("en34",
"Axis-aligned boxes overlap only if their ranges overlap on both axes. A circle meets a rectangle when the closest point of the rectangle to the centre is within the radius. Semi-implicit Euler updates velocity first and then position with the new velocity, which is more stable than updating position first.",
"aabb_overlap is four strict comparisons. circle_rect clamps the centre into the rectangle to get the closest point and compares squared distances. bounce loops: velocity += g·dt, position += velocity·dt, and if below the floor, snap to 0 and reverse and damp the velocity.",
"aabb: ax &lt; bx + bw and bx &lt; ax + aw and the same for y. circle_rect: px = clamp(cx, x, x + w), py likewise; (cx − px)² + (cy − py)² ≤ r². bounce: for each step: vy += g·dt; y += vy·dt; if y &lt; 0: y, vy = 0, −vy·restitution; append round(y, 2) + 0.0.");
HZ("ni34",
"Collision detection has a broad phase (cheaply find pairs that might collide) and a narrow phase (exactly test those). A uniform grid works well when objects are similar in size: an object can only touch objects in the cells its bounding box covers.",
"cells_for loops over the integer cell range in x and y. candidates builds a dict cell → ids, then collects pairs from each cell into a set (a pair sharing two cells must be counted once). collisions filters candidates with the exact circle test; brute applies the same test to every pair.",
"cells_for: [(cx, cy) for cx in range(floor((x − r)/s), floor((x + r)/s) + 1) for cy in …], sorted. candidates: grid = defaultdict(list); for each obj, for each cell, append id; pairs = set of combinations(sorted(ids), 2) per cell; return sorted. collisions: look up objects by id and test (dx² + dy² &lt; (r1 + r2)²). brute: same test over combinations of objs.");
