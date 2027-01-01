#!/usr/bin/env python3
"""Put interactive lesson parts into the files the app loads.

Each part is written and checked as its own small file, <lesson id>.js. This tool adds them to content/play/<domain><n>.js
(at most 8 lessons a file, fetched only when a lesson of that file is opened) and rewrites content/play/list.js and the
play files in sw.js. A part that is already there is replaced in its place.

Usage: python3 tools/play.py [folder with <lesson id>.js files | files...]     (nothing: only rewrite the lists)
       python3 tools/play.py --out <folder> <lesson id>...                      (copy parts out again, to change them)
"""
import re
import sys
from pathlib import Path

from shelf import Shelf, drafts


def main(args):
    play = Shelf("play", "PLAY_AT", "interactive part. Written by tools/play.py")
    if args[:1] == ["--out"]:
        out = Path(args[1])
        out.mkdir(parents=True, exist_ok=True)
        for i in args[2:]:
            (out / f"{i}.js").write_text(play.get(i), encoding="utf-8")
        return
    n = 0
    for i, src in drafts(args):
        if f'id: "{i}"' not in src:
            sys.exit(f'{i}.js: must contain id: "{i}"')
        while m := re.fullmatch(r"\{\n(.*)\}\n", src, re.S):
            src = m[1]                          # copied out with --out: it has its braces already
        if re.search(r"^(const|let|var|function|class) ", src, re.M):
            src = "{\n" + src + "}\n"          # names of one lesson must not meet those of another
        play.put(i, src)
        n += 1
    play.save()
    print(f"interactive parts: {play}" + (f", {n} added or replaced" if n else ""))


if __name__ == "__main__":
    main(sys.argv[1:])
