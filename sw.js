// Service worker: makes the course installable and usable offline.
// VERSION is replaced with the commit id on deploy, so each release gets a fresh app-shell cache.
const VERSION = "dev";
const SHELL = "tic-shell-" + VERSION;
const PYODIDE = "tic-pyodide";   // versioned CDN files: never change, kept across releases

// Every script index.html loads (tests/content.js checks this list stays in sync).
const SHELL_FILES = [
  "./", "index.html", "manifest.webmanifest", "css/site.css",
  "vendor/fonts/hanken-grotesk.woff2", "vendor/fonts/jetbrains-mono.woff2", "vendor/fonts/atkinson-400.woff2", "vendor/fonts/atkinson-700.woff2",
  "vendor/codemirror.js", "content/dsa-a.js", "content/dsa-b.js",
  "content/dsa-c.js", "content/dsa-d.js", "content/lld.js", "content/topics.js",
  "content/lessons.js", "js/lesson.js", "content/practice/learn.js", "content/learn/warm.js",
  "content/learn/arrays.js", "content/learn/strings.js", "content/learn/two.js",
  "content/learn/window.js", "content/learn/stack.js", "content/atlas/domains.js",
  "content/atlas/c-method.js", "content/atlas/c-python.js", "content/atlas/c-dsa.js",
  "content/atlas/c-design.js", "content/atlas/c-hld.js", "content/atlas/c-core.js",
  "content/atlas/c-ai.js", "content/atlas/c-eng.js", "content/atlas/c-more.js",
  "content/atlas/c-people.js", "content/atlas/videos.js", "content/atlas/pvideos.js", "content/atlas/novid.js",
  "content/atlas/path.js", "content/atlas/trends.js", "content/atlas/x-method.js", "content/atlas/x-python.js", "content/atlas/x-dsa1.js", "content/atlas/x-dsa2.js", "content/atlas/x-lld.js", "content/atlas/x-hld1.js", "content/atlas/x-hld2.js", "content/atlas/x-db.js", "content/atlas/x-os.js", "content/atlas/x-hw.js", "content/atlas/x-web.js", "content/atlas/x-cloud.js", "content/atlas/x-eng.js", "content/atlas/x-ai.js", "content/atlas/x-people.js", "content/atlas/z-swe.js", "content/atlas/z-gfx.js", "content/atlas/z-mobile.js", "content/atlas/z-behav.js", "content/atlas/z-career.js", "content/atlas/z-web.js", "content/atlas/z-cloud.js", "content/atlas/z-sec.js", "content/atlas/z-ml.js", "content/atlas/z-llm.js", "content/atlas/z-data.js", "content/atlas/z-net.js", "content/atlas/z-hw.js", "content/atlas/z-os.js", "content/atlas/z-hld.js", "content/atlas/z-hld2.js", "content/atlas/z-hld3.js", "content/atlas/z-db.js", "content/atlas/z-dist.js", "content/atlas/z-dsa.js", "content/atlas/z-dsa2.js", "content/atlas/z-lld2.js", "content/atlas/z-lld.js", "content/atlas/z-py.js", "content/atlas/z-lang.js", "content/atlas/z-method.js", "content/atlas/y-pydeep.js", "content/atlas/teachers.js", "content/atlas/y-hld2.js", "content/atlas/y-hld.js", "content/atlas/y-lld2.js", "content/atlas/y-lld.js", "content/atlas/y-db.js", "content/atlas/y-dist.js", "content/atlas/y-dsa2.js", "content/atlas/y-dsa.js", "content/atlas/y-py.js", "content/atlas/y-method.js", "content/atlas/w-short.js",
  "content/walk-a.js", "content/walk-b.js", "content/walk-c.js",
  "content/practice/topics.js", "content/practice/python-a.js", "content/practice/python-b.js",
  "content/practice/python-c.js",
  "content/practice/method.js",
  "content/practice/dsa-a.js",
  "content/practice/lc.js",
  "content/practice/dsa-b.js",
  "content/practice/sql.js",
  "content/practice/os.js",
  "content/practice/hw.js",
  "content/practice/net.js",
  "content/practice/lld.js",
  "content/practice/sysd-a.js",
  "content/practice/sysd-b.js",
  "content/practice/ml-a.js",
  "content/practice/ml-b.js",
  "content/practice/ml-c.js",
  "content/practice/web.js",
  "content/practice/sec.js",
  "content/practice/eng-a.js",
  "content/practice/eng-b.js",
  "content/practice/soft.js",
  "content/practice/more-method.js",
  "content/practice/more-pydeep.js",
  "content/practice/more-lld.js",
  "content/practice/more-hld.js",
  "content/practice/more-dist.js",
  "content/practice/more-sys.js",
  "content/practice/more-ml.js",
  "content/practice/more-llm.js",
  "content/practice/more-eng-a.js",
  "content/practice/more-eng-b.js",
  "content/practice/more-soft.js",
  "content/practice/build.js",
  "content/practice/ladder-method.js",
  "content/practice/ladder-py.js",
  "content/practice/build-method.js",
  "content/practice/build-py.js",
  "content/practice/ladder-dsa.js",
  "content/practice/build-dsa.js",
  "content/practice/build-dsa2.js",
  "content/practice/ladder-dist.js",
  "content/practice/build-dist.js",
  "content/practice/ladder-db.js",
  "content/practice/build-db.js",
  "content/practice/ladder-lld.js",
  "content/practice/ladder-lld2.js",
  "content/practice/build-lld.js",
  "content/practice/build-lld2.js",
  "content/practice/ladder-hld.js",
  "content/practice/ladder-hld2.js",
  "content/practice/ladder-hld3.js",
  "content/practice/build-hld.js",
  "content/practice/build-hld2.js",
  "content/practice/ladder-pydeep.js",
  "content/practice/build-pydeep.js",
  "content/practice/hints-method.js",
  "content/practice/hints-lang.js",
  "content/practice/hints-py.js",
  "content/practice/hints-lld.js",
  "content/practice/hints-lld2.js",
  "content/practice/hints-lld3.js",
  "content/practice/hints-dsa.js",
  "content/practice/hints-dsa2.js",
  "content/practice/hints-dsa3.js",
  "content/practice/hints-dist.js",
  "content/practice/hints-db.js",
  "content/practice/hints-hld.js",
  "content/practice/hints-hld2.js",
  "content/practice/hints-hld3.js",
  "content/practice/hints-os.js",
  "content/practice/hints-os2.js",
  "content/practice/hints-net.js",
  "content/practice/hints-net2.js",
  "content/practice/hints-hw.js",
  "content/practice/hints-hw2.js",
  "content/practice/hints-ml.js",
  "content/practice/hints-ml2.js",
  "content/practice/hints-llm.js",
  "content/practice/hints-llm2.js",
  "content/practice/hints-llm3.js",
  "content/practice/hints-data.js",
  "content/practice/hints-data2.js",
  "content/practice/hints-web.js",
  "content/practice/hints-web2.js",
  "content/practice/hints-cloud.js",
  "content/practice/hints-cloud2.js",
  "content/practice/hints-sec.js",
  "content/practice/hints-sec2.js",
  "content/practice/hints-behav.js",
  "content/practice/hints-behav-2.js",
  "content/practice/hints-career.js",
  "content/practice/hints-swe.js",
  "content/practice/hints-swe2.js",
  "content/practice/hints-gfx.js",
  "content/practice/hints-gfx2.js",
  "content/practice/hints-mobile.js", "content/practice/more-tests.js", "content/practice/cons-1.js", "content/practice/cons-2.js", "content/practice/cons-3.js", "content/practice/cons-4.js", "content/practice/cons-5.js", "content/practice/cons-6.js", "content/practice/cons-7.js", "content/practice/levels.js",
  "js/art.js",
  "js/play.js",
  "content/play/list.js",
  "content/play/behav1.js",
  "content/play/behav2.js",
  "content/play/career1.js",
  "content/play/cloud1.js",
  "content/play/cloud2.js",
  "content/play/data1.js",
  "content/play/data2.js",
  "content/play/db1.js",
  "content/play/db2.js",
  "content/play/db3.js",
  "content/play/dist1.js",
  "content/play/dist2.js",
  "content/play/dsa1.js",
  "content/play/dsa2.js",
  "content/play/dsa3.js",
  "content/play/dsa4.js",
  "content/play/dsa5.js",
  "content/play/gfx1.js",
  "content/play/gfx2.js",
  "content/play/hld1.js",
  "content/play/hld2.js",
  "content/play/hld3.js",
  "content/play/hld4.js",
  "content/play/hld5.js",
  "content/play/hld6.js",
  "content/play/hw1.js",
  "content/play/hw2.js",
  "content/play/lang1.js",
  "content/play/lang2.js",
  "content/play/lld1.js",
  "content/play/lld2.js",
  "content/play/lld3.js",
  "content/play/lld4.js",
  "content/play/llm1.js",
  "content/play/llm2.js",
  "content/play/llm3.js",
  "content/play/method1.js",
  "content/play/method2.js",
  "content/play/ml1.js",
  "content/play/ml2.js",
  "content/play/ml3.js",
  "content/play/mobile1.js",
  "content/play/mobile2.js",
  "content/play/net1.js",
  "content/play/net2.js",
  "content/play/os1.js",
  "content/play/os2.js",
  "content/play/py1.js",
  "content/play/py2.js",
  "content/play/pydeep1.js",
  "content/play/pydeep2.js",
  "content/play/sec1.js",
  "content/play/sec2.js",
  "content/play/swe1.js",
  "content/play/swe2.js",
  "content/play/web1.js",
  "content/play/web2.js",
  "content/play/web3.js",
  "content/depth/list.js",
  "content/depth/behav1.js",
  "content/depth/behav2.js",
  "content/depth/career1.js",
  "content/depth/cloud1.js",
  "content/depth/cloud2.js",
  "content/depth/data1.js",
  "content/depth/data2.js",
  "content/depth/db1.js",
  "content/depth/db2.js",
  "content/depth/db3.js",
  "content/depth/dist1.js",
  "content/depth/dist2.js",
  "content/depth/dsa1.js",
  "content/depth/dsa2.js",
  "content/depth/dsa3.js",
  "content/depth/dsa4.js",
  "content/depth/dsa5.js",
  "content/depth/gfx1.js",
  "content/depth/gfx2.js",
  "content/depth/hld1.js",
  "content/depth/hld2.js",
  "content/depth/hld3.js",
  "content/depth/hld4.js",
  "content/depth/hld5.js",
  "content/depth/hld6.js",
  "content/depth/hw1.js",
  "content/depth/hw2.js",
  "content/depth/lang1.js",
  "content/depth/lang2.js",
  "content/depth/lld1.js",
  "content/depth/lld2.js",
  "content/depth/lld3.js",
  "content/depth/lld4.js",
  "content/depth/llm1.js",
  "content/depth/llm2.js",
  "content/depth/llm3.js",
  "content/depth/method1.js",
  "content/depth/method2.js",
  "content/depth/ml1.js",
  "content/depth/ml2.js",
  "content/depth/ml3.js",
  "content/depth/mobile1.js",
  "content/depth/mobile2.js",
  "content/depth/net1.js",
  "content/depth/net2.js",
  "content/depth/os1.js",
  "content/depth/os2.js",
  "content/depth/py1.js",
  "content/depth/py2.js",
  "content/depth/py3.js",
  "content/depth/pydeep1.js",
  "content/depth/pydeep2.js",
  "content/depth/sec1.js",
  "content/depth/sec2.js",
  "content/depth/swe1.js",
  "content/depth/swe2.js",
  "content/depth/web1.js",
  "content/depth/web2.js",
  "content/depth/web3.js",
  "content/hints/list.js",
  "content/hints/behav1.js",
  "content/hints/behav2.js",
  "content/hints/career1.js",
  "content/hints/cloud1.js",
  "content/hints/cloud2.js",
  "content/hints/data1.js",
  "content/hints/data2.js",
  "content/hints/db1.js",
  "content/hints/db2.js",
  "content/hints/db3.js",
  "content/hints/dist1.js",
  "content/hints/dist2.js",
  "content/hints/dsa1.js",
  "content/hints/dsa2.js",
  "content/hints/dsa3.js",
  "content/hints/dsa4.js",
  "content/hints/dsa5.js",
  "content/hints/gfx1.js",
  "content/hints/gfx2.js",
  "content/hints/hld1.js",
  "content/hints/hld2.js",
  "content/hints/hld3.js",
  "content/hints/hld4.js",
  "content/hints/hld5.js",
  "content/hints/hld6.js",
  "content/hints/hw1.js",
  "content/hints/hw2.js",
  "content/hints/lang1.js",
  "content/hints/lang2.js",
  "content/hints/lld1.js",
  "content/hints/lld2.js",
  "content/hints/lld3.js",
  "content/hints/lld4.js",
  "content/hints/llm1.js",
  "content/hints/llm2.js",
  "content/hints/llm3.js",
  "content/hints/method1.js",
  "content/hints/method2.js",
  "content/hints/ml1.js",
  "content/hints/ml2.js",
  "content/hints/ml3.js",
  "content/hints/mobile1.js",
  "content/hints/mobile2.js",
  "content/hints/net1.js",
  "content/hints/net2.js",
  "content/hints/os1.js",
  "content/hints/os2.js",
  "content/hints/py1.js",
  "content/hints/py2.js",
  "content/hints/py3.js",
  "content/hints/pydeep1.js",
  "content/hints/pydeep2.js",
  "content/hints/sec1.js",
  "content/hints/sec2.js",
  "content/hints/swe1.js",
  "content/hints/swe2.js",
  "content/hints/web1.js",
  "content/hints/web2.js",
  "content/hints/web3.js",
  "js/icons.js", "js/shapes.js", "js/motion.js", "js/store.js", "js/sync.js", "js/ai.js", "js/atlas.js", "js/course.js", "js/walk.js",
  "js/examples.js", "js/solve.js", "js/app.js", "js/find.js", "js/mypath.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png",
  "icons/apple-touch-icon.png", "icons/favicon-32.png",
];

