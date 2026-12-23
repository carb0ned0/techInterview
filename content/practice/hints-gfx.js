// Graphics, games and media practice: each lesson's exercise (fill the blanks / fix the bugs), new ladder
// problems so every lesson has an understand → use → think-it-through set (small runnable models of codecs,
// rasterisers, shaders, physics, ray tracers, curves, GPU kernels and XR maths), and 3-level hints for the
// older problems.
{
// ---------- gfx.color ----------
P({id:"xi15",tp:"eng",c:"gfx.color",t:"Gamma-correct colour blending (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Stored sRGB values are gamma-encoded, so mixing them directly makes blends too dark. Fill the blanks. <code>hex_to_rgb("#ff8000")</code> returns <code>(255, 128, 0)</code>. <code>to_linear(v)</code> turns an 8-bit sRGB value into linear light from 0 to 1: <code>c = v / 255</code>, then <code>c / 12.92</code> if c ≤ 0.04045, otherwise <code>((c + 0.055) / 1.055) ** 2.4</code>. <code>to_srgb(c)</code> is the inverse: <code>12.92 * c</code> if c ≤ 0.0031308, otherwise <code>1.055 * c ** (1 / 2.4) - 0.055</code>, then scaled to 0–255 and rounded. <code>mix(a, b, t)</code> blends two RGB colours in <b>linear</b> space (t = 0 gives a, t = 1 gives b) and returns RGB ints. <code>naive_mix</code> blends the stored values directly, for comparison.`,
sig:"hex_to_rgb(h), to_linear(v), to_srgb(c), mix(a, b, t), naive_mix(a, b, t)",
st:R`def hex_to_rgb(h):
    return tuple(int(h[i:i + 2], ___) for i in (1, 3, 5))

def to_linear(v):
    c = v / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** ___

def to_srgb(c):
    s = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return round(___ * 255)

def mix(a, b, t):
    return tuple(to_srgb(___) for x, y in zip(a, b))

def naive_mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))`,
T:[["hex_to_rgb('#ff8000')","(255, 128, 0)"],["[to_srgb(to_linear(v)) for v in (0, 1, 50, 128, 200, 255)]","[0, 1, 50, 128, 200, 255]"],["round(to_linear(128), 4)","0.2159"],["mix((255, 0, 0), (0, 255, 0), 0.5)","(188, 188, 0)"],["naive_mix((255, 0, 0), (0, 255, 0), 0.5)","(128, 128, 0)"],["mix((0, 0, 0), (255, 255, 255), 0.5)","(188, 188, 188)"]],
h:["Hex digits are base 16.","The exponent in the sRGB curve is 2.4.","Blend the linear values, then convert back."],
hz:["sRGB stores values on a curve (roughly a power of 2.2) so that 8 bits give even-looking steps to our eyes. Light adds up linearly, so blending, lighting and resizing should convert to linear values first and back to sRGB at the end.","<code>hex_to_rgb</code> parses pairs of hex digits. <code>to_linear</code> and <code>to_srgb</code> are the two halves of the standard curve (a small straight segment near black, then a power curve). <code>mix</code> converts both channels to linear, interpolates, and converts back.","Blanks, in order: <code>16</code>, <code>2.4</code>, a clamp of s such as <code>max(0.0, min(1.0, s))</code> (or just <code>s</code>), and <code>to_linear(x) + (to_linear(y) - to_linear(x)) * t</code>."],
sol:R`def hex_to_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def to_linear(v):
    c = v / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def to_srgb(c):
    s = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, s)) * 255)

def mix(a, b, t):
    return tuple(to_srgb(to_linear(x) + (to_linear(y) - to_linear(x)) * t) for x, y in zip(a, b))

def naive_mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))`,
why:`A 50/50 mix of red and green in linear space gives (188, 188, 0), a bright yellow; mixing the stored values gives (128, 128, 0), a muddy olive, because sRGB 128 is only about 22% of the light of 255. Browsers, image resizers and game engines that get this wrong produce dark fringes and dull gradients.`,
w:["Average the stored 0–255 numbers directly.","Convert to linear light, do the maths there, convert back.",["parse hex in base 16","to_linear: divide by 255 and apply the curve (exponent 2.4)","to_srgb: apply the inverse curve, clamp, scale and round","mix: interpolate linear values, then convert back"],"Forgetting that 50% grey in sRGB (128) is not half the light: that is the whole bug being fixed."]});

P({id:"ni23",tp:"eng",c:"gfx.color",t:"Floyd–Steinberg dithering",d:"H",pr:1,
p:`To show a greyscale image with only a few grey levels (an e-ink screen, a GIF, a printer), rounding each pixel alone gives flat bands. <b>Error diffusion</b> does better: scan rows top to bottom, left to right; set each pixel to the nearest allowed level, then spread its error (old − new) to neighbours that haven't been processed yet: 7/16 to the right, 3/16 below-left, 5/16 below, 1/16 below-right (skip neighbours outside the image). Write <code>levels_for(n)</code> returning the n evenly spaced levels from 0 to 255 (rounded ints), and <code>dither(img, n=2)</code> taking rows of grey values and returning rows of ints from those levels. Pixels keep their accumulated error as floats while the scan runs. Also write <code>mean(img)</code>, the average value rounded to 1, to check that dithering keeps the overall brightness.`,
sig:"levels_for(n), dither(img, n=2), mean(img)",
st:R`def levels_for(n):
    pass

def dither(img, n=2):
    pass

def mean(img):
    pass`,
cons:["1 ≤ rows, columns ≤ 200","2 ≤ n ≤ 256","0 ≤ pixel ≤ 255"],
T:[["levels_for(2)","[0, 255]"],["levels_for(4)","[0, 85, 170, 255]"],["dither([[100, 100, 100, 100]])","[[0, 255, 0, 0]]"],["dither([[128, 128], [128, 128]])","[[255, 0], [0, 255]]"],["dither([[0, 255], [255, 0]])","[[0, 255], [255, 0]]"],["mean(dither([[128] * 8 for _ in range(8)]))","127.5"],["dither([[90, 180, 30]], 4)","[[85, 170, 0]]"]],
h:["Work on a float copy of the image.","Nearest level = min(levels, key=lambda L: abs(L - value)).","Only push error right and down: those pixels haven't been visited."],
hz:["Quantising a pixel loses some brightness (its error). Error diffusion carries that error to nearby pixels that are still to be processed, so the average brightness of a region stays right and smooth gradients become patterns of dots instead of bands.","Copy the image into floats. Visit pixels in reading order; pick the nearest level; compute err = old − new; add err × 7/16, 3/16, 5/16, 1/16 to the right, below-left, below and below-right pixels when they exist. The output pixel is the chosen level.","levels_for(n): <code>[round(255 * i / (n - 1)) for i in range(n)]</code>. dither: <code>a = [list(map(float, r)) for r in img]</code>; for y, for x: old = a[y][x]; new = nearest level; out[y][x] = new; err = old − new; distribute with bounds checks. mean: sum of all values ÷ count, rounded to 1."],
sol:R`def levels_for(n):
    return [round(255 * i / (n - 1)) for i in range(n)]

def dither(img, n=2):
    levels = levels_for(n)
    h, w = len(img), len(img[0])
    a = [list(map(float, row)) for row in img]
    out = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            old = a[y][x]
            new = min(levels, key=lambda L: abs(L - old))
            out[y][x] = new
            err = old - new
            for dx, dy, f in ((1, 0, 7), (-1, 1, 3), (0, 1, 5), (1, 1, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and ny < h:
                    a[ny][nx] += err * f / 16
    return out

def mean(img):
    vals = [v for row in img for v in row]
    return round(sum(vals) / len(vals), 1)`,
why:`Error diffusion trades spatial resolution for tonal resolution: our eyes average neighbouring dots, so a 1-bit image can still show smooth shading. The same idea (with different weights) is used in printing, GIF and palette conversion, and audio bit-depth reduction.`,
w:["Round each pixel to the nearest level independently, which gives hard bands.","Quantise in reading order and push each pixel's error to the unvisited neighbours.",["make a float copy","pick the nearest level","err = old − new","add err·7/16 right, 3/16 below-left, 5/16 below, 1/16 below-right, within bounds"],"Pushing error to pixels you've already output (left or above): it's lost and brightness drifts."]});

PX("en27",{cons:["Hex strings are '#' plus 6 hex digits","Channels are integers 0–255","0 ≤ alpha ≤ 1"],hz:[
"A colour is three 8-bit channels; hex notation writes each as two base-16 digits. Perceived brightness weights green most and blue least (luma), and alpha compositing is a weighted average of the foreground and background.",
"Parsing and formatting are inverses: slice pairs of hex digits and <code>int(…, 16)</code>; format each channel with <code>02x</code>. <code>grey</code> is one weighted sum. <code>over</code> applies the same weighted average to each channel pair.",
"hex_to_rgb: <code>int(h[i:i+2], 16)</code> for i in (1, 3, 5). rgb_to_hex: \"#\" + join of <code>f\"{v:02x}\"</code>. grey: round(0.299 r + 0.587 g + 0.114 b). over: tuple of round(alpha·f + (1 − alpha)·b) over zip(fg, bg)."]});
PX("zf18",{cons:["0 ≤ r, g, b ≤ 255","0 ≤ h < 360, 0 ≤ s, l ≤ 100","−100 ≤ amount ≤ 100"],hz:[
"HSL describes a colour as hue (angle around the colour wheel), saturation and lightness, which is how designers think; screens need RGB. Python's <code>colorsys</code> converts between them, but it calls the model HLS and uses 0–1 ranges for everything.",
"Scale on the way in (divide by 255, by 360, by 100) and on the way out (multiply and round). Watch the order: colorsys returns (h, l, s). <code>lighten</code> is convert → change l → clamp → convert back → format.",
"rgb_to_hsl: h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255); return round(h·360) % 360, round(s·100), round(l·100). hsl_to_rgb: colorsys.hls_to_rgb(h/360, l/100, s/100), each ×255 and rounded. lighten: parse hex, convert, l = min(1, max(0, l + amount/100)), convert back, format with %02x."]});

// ---------- gfx.jpeg ----------
P({id:"xi16",tp:"eng",c:"gfx.jpeg",t:"Quality settings and quantisation (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`This code models how a JPEG quality slider works, but it has <b>three bugs</b>. <code>scale_table(base, quality)</code> scales a quantisation table the way libjpeg does: for quality &lt; 50 the scale is <code>5000 // quality</code>, otherwise <code>200 - 2 * quality</code>; each entry becomes <code>(b * scale + 50) // 100</code> but never less than 1 (quality 100 would otherwise give zeros and a division by zero). <code>quantize(coeffs, table)</code> divides each coefficient by its table entry and <b>rounds to the nearest</b> integer (not toward zero). <code>dequantize</code> multiplies back. <code>psnr(a, b)</code> measures quality in decibels: <code>10 · log10(255² / mse)</code>, rounded to 2, or <code>float("inf")</code> when the values are identical. Fix the bugs.`,
sig:"scale_table(base, quality), quantize(coeffs, table), dequantize(q, table), psnr(a, b)",
st:R`import math

def scale_table(base, quality):
    scale = 5000 // quality if quality < 50 else 200 - 2 * quality
    return [(b * scale + 50) // 100 for b in base]

def quantize(coeffs, table):
    return [int(c / q) for c, q in zip(coeffs, table)]

def dequantize(q, table):
    return [v * t for v, t in zip(q, table)]

def psnr(a, b):
    mse = sum((x - y) ** 2 for x, y in zip(a, b)) / len(a)
    if mse == 0:
        return float("inf")
    return round(10 * math.log10(255 / mse), 2)`,
T:[["scale_table([16, 11, 10, 16], 50)","[16, 11, 10, 16]"],["scale_table([16, 11, 10, 16], 10)","[80, 55, 50, 80]"],["scale_table([16, 11, 10, 16], 100)","[1, 1, 1, 1]"],["quantize([-26.4, 7.6, -3.5, 0.4], [16, 11, 10, 16])","[-2, 1, 0, 0]"],["dequantize(quantize([-26.4, 7.6, -3.5, 0.4], [16, 11, 10, 16]), [16, 11, 10, 16])","[-32, 11, 0, 0]"],["psnr([52, 55, 61, 66], [50, 56, 60, 70])","40.73"],["psnr([1, 2], [1, 2]) == float('inf')","True"]],
h:["What does quality 100 do to every entry?","int() truncates toward zero.","PSNR uses the peak value squared."],
hz:["JPEG's quality setting doesn't change the algorithm, only the quantisation table: lower quality means larger divisors, so more coefficients round to zero. Quantisation is the only lossy step, and PSNR is the usual objective measure of how much was lost.","Check each function against the description. Can any table entry become 0? Does <code>int()</code> round −2.6 to −3 the way 'nearest' requires? Is the PSNR formula using 255 or 255²?","Wrap the table entry in <code>max(1, …)</code>; use <code>round(c / q)</code> instead of <code>int(c / q)</code>; use <code>255 ** 2</code> in the PSNR formula."],
sol:R`import math

def scale_table(base, quality):
    scale = 5000 // quality if quality < 50 else 200 - 2 * quality
    return [max(1, (b * scale + 50) // 100) for b in base]

def quantize(coeffs, table):
    return [round(c / q) for c, q in zip(coeffs, table)]

def dequantize(q, table):
    return [v * t for v, t in zip(q, table)]

def psnr(a, b):
    mse = sum((x - y) ** 2 for x, y in zip(a, b)) / len(a)
    if mse == 0:
        return float("inf")
    return round(10 * math.log10(255 ** 2 / mse), 2)`,
why:`Quality 10 multiplies every divisor by 5, quality 100 makes them all 1 (nearly lossless). Truncating instead of rounding biases every coefficient toward zero, which visibly darkens and flattens blocks. PSNR above about 40 dB usually looks identical to the original; below 30 dB artefacts show.`,
w:["Guess at the bugs by eye.","Test each function on a value where the rule matters (quality 100, a negative coefficient, a known PSNR).",["clamp table entries to at least 1","round to nearest, not toward zero","PSNR uses 255² over the mean squared error"],"Thinking int() rounds: int(-2.6) is -2 and int(0.69) is 0."]});

P({id:"ni24",tp:"eng",c:"gfx.jpeg",t:"YCbCr and 4:2:0 chroma subsampling",d:"E",pr:1,
p:`JPEG first converts RGB to YCbCr: one brightness channel and two colour-difference channels. Use the JPEG (full-range) formulas, rounding each result and clamping to 0–255: <code>Y = 0.299R + 0.587G + 0.114B</code>, <code>Cb = 128 − 0.168736R − 0.331264G + 0.5B</code>, <code>Cr = 128 + 0.5R − 0.418688G − 0.081312B</code>. Write <code>to_ycbcr(rgb)</code>. Then <code>subsample(ch)</code>: ch is a 2-D list with even width and height; return the channel at half size in each direction, each value the rounded average of its 2×2 block. Finally <code>bytes_420(w, h)</code>: bytes for a w×h image with full-size Y and both chroma channels at quarter size (one byte per sample).`,
sig:"to_ycbcr(rgb), subsample(ch), bytes_420(w, h)",
st:R`def to_ycbcr(rgb):
    pass

def subsample(ch):
    pass

def bytes_420(w, h):
    pass`,
cons:["0 ≤ R, G, B ≤ 255","subsample: width and height are even, at most 4096","w and h are even"],
T:[["to_ycbcr((255, 255, 255))","(255, 128, 128)"],["to_ycbcr((255, 0, 0))","(76, 85, 255)"],["to_ycbcr((0, 0, 255))","(29, 255, 107)"],["subsample([[10, 20, 30, 40], [30, 40, 50, 60]])","[[25, 45]]"],["subsample([[1, 2], [3, 5]])","[[3]]"],["[bytes_420(1920, 1080), 1920 * 1080 * 3]","[3110400, 6220800]"]],
h:["Clamp with max(0, min(255, round(v))).","Average ch[2i][2j], ch[2i][2j+1], ch[2i+1][2j], ch[2i+1][2j+1]."],
hz:["Our eyes see fine detail in brightness much better than in colour. Separating brightness (Y) from colour (Cb, Cr) lets JPEG and video codecs store colour at lower resolution with little visible loss.","to_ycbcr applies three weighted sums and clamps. subsample walks the output grid; output pixel (i, j) averages the 2×2 input block starting at (2i, 2j). With 4:2:0 each chroma channel has a quarter of the samples.","to_ycbcr: compute the three formulas, return tuple(max(0, min(255, round(v)))). subsample: <code>[[round((ch[2*i][2*j] + ch[2*i][2*j+1] + ch[2*i+1][2*j] + ch[2*i+1][2*j+1]) / 4) for j in range(w // 2)] for i in range(h // 2)]</code>. bytes_420: w·h + 2·(w//2)·(h//2)."],
sol:R`def to_ycbcr(rgb):
    r, g, b = rgb
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b
    cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b
    return tuple(max(0, min(255, round(v))) for v in (y, cb, cr))

def subsample(ch):
    h, w = len(ch), len(ch[0])
    return [[round((ch[2 * i][2 * j] + ch[2 * i][2 * j + 1] + ch[2 * i + 1][2 * j] + ch[2 * i + 1][2 * j + 1]) / 4)
             for j in range(w // 2)] for i in range(h // 2)]

def bytes_420(w, h):
    return w * h + 2 * (w // 2) * (h // 2)`,
why:`4:2:0 alone halves the raw data (1.5 bytes per pixel instead of 3) before any DCT happens, and it's used by almost every JPEG, H.264 and AV1 stream. It's also why thin red text on blue can look smeared in compressed images: the colour edges were averaged away.`,
w:["Compress R, G and B separately at full resolution.","Separate brightness from colour and store colour at quarter resolution.",["apply the three YCbCr formulas, round and clamp","average each 2×2 block of a chroma channel","count Y samples plus two quarter-size chroma planes"],"Forgetting to clamp: rounding can push Cb or Cr just past 255 for saturated colours."]});

PX("en28",{cons:["1 ≤ len(xs) ≤ 64","q ≥ 1","1 ≤ n ≤ 16"],hz:[
"The DCT rewrites a block of samples as a sum of cosine waves of increasing frequency; smooth data puts almost all its energy in the first coefficient. Quantising (divide and round) zeroes the small high-frequency ones, and the zigzag order puts those zeros together at the end.",
"<code>dct</code> is a double loop: for each frequency k, a weighted sum over all samples with the scale factor c_k. <code>compress</code> divides each coefficient by q and rounds. <code>zigzag</code> walks the anti-diagonals (r + c = s) in turn, reversing direction on alternate diagonals.",
"dct: for k in range(n): c = √(1/n) if k == 0 else √(2/n); X = c·Σ x_i·cos(π(2i + 1)k / 2n); round to 2 (add 0.0 to avoid −0.0). compress: [round(v / q) for v in dct(xs)]. zigzag: for s in range(2n − 1): cells = [(r, s − r) for valid r]; append cells as-is when s is odd, reversed when s is even."]});
PX("zf19",{cons:["block is 8×8 integers","values has exactly 64 entries"],hz:[
"After quantisation the non-zero coefficients sit near the top-left of the block. Reading the block in zigzag order puts them first and the zeros last, and run-length coding then stores each non-zero AC value with the count of zeros before it, ending with an end-of-block marker.",
"zigzag is a sort of the 64 cells by diagonal (i + j), with the direction along the diagonal alternating. rle skips the first value (DC), finds the last non-zero AC value, emits (zeros_before, value) for each non-zero up to there, and appends (0, 0).",
"zigzag: sort cells by (i + j, i if (i + j) is odd else j) and read the values. rle: ac = values[1:]; last = index of the last non-zero (or −1); walk ac[:last + 1] counting zeros, appending (zeros, v) and resetting at each non-zero; finish with (0, 0)."]});

// ---------- gfx.video ----------
P({id:"xi17",tp:"eng",c:"gfx.video",t:"Motion search for one block (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Inter-frame compression stores a block as "the block at offset (dx, dy) in the previous frame, plus a small correction". Fill the blanks. <code>sad(prev, cur, x, y, dx, dy, n)</code> is the sum of absolute differences between the n×n block of <code>cur</code> at (x, y) and the block of <code>prev</code> at (x + dx, y + dy). <code>best_vector(prev, cur, x, y, n, r)</code> tries every offset with −r ≤ dx, dy ≤ r whose block stays inside the frame and returns <code>(sad, dx, dy)</code> for the smallest SAD (ties: the smallest (sad, dx, dy) tuple). <code>residual(prev, cur, x, y, dx, dy, n)</code> returns the n×n correction cur − prediction. Frames are lists of rows, indexed <code>frame[row][col]</code>, so x is the column and y the row.`,
sig:"sad(prev, cur, x, y, dx, dy, n), best_vector(prev, cur, x, y, n, r), residual(prev, cur, x, y, dx, dy, n)",
st:R`def sad(prev, cur, x, y, dx, dy, n):
    return sum(abs(cur[y + j][x + i] - prev[y + dy + j][___])
               for j in range(n) for i in range(n))

def best_vector(prev, cur, x, y, n, r):
    h, w = len(prev), len(prev[0])
    best = None
    for dy in range(-r, r + 1):
        for dx in range(-r, ___):
            if 0 <= x + dx and x + dx + n <= w and 0 <= y + dy and ___:
                cand = (sad(prev, cur, x, y, dx, dy, n), dx, dy)
                if best is None or cand ___ best:
                    best = cand
    return best

def residual(prev, cur, x, y, dx, dy, n):
    return [[cur[y + j][x + i] - prev[y + dy + j][x + dx + i] for i in range(n)] for j in range(n)]`,
T:[["sad(PREV, CUR, 2, 2, 0, 0, 2)","23"],["best_vector(PREV, CUR, 2, 2, 2, 2)","(1, -1, -1)"],["residual(PREV, CUR, 2, 2, -1, -1, 2)","[[0, 0], [0, -1]]"],["best_vector(PREV, PREV, 1, 1, 2, 1)","(0, 0, 0)"],["best_vector(PREV, CUR, 0, 0, 2, 1)","(9, 0, 0)"]],
h:["The previous-frame column is x + dx + i.","range(-r, r + 1) includes r.","The block must fit vertically too: y + dy + n ≤ h."],
hz:["Consecutive frames are mostly the same content, moved a little. An encoder searches the previous frame for the best-matching block (motion estimation), stores the offset (motion vector) and encodes only the difference (residual), which is mostly near zero.","<code>sad</code> compares pixel by pixel with the offset applied to the previous frame. <code>best_vector</code> loops over all offsets in a square window, skips ones that leave the frame, and keeps the smallest (sad, dx, dy) tuple, so ties break on the smaller offset.","Blanks, in order: <code>x + dx + i</code>, <code>r + 1</code>, <code>y + dy + n &lt;= h</code>, <code>&lt;</code>."],
setup:R`PREV = [[0, 0, 0, 0, 0, 0],
        [0, 9, 8, 0, 0, 0],
        [0, 7, 6, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0]]
CUR = [[0, 0, 0, 0, 0, 0],
       [0, 0, 0, 0, 0, 0],
       [0, 0, 9, 8, 0, 0],
       [0, 0, 7, 5, 0, 0],
       [0, 0, 0, 0, 0, 0],
       [0, 0, 0, 0, 0, 0]]`,
sol:R`def sad(prev, cur, x, y, dx, dy, n):
    return sum(abs(cur[y + j][x + i] - prev[y + dy + j][x + dx + i])
               for j in range(n) for i in range(n))

def best_vector(prev, cur, x, y, n, r):
    h, w = len(prev), len(prev[0])
    best = None
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if 0 <= x + dx and x + dx + n <= w and 0 <= y + dy and y + dy + n <= h:
                cand = (sad(prev, cur, x, y, dx, dy, n), dx, dy)
                if best is None or cand < best:
                    best = cand
    return best

def residual(prev, cur, x, y, dx, dy, n):
    return [[cur[y + j][x + i] - prev[y + dy + j][x + dx + i] for i in range(n)] for j in range(n)]`,
why:`The bright square moved one pixel right and down, so the block at (2, 2) is best predicted from offset (−1, −1) with SAD 1, and the residual is all zeros except a single −1. Real encoders search far bigger windows with clever patterns (diamond, hierarchical) and sub-pixel precision, but the idea is exactly this.`,
w:["Encode every block from scratch, like JPEG.","Find where the block was in the previous frame and send the offset plus the small difference.",["SAD: add |cur − prev shifted by (dx, dy)| over the block","try every offset in the window that stays inside the frame","keep the smallest (sad, dx, dy)","residual = current block − predicted block"],"Swapping row and column: frame[y][x], so dy moves rows and dx moves columns."]});

P({id:"ni25",tp:"eng",c:"gfx.video",t:"An adaptive bitrate player",d:"H",pr:1,
p:`A streaming player downloads a video as segments of <code>seg</code> seconds, each available at the bitrates in <code>ladder</code> (Mbps, ascending). Simulate <code>abr(ladder, bandwidths, seg=4)</code>, where <code>bandwidths[i]</code> is the real throughput (Mbps) while downloading segment i. The buffer starts at 0 seconds. For each segment:<br>1. <b>Estimate</b> throughput as the harmonic mean of the last (up to) 3 measured throughputs, i.e. n ÷ Σ(1/b). For the first segment there's no measurement: pick the lowest bitrate.<br>2. <b>Choose</b> the highest bitrate ≤ estimate × safety, where safety is 0.9 if the buffer is at least 10 s, else 0.6; if none fits, the lowest.<br>3. <b>Download</b>: it takes bitrate × seg ÷ bandwidth seconds. While downloading the buffer drains; if the download takes longer than the buffer holds, the difference is a stall and the buffer hits 0. Otherwise the buffer drops by the download time.<br>4. Add seg seconds to the buffer and record the measured bandwidth.<br>Return <code>(chosen bitrates, total stall seconds rounded to 2, final buffer rounded to 2)</code>.`,
sig:"abr(ladder, bandwidths, seg=4)",
st:R`def abr(ladder, bandwidths, seg=4):
    pass`,
cons:["1 ≤ len(ladder) ≤ 10, ascending, all > 0","0 ≤ len(bandwidths) ≤ 10⁴, all > 0","1 ≤ seg ≤ 10"],
T:[["abr([1, 3, 6], [9, 9, 9, 9, 9, 9])","([1, 3, 3, 3, 6, 6], 0.44, 14.67)"],["abr([1, 3, 6], [9, 9, 9, 2, 2, 2])","([1, 3, 3, 3, 1, 1], 0.44, 11.33)"],["abr([0.5, 1, 2], [0.25, 0.25])","([0.5, 0.5], 12.0, 4.0)"],["abr([1, 2], [])","([], 0.0, 0.0)"],["abr([0.4, 1.2, 2.8, 5.0], [8, 9, 7, 3, 1.5, 1.2, 4, 10, 12, 12])","([0.4, 2.8, 5.0, 2.8, 2.8, 1.2, 0.4, 0.4, 1.2, 5.0], 0.2, 18.07)"]],
h:["The harmonic mean of the last 3 is len(w) / sum(1 / b for b in w).","Stall when download time > buffer.","The safety factor depends on the buffer before the download."],
hz:["Adaptive bitrate players balance two risks: picking too high a bitrate stalls playback (the buffer runs dry), picking too low wastes quality. They estimate throughput conservatively (a harmonic mean is pulled down by slow samples) and are more cautious when the buffer is small.","Keep the buffer level, the stall total and the list of past throughputs. Each segment: estimate (or take the lowest for the first), choose with the safety factor from the current buffer, compute the download time, update stall and buffer, add the segment's seconds, record the throughput.","For each b in bandwidths: if history: w = history[-3:]; est = len(w)/Σ(1/x); safety = 0.9 if buf ≥ 10 else 0.6; fit = [r for r in ladder if r ≤ est·safety]; rate = fit[-1] if fit else ladder[0]. Else rate = ladder[0]. t = rate·seg/b; if t > buf: stall += t − buf; buf = 0 else buf −= t. buf += seg; append b; record rate. Return rates, round(stall, 2), round(buf, 2)."],
sol:R`def abr(ladder, bandwidths, seg=4):
    buf, stall, hist, chosen = 0.0, 0.0, [], []
    for b in bandwidths:
        if hist:
            w = hist[-3:]
            est = len(w) / sum(1 / x for x in w)
            safety = 0.9 if buf >= 10 else 0.6
            fit = [r for r in ladder if r <= est * safety]
            rate = fit[-1] if fit else ladder[0]
        else:
            rate = ladder[0]
        t = rate * seg / b
        if t > buf:
            stall += t - buf
            buf = 0.0
        else:
            buf -= t
        buf += seg
        hist.append(b)
        chosen.append(rate)
    return chosen, round(stall, 2), round(buf, 2)`,
why:`This is the core of a throughput-based ABR algorithm like the ones in hls.js and dash.js. Real players add buffer-based rules (BOLA), smoothing to avoid flapping between levels, and a startup phase; the trade-off between rebuffering and quality is the same.`,
w:["Always pick the bitrate just below the last measured bandwidth.","Estimate conservatively, be more careful when the buffer is low, and account for stalls.",["first segment: lowest bitrate","estimate = harmonic mean of the last 3 throughputs","safety 0.9 with ≥ 10 s buffered, else 0.6","download time = rate·seg/bandwidth; stall if it exceeds the buffer","buffer += seg after each segment"],"Choosing the safety factor after updating the buffer: the decision is made before the download starts."]});

PX("en29",{cons:["1 ≤ len(gop) ≤ 1000, gop[0] == 'I', characters from I, P, B","0 ≤ k < len(gop)","bitrate and minutes are positive"],hz:[
"Predicted frames can't be decoded alone: a P frame needs the previous anchor (I or P), and a B frame needs the anchors on both sides. Those anchors may depend on earlier ones, so showing one frame means decoding a whole chain back to an I frame.",
"Write a helper that returns a frame's direct references (none for I, previous anchor for P, previous and next anchor for B). Then do a graph search from k, collecting every frame you reach. Megabits to megabytes is a divide by 8.",
"refs(i): I → []; prev = nearest j &lt; i with gop[j] in \"IP\"; P → [prev]; B → [prev] plus the nearest anchor after i if any. Stack-based DFS from k with a seen set; return sorted(seen). stream_mb: round(bitrate·minutes·60/8, 1)."]});
PX("zf20",{cons:["1 ≤ w, h ≤ 8192","1 ≤ fps ≤ 240","mbps, seconds > 0"],hz:[
"Raw video size is pixels per frame × frames per second × bits per pixel. With 4:2:0 chroma subsampling a pixel averages 12 bits (8 for brightness, 4 for the shared colour samples). Bitrate × time / 8 gives bytes; the compression ratio compares raw and encoded bitrates.",
"Each function is one formula. Keep units straight: bits → megabits is ÷ 10⁶; megabits → megabytes is ÷ 8.",
"raw_mbps: round(w·h·fps·bits_per_pixel / 1e6, 1). file_mb: round(mbps·seconds/8, 1). ratio: round(w·h·fps·12/1e6 / mbps)."]});

// ---------- gfx.pipeline ----------
P({id:"xi18",tp:"eng",c:"gfx.pipeline",t:"From clip space to pixels (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`After the vertex shader, each vertex is in <b>clip space</b>: a 4-vector (x, y, z, w). The fixed stages that follow are modelled here. Fill the blanks. <code>visible(v)</code>: a vertex is inside the view volume when −w ≤ x, y, z ≤ w (and w &gt; 0). <code>to_ndc(v)</code>: the perspective divide, (x/w, y/w, z/w), each rounded to 3. <code>to_screen(ndc, width, height)</code>: NDC x and y run from −1 to 1 with y pointing <b>up</b>; pixels have y pointing <b>down</b>, so return <code>((x + 1) / 2 · width, (1 − y) / 2 · height)</code> rounded to 1. <code>front_facing(a, b, c)</code>: for three screen-space points, compute the signed area (b − a) × (c − a) = (bx − ax)(cy − ay) − (cx − ax)(by − ay); since screen y points down, a triangle that looks counter-clockwise on screen has a <b>negative</b> value, and it is front-facing.`,
sig:"visible(v), to_ndc(v), to_screen(ndc, width, height), front_facing(a, b, c)",
st:R`def visible(v):
    x, y, z, w = v
    return w > 0 and all(-w <= c <= ___ for c in (x, y, z))

def to_ndc(v):
    x, y, z, w = v
    return tuple(round(c / ___, 3) for c in (x, y, z))

def to_screen(ndc, width, height):
    x, y = ndc[0], ndc[1]
    return (round((x + 1) / 2 * width, 1), round((___ - y) / 2 * height, 1))

def front_facing(a, b, c):
    area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    return area ___ 0`,
T:[["[visible(v) for v in [(0, 0, 0, 1), (2, 0, 0, 1), (1, -1, 0.5, 1), (0, 0, 0, -1)]]","[True, False, True, False]"],["to_ndc((2, 1, 3, 4))","(0.5, 0.25, 0.75)"],["to_screen((0, 0, 0), 800, 600)","(400.0, 300.0)"],["to_screen((-1, 1, 0), 800, 600)","(0.0, 0.0)"],["to_screen(to_ndc((1, -0.5, 0, 2)), 800, 600)","(600.0, 375.0)"],["[front_facing((0, 0), (0, 10), (10, 0)), front_facing((0, 0), (10, 0), (0, 10))]","[True, False]"]],
h:["Inside means between −w and w.","The perspective divide divides by w.","Screen y is flipped, so it's 1 − y."],
hz:["Projection matrices put the depth into w, so dividing by w (the perspective divide) makes distant things smaller. Clipping happens before the divide against −w…w. The viewport transform maps the −1…1 square to pixels, flipping y. Back-face culling uses the winding order of the projected triangle.","<code>visible</code> checks each coordinate against w. <code>to_ndc</code> divides by w. <code>to_screen</code> shifts and scales x, and does the same for y after flipping it. <code>front_facing</code> is the sign of a 2-D cross product.","Blanks, in order: <code>w</code>, <code>w</code>, <code>1</code>, <code>&lt;</code>."],
sol:R`def visible(v):
    x, y, z, w = v
    return w > 0 and all(-w <= c <= w for c in (x, y, z))

def to_ndc(v):
    x, y, z, w = v
    return tuple(round(c / w, 3) for c in (x, y, z))

def to_screen(ndc, width, height):
    x, y = ndc[0], ndc[1]
    return (round((x + 1) / 2 * width, 1), round((1 - y) / 2 * height, 1))

def front_facing(a, b, c):
    area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    return area < 0`,
why:`These are the steps the GPU does for you between the vertex and fragment shaders. Knowing them explains why a vertex with w ≤ 0 (behind the camera) must be clipped before dividing, why NDC (0, 0) is the screen centre, and why flipping a mesh's winding order makes it vanish under back-face culling.`,
w:["Treat the vertex shader output as pixel coordinates.","Clip against w, divide by w, map to the viewport, cull by winding.",["inside if −w ≤ x, y, z ≤ w","NDC = (x, y, z) / w","pixel x = (x + 1)/2·width, pixel y = (1 − y)/2·height","front-facing if the screen-space signed area is negative"],"Forgetting the y flip: the image comes out upside down and every winding test is reversed."]});

P({id:"ni26",tp:"eng",c:"gfx.pipeline",t:"Draw calls, state changes and batching",d:"E",pr:1,
p:`Each object to draw is a pair <code>(material, mesh)</code>. Switching material between draw calls (a state change) is expensive. Write <code>state_changes(objs)</code>: the number of material switches when drawing in the given order (binding the first material counts as 1; an empty list is 0). Write <code>sort_for_batching(objs)</code>: the objects sorted by material then mesh, so equal materials are adjacent. Write <code>instanced_calls(objs)</code>: with instancing, all objects sharing the same (material, mesh) pair become one draw call, so return the number of distinct pairs.`,
sig:"state_changes(objs), sort_for_batching(objs), instanced_calls(objs)",
st:R`def state_changes(objs):
    pass

def sort_for_batching(objs):
    pass

def instanced_calls(objs):
    pass`,
cons:["0 ≤ len(objs) ≤ 10⁵","material and mesh are strings"],
T:[["state_changes([('rock', 'a'), ('tree', 'b'), ('rock', 'c'), ('tree', 'd')])","4"],["state_changes(sort_for_batching([('rock', 'a'), ('tree', 'b'), ('rock', 'c'), ('tree', 'd')]))","2"],["sort_for_batching([('tree', 'pine'), ('rock', 'big'), ('tree', 'oak'), ('rock', 'big')])","[('rock', 'big'), ('rock', 'big'), ('tree', 'oak'), ('tree', 'pine')]"],["instanced_calls([('grass', 'blade')] * 1000 + [('rock', 'big'), ('rock', 'small')])","3"],["[state_changes([]), instanced_calls([])]","[0, 0]"]],
h:["Count positions where the material differs from the previous one.","Tuples sort by their first element, then the second.","A set of the pairs."],
hz:["The CPU cost of rendering is often in draw calls and state changes, not in the triangles. Engines sort draw lists to keep equal materials together (batching), and draw many copies of one mesh with a single instanced call.","state_changes walks the list comparing each material with the previous one. Sorting tuples groups equal materials. Instanced calls are the distinct pairs.","state_changes: count i where i == 0 or objs[i][0] != objs[i − 1][0]. sort_for_batching: sorted(objs). instanced_calls: len(set(objs))."],
sol:R`def state_changes(objs):
    return sum(1 for i, o in enumerate(objs) if i == 0 or o[0] != objs[i - 1][0])

def sort_for_batching(objs):
    return sorted(objs)

def instanced_calls(objs):
    return len(set(objs))`,
why:`A forest of 1000 grass blades and two rocks needs 1002 draw calls naively but 3 with instancing. Sorting by material reduces state changes from 4 to 2 in the small example. Real renderers sort by a key packing shader, texture, depth and transparency.`,
w:["Submit objects in whatever order the game created them.","Group by material to cut state changes; merge identical meshes with instancing.",["count material switches in order","sort by (material, mesh)","count distinct (material, mesh) pairs"],"Counting the first bind as zero: binding a material at the start is a state change too."]});

P({id:"ni27",tp:"eng",c:"gfx.pipeline",t:"A software rasteriser with a depth buffer",d:"H",pr:1,
p:`Write <code>render(tris, w, h)</code> that draws triangles into a w×h character grid. Each triangle is <code>((x0, y0, z0), (x1, y1, z1), (x2, y2, z2), ch)</code> in screen space (x right, y down, z = depth; smaller z is nearer). For every pixel whose centre (x + 0.5, y + 0.5) is inside the triangle or on an edge (either winding), compute barycentric weights from edge functions and interpolate z. Keep the fragment if its z is <b>strictly</b> smaller than the depth buffer's value at that pixel (initially infinity), so on equal depth the earlier triangle stays. Skip degenerate triangles (zero area). Return a list of strings, <code>"."</code> for empty pixels. Also write <code>depth_at(tris, w, h, x, y)</code> returning the final depth at a pixel rounded to 3, or <code>None</code> if empty.`,
sig:"render(tris, w, h), depth_at(tris, w, h, x, y)",
st:R`def render(tris, w, h):
    pass

def depth_at(tris, w, h, x, y):
    pass`,
cons:["0 ≤ len(tris) ≤ 100","1 ≤ w, h ≤ 200","coordinates are numbers; triangles may extend past the grid"],
T:[["render([((0, 0, 1), (4, 0, 1), (0, 4, 1), 'A')], 4, 4)","['AAAA', 'AAA.', 'AA..', 'A...']"],["render([((0, 0, 5), (4, 0, 5), (0, 4, 5), 'A'), ((4, 4, 1), (0, 4, 1), (4, 0, 1), 'B')], 4, 4)","['AAAB', 'AABB', 'ABBB', 'BBBB']"],["render([((0, 0, 1), (4, 0, 1), (0, 4, 1), 'A'), ((0, 0, 1), (4, 0, 1), (0, 4, 1), 'B')], 4, 4)","['AAAA', 'AAA.', 'AA..', 'A...']"],["render([((0, 0, 0), (6, 0, 0), (0, 3, 6), 'A'), ((0, 0, 3.2), (6, 0, 3.2), (0, 3, 3.2), 'B')], 6, 3)","['AAAAA.', 'AAA...', 'B.....']"],["depth_at([((0, 0, 0), (6, 0, 0), (0, 3, 6), 'A')], 6, 3, 0, 2)","5.0"],["render([((0, 0, 1), (2, 2, 1), (4, 4, 1), 'Z')], 4, 4)","['....', '....', '....', '....']"],["depth_at([], 2, 2, 0, 0)","None"]],
h:["Edge function E(a, b, p) = (b.x − a.x)(p.y − a.y) − (b.y − a.y)(p.x − a.x).","Weights: E(b, c, p)/area, E(c, a, p)/area, E(a, b, p)/area with area = E(a, b, c).","Inside when all three weights are ≥ 0 (dividing by area fixes the winding)."],
hz:["A rasteriser decides which pixels each triangle covers and interpolates vertex attributes (here depth) across it with barycentric weights. The depth buffer stores the nearest depth seen so far per pixel, which removes hidden surfaces regardless of drawing order.","Edge functions do double duty: their signs say whether a point is inside, and divided by the triangle's area they are the barycentric weights. Dividing by the signed area makes all weights non-negative inside for either winding. Interpolated z = w0·z0 + w1·z1 + w2·z2, compared with the buffer.","Make depth (inf) and colour ('.') grids. For each triangle: area = E(a, b, c); skip if 0. For each pixel centre p: w0 = E(b, c, p)/area, w1 = E(c, a, p)/area, w2 = E(a, b, p)/area; if all ≥ 0: z = w0·a.z + w1·b.z + w2·c.z; if z &lt; depth: store z and ch. depth_at reuses a shared helper that returns both grids."],
sol:R`def _edge(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])

def _draw(tris, w, h):
    depth = [[float("inf")] * w for _ in range(h)]
    color = [["."] * w for _ in range(h)]
    for a, b, c, ch in tris:
        area = _edge(a, b, c)
        if area == 0:
            continue
        for y in range(h):
            for x in range(w):
                p = (x + 0.5, y + 0.5)
                w0 = _edge(b, c, p) / area
                w1 = _edge(c, a, p) / area
                w2 = _edge(a, b, p) / area
                if w0 >= 0 and w1 >= 0 and w2 >= 0:
                    z = w0 * a[2] + w1 * b[2] + w2 * c[2]
                    if z < depth[y][x]:
                        depth[y][x], color[y][x] = z, ch
    return depth, color

def render(tris, w, h):
    return ["".join(row) for row in _draw(tris, w, h)[1]]

def depth_at(tris, w, h, x, y):
    d = _draw(tris, w, h)[0][y][x]
    return None if d == float("inf") else round(d, 3)`,
why:`This is what GPU hardware does billions of times a second, in parallel and with a few refinements: a bounding box instead of the whole screen, a tie-breaking rule so shared edges are drawn exactly once, and perspective-correct interpolation (interpolating attributes divided by w). The slanted test shows the depth buffer resolving an intersection pixel by pixel, something sorting whole triangles can't do.`,
w:["Sort triangles back to front and paint them over each other (painter's algorithm), which fails for intersecting triangles.","Test each pixel centre with edge functions, interpolate depth with barycentric weights, keep the nearest per pixel.",["compute the signed area; skip zero","per pixel: three edge functions divided by the area","inside if all weights ≥ 0","interpolate z and keep it if strictly nearer"],"Testing 'all edge functions ≥ 0' without dividing by the area: it only works for one winding order."]});

PX("en30",{cons:["f > 0, width and height ≥ 1","fragments have integer x, y inside the grid","0 ≤ len(fragments) ≤ 10⁵"],hz:[
"Perspective projection divides by depth: things twice as far appear half as big. Screen y grows downward, so the projected y is subtracted from the centre. A z-buffer keeps, for each pixel, the depth of the nearest fragment so far and only lets nearer fragments overwrite the colour.",
"<code>project</code> is one formula with an early return for points at or behind the camera. <code>zbuffer</code> keeps two grids (depth and colour) and processes fragments in order, comparing each with the stored depth.",
"project: if z ≥ 0 return None; return (round(width/2 + f·x/−z), round(height/2 − f·y/−z)). zbuffer: depth grid of inf, colour grid of '.'; for (x, y, d, c): if d &lt; depth[y][x]: store both. Return [''.join(row) for row in colour]."]});
PX("zf21",{cons:["1 ≤ w, h ≤ 500","vertices are numeric, any winding order"],hz:[
"An edge function tells you which side of a directed edge a point lies on: its sign flips as you cross the line. A point is inside a triangle when it's on the same side of all three edges. GPUs test pixel centres, (x + 0.5, y + 0.5).",
"Compute the three edge functions for each pixel centre. Accept the pixel if they're all ≥ 0 or all ≤ 0, which handles both clockwise and counter-clockwise triangles (and includes points on edges).",
"edge(a, b, p) = (b.x − a.x)(p.y − a.y) − (b.y − a.y)(p.x − a.x). Loop y in range(h), x in range(w): p = (x + 0.5, y + 0.5); e = edge(a, b, p), edge(b, c, p), edge(c, a, p); if all ≥ 0 or all ≤ 0: append (x, y). Return sorted."]});

// ---------- gfx.shaders ----------
P({id:"xi19",tp:"eng",c:"gfx.shaders",t:"A fragment shader for a whole image (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A fragment shader is a function from a pixel's coordinates to a colour, run for every pixel. Fill the blanks. <code>render(w, h, shader)</code> calls <code>shader(u, v)</code> at each pixel centre with u = (x + 0.5)/w and v = (y + 0.5)/h, and returns rows of results. <code>checker(u, v, n=4)</code> returns 1 on the "white" squares of an n×n checkerboard and 0 on the others: white when <code>floor(u·n) + floor(v·n)</code> is even. <code>smoothstep(e0, e1, x)</code> is the GLSL function (t = clamp((x − e0)/(e1 − e0), 0, 1), result t²(3 − 2t)). <code>disc(u, v, r=0.3, soft=0.1)</code> is 1 inside a circle around (0.5, 0.5) fading to 0 across the edge: <code>1 − smoothstep(r − soft/2, r + soft/2, d)</code> where d is the distance to the centre, rounded to 2.`,
sig:"render(w, h, shader), checker(u, v, n=4), smoothstep(e0, e1, x), disc(u, v, r=0.3, soft=0.1)",
st:R`import math

def render(w, h, shader):
    return [[shader((x + 0.5) / w, ___) for x in range(w)] for y in range(h)]

def checker(u, v, n=4):
    return 1 if (math.floor(u * n) + math.floor(v * n)) % 2 == ___ else 0

def smoothstep(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (___ - 2 * t)

def disc(u, v, r=0.3, soft=0.1):
    d = math.hypot(u - 0.5, ___)
    return round(1 - smoothstep(r - soft / 2, r + soft / 2, d), 2)`,
T:[["render(4, 4, lambda u, v: checker(u, v, 2))","[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]]"],["render(2, 2, checker)","[[1, 1], [1, 1]]"],["[smoothstep(0, 1, x) for x in (-1, 0, 0.5, 1, 2)]","[0.0, 0.0, 0.5, 1.0, 1.0]"],["[disc(0.5, 0.5), disc(0.5, 0.8), disc(0.5, 0.82), disc(0.9, 0.5)]","[1.0, 0.5, 0.22, 0.0]"],["render(5, 1, disc)","[[0.0, 1.0, 1.0, 1.0, 0.0]]"]],
h:["v uses y and h.","Even means remainder 0.","smoothstep is t·t·(3 − 2t)."],
hz:["A fragment shader can't see its neighbours; it only knows its own coordinates (and uniforms, textures). Procedural patterns come from maths on those coordinates: <code>floor</code> for repeating cells, distance for circles, and smoothstep for soft, anti-aliased edges.","<code>render</code> is the GPU's job: call the shader at each pixel centre with normalised coordinates. checker adds the cell indices in u and v and tests parity. disc measures the distance from the centre and passes it through an inverted smoothstep.","Blanks, in order: <code>(y + 0.5) / h</code>, <code>0</code>, <code>3</code>, <code>v - 0.5</code>."],
sol:R`import math

def render(w, h, shader):
    return [[shader((x + 0.5) / w, (y + 0.5) / h) for x in range(w)] for y in range(h)]

def checker(u, v, n=4):
    return 1 if (math.floor(u * n) + math.floor(v * n)) % 2 == 0 else 0

def smoothstep(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

def disc(u, v, r=0.3, soft=0.1):
    d = math.hypot(u - 0.5, v - 0.5)
    return round(1 - smoothstep(r - soft / 2, r + soft / 2, d), 2)`,
why:`This is the mental model of Shadertoy and of every material shader: the same small function, run independently for millions of pixels in parallel. Because pixels can't communicate, effects that need neighbours (blur, edge detection) read the scene again from a texture in a separate pass.`,
w:["Loop over the image drawing shapes pixel by pixel with special cases.","Write one function of (u, v) and let the renderer call it everywhere.",["normalised coordinates at pixel centres","checker: parity of floor(u·n) + floor(v·n)","smoothstep: clamp, then t²(3 − 2t)","disc: 1 − smoothstep around the radius"],"Using x/w instead of (x + 0.5)/w: the samples shift half a pixel and patterns stop being symmetric."]});

P({id:"ni28",tp:"eng",c:"gfx.shaders",t:"Normals from a height map, then lighting",d:"H",pr:1,
p:`Bump and normal maps fake detail by changing the surface normal per pixel. Given a height map (rows of numbers), write <code>normals(hmap, strength=1.0)</code>: for each pixel compute slopes with central differences, <code>dx = (h[y][x+1] − h[y][x−1]) / 2</code> and <code>dy = (h[y+1][x] − h[y−1][x]) / 2</code>, clamping indexes at the borders (use the edge pixel itself when a neighbour is missing). The normal is (−strength·dx, −strength·dy, 1), normalised, with each component rounded to 3. Then <code>light(hmap, light_dir, strength=1.0, ambient=0.1)</code>: brightness per pixel = round(255 · min(1, ambient + max(0, n · l))) where l is light_dir normalised (use the unrounded normal). Also write <code>to_rgb(n)</code>: encode a unit normal the way normal-map textures do, each component mapped from −1…1 to round((c + 1) / 2 · 255).`,
sig:"normals(hmap, strength=1.0), light(hmap, light_dir, strength=1.0, ambient=0.1), to_rgb(n)",
st:R`def normals(hmap, strength=1.0):
    pass

def light(hmap, light_dir, strength=1.0, ambient=0.1):
    pass

def to_rgb(n):
    pass`,
cons:["1 ≤ rows, columns ≤ 200","light_dir is a non-zero 3-vector","strength ≥ 0"],
T:[["normals([[0, 0], [0, 0]])","[[(0.0, 0.0, 1.0), (0.0, 0.0, 1.0)], [(0.0, 0.0, 1.0), (0.0, 0.0, 1.0)]]"],["normals([[0, 1, 2]])","[[(-0.447, 0.0, 0.894), (-0.707, 0.0, 0.707), (-0.447, 0.0, 0.894)]]"],["normals([[0, 0, 0], [0, 2, 0], [0, 0, 0]])[1]","[(-0.707, 0.0, 0.707), (0.0, 0.0, 1.0), (0.707, 0.0, 0.707)]"],["light([[0, 1, 2]], (0, 0, 1))","[[254, 206, 254]]"],["light([[0, 1, 2]], (-1, 0, 1))","[[255, 255, 255]]"],["light([[0, 0, 0], [0, 2, 0], [0, 0, 0]], (1, 0, 0), ambient=0)","[[0, 0, 0], [0, 0, 180], [0, 0, 0]]"],["[to_rgb((0, 0, 1)), to_rgb((0.707, 0, 0.707))]","[(128, 128, 255), (218, 128, 218)]"]],
h:["Clamp neighbour indexes with max(0, i − 1) and min(n − 1, i + 1).","Normal = (−dx, −dy, 1) scaled by 1 / length.","Normal-map colours: (c + 1) / 2 · 255."],
hz:["A surface's normal tilts against the slope: where height rises to the right (positive dx), the normal leans left (negative x). Central differences estimate the slope from the neighbours on either side. Lighting then uses the per-pixel normal exactly as if the geometry were really bumpy.","Write one helper returning unrounded normals: for each pixel, find left/right and up/down neighbours with clamped indexes, compute dx and dy, build (−s·dx, −s·dy, 1) and normalise. <code>normals</code> rounds those; <code>light</code> dots them with the normalised light direction, adds ambient and scales. Note that at a border the clamped difference only covers one step, still divided by 2.","_raw(hmap, s): for y, x: l, r = max(0, x − 1), min(w − 1, x + 1); u, d likewise for rows; dx = (h[y][r] − h[y][l])/2; dy = (h[d][x] − h[u][x])/2; v = (−s·dx, −s·dy, 1); divide by its length. light: n · l̂, clamp at 0, add ambient, min 1, ×255, round. to_rgb: tuple(round((c + 1)/2·255))."],
sol:R`import math

def _raw(hmap, s):
    h, w = len(hmap), len(hmap[0])
    out = []
    for y in range(h):
        row = []
        for x in range(w):
            l, r = max(0, x - 1), min(w - 1, x + 1)
            u, d = max(0, y - 1), min(h - 1, y + 1)
            dx = (hmap[y][r] - hmap[y][l]) / 2
            dy = (hmap[d][x] - hmap[u][x]) / 2
            v = (-s * dx, -s * dy, 1.0)
            n = math.sqrt(sum(c * c for c in v))
            row.append(tuple(c / n for c in v))
        out.append(row)
    return out

def normals(hmap, strength=1.0):
    return [[tuple(round(c, 3) + 0.0 for c in n) for n in row] for row in _raw(hmap, strength)]

def light(hmap, light_dir, strength=1.0, ambient=0.1):
    ln = math.sqrt(sum(c * c for c in light_dir))
    l = [c / ln for c in light_dir]
    return [[round(255 * min(1.0, ambient + max(0.0, sum(a * b for a, b in zip(n, l)))))
             for n in row] for row in _raw(hmap, strength)]

def to_rgb(n):
    return tuple(round((c + 1) / 2 * 255) for c in n)`,
why:`This is how a normal map is baked from a height map, and why normal maps look mostly light blue: a flat normal (0, 0, 1) encodes as (128, 128, 255). The bump in the middle test is lit on the side facing the light and dark on the far side, though the geometry is perfectly flat.`,
w:["Add more triangles to get the bumps.","Estimate slopes from neighbouring heights, turn them into normals, and light with those.",["central differences with clamped borders","normal = normalise(−s·dx, −s·dy, 1)","brightness = 255·min(1, ambient + max(0, n·l))","encode normals as (c + 1)/2·255"],"Using (dx, dy, 1) without the minus signs: lighting comes out inverted, so bumps look like dents."]});

PX("en31",{cons:["Vectors are non-zero 3-tuples","base channels are 0–255","0 ≤ ambient ≤ 1, shininess ≥ 1"],hz:[
"Phong lighting adds three terms: ambient (a constant), diffuse (how directly the light hits the surface, n·l) and specular (a highlight where the reflected light points at the viewer). Every direction must be a unit vector for the dot products to be cosines.",
"Normalise n, l and v. Diffuse is the clamped dot product. Reflect the light direction about the normal, r = 2(n·l)n − l, and raise the clamped r·v to the shininess power, only when the light is in front of the surface. Combine per channel and clamp to 0–255.",
"norm(v) divides by the length; dot is a sum of products. ndl = n·l; diffuse = max(0, ndl); spec = max(0, r·v)^shininess if ndl &gt; 0 else 0; channel = clamp(round(b·(ambient + diffuse) + 127.5·spec), 0, 255)."]});
PX("zf22",{cons:["e0 < e1","bands ≥ 1","inputs are floats"],hz:[
"Shader languages provide tiny helpers used everywhere: clamp (limit a value), mix (linear interpolation) and smoothstep (an S-shaped 0→1 transition between two edges, used for soft edges). Toon shading quantises lighting into a few flat bands.",
"clamp is a max of a min; mix is a + (b − a)·t; smoothstep normalises x into 0…1 between the edges, clamps, and applies t²(3 − 2t). toon clamps the lighting to 0…1, multiplies by the band count, rounds up and divides back.",
"clamp: max(lo, min(hi, x)). mix: a + (b − a)·t. smoothstep: t = clamp((x − e0)/(e1 − e0), 0, 1); round(t·t·(3 − 2t), 4). toon: v = clamp(n_dot_l, 0, 1); round(math.ceil(v·bands)/bands, 3)."]});

// ---------- gfx.math ----------
P({id:"xi20",tp:"eng",c:"gfx.math",t:"The vector toolkit (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Nearly every graphics and game calculation uses the same few vector operations. Fill the blanks. <code>dot(a, b)</code> and <code>length(a)</code> work for any dimension. <code>normalize(a)</code> returns a unit vector (each component rounded to 3). <code>cross(a, b)</code> is the 3-D cross product. <code>angle_deg(a, b)</code> is the angle between two vectors in degrees, rounded to 1 (clamp the cosine into −1…1 before acos, to survive rounding). <code>side(forward, to_target)</code> answers "is the target in front of or behind me?": <code>"front"</code> if the dot product is positive, <code>"behind"</code> if negative, <code>"beside"</code> if zero.`,
sig:"dot(a, b), length(a), normalize(a), cross(a, b), angle_deg(a, b), side(forward, to_target)",
st:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def length(a):
    return math.sqrt(dot(a, ___))

def normalize(a):
    n = length(a)
    return tuple(round(c / n, 3) + 0.0 for c in a)

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            ___)

def angle_deg(a, b):
    c = dot(a, b) / (length(a) * length(b))
    return round(math.degrees(math.acos(max(-1.0, min(1.0, ___)))), 1)

def side(forward, to_target):
    d = dot(forward, to_target)
    return "front" if d > 0 else ___ if d < 0 else "beside"`,
T:[["[length((3, 4)), length((1, 2, 2))]","[5.0, 3.0]"],["normalize((3, 0, 4))","(0.6, 0.0, 0.8)"],["[cross((1, 0, 0), (0, 1, 0)), cross((0, 1, 0), (1, 0, 0))]","[(0, 0, 1), (0, 0, -1)]"],["[angle_deg((1, 0), (0, 1)), angle_deg((1, 0), (1, 1)), angle_deg((1, 0), (-1, 0)), angle_deg((2, 2), (1, 1))]","[90.0, 45.0, 180.0, 0.0]"],["[side((1, 0), (5, 3)), side((1, 0), (-2, 9)), side((1, 0), (0, 4))]","['front', 'behind', 'beside']"]],
h:["The length is the square root of a vector dotted with itself.","The z component of a × b is a.x·b.y − a.y·b.x.","Clamp the cosine c."],
hz:["The dot product measures how much two vectors point the same way (|a||b|cos θ), so its sign answers front/behind and dividing by the lengths gives the angle. The cross product gives a vector perpendicular to both, used for surface normals and for left/right tests.","length uses dot with itself. normalize divides by the length. cross is the standard determinant pattern. angle_deg divides the dot by both lengths, clamps for floating-point safety, and converts acos to degrees. side looks only at the sign.","Blanks, in order: <code>a</code>, <code>a[0] * b[1] - a[1] * b[0]</code>, <code>c</code>, <code>\"behind\"</code>."],
sol:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def length(a):
    return math.sqrt(dot(a, a))

def normalize(a):
    n = length(a)
    return tuple(round(c / n, 3) + 0.0 for c in a)

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])

def angle_deg(a, b):
    c = dot(a, b) / (length(a) * length(b))
    return round(math.degrees(math.acos(max(-1.0, min(1.0, c)))), 1)

def side(forward, to_target):
    d = dot(forward, to_target)
    return "front" if d > 0 else "behind" if d < 0 else "beside"`,
why:`(2, 2) and (1, 1) are parallel, but their computed cosine can come out as 1.0000000000000002, and acos of that raises an error: that's why the clamp is there. Swapping the arguments of cross flips the result's sign, which is how games tell left from right and why a mesh's winding order decides which way its normals face.`,
w:["Use trigonometry with atan2 and angles everywhere.","Express direction questions as dot and cross products.",["length = √(a·a)","normalise by dividing by the length","cross: the standard three-term determinant","angle: acos of the clamped normalised dot","front/behind from the sign of the dot product"],"Calling acos on an unclamped cosine: rounding error can push it just past 1 and crash."]});

