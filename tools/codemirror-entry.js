import {EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightSpecialChars} from "@codemirror/view";
import {EditorState, Compartment, EditorSelection} from "@codemirror/state";
import {defaultKeymap, history, historyKeymap, indentWithTab, indentLess, cursorCharLeft, cursorCharRight, undo, redo, addCursorAbove, addCursorBelow, selectLine, insertBlankLine, toggleComment} from "@codemirror/commands";
import {indentOnInput, bracketMatching, foldGutter, foldKeymap, indentUnit, syntaxHighlighting, HighlightStyle} from "@codemirror/language";
import {tags as t} from "@lezer/highlight";
import {closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap} from "@codemirror/autocomplete";
import {searchKeymap, highlightSelectionMatches, openSearchPanel, closeSearchPanel, searchPanelOpen, search} from "@codemirror/search";
import {python, pythonLanguage} from "@codemirror/lang-python";
import {javascript} from "@codemirror/lang-javascript";

// ---------- our own look, in both modes ----------
const palette = {
  dark: {fg: "#e4e6f0", kw: "#b9a5ff", str: "#9fd8a4", num: "#f7b27a", fn: "#8ab4ff", cls: "#7fdccb", com: "#8f97ae", op: "#9aa3bd", con: "#ff9fb2", sel: "#2b4a66", line: "#ffffff0a", gut: "#838aa3", cur: "#a5cff3", match: "#86bdec40", pop: "#262736", popb: "#3b3d52", hit: "#86bdec55", hiton: "#86bdec99"},
  light: {fg: "#1c1e2a", kw: "#6d28d9", str: "#0f7a45", num: "#b0480a", fn: "#1d4fd7", cls: "#0f766e", com: "#697086", op: "#4a5068", con: "#be123c", sel: "#c9dff2", line: "#0f4c810a", gut: "#6b7085", cur: "#0f4c81", match: "#0f4c812e", pop: "#ffffff", popb: "#d9dbe8", hit: "#0f4c8133", hiton: "#0f4c8166"},
};
const look = dark => {
  const c = palette[dark ? "dark" : "light"];
  return [EditorView.theme({
    "&": {color: c.fg, backgroundColor: "transparent"},
    ".cm-content": {caretColor: c.cur},
    ".cm-cursor, .cm-dropCursor": {borderLeftColor: c.cur, borderLeftWidth: "2px"},
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {backgroundColor: c.sel},
    ".cm-gutters": {backgroundColor: "transparent", color: c.gut, border: "none"},
    ".cm-activeLine": {backgroundColor: c.line}, ".cm-activeLineGutter": {backgroundColor: "transparent", color: c.fg},
    "&.cm-focused .cm-matchingBracket": {backgroundColor: c.match, outline: "none", borderRadius: "2px"},
    "&.cm-focused .cm-nonmatchingBracket": {backgroundColor: "#e0313140", outline: "none"},
    ".cm-selectionMatch": {backgroundColor: c.match, borderRadius: "2px"},
    ".cm-searchMatch": {backgroundColor: c.hit, borderRadius: "2px"}, ".cm-searchMatch.cm-searchMatch-selected": {backgroundColor: c.hiton},
    ".cm-foldPlaceholder": {backgroundColor: c.match, border: "none", color: c.fg, padding: "0 6px", borderRadius: "4px"},
    ".cm-foldGutter .cm-gutterElement": {cursor: "pointer", padding: "0 4px"},
    ".cm-tooltip": {backgroundColor: c.pop, color: c.fg, border: "1px solid " + c.popb, borderRadius: "8px", boxShadow: "0 8px 24px #0004", overflow: "hidden"},
    ".cm-tooltip.cm-tooltip-autocomplete > ul": {fontFamily: "var(--mono)", maxHeight: "15em", padding: "4px"},
    ".cm-tooltip.cm-tooltip-autocomplete > ul > li": {padding: "3px 8px", borderRadius: "5px"},
    ".cm-tooltip-autocomplete ul li[aria-selected]": {backgroundColor: c.match, color: c.fg},
    ".cm-completionDetail": {color: c.com, fontStyle: "normal", marginLeft: "1.2em"}, ".cm-completionMatchedText": {textDecoration: "none", color: c.fn, fontWeight: "600"},
    ".cm-panels": {backgroundColor: c.pop, color: c.fg}, ".cm-panels.cm-panels-top": {borderBottom: "1px solid " + c.popb},
    ".cm-panel.cm-search": {padding: "8px 34px 8px 10px", fontFamily: "var(--font, sans-serif)"},
    ".cm-panel.cm-search label": {fontSize: "12.5px"},
    ".cm-textfield": {backgroundColor: "transparent", color: c.fg, border: "1px solid " + c.popb, borderRadius: "6px", padding: "4px 8px", fontSize: "13px"},
    ".cm-button": {backgroundImage: "none", backgroundColor: c.match, color: c.fg, border: "none", borderRadius: "6px", padding: "4px 10px", fontSize: "12.5px"},
    ".cm-panel.cm-search [name=close]": {color: c.fg, fontSize: "18px", padding: "4px 10px", top: "4px", right: "4px"},
  }, {dark}), syntaxHighlighting(HighlightStyle.define([
    {tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: c.kw},
    {tag: [t.string, t.special(t.string), t.regexp], color: c.str}, {tag: [t.number], color: c.num},
    {tag: [t.bool, t.null, t.self, t.atom], color: c.con}, {tag: [t.function(t.variableName), t.function(t.propertyName), t.function(t.definition(t.variableName))], color: c.fn},
    {tag: [t.className, t.definition(t.className), t.typeName], color: c.cls}, {tag: [t.comment], color: c.com, fontStyle: "italic"},
    {tag: [t.operator, t.punctuation, t.bracket, t.separator], color: c.op}, {tag: t.meta, color: c.cls}, {tag: t.invalid, color: "#e03131"},
  ]))];
};

