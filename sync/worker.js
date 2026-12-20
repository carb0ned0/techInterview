// Sync server for the course: stores encrypted progress blobs, nothing else.
// The browser encrypts everything with the person's sync code before upload, so this
// Worker only ever sees an id (a SHA-256 hash) and unreadable bytes.
//
// GET    /v1/:id   -> 200 blob (header X-Version) | 404
// PUT    /v1/:id   body = blob, header If-Match: <version> ("0" to create) -> 200 {version} | 409 {version}
// DELETE /v1/:id   -> 200 | 404
const MAX = 1024 * 1024; // 1 MB per person
const ID = /^\/v1\/([0-9a-f]{64})$/;

function allowed(origin, env) {
  if (!origin) return null;
  const list = String(env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  if (list.includes(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return null;
}

function reply(body, status, origin, extra) {
  const h = new Headers(extra || {});
  if (origin) {
    h.set("Access-Control-Allow-Origin", origin);
    h.set("Vary", "Origin");
    h.set("Access-Control-Expose-Headers", "X-Version");
  }
  h.set("Cache-Control", "no-store");
  h.set("X-Content-Type-Options", "nosniff");
  return new Response(body, { status, headers: h });
}
// D1 doesn't round-trip raw byte arrays reliably, so blobs are stored as base64 text.
function toB64(bytes) { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
function fromStored(v) {
  if (typeof v === "string") { const s = atob(v), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  return Uint8Array.from(v || []);
}
const json = (obj, status, origin) => reply(JSON.stringify(obj), status, origin, { "Content-Type": "application/json" });

export default {
  async fetch(req, env) {
    const origin = allowed(req.headers.get("Origin"), env);
    const url = new URL(req.url);
    if (req.method === "OPTIONS") {
      if (!origin) return reply(null, 403, null);
      return reply(null, 204, origin, {
        "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, If-Match",
        "Access-Control-Max-Age": "86400",
      });
    }
    // Browsers on other sites get no CORS headers, so they can't read or write.
    if (req.headers.get("Origin") && !origin) return json({ error: "origin not allowed" }, 403, null);
    if (url.pathname === "/" || url.pathname === "/v1") return json({ ok: true, service: "techinterview-sync" }, 200, origin);
    const m = ID.exec(url.pathname);
    if (!m) return json({ error: "not found" }, 404, origin);
    const id = m[1];

    if (req.method === "GET") {
      const row = await env.DB.prepare("SELECT data, updated FROM blobs WHERE id = ?").bind(id).first();
      if (!row) return json({ error: "not found" }, 404, origin);
      return reply(fromStored(row.data), 200, origin, { "Content-Type": "application/octet-stream", "X-Version": String(row.updated) });
    }

    if (req.method === "PUT") {
      const expect = req.headers.get("If-Match");
      if (!expect || !/^\d{1,16}$/.test(expect)) return json({ error: "If-Match header required" }, 428, origin);
      const len = +req.headers.get("Content-Length") || 0;
      if (len > MAX) return json({ error: "too large" }, 413, origin);
      const body = new Uint8Array(await req.arrayBuffer());
      if (body.length > MAX) return json({ error: "too large" }, 413, origin);
      if (body.length < 29) return json({ error: "empty" }, 400, origin);
      const cur = await env.DB.prepare("SELECT updated FROM blobs WHERE id = ?").bind(id).first();
      const have = cur ? Number(cur.updated) : 0;
      if (String(have) !== expect) return json({ error: "conflict", version: String(have) }, 409, origin);
      const next = Math.max(Date.now(), have + 1);
      const res = have === 0
        ? await env.DB.prepare("INSERT INTO blobs (id, data, updated) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING").bind(id, toB64(body), next).run()
        : await env.DB.prepare("UPDATE blobs SET data = ?, updated = ? WHERE id = ? AND updated = ?").bind(toB64(body), next, id, have).run();
      if (!res.meta || res.meta.changes !== 1) return json({ error: "conflict" }, 409, origin);
      return json({ version: String(next) }, 200, origin);
    }

    if (req.method === "DELETE") {
      const res = await env.DB.prepare("DELETE FROM blobs WHERE id = ?").bind(id).run();
      return json({ deleted: !!(res.meta && res.meta.changes) }, res.meta && res.meta.changes ? 200 : 404, origin);
    }

    return json({ error: "method not allowed" }, 405, origin);
  },
};
