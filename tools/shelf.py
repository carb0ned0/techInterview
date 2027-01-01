"""Lesson files that the app fetches when a lesson needs them, instead of loading them with the page.

A folder of them (content/play, content/depth, content/hints) holds <domain><n>.js files with at most 8 lessons each, every
lesson under a line "// ==== <lesson id> ====", and a list.js that says which file has which lesson. Used by tools/play.py,
tools/depth.py and tools/hints.py.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PER_FILE = 8
MARK = re.compile(r"^// ==== (\S+) ====\n", re.M)


def split(text):
    """{lesson id: its source} from the text of one file"""
    bits = MARK.split(text)
    return dict(zip(bits[1::2], (b.strip("\n") + "\n" for b in bits[2::2])))


def join(lessons):
    return "".join(f"// ==== {i} ====\n{src}" for i, src in lessons.items())


def order(stem):
    """db1, db2 … db10, dist1"""
    domain, n = re.fullmatch(r"(\D+)(\d+)", stem).groups()
    return domain, int(n)


def numbered(folder):
    return sorted((p for p in folder.glob("*.js") if p.stem != "list"), key=lambda p: order(p.stem))


def cache():
    """the offline app keeps these files too: rewrite their lines in the list of sw.js"""
    sw, top = ROOT / "sw.js", '  "js/play.js",\n'
    s = re.sub(r'^  "content/(?:play|depth|hints)/[^"]+",\n', "", sw.read_text(encoding="utf-8"), flags=re.M)
    assert s.count(top) == 1, "sw.js must list js/play.js on a line of its own"
    names = [f"{d}/{f}" for d in ("play", "depth", "hints") for f in ["list", *(p.stem for p in numbered(ROOT / "content" / d))]]
    sw.write_text(s.replace(top, top + "".join(f'  "content/{n}.js",\n' for n in names)), encoding="utf-8")


class Shelf:
    def __init__(self, name, const, what):
        self.dir, self.const, self.what = ROOT / "content" / name, const, what
        self.files = {p.stem: split(p.read_text(encoding="utf-8")) for p in numbered(self.dir)}

    def find(self, i):
        return next((f for f, lessons in self.files.items() if i in lessons), None)

    def get(self, i):
        return self.files[self.find(i)][i]

    def put(self, i, src):
        """replace the lesson in its place, or add it to the first file of its domain that has room"""
        f, d, k = self.find(i), i.split(".")[0], 1
        while not f:
            if len(self.files.get(f"{d}{k}", {})) < PER_FILE:
                f = f"{d}{k}"
            k += 1
        self.files.setdefault(f, {})[i] = src

    def save(self):
        self.dir.mkdir(exist_ok=True)
        self.files = dict(sorted(self.files.items(), key=lambda kv: order(kv[0])))
        for f, lessons in self.files.items():
            (self.dir / f"{f}.js").write_text(join(lessons), encoding="utf-8")
        rows = "".join(f"  {f}: [{', '.join(chr(34) + i + chr(34) for i in lessons)}],\n" for f, lessons in self.files.items())
        (self.dir / "list.js").write_text(f"// Which file holds which lesson's {self.what}.\nconst {self.const} = {{\n{rows}}};\n", encoding="utf-8")
        cache()

    def __str__(self):
        return f"{sum(map(len, self.files.values()))} lessons in {len(self.files)} files of content/{self.dir.name}"


def drafts(args):
    """(lesson id, text) of every <lesson id>.js in the folders and files given"""
    for a in map(Path, args):
        for f in sorted(a.glob("*.js")) if a.is_dir() else [a]:
            yield f.stem, f.read_text(encoding="utf-8").strip("\n") + "\n"