self.addEventListener("install", event => {
  // Load each file fresh from the network ("reload"), so a new release never mixes in stale browser-cached files.
  // Files are fetched a few at a time, and open pages are told how far the download is (for their progress bar).
  // If any file fails, the whole install fails and its half-filled cache is removed.
  event.waitUntil((async () => {
    const c = await caches.open(SHELL), total = SHELL_FILES.length;
    let done = 0;
    const tell = async () => {
      for (const cl of await self.clients.matchAll({ includeUncontrolled: true, type: "window" })) cl.postMessage({ type: "tic-upd", done, total });
    };
    try {
      for (let i = 0; i < total; i += 6) {
        const part = SHELL_FILES.slice(i, i + 6);
        await c.addAll(part.map(u => new Request(u, { cache: "reload" })));
        done += part.length;
        await tell();
      }
    } catch (e) {
      await caches.delete(SHELL);
      throw e;
    }
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("tic-shell-") && k !== SHELL || k === "tic-runtime") await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

// Every file of the app comes from this version's own cache, so a page never mixes old and new files.
// A new release installs in the background; the page then asks ("Update now" or "Later") before it takes over.
async function fromShell(req, isPage) {
  const cache = await caches.open(SHELL);
  const hit = isPage ? await cache.match("index.html") : await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok && !isPage) cache.put(req, res.clone());
    return res;
  } catch (e) {
    return Response.error();
  }
}

async function cacheFirst(req, name) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") (await caches.open(name)).put(req, res.clone());
  return res;
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  const scope = new URL(self.registration.scope).pathname;
  const isAppPage = url.origin === location.origin && (url.pathname === scope || url.pathname === scope + "index.html");
  if (req.mode === "navigate" && isAppPage) {
    event.respondWith(fromShell(req, true));
  } else if (url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/pyodide/")) {
    event.respondWith(cacheFirst(req, PYODIDE));
  } else if (url.origin === location.origin) {
    event.respondWith(fromShell(req, false));
  }
  // Anything else (links to other sites) goes straight to the network.
});