P({id:"ni29",tp:"eng",c:"gfx.math",t:"lerp, remap and angle wrapping",d:"E",pr:1,
p:`Four helpers every game codebase has. <code>lerp(a, b, t)</code>: linear interpolation, a + (b − a)·t. <code>inverse_lerp(a, b, v)</code>: the t for which lerp gives v (a ≠ b). <code>remap(v, a1, b1, a2, b2)</code>: map v from the range a1…b1 to a2…b2 (e.g. a health value 0–100 to a bar width 0–200). <code>wrap_angle(deg)</code>: the equivalent angle in the range (−180, 180], so turning toward a target always takes the short way. Round results to 3 decimals.`,
sig:"lerp(a, b, t), inverse_lerp(a, b, v), remap(v, a1, b1, a2, b2), wrap_angle(deg)",
st:R`def lerp(a, b, t):
    pass

def inverse_lerp(a, b, v):
    pass

def remap(v, a1, b1, a2, b2):
    pass

def wrap_angle(deg):
    pass`,
cons:["a ≠ b and a1 ≠ b1","inputs are floats with |value| ≤ 10⁹"],
T:[["[lerp(0, 10, 0.25), lerp(10, 20, 1.5), lerp(5, -5, 0.5)]","[2.5, 25.0, 0.0]"],["[inverse_lerp(0, 10, 2.5), inverse_lerp(10, 20, 5)]","[0.25, -0.5]"],["[remap(50, 0, 100, 0, 200), remap(75, 0, 100, 1, 0)]","[100.0, 0.25]"],["[wrap_angle(a) for a in (0, 190, -190, 180, -180, 360, 725, -45)]","[0, -170, 170, 180, 180, 0, 5, -45]"]],
h:["inverse_lerp: (v − a) / (b − a).","remap = lerp(a2, b2, inverse_lerp(a1, b1, v)).","Use % 360, then shift values above 180 down by 360."],
hz:["Interpolation and its inverse let you convert between ranges: inverse_lerp asks 'how far along a…b is v', and lerp turns that fraction into a value in another range. Angles repeat every 360°, so the shortest turn needs wrapping into a fixed range.","lerp and inverse_lerp are one line each; remap composes them. For wrap_angle, Python's <code>%</code> always gives a result in 0…360 for positive 360, then values over 180 become negative.","lerp: round(a + (b − a)·t, 3). inverse_lerp: round((v − a)/(b − a), 3). remap: round(a2 + (b2 − a2)·(v − a1)/(b1 − a1), 3). wrap_angle: d = deg % 360; if d &gt; 180: d −= 360; round(d, 3)."],
sol:R`def lerp(a, b, t):
    return round(a + (b - a) * t, 3)

def inverse_lerp(a, b, v):
    return round((v - a) / (b - a), 3)

def remap(v, a1, b1, a2, b2):
    return round(a2 + (b2 - a2) * (v - a1) / (b1 - a1), 3)

def wrap_angle(deg):
    d = deg % 360
    if d > 180:
        d -= 360
    return round(d, 3)`,
why:`lerp with t outside 0…1 extrapolates (useful, but often a bug). Without angle wrapping, a turret at 170° aiming at −170° swings 340° the long way round instead of 20°.`,
w:["Write ad-hoc formulas for each conversion.","Compose inverse_lerp and lerp; wrap angles with modulo.",["lerp = a + (b − a)·t","inverse_lerp = (v − a)/(b − a)","remap = lerp in the target range of inverse_lerp in the source range","wrap: % 360, subtract 360 above 180"],"Wrapping into [−180, 180) instead of (−180, 180]: 180 and −180 are the same direction, so pick one end consistently."]});

