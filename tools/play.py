#!/usr/bin/env python3
"""Put interactive lesson parts into the files the app loads.

Each part is written and checked as its own small file, <lesson id>.js. This tool adds them to content/play/<domain><n>.js
(at most 14 lessons a file, fetched only when a lesson of that file is opened) and rewrites content/play/list.js and the
play files in sw.js. A part that is already there is replaced in its place.

Usage: python3 tools/play.py [folder with <lesson id>.js files | files...]     (nothing: only rewrite the lists)
       python3 tools/play.py --out <folder> <lesson id>...                      (copy parts out again, to change them)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAY = ROOT / "content" / "play"
PER_FILE = 14
MARK = re.compile(r"^// ==== (\S+) ====\n", re.M)


def parts(path):
    bits = MARK.split(path.read_text(encoding="utf-8"))
    return dict(zip(bits[1::2], (b.strip("\n") + "\n" for b in bits[2::2])))


def load():
    files = {p.stem: parts(p) for p in PLAY.glob("*.js") if p.stem != "list"}
    return dict(sorted(files.items(), key=lambda kv: (re.sub(r"\d+$", "", kv[0]), int(re.search(r"\d+$", kv[0]).group()))))


def main(args):
    files = load()
    where = {i: f for f, ps in files.items() for i in ps}
    if args[:1] == ["--out"]:
        out = Path(args[1])
        out.mkdir(parents=True, exist_ok=True)
        for i in args[2:]:
            (out / f"{i}.js").write_text(files[where[i]][i], encoding="utf-8")
        return
    new = [f for a in args for f in (sorted(Path(a).glob("*.js")) if Path(a).is_dir() else [Path(a)])]
    for f in new:
        i, src = f.name[:-3], f.read_text(encoding="utf-8").strip("\n") + "\n"
        if f'id: "{i}"' not in src:
            sys.exit(f'{f}: must contain id: "{i}"')
        if re.search(r"^(const|let|var|function|class) ", src, re.M):
            src = "{\n" + src + "}\n"          # names of one lesson must not meet those of another
        d = i.split(".")[0]
        if i not in where:
            k = 1
            while len(files.get(f"{d}{k}", {})) >= PER_FILE:
                k += 1
            where[i] = f"{d}{k}"
        files.setdefault(where[i], {})[i] = src
    for f, ps in files.items():
        (PLAY / f"{f}.js").write_text("".join(f"// ==== {i} ====\n{s}" for i, s in ps.items()), encoding="utf-8")
    rows = ",\n".join(f"  {f}: [{', '.join(chr(34) + i + chr(34) for i in ps)}]" for f, ps in files.items())
    (PLAY / "list.js").write_text(
        "// Which file holds which lesson's interactive part. Written by tools/play.py.\nconst PLAY_AT = {\n" + rows + ",\n};\n", encoding="utf-8")
    sw = ROOT / "sw.js"
    s = sw.read_text(encoding="utf-8")
    s = re.sub(r'(?:  ?"content/play/[^"]+",)+\n?|(?: "content/play/[^"]+",)+', "", s)
    names = ['  "content/play/list.js",'] + [f'  "content/play/{f}.js",' for f in files]
    assert s.count('  "js/play.js",\n') == 1
    s = s.replace('  "js/play.js",\n', '  "js/play.js",\n' + "\n".join(names) + "\n")
    sw.write_text(s, encoding="utf-8")
    print(f"{sum(map(len, files.values()))} interactive lessons in {len(files)} files" + (f", {len(new)} added or replaced" if new else ""))


if __name__ == "__main__":
    main(sys.argv[1:])
