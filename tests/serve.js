// Serves the site's own files on 127.0.0.1 (this computer only, on a free port), for checks that need a real address:
// reloading a page, installing the app, offline use. Other files in the folder are not served.
const fs = require("fs"), path = require("path"), http = require("http");
const SITE = ["index.html", "manifest.webmanifest", "sw.js", "css", "js", "content", "vendor", "icons"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };
// serve(folder) gives {url, close}. The site is at /techInterview/, as on GitHub Pages.
function serve(dir, base = "/techInterview/") {
  const srv = http.createServer((req, res) => {
    const no = () => { res.writeHead(404); res.end("not found"); };
    let p; try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch (e) { return no(); }
    if (!p.startsWith(base)) return no();
    const rel = path.normalize(p.slice(base.length) || "index.html"), f = path.join(dir, rel);
    if (!SITE.includes(rel.split(path.sep)[0]) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return no();
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-cache" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok, fail) => { srv.on("error", fail); srv.listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${srv.address().port}${base}`, close: () => { srv.close(); srv.closeAllConnections(); } })); });
}
module.exports = { SITE, serve };