P({id:"ni30",tp:"eng",c:"gfx.math",t:"A look-at camera: world to camera space",d:"H",pr:1,
p:`A camera at <code>eye</code> looking at <code>target</code> defines its own axes. With the convention that the camera looks down its own −z axis: <code>z = normalize(eye − target)</code>, <code>x = normalize(cross(up, z))</code>, <code>y = cross(z, x)</code>. Write <code>look_at(eye, target, up)</code> returning <code>(x, y, z)</code>, each a tuple rounded to 3, and raising <code>ValueError</code> if eye equals target or <code>up</code> is parallel to the view direction (the cross product's length is below 1e-9). Write <code>to_camera(p, eye, target, up)</code> returning the point's camera coordinates (dot(p − eye, x), dot(p − eye, y), dot(p − eye, z)), rounded to 3, using the unrounded axes. A point straight ahead has camera z equal to minus its distance.`,
sig:"look_at(eye, target, up), to_camera(p, eye, target, up)",
st:R`def look_at(eye, target, up):
    pass

def to_camera(p, eye, target, up):
    pass`,
cons:["All vectors are 3-tuples of numbers","up is non-zero"],
T:[["look_at((0, 0, 0), (0, 0, -1), (0, 1, 0))","((1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0))"],["look_at((0, 0, 5), (0, 0, 0), (0, 1, 0))","((1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0))"],["to_camera((0, 0, 0), (0, 0, 5), (0, 0, 0), (0, 1, 0))","(0.0, 0.0, -5.0)"],["to_camera((1, 2, 0), (0, 0, 5), (0, 0, 0), (0, 1, 0))","(1.0, 2.0, -5.0)"],["look_at((5, 0, 0), (0, 0, 0), (0, 1, 0))","((0.0, 0.0, -1.0), (0.0, 1.0, 0.0), (1.0, 0.0, 0.0))"],["to_camera((0, 0, 0), (5, 0, 0), (0, 0, 0), (0, 1, 0))","(0.0, 0.0, -5.0)"],["to_camera((1, 0, 0), (3, 3, 3), (0, 0, 0), (0, 1, 0))","(0.707, -0.408, -4.619)"],["err(lambda: look_at((0, 5, 0), (0, 0, 0), (0, 1, 0)))","'ValueError'"],["err(lambda: look_at((1, 1, 1), (1, 1, 1), (0, 1, 0)))","'ValueError'"]],
h:["Write sub, dot, cross and normalize helpers first.","x must be perpendicular to both up and z.","Each camera coordinate is a dot product with one axis."],
hz:["A view matrix is just a change of basis: express a point in the camera's own right/up/back axes, measured from the eye. Those axes come from the view direction and a rough 'up' hint, made exactly perpendicular with cross products.","Build z from eye − target (the camera looks the opposite way), x from up × z, then y from z × x so all three are perpendicular unit vectors. Check for degenerate inputs before normalising. Camera coordinates are the dot products of (p − eye) with each axis.","_axes: z = eye − target; if |z| &lt; 1e-9 raise; z /= |z|; c = cross(up, z); if |c| &lt; 1e-9 raise; x = c/|c|; y = cross(z, x). look_at rounds each axis. to_camera: d = p − eye; return (round(d·x, 3), round(d·y, 3), round(d·z, 3)). Add 0.0 to avoid −0.0."],
setup:R`def err(f):
    try:
        f()
        return "no error"
    except ValueError:
        return "ValueError"`,
sol:R`import math

def _sub(a, b):
    return tuple(x - y for x, y in zip(a, b))

def _dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

def _unit(v):
    n = math.sqrt(_dot(v, v))
    if n < 1e-9:
        raise ValueError("degenerate camera")
    return tuple(c / n for c in v)

def _axes(eye, target, up):
    z = _unit(_sub(eye, target))
    x = _unit(_cross(up, z))
    y = _cross(z, x)
    return x, y, z

def look_at(eye, target, up):
    return tuple(tuple(round(c, 3) + 0.0 for c in axis) for axis in _axes(eye, target, up))

def to_camera(p, eye, target, up):
    d = _sub(p, eye)
    return tuple(round(_dot(d, axis), 3) + 0.0 for axis in _axes(eye, target, up))`,
why:`This is exactly what <code>lookAt</code> in GLM, three.js and every engine computes; the view matrix's rows are x, y and z, with a translation of −eye. Looking straight down with up = (0, 1, 0) is the classic degenerate case (the camera 'flips'), which is why orbit cameras clamp the pitch just short of ±90°.`,
w:["Hard-code rotations from yaw and pitch angles.","Build an orthonormal basis from the view direction and up, then project onto it.",["z = normalize(eye − target)","x = normalize(up × z); fail if up ∥ z","y = z × x","camera coords = dot products of p − eye with x, y, z"],"Using target − eye for z: the camera then looks down +z, and every point in front gets a positive depth."]});

