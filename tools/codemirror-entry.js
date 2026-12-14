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
      lineNumbers(), highlightActiveLineGutter(), highlightSpecialChars(), history(), foldGutter(),
      drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true), indentOnInput(),
      syntaxHighlighting(defaultHighlightStyle, {fallback: true}), bracketMatching(), closeBrackets(),
      autocompletion({activateOnTyping: false}), rectangularSelection(), crosshairCursor(),
      highlightActiveLine(), highlightSelectionMatches(),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
      indentUnit.of(isJS ? "  " : "    "), EditorState.tabSize.of(4),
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
