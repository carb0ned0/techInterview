"use strict";
// AI helper. Inside the Claude artifact the page can ask Claude directly (claude.use("sample")).
// Everywhere else (the website, the installed app) every AI button still works: it builds the
// same prompt for you to copy and paste into any AI chat you like, so nothing depends on a key.
const AI = (() => {
  let sample = null, limits = null, tried = false, waiters = [];
  const api = {
    ready: false,      // true once Claude can be asked from this page
    search: false,     // true if live web search is available (for tech trends)
    onReady(fn) { if (api.ready) fn(); else if (waiters) waiters.push(fn); },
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
  };
  async function connect(tries = 0) {
    if (!(window.claude && typeof window.claude.use === "function")) {
      if (tries < 20) setTimeout(() => connect(tries + 1), 300); else waiters = null;   // no Claude here: whoever went on waiting would keep a page you've left in memory
      return;
    }
    if (tried) return; tried = true;
    try {
      sample = await window.claude.use("sample");
      if (!sample) return;
      try { limits = await sample.limits(); } catch (e) { limits = null; }
      api.ready = true; api.search = !!(limits && limits.webSearch);
      waiters.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } });
    } catch (e) { console.warn("AI unavailable", e); } finally { if (!api.ready) waiters = null; }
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
// mountAI(el, {title, prompt: () => string, chat: bool, placeholder, web, webSearch}). web: what the text box says on the website, where there is only Copy prompt
const TYPED = {};   // what was typed for the AI, by page and kind of help
function mountAI(el, cfg) {
  const id = "ai" + Math.random().toString(36).slice(2, 8);
  el.classList.add("aibox");
  el.innerHTML = `<div class="aihead"><b>${Ic("ai")} ${cfg.title || "Ask AI"}</b><span class="small ai-state"></span></div>
    ${cfg.input ? `<textarea class="ai-in" id="${id}-in" rows="${cfg.rows || 4}" aria-label="${cfg.title || "Your text"}" placeholder="${cfg.placeholder || ""}"></textarea>` : ""}
    <div class="acts ai-acts"><button type="button" class="go ai-go">${cfg.button || "Ask"}</button>
    <button type="button" class="ai-stop" hidden>${Ic("stop")} Stop</button>
    <button type="button" class="ai-copy">${Ic("copy")} Copy prompt</button></div>
    <div class="ai-out" aria-live="polite"></div>`;
  const go = el.querySelector(".ai-go"), copy = el.querySelector(".ai-copy"),
    stop = el.querySelector(".ai-stop"), out = el.querySelector(".ai-out"), state = el.querySelector(".ai-state"),
    inp = el.querySelector(".ai-in");
  let history = [], ctrl = null;
  // what is typed here is still there after a look at another kind of help, or at another page
  const at = location.hash.split("/")[0], typed = TYPED[at] = TYPED[at] || {}, note = () => { if (inp) typed[cfg.title] = inp.value; };
  if (inp) { inp.value = typed[cfg.title] || ""; inp.addEventListener("input", note); }
  const build = () => cfg.prompt(inp ? inp.value.trim() : "", history.length === 0);
  const draw = () => {
    go.hidden = !AI.ready; copy.classList.toggle("go", !AI.ready); if (inp && cfg.web) inp.placeholder = AI.ready ? cfg.placeholder : cfg.web;
    state.textContent = AI.ready ? (cfg.webSearch && AI.search ? "Claude · live web search" : "Claude") : "Copy the prompt, then paste it into any AI chat";
  };
  draw(); AI.onReady(draw);
  copy.addEventListener("click", () => {
    const p = build(); if (!p) { if (inp) inp.focus(); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(() => { if (cfg.onCopy) cfg.onCopy(); copy.innerHTML = Ic("check", "tickin")+" Copied"; setTimeout(() => copy.innerHTML = Ic("copy")+" Copy prompt", 1500); },
      () => {   // the browser may refuse, for example where the page stands inside another one: say so, and select the prompt. It isn't read out as a whole
        out.setAttribute("aria-live", "off"); out.innerHTML = `<pre class="plain">${esc(p)}</pre>`; getSelection().selectAllChildren(out.firstChild);
        toast("Couldn't copy: your browser blocked it. The prompt is selected, so you can copy it yourself."); });
  });
  stop.addEventListener("click", () => { if (ctrl) ctrl.abort(); });
  go.addEventListener("click", async () => {
    const p = build(); if (!p) { if (inp) inp.focus(); return; }
    const turn = document.createElement("div"); turn.className = "ai-turn";
    if (cfg.chat && inp && inp.value.trim()) { const u = document.createElement("div"); u.className = "ai-me"; u.textContent = inp.value.trim(); out.appendChild(u); }
    out.appendChild(turn); turn.innerHTML = `<div class="stline"><span class="spin"></span>Thinking…</div>`;
    const msgs = cfg.chat ? history.concat([{ role: "user", content: p }]) : p;
    const back = busyBtns(go, stop), aloud = on => out.setAttribute("aria-live", on ? "polite" : "off"); ctrl = new AbortController();
    try {   // an answer that is still growing isn't read out again with each new word, only once when it's complete
      const r = await AI.ask(msgs, { signal: ctrl.signal, webSearch: cfg.webSearch, onText: ({ text }) => { aloud(false); turn.innerHTML = mdLite(text); } });
      aloud(true); turn.innerHTML = mdLite(r.text);
      if (r.sources && r.sources.length) {
        const src = document.createElement("div"); src.className = "ai-src small";
        src.innerHTML = "Sources: " + r.sources.filter(s => /^https?:\/\//.test(s.url)).slice(0, 8)
          .map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>`).join(" · ");
        turn.appendChild(src);
      }
      if (cfg.chat && turn.isConnected) { history = msgs.concat([{ role: "assistant", content: r.text }]); if (inp) inp.value = ""; note(); }
      if (cfg.onAnswer) cfg.onAnswer(r.text);
    } catch (e) {
      const why = e && e.code === "rate_limited" ? "You've hit the AI limit for now. Try again in a little while."
        : e && e.code === "not_granted" ? "AI isn't allowed for this page. Use Copy prompt instead."
        : e && e.name === "AbortError" ? "Stopped." : "The AI couldn't answer this time. Use Copy prompt, or try again.";
      aloud(true); turn.innerHTML = `<p class="small">${why}</p>`;
    } finally { back(); ctrl = null; }
  });
  if (inp && cfg.chat) inp.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) go.click(); });
  const ctl = { reset() { if (ctrl) ctrl.abort(); history = []; out.innerHTML = ""; }, setButton(t) { go.textContent = t; } };
  if (cfg.after) cfg.after(ctl);
  return ctl;
}