PX("en32",{cons:["Angles in degrees","Points are 2-tuples of numbers","fov_deg in (0, 360], max_dist ≥ 0"],hz:[
"Homogeneous 3×3 matrices let translation, rotation and scale all be matrix multiplications, so they combine into one matrix. Order matters: the rightmost matrix is applied first. The dot product of unit vectors is the cosine of the angle between them, which turns a field-of-view check into one comparison.",
"Write the three matrix builders, a 3×3 multiply and apply (treat the point as (x, y, 1)). For in_view, compute the vector to the target and its length, reject it if too far, build the unit facing vector from the angle, and compare the cosine of the angle with cos(fov/2).",
"translate: [[1,0,tx],[0,1,ty],[0,0,1]]; rotate: [[c,−s,0],[s,c,0],[0,0,1]]; matmul: triple loop; apply: first two rows dotted with (x, y, 1), rounded. in_view: dist = hypot(dx, dy); 0 → True; &gt; max → False; f = (cos θ, sin θ); return (d·f)/dist ≥ cos(fov/2) − 1e-9."]});
PX("zf23",{cons:["The triangle is non-degenerate","values are three tuples of equal length"],hz:[
"Barycentric coordinates describe a point as a weighted mix of a triangle's corners, with weights summing to 1. Each weight is the area of the sub-triangle opposite its vertex divided by the whole area. GPUs use exactly these weights to interpolate colours, UVs and normals across a triangle.",
"A signed-area helper (a 2-D cross product) gives all three weights: area(p, b, c)/area(a, b, c) for a, and so on. Outside the triangle one of the sub-areas changes sign, so its weight goes negative. interpolate applies the weights to each component of the vertex values.",
"area(a, b, c) = (b.x − a.x)(c.y − a.y) − (c.x − a.x)(b.y − a.y). u = area(p, b, c)/t, v = area(a, p, c)/t, w = area(a, b, p)/t. barycentric rounds them to 3. interpolate: round(u·x + v·y + w·z, 1) for x, y, z in zip(*values)."]});

