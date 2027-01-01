// Graphics, images and games, in the lesson layout: the opening problem (hook), objectives, level names, common
// mistakes, Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary,
// extra interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Branch Education": { w: "an engineering-education studio known for meticulously researched 3-D animations of how hardware and graphics actually work, from GPUs to image compression.",
    l: [["Branch Education on YouTube", "https://www.youtube.com/@BranchEducation", "animated deep dives into GPUs, graphics, displays and chips"]] },
  "Leo Isikdogan": { w: "an imaging and computer-vision engineer (PhD, former Intel camera-pipeline team) who explains image and video processing concisely.",
    l: [["Leo Isikdogan on YouTube", "https://www.youtube.com/@LeoIsikdogan", "short lessons on image processing, video and deep learning"]] },
  "Freya Holmér": { w: "a game developer and tool maker (creator of Shapes for Unity) whose long-form lectures on game maths, shaders and splines are among the most praised free resources for game developers.",
    l: [["Freya Holmér on YouTube", "https://www.youtube.com/@FreyaHolmer", "full courses: Math for Game Devs, Shaders for Game Devs, splines"], ["acegikmo.com", "https://acegikmo.com/", "her site, with links to her tools and talks"]] },
  "Vittorio Romeo": { w: "a C++ expert, conference speaker and game developer (author of 'Embracing Modern C++ Safely') who explains game-engine fundamentals precisely.",
    l: [["Vittorio Romeo on YouTube", "https://www.youtube.com/@VittorioRomeo1", "C++ and game-development talks and tutorials"]] },
  "Sebastian Lague": { w: "a game developer whose 'Coding Adventure' series builds ray tracers, fluid simulations and procedural worlds from scratch, explaining every step; widely used by graphics learners.",
    l: [["Sebastian Lague on YouTube", "https://www.youtube.com/@SebastianLague", "Coding Adventures in graphics, simulation and algorithms"]] },
  "NVIDIA Developer": { w: "NVIDIA's official developer channel: GTC sessions and CUDA training by the engineers who build the platform.",
    l: [["NVIDIA Developer on YouTube", "https://www.youtube.com/@NVIDIADeveloper", "CUDA courses and GTC talks"], ["CUDA documentation", "https://docs.nvidia.com/cuda/", "the official programming guide and best-practices guide"]] },
  "Socratica": { w: "a long-running educational studio (founded by a mathematician and a physicist) known for clear, carefully scripted lessons on maths, Python and technology.",
    l: [["Socratica on YouTube", "https://www.youtube.com/@Socratica", "maths, programming and technology explainers"]] }
});
{
MORE({id:"gfx.color",
hook:{s:`<p>A designer blends a pure red and a pure green with a 50% gradient in an image editor. The middle comes out a muddy, dark olive instead of a bright yellow. Meanwhile a photo of the same scene, uncompressed, takes 36 MB on disk for a 12-megapixel camera, and your web page shows 30 of them.</p>`,
 q:`What is a pixel really storing, and why does averaging colour numbers give the wrong result?`,
 a:`an image is a grid of numbers per channel, stored gamma-encoded; maths on light (blending, resizing, lighting) must happen in linear space. You'll learn RGB and alpha, image sizes, hex and HSL, sRGB gamma, and the colour models used for screens, print and video.`},
obj:["Describe an image as a grid of pixels with channels and bit depth, and compute its uncompressed size","Convert between hex, RGB and HSL, and composite colours with alpha","Explain sRGB gamma and why blending and lighting should be done in linear light"],
pit:["Averaging sRGB values directly: the result is too dark, because stored values are gamma-encoded. Convert to linear, blend, convert back.","Forgetting the alpha channel in size estimates: RGBA is 4 bytes per pixel, not 3.","Treating colour channels as perceptually equal: green looks much brighter than blue at the same value, so grey conversion uses weights.","Mixing up colour spaces: the same numbers mean different colours in sRGB, Display P3 or CMYK."],
mcq:[["How many bytes does an uncompressed 1920×1080 RGBA image with 8 bits per channel take?",["2,073,600","6,220,800","8,294,400","16,588,800"],2,"1920 × 1080 = 2,073,600 pixels × 4 channels × 1 byte = 8,294,400 bytes, about 8.3 MB. That's why images are compressed."],
 ["Why does a 50/50 blend of sRGB red and green look too dark?",["Red and green are opposite colours and cancel each other out","The stored numbers aren't proportional to the amount of light","Most screens can't show bright yellow, only a darker one"],1,"sRGB values are gamma-encoded, so averaging the stored numbers isn't averaging the light: the value 128 is only about 22% of full brightness. Convert to linear light (roughly value^2.2), average, then encode again to get the bright yellow you expect."],
 ["Which colour model is best for a colour picker where users choose \"the same blue, but lighter\"?",["RGB","HSL","CMYK","YCbCr"],1,"HSL separates hue, saturation and lightness, so \"lighter\" is one slider. RGB mixes them; CMYK is for print inks; YCbCr is for video compression."],
 {k:"out",q:"What does this print?",code:R`def hex_to_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def rgb_to_hex(rgb):
    return "#" + "".join(f"{v:02x}" for v in rgb)

print(hex_to_rgb("#FF8000"), rgb_to_hex((0, 128, 255)))`,a:"(255, 128, 0) #0080ff",why:"Each pair of hex digits is one channel from 00 to ff (0–255). <code>f\"{v:02x}\"</code> writes a value back as two lowercase hex digits."},
 {k:"out",q:"What does this print? (Averaging red and green, naively and in linear light.)",code:R`def to_linear(c):
    return (c / 255) ** 2.2

def to_srgb(x):
    return round(255 * x ** (1 / 2.2))

naive = (255 + 0) // 2
correct = to_srgb((to_linear(255) + to_linear(0)) / 2)
print(naive, correct)`,a:"127 186",why:"The naive average of the stored values is 127, which encodes only about 22% of the light. Averaging the light itself (half of full brightness) and re-encoding gives 186, the bright channel value a real 50% mix produces."},
 {k:"val",q:"What value does <code>over</code> return for the red channel? (Alpha compositing: 25% red over blue.)",code:R`def over(fg, alpha, bg):
    return tuple(round(alpha * f + (1 - alpha) * b) for f, b in zip(fg, bg))

result = over((255, 0, 0), 0.25, (0, 0, 255))
red = result[0]`,a:"64",ev:"red",why:"0.25 × 255 + 0.75 × 0 = 63.75, rounded to 64. Blue becomes 0.75 × 255 ≈ 191. The 'over' operator weights foreground by alpha and background by 1 − alpha."},
 {k:"pick",q:"This converts RGB to grey. Which line gives a perceptually wrong result?",code:R`def grey(rgb):
    r, g, b = rgb
    return round((r + g + b) / 3)

print(grey((0, 255, 0)), grey((0, 0, 255)))`,o:["line 1","line 2","line 3","line 5"],a:2,why:"A plain average makes pure green and pure blue the same grey (85), but green looks far brighter. Use luma weights: <code>0.299 R + 0.587 G + 0.114 B</code> (Rec. 601), giving 150 and 29."}],
sum:`<p>A digital image is a grid of <b>pixels</b>; each pixel stores one number per <b>channel</b> (RGB, plus alpha for transparency), usually 8 bits each, so uncompressed size is width × height × channels × bytes per channel. Colours are written as hex (<code>#ff8800</code>), RGB tuples or more intuitive models like <b>HSL</b>; <b>alpha compositing</b> mixes a foreground over a background by its opacity.</p><p>Stored values are <b>gamma-encoded</b> (sRGB) to spend bits where our eyes are sensitive. Anything that does maths on light (blending, resizing, lighting, antialiasing) should convert to <b>linear</b> values first, then encode again. Different jobs use different spaces: sRGB and Display P3 for screens, CMYK for print, YCbCr for video, and perceptual spaces like OKLCH for even colour steps.</p>`,
gl:[["pixel","One cell of an image grid, holding a value per channel."],["channel","One component of a colour, e.g. red, green, blue or alpha."],["bit depth","Bits per channel; 8 bits gives 256 levels, 10 bits 1024."],["alpha","Opacity: 0 is fully transparent, 1 (or 255) fully opaque."],["gamma encoding","Storing values on a curve (roughly value^(1/2.2)) so more codes go to dark tones."],["linear light","Values proportional to physical light intensity; the right space for blending and lighting."],["HSL","Hue, saturation, lightness: a cylinder-shaped model convenient for picking colours."],["luma","Weighted brightness of a colour, used for greyscale and video."]],
q:[{q:"How would you convert an image to greyscale, and why not just average the channels?",a:`<p>Use a weighted sum that matches how bright each primary looks: <code>Y = 0.299 R + 0.587 G + 0.114 B</code> (Rec. 601) or 0.2126/0.7152/0.0722 (Rec. 709, for linear sRGB). Our eyes are most sensitive to green and least to blue, so a plain average makes blue areas look too light. For best accuracy, convert to linear light first, weight, then re-encode.</p>`},
 {q:"What's the difference between sRGB and Display P3?",a:`<p>They're colour spaces with different <b>gamuts</b>: the range of colours they can represent. Display P3 has the same white point and similar gamma to sRGB but more saturated red and green primaries, covering about 25% more colours. The same numbers mean different colours in each, so images carry a colour profile and browsers/OSes convert between them. Wide-gamut screens (phones, recent laptops) can show P3; CSS supports it with <code>color(display-p3 ...)</code>.</p>`}],
exr:"xi15",
vbest:{y:"06OHflWNCOE",t:"Digital Images - Computerphile",c:"Computerphile",m:"8:16"},
vmore:[["Computer Color is Broken (minutephysics, video)","https://www.youtube.com/watch?v=LKnqECcg6Gw","why blending must happen in linear light"],["Capturing Digital Images (The Bayer Filter), Computerphile (video)","https://www.youtube.com/watch?v=LWxu4rkZBLw","how a camera sensor records colour"]]});

MORE({id:"gfx.jpeg",
hook:{s:`<p>A 12-megapixel photo is 36 MB of raw pixels, yet the JPEG your phone saves is about 3 MB and looks the same. Then you save a screenshot of some code as JPEG and the letters get fuzzy halos, while the PNG of the same screenshot is crisp and, surprisingly, smaller.</p>`,
 q:`What does JPEG throw away that photos don't miss, and why does the same trick fail on text?`,
 a:`lossy codecs move pixels into a frequency representation (the DCT), keep the smooth low frequencies and quantise away fine detail, especially in colour; lossless codecs like PNG predict and pack bytes exactly. You'll learn the JPEG pipeline step by step, and how to choose between JPEG, PNG, WebP and AVIF.`},
obj:["Distinguish lossless (PNG) from lossy (JPEG, WebP, AVIF) compression and pick a format for a given image","Walk through the JPEG pipeline: YCbCr, chroma subsampling, 8×8 DCT, quantisation, zigzag and entropy coding","Explain artefacts (ringing, blocking) and why sharp edges and text compress badly with DCT codecs"],
pit:["Saving screenshots, logos and text as JPEG: sharp edges need high frequencies, which quantisation removes, so you get ringing and a bigger file than PNG.","Editing and saving a JPEG again and again: each save quantises anew, and the loss can add up (generation loss).","Thinking the DCT itself loses information: it's reversible; the loss happens in quantisation (and chroma subsampling).","Serving one huge image to every device: use responsive sizes, modern formats with fallbacks, and lazy loading."],
mcq:[["Which step of JPEG actually throws information away?",["The conversion from RGB to YCbCr","The discrete cosine transform of each block","The quantisation of the coefficients","The Huffman coding at the end"],2,"Quantisation divides the coefficients and rounds them, which can't be undone. Storing colour at a lower resolution (chroma subsampling) loses information too. The colour conversion and the DCT are reversible, apart from tiny rounding errors, and Huffman coding is lossless."],
 ["Why does JPEG store colour (Cb, Cr) at lower resolution than brightness (Y)?",["Colour values are larger numbers, so they need more space each","Eyes see fine detail in brightness far better than in colour","Colour can be calculated back exactly from the brightness"],1,"4:2:0 subsampling keeps one Cb and one Cr value for each block of 2×2 pixels. That halves the data before any other compression, with little visible difference in photos. The lost colour detail can't be calculated back."],
 ["Best format for an app icon with transparency and flat colours?",["JPEG at quality 100, which keeps every pixel as it is","PNG, which compresses without loss and has an alpha channel","GIF, which stores a degree of transparency for each pixel"],1,"Flat colours and hard edges compress very well without loss. JPEG has no alpha channel and loses a little even at quality 100; in a GIF a pixel is either fully transparent or not at all. Lossless WebP works too, and so does SVG if the icon is a vector drawing. For photos, use lossy AVIF or WebP with a JPEG fallback."],
 {k:"out",q:"What does this print? (A 1-D DCT of 4 values.)",code:R`import math

def dct(xs):
    n = len(xs)
    out = []
    for k in range(n):
        c = math.sqrt(1 / n) if k == 0 else math.sqrt(2 / n)
        s = sum(x * math.cos(math.pi * (2 * i + 1) * k / (2 * n)) for i, x in enumerate(xs))
        out.append(round(c * s, 1) + 0.0)
    return out

print(dct([10, 10, 10, 10]), dct([10, 10, 20, 20])[:2])`,a:"[20.0, 0.0, 0.0, 0.0] [30.0, -9.2]",why:"A flat block has all its energy in the first (DC) coefficient; every higher frequency is 0. A step from 10 to 20 adds energy to the low frequencies. Smooth photos look like the first case, which is why most high-frequency coefficients quantise to zero."},
 {k:"out",q:"What does this print? (Quantising DCT coefficients.)",code:R`coeffs = [312.0, -24.5, 9.8, -4.1, 2.2, -1.3, 0.6, 0.2]
table  = [16, 11, 10, 16, 24, 40, 51, 61]   # bigger steps for higher frequencies

q = [round(c / t) for c, t in zip(coeffs, table)]
print(q, sum(1 for v in q if v == 0))`,a:"[20, -2, 1, 0, 0, 0, 0, 0] 5",why:"Each coefficient is divided by its step and rounded. High frequencies have small values and big steps, so they become 0. Long runs of zeros are exactly what the zigzag order and run-length coding then pack into very few bits."},
 {k:"val",q:"After 4:2:0 subsampling, how many samples does a 4×4 pixel region store in total (Y + Cb + Cr)?",code:R`w, h = 4, 4
y_samples = w * h
cb_samples = (w // 2) * (h // 2)
cr_samples = (w // 2) * (h // 2)
total = y_samples + cb_samples + cr_samples`,a:"24",ev:"total",why:"16 luma samples plus 4 for each chroma channel: 24 instead of 48, so half the data is gone before the DCT even runs."},
 {k:"pick",q:"Which image is the worst fit for JPEG?",code:R`A: a holiday photo of a beach at sunset
B: a screenshot of a code editor with small text
C: a product photo on a soft gradient background
D: a scanned oil painting`,o:["A","B","C","D"],a:1,why:"Text and UI have hard edges and flat areas: high-frequency content that quantisation smears into ringing. PNG (or lossless WebP) keeps it crisp and is often smaller. The others are natural images JPEG handles well."}],
sum:`<p><b>Lossless</b> formats (PNG, lossless WebP) reproduce every pixel: they predict each pixel from its neighbours (filters) and pack the residuals with DEFLATE. They suit text, UI, logos and anything with hard edges. <b>Lossy</b> formats (JPEG, WebP, AVIF) exploit human vision to discard what we barely notice.</p><p>JPEG's pipeline: convert to <b>YCbCr</b>, <b>subsample colour</b> (4:2:0), split into 8×8 blocks, apply the <b>DCT</b> to get frequency coefficients, <b>quantise</b> (divide and round, harder for high frequencies; the lossy step), read in <b>zigzag</b> order so zeros cluster, then run-length and Huffman code. Artefacts appear where high frequencies matter (ringing around edges, blocking at low quality). AVIF and WebP compress better; serve them with fallbacks and responsive sizes.</p>`,
gl:[["lossless compression","Compression that restores the exact original data (PNG, ZIP)."],["lossy compression","Compression that discards information the viewer is unlikely to notice (JPEG, AVIF)."],["YCbCr","A colour space splitting brightness (Y) from colour differences (Cb, Cr)."],["chroma subsampling","Storing colour at lower resolution than brightness, e.g. 4:2:0."],["DCT","Discrete cosine transform: rewrites a block of pixels as a sum of cosine patterns of increasing frequency."],["quantisation","Dividing coefficients by step sizes and rounding: the lossy step of JPEG."],["zigzag order","Reading an 8×8 coefficient block from low to high frequency so zeros group at the end."],["ringing","Ripple artefacts near sharp edges caused by discarding high frequencies."]],
q:[{q:"Walk me through how JPEG compresses an image.",a:`<p>Convert RGB to YCbCr; subsample Cb and Cr (usually 4:2:0); split each channel into 8×8 blocks and shift values to centre on zero; apply the 2-D DCT so each block becomes 64 frequency coefficients; divide each by a quantisation table entry (scaled by the quality setting) and round, which zeros most high frequencies; read coefficients in zigzag order; run-length encode zeros and Huffman-code the result. Decoding reverses each step; only quantisation and subsampling lose information.</p>`},
 {q:"How would you serve images efficiently on a website?",a:`<p>Pick the format by content (AVIF/WebP for photos with JPEG fallback via <code>&lt;picture&gt;</code>; PNG/WebP lossless or SVG for graphics), serve responsive sizes with <code>srcset</code>/<code>sizes</code> so phones don't download desktop images, set width and height to avoid layout shift, lazy-load below-the-fold images, compress at a sensible quality (e.g. AVIF ~50–60), and cache them on a CDN with long cache lifetimes and content-hashed URLs.</p>`}],
exr:"xi16",
vbest:{y:"0me3guauqOU",t:"The Unreasonable Effectiveness of JPEG: A Signal Processing Approach",c:"Reducible",m:"34:48"},
vmore:[["JPEG DCT, Discrete Cosine Transform (Computerphile, video)","https://www.youtube.com/watch?v=Q2aEzeMDHMA","Mike Pound on the DCT step"],["Choose the right image format (web.dev)","https://web.dev/articles/choose-the-right-image-format","practical guidance for the web"]]});

MORE({id:"gfx.video",
hook:{s:`<p>Raw 1080p video at 30 frames per second, with 12 bits per pixel, is about 750 megabits every second; a 2-hour film would be 670 GB. Netflix streams the same film at around 5 Mbps, and when your train enters a tunnel the picture goes blurry for a few seconds instead of stopping.</p>`,
 q:`How can video shrink about 150 times, and how does the player adapt when bandwidth drops?`,
 a:`codecs compress each frame like an image and, far more importantly, predict frames from their neighbours using motion vectors; streaming cuts the video into short segments at several bitrates and lets the player switch. You'll learn I/P/B frames and GOPs, codecs and containers, bitrate maths, and adaptive streaming with HLS and DASH.`},
obj:["Explain intra-frame and inter-frame compression: I, P and B frames, motion vectors, residuals and GOPs","Compute raw bitrates, file sizes and compression ratios, and compare codecs (H.264, HEVC, VP9, AV1)","Describe adaptive bitrate streaming (HLS/DASH): segments, a bitrate ladder and how players choose"],
pit:["Confusing codecs with containers: H.264 and AV1 are codecs; MP4, MKV and WebM are containers that hold the streams.","Forgetting that seeking must start from a keyframe: long GOPs compress better but make seeking and channel switching slower.","Mixing megabits and megabytes: 8 Mbps is 1 MB per second.","Choosing quality from bandwidth alone: players also watch the buffer, or they stall when bandwidth dips."],
mcq:[["What does a P-frame contain?",["A complete image, compressed on its own like a photo","Motion vectors into an earlier frame, plus small corrections","Motion vectors into an earlier and a later frame, plus corrections"],1,"P (predicted) frames describe how blocks moved from a previous reference frame and what small corrections are needed. B frames can also use future frames. I frames are complete images."],
 ["A film has a complete picture only every 10 seconds, at 30 frames a second. You jump to a place 9 seconds after one. What does the player have to do?",["Show the frame at once, because each one is stored on its own","Decode about 270 frames that you never see, then show yours","Fetch the file from the start and decode everything up to there"],1,"Only the I-frame is complete, and each later frame says what has changed since the ones before it. So the player starts at the last I-frame and works through everything in between. With an I-frame every 2 seconds it would be 60 frames at most, but the file would be bigger."],
 ["In adaptive bitrate streaming (HLS/DASH), what does the player switch between?",["Several servers that send the same file at different speeds","Short segments of the video at several quality levels","Streaming the video and downloading the complete file first"],1,"The video is pre-encoded at, say, 240p to 4K, each cut into segments of 2–6 s. For each segment the player picks a level based on measured throughput and how full its buffer is."],
 {k:"out",q:"What does this print?",code:R`def raw_mbps(w, h, fps, bits_per_pixel=12):
    return w * h * fps * bits_per_pixel / 1e6

raw = raw_mbps(1920, 1080, 30)
encoded = 5.0
print(round(raw, 1), round(raw / encoded))`,a:"746.5 149",why:"1080p at 30 fps with 4:2:0 sampling (12 bits per pixel) is about 746 Mbps raw. A 5 Mbps stream is roughly 149 times smaller, mostly thanks to motion prediction between frames."},
 {k:"out",q:"What does this print? (Which frames must be decoded to show frame 4?)",code:R`gop = "IBBPBBP"
def refs(i):
    if gop[i] == "I": return []
    prev = max(j for j in range(i) if gop[j] in "IP")
    if gop[i] == "P": return [prev]
    return [prev, min(j for j in range(i + 1, len(gop)) if gop[j] in "IP")]
need, todo = set(), [4]
while todo:
    i = todo.pop()
    if i not in need:
        need.add(i); todo += refs(i)
print(sorted(need))`,a:"[0, 3, 4, 6]",why:"Frame 4 is a B frame using P3 (before) and P6 (after); P6 needs P3; P3 needs I0. Decoders therefore decode frames out of display order, which is why B-frames add latency."},
 {k:"val",q:"How many megabytes does a 10-minute stream at 5 Mbps use?",code:R`mbps = 5
seconds = 10 * 60
megabytes = mbps * seconds / 8`,a:["375","375.0"],ev:"megabytes",why:"5 megabits per second × 600 s = 3000 megabits, divided by 8 bits per byte = 375 MB."},
 {k:"pick",q:"A player measures 4 Mbps but its buffer holds only 2 seconds. Which rung of the ladder is the safest choice for the next segment?",code:R`ladder = {"480p": 1.2, "720p": 2.8, "1080p": 5.0}   # Mbps
measured = 4.0
buffer_seconds = 2
# options: 480p, 720p, 1080p`,o:["480p","720p","1080p"],a:1,why:"1080p needs more than the measured bandwidth, so it would drain the buffer. With a low buffer, players apply a safety margin (e.g. 60–70% of throughput ≈ 2.4–2.8 Mbps), which points to 720p; as the buffer grows they can step up."}],
sum:`<p>Video codecs combine <b>intra-frame</b> compression (each frame like a JPEG) with <b>inter-frame</b> prediction: <b>I-frames</b> are complete, <b>P-frames</b> predict from earlier frames with <b>motion vectors</b> plus a residual, and <b>B-frames</b> use earlier and later frames. A <b>GOP</b> starts at an I-frame; seeking jumps to keyframes. Codecs (H.264, HEVC, VP9, AV1) differ in efficiency, licensing and hardware support; containers (MP4, WebM) package the streams.</p><p>Bitrate maths matters: raw 1080p30 is ~750 Mbps, a good stream ~5 Mbps; MB = Mbps × seconds / 8. Streaming uses <b>adaptive bitrate</b> (HLS, DASH): a ladder of encodings cut into short segments, with the player choosing each segment's quality from throughput and buffer level. Low-latency live streaming shortens segments or uses WebRTC.</p>`,
gl:[["codec","The algorithm that encodes and decodes video, e.g. H.264, AV1."],["container","A file format holding video, audio and subtitle streams, e.g. MP4, WebM."],["I-frame","A keyframe coded on its own, without reference to other frames."],["P-frame / B-frame","Frames predicted from earlier (P) or earlier and later (B) frames."],["motion vector","An offset saying where a block came from in the reference frame."],["GOP","Group of pictures: the frames from one I-frame up to the next."],["bitrate ladder","The set of resolutions and bitrates a video is encoded at for adaptive streaming."],["HLS / DASH","HTTP-based adaptive streaming protocols that serve video as segments plus a playlist."]],
q:[{q:"Eight cameras film a shop day and night in 1080p, and you have to keep 30 days. How much disk space do you need?",a:R`<p>About 5 TB. What counts is the bitrate, not the number of pixels. A camera on the wall sees nearly the same picture all day, so I assume 2 Mbit/s, less than a film needs.</p>
<p>2 Mbit/s are 0.25 MB per second. A day has 86,400 seconds, so one camera makes 21.6 GB a day. Eight cameras for 30 days are 240 such days, so 5,184 GB. I'd buy 8 TB, because busy days need more. And I'd test one camera for a week before I trust my guess.</p>
<p>If that's too much, I can save in several places:</p>
<ul>
<li>15 frames a second instead of 30. That's enough to see what happened.</li>
<li>A newer codec such as HEVC, if the cameras have it built in.</li>
<li>Record only when something moves. That can save the most, but if the camera starts too late, the important second is missing.</li>
</ul>`,f:[["At night nobody is there, but the files get bigger. How can that be?","Because of the noise. In the dark, the camera makes the picture brighter, and with it the grain, which is different in every frame. No earlier frame can predict it, so the codec stores it again and again. A lamp helps, also an infrared one. So does a filter that smooths the picture before it's compressed, or an upper limit for the bitrate."],["The police want to recognise a face, but it's only a blur. Would a higher bitrate have helped?","Only a little. 1080p has to cover the whole shop, so a face at the far end is perhaps 20 pixels wide. More bits don't add pixels. One camera close to the door, where everybody walks past, helps more than doubling the bitrate everywhere. And it can't be repaired afterwards: what isn't in the picture is gone."]]},
 {q:"Why is AV1 replacing H.264, and why hasn't it already?",a:`<p>AV1 gives roughly 30–50% smaller files than H.264 at the same quality and is royalty-free. But encoding is much slower and more expensive, and decoding needs either hardware support (only in recent phones, GPUs and TVs) or CPU power that drains batteries. So services encode popular content in AV1 for capable devices and keep H.264 as the universal fallback.</p>`}],
exr:"xi17",
vbest:{y:"QoZ8pccsYo4",t:"How Video Compression Works",c:"Leo Isikdogan",m:"4:44"},
vmore:[["Compression (Computerphile, video)","https://www.youtube.com/watch?v=Lto-ajuqW3w","the basic ideas of compression"],["HTTP Live Streaming (Apple developer docs)","https://developer.apple.com/streaming/","how HLS manifests, segments and bitrate ladders work"]]});

MORE({id:"gfx.pipeline",
hook:{s:`<p>A modern game draws a city with 10 million triangles, lit, textured and shadowed, 60 times a second: a new image every 16.7 milliseconds. Your CPU couldn't even loop over the pixels of a 4K screen that fast in Python. The GPU does it by running the same small steps on huge numbers of vertices and pixels at once.</p>`,
 q:`What are the steps that turn a list of triangles into the pixels on your screen?`,
 a:`the rasterisation pipeline transforms vertices with matrices, works out which pixels each triangle covers, shades each of those pixels, and keeps only the nearest with a depth buffer. You'll learn each stage, coordinate spaces, the z-buffer, and why draw calls are expensive.`},
obj:["Describe the stages of the rasterisation pipeline from vertex buffers to the framebuffer","Explain coordinate spaces (model, world, view, clip, screen) and perspective projection","Explain rasterisation with edge functions, depth testing with a z-buffer, and why draw calls and overdraw cost time"],
pit:["Thinking the GPU draws objects in the order you'd expect to see them: without a depth buffer, whatever is drawn last wins.","Forgetting the perspective divide: dividing by depth (w) is what makes distant things smaller.","Issuing thousands of tiny draw calls: the CPU-side overhead per call, not the triangles, becomes the bottleneck; batch and instance.","Confusing vertex and fragment work: per-vertex maths runs once per corner, per-fragment maths once per covered pixel."],
mcq:[["Put these in pipeline order: rasterisation, vertex shader, fragment shader, depth test.",["vertex shader → rasterisation → fragment shader → depth test","rasterisation → vertex shader → depth test → fragment shader","fragment shader → vertex shader → rasterisation → depth test"],0,"Vertices are transformed first; rasterisation finds the covered pixels and interpolates attributes; the fragment shader colours each; the depth test (often done early, as an optimisation) keeps the nearest."],
 ["What does the z-buffer (depth buffer) store?",["For each pixel, the colours of all the surfaces behind it","For each pixel, the depth of the nearest surface so far","For each triangle, the distance from its centre to the camera"],1,"When a new fragment arrives, its depth is compared with the stored one; it's kept only if it's nearer. This hides occluded surfaces regardless of the drawing order. One distance per triangle wouldn't be enough: two triangles can cross each other."],
 ["Why do engines batch objects and use instancing?",["Each triangle is drawn only once, so the GPU has less to shade","Each draw call costs CPU time, so a few big ones are faster","A GPU can only hold a few objects in its memory at a time"],1,"A thousand trees drawn in one instanced call can be far faster than a thousand separate calls, even though the GPU processes the same triangles."],
 {k:"out",q:"What does this print? (Perspective projection.)",code:R`def project(point, f=100, width=640, height=480):
    x, y, z = point            # camera looks down -z
    if z >= 0:
        return None
    return (round(width / 2 + f * x / -z), round(height / 2 - f * y / -z))

print(project((1, 1, -2)), project((1, 1, -4)), project((0, 0, 5)))`,a:"(370, 190) (345, 215) None",why:"Dividing by depth makes the same point land closer to the centre when it is twice as far away: perspective. Points behind the camera (z ≥ 0) can't be projected and are clipped."},
 {k:"out",q:"What does this print? (A tiny z-buffer.)",code:R`frags = [(0, 0, 5.0, "R"), (1, 0, 2.0, "R"), (1, 0, 1.0, "B"), (0, 0, 9.0, "B")]
W, H = 2, 1
depth = [[float("inf")] * W for _ in range(H)]
color = [["."] * W for _ in range(H)]
for x, y, d, c in frags:
    if d < depth[y][x]:
        depth[y][x], color[y][x] = d, c
print("".join(color[0]))`,a:"RB",why:"Pixel (0,0): R at depth 5 beats B at depth 9, which arrives later but is farther. Pixel (1,0): B at depth 1 replaces R at depth 2. Order of drawing doesn't matter; depth does."},
 {k:"val",q:"Edge functions: how many of the three edge values are negative for the point <code>p</code>? (All same sign means inside.)",code:R`def edge(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])

a, b, c = (0, 0), (4, 0), (0, 4)
p = (3.5, 3.5)
vals = [edge(a, b, p), edge(b, c, p), edge(c, a, p)]
negatives = sum(v < 0 for v in vals)`,a:"1",ev:"negatives",why:"The values are 14, −12 and 14: mixed signs, so (3.5, 3.5) lies outside the triangle (beyond the hypotenuse). Rasterisers evaluate these three linear functions for every pixel centre in the triangle's bounding box."},
 {k:"pick",q:"In which stage is this code most naturally run?",code:R`# for one corner of a triangle:
clip_pos = projection @ view @ model @ (x, y, z, 1)
out_normal = normal_matrix @ normal
out_uv = uv`,o:["vertex shader","rasteriser","fragment shader","depth test"],a:0,why:"Transforming a vertex position by the model-view-projection matrices and passing normals and UVs on is the job of the vertex shader. The rasteriser then interpolates those outputs for each pixel."}],
sum:`<p>Real-time graphics draw <b>triangle meshes</b> with the <b>rasterisation pipeline</b>: the application submits vertex buffers in draw calls; the <b>vertex shader</b> transforms each vertex from model to world to view to <b>clip space</b> with a model-view-projection matrix; triangles are clipped, divided by w (<b>perspective divide</b>) and mapped to the viewport; the <b>rasteriser</b> finds covered pixels and interpolates attributes; the <b>fragment shader</b> computes each pixel's colour; the <b>depth test</b> keeps the nearest surface; blending writes to the framebuffer.</p><p>Performance comes from parallelism and from avoiding waste: fewer draw calls (batching, instancing), culling what's off-screen or hidden, level of detail, and limiting overdraw. Modern APIs (Vulkan, Direct3D 12, Metal, WebGPU) give engines explicit control over this pipeline.</p>`,
gl:[["mesh","A 3-D model made of vertices joined into triangles."],["vertex shader","A GPU program run once per vertex, mainly to transform positions."],["rasterisation","Working out which pixels a triangle covers and interpolating vertex data across it."],["fragment","A candidate pixel produced by rasterisation, before depth testing and blending."],["clip space","The coordinate space after projection, before the perspective divide."],["z-buffer","A per-pixel store of the nearest depth so far, used to hide occluded surfaces."],["draw call","One command from the CPU telling the GPU to draw a batch of geometry."],["overdraw","Shading the same pixel several times because of overlapping surfaces."]],
q:[{q:"What happens between calling draw() and seeing pixels?",a:R`<p>The call only puts a command into a queue. The graphics card does the work later, in this order:</p>
<ol>
<li>The vertex shader works out where each corner lies in the view of the camera (model, view and projection matrix).</li>
<li>Three corners make a triangle. What lies outside the view is cut off. After the division by the distance, triangles that turn their back to us are left out.</li>
<li>The rasteriser finds the pixels inside each triangle, and for each pixel it mixes the values of the three corners.</li>
<li>The fragment shader works out the colour of these pixels, from textures and light.</li>
<li>The depth test keeps the nearest surface. Often it already runs before the fragment shader. See-through things are mixed with what's behind them (blending).</li>
</ol>
<p>At the end, effects such as a glow go over the whole picture, and it waits in the swap chain for the next refresh.</p>`},
 {q:"An explosion adds only 200 triangles to your game, but the frame rate drops from 60 to 20. Why?",a:R`<p>Because of the pixels, not the triangles. The smoke is made of 100 flat pictures, two triangles each. If the camera stands close, each of them covers the whole screen. In Full HD, that's 100 times 2 million, so about 200 million pixels to colour, for one single frame.</p>
<p>And the z-buffer can't help. With solid things, the card can skip what is hidden. But smoke is see-through, so each layer has to be coloured and mixed with what's behind it. Painting the same pixel again and again is called overdraw.</p>
<p>First I'd make sure: I lower the resolution. If the game gets fast again, it's the pixels. Then I'd try:</p>
<ul>
<li>fewer pictures, each with thicker smoke</li>
<li>a very simple shader for them</li>
<li>all the smoke at half the width and height, laid over the finished scene. That's a quarter of the pixels, and smoke is soft, so hardly anybody notices.</li>
</ul>`,f:[["The same explosion at the other end of the street costs nearly nothing. Why?","Because each picture covers only a few hundred pixels there. The triangles are the same 200, but they were never the problem. That's why such a fault is easy to miss: it only shows when a player stands in the middle of the smoke. So I test it with the camera right inside."],["You draw the smoke at half the width and height. Where can a player still see that?","At hard edges, where the smoke meets a pole or a person. There, one coarse pixel covers four fine ones, and some of these belong to the pole and some to the air behind it. So you see stairs, or a bright line around the pole. Some engines repair that: they work out only these edge pixels again, in full size."]]}],
exr:"xi18",
vbest:{y:"C8YtdC8mxTU",t:"How do Video Game Graphics Work?",c:"Branch Education",m:"21:00"},
vmore:[["How do Graphics Cards Work? Exploring GPU Architecture (video)","https://www.youtube.com/watch?v=h9Z4oGN89MU","the hardware that runs the pipeline"],["How does Ray Tracing Work in Video Games and Movies? (video)","https://www.youtube.com/watch?v=iOlehM5kNSk","the same team on the alternative to rasterisation"],["LearnOpenGL","https://learnopengl.com/","a free, hands-on tutorial through the whole pipeline"]]});

MORE({id:"gfx.shaders",
hook:{s:`<p>A 4K frame has 8.3 million pixels. At 60 frames per second, a lighting calculation for each pixel runs half a billion times per second. Nobody writes a loop over the pixels: you write one small function that says "given this pixel's position, normal and texture coordinate, what colour is it?", and the GPU runs it on thousands of pixels at once.</p>`,
 q:`What does it mean to write a function that runs once per pixel, and how does it decide light and shade?`,
 a:`shaders are small programs the GPU runs per vertex or per pixel; inputs come from uniforms, interpolated varyings and textures. You'll learn vertex, fragment and compute shaders, the Lambert and Phong lighting models, normal mapping and toon shading, and what makes shaders fast or slow.`},
obj:["Explain vertex, fragment and compute shaders, and their inputs: uniforms, attributes, varyings and textures","Implement diffuse (Lambert) and specular (Phong / Blinn-Phong) lighting with dot products","Use shader helpers (clamp, mix, smoothstep) for effects like toon shading, and explain normal mapping and performance pitfalls"],
pit:["Forgetting to normalise vectors: interpolated normals aren't unit length, and lighting comes out too bright or dark.","Letting the diffuse term go negative for surfaces facing away from the light: clamp with max(0, n·l).","Heavy branching on per-pixel data: neighbouring pixels run in lockstep, so divergent branches execute both sides.","Thinking a shader can see neighbouring pixels' results: each invocation is independent (except via textures or compute-shader shared memory)."],
mcq:[["Which shader runs once for every covered pixel?",["The vertex shader","The fragment shader","The compute shader"],1,"Fragment shaders, also called pixel shaders, run for each fragment that rasterisation produces. Vertex shaders run once per vertex; compute shaders run over whatever grid you dispatch."],
 ["A <b>uniform</b> is…",["A value that stays the same during a whole draw call","A value that's interpolated across the triangle for each pixel","A value that's stored separately for each vertex of the mesh"],0,"Uniforms are constant per draw call, for example the direction of the light or the time. Attributes come per vertex; varyings are outputs of the vertex shader, interpolated for each fragment."],
 ["What does <b>normal mapping</b> do?",["It adds small triangles, so a flat surface gets real bumps","It stores a normal per pixel, so a flat surface looks bumpy","It bakes fixed shadows into the texture, so bumps look real"],1,"Lighting depends on the normal, so changing it per pixel makes bricks or skin pores catch the light, even when the light moves. It costs a texture lookup instead of millions of triangles. The surface itself stays flat."],
 {k:"out",q:"What does this print? (Lambert diffuse lighting.)",code:R`import math

def norm(v):
    l = math.sqrt(sum(c * c for c in v))
    return tuple(c / l for c in v)

def lambert(normal, light):
    n, l = norm(normal), norm(light)
    return round(max(0.0, sum(a * b for a, b in zip(n, l))), 3)

print(lambert((0, 0, 1), (0, 0, 1)), lambert((0, 0, 1), (1, 0, 1)), lambert((0, 0, 1), (0, 0, -1)))`,a:"1.0 0.707 0.0",why:"Diffuse brightness is the cosine of the angle between the normal and the light direction: head-on gives 1, 45° gives about 0.707, and light from behind is clamped to 0 instead of going negative."},
 {k:"out",q:"What does this print? (Toon shading quantises light into bands.)",code:R`import math

def toon(n_dot_l, bands=3):
    v = max(0.0, min(1.0, n_dot_l))
    return round(math.ceil(v * bands) / bands, 2)

print([toon(v) for v in (-0.2, 0.1, 0.4, 0.7, 1.0)])`,a:"[0.0, 0.33, 0.67, 1.0, 1.0]",why:"Clamping keeps the value in [0, 1]; multiplying by the number of bands, rounding up and dividing back snaps smooth lighting into flat steps, the cartoon look."},
 {k:"val",q:"What does <code>smoothstep(0, 1, 0.25)</code> return (to 4 decimals)?",code:R`def clamp(x, lo, hi):
    return max(lo, min(hi, x))

def smoothstep(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0), 0.0, 1.0)
    return round(t * t * (3 - 2 * t), 4)

answer = smoothstep(0, 1, 0.25)`,a:"0.1562",ev:"answer",why:"t = 0.25, so t²(3 − 2t) = 0.0625 × 2.5 = 0.15625, rounded to 0.1562 (round-half-to-even on the float). smoothstep eases in and out, so it's used for soft edges and fades."},
 {k:"pick",q:"This fragment-shader-style function makes the back of the sphere glow strangely. Which line is the bug?",code:R`def shade(n, l, base, ambient=0.1):
    ndl = n[0] * l[0] + n[1] * l[1] + n[2] * l[2]
    diffuse = ndl
    return tuple(round(c * (ambient + diffuse)) for c in base)`,o:["line 1","line 2","line 3","line 4"],a:2,why:"For surfaces facing away from the light, n·l is negative, which subtracts light (and can go below ambient or negative). Use <code>diffuse = max(0.0, ndl)</code>."}],
sum:`<p>Shaders are small programs run in parallel on the GPU. <b>Vertex shaders</b> run per vertex (positions, normals, skinning); <b>fragment shaders</b> run per pixel (texturing, lighting, effects); <b>compute shaders</b> do general parallel work. Inputs are <b>uniforms</b> (constant per draw), <b>attributes</b> (per vertex), <b>varyings</b> (interpolated vertex outputs) and <b>textures</b>. Languages: GLSL, HLSL, WGSL, Metal.</p><p>Classic lighting is dot products: <b>Lambert diffuse</b> = max(0, n·l); <b>Phong specular</b> = max(0, r·v)^shininess with r the reflected light direction (Blinn-Phong uses the half vector). Normalise vectors, clamp results, and build effects from helpers like clamp, mix and smoothstep. Normal maps add detail cheaply; physically based rendering (PBR) is today's standard. Keep shaders fast: avoid divergent branches and dependent texture reads.</p>`,
gl:[["shader","A small program run on the GPU for each vertex, pixel or compute item."],["fragment shader","The per-pixel program that computes a fragment's colour."],["uniform","A shader input that is constant for a whole draw call."],["varying","A vertex-shader output interpolated across the triangle for each fragment."],["Lambert diffuse","Matte lighting proportional to max(0, n·l)."],["Phong specular","A shiny highlight, (r·v)^shininess, where r is the reflected light direction."],["normal map","A texture of per-pixel normals used to fake surface detail in lighting."],["PBR","Physically based rendering: lighting models based on energy conservation and measured materials."]],
q:[{q:"How would you write a simple lit material in a fragment shader?",a:`<p>Inputs: the interpolated normal and world position (varyings), the light direction and colour, the camera position (uniforms), and an albedo texture. Normalise the normal; compute diffuse = max(0, n·l); compute the half vector h = normalize(l + v) and specular = pow(max(0, n·h), shininess); colour = albedo × (ambient + diffuse × lightColour) + specular × lightColour. Then tone-map and gamma-encode for display (or let the framebuffer's sRGB format do it).</p>`},
 {q:"Why are branches expensive in shaders?",a:`<p>GPUs run groups of threads (warps or wavefronts of 32–64) in lockstep on the same instruction. If pixels in a group take different sides of an <code>if</code>, the hardware runs both sides with some lanes masked off, so you pay for both. Branches on uniforms (the same for all pixels) are cheap. Alternatives: math tricks like step/mix, or splitting work into different shader variants.</p>`}],
exr:"xi19",
vbest:{y:"kfM-yu0iQBk",t:"Shader Basics, Blending & Textures • Shaders for Game Devs [Part 1]",c:"Freya Holmér",m:"3:53:11"},
vmore:[["The Book of Shaders","https://thebookofshaders.com/","a free, interactive guide to fragment shaders"]]});

MORE({id:"gfx.math",
hook:{s:`<p>A guard in a stealth game should notice you only if you're within 10 metres <i>and</i> inside its 90° field of view. A turret must turn toward a moving target smoothly. A character's sword must follow its hand as the arm swings and the whole body walks. All three are a few lines of vector and matrix maths.</p>`,
 q:`Which small set of maths tools answers "is it in front of me?", "which way is up from this surface?" and "where does this point end up after all these moves?"`,
 a:`vectors and their dot and cross products answer direction questions, and matrices compose translation, rotation and scale. You'll learn vector basics, dot and cross products, homogeneous transform matrices and why their order matters, interpolation, and when quaternions beat Euler angles.`},
obj:["Use vector operations: add, scale, length, normalise, and distance","Apply the dot product (angles, facing, projection) and the cross product (normals, orientation)","Build and compose transform matrices (translate, rotate, scale) in homogeneous coordinates, and interpolate with lerp and slerp"],
pit:["Comparing distances with square roots in hot loops: compare squared lengths instead.","Using the dot product of non-normalised vectors as a cosine: normalise first.","Composing transforms in the wrong order: M = T·R rotates then translates the object; R·T orbits it around the origin.","Interpolating Euler angles: it wobbles and suffers gimbal lock; use quaternions (slerp) for rotations."],
mcq:[["For a unit facing vector f and a unit vector d toward an enemy, what does <code>f · d &gt; 0</code> tell you?",["The enemy is to your left, not to your right","The enemy is in front of you, not behind you","The enemy is near you, not out of reach"],1,"The dot product of unit vectors is the cosine of the angle between them: positive in front (less than 90° away), zero at exactly 90°, negative behind. Compare with cos(fov/2) for a field-of-view test. Left or right is a job for the cross product, and a unit vector no longer contains the distance."],
 ["What is the cross product of two edges of a triangle used for?",["To find its centre, where all three corners balance out","To find its normal, a vector perpendicular to the surface","To find its longest side, which lies opposite the widest angle"],1,"a × b is perpendicular to both a and b, and its length is twice the area of the triangle. Its direction depends on the winding order, which is also how back-face culling decides which side faces the camera."],
 ["Why use 3×3 matrices (or 4×4 in 3-D) for 2-D transforms?",["A rotation has to store its angle in the extra column","A translation can then be a matrix multiplication too","A scale with two different factors needs an extra row"],1,"With an extra coordinate of 1 (homogeneous coordinates), translation becomes linear. So you can multiply any chain of transforms into one matrix and apply it to every vertex. Rotation and scale alone would fit into a 2×2 matrix."],
 {k:"out",q:"What does this print?",code:R`import math

def rotate(p, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return (round(c * p[0] - s * p[1], 2) + 0.0, round(s * p[0] + c * p[1], 2) + 0.0)

def translate(p, t):
    return (p[0] + t[0], p[1] + t[1])

p = (1, 0)
print(translate(rotate(p, 90), (5, 0)), rotate(translate(p, (5, 0)), 90))`,a:"(5.0, 1.0) (0.0, 6.0)",why:"Rotate then translate: (1,0) → (0,1) → (5,1). Translate then rotate: (1,0) → (6,0), then rotating about the origin gives (0,6). Same two moves, different order, different result."},
 {k:"out",q:"What does this print?",code:R`def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])

print(cross((1, 0, 0), (0, 1, 0)), cross((0, 1, 0), (1, 0, 0)))`,a:"(0, 0, 1) (0, 0, -1)",why:"x × y = z, and swapping the order flips the sign. That's why the winding order of a triangle's vertices determines which way its normal points."},
 {k:"val",q:"Is the target inside the guard's 90° field of view and within range? (the value of <code>seen</code>)",code:R`import math
guard, facing = (0, 0), (1, 0)      # facing is a unit vector
target, max_dist, fov = (5, 6), 10, 90

dx, dy = target[0] - guard[0], target[1] - guard[1]
dist = math.hypot(dx, dy)
cos_angle = (dx * facing[0] + dy * facing[1]) / dist
seen = dist <= max_dist and cos_angle >= math.cos(math.radians(fov / 2))`,a:["False","no"],ev:"seen",why:"The target is about 7.8 away (in range), but the angle is atan(6/5) ≈ 50°, more than the 45° half-angle. cos(50°) ≈ 0.64 < cos(45°) ≈ 0.707, so it's outside the cone."},
 {k:"pick",q:"This should move an object smoothly from <code>a</code> to <code>b</code> as t goes from 0 to 1. Which line is wrong?",code:R`def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))

def move(a, b, t):
    return lerp(b, a, t)`,o:["line 1","line 2","line 4","line 5"],a:3,why:"The arguments are swapped, so t = 0 gives b and t = 1 gives a: the object moves backwards. It should be <code>lerp(a, b, t)</code>."}],
sum:`<p>Game and graphics maths rests on <b>vectors</b> (positions, directions, velocities) and a few operations: add, scale, length, normalise. The <b>dot product</b> gives the cosine of the angle between unit vectors: facing tests, field of view, lighting, projecting one vector on another. The <b>cross product</b> gives a perpendicular vector: surface normals, winding order, "is it to my left or right?"</p><p><b>Matrices</b> in homogeneous coordinates (3×3 in 2-D, 4×4 in 3-D) represent translation, rotation, scale and projection; multiplying them composes transforms, and <b>order matters</b>. Interpolate positions with <b>lerp</b> and easing curves, and rotations with <b>quaternions</b> and slerp to avoid gimbal lock. Keep track of which coordinate space each value is in: local, world, view, clip or screen.</p>`,
gl:[["vector","A quantity with direction and length, written as components (x, y, z)."],["normalise","Scale a vector to length 1 while keeping its direction."],["dot product","a·b = Σ aᵢbᵢ = |a||b|cos θ; positive when vectors point the same way."],["cross product","a × b: a vector perpendicular to a and b, with length |a||b|sin θ."],["homogeneous coordinates","Adding a coordinate (w = 1 for points) so translation becomes a matrix multiplication."],["lerp","Linear interpolation: a + (b − a)·t."],["quaternion","A 4-number representation of rotation that interpolates smoothly and avoids gimbal lock."],["gimbal lock","Losing a degree of freedom when two Euler-angle rotation axes line up."]],
q:[{q:"How would you make a turret rotate smoothly toward a target?",a:`<p>Compute the direction to the target (target − turret, normalised) and the desired angle with <code>atan2(dy, dx)</code> (in 3-D, a look-rotation quaternion). Each frame, rotate the current orientation toward the desired one by at most <code>turn_speed × dt</code>, taking the shortest way around (wrap the angle difference into −180°..180°), or slerp between quaternions. Using dt keeps the speed independent of frame rate.</p>`},
 {q:"What's the difference between a point and a direction in homogeneous coordinates?",a:`<p>Points have w = 1, directions (vectors) have w = 0. With w = 0, the translation part of a 4×4 matrix has no effect, which is right: moving an object doesn't change which way its normal or velocity points. (Normals also need the inverse-transpose matrix when there is non-uniform scale.) After projection, w holds depth and the perspective divide by w produces screen coordinates.</p>`}],
exr:"xi20",
vbest:{y:"MOYiVLEnhrw",t:"Vectors & Dot Product • Math for Game Devs [Part 1]",c:"Freya Holmér",m:"3:16:28"},
vmore:[["Spaces & Cross Product • Math for Game Devs [Part 2] (video)","https://www.youtube.com/watch?v=XiwEyopOMqg","coordinate spaces, matrices and the cross product"]]});

MORE({id:"gfx.gameloop",
hook:{s:`<p>A platformer feels perfect on your 60 Hz monitor. A player with a 144 Hz monitor reports that jumps have a different height, and someone on an old laptop running at 20 fps falls straight through a thin platform. Same code, same level. The only difference is how often the loop runs.</p>`,
 q:`How should a game loop handle time so the game behaves the same on every machine?`,
 a:`separate simulation time from rendering: update physics in fixed steps driven by an accumulator, render as often as you can, and interpolate between states. You'll learn the input → update → render loop, variable vs fixed timesteps, the spiral of death, frame budgets, and entity-component systems.`},
obj:["Describe the game loop (input → update → render) and the per-frame time budget","Compare variable and fixed timesteps and implement a fixed step with an accumulator and interpolation","Organise game state with an entity-component system and explain why it's cache-friendly"],
pit:["Moving things by a fixed amount per frame: speed then depends on frame rate. Multiply by dt (or use a fixed step).","Using the raw frame time for physics: a long frame (a hitch) makes objects jump through walls and simulations explode.","No cap on catch-up steps: if updates take longer than real time, the loop falls further behind every frame (spiral of death).","Allocating objects every frame in a garbage-collected language: GC pauses cause stutters; pool and reuse."],
mcq:[["At 60 fps, how much time does each frame have?",["6 ms","about 16.7 ms","60 ms"],1,"1000 ms / 60 ≈ 16.7 ms for input, simulation, rendering and everything else. At 120 fps it's 8.3 ms; VR at 90 Hz has 11.1 ms."],
 ["Why do physics engines prefer a fixed timestep?",["The physics then needs less computing time on slow machines","The physics then gives the same, stable results at any frame rate","The physics then runs in step with the refresh rate of the screen"],1,"Same step size, same results: replays and networked games are easier to keep in sync. Large, varying steps make the motion inaccurate, and collisions get missed. It doesn't save time: after a slow frame, several steps run one after the other. Rendering can still run at any rate."],
 ["In an accumulator loop, what is the interpolation factor alpha = accumulator / dt used for?",["Choosing how long the next physics step should be","Drawing a state between the last two physics steps","Deciding how many physics steps to run in this frame"],1,"Rendering happens between physics steps; drawing state = previous × (1 − alpha) + current × alpha removes visible stutter. The length of a step is fixed, and how many of them run is decided by the loop before alpha is computed."],
 {k:"out",q:"What does this print? (Fixed timestep with an accumulator.)",code:R`dt = 0.01
acc, log = 0.0, []
for frame_time in [0.016, 0.016, 0.016]:
    acc += frame_time
    steps = 0
    while acc >= dt - 1e-12:
        acc -= dt
        steps += 1
    log.append((steps, round(acc / dt, 1)))
print(log)`,a:"[(1, 0.6), (2, 0.2), (1, 0.8)]",why:"Frames of 16 ms against a 10 ms step: sometimes one physics step runs, sometimes two, and the leftover fraction (alpha) is carried forward and used to interpolate the render."},
 {k:"out",q:"What does this print? (Moving per frame instead of per second.)",code:R`def run(fps, seconds, speed_per_frame=None, speed_per_second=None):
    x = 0.0
    for _ in range(fps * seconds):
        if speed_per_frame is not None:
            x += speed_per_frame
        else:
            x += speed_per_second * (1 / fps)
    return round(x, 1)

print(run(60, 1, speed_per_frame=2), run(144, 1, speed_per_frame=2), run(144, 1, speed_per_second=120))`,a:"120.0 288.0 120.0",why:"Moving 2 units per frame covers 120 units at 60 fps but 288 at 144 fps. Scaling by the frame time (speed × dt) makes it 120 per second on any machine."},
 {k:"val",q:"With a cap of 5 physics steps per frame, how many steps run for a 0.5 s hitch at dt = 0.01?",code:R`dt, max_steps = 0.01, 5
acc = 0.5
steps = 0
while acc >= dt and steps < max_steps:
    acc -= dt
    steps += 1
if steps == max_steps:
    acc = 0.0   # drop the backlog instead of spiralling`,a:"5",ev:"steps",why:"Without the cap the loop would try to run 50 steps, making the next frame even longer: the spiral of death. Capping and dropping the backlog makes the game slow down briefly instead of freezing."},
 {k:"pick",q:"An ECS query returns entities that have <i>all</i> the listed components. Which entities does <code>query(\"pos\", \"vel\")</code> return?",code:R`components = {
    "pos": {0: (0, 0), 1: (5, 3), 2: (1, 1)},
    "vel": {0: (1, 2), 2: (0, 1), 3: (4, 4)},
    "sprite": {1: "tree.png"},
}
def query(*names):
    return sorted(set.intersection(*(set(components[n]) for n in names)))`,o:["[0, 1, 2, 3]","[0, 2]","[1]","[0, 2, 3]"],a:1,why:"Only entities 0 and 2 have both a position and a velocity. A movement system iterates exactly those; components stored in arrays per type give cache-friendly loops."}],
sum:`<p>Every game runs a loop: <b>process input → update the simulation → render</b>, within a frame budget (16.7 ms at 60 fps). How the loop handles time decides whether the game behaves the same everywhere. A <b>variable timestep</b> (update by the elapsed dt) is simple but makes physics frame-rate dependent and unstable on hitches. A <b>fixed timestep</b> with an <b>accumulator</b> runs physics in constant steps, renders as fast as it can, and <b>interpolates</b> between the last two states; cap the steps per frame to avoid the <b>spiral of death</b>.</p><p>For organising state, <b>entity-component-system</b> architectures store components in arrays by type and run systems over entities that have the right components: data-oriented and cache-friendly. Also watch frame pacing, vsync, and allocation hitches.</p>`,
gl:[["game loop","The repeating cycle of input, update and render that drives a game."],["frame budget","The time available per frame, e.g. 16.7 ms at 60 fps."],["delta time (dt)","The time step used for an update; elapsed time or a fixed constant."],["fixed timestep","Updating the simulation in constant-sized steps, independent of frame rate."],["accumulator","Leftover real time not yet consumed by fixed simulation steps."],["interpolation (render)","Blending the previous and current states for display between fixed steps."],["spiral of death","When catch-up steps take longer than the time they simulate, so the loop falls ever further behind."],["ECS","Entity-component-system: entities are ids, components are data, systems are logic over matching entities."]],
q:[{q:"How would you write a game loop that runs physics at 60 Hz but renders at any frame rate?",a:`<p>Keep an accumulator. Each frame: measure elapsed real time (clamped to, say, 0.25 s), add it to the accumulator; while accumulator ≥ dt (1/60) and steps &lt; max: save the previous state, step physics by dt, subtract dt. Then alpha = accumulator / dt; render the interpolation of previous and current state by alpha. This gives deterministic physics, smooth visuals on any refresh rate, and graceful slowdown under load.</p>`},
 {q:"What is an entity-component system and why do engines use it?",a:`<p>Entities are just IDs; components are plain data (Position, Velocity, Sprite) stored in contiguous arrays per type; systems are functions that run over all entities with a given set of components (a movement system over Position + Velocity). It favours composition over deep inheritance hierarchies, makes adding behaviour easy, and iterating packed arrays is cache-friendly and easy to parallelise. Unity DOTS, Bevy and EnTT are examples.</p>`}],
exr:"xi21",
vbest:{y:"lW6ZtvQVzyg",t:"Getting The Game Loop Right",c:"Vittorio Romeo",m:"8:27"},
vmore:[["Fix Your Timestep! (Glenn Fiedler)","https://gafferongames.com/post/fix_your_timestep/","the classic article on the accumulator loop"],["Game Loop (Game Programming Patterns, Robert Nystrom)","https://gameprogrammingpatterns.com/game-loop.html","a free book chapter comparing loop designs"]]});

MORE({id:"gfx.physics",
hook:{s:`<p>Your game has 2,000 asteroids. Checking every pair for collisions means about 2 million tests per frame, and the frame rate collapses. Worse, a fast bullet sometimes passes straight through a thin wall without ever being reported as touching it.</p>`,
 q:`How do physics engines find the few pairs that might collide, and keep fast objects from tunnelling?`,
 a:`engines integrate motion in small steps, find candidate pairs cheaply with a broad phase (grids, sweep and prune, BVHs), test them exactly in a narrow phase, then resolve the contacts. You'll learn integration (Euler, Verlet), AABB and circle tests, spatial hashing, collision response, and continuous collision detection.`},
obj:["Integrate motion with semi-implicit Euler and Verlet, and explain why small fixed steps keep it stable","Test overlaps for AABBs, circles and circle-vs-box, and resolve collisions with restitution","Cut the O(n²) pair problem with a broad phase (uniform grid / spatial hash, sweep and prune) and handle tunnelling"],
pit:["Checking all pairs: O(n²) is fine for 50 objects and hopeless for 5,000.","Explicit Euler (update position with the old velocity): energy grows and springs or orbits blow up; use semi-implicit Euler or Verlet.","Only checking positions at the end of each step: fast, small objects skip over thin walls (tunnelling). Use smaller steps, swept tests or CCD.","Forgetting to separate overlapping objects after a collision: they stay stuck inside each other and jitter."],
mcq:[["What is the job of the <b>broad phase</b>?",["To find the exact points where two objects touch","To rule out pairs that are too far apart to touch","To push apart the objects that overlap after a step"],1,"Grids, sweep-and-prune and bounding volume hierarchies use bounding boxes to discard far-apart pairs quickly. The narrow phase then runs precise shape tests only on the candidates."],
 ["What is <b>tunnelling</b>?",["A heavy object sinks slowly into the floor that it rests on","A fast object passes through a thin wall between two steps","Two objects stay stuck inside each other after they collide"],1,"If a bullet moves 2 m per step and the wall is 10 cm thick, most of the time no step shows the two overlapping, so no collision is found. Continuous collision detection sweeps the shape along its path instead."],
 ["Why is semi-implicit (symplectic) Euler preferred over explicit Euler in games?",["It's exact, so the size of the time step no longer matters","It costs the same, but keeps springs and orbits stable","It needs fewer calculations, so each step takes half the time"],1,"It updates the velocity first and moves the position with the new velocity, which keeps the energy roughly bounded as long as the step isn't too large. Explicit Euler does the same calculations, but moves the position with the old velocity, and steadily adds energy. Both have an error in each step; Box2D-style engines use the semi-implicit one."],
 {k:"out",q:"What does this print?",code:R`def aabb_overlap(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    return ax < bx + bw and bx < ax + aw and ay < by + bh and by < ay + ah

box = (0, 0, 2, 2)
print([aabb_overlap(box, b) for b in [(1, 1, 2, 2), (2, 0, 1, 1), (3, 3, 1, 1)]])`,a:"[True, False, False]",why:"Two boxes overlap only if their intervals overlap on both axes. The second box starts exactly where the first ends (x = 2): touching, not overlapping, with strict &lt;."},
 {k:"out",q:"What does this print? (A ball bouncing with semi-implicit Euler.)",code:R`y, vy, g, dt, e = 1.0, 0.0, -10.0, 0.1, 0.5
ys = []
for _ in range(5):
    vy += g * dt
    y += vy * dt
    if y < 0:
        y, vy = 0.0, -vy * e
    ys.append(round(y, 2) + 0.0)
print(ys)`,a:"[0.9, 0.7, 0.4, 0.0, 0.1]",why:"Velocity grows by g·dt each step and position uses the new velocity. On step 4 the ball would go below 0, so it's put on the floor and its velocity flips and halves (restitution 0.5); on step 5 gravity first slows it, then it rises to about 0.1."},
 {k:"val",q:"Spatial hash with cell size 10: how many pairs need an exact test? (balls only collide if in the same cell, for this simplified version)",code:R`from collections import defaultdict
from itertools import combinations
balls = [(1, 1), (4, 8), (15, 2), (17, 9), (55, 55), (3, 3)]
cells = defaultdict(list)
for i, (x, y) in enumerate(balls):
    cells[(x // 10, y // 10)].append(i)

pairs = sum(1 for ids in cells.values() for _ in combinations(ids, 2))`,a:"4",ev:"pairs",why:"Cell (0,0) has 3 balls (3 pairs), cell (1,0) has 2 (1 pair), cell (5,5) has 1. Four candidate pairs instead of all 15. Real engines also check neighbouring cells so objects near a border aren't missed."},
 {k:"pick",q:"A circle-vs-rectangle test finds the point of the rectangle closest to the circle's centre. Which line is wrong?",code:R`def circle_rect(cx, cy, r, rect):
    x, y, w, h = rect
    px = max(x, min(cx, x + w))
    py = max(y, min(cy, y + h))
    return (cx - px) ** 2 + (cy - py) ** 2 <= r`,o:["line 2","line 3","line 4","line 5"],a:3,why:"The squared distance must be compared with <code>r * r</code>, not r. Comparing squared values avoids a square root, but both sides must be squared."}],
sum:`<p>A physics step <b>integrates</b> forces into velocities and positions (semi-implicit Euler or Verlet, with small fixed steps for stability), <b>detects collisions</b>, then <b>resolves</b> them: push overlapping objects apart and apply impulses with restitution (bounciness) and friction. Detection has two phases. The <b>broad phase</b> finds candidate pairs cheaply using bounding volumes and spatial structures: uniform grids/spatial hashing, sweep-and-prune, quadtrees and BVHs. The <b>narrow phase</b> runs exact tests: AABB overlap, circle and sphere distance, closest-point tests, the separating axis theorem and GJK for convex shapes.</p><p>Fast, small objects can <b>tunnel</b> through thin geometry between steps; engines use smaller steps, swept shapes or continuous collision detection. Production engines (Box2D, PhysX, Jolt, Havok) add constraint solvers for joints, stacking and resting contact.</p>`,
gl:[["integration","Advancing positions and velocities by one time step from the forces acting."],["semi-implicit Euler","Update velocity first, then position with the new velocity; cheap and stable."],["Verlet integration","Integration using positions (and accelerations) that conserves energy well."],["AABB","Axis-aligned bounding box: a box whose sides line up with the axes."],["broad phase","The cheap pass that finds pairs of objects that might collide."],["narrow phase","Exact intersection tests on the candidate pairs."],["restitution","How bouncy a collision is: 0 = no bounce, 1 = perfectly elastic."],["tunnelling","A fast object passing through an obstacle between two steps without detection."]],
q:[{q:"How would you detect collisions among 10,000 moving circles efficiently?",a:R`<p>I first throw out the pairs that can't touch, and then test the rest exactly. All pairs would be about 50 million tests per step.</p>
<p>I lay a grid over the world, with cells as wide as the largest circle. Each circle goes into the cell of its centre. Two circles can only touch if their cells are the same or neighbours, so I test each one only against what's in these 9 cells. The cells are in a dict (a spatial hash), so empty places cost nothing. If the circles are spread out, that's a few tests each, so about O(n).</p>
<p>The weak spot: if they all pile up in one corner, or one circle is a hundred times as big as the others, the cells are full, and it gets slow again. For very different sizes I'd take a tree of bounding boxes, or sweep and prune.</p>`},
 {q:"How do you resolve a collision between two balls?",a:`<p>Compute the contact normal n = normalize(b − a) and the penetration depth; push them apart along n in proportion to their inverse masses. Then compute the relative velocity along the normal; if they're separating, stop. Otherwise apply an impulse j = −(1 + e)(v_rel · n) / (1/m_a + 1/m_b) along n, adding j/m_b to b's velocity and subtracting j/m_a from a's (e = restitution). Friction adds a tangential impulse limited by μ·j.</p>`}],
exr:"xi22",
vbest:{y:"eED4bSkYCB8",t:"Building Collision Simulations: An Introduction to Computer Graphics",c:"Reducible",m:"28:05"},
vmore:[["Writing a Physics Engine from scratch: collision detection optimization (Pezzza's Work, video)","https://www.youtube.com/watch?v=9IULfQH7E90","spatial grids for thousands of particles, step by step"]]});

MORE({id:"gfx.raytracing",
hook:{s:`<p>In a rasterised game, a shiny car reflects a blurry, pre-baked picture of the sky, and shadows have hard, slightly wrong edges. In a Pixar film every reflection, soft shadow and bit of light bouncing off a red wall onto a white floor is right, because the renderer simulated light rays. A single film frame can take hours.</p>`,
 q:`How does following rays of light produce such realistic images, and why is it so expensive?`,
 a:`a ray tracer shoots a ray through each pixel, finds the nearest surface, and sends more rays for shadows, reflections and refraction; path tracing averages many random light paths per pixel. You'll learn ray-sphere intersection, shading and shadow rays, reflection and refraction, Monte Carlo noise, and acceleration structures.`},
obj:["Generate camera rays and intersect them with spheres and planes (solving the quadratic)","Shade hits with shadow rays, and compute reflection and refraction directions (including total internal reflection)","Explain path tracing, Monte Carlo noise and denoising, and why BVHs make ray tracing practical"],
pit:["Starting secondary rays exactly on the surface: floating-point error makes them hit the same surface again (shadow acne). Offset the origin slightly along the normal.","Taking the far intersection of a sphere instead of the nearest positive one.","Testing every object for every ray: without a BVH, cost grows linearly with scene size.","Expecting a path tracer to be clean at a few samples per pixel: noise falls only with the square root of the sample count."],
mcq:[["In ray tracing, what is a <b>shadow ray</b>?",["A ray from the camera that hits nothing, so its pixel is dark","A ray from the hit point to the light, to see if it's blocked","A ray from the hit point in a random direction, to collect light"],1,"If something lies between the point and the light, the point is in shadow. Rays in random directions are what path tracing adds: it averages many of them to collect light that bounces around the scene."],
 ["Why are path-traced images noisy at low sample counts?",["Each pixel is rounded to a small number of colour levels","Each pixel is an average of only a few random light paths","Each pixel comes from a smaller image that was enlarged"],1,"With few samples the average is only a rough estimate, and it varies from pixel to pixel. The error falls as 1/√samples: 4× the samples halve the noise. Denoisers (often neural) clean up images rendered with few samples."],
 ["What does a <b>BVH</b> do?",["It sends more rays to the noisiest parts of the image","It lets a ray skip whole groups of objects that it misses","It smooths the image, so that fewer rays per pixel are needed"],1,"A bounding volume hierarchy puts the objects into nested boxes. A ray that misses a box misses everything inside it, so the number of tests grows roughly with the logarithm of the number of objects. RTX GPUs have dedicated hardware to traverse it."],
 {k:"out",q:"What does this print? (Ray–sphere intersection.)",code:R`import math
def hit(origin, d, center, r):
    oc = [o - c for o, c in zip(origin, center)]
    a = sum(x * x for x in d)
    b = 2 * sum(x * y for x, y in zip(d, oc))
    c = sum(x * x for x in oc) - r * r
    disc = b * b - 4 * a * c
    if disc < 0:
        return None
    return round((-b - math.sqrt(disc)) / (2 * a), 3)

print(hit((0, 0, 0), (0, 0, -1), (0, 0, -5), 1), hit((0, 0, 0), (0, 1, 0), (0, 0, -5), 1))`,a:"4.0 None",why:"Substituting the ray into the sphere equation gives a quadratic in t. The ray along −z first meets the sphere 4 units away (centre 5, radius 1); the ray pointing up never does (negative discriminant)."},
 {k:"out",q:"What does this print? (Reflecting a direction off a floor.)",code:R`def reflect(d, n):
    k = 2 * sum(a * b for a, b in zip(d, n))
    return tuple(a - k * b for a, b in zip(d, n))

print(reflect((1, -1, 0), (0, 1, 0)), reflect((0, -1, 0), (0, 1, 0)))`,a:"(1, 1, 0) (0, 1, 0)",why:"r = d − 2(d·n)n flips the component along the normal and keeps the rest: a ray coming down at 45° leaves at 45°, and one coming straight down goes straight back up."},
 {k:"val",q:"Going from glass (n = 1.5) into air (n = 1.0) at 45°: is the ray refracted? (the value of <code>escapes</code>)",code:R`import math
eta = 1.5 / 1.0                  # n1 / n2
cos_i = math.cos(math.radians(45))
k = 1 - eta * eta * (1 - cos_i * cos_i)
escapes = k >= 0`,a:["False","no"],ev:"escapes",why:"k = 1 − 2.25 × 0.5 = −0.125 < 0, so there's no refracted ray: total internal reflection. The critical angle for glass to air is about 41.8°, and 45° is beyond it. This is how optical fibres trap light."},
 {k:"pick",q:"This shading code produces speckled black dots (\"shadow acne\") on lit surfaces. Which line is the cause?",code:R`def lit(point, normal, light, scene):
    to_light = normalize(sub(light, point))
    shadow_origin = point
    blocked = scene.first_hit(shadow_origin, to_light)
    return 0.0 if blocked else max(0.0, dot(normal, to_light))`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Starting the shadow ray exactly on the surface lets rounding error report a hit on the surface itself. Offset it: <code>shadow_origin = add(point, scale(normal, 1e-4))</code>."}],
sum:`<p>A <b>ray tracer</b> works per pixel: generate a camera ray, find the <b>nearest intersection</b> (for a sphere, solve a quadratic; keep the smallest positive t), then shade the hit. A <b>shadow ray</b> toward each light decides whether it's lit; <b>reflection</b> (r = d − 2(d·n)n) and <b>refraction</b> (Snell's law, with total internal reflection when no solution exists) spawn more rays, recursively.</p><p><b>Path tracing</b> generalises this: at each hit, bounce in a random direction and average many paths per pixel (Monte Carlo), which yields soft shadows, colour bleeding and global illumination, with noise that falls as 1/√samples and is removed by denoisers. <b>BVHs</b> make intersection fast, and RT hardware accelerates them; games combine rasterisation with ray-traced effects plus denoising and upscaling.</p>`,
gl:[["ray","A half-line origin + t·direction, t ≥ 0."],["intersection","The point where a ray meets a surface; the nearest positive t is visible."],["shadow ray","A ray from a surface point toward a light to test whether it's blocked."],["refraction","Light bending as it passes between materials, following Snell's law."],["total internal reflection","When light can't leave a denser medium beyond the critical angle and reflects entirely."],["path tracing","Monte Carlo ray tracing that averages many random light paths per pixel."],["BVH","Bounding volume hierarchy: nested boxes that let rays skip groups of objects."],["denoising","Filtering a noisy low-sample render to estimate the converged image."]],
q:[{q:"How do you intersect a ray with a sphere?",a:`<p>Substitute the ray p(t) = o + t·d into |p − c|² = r². That gives a·t² + b·t + c = 0 with a = d·d, b = 2 d·(o − c), c = |o − c|² − r². If the discriminant b² − 4ac is negative, there's no hit. Otherwise the roots are (−b ± √disc)/2a; take the smallest one greater than a small epsilon (if the origin is inside the sphere, that's the larger root). Normal at the hit: (p − c)/r.</p>`},
 {q:"A car drives through your ray-traced scene. What has to happen to the BVH in every frame?",a:R`<p>Its boxes must follow the car. Otherwise the rays miss it, and parts of it vanish.</p>
<p>There are two ways. <b>Refit</b>: keep the tree and only recalculate the boxes, from the leaves up. That's fast. But when things that were close at the start drift apart, the boxes grow and overlap, and each ray has to test more of them. <b>Rebuild</b>: make a new tree. Then the rays are fast again, but building costs much more.</p>
<p>Games use two levels. Each object has its own BVH, and a small tree on top holds one box per object. If the car only drives and turns, its own BVH stays as it is (each wheel is an object of its own). Only the small top tree is built again. A character that runs gets a refit in each frame, and a rebuild when its shape has changed a lot.</p>`,f:[["Why can the car's own BVH stay the same when the car turns?","Because you turn the ray instead. The ray is converted into the car's own coordinates, and there the car has never moved."],["The scene has 10,000 copies of the same stone. What do you store?","One BVH for the stone and 10,000 small entries in the top level, each with its own position and rotation. This is called instancing, and it saves nearly all of the memory."]]}],
exr:"xi23",
vbest:{y:"Qz0KTGYJtUk",t:"Coding Adventure: Ray Tracing",c:"Sebastian Lague",m:"37:58"},
vmore:[["Coding Adventure: Ray-Tracing Glass (video)","https://www.youtube.com/watch?v=wA1KVZ1eOuA","refraction and caustics in his ray tracer"],["Ray Tracing in One Weekend (free books)","https://raytracing.github.io/","the classic step-by-step guide to writing a path tracer"]]});

MORE({id:"gfx.bezier",
hook:{s:`<p>Zoom into a letter on your screen until it fills the monitor: the edges stay perfectly smooth. Zoom into a photo the same way and you see blocky pixels. The letter isn't stored as pixels at all, but as a few points that pull curves into shape; the same curves describe CSS animations like <code>ease-in-out</code>.</p>`,
 q:`How can a handful of points describe a smooth curve that looks sharp at any size?`,
 a:`a Bézier curve is computed by repeated linear interpolation between control points (de Casteljau's algorithm). You'll learn quadratic and cubic Béziers, how fonts, SVG and easing functions use them, splines that pass through points, and how curves are flattened and rasterised.`},
obj:["Evaluate linear, quadratic and cubic Bézier curves with de Casteljau's algorithm","Explain the role of control points (end points, tangents) and how fonts, SVG paths and CSS easing use Béziers","Join segments into splines (continuity, Catmull–Rom) and flatten curves into line segments for rendering"],
pit:["Expecting a Bézier curve to pass through all its control points: it passes only through the first and last; the middle ones pull it.","Sampling t evenly and expecting evenly spaced points: speed along the curve varies; use arc-length parameterisation for constant speed.","Joining segments with mismatched tangents: you get visible kinks (only C0 continuity).","Rasterising vector art at the wrong scale or without antialiasing: edges look jagged."],
mcq:[["Which points does a cubic Bézier curve always pass through?",["All four of its control points","The first and the last control point","The two control points in the middle"],1,"It starts at P0 and ends at P3. P1 and P2 shape it: the curve leaves P0 heading toward P1 and arrives at P3 coming from P2."],
 ["Why do logos use SVG rather than PNG?",["SVG holds the logo in several sizes, so the browser can pick one","SVG stores shapes instead of pixels, so a logo is sharp at any size","SVG compresses its pixels without loss, so the edges stay clean"],1,"A PNG is a fixed grid of pixels: enlarge it and it gets blurry or blocky. An SVG holds lines and Bézier curves, which are turned into pixels only when they're displayed, for whatever size and pixel density is needed."],
 ["CSS <code>cubic-bezier(0.42, 0, 0.58, 1)</code> (ease-in-out) describes…",["The path of an element across the screen","The progress of an animation at each moment","The points where a movement starts and stops"],1,"The curve runs from (0,0) to (1,1), with the elapsed time on one axis and the progress on the other. The four numbers are its two middle control points, P1 and P2. Because it's flat at both ends, the animation starts and ends slowly."],
 {k:"out",q:"What does this print? (de Casteljau's algorithm.)",code:R`def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))

def bezier(points, t):
    while len(points) > 1:
        points = [lerp(p, q, t) for p, q in zip(points, points[1:])]
    return points[0]

print(bezier([(0, 0), (1, 2), (2, 0)], 0.5), bezier([(0, 0), (1, 2), (2, 0)], 0))`,a:"(1.0, 1.0) (0, 0)",why:"Midway, lerp (0,0)-(1,2) gives (0.5,1) and (1,2)-(2,0) gives (1.5,1); lerping those gives (1,1): the curve only reaches half the control point's height. At t = 0 it's exactly the first point."},
 {k:"out",q:"What does this print? (How long is a curve? Flatten it into segments.)",code:R`import math

def quad(p0, p1, p2, t):
    return tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c for a, b, c in zip(p0, p1, p2))

for n in (1, 2, 16):
    pts = [quad((0, 0), (5, 10), (10, 0), i / n) for i in range(n + 1)]
    print(n, round(sum(math.dist(a, b) for a, b in zip(pts, pts[1:])), 2))`,a:"1 10.0\n2 14.14\n16 14.78",why:"With one segment you measure the straight chord. More segments follow the curve more closely and the length converges (to about 14.79). Renderers flatten curves the same way, choosing enough segments for the error to be under a pixel."},
 {k:"val",q:"How many control points does one cubic Bézier segment have?",code:R`# SVG path: M 10 80 C 40 10, 65 10, 95 80
# M = move to the start point, C = cubic curve with two handles and an end point
start = (10, 80)
c = [(40, 10), (65, 10), (95, 80)]
control_points = 1 + len(c)`,a:"4",ev:"control_points",why:"A cubic has 4: the start (from the previous command) plus two handles and the end point given to C. Quadratics (TrueType, SVG Q) have 3."},
 {k:"pick",q:"Two cubic segments are joined at P3 = Q0. Which choice of Q1 makes the join smooth (no kink)?",code:R`P2 = (4, 2)
P3 = Q0 = (6, 2)
# options for Q1:
A = (6, 5)
B = (8, 2)
C = (5, 2)`,o:["A","B","C"],a:1,why:"For a smooth (G1/C1) join, P2, P3 and Q1 must be collinear with Q1 on the opposite side of P3 from P2. B continues the direction from P2 to P3; A makes a corner, and C doubles back."}],
sum:`<p>A <b>Bézier curve</b> is defined by control points and evaluated by <b>de Casteljau's algorithm</b>: repeatedly lerp between consecutive points at parameter t until one point remains. Linear (2 points) is a line; <b>quadratic</b> (3) and <b>cubic</b> (4) are standard: TrueType fonts use quadratics, PostScript/CFF fonts and SVG <code>C</code> commands use cubics, and CSS <code>cubic-bezier()</code> easing uses a cubic from (0,0) to (1,1). The curve passes through its end points and is tangent to the first and last control segments.</p><p>Longer shapes join segments into <b>splines</b>; matching tangents at joins gives smooth continuity, and Catmull–Rom splines pass through every point. Vector graphics stay sharp at any scale; to draw them, renderers <b>flatten</b> curves into line segments (or evaluate them on the GPU) and fill with antialiasing.</p>`,
gl:[["Bézier curve","A parametric curve defined by control points, evaluated by repeated interpolation."],["control point","A point that shapes a curve; only the end points lie on a Bézier curve."],["de Casteljau's algorithm","Evaluating a Bézier curve by repeated linear interpolation; also splits curves."],["cubic Bézier","A curve with four control points: start, two handles, end."],["spline","A curve made of joined polynomial segments."],["continuity (C0/C1/G1)","How smoothly segments join: position only, matching derivatives, or matching tangent direction."],["Catmull–Rom spline","A spline that passes through all its control points."],["flattening","Approximating a curve with straight segments for rendering or measurement."]],
q:[{q:"How does a font renderer draw a letter?",a:`<p>Each glyph is an outline made of lines and Bézier curves (quadratic in TrueType, cubic in CFF/OpenType). At a given size the outline is scaled, optionally hinted to align with the pixel grid, flattened into line segments, and filled with a non-zero or even-odd winding rule, computing partial pixel coverage for antialiasing (or subpixel rendering on LCDs). Results are cached as bitmaps in a glyph atlas; GPU approaches use signed distance fields or evaluate curves in shaders.</p>`},
 {q:"How would you move an object along a Bézier path at constant speed?",a:`<p>Evaluating at evenly spaced t doesn't give constant speed, because the curve's speed varies with t. Build an arc-length table: sample the curve at many t values, accumulating segment lengths. To find the point at distance s, binary-search the table for the bracketing samples and interpolate t, then evaluate. Precompute once per curve; it's cheap at run time.</p>`}],
exr:"xi24",
vbest:{y:"aVwxzDHniEw",t:"The Beauty of Bézier Curves",c:"Freya Holmér",m:"24:26"},
vmore:[["The Continuity of Splines (video)","https://www.youtube.com/watch?v=jvPPXbo87ds","her follow-up on joining curves smoothly"],["A Primer on Bézier Curves (Pomax)","https://pomax.github.io/bezierinfo/","a free, interactive book covering every Bézier algorithm"]]});

MORE({id:"gfx.cuda",
hook:{s:`<p>Adding two arrays of 100 million numbers takes a modern CPU core around a tenth of a second. A GPU does it in a few milliseconds: not because each of its cores is faster (they're slower) but because it runs tens of thousands of threads at once. Yet a naive GPU matrix multiply can be ten times slower than a tuned one on the same chip, purely because of how it reads memory.</p>`,
 q:`How do you split work across thousands of GPU threads, and why does memory access decide the speed?`,
 a:`a CUDA kernel runs one lightweight thread per data element, organised into blocks and a grid; performance depends mostly on coalesced memory access, reusing data in shared memory, and keeping threads in a warp on the same path. You'll learn thread indexing, launch configuration, reductions, coalescing, tiling, and when not to use a GPU.`},
obj:["Map data to threads with grids, blocks and the global index (blockIdx × blockDim + threadIdx), including the bounds check","Explain warps, divergence, coalesced memory access and shared-memory tiling","Implement a parallel reduction, and judge which problems suit GPUs (and when libraries like cuBLAS, CuPy or Triton are better)"],
pit:["Forgetting the bounds check <code>if (i &lt; n)</code>: the last block usually has more threads than elements left.","Strided or scattered memory access: each warp then needs many memory transactions instead of one.","Copying data between CPU and GPU for every small operation: PCIe transfers can dwarf the computation.","Writing raw CUDA for things a library already does superbly (matrix multiply, FFT, convolutions)."],
mcq:[["What does thread <code>i = blockIdx.x * blockDim.x + threadIdx.x</code> compute?",["The thread's position inside its own block","The thread's position in the whole grid","The number of threads in the whole grid"],1,"Each block has blockDim threads, so thread t of block b handles element b × blockDim + t. That's how one kernel spreads a big array across all its threads. <code>threadIdx.x</code> alone is only the position inside the block."],
 ["What is <b>memory coalescing</b> on a GPU?",["Loading a tile of data into shared memory once and reusing it there","Merging neighbouring reads of a warp into a few wide transactions","Keeping the threads of a warp on the same side of a branch"],1,"32 threads that read 32 floats in a row need only 4 transactions of 32 bytes, or 5 if the data isn't aligned; with a large stride they may need 32. Memory bandwidth, not arithmetic, is usually the limit. Reusing data in shared memory is called tiling, and when the threads of a warp take different branches, that's divergence."],
 ["Which task is the <b>worst</b> fit for a GPU?",["Multiplying two matrices with millions of numbers","Applying a blur filter to the pixels of a 4K image","Following a long linked list from node to node","Adding up the numbers in a very long array"],2,"GPUs need lots of independent work. In a linked list, each step needs the pointer from the step before, so extra threads don't help, and a CPU does it faster. A sum looks sequential too, but threads can add pairs at the same time, then pairs of those sums, and so on."],
 {k:"out",q:"What does this print? (Launch configuration for a 1-D kernel.)",code:R`import math
n, block = 1000, 256
blocks = math.ceil(n / block)
idle = blocks * block - n
ids_last_block = [ (blocks - 1) * block + t for t in range(block) ]
print(blocks, idle, ids_last_block[0], sum(1 for i in ids_last_block if i < n))`,a:"4 24 768 232",why:"4 blocks × 256 = 1024 threads for 1000 elements: 24 threads have nothing to do. The last block starts at global index 768 and only 232 of its threads pass the <code>i &lt; n</code> check."},
 {k:"out",q:"What does this print? (A tree reduction, as threads would do it.)",code:R`a = [3, 1, 4, 1, 5, 9, 2, 6]
steps = 0
size = len(a)
while size > 1:
    size //= 2
    for i in range(size):          # these additions happen in parallel
        a[i] += a[i + size]
    steps += 1
print(a[0], steps)`,a:"31 3",why:"Each step halves the number of active elements: 8 → 4 → 2 → 1, so 8 values need log₂ 8 = 3 parallel steps instead of 7 sequential additions."},
 {k:"val",q:"A warp of 32 threads reads 4-byte floats; memory is served in 128-byte segments. With stride 2, how many segments are touched?",code:R`def transactions(stride, offset=0):
    return len({(4 * (offset + i * stride)) // 128 for i in range(32)})

answer = transactions(2)`,a:"2",ev:"answer",why:"With stride 2 the warp spans 256 bytes, so it touches 2 segments and half of every fetched byte is wasted. Stride 1 needs 1 segment; stride 32 needs 32. That's coalescing in numbers."},
 {k:"pick",q:"In this CUDA-style kernel (written in Python), which line is missing a necessary guard?",code:R`def add_kernel(block_idx, thread_idx, block_dim, a, b, out):
    i = block_idx * block_dim + thread_idx
    out[i] = a[i] + b[i]
# launched with ceil(n / 256) blocks of 256 threads`,o:["line 1","line 2","line 3"],a:2,why:"Threads in the last block may have i ≥ n and would read and write past the arrays. It needs <code>if i &lt; len(out):</code> before the store, exactly like CUDA's <code>if (i &lt; n)</code>."}],
sum:`<p>A GPU runs a <b>kernel</b> across a <b>grid</b> of <b>thread blocks</b>; each thread computes its <b>global index</b> (blockIdx × blockDim + threadIdx), checks it's in range, and processes its element. Threads in a block share fast on-chip <b>shared memory</b> and can synchronise; the hardware runs them in <b>warps</b> of 32 in lockstep, so divergent branches cost both paths.</p><p>Speed is mostly about memory: <b>coalesced</b> access (adjacent threads, adjacent addresses), <b>tiling</b> into shared memory for reuse (as in matrix multiply), enough parallel work to hide latency (occupancy), and few host↔device transfers. Patterns like <b>parallel reduction</b> turn O(n) sequential work into O(log n) steps. In practice, use libraries first (cuBLAS, cuDNN, CuPy, PyTorch, Triton) and write kernels for what they don't cover.</p>`,
gl:[["kernel","A function launched on the GPU and run by many threads in parallel."],["thread block","A group of threads that can share memory and synchronise."],["grid","All the blocks of one kernel launch."],["warp","32 threads executed together in lockstep on NVIDIA GPUs."],["coalesced access","Neighbouring threads accessing neighbouring addresses so memory requests merge."],["shared memory","Fast per-block on-chip memory used to reuse data (tiling)."],["divergence","Threads in a warp taking different branches, which serialises the paths."],["reduction","Combining many values into one (sum, max) in log-depth parallel steps."]],
q:[{q:"How would you sum a billion numbers on a GPU?",a:`<p>Launch enough blocks to cover the array (often with each thread first summing several elements in a grid-stride loop, with coalesced reads). Within each block, reduce in shared memory with a tree: stride halves each step, with <code>__syncthreads()</code> between steps (or warp shuffles for the last 32). Each block writes one partial sum; reduce those with a second small launch or atomics. Or just call a library (CUB, Thrust, <code>torch.sum</code>). Watch floating-point order: parallel sums differ slightly from sequential ones.</p>`},
 {q:"Why does tiling speed up matrix multiplication on a GPU?",a:`<p>A naive kernel has each thread read a full row of A and column of B from global memory, so each element is fetched many times. Tiling loads a tile of A and a tile of B into shared memory once per block, synchronises, and lets every thread in the block reuse them for its partial products. This cuts global memory traffic by roughly the tile width, turning a memory-bound kernel into a compute-bound one; tensor cores and libraries go further.</p>`}],
exr:"xi25",
vbest:{y:"GmNkYayuaA4",t:"Getting Started with CUDA and Parallel Programming | NVIDIA GTC 2025 Session",c:"NVIDIA Developer",m:"41:49"},
vmore:[["An Even Easier Introduction to CUDA (NVIDIA blog)","https://developer.nvidia.com/blog/even-easier-introduction-cuda/","your first kernel, grid-stride loops and profiling"],["CUDA documentation","https://docs.nvidia.com/cuda/","the programming and best-practices guides"],["Nvidia CUDA in 100 Seconds (Fireship, video)","https://www.youtube.com/watch?v=pPStdjuYzSI","a very quick overview"]]});

MORE({id:"gfx.ar",
hook:{s:`<p>The first VR demo your team builds runs at a smooth-looking 60 frames per second on a laptop screen. In the headset, two testers feel sick within five minutes. The code didn't change; what changed is that the picture now has to follow their heads, for two eyes, with almost no delay.</p>`,
 q:`What makes VR and AR so much harder than ordinary 3-D, and how do headsets keep the world locked in place?`,
 a:`headsets render a separate view per eye, usually at 72 to 120 Hz, track head pose in 6 degrees of freedom, and fight motion-to-photon latency with prediction and reprojection. You'll learn stereo rendering, tracking and SLAM, frame budgets, quaternion rotations, camera projection for AR, and foveated rendering.`},
obj:["Explain stereo rendering, refresh rates and the motion-to-photon latency budget","Describe 6-DoF tracking (IMU + cameras, SLAM) and how AR anchors virtual objects to the real world","Use quaternions and pinhole camera projection, and explain reprojection and foveated rendering"],
pit:["Treating 60 fps as enough: headsets usually run at 72 to 120 Hz and need a steady frame rate; dropped frames are felt as judder and nausea.","Moving the camera without the user moving (artificial locomotion, camera shake): the vestibular mismatch causes motion sickness.","Interpolating rotations with Euler angles: use quaternions to avoid gimbal lock and wobble.","Forgetting lens distortion: headset lenses warp the image, so the renderer pre-distorts it."],
mcq:[["Why is low latency so critical in VR?",["Otherwise the two eyes get their images at different times","Otherwise eyes and inner ear disagree, and people feel sick","Otherwise the headset can't show enough images per second"],1,"If the image follows the head too late, the eyes report something different from the inner ear, and that causes nausea. The time from a movement to the matching image should stay under about 20 ms; pose prediction and late reprojection hide much of the render time. The frame rate is a separate matter: at 90 images per second, each one can still arrive too late."],
 ["What is <b>foveated rendering</b>?",["Drawing near objects in full detail and distant ones more coarsely","Drawing the spot you look at in full detail and the rest more coarsely","Drawing one eye's view in full detail and working out the other from it"],1,"Our sharp vision covers only a few degrees, so nobody misses the detail further out, and the GPU saves a large share of its work. The headset tracks your eyes, or it assumes that you look through the middle of the lens. Less detail for distant objects is a different trick: level of detail (LOD)."],
 ["What does <b>SLAM</b> do in AR?",["It recognises the objects in the room and tells the app what they are","It builds a map of the room and finds the device's place in it","It shifts the finished image to the latest head pose before it's shown"],1,"SLAM stands for simultaneous localisation and mapping. It follows feature points from one camera image to the next and combines them with motion sensor data. The result is the device's position and direction, plus a map to which virtual objects can be anchored. Shifting a finished image is called reprojection."],
 {k:"out",q:"What does this print? (Frame budgets at common headset refresh rates.)",code:R`for hz in (60, 90, 120):
    print(hz, round(1000 / hz, 2))
stages = [2.0, 6.0, 2.5]     # simulation, render both eyes, compositor (ms)
print(sum(stages) <= 1000 / 90, sum(stages) <= 1000 / 120)`,a:"60 16.67\n90 11.11\n120 8.33\nTrue False",why:"At 90 Hz there are 11.1 ms per frame and the pipeline's 10.5 ms fits; at 120 Hz there are only 8.3 ms, so the same work drops frames. That's why VR engines are so aggressive about GPU cost."},
 {k:"out",q:"What does this print? (Pinhole camera projection, as used in AR.)",code:R`K = {"fx": 800, "fy": 800, "cx": 640, "cy": 360}

def project(p):
    X, Y, Z = p
    if Z <= 0:
        return None
    return (round(K["fx"] * X / Z + K["cx"], 1), round(K["fy"] * Y / Z + K["cy"], 1))

print(project((0, 0, 2)), project((0.5, -0.25, 2)), project((1, 1, -1)))`,a:"(640.0, 360.0) (840.0, 260.0) None",why:"A point straight ahead lands on the principal point (cx, cy). Others are scaled by focal length over depth. Points behind the camera don't project. AR uses these intrinsics to draw virtual objects exactly over real ones."},
 {k:"val",q:"Rotating the vector (1, 0, 0) by 90° about the z axis with a quaternion: what is the y component of the result?",code:R`import math

def qmul(a, b):
    w1, x1, y1, z1 = a; w2, x2, y2, z2 = b
    return (w1*w2 - x1*x2 - y1*y2 - z1*z2, w1*x2 + x1*w2 + y1*z2 - z1*y2,
            w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2)

h = math.radians(90) / 2
q = (math.cos(h), 0, 0, math.sin(h))
r = qmul(qmul(q, (0, 1, 0, 0)), (q[0], -q[1], -q[2], -q[3]))
y = round(r[2], 3)`,a:["1.0","1"],ev:"y",why:"q·v·q* rotates v; a 90° turn about z takes the x axis to the y axis, giving (0, 1, 0). Headset orientation is tracked as a quaternion because it composes and interpolates smoothly."},
 {k:"pick",q:"Which technique warps the last rendered frame to the newest head pose just before display, to hide latency?",code:R`A: foveated rendering
B: reprojection (timewarp / spacewarp)
C: lens distortion correction
D: mipmapping`,o:["A","B","C","D"],a:1,why:"Reprojection takes the finished frame and re-projects it using a fresher pose reading, so head rotation feels instant even if rendering took a full frame, and it can fill in when a frame is late."}],
sum:`<p>VR renders the scene <b>twice</b>, once per eye, usually at <b>72–120 Hz</b>, pre-distorted for the lenses, and must keep <b>motion-to-photon latency</b> under about 20 ms to avoid nausea. Headsets track head pose in <b>6 degrees of freedom</b> by fusing IMUs with cameras (inside-out tracking), represent orientation as <b>quaternions</b>, predict where the head will be, and use <b>reprojection</b> to warp frames to the newest pose. <b>Foveated rendering</b> saves GPU time by rendering sharp detail only where the eye looks.</p><p><b>AR</b> overlays content on the real world (passthrough video or optical see-through). <b>SLAM</b> builds a map and locates the device in it; planes, meshes and <b>anchors</b> keep virtual objects in place; a <b>pinhole camera model</b> with intrinsics projects 3-D points to pixels. Frameworks: ARKit, ARCore, OpenXR, WebXR, Unity and Unreal.</p>`,
gl:[["stereo rendering","Rendering a slightly different view for each eye to create depth."],["motion-to-photon latency","Time from a head movement to the display showing the matching image."],["6DoF","Six degrees of freedom: three of position and three of rotation."],["IMU","Inertial measurement unit: accelerometer and gyroscope sensors."],["SLAM","Simultaneous localisation and mapping: building a map while tracking position in it."],["reprojection","Warping a rendered frame to a newer head pose just before display."],["foveated rendering","Full resolution only where the eye is looking, less in the periphery."],["camera intrinsics","Focal lengths and principal point that map camera-space points to pixels."]],
q:[{q:"How does an AR app keep a virtual object fixed on a real table as you walk around?",a:`<p>The device runs visual-inertial SLAM: it tracks feature points across camera frames and fuses them with IMU data to estimate its 6-DoF pose every frame, while building a map and detecting planes. When you place the object, the app creates an anchor at a world pose on the detected table plane. Each frame it renders the object using the anchor pose and the current camera pose and intrinsics, so it stays put; anchors are refined as the map improves, and lighting estimation helps it blend in.</p>`},
 {q:"How would you hit a stable 90 fps in a VR scene that's too heavy?",a:`<p>Profile first (CPU vs GPU bound). GPU: use single-pass stereo/instanced rendering, foveated rendering, lower render resolution with good upscaling, cheaper shaders, fewer post-effects, LOD and occlusion culling, baked lighting. CPU: fewer draw calls via batching/instancing, simpler physics, multithreading. Use the platform's reprojection as a safety net, not a crutch, and keep frame times consistent rather than sometimes fast.</p>`}],
exr:"xi26",
vbest:{y:"Gdja6lxM610",t:"How do VR Headsets work? - The Tech of Virtual Reality",c:"Socratica",m:"12:02"},
vmore:[["OpenXR (Khronos)","https://www.khronos.org/openxr/","the open standard API that most headsets support"],["ARKit (Apple developer)","https://developer.apple.com/augmented-reality/arkit/","world tracking, anchors and scene understanding on iOS"]]});
}
