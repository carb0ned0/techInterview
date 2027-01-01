#!/usr/bin/env python3
"""Move the three-level hints of problems into the files the app loads when a problem opens.

Write the hints next to the problem, hz:[what you need to know, how it fits together, the plan], and list the problem in
content/practice/levels.js. This tool takes every hz out of the content files that load with the page and puts it into
content/hints/<domain><n>.js, under the problem's lesson, as HZ("problem id", "…", "…", "…"). It also rewrites
content/hints/list.js and the hints files in sw.js. Hints that are already there are replaced, or moved if the problem is
in another lesson now. To change a hint later, edit its line there. Problems that no lesson has keep their hz.

Usage: python3 tools/hints.py
"""
import json
import re
import subprocess
import sys

from shelf import MARK, ROOT, Shelf, numbered

# the problems as the page puts them together, and the lesson that each belongs to
JS = """
const vm = require("vm"), ctx = vm.createContext({}), run = (s, f) => vm.runInContext(s, ctx, { filename: f });
const [start, files] = JSON.parse(require("fs").readFileSync(0, "utf8"));
run(start + "; var LESSON = () => {}, LESSONS = {};", "index.html"); for (const [f, s] of files) run(s, f);
process.stdout.write(run("JSON.stringify([PB, Object.entries(LEVELS).map(([id, lv]) => [id, lv.flat().map(x => x.k)])])"));
"""
CODE = re.compile(r""""(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|//[^\n]*|/\*.*?\*/|[`{}]""", re.S)   # what ends a piece of code
TEXT = re.compile(r"\\.|\$\{|`", re.S)                                                       # and a piece of a template
# one call in content/hints, with everything between it and the call before: a comment stays with the call under it
CALL = re.compile(r"""(?s:.*?)^\s*HZ\(\s*["'`]([^"'`]+)(?s:.*?)(?=^(?:\s*//.*\n)*\s*HZ\(\s*["'`]|\Z)""", re.M)


def bare(s):
    """s with all that isn't code blanked out: strings, comments and the text of templates. Every place stays the same."""
    out, i, inside = [], 0, []   # inside: the { and ` that are open
    while i < len(s):
        text = inside[-1:] == ["`"]
        m = (TEXT if text else CODE).search(s, i)
        a, b, t = (m.start(), m.end(), m[0]) if m else (len(s), len(s), "")
        out.append("_" * (a - i) if text else s[i:a])
        if t in ("{", "${") or t == "`" and not text:
            inside.append(t[-1])
        elif t in ("}", "`"):
            inside.pop()
        out.append(t if t in ("{", "}") and inside[-1:] != ["`"] else "_" * len(t))
        i = b
    return "".join(out)


def cut(s, gone):
    """s without the hz of the problems in gone, and without a PX call that has nothing else to say"""
    code, out, done = bare(s), [], 0
    for m in re.finditer(r"\bhz\s*:", code):
        a, b, o, deep = m.start(), m.end(), m.start(), 1
        while deep:                                    # back to the { it is in
            o -= 1
            deep += (code[o] in ")]}") - (code[o] in "([{")
        while deep or code[b] not in ",}":             # on to the end of its value
            deep += (code[b] in "([{") - (code[b] in ")]}")
            b += 1
        px, i = re.search(r"[ \t]*PX\(\s*(\S+?)\s*,\s*$", s[:o]), re.compile(r"\bid\s*:\s*(_+)").search(code, o)
        if (px[1] if px else s[slice(*i.span(1))] if i else "")[1:-1] not in gone:
            continue
        before = s[:a].rstrip()
        if code[b] == ",":
            b = re.compile(r",[ \t]*\n?[ \t]*").match(s, b).end()
        elif before[-1] == ",":
            a, b = len(before) - 1, len(s[:b].rstrip())
        elif px and len(before) == o + 1:              # nothing else in it: the whole call goes, with its line
            a, b = px.start(), re.compile(r"\}\s*\);?[ \t]*\n?").match(s, b).end()
        out.append(s[done:a])
        done = b
    return "".join(out) + s[done:]


def line(i, hz):
    """one call: in one line if it's short, else a line for each hint"""
    hz = [json.dumps(x, ensure_ascii=False) for x in [i, *hz]]
    return "HZ(" + (", " if sum(map(len, hz)) < 160 else ",\n").join(hz) + ");\n"


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    start = re.search(r"<script>\n(const R=.*?)</script>", html, re.S)[1]
    files = {f: (ROOT / f).read_text(encoding="utf-8") for f in re.findall(r'<script src="(content/[^"]+)"', html) if not f.endswith("/list.js")}

    def problems(files):
        r = subprocess.run(["node", "-e", JS], input=json.dumps([start, list(files.items())]), stdout=subprocess.PIPE, encoding="utf-8")
        return sys.exit("Node can't run the content files (its message is above), so nothing was written.") if r.returncode else json.loads(r.stdout)

    pb, levels = problems(files)
    placed, own = {i for _, ids in levels for i in ids}, {p["id"]: p["hz"] for p in pb if "hz" in p}
    if odd := [i for i, hz in own.items() if not (isinstance(hz, list) and len(hz) == 3 and all(isinstance(x, str) for x in hz))]:
        sys.exit(f"hz must be a list of three texts. It isn't for {', '.join(odd)}, so nothing was written.")
    new = {i: line(i, hz) for i, hz in own.items() if i in placed}
    try:
        changed = {f: cut(s, new) for f, s in files.items() if new and "hz" in s}
    except IndexError:   # brackets that don't match, as after a regular expression with a quote in it
        changed = {}
    if problems({**files, **changed})[0] != [{k: v for k, v in p.items() if k != "hz" or p["id"] not in new} for p in pb]:
        sys.exit("The hints couldn't be taken out without changing something else, so nothing was written. Is one of them an unusual piece of code?")
    hints, calls = Shelf("hints", "HINTS_AT", "hints. Written by tools/hints.py"), {}
    for f in numbered(hints.dir):
        for part in MARK.split(MARK.sub("", f.read_text(encoding="utf-8"), count=1))[::2]:   # what stands above the first lesson belongs to its first call
            for m in CALL.finditer(part):
                calls[m[1]] = calls.get(m[1], "") + m[0].strip("\n") + "\n"   # one problem twice: both stay, and tests/content.js says so
    calls.update(new)
    at = {lesson: "".join(calls.pop(i) for i in ids if i in calls) for lesson, ids in levels}
    if calls:
        sys.exit(f"No lesson in content/practice/levels.js has {', '.join(calls)}, but content/hints has their hints. Put them into a lesson, or delete the hints.")
    hints.files = {f: {i: src for i, src in ls.items() if at.get(i)} for f, ls in hints.files.items()}   # a lesson can have another name now, or no problem left
    for lesson, src in at.items():
        if src:
            hints.put(lesson, src)
    for f, s in changed.items():
        (ROOT / f).write_text(s, encoding="utf-8")
    hints.save()
    print(f"hints: {hints}" + (f", {len(new)} added or replaced" if new else ""))
    if left := [i for i in own if i not in placed]:
        print(f"still next to their problem, because no lesson in content/practice/levels.js has it yet: {', '.join(left)}")


if __name__ == "__main__":
    main()