// ---------- gfx.gameloop ----------
P({id:"xi21",tp:"eng",c:"gfx.gameloop",t:"Frame timing numbers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Players feel stutter, not averages. Fill the blanks in these frame-time tools (frame times are in milliseconds). <code>avg_fps(ms)</code> = frames ÷ total seconds, rounded to 1. <code>over_budget(ms, fps)</code> counts frames that took longer than the budget 1000/fps. <code>low_fps(ms, pct=1)</code> is the "1% low" figure: take the worst ⌈n·pct/100⌉ frames (the longest), and return 1000 ÷ their mean, rounded to 1. <code>sleep_ms(work_ms, fps)</code>: how long a frame limiter should sleep after work_ms of work, never negative, rounded to 2. <code>blend(prev, cur, alpha)</code> interpolates two positions for rendering between physics steps, each component rounded to 2.`,
sig:"avg_fps(ms), over_budget(ms, fps), low_fps(ms, pct=1), sleep_ms(work_ms, fps), blend(prev, cur, alpha)",
st:R`import math

def avg_fps(ms):
    return round(len(ms) * 1000 / ___, 1)

def over_budget(ms, fps):
    return sum(1 for m in ms if m > ___)

def low_fps(ms, pct=1):
    k = math.ceil(len(ms) * pct / 100)
    worst = sorted(ms, reverse=___)[:k]
    return round(1000 / (sum(worst) / k), 1)

def sleep_ms(work_ms, fps):
    return round(___(0.0, 1000 / fps - work_ms), 2)

def blend(prev, cur, alpha):
    return tuple(round(p + (c - p) * alpha, 2) for p, c in zip(prev, cur))`,
T:[["avg_fps([16, 17, 17, 16, 17, 17])","60.0"],["avg_fps([10] * 99 + [100])","91.7"],["over_budget([16, 17, 33, 16, 50], 60)","3"],["low_fps([10] * 99 + [100])","10.0"],["low_fps([10] * 95 + [40] * 5, 5)","25.0"],["[sleep_ms(5, 60), sleep_ms(20, 60)]","[11.67, 0.0]"],["blend((0, 0), (10, 4), 0.25)","(2.5, 1.0)"]],
h:["Total seconds = sum(ms) / 1000.","The budget is 1000 / fps.","Worst frames are the longest, so sort descending."],
hz:["Average FPS hides hitches: 99 fast frames and one 100 ms frame still average over 90 fps, but the player sees a freeze. Engines therefore track frame-time percentiles ('1% lows') and the number of frames over budget, and render with interpolation between fixed physics steps.","avg_fps divides the frame count by total time. over_budget compares each frame with 1000/fps. low_fps sorts frame times from longest to shortest, averages the first k and converts back to FPS. sleep_ms is the budget minus the work, floored at zero.","Blanks, in order: <code>sum(ms)</code>, <code>1000 / fps</code>, <code>True</code>, <code>max</code>."],
sol:R`import math

def avg_fps(ms):
    return round(len(ms) * 1000 / sum(ms), 1)

def over_budget(ms, fps):
    return sum(1 for m in ms if m > 1000 / fps)

def low_fps(ms, pct=1):
    k = math.ceil(len(ms) * pct / 100)
    worst = sorted(ms, reverse=True)[:k]
    return round(1000 / (sum(worst) / k), 1)

def sleep_ms(work_ms, fps):
    return round(max(0.0, 1000 / fps - work_ms), 2)

def blend(prev, cur, alpha):
    return tuple(round(p + (c - p) * alpha, 2) for p, c in zip(prev, cur))`,
why:`The second test averages 91.7 fps while its 1% low is 10 fps: the number that matches what a player feels. That's why benchmarks report 1% and 0.1% lows and why engines chase consistent frame times rather than peak FPS.`,
w:["Report average FPS only.","Look at the slowest frames and at frames over budget.",["avg = count·1000/sum","over budget if a frame exceeds 1000/fps","1% low: mean of the slowest ⌈n/100⌉ frames, as FPS","sleep = max(0, budget − work)"],"Sorting ascending for the lows: you'd be averaging the fastest frames."]});