// ---------- suggestions: Python's own come with the language; these add what follows a dot ----------
const words = (from, list) => list.split(" ").map(w => ({label: w, type: "method", detail: from}));
const METHODS = [
  ...words("list", "append extend insert pop remove sort reverse index count copy clear"),
  ...words("str", "split join strip lstrip rstrip replace find startswith endswith lower upper title isdigit isalpha isalnum isspace format zfill"),
  ...words("dict", "get items keys values setdefault update"), ...words("set", "add discard union intersection difference issubset"),
  ...words("deque", "appendleft popleft"), ...words("Counter", "most_common"),
];
const MODULES = {
  math: "inf sqrt floor ceil gcd log log2 pi hypot factorial comb isclose prod", heapq: "heappush heappop heapify heapreplace nlargest nsmallest", collections: "defaultdict Counter deque OrderedDict namedtuple",
  itertools: "accumulate chain combinations permutations product groupby pairwise count cycle islice zip_longest", functools: "lru_cache cache reduce partial wraps cmp_to_key", bisect: "bisect_left bisect_right insort",
  random: "random randint choice shuffle sample", string: "ascii_lowercase ascii_uppercase digits punctuation", re: "match search findall sub split compile", json: "loads dumps", time: "time perf_counter sleep",
};
function afterDot(ctx) {
  const m = ctx.matchBefore(/[\w\])}"']\.\w*/);
  if (!m || /^\d/.test(m.text)) return null;
  const from = m.from + 2, line = ctx.state.doc.lineAt(m.from), name = (/([A-Za-z_]\w*)\.$/.exec(line.text.slice(0, from - line.from)) || [])[1];
  let options = METHODS;
  if (name === "self") {
    const own = new Set(), doc = ctx.state.doc.toString();
    for (const x of doc.matchAll(/self\.([A-Za-z_]\w*)/g)) if (x.index + 5 !== from) own.add(x[1]);
    for (const x of doc.matchAll(/^\s+def\s+([A-Za-z]\w*)/gm)) own.add(x[1]);
    options = [...own].map(w => ({label: w, type: "property", detail: "self"}));
  } else if (MODULES[name]) options = words(name, MODULES[name]);
  return options.length ? {from, options, validFor: /^\w*$/} : null;
}

const insertLineAbove = view => {
  const st = view.state;
  view.dispatch(st.changeByRange(r => {
    const line = st.doc.lineAt(r.head);
    const ind = /^\s*/.exec(line.text)[0];
    return {changes: {from: line.from, insert: ind + "\n"}, range: EditorSelection.cursor(line.from + ind.length)};
  }), {scrollIntoView: true, userEvent: "input"});
  return true;
};

