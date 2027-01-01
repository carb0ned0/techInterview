#!/usr/bin/env python3
"""Put the depth text of lessons into the files the app loads.

A lesson's text is written and checked as its own small file, <lesson id>.js, with two parts:

  // ==== core ====      MORE({id, tl, chk, deep}): short version, check question, detailed explanation. Leave it out if there is none.
  // ==== depth ====     MORE({id, wk, faq, myth}): worked example, questions people ask, mistaken ideas.

The first part goes to content/atlas/w-short.js, which loads with the page. The second goes to content/depth/<domain><n>.js,
fetched only when a lesson of that file is opened. content/depth/list.js and the depth files in sw.js are rewritten.
Text that is already there is replaced in its place.

Usage: python3 tools/depth.py [folder with <lesson id>.js files | files...]     (nothing: only rewrite the lists)
       python3 tools/depth.py --out <folder> <lesson id>...                      (copy text out again, to change it)
"""
import re
import sys
from pathlib import Path

from shelf import ROOT, Shelf, drafts, join, split

SHORT = ROOT / "content" / "atlas" / "w-short.js"
HEAD = """// Short parts of lessons that the page needs from the start. tl: the short version (Quick), chk: a question for "Did it land?",
// deep: the detailed explanation. The rest of the depth text is in content/depth/. Put in place by tools/depth.py.
"""


def main(args):
    depth = Shelf("depth", "DEPTH_AT", "worked example, questions and mistaken ideas. Written by tools/depth.py")
    short = split(SHORT.read_text(encoding="utf-8")) if SHORT.exists() else {}
    if args[:1] == ["--out"]:
        out = Path(args[1])
        out.mkdir(parents=True, exist_ok=True)
        for i in args[2:]:
            parts = {"core": short.get(i), "depth": depth.get(i) if depth.find(i) else None}
            (out / f"{i}.js").write_text(join({k: v for k, v in parts.items() if v}), encoding="utf-8")
        return
    n = 0
    for i, src in drafts(args):
        parts = split(src)
        if not parts or set(parts) - {"core", "depth"} or any(not re.match(rf'MORE\(\{{\s*id: ?"{re.escape(i)}"', p) for p in parts.values()):
            sys.exit(f'{i}.js: needs "// ==== core ====" and "// ==== depth ====", each followed by MORE({{id:"{i}", ...}})')
        if "core" in parts:
            short[i] = parts["core"]
        if "depth" in parts:
            depth.put(i, parts["depth"])
        n += 1
    SHORT.write_text(HEAD + join(dict(sorted(short.items(), key=lambda kv: kv[0].split(".")[0]))), encoding="utf-8")
    depth.save()
    print(f"depth text: {depth}, {len(short)} short parts in content/atlas/{SHORT.name}" + (f", {n} added or replaced" if n else ""))


if __name__ == "__main__":
    main(sys.argv[1:])