P({id:"ni31",tp:"eng",c:"gfx.gameloop",t:"Pressed, held and released keys",d:"E",pr:1,
p:`Games poll input once per frame. Each frame gives the set of keys currently down. Write <code>key_events(frames)</code> returning, for each frame, a sorted list of <code>(key, state)</code>: <code>"pressed"</code> if the key is down now but wasn't last frame, <code>"held"</code> if down in both, <code>"released"</code> if it was down last frame but not now. Before the first frame no keys are down. Then <code>jumps(frames)</code>: the frame indexes where <code>"space"</code> was pressed (holding space must not jump every frame).`,
sig:"key_events(frames), jumps(frames)",
st:R`def key_events(frames):
    pass

def jumps(frames):
    pass`,
cons:["0 ≤ len(frames) ≤ 10⁵","each frame is a set of key name strings"],
T:[["key_events([{'a'}, {'a', 'd'}, {'d'}, set()])","[[('a', 'pressed')], [('a', 'held'), ('d', 'pressed')], [('a', 'released'), ('d', 'held')], [('d', 'released')]]"],["key_events([set(), set()])","[[], []]"],["jumps([{'space'}, {'space'}, set(), {'space'}, {'space', 'a'}])","[0, 3]"],["jumps([])","[]"]],
h:["Keep the previous frame's set.","Set differences: now − before is pressed, before − now is released, the intersection is held."],
hz:["Polling gives you the state now; game logic usually wants transitions. Comparing this frame's set with the previous one gives edges (pressed, released) and levels (held). Jumping and menu selection should react to edges; movement reacts to held keys.","Walk the frames keeping <code>prev</code>. For each frame build the three groups with set operations, label them, sort the combined list, then set prev to this frame.","prev = set(); for cur in frames: ev = [(k, 'pressed') for k in cur − prev] + [(k, 'held') for k in cur &amp; prev] + [(k, 'released') for k in prev − cur]; append sorted(ev); prev = cur. jumps: indexes i where ('space', 'pressed') is in key_events(frames)[i]."],
sol:R`def key_events(frames):
    prev, out = set(), []
    for cur in frames:
        ev = [(k, "pressed") for k in cur - prev]
        ev += [(k, "held") for k in cur & prev]
        ev += [(k, "released") for k in prev - cur]
        out.append(sorted(ev))
        prev = set(cur)
    return out

def jumps(frames):
    return [i for i, ev in enumerate(key_events(frames)) if ("space", "pressed") in ev]`,
why:`Every engine's input API (Unity's GetKeyDown vs GetKey, Godot's is_action_just_pressed) is built this way. Because polling happens once per frame, a very quick tap between two polls can be missed entirely, which is why engines also queue OS input events.`,
w:["Jump whenever the space key is down.","Compare with the previous frame to detect transitions.",["keep the previous set","pressed = now − before","held = now ∩ before","released = before − now"],"Reacting to 'held' for one-shot actions: the character jumps every frame the key is down."]});

P({id:"ni32",tp:"eng",c:"gfx.gameloop",t:"Game-time timers",d:"H",pr:1,
p:`Games schedule things in game time ("spawn a wave in 3 s", "regenerate every 0.5 s"), advanced by the loop's dt. Write class <code>Timers</code>: <code>after(delay, name)</code> and <code>every(interval, name, times=None)</code> (fire every interval seconds, at most <code>times</code> times if given) both return an id (1, 2, 3…); <code>cancel(id)</code> stops a timer; <code>update(dt)</code> advances game time by dt and returns the names of all timers that fired during that step, in order of their scheduled fire time, ties by id. A repeating timer can fire several times in one big update; its next fire time is the previous <b>scheduled</b> time plus the interval (not the update's time), so it never drifts. A timer fires when its scheduled time ≤ the new game time (compare with a 1e-9 tolerance). Also <code>now()</code>: the current game time rounded to 6.`,
sig:"class Timers: after(delay, name), every(interval, name, times=None), cancel(id), update(dt), now()",
st:R`class Timers:
    def __init__(self):
        pass

    def after(self, delay, name):
        pass

    def every(self, interval, name, times=None):
        pass

    def cancel(self, tid):
        pass

    def update(self, dt):
        pass

    def now(self):
        pass`,
cons:["delays and intervals > 0","dt ≥ 0","at most 10⁴ timers; repeating timers fire at most 10⁴ times per update in tests"],
T:[["demo1()","[[], ['regen'], ['spawn', 'regen'], ['regen'], [], 3.1]"],["demo2()","['tick', 'tick', 'tick', 'tick']"],["demo3()","(4, [], 0.48)"],["demo4()","['a', 'b', 'c']"],["Timers().update(1.0)","[]"]],
h:["Store each timer as [next_time, id, name, interval, remaining].","Use a heap keyed by (next_time, id), or sort each update.","Re-schedule a repeating timer before looking for the next one: it may fire again in the same update."],
hz:["A timer system is a priority queue ordered by fire time. Using game time (the sum of dt) instead of the wall clock means pausing, slow motion and replays all work. Scheduling the next repeat from the previous scheduled time keeps a 0.5 s timer exactly on 0.5, 1.0, 1.5… even when frames are uneven.","Keep a heap of (time, id). On update, set the new time and pop every entry whose time ≤ now (+ tolerance), skipping cancelled ones. For a repeating timer, decrease its remaining count and, if it has more to go, push it back with time + interval; that new entry is considered in the same loop.","after: every(delay, name, times=1) shares the code. every: id += 1; timers[id] = {name, interval, left}; heappush((now + interval, id)). cancel: remove from the dict. update: t += dt; while heap and heap[0][0] ≤ t + 1e-9: when, id = heappop; skip if id not in timers; fired.append(name); left −= 1 if not None; if left == 0: delete, else heappush((when + interval, id)). Return fired."],
setup:R`def demo1():
    t = Timers()
    t.after(1.0, "spawn")
    t.every(0.5, "regen", times=3)
    return [t.update(0.4), t.update(0.2), t.update(0.5), t.update(1.0), t.update(1.0), t.now()]

def demo2():
    t = Timers()
    a = t.after(1.0, "boom")
    t.every(0.25, "tick")
    t.cancel(a)
    return t.update(1.0)

def demo3():
    t = Timers()
    t.every(0.1, "step")
    return [len(t.update(0.016)) for _ in range(30)].count(1), t.update(0.0), t.now()

def demo4():
    t = Timers()
    t.after(1.0, "b")
    t.after(0.5, "a")
    t.after(1.0, "c")
    return t.update(2.0)`,
sol:R`import heapq

class Timers:
    def __init__(self):
        self.t, self.next_id, self.heap, self.timers = 0.0, 0, [], {}

    def every(self, interval, name, times=None):
        self.next_id += 1
        self.timers[self.next_id] = [name, interval, times]
        heapq.heappush(self.heap, (self.t + interval, self.next_id))
        return self.next_id

    def after(self, delay, name):
        return self.every(delay, name, times=1)

    def cancel(self, tid):
        self.timers.pop(tid, None)

    def update(self, dt):
        self.t += dt
        fired = []
        while self.heap and self.heap[0][0] <= self.t + 1e-9:
            when, tid = heapq.heappop(self.heap)
            if tid not in self.timers:
                continue
            timer = self.timers[tid]
            fired.append(timer[0])
            if timer[2] is not None:
                timer[2] -= 1
            if timer[2] == 0:
                del self.timers[tid]
            else:
                heapq.heappush(self.heap, (when + timer[1], tid))
        return fired

    def now(self):
        return round(self.t, 6)`,
why:`Engines use exactly this (Godot's Timer and SceneTreeTimer, Unity coroutines with WaitForSeconds). Scheduling repeats from the previous fire time instead of 'now' prevents drift: with 16 ms frames a naive 0.1 s timer would fire every 112 ms and slowly fall behind.`,
w:["Check every timer each frame against the wall clock.","Keep a priority queue of game-time deadlines and drain it each update.",["store timers in a dict, deadlines in a heap","update: advance time, pop all due deadlines in (time, id) order","skip cancelled ids","repeat: next deadline = previous deadline + interval, pushed back into the same heap"],"Rescheduling from the current time (t + interval): the timer drifts and fires late every time."]});

PX("en33",{cons:["0 < dt ≤ 1","each frame time ≥ 0","max_steps ≥ 1"],hz:[
"Rendering runs as fast as it can, but physics must use a fixed step for stable, reproducible results. The accumulator collects real time and spends it in dt-sized physics steps; the leftover fraction tells the renderer how far to interpolate between the last two physics states.",
"For each frame add its time to the accumulator, then step while it holds at least one dt (with a tiny tolerance), up to max_steps. If the cap was hit and time is still left, throw it away so slow frames can't snowball. alpha is the remaining accumulator divided by dt.",
"acc = 0; for ft: acc += ft; steps = 0; while acc ≥ dt − 1e-12 and steps &lt; max_steps: acc −= dt; steps += 1. If steps == max_steps and acc ≥ dt: acc = 0. Append (steps, round(max(acc, 0)/dt, 2) + 0.0)."]});
PX("zf24",{cons:["Component names are strings","at most 10⁵ entities"],hz:[
"An entity-component system stores data by component type instead of by object: an entity is just an id, and each component name maps entity ids to values. Systems run over all entities that have a particular set of components.",
"Keep a dict from component name to {entity: value} and a counter for ids. A query intersects the key sets of the requested components. The move system queries (pos, vel) and updates each position.",
"spawn: e = n; n += 1; add each keyword component; return e. add: c.setdefault(name, {})[e] = value. remove: c.get(name, {}).pop(e, None). query: sorted(set.intersection(*[set(c.get(n, {})) for n in names])) or [] for no names. system_move: for e in query('pos', 'vel'): pos = (x + vx·dt, y + vy·dt)."]});

// ---------- gfx.physics ----------
P({id:"xi22",tp:"eng",c:"gfx.physics",t:"Resolving a collision with an impulse (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`When two balls collide head-on along a line, a physics engine changes their velocities with an <b>impulse</b>. Fill the blanks. The relative velocity is <code>v1 − v2</code>; ball 1 is on the left, so they are approaching when it is positive. If they're separating, nothing happens. Otherwise the impulse is <code>j = (1 + e)(v1 − v2) / (1/m1 + 1/m2)</code>, where e is the restitution (0 = perfectly inelastic, 1 = perfectly bouncy); ball 1 gets <code>v1 − j/m1</code> and ball 2 gets <code>v2 + j/m2</code>. <code>resolve(m1, v1, m2, v2, e)</code> returns the new velocities rounded to 3. <code>momentum</code> and <code>kinetic</code> help check the result (rounded to 3): momentum is always conserved; kinetic energy only when e = 1.`,
sig:"resolve(m1, v1, m2, v2, e), momentum(m1, v1, m2, v2), kinetic(m1, v1, m2, v2)",
st:R`def resolve(m1, v1, m2, v2, e):
    rel = v1 - v2
    if rel ___ 0:
        return round(v1, 3), round(v2, 3)
    j = (1 + e) * rel / (1 / m1 + ___)
    return round(v1 - j / m1, 3), round(v2 ___ j / m2, 3)

def momentum(m1, v1, m2, v2):
    return round(m1 * v1 + m2 * v2, 3)

def kinetic(m1, v1, m2, v2):
    return round(0.5 * m1 * v1 ** 2 + 0.5 * m2 * ___, 3)`,
T:[["resolve(1, 3, 1, -1, 1)","(-1.0, 3.0)"],["resolve(1, 3, 1, -1, 0)","(1.0, 1.0)"],["resolve(1, 2, 3, 0, 1)","(-1.0, 1.0)"],["resolve(1, -1, 1, 2, 1)","(-1, 2)"],["[momentum(1, 2, 3, 0), momentum(1, -1.0, 3, 1.0)]","[2, 2.0]"],["[kinetic(1, 2, 3, 0), kinetic(1, -1.0, 3, 1.0), kinetic(1, 0.5, 3, 0.5)]","[2.0, 2.0, 0.5]"]],
h:["Separating means rel < 0 (or 0).","The denominator is 1/m1 + 1/m2.","Ball 2 is pushed forward: plus."],
hz:["An impulse is an instant change in momentum. Applying equal and opposite impulses to the two bodies (scaled by inverse mass) conserves momentum; the restitution coefficient decides how much of the approach speed comes back as separation speed.","First check that the balls are actually approaching (otherwise resolving would pull them together). Compute j from the relative velocity, restitution and inverse masses, then subtract j/m1 from ball 1 and add j/m2 to ball 2.","Blanks, in order: <code>&lt;=</code>, <code>1 / m2</code>, <code>+</code>, <code>v2 ** 2</code>."],
sol:R`def resolve(m1, v1, m2, v2, e):
    rel = v1 - v2
    if rel <= 0:
        return round(v1, 3), round(v2, 3)
    j = (1 + e) * rel / (1 / m1 + 1 / m2)
    return round(v1 - j / m1, 3), round(v2 + j / m2, 3)

def momentum(m1, v1, m2, v2):
    return round(m1 * v1 + m2 * v2, 3)

def kinetic(m1, v1, m2, v2):
    return round(0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2, 3)`,
why:`Equal masses with e = 1 swap velocities (the Newton's cradle result); with e = 0 they move off together. Real engines do this along the contact normal in 2-D and 3-D, also apply angular impulses, and iterate over all contacts several times per step because resolving one contact disturbs others.`,
w:["Swap or negate velocities with special-case rules.","Apply equal and opposite impulses along the contact, sized by restitution and inverse masses.",["relative velocity = v1 − v2","do nothing if separating","j = (1 + e)·rel / (1/m1 + 1/m2)","v1 −= j/m1; v2 += j/m2"],"Resolving separating contacts: two balls already moving apart get pulled back together."]});

