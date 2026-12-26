// Service worker: makes the course installable and usable offline.
// VERSION is replaced with the commit id on deploy, so each release gets a fresh app-shell cache.
const VERSION = "dev";
const SHELL = "tic-shell-" + VERSION;
const RUNTIME = "tic-runtime";   // fonts and other same-site files fetched later
const PYODIDE = "tic-pyodide";   // versioned CDN files: never change, kept across releases

// Every script index.html loads (tests/content.js checks this list stays in sync).
const SHELL_FILES = [
  "./", "index.html", "manifest.webmanifest", "css/site.css",
  "vendor/codemirror.js", "content/dsa-a.js", "content/dsa-b.js",
  "content/dsa-c.js", "content/dsa-d.js", "content/lld.js", "content/topics.js",
  "content/lessons.js", "js/lesson.js", "content/learn/warm.js",
  "content/learn/arrays.js", "content/learn/strings.js", "content/learn/two.js",
  "content/learn/window.js", "content/learn/stack.js", "content/atlas/domains.js",
  "content/atlas/c-method.js", "content/atlas/c-python.js", "content/atlas/c-dsa.js",
  "content/atlas/c-design.js", "content/atlas/c-hld.js", "content/atlas/c-core.js",
  "content/atlas/c-ai.js", "content/atlas/c-eng.js", "content/atlas/c-more.js",
  "content/atlas/c-people.js", "content/atlas/videos.js", "content/atlas/pvideos.js", "content/atlas/novid.js",
  "content/atlas/path.js", "content/atlas/trends.js", "content/atlas/x-method.js", "content/atlas/x-python.js", "content/atlas/x-dsa1.js", "content/atlas/x-dsa2.js", "content/atlas/x-lld.js", "content/atlas/x-hld1.js", "content/atlas/x-hld2.js", "content/atlas/x-db.js", "content/atlas/x-os.js", "content/atlas/x-hw.js", "content/atlas/x-web.js", "content/atlas/x-cloud.js", "content/atlas/x-eng.js", "content/atlas/x-ai.js", "content/atlas/x-people.js", "content/atlas/z-swe.js", "content/atlas/z-gfx.js", "content/atlas/z-mobile.js", "content/atlas/z-behav.js", "content/atlas/z-career.js", "content/atlas/z-web.js", "content/atlas/z-cloud.js", "content/atlas/z-sec.js", "content/atlas/z-ml.js", "content/atlas/z-llm.js", "content/atlas/z-data.js", "content/atlas/z-net.js", "content/atlas/z-hw.js", "content/atlas/z-os.js", "content/atlas/z-hld.js", "content/atlas/z-hld2.js", "content/atlas/z-hld3.js", "content/atlas/z-db.js", "content/atlas/z-dist.js", "content/atlas/z-dsa.js", "content/atlas/z-dsa2.js", "content/atlas/z-lld2.js", "content/atlas/z-lld.js", "content/atlas/z-py.js", "content/atlas/z-lang.js", "content/atlas/z-method.js", "content/atlas/y-pydeep.js", "content/atlas/teachers.js", "content/atlas/y-hld2.js", "content/atlas/y-hld.js", "content/atlas/y-lld2.js", "content/atlas/y-lld.js", "content/atlas/y-db.js", "content/atlas/y-dist.js", "content/atlas/y-dsa2.js", "content/atlas/y-dsa.js", "content/atlas/y-py.js", "content/atlas/y-method.js",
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
  "content/play/hld1.js",
  "content/play/hld2.js",
  "content/play/hld3.js",
  "content/play/hw1.js",
  "content/play/hw2.js",
  "content/play/lang1.js",
  "content/play/lang2.js",
  "content/play/lld1.js",
  "content/play/lld2.js",
  "content/play/lld3.js",
  "content/play/lld4.js",
  "content/play/llm1.js",
  "content/play/method1.js",
  "content/play/method2.js",
  "content/play/ml1.js",
  "content/play/net1.js",
  "content/play/net2.js",
  "content/play/os1.js",
  "content/play/os2.js",
  "content/play/py1.js",
  "content/play/py2.js",
  "content/play/pydeep1.js",
  "content/play/pydeep2.js",
  "content/play/swe1.js",
  "js/icons.js", "js/shapes.js", "js/store.js", "js/sync.js", "js/ai.js", "js/atlas.js", "js/course.js",
  "js/examples.js", "js/solve.js", "js/app.js",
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
    for (const k of await caches.keys()) if (k.startsWith("tic-shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

// Every file of the app comes from this version's own cache, so a page never mixes old and new files.
// A new release installs in the background; the page then offers "Reload" to switch to it.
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

async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name);
  const hit = await caches.match(req);
  const fresh = fetch(req).then(res => {
    if (res.ok || res.type === "opaque") cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || fresh;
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
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(req, RUNTIME));
  } else if (url.origin === location.origin) {
    event.respondWith(fromShell(req, false));
  }
  // Anything else (links to other sites) goes straight to the network.
});
