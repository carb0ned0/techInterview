// Domains: graphics, games & media; mobile development.
{
const K = (d) => (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: d + "." + id, d, lv, pr: lv <= 1 ? 2 : 3, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
const G = K("gfx"), M = K("mobile");

// ---------- Graphics, games and media ----------
G("color",0,"Pixels, colour and images",
`A digital picture is a grid of tiny coloured squares. Each square's colour is a mix of red, green and blue light, each from 0 to 255.`,
`<p>Images are 2-D arrays of pixels; each pixel holds channel values (RGB, often plus alpha for transparency), commonly 8 bits per channel (16.7 million colours). Resolution = width × height; size ≈ w × h × channels bytes uncompressed. Colour spaces (sRGB, Display P3), gamma, HDR, and alternative models (HSV for picking colours, YCbCr for video). Images are just arrays, which is why image processing and computer vision are array maths.</p>`,
["Pixel = RGB(A) values.","Uncompressed size = w × h × channels.","Gamma and colour spaces affect how colours look."],
[{q:"How much memory does an uncompressed 4K RGBA image take?",a:`<p>3840 × 2160 pixels × 4 bytes ≈ 33 MB, which is why images are compressed for storage and transfer, and why GPUs need lots of memory bandwidth.</p>`,f:[]}],
["gfx.jpeg","hw.binary"],{code:R`img = [[(255, 0, 0), (0, 255, 0)], [(0, 0, 255), (255, 255, 255)]]   # a 2x2 image
gray = [[round(0.299*r + 0.587*g + 0.114*b) for r, g, b in row] for row in img]
print(gray)
print("4K RGBA bytes:", 3840 * 2160 * 4)`});

G("jpeg",2,"Image compression (JPEG, PNG, WebP, AVIF)",
`JPEG throws away details your eyes barely notice (tiny colour changes) to shrink photos massively. PNG keeps every pixel exactly but shrinks less.`,
`<p><b>Lossless</b> (PNG, WebP lossless): exact pixels; good for graphics, text, screenshots. <b>Lossy</b> (JPEG, WebP, AVIF): convert to YCbCr, subsample colour, split into 8×8 blocks, apply the discrete cosine transform, quantise high frequencies away, then entropy-code. AVIF and WebP compress better than JPEG. On the web: responsive sizes, modern formats with fallbacks, lazy loading.</p>`,
["Lossless for graphics; lossy for photos.","JPEG: DCT + quantisation.","AVIF/WebP beat JPEG on size."],
[{q:"Why is JPEG bad for screenshots of text but good for photos?",a:`<p>JPEG discards high-frequency detail, which in photos is barely noticeable but in text and sharp edges creates visible blur and ringing artefacts. PNG keeps edges exact and compresses flat-colour areas well.</p>`,f:[]}],
["gfx.color","gfx.video"]);

G("video",2,"Video compression and streaming",
`Most frames of a video are nearly identical to the previous one, so instead of storing every frame fully, store one full frame and then just the changes.`,
`<p>Codecs (H.264/AVC, H.265/HEVC, VP9, AV1) combine intra-frame compression (like JPEG) with inter-frame prediction: <b>I-frames</b> (complete), <b>P/B-frames</b> (motion vectors + residual differences). Containers (MP4, WebM) hold streams. Streaming uses HLS/DASH: segments at multiple bitrates with adaptive switching. Hardware encoders and decoders make this efficient.</p>`,
["I-frames + predicted frames with motion vectors.","AV1 is efficient and royalty-free.","Adaptive bitrate over HLS/DASH."],
[{q:"Why does a video stream sometimes look blocky right after a scene change?",a:`<p>Scene changes break inter-frame prediction, needing many more bits; if the bitrate is constrained, the encoder quantises heavily until the next I-frame or until enough bits are available, producing visible blocks.</p>`,f:[]}],
["hld.youtube","gfx.jpeg"]);

G("pipeline",2,"The real-time graphics pipeline",
`To draw a 3-D scene, the computer positions every triangle in space, figures out where each lands on the screen, then colours every pixel those triangles cover, 60+ times per second.`,
`<p>3-D models are meshes of triangles. The GPU pipeline: <b>vertex processing</b> (transform vertices from model → world → camera → screen with matrices) → primitive assembly → <b>rasterisation</b> (triangles → fragments/pixels) → <b>fragment shading</b> (lighting, textures) → depth testing (z-buffer) and blending → frame buffer. APIs: OpenGL, Vulkan, Direct3D 12, Metal, WebGPU. Engines (Unity, Unreal, Godot) build on these.</p>`,
["Meshes of triangles.","Vertex shader → rasterise → fragment shader.","Z-buffer hides occluded surfaces.","Vulkan/DX12/Metal/WebGPU are modern low-level APIs."],
[{q:"The tiled floor in your game looks fine near the camera, but far away it flickers whenever the camera moves. What's going on?",a:R`<p>Far away, one pixel covers many tiles, but the shader reads only one point of the texture for it. Whether that's a light tile or the dark line between two is pure chance: the camera turns a tiny bit, and the pixel jumps from one to the other (aliasing). At 100 metres, one pixel can cover 20 tiles, one behind the other.</p>
<p>The right colour would be the average of all of them. Working that out for each pixel takes too long, so it's prepared: next to the texture, the card keeps smaller versions, each half as wide and high as the last, down to a single pixel (mipmaps). It takes the version whose dots are about as big as the pixel.</p>
<p>That costs a third more memory: 1/4 + 1/16 + 1/64 and so on. And drawing usually gets faster, because neighbouring pixels now read neighbouring places in memory.</p>`,f:[["Now the floor far away is calm, but blurred. Why?","You see it at a flat angle. At 100 metres, a pixel can cover a strip about 10 cm wide and 6 metres long. A mipmap is smaller in both directions, so if it fits the length, it's too coarse for the width. Anisotropic filtering takes several samples along the strip instead."],["The edges of a house flicker too. Do mipmaps help there?","No. They average the inside of a surface, but at an edge the question is which triangle covers the pixel. For that, the card tests several points per pixel (multisampling), or a filter smooths the finished picture, often with the help of the last few pictures."]]}],
["gfx.shaders","gfx.math","hw.gpu"]);

G("shaders",3,"Shaders",
`A shader is a tiny program that runs on the graphics card for every single pixel (or corner of a triangle) at once, deciding its colour or position.`,
`<p>Vertex shaders position vertices; fragment (pixel) shaders compute colours; compute shaders run general parallel work. Written in GLSL, HLSL, WGSL or Metal Shading Language. They implement lighting models (Phong, physically based rendering), texturing, normal mapping, shadows and post-processing. Thinking in shaders means thinking in parallel, per-pixel functions.</p>`,
["Per-vertex and per-pixel programs.","PBR lighting is the modern standard.","Compute shaders for general GPU work."],
[{q:"What's the difference between a vertex shader and a fragment shader?",a:`<p>A vertex shader runs once per vertex to transform positions and pass data along; a fragment shader runs once per covered pixel fragment to compute its final colour using interpolated data, textures and lighting.</p>`,f:[]}],
["gfx.pipeline"]);

G("math",2,"Maths for graphics and games",
`Games are geometry in motion: arrows (vectors) for positions and directions, and grids of numbers (matrices) for moving, rotating and scaling things.`,
`<p>Vectors (add, scale, normalise), <b>dot product</b> (angles, lighting, “is it in front of me?”), <b>cross product</b> (surface normals), matrices for transformations (homogeneous 4×4 for translation, rotation, scale, projection), <b>quaternions</b> for smooth rotations without gimbal lock, interpolation (lerp, slerp), and coordinate spaces (local, world, view, clip).</p>`,
["Dot product: angle and facing.","Cross product: normals.","4×4 matrices compose transforms.","Quaternions for rotation."],
[{q:"How can a game check whether an enemy is in front of the player?",a:`<p>Take the dot product of the player's forward vector and the normalised vector from player to enemy: positive means in front, negative behind; comparing it to cos(half field-of-view) checks whether the enemy is within view.</p>`,f:[]}],
["ml.linalg","gfx.physics"],{code:R`import math
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def norm(v): l = math.hypot(*v); return tuple(x/l for x in v)
forward = (1, 0); player = (0, 0)
for enemy in [(5, 1), (-3, 0), (2, 5)]:
    to = norm((enemy[0]-player[0], enemy[1]-player[1]))
    print(enemy, "in front" if dot(forward, to) > 0 else "behind", round(dot(forward, to), 2))`});

G("gameloop",2,"The game loop",
`A game is a flip-book drawn live: each instant it reads your buttons, moves everything a little, and draws a new page, about 60 times a second.`,
`<p>Loop: process input → update simulation → render. Use a <b>fixed timestep</b> for physics (deterministic, stable) with interpolation for rendering, decoupled from variable frame rates. Architecture patterns: entity-component-system (ECS), scene graphs, state machines for AI, object pooling to avoid allocation hitches. Budget: 16.7 ms per frame at 60 fps.</p>`,
["Input → update → render.","Fixed timestep for physics.","16.7 ms per frame at 60 fps.","ECS for data-oriented design."],
[{q:"Why do games use a fixed timestep for physics?",a:`<p>Physics with variable time steps behaves differently at different frame rates (tunnelling, instability, non-determinism). A fixed step (e.g. 1/60 s) run zero or more times per frame keeps simulation stable and reproducible; rendering interpolates between states.</p>`,f:[]}],
["gfx.physics","lld.state"]);

G("physics",3,"Game physics and collision detection",
`Physics engines nudge every object forward a tiny bit each frame, then check whether anything bumped into anything and push them apart.`,
`<p>Integration (semi-implicit Euler, Verlet) updates velocity and position. Collision detection: a <b>broad phase</b> (spatial grids, quadtrees, bounding volume hierarchies, sweep and prune) finds candidate pairs; a <b>narrow phase</b> tests exact shapes (AABB, circles, SAT, GJK). Then collision response (impulses) and constraints. Engines: Box2D, PhysX, Jolt, Havok.</p>`,
["Broad phase → narrow phase.","Spatial partitioning avoids O(n²) checks.","Small fixed timesteps for stability."],
[{q:"The floor of your level is made of 100 boxes in a row. The hero runs over it and now and then stops, as if there were a step. What's going on?",a:R`<p>The hero gets caught at the seam between two boxes. The engine doesn't know that they form one floor. It only sees "hero overlaps with box 38" and pushes the hero out the shortest way. Normally that's up. But at a seam it can be sideways, and the hero stands still.</p>
<p>In every step of 1/60 second, gravity pulls the hero about 3 mm into the floor. At 3 metres per second, the hero runs 50 mm. If the front edge is then less than 3 mm inside the next box, and the engine hasn't lifted the hero yet, sideways is the shorter way out. That's about one seam in 18, so it looks like chance.</p>
<p>The best repair is one long box for the whole floor. The program can join the tiles when the level loads. A round bottom helps too: a corner then pushes it almost straight up.</p>`,f:[["Couldn't you switch gravity off while the hero stands on the floor?","Then the hero no longer sinks in. But at the edge of a cliff, the hero runs on through the air, until something notices that the floor is gone. So I'd need an extra test in every step anyway. It's easier to repair the floor."]]}],
["gfx.gameloop","gfx.math"]);

G("raytracing",3,"Ray tracing and path tracing",
`Instead of painting triangles onto the screen, shoot a ray from the camera through each pixel and follow it as it bounces around the scene, just as light really travels (in reverse).`,
`<p>Ray tracing computes reflections, refractions, shadows and global illumination physically. <b>Path tracing</b> randomly samples many light paths per pixel (Monte Carlo) for photorealism (film rendering), then denoises. Acceleration structures (BVH) make ray–scene intersection fast; RTX GPUs have dedicated hardware. Real-time games mix rasterisation with ray-traced effects plus AI upscaling and denoising.</p>`,
["Follow light paths per pixel.","BVH accelerates intersections.","Hybrid raster + RT + AI denoising in games."],
[{q:"Why is ray tracing more expensive than rasterisation?",a:R`<p>Because every ray has to search the scene on its own. A rasteriser takes a triangle, works out which pixels it covers, and fills them all. They are neighbours, so each step is a small addition, and the data is already at hand.</p>
<p>A ray tracer asks for every ray: "what do you hit first?". Even with a BVH, that's a walk through a tree with dozens of box tests. And one ray per pixel isn't enough: shadows, reflections and every bounce need more. Full HD has about 2 million pixels. With 4 rays per pixel and 60 pictures per second, that's about 500 million searches per second. Rays that bounce in different directions also read memory all over the place, so caches help less.</p>
<p>For this price, reflections, soft shadows and indirect light come out by themselves, while a rasteriser needs a trick for each. That's why games with ray tracing usually mix the two: they rasterise what the camera sees, and trace only a few rays per pixel for these effects.</p>`}],
["gfx.pipeline"]);

G("bezier",3,"Curves and vector graphics",
`A Bézier curve is a smooth curve pulled by invisible magnets (control points), the same idea behind fonts, logos and drawing apps.`,
`<p>Bézier curves are defined by control points and evaluated by repeated linear interpolation (de Casteljau's algorithm). Quadratic and cubic Béziers power fonts (TrueType, OpenType), SVG paths, CSS easing functions and animation. Vector graphics store shapes, not pixels, so they scale without blur, then get rasterised for display.</p>`,
["Curves from control points via repeated lerp.","Fonts and SVG are Bézier paths.","Vectors scale; pixels don't."],
[{q:"Why do logos and icons often use SVG instead of PNG?",a:`<p>SVG stores shapes mathematically, so it stays crisp at any size and screen density, is usually smaller for simple graphics, and can be styled and animated with CSS.</p>`,f:[]}],
["gfx.math"],{code:R`def lerp(a, b, t): return (a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t)
def bezier(p0, p1, p2, t):            # quadratic, by de Casteljau
    return lerp(lerp(p0, p1, t), lerp(p1, p2, t), t)
print([tuple(round(v, 2) for v in bezier((0, 0), (1, 2), (2, 0), t/4)) for t in range(5)])`});

G("cuda",3,"GPU programming (CUDA)",
`Instead of one very fast worker doing a million additions one by one, you hire a million tiny workers who each do one addition at the same moment.`,
`<p>CUDA kernels run across thousands of threads organised in blocks and grids; each thread computes its index and processes one element. Performance depends on memory access patterns (coalescing), shared memory, occupancy and avoiding divergence. Most developers use higher-level libraries (PyTorch, CuPy, cuBLAS, Triton) rather than raw CUDA, but understanding the model explains why GPUs excel at AI.</p>`,
["Thousands of threads, one element each.","Memory access patterns dominate performance.","Use libraries (PyTorch, Triton) first."],
[{q:"Your program stops with a CUDA error, at a line that only prints a number. Where do you look for the bug?",a:R`<p>In one of the kernels before that line. When the CPU starts a kernel, it only puts it into a queue and goes on at once. So a kernel can fail while the CPU is already many lines further. It hears about the error only at a later call, here when it fetches the number that it wants to print.</p>
<p>To find the place, I start the program with <code>CUDA_LAUNCH_BLOCKING=1</code>. Then the CPU waits after every start, and the error shows up at the right kernel.</p>
<p>Very often, a thread has gone past the end of an array: a table with 10 rows is asked for row 10, or the check <code>if (i &lt; n)</code> is missing. With PyTorch, I also run the same step on the CPU, where the message is usually exact: "index out of range".</p>
<p>After such an error, the GPU accepts nothing more from this program, so I have to start it again.</p>`,f:[["Why doesn't CUDA wait after every start anyway?","Because then one of the two always stands still. While the GPU works, the CPU can already prepare the next kernel, and when the GPU is ready, the next one is waiting in the queue. With many short kernels, the breaks in between can cost more than the work itself. So waiting is only for finding bugs."],["Another kernel reads past its array too, but there's no error, only wrong numbers now and then. How can that be?","The memory behind the array belongs to the same program, for example to another array. So the GPU allows it, and the thread reads numbers that mean something else. There's an error only if the address belongs to nobody. That's why a program without errors can still be wrong, and why I check the index in the kernel."]]}],
["hw.gpu","hw.ai"]);

G("ar",3,"VR and AR",
`VR puts a screen right in front of each eye and moves the picture instantly as you turn your head, so your brain believes you're somewhere else. AR draws digital objects onto the real world.`,
`<p>Headsets render a slightly different image per eye (stereo), at high frame rates (90+ Hz) with very low motion-to-photon latency to avoid nausea. Tracking: IMUs plus cameras (inside-out tracking, SLAM). AR anchors virtual objects to real surfaces using computer vision (ARKit, ARCore, Vision Pro). Techniques: foveated rendering, reprojection, lens distortion correction.</p>`,
["Stereo rendering at 90+ Hz.","Low latency prevents motion sickness.","SLAM for tracking and anchoring."],
[{q:"Why is latency so critical in VR?",a:`<p>If the image lags behind head movement, what the eyes see conflicts with what the inner ear feels, causing motion sickness. Systems target under ~20 ms motion-to-photon latency, using prediction and reprojection.</p>`,f:[]}],
["gfx.pipeline"]);

// ---------- Mobile ----------
M("intro",1,"Mobile development landscape",
`Phone apps can be built in each phone's own language (native) or once for both iPhone and Android with a shared toolkit (cross-platform).`,
`<p><b>Native:</b> iOS (Swift, SwiftUI) and Android (Kotlin, Jetpack Compose): best performance and platform integration. <b>Cross-platform:</b> React Native (JS/TS, native UI components), Flutter (Dart, own rendering engine), Kotlin Multiplatform (shared logic). <b>Web/PWA:</b> installable web apps. Choose based on team skills, performance needs, platform features and time to market.</p>`,
["Native vs cross-platform vs PWA.","Flutter draws its own UI; React Native uses native components.","Consider team skills and platform features."],
[{q:"Native vs cross-platform: how would you decide for a new app?",a:`<p>Cross-platform (Flutter/React Native) for most business apps needing one codebase and fast iteration; native for performance-critical apps (games, heavy media, AR), deep platform integration, or when the team has strong native skills.</p>`,f:[]}],
["mobile.flutter","mobile.rn"]);

M("ios",2,"iOS with Swift and SwiftUI",
`SwiftUI lets you describe an iPhone screen like a recipe: “a list of these items, with a title on top”, and it keeps the screen in sync with your data.`,
`<p>Swift is a safe, fast language (optionals, value types, protocols). SwiftUI is declarative UI driven by state (<code>@State</code>, <code>@Observable</code>, bindings). App lifecycle, navigation stacks, async/await concurrency, Core Data/SwiftData for persistence, URLSession for networking. Distribution through the App Store with review guidelines.</p>`,
["Declarative, state-driven UI.","Optionals make nil handling explicit.","App Store review and guidelines."],
[{q:"What are optionals in Swift and why do they exist?",a:`<p>A type that either holds a value or nil, forcing you to handle absence explicitly (if let, guard let, ??), which eliminates many null-pointer crashes at compile time.</p>`,f:[]}],
["mobile.intro"]);

M("android",2,"Android with Kotlin and Jetpack Compose",
`Jetpack Compose builds Android screens from small functions that describe what to show for the current data.`,
`<p>Kotlin (null safety, coroutines, data classes) with Jetpack Compose (declarative UI). Architecture: MVVM with ViewModel, state flows, repositories, Room (SQLite), WorkManager for background tasks, Hilt for dependency injection. Handle configuration changes, lifecycle, permissions and fragmentation across devices.</p>`,
["Compose = declarative UI.","ViewModel survives configuration changes.","Coroutines for async work."],
[{q:"Why do Android apps use a ViewModel?",a:`<p>To hold UI state and business logic outside the Activity/Composable, so it survives configuration changes like screen rotation and keeps UI code thin and testable.</p>`,f:[]}],
["mobile.lifecycle"]);

M("lifecycle",2,"App lifecycle and background work",
`A phone constantly pauses and closes apps to save battery. Apps must be ready to be interrupted at any moment and pick up where they left off.`,
`<p>Apps move between states (foreground, background, suspended, terminated); Android activities go through onCreate → onStart → onResume → onPause → onStop → onDestroy. Save state when backgrounded; restore it on return. Background work is restricted for battery: use the platform's scheduled work (WorkManager, BGTaskScheduler) and push notifications rather than constant polling.</p>`,
["Expect interruption; save state.","Background execution is limited.","Use push and scheduled tasks."],
[{q:"Why can't a mobile app just keep polling a server in the background?",a:`<p>OSes aggressively suspend background apps to save battery and data; polling would drain power. Use push notifications to wake the app, and OS-scheduled background tasks for periodic sync.</p>`,f:[]}],
["mobile.android","mobile.sd"]);

M("rn",2,"React Native",
`Write your app in JavaScript/TypeScript with React, and it shows real native buttons and lists on both iPhone and Android.`,
`<p>React Native renders native components driven by React. The new architecture (JSI, Fabric, TurboModules) removes the old asynchronous bridge for faster native calls. Expo simplifies building, updating and deploying. Strengths: web developers can ship mobile apps and share logic with web. Watch for performance in heavy animations and native module needs.</p>`,
["React → native components.","Expo for tooling and updates.","New architecture replaced the bridge."],
[{q:"How does React Native differ from a web view app?",a:`<p>It renders real native UI components, not HTML in a web view, giving native look and performance, while app logic runs in JavaScript.</p>`,f:[]}],
["web.react","mobile.intro"]);

M("flutter",2,"Flutter",
`Flutter paints every pixel of the app itself, like a game engine, so the app looks identical on every phone.`,
`<p>Flutter uses Dart and its own rendering engine (Impeller on phones, Skia in the browser) to draw widgets, giving consistent UI and high performance across iOS, Android, web and desktop. Everything is a widget; state management via setState, Provider, Riverpod or Bloc. Hot reload speeds development. Trade-offs: larger app size, non-native look unless themed, and Dart as an extra language.</p>`,
["Own rendering engine → consistent UI.","Everything is a widget.","Hot reload."],
[{q:"Flutter vs React Native?",a:`<p>Flutter draws its own UI with Dart, giving pixel-consistent results and strong performance; React Native maps to native components with JS/TS, sharing skills with web teams. Choose based on team skills, UI requirements and ecosystem.</p>`,f:[]}],
["mobile.intro"]);

M("pwa",1,"Progressive web apps",
`A website that can be installed on your home screen, works offline and can send notifications, like an app, but delivered through the web.`,
`<p>PWAs use a web app manifest (name, icons, display mode) and a <b>service worker</b> (a script that intercepts network requests, enabling offline caching and background sync), served over HTTPS. Pros: one codebase, instant updates, no app store. Cons: limited access to some device features, especially on iOS. This course is itself a PWA.</p>`,
["Manifest + service worker + HTTPS.","Service worker caches for offline use.","No app store needed."],
[{q:"How does a PWA work offline?",a:`<p>A service worker caches the app shell and data on first load and intercepts later requests, serving cached responses when the network is unavailable (cache-first or network-first strategies), then syncing when connectivity returns.</p>`,f:[]}],
["web.how"]);

M("sd",3,"Mobile system design",
`Designing an app that works on slow networks, flaky connections and small batteries, and still feels instant.`,
`<p>Mobile-specific concerns: offline-first data (local database as source of truth, sync queues, conflict resolution), network efficiency (pagination, caching, compression, batching), image loading and caching, push notifications, background sync limits, app architecture (MVVM/MVI, modularisation), release management (staged rollouts, feature flags, forced updates, backwards-compatible APIs since old app versions live for years), analytics and crash reporting.</p>`,
["Offline-first with sync.","Old app versions live for years: version APIs.","Staged rollouts + feature flags.","Battery and data efficiency."],
[{q:"Design an offline-capable notes app.",a:R`<p>The database on the phone is the source of truth for the screen. The app reads and writes there, and never waits for the network.</p>
<p>Each change is saved with an entry in an outbox: "not sent yet", with an ID. The app sends these entries in order and removes one only when the server has confirmed it. If that answer gets lost, it sends the entry again, and the server recognises the ID. In the other direction it asks: "What's new or deleted since change 812?"</p>
<p>This runs when the app opens, and in the background: on Android as one WorkManager job that waits for a network, on the iPhone as a background task. A push can start the fetching.</p>
<p>If two devices changed different fields, both changes stay. If it's the same text, the user sees both and chooses. A small sign shows what hasn't been sent yet.</p>`,f:[]}],
["mobile.lifecycle","hld.dropbox"]);
}