P({id:"ni33",tp:"eng",c:"gfx.physics",t:"Circle collisions: detect and separate",d:"E",pr:1,
p:`Write <code>overlap(c1, r1, c2, r2)</code>: True if two circles (centres are (x, y)) overlap, strictly (touching is not overlapping); compare squared distances to avoid a square root. Write <code>penetration(c1, r1, c2, r2)</code>: how deep they overlap, r1 + r2 − distance, rounded to 3, or 0 if they don't overlap. Write <code>separate(c1, r1, c2, r2)</code>: move each circle half the penetration away from the other along the line between centres and return the two new centres, each component rounded to 3 (if not overlapping, return the centres unchanged; if the centres coincide, push along the x axis: circle 1 left, circle 2 right).`,
sig:"overlap(c1, r1, c2, r2), penetration(c1, r1, c2, r2), separate(c1, r1, c2, r2)",
st:R`def overlap(c1, r1, c2, r2):
    pass

def penetration(c1, r1, c2, r2):
    pass

def separate(c1, r1, c2, r2):
    pass`,
cons:["radii > 0","coordinates are numbers"],
T:[["[overlap((0, 0), 1, (1.5, 0), 1), overlap((0, 0), 1, (2, 0), 1), overlap((0, 0), 1, (3, 4), 4.5)]","[True, False, True]"],["[penetration((0, 0), 1, (1.5, 0), 1), penetration((0, 0), 1, (5, 0), 1)]","[0.5, 0]"],["separate((0, 0), 1, (1.5, 0), 1)","((-0.25, 0.0), (1.75, 0.0))"],["separate((0, 0), 1, (3, 4), 4.5)","((-0.15, -0.2), (3.15, 4.2))"],["separate((2, 2), 1, (2, 2), 1)","((1.0, 2.0), (3.0, 2.0))"],["separate((0, 0), 1, (5, 0), 1)","((0.0, 0.0), (5.0, 0.0))"]],
h:["Overlap when dx² + dy² < (r1 + r2)².","The unit normal is (c2 − c1) / distance.","Move c1 by −normal·depth/2 and c2 by +normal·depth/2."],
hz:["Circles are the cheapest collision shape: two circles overlap exactly when the distance between centres is less than the sum of the radii. Engines then push them apart along the line joining the centres (the contact normal) by the penetration depth, split between them.","overlap compares squared values. penetration needs the real distance. separate computes the normal, handles the coincident-centre case with a fixed normal (1, 0), and moves each centre by half the depth in opposite directions.","overlap: dx² + dy² &lt; (r1 + r2)². penetration: d = hypot(dx, dy); max(0, r1 + r2 − d) rounded, 0 if not overlapping. separate: if not overlapping return (tuple(c1), tuple(c2)) as floats; n = (dx/d, dy/d) or (1, 0) when d == 0; half = (r1 + r2 − d)/2; return c1 − n·half, c2 + n·half, rounded."],
sol:R`import math

def overlap(c1, r1, c2, r2):
    dx, dy = c2[0] - c1[0], c2[1] - c1[1]
    return dx * dx + dy * dy < (r1 + r2) ** 2

def penetration(c1, r1, c2, r2):
    if not overlap(c1, r1, c2, r2):
        return 0
    return round(r1 + r2 - math.hypot(c2[0] - c1[0], c2[1] - c1[1]), 3)

def separate(c1, r1, c2, r2):
    if not overlap(c1, r1, c2, r2):
        return (tuple(float(v) for v in c1), tuple(float(v) for v in c2))
    dx, dy = c2[0] - c1[0], c2[1] - c1[1]
    d = math.hypot(dx, dy)
    nx, ny = (dx / d, dy / d) if d > 0 else (1.0, 0.0)
    half = (r1 + r2 - d) / 2
    a = (round(c1[0] - nx * half, 3) + 0.0, round(c1[1] - ny * half, 3) + 0.0)
    b = (round(c2[0] + nx * half, 3) + 0.0, round(c2[1] + ny * half, 3) + 0.0)
    return a, b`,
why:`Detect, then resolve: positional correction like this stops objects sinking into each other, and an impulse (as in the lesson's exercise) fixes their velocities. Splitting the correction by inverse mass instead of 50/50 makes heavy objects move less.`,
w:["Check with square roots everywhere and move only one circle.","Compare squared distances, then push both circles apart along the contact normal.",["overlap: squared distance vs squared radius sum","depth = r1 + r2 − distance","normal = (c2 − c1)/distance, or (1, 0) if the centres coincide","move each centre half the depth along ∓normal"],"Dividing by a zero distance when the centres coincide: always handle that case."]});

P({id:"ni34",tp:"eng",c:"gfx.physics",t:"Broad phase with a spatial hash",d:"H",pr:1,
p:`Checking every pair of n objects is O(n²). A <b>spatial hash</b> puts each object into the grid cells its bounding box touches, and only objects sharing a cell become candidate pairs. Objects are circles <code>(id, x, y, r)</code>. Write <code>cells_for(x, y, r, size)</code>: the sorted list of (cx, cy) cells covered by the box [x − r, x + r] × [y − r, y + r], where a coordinate v is in cell floor(v / size). Write <code>candidates(objs, size)</code>: the sorted list of distinct id pairs (smaller id first) that share at least one cell. Write <code>collisions(objs, size)</code>: the candidate pairs whose circles really overlap (distance² &lt; (r1 + r2)²), sorted. Finally <code>brute(objs)</code>: the same answer by checking all pairs, to compare.`,
sig:"cells_for(x, y, r, size), candidates(objs, size), collisions(objs, size), brute(objs)",
st:R`def cells_for(x, y, r, size):
    pass

def candidates(objs, size):
    pass

def collisions(objs, size):
    pass

def brute(objs):
    pass`,
cons:["0 ≤ len(objs) ≤ 10⁴, ids distinct and comparable","r > 0, size > 0","each object covers at most a few hundred cells"],
T:[["cells_for(5, 5, 1, 10)","[(0, 0)]"],["cells_for(10, 5, 1, 10)","[(0, 0), (1, 0)]"],["cells_for(0, 0, 0.5, 1)","[(-1, -1), (-1, 0), (0, -1), (0, 0)]"],["candidates([(1, 1, 1, 0.5), (2, 2, 1, 0.5), (3, 25, 25, 0.5)], 10)","[(1, 2)]"],["collisions([(1, 1, 1, 0.5), (2, 1.8, 1, 0.5), (3, 25, 25, 0.5), (4, 1.5, 1.5, 0.3)], 10)","[(1, 2), (1, 4), (2, 4)]"],["collisions(SCENE, 4) == brute(SCENE)","True"],["len(candidates(SCENE, 4)) < len(SCENE) * (len(SCENE) - 1) // 2","True"]],
h:["Cell ranges: floor((x − r)/size) … floor((x + r)/size) inclusive.","Map each cell to the list of ids in it.","Pairs inside a cell: itertools.combinations of its sorted ids."],
hz:["Collision detection has a broad phase (cheaply find pairs that might collide) and a narrow phase (exactly test those). A uniform grid works well when objects are similar in size: an object can only touch objects in the cells its bounding box covers.","cells_for loops over the integer cell range in x and y. candidates builds a dict cell → ids, then collects pairs from each cell into a set (a pair sharing two cells must be counted once). collisions filters candidates with the exact circle test; brute applies the same test to every pair.","cells_for: [(cx, cy) for cx in range(floor((x − r)/s), floor((x + r)/s) + 1) for cy in …], sorted. candidates: grid = defaultdict(list); for each obj, for each cell, append id; pairs = set of combinations(sorted(ids), 2) per cell; return sorted. collisions: look up objects by id and test (dx² + dy² &lt; (r1 + r2)²). brute: same test over combinations of objs."],
setup:R`SCENE = [(i, (i * 37) % 50, (i * 91) % 50, 1 + (i % 3) * 0.5) for i in range(60)]`,
sol:R`import math
from collections import defaultdict
from itertools import combinations

def cells_for(x, y, r, size):
    xs = range(math.floor((x - r) / size), math.floor((x + r) / size) + 1)
    ys = range(math.floor((y - r) / size), math.floor((y + r) / size) + 1)
    return sorted((cx, cy) for cx in xs for cy in ys)

def candidates(objs, size):
    grid = defaultdict(list)
    for oid, x, y, r in objs:
        for cell in cells_for(x, y, r, size):
            grid[cell].append(oid)
    pairs = set()
    for ids in grid.values():
        pairs.update(combinations(sorted(ids), 2))
    return sorted(pairs)

def _hit(a, b):
    return (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < (a[3] + b[3]) ** 2

def collisions(objs, size):
    by_id = {o[0]: o for o in objs}
    return [p for p in candidates(objs, size) if _hit(by_id[p[0]], by_id[p[1]])]

def brute(objs):
    return sorted(tuple(sorted((a[0], b[0]))) for a, b in combinations(objs, 2) if _hit(a, b))`,
why:`For 60 scattered objects the hash checks a small fraction of the 1770 possible pairs, with exactly the same result. Engines choose between grids (good for similar sizes), sweep-and-prune along an axis, and bounding-volume trees (good for mixed sizes and ray queries).`,
w:["Test all n(n − 1)/2 pairs every frame.","Bucket objects by grid cell and only test pairs that share a cell.",["compute the cell range covered by each bounding box","fill a dict cell → ids","collect pairs per cell into a set (no duplicates)","narrow phase: exact circle test on candidates"],"Counting a pair once per shared cell: big objects spanning several cells produce duplicates without the set."]});

PX("en34",{cons:["Boxes are (x, y, w, h) with w, h > 0","dt > 0, steps ≥ 0, 0 ≤ restitution ≤ 1"],hz:[
"Axis-aligned boxes overlap only if their ranges overlap on both axes. A circle meets a rectangle when the closest point of the rectangle to the centre is within the radius. Semi-implicit Euler updates velocity first and then position with the new velocity, which is more stable than updating position first.",
"aabb_overlap is four strict comparisons. circle_rect clamps the centre into the rectangle to get the closest point and compares squared distances. bounce loops: velocity += g·dt, position += velocity·dt, and if below the floor, snap to 0 and reverse and damp the velocity.",
"aabb: ax &lt; bx + bw and bx &lt; ax + aw and the same for y. circle_rect: px = clamp(cx, x, x + w), py likewise; (cx − px)² + (cy − py)² ≤ r². bounce: for each step: vy += g·dt; y += vy·dt; if y &lt; 0: y, vy = 0, −vy·restitution; append round(y, 2) + 0.0."]});
PX("zf25",{cons:["k, m, dt > 0","0 ≤ steps ≤ 10⁵"],hz:[
"Velocity Verlet is a second-order integrator: it uses the acceleration at both the start and the end of the step to update velocity, so it keeps energy almost constant over long runs, unlike plain Euler, which gains or loses energy steadily.",
"Track x, v and the current acceleration. Each step: move x using v and a; compute the new acceleration from the new x; update v with the average of the old and new accelerations; carry the new acceleration forward.",
"a = −k·x/m; xs = [round(x, 4)]; repeat: x += v·dt + 0.5·a·dt²; a2 = −k·x/m; v += 0.5·(a + a2)·dt; a = a2; append round(x, 4). energy: round(0.5·k·x² + 0.5·m·v², 4)."]});

// ---------- gfx.raytracing ----------
P({id:"xi23",tp:"eng",c:"gfx.raytracing",t:"Planes and shadow rays (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A ray tracer finds the nearest surface along each ray, then asks whether that point can see the light. Fill the blanks. <code>hit_plane(o, d, p0, n)</code>: a plane through point p0 with normal n; solve dot(o + t·d − p0, n) = 0, giving <code>t = dot(p0 − o, n) / dot(d, n)</code>; return t rounded to 3 if the ray isn't parallel (denominator not 0) and t &gt; 1e-6, else None. <code>hit_sphere</code> is given. <code>at(o, d, t)</code> is the point o + t·d. <code>in_shadow(p, light, spheres)</code>: shoot a ray from p toward the light position; the point is in shadow if any sphere <code>(center, radius)</code> is hit at a t strictly between 0 and 1 (between p and the light, since the direction is light − p, not normalised).`,
sig:"hit_plane(o, d, p0, n), hit_sphere(o, d, c, r), at(o, d, t), in_shadow(p, light, spheres)",
st:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))

def hit_plane(o, d, p0, n):
    denom = dot(d, n)
    if denom == 0:
        return None
    t = dot(sub(p0, ___), n) / denom
    return round(t, 3) if t > 1e-6 else None

def hit_sphere(o, d, c, r):
    oc = sub(o, c)
    a, b, k = dot(d, d), 2 * dot(d, oc), dot(oc, oc) - r * r
    disc = b * b - 4 * a * k
    if disc < 0:
        return None
    for t in ((-b - math.sqrt(disc)) / (2 * a), (-b + math.sqrt(disc)) / (2 * a)):
        if t > 1e-6:
            return t
    return None

def at(o, d, t):
    return tuple(round(oi + t * di, 3) for oi, di in zip(o, ___))

def in_shadow(p, light, spheres):
    d = sub(___, p)
    for c, r in spheres:
        t = hit_sphere(p, d, c, r)
        if t is not None and t ___ 1:
            return True
    return False`,
T:[["hit_plane((0, 1, 0), (0, -1, 0), (0, 0, 0), (0, 1, 0))","1.0"],["hit_plane((0, 1, 0), (1, 0, 0), (0, 0, 0), (0, 1, 0))","None"],["hit_plane((0, 1, 0), (0, 1, 0), (0, 0, 0), (0, 1, 0))","None"],["at((0, 2, 0), (1, -1, 0), hit_plane((0, 2, 0), (1, -1, 0), (0, 0, 0), (0, 1, 0)))","(2.0, 0.0, 0.0)"],["in_shadow((0, 0, 0), (0, 10, 0), [((0, 5, 0), 1)])","True"],["in_shadow((0, 0, 0), (0, 10, 0), [((0, 15, 0), 1)])","False"],["in_shadow((0, 0, 0), (10, 10, 0), [((0, 5, 0), 1)])","False"]],
h:["t = dot(p0 − o, n) / dot(d, n).","at uses the direction d.","The shadow ray goes from p toward the light; only hits before the light (t < 1) count."],
hz:["Every ray–surface test substitutes the ray o + t·d into the surface's equation and solves for t. Shadows need just one more ray: from the hit point toward the light. If something is in the way before reaching the light, the point is in shadow.","For the plane, the dot product of (point − p0) with n is zero on the plane; solve that linear equation for t and reject parallel rays and hits behind the origin. For shadows, use an unnormalised direction light − p, so t = 1 is exactly the light and only 0 &lt; t &lt; 1 blocks it.","Blanks, in order: <code>o</code>, <code>d</code>, <code>light</code>, <code>&lt;</code>."],
sol:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))

def hit_plane(o, d, p0, n):
    denom = dot(d, n)
    if denom == 0:
        return None
    t = dot(sub(p0, o), n) / denom
    return round(t, 3) if t > 1e-6 else None

def hit_sphere(o, d, c, r):
    oc = sub(o, c)
    a, b, k = dot(d, d), 2 * dot(d, oc), dot(oc, oc) - r * r
    disc = b * b - 4 * a * k
    if disc < 0:
        return None
    for t in ((-b - math.sqrt(disc)) / (2 * a), (-b + math.sqrt(disc)) / (2 * a)):
        if t > 1e-6:
            return t
    return None

def at(o, d, t):
    return tuple(round(oi + t * di, 3) for oi, di in zip(o, d))

def in_shadow(p, light, spheres):
    d = sub(light, p)
    for c, r in spheres:
        t = hit_sphere(p, d, c, r)
        if t is not None and t < 1:
            return True
    return False`,