function createEditor(parent, opts) {
  const lang = new Compartment(), theme = new Compartment(), size = new Compartment();
  const gutter = new Compartment(), wrap = new Compartment(), brackets = new Compartment(), indent = new Compartment(), active = new Compartment(), suggest = new Compartment();
  // Editor preferences from Settings (all optional).
  const o = Object.assign({lineNumbers: true, wrap: false, closeBrackets: true, indent: 0, activeLine: true, suggest: true}, opts.prefs || {});
  const unit = n => indentUnit.of(" ".repeat(n || (opts.lang === "js" ? 2 : 4)));
  const ext = {
    gutter: on => on ? [lineNumbers(), highlightActiveLineGutter(), foldGutter()] : [],
    wrap: on => on ? EditorView.lineWrapping : [],
    brackets: on => on ? [closeBrackets(), keymap.of(closeBracketsKeymap)] : [],
    active: on => on ? highlightActiveLine() : [],
    suggest: on => autocompletion({activateOnTyping: !!on, icons: false, maxRenderedOptions: 40}),
  };
  const isJS = opts.lang === "js";
  const where = st => { const h = st.selection.main.head, l = st.doc.lineAt(h); return {line: l.number, col: h - l.from + 1, lines: st.doc.lines}; };
  const fs = px => EditorView.theme({"&": {fontSize: px + "px"}, ".cm-content, .cm-gutter": {fontFamily: "var(--mono)"}});
  const own = [];
  if (opts.onRun) own.push({key: "Mod-'", run: () => { opts.onRun(); return true; }, preventDefault: true});
  if (opts.onSubmit) own.push({key: "Shift-Mod-'", run: () => { opts.onSubmit(); return true; }, preventDefault: true});
  own.push(
    {key: "Shift-Mod-ArrowUp", run: addCursorAbove, preventDefault: true},
    {key: "Shift-Mod-ArrowDown", run: addCursorBelow, preventDefault: true},
    {key: "Mod-l", run: selectLine, preventDefault: true},
    {key: "Shift-Mod-Enter", run: insertLineAbove, preventDefault: true},
    {key: "Mod-Enter", run: insertBlankLine, preventDefault: true},
    {key: "Mod-/", run: toggleComment, preventDefault: true},
  );
  const state = EditorState.create({
    doc: opts.doc || "",
    extensions: [
      keymap.of(own),
      gutter.of(ext.gutter(o.lineNumbers)), wrap.of(ext.wrap(o.wrap)), brackets.of(ext.brackets(o.closeBrackets)),
      EditorView.contentAttributes.of({"aria-label": opts.label || "Code editor"}),
      highlightSpecialChars(), history(),
      drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true), indentOnInput(),
      bracketMatching(), search({top: true}), suggest.of(ext.suggest(o.suggest)), rectangularSelection(), crosshairCursor(),
      active.of(ext.active(o.activeLine)), highlightSelectionMatches(),
      keymap.of([...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
      indent.of(unit(o.indent)), EditorState.tabSize.of(4),
      lang.of(isJS ? javascript() : [python(), pythonLanguage.data.of({autocomplete: afterDot})]),
      theme.of(look(!!opts.dark)),
      size.of(fs(opts.fontSize || 13.5)),
      EditorView.updateListener.of(u => { if (u.docChanged && opts.onChange) opts.onChange(u.state.doc.toString());
        if (opts.onCursor && (u.docChanged || u.selectionSet)) opts.onCursor(where(u.state)); }),
    ],
  });
  const view = new EditorView({state, parent});
  return {
    view,
    get: () => view.state.doc.toString(),
    where: () => where(view.state),
    find: () => { if (searchPanelOpen(view.state)) { closeSearchPanel(view); view.focus(); } else openSearchPanel(view); },
    set: v => view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: v}}),
    setDark: d => view.dispatch({effects: theme.reconfigure(look(d))}),
    // Apply Settings → Editor preferences without losing the text or undo history.
    configure: p => {
      const effects = [];
      if ("dark" in p) effects.push(theme.reconfigure(look(p.dark)));
      if ("lineNumbers" in p) effects.push(gutter.reconfigure(ext.gutter(p.lineNumbers)));
      if ("wrap" in p) effects.push(wrap.reconfigure(ext.wrap(p.wrap)));
      if ("closeBrackets" in p) effects.push(brackets.reconfigure(ext.brackets(p.closeBrackets)));
      if ("activeLine" in p) effects.push(active.reconfigure(ext.active(p.activeLine)));
      if ("suggest" in p) effects.push(suggest.reconfigure(ext.suggest(p.suggest)));
      if ("indent" in p) effects.push(indent.reconfigure(unit(p.indent)));
      if ("fontSize" in p) effects.push(size.reconfigure(fs(p.fontSize)));
      view.dispatch({effects});
    },
    setFont: px => view.dispatch({effects: size.reconfigure(fs(px))}),
    focus: () => view.focus(),
    // For the on-screen key bar on phones. A pair like "()" puts the cursor between the two characters.
    insert: (text, pair = false) => {
      view.dispatch(view.state.changeByRange(r => ({
        changes: {from: r.from, to: r.to, insert: text},
        range: EditorSelection.cursor(r.from + (pair ? text.length / 2 : text.length)),
      })), {scrollIntoView: true, userEvent: "input"});
      view.focus();
    },
    command: name => {
      const c = {tab: indentWithTab.run, outdent: indentLess, left: cursorCharLeft, right: cursorCharRight, undo, redo}[name];
      if (c) c(view);
      view.focus();
    },
  };
}
window.CM = {createEditor};
