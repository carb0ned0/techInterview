"use strict";
// AI helper. Inside the Claude artifact the page can ask Claude directly (claude.use("sample")).
// Everywhere else (the website, the installed app) every AI button still works: it builds the
// same prompt and offers to copy it or open it in Claude, so nothing depends on a key.
const AI = (() => {
  let sample = null, limits = null, tried = false, waiters = [];
  const api = {
    ready: false,      // true once Claude can be asked from this page
    search: false,     // true if live web search is available (for tech trends)
    onReady(fn) { if (api.ready) fn(); else waiters.push(fn); },
    // ask(input, {onText, webSearch, signal}) -> {text, sources}
    async ask(input, opts = {}) {
      if (!sample) throw Object.assign(new Error("AI is not available here"), { code: "unavailable" });
      const o = { cache: false };
      if (opts.onText) o.onText = opts.onText;
      if (opts.signal) o.signal = opts.signal;
      if (opts.webSearch && api.search) o.webSearch = true;
      if (opts.tier) o.modelTier = opts.tier;
      const r = await sample(input, o);
      return { text: r.text || "", sources: r.sources || [] };
    },
    // a link that opens the prompt in Claude (the website fallback)
    openLink(prompt) { return "https://claude.ai/new?q=" + encodeURIComponent(prompt.slice(0, 6000)); },
  };
  async function connect(tries = 0) {
    if (!(window.claude && typeof window.claude.use === "function")) {
      if (tries < 20) setTimeout(() => connect(tries + 1), 300);
      return;
    }
    if (tried) return; tried = true;
    try {
      sample = await window.claude.use("sample");
      if (!sample) return;
      try { limits = await sample.limits(); } catch (e) { limits = null; }
      api.ready = true; api.search = !!(limits && limits.webSearch);
      waiters.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } });
    } catch (e) { console.warn("AI unavailable", e); }
  }
  setTimeout(connect, 0);
  return api;
})();

// Tiny, safe markdown → HTML for AI answers: everything is escaped first, then a few
// patterns (code blocks, inline code, bold, headings, lists, links to https) are turned on.
function mdLite(src) {
  const e = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const blocks = [];
  let s = String(src || "").replace(/```[a-zA-Z0-9]*\n?([\s\S]*?)```/g, (_, code) => { blocks.push(code.replace(/\n$/, "")); return "\u0000" + (blocks.length - 1) + "\u0000"; });
  s = e(s);
  s = s.replace(/`([^`\n]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]\n]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = []; let list = null;
  for (const line of s.split("\n")) {
    const h = line.match(/^#{1,4}\s+(.*)/), li = line.match(/^\s*(?:[-*]|\d+[.)])\s+(.*)/);
    if (li) { if (!list) { list = []; } list.push(`<li>${li[1]}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (h) out.push(`<h4>${h[1]}</h4>`);
    else if (line.trim()) out.push(`<p>${line}</p>`);
  }
  if (list) out.push(`<ul>${list.join("")}</ul>`);
  return out.join("").replace(/\u0000(\d+)\u0000/g, (_, i) => `<pre><code>${e(blocks[+i])}</code></pre>`);
}

// An AI panel that works with or without Claude.
// mountAI(el, {title, prompt: () => string, chat: bool, placeholder, webSearch})
function mountAI(el, cfg) {
  const id = "ai" + Math.random().toString(36).slice(2, 8);
  el.classList.add("aibox");
  el.innerHTML = `<div class="aihead"><b>🤖 ${cfg.title || "Ask AI"}</b><span class="small ai-state"></span></div>
    ${cfg.input ? `<textarea class="ai-in" id="${id}-in" rows="${cfg.rows || 4}" placeholder="${cfg.placeholder || ""}"></textarea>` : ""}
    <div class="acts ai-acts"><button type="button" class="go ai-go">${cfg.button || "Ask"}</button>
    <button type="button" class="ai-copy">📋 Copy prompt</button><a class="btn ai-open" target="_blank" rel="noopener">Open in Claude ↗</a>
    <button type="button" class="ai-stop" hidden>■ Stop</button></div>
    <div class="ai-out" aria-live="polite"></div>`;
  const go = el.querySelector(".ai-go"), copy = el.querySelector(".ai-copy"), open = el.querySelector(".ai-open"),
    stop = el.querySelector(".ai-stop"), out = el.querySelector(".ai-out"), state = el.querySelector(".ai-state"),
    inp = el.querySelector(".ai-in");
  let history = [], ctrl = null;
  const build = () => cfg.prompt(inp ? inp.value.trim() : "", history.length === 0);
  const draw = () => {
    go.hidden = !AI.ready; open.hidden = AI.ready;
    state.textContent = AI.ready ? (cfg.webSearch && AI.search ? "Claude · live web search" : "Claude") : "Copy the prompt into any AI chat";
  };
  draw(); AI.onReady(draw);
  copy.addEventListener("click", () => {
    const p = build(); if (!p) return;
    navigator.clipboard.writeText(p).then(() => { copy.textContent = "✓ Copied"; setTimeout(() => copy.textContent = "📋 Copy prompt", 1500); },
      () => { out.innerHTML = `<pre class="plain">${esc(p)}</pre>`; });
  });
  open.addEventListener("mousedown", () => { open.href = AI.openLink(build()); });
  open.addEventListener("focus", () => { open.href = AI.openLink(build()); });
  stop.addEventListener("click", () => { if (ctrl) ctrl.abort(); });
  go.addEventListener("click", async () => {
    const p = build(); if (!p) { if (inp) inp.focus(); return; }
    const turn = document.createElement("div"); turn.className = "ai-turn";
    if (cfg.chat && inp && inp.value.trim()) { const u = document.createElement("div"); u.className = "ai-me"; u.textContent = inp.value.trim(); out.appendChild(u); }
    out.appendChild(turn); turn.innerHTML = `<div class="stline"><span class="spin"></span>Thinking…</div>`;
    const msgs = cfg.chat ? history.concat([{ role: "user", content: p }]) : p;
    go.disabled = true; stop.hidden = false; ctrl = new AbortController();
    try {
      const r = await AI.ask(msgs, { signal: ctrl.signal, webSearch: cfg.webSearch, onText: ({ text }) => { turn.innerHTML = mdLite(text); } });
      turn.innerHTML = mdLite(r.text);
      if (r.sources && r.sources.length) {
        const src = document.createElement("div"); src.className = "ai-src small";
        src.innerHTML = "Sources: " + r.sources.filter(s => /^https?:\/\//.test(s.url)).slice(0, 8)
          .map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>`).join(" · ");
        turn.appendChild(src);
      }
      if (cfg.chat) { history = msgs.concat([{ role: "assistant", content: r.text }]); if (inp) inp.value = ""; }
      if (cfg.onAnswer) cfg.onAnswer(r.text);
    } catch (e) {
      const why = e && e.code === "rate_limited" ? "You've hit the AI limit for now. Try again in a little while."
        : e && e.code === "not_granted" ? "AI isn't allowed for this page. Use Copy prompt instead."
        : e && e.name === "AbortError" ? "Stopped." : "The AI couldn't answer this time. Use Copy prompt, or try again.";
      turn.innerHTML = `<p class="small">${why}</p>`;
    } finally { go.disabled = false; stop.hidden = true; ctrl = null; }
  });
  if (inp && cfg.chat) inp.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) go.click(); });
  const ctl = { reset() { history = []; out.innerHTML = ""; }, setButton(t) { go.textContent = t; } };
  if (cfg.after) cfg.after(ctl);
  return ctl;
}