why:`The sphere beyond the light (second shadow test) is hit by the shadow ray at t = 1.4, but that's past the light, so it casts no shadow on the point: forgetting the t &lt; 1 check darkens scenes wrongly. Real renderers also offset the shadow ray's origin slightly along the normal to avoid 'shadow acne' from hitting their own surface.`,
w:["Treat any object anywhere along the light direction as blocking.","Solve for t, then cast a shadow ray that only counts hits between the point and the light.",["plane: t = (p0 − o)·n / d·n; reject parallel and behind","point = o + t·d","shadow ray direction = light − p (unnormalised)","blocked if some hit has 0 &lt; t &lt; 1"],"Counting hits beyond the light as shadows."]});

P({id:"ni35",tp:"eng",c:"gfx.raytracing",t:"Generating camera rays",d:"E",pr:1,
p:`A ray tracer shoots one ray per pixel from a camera at the origin looking down −z. Given image size w×h and vertical field of view <code>fov_deg</code>, pixel (i, j) (i = column, j = row from the top) gets the direction (x, y, −1) with <code>s = tan(fov/2)</code>, <code>x = (2(i + 0.5)/w − 1) · (w/h) · s</code> and <code>y = (1 − 2(j + 0.5)/h) · s</code>, then normalised. Write <code>ray_dir(i, j, w, h, fov_deg)</code> returning the normalised direction rounded to 3. Write <code>corner_angle(w, h, fov_deg)</code>: the angle in degrees between the rays of the top-left pixel and the bottom-right pixel, rounded to 1.`,
sig:"ray_dir(i, j, w, h, fov_deg), corner_angle(w, h, fov_deg)",
st:R`def ray_dir(i, j, w, h, fov_deg):
    pass

def corner_angle(w, h, fov_deg):
    pass`,
cons:["1 ≤ w, h ≤ 10⁴","0 < fov_deg < 180","0 ≤ i < w, 0 ≤ j < h"],
T:[["ray_dir(0, 0, 1, 1, 90)","(0.0, 0.0, -1.0)"],["ray_dir(0, 0, 2, 2, 90)","(-0.408, 0.408, -0.816)"],["ray_dir(1, 1, 2, 2, 90)","(0.408, -0.408, -0.816)"],["ray_dir(0, 1, 4, 2, 60)","(-0.64, -0.213, -0.739)"],["corner_angle(2, 2, 90)","70.5"],["corner_angle(1000, 1000, 60) > corner_angle(1000, 1000, 30)","True"]],
h:["math.tan(math.radians(fov_deg) / 2).","Normalise by dividing by the vector's length.","Use unrounded directions inside corner_angle."],
hz:["Each pixel corresponds to a point on an image plane one unit in front of the camera. The field of view sets how tall that plane is (2·tan(fov/2)) and the aspect ratio stretches it horizontally. Pixel centres sit at +0.5, and the y axis flips because rows count downward.","Map the pixel centre to −1…1 in both directions (flipping y), scale by tan(fov/2) and by the aspect ratio in x, put z = −1, normalise. The corner angle is acos of the dot product of two unit directions.","_raw: s = tan(radians(fov)/2); x = (2(i + 0.5)/w − 1)·(w/h)·s; y = (1 − 2(j + 0.5)/h)·s; v = (x, y, −1) divided by its length. ray_dir rounds (add 0.0). corner_angle: a = _raw(0, 0), b = _raw(w − 1, h − 1); degrees(acos(clamp(a·b))) rounded to 1."],
sol:R`import math

def _raw(i, j, w, h, fov_deg):
    s = math.tan(math.radians(fov_deg) / 2)
    x = (2 * (i + 0.5) / w - 1) * (w / h) * s
    y = (1 - 2 * (j + 0.5) / h) * s
    n = math.sqrt(x * x + y * y + 1)
    return (x / n, y / n, -1 / n)

def ray_dir(i, j, w, h, fov_deg):
    return tuple(round(c, 3) + 0.0 for c in _raw(i, j, w, h, fov_deg))

def corner_angle(w, h, fov_deg):
    a, b = _raw(0, 0, w, h, fov_deg), _raw(w - 1, h - 1, w, h, fov_deg)
    c = max(-1.0, min(1.0, sum(x * y for x, y in zip(a, b))))
    return round(math.degrees(math.acos(c)), 1)`,
why:`This is the first function in every ray tracer, including "Ray Tracing in One Weekend". Anti-aliasing shoots several rays per pixel at random offsets instead of the exact centre, and depth of field moves the ray origin over a lens disc.`,
w:["Point all rays at evenly spaced angles, which distorts the image.","Place a virtual image plane at z = −1 sized by the FOV and aspect ratio, and aim through pixel centres.",["s = tan(fov/2)","x from the column, scaled by aspect and s","y from the row, flipped, scaled by s","normalise (x, y, −1)"],"Forgetting the aspect ratio: wide images come out horizontally squashed."]});

P({id:"ni36",tp:"eng",c:"gfx.raytracing",t:"Recursive ray tracing with mirrors and shadows",d:"H",pr:1,
p:`Write <code>trace(scene, o, d, light, depth=3)</code> returning an RGB colour (floats 0–1) for a ray, and <code>shade(…)</code>, the same rounded to 3. The scene is a list of spheres <code>(center, radius, color, refl)</code>; <code>light</code> is a direction toward the light (normalise it). Steps: normalise d; find the nearest sphere hit with t &gt; 1e-6 (solve the quadratic, using the smaller positive root); if none, return the sky colour <code>(0.2, 0.3, 0.5)</code>. At the hit point p the normal is n = (p − center)/radius. Shadow: from p + 1e-4·n toward the light, if any sphere is hit (t &gt; 1e-6) the diffuse term is 0, else diffuse = max(0, n·l). Local colour = color × (0.1 + 0.9 × diffuse) per channel. If refl &gt; 0 and depth &gt; 0, reflect d about n (r = d − 2(d·n)n), trace from p + 1e-4·n with depth − 1, and return local × (1 − refl) + reflected × refl per channel; otherwise return local.`,
sig:"trace(scene, o, d, light, depth=3), shade(scene, o, d, light, depth=3)",
st:R`def trace(scene, o, d, light, depth=3):
    pass

def shade(scene, o, d, light, depth=3):
    pass`,
cons:["0 ≤ len(scene) ≤ 50","radius > 0, colour channels 0–1, 0 ≤ refl ≤ 1","d and light are non-zero","0 ≤ depth ≤ 10"],
T:[["shade([], (0, 0, 0), (0, 0, -1), (0, 1, 0))","(0.2, 0.3, 0.5)"],["shade([((0, 0, -5), 1, (1, 0, 0), 0)], (0, 0, 0), (0, 0, -1), (0, 0, 1))","(1.0, 0.0, 0.0)"],["shade([((0, 0, -5), 1, (1, 0, 0), 0)], (0, 0, 0), (0, 0, -1), (0, 1, 0))","(0.1, 0.0, 0.0)"],["shade([((0, 0, -5), 1, (1, 0, 0), 0), ((0, 0, -2), 0.5, (0, 1, 0), 0)], (0, 0, 0), (0, 0, -1), (0, 0, 1))","(0.0, 1.0, 0.0)"],["shade([((0, 0, -5), 1, (1, 1, 1), 1)], (0, 0, 0), (0, 0, -1), (0, 0, 1))","(0.2, 0.3, 0.5)"],["shade([((0, 0, -5), 1, (1, 1, 1), 0.5), ((0, 0, 5), 1, (0, 0, 1), 0)], (0, 0, 0), (0, 0, -1), (0, 0, 1))","(0.05, 0.05, 0.1)"],["shade([((0, 0, -5), 1, (1, 1, 1), 0.5), ((0, 0, 5), 1, (0, 0, 1), 0)], (0, 0, 0), (0, 0, -1), (0, 0, 1), depth=0)","(0.1, 0.1, 0.1)"],["shade(BOX, (0, 0, 0), (0.1, 0.05, -1), (1, 1, 1))","(0.595, 0.197, 0.257)"]],
h:["Write vector helpers (add, sub, scale, dot, norm) first.","A nearest_hit(scene, o, d) helper returns (t, sphere) or None; reuse it for shadows.","Offset new ray origins by 1e-4 along the normal so they don't hit their own surface."],
hz:["Whitted-style ray tracing: at each hit, compute direct light (with a shadow ray to check visibility) and, for shiny surfaces, recursively trace a reflected ray, mixing the results by reflectivity. A depth limit stops two mirrors bouncing forever.","Break it into helpers: vector maths; a sphere intersection that returns the smallest t &gt; 1e-6; nearest_hit over the scene. trace normalises d, finds the hit (or returns sky), computes p and n, casts the shadow ray, builds the local colour, and if reflective and depth remains, recurses with the reflected direction and blends.","trace: d = norm(d); hit = nearest(scene, o, d); None → sky. t, (c, rad, col, refl) = hit; p = o + t·d; n = (p − c)/rad; l = norm(light); q = p + 1e-4·n; diffuse = 0 if nearest(scene, q, l) else max(0, n·l); local = [ch·(0.1 + 0.9·diffuse)]; if refl &gt; 0 and depth &gt; 0: r = d − 2(d·n)n; rc = trace(scene, q, r, light, depth − 1); return [lc·(1 − refl) + x·refl]. shade rounds each channel (add 0.0)."],
setup:R`BOX = [((0, -101, -3), 100, (0.8, 0.8, 0.8), 0.2), ((0, 0, -3), 1, (1, 0.2, 0.2), 0.3), ((1.5, 0.5, -4), 0.7, (0.2, 0.2, 1), 0)]`,
sol:R`import math

def _dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def _add(a, b, s=1.0):
    return tuple(x + s * y for x, y in zip(a, b))

def _norm(v):
    n = math.sqrt(_dot(v, v))
    return tuple(c / n for c in v)

def _hit(o, d, c, r):
    oc = _add(o, c, -1.0)
    b, k = 2 * _dot(d, oc), _dot(oc, oc) - r * r
    disc = b * b - 4 * k
    if disc < 0:
        return None
    for t in ((-b - math.sqrt(disc)) / 2, (-b + math.sqrt(disc)) / 2):
        if t > 1e-6:
            return t
    return None

def _nearest(scene, o, d):
    best = None
    for s in scene:
        t = _hit(o, d, s[0], s[1])
        if t is not None and (best is None or t < best[0]):
            best = (t, s)
    return best

def trace(scene, o, d, light, depth=3):
    d = _norm(d)
    hit = _nearest(scene, o, d)
    if hit is None:
        return (0.2, 0.3, 0.5)
    t, (c, rad, col, refl) = hit
    p = _add(o, d, t)
    n = tuple((pi - ci) / rad for pi, ci in zip(p, c))
    l = _norm(light)
    q = _add(p, n, 1e-4)
    diffuse = 0.0 if _nearest(scene, q, l) else max(0.0, _dot(n, l))
    local = tuple(ch * (0.1 + 0.9 * diffuse) for ch in col)
    if refl > 0 and depth > 0:
        r = _add(d, n, -2 * _dot(d, n))
        rc = trace(scene, q, r, light, depth - 1)
        return tuple(a * (1 - refl) + b * refl for a, b in zip(local, rc))
    return local

def shade(scene, o, d, light, depth=3):
    return tuple(round(c, 3) + 0.0 for c in trace(scene, o, d, light, depth))`,
why:`With depth 0 the mirror sphere only shows its own dull local colour; with depth 3 it reflects the blue sphere behind the camera. This recursion is Turner Whitted's 1980 algorithm; path tracing generalises it by sending many random rays per hit to capture soft shadows and indirect light.`,
w:["Shade each hit with its colour only, ignoring shadows and reflections.","At each hit: shadow ray for direct light, recursive reflected ray for mirrors, blended by reflectivity, with a depth limit.",["normalise; find nearest hit or return sky","p = o + t·d; n = (p − c)/r","shadow ray from p + 1e-4·n toward the light","local = colour·(0.1 + 0.9·diffuse)","if reflective and depth > 0: recurse on r = d − 2(d·n)n and blend"],"Starting secondary rays exactly at p: floating-point error makes them hit their own sphere (shadow acne, black speckles)."]});

PX("en35",{cons:["direction is non-zero","radius > 0","1 ≤ w, h ≤ 200"],hz:[
"A ray is origin + t·direction. Substituting it into the sphere equation |p − c|² = r² gives a quadratic in t; its discriminant tells you whether the ray misses, grazes or crosses the sphere, and the smallest positive root is the visible hit.",
"Compute a, b and c of the quadratic from the direction and the vector from the centre to the origin. If the discriminant is negative, return None; otherwise try the smaller root, then the larger (for an origin inside the sphere). render loops over pixels, builds each pixel's direction and marks hits.",
"oc = origin − center; a = d·d; b = 2·d·oc; c = oc·oc − r²; disc = b² − 4ac; if disc &lt; 0: None; for t in ((−b − √disc)/2a, (−b + √disc)/2a): if t &gt; 1e-9: return round(t, 3). render: for j, for i: d = (−1 + 2(i + 0.5)/w, 1 − 2(j + 0.5)/h, −1); '#' if hit else '.'."]});
PX("zf26",{cons:["d and n are unit 3-vectors with d·n < 0","eta > 0"],hz:[
"Reflection mirrors the direction about the normal: remove twice the component along the normal. Refraction bends the ray by Snell's law, n1 sin θ1 = n2 sin θ2; going from a denser to a less dense medium at a steep enough angle there is no solution, which is total internal reflection.",
"reflect is one vector formula using d·n. refract computes cos θ_i from the dot product, then k = 1 − eta²(1 − cos²θ_i), which is cos²θ_t; a negative k means total internal reflection. Otherwise combine eta·d with a multiple of n.",
"reflect: k = 2·(d·n); tuple(round(a − k·b, 3) + 0.0). refract: cos_i = −d·n; k = 1 − eta²(1 − cos_i²); if k &lt; 0: None; f = eta·cos_i − √k; tuple(round(eta·a + f·b, 3) + 0.0)."]});

}
