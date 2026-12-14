import {EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightSpecialChars} from "@codemirror/view";
import {EditorState, Compartment, EditorSelection} from "@codemirror/state";
import {defaultKeymap, history, historyKeymap, indentWithTab, indentLess, cursorCharLeft, cursorCharRight, undo, redo, addCursorAbove, addCursorBelow, selectLine, insertBlankLine, toggleComment} from "@codemirror/commands";
import {indentOnInput, bracketMatching, foldGutter, foldKeymap, indentUnit, syntaxHighlighting, defaultHighlightStyle} from "@codemirror/language";
import {closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap} from "@codemirror/autocomplete";
import {searchKeymap, highlightSelectionMatches} from "@codemirror/search";
import {python} from "@codemirror/lang-python";
import {javascript} from "@codemirror/lang-javascript";
import {oneDark} from "@codemirror/theme-one-dark";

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
  const gutter = new Compartment(), wrap = new Compartment(), brackets = new Compartment(), indent = new Compartment(), active = new Compartment();
  // Editor preferences from Settings (all optional).
  const o = Object.assign({lineNumbers: true, wrap: false, closeBrackets: true, indent: 0, activeLine: true}, opts.prefs || {});
  const unit = n => indentUnit.of(" ".repeat(n || (opts.lang === "js" ? 2 : 4)));
  const ext = {
    gutter: on => on ? [lineNumbers(), highlightActiveLineGutter(), foldGutter()] : [],
    wrap: on => on ? EditorView.lineWrapping : [],
    brackets: on => on ? [closeBrackets(), keymap.of(closeBracketsKeymap)] : [],
    active: on => on ? highlightActiveLine() : [],
  };
  const isJS = opts.lang === "js";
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
      highlightSpecialChars(), history(),
      drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true), indentOnInput(),
      syntaxHighlighting(defaultHighlightStyle, {fallback: true}), bracketMatching(),
      autocompletion({activateOnTyping: false}), rectangularSelection(), crosshairCursor(),
      active.of(ext.active(o.activeLine)), highlightSelectionMatches(),
      keymap.of([...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
      indent.of(unit(o.indent)), EditorState.tabSize.of(4),
      lang.of(isJS ? javascript() : python()),
      theme.of(opts.dark ? oneDark : []),
      size.of(fs(opts.fontSize || 13.5)),
      EditorView.updateListener.of(u => { if (u.docChanged && opts.onChange) opts.onChange(u.state.doc.toString()); }),
    ],
  });
  const view = new EditorView({state, parent});
  return {
    view,
    get: () => view.state.doc.toString(),
    set: v => view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: v}}),
    setDark: d => view.dispatch({effects: theme.reconfigure(d ? oneDark : [])}),
    // Apply Settings → Editor preferences without losing the text or undo history.
    configure: p => {
      const effects = [];
      if ("dark" in p) effects.push(theme.reconfigure(p.dark ? oneDark : []));
      if ("lineNumbers" in p) effects.push(gutter.reconfigure(ext.gutter(p.lineNumbers)));
      if ("wrap" in p) effects.push(wrap.reconfigure(ext.wrap(p.wrap)));
      if ("closeBrackets" in p) effects.push(brackets.reconfigure(ext.brackets(p.closeBrackets)));
      if ("activeLine" in p) effects.push(active.reconfigure(ext.active(p.activeLine)));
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
