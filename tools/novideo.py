#!/usr/bin/env python3
"""Build content/atlas/novid.js: lecture videos that play WITHOUT YouTube.

Many learners can't reach YouTube, and the public Invidious mirrors are
mostly offline or behind bot checks. Free sources serve plain MP4 files that
play straight inside a <video> tag:

  * Harvard CS50 lectures on cdn.cs50.net (their own CDN)
  * MIT OpenCourseWare lectures on archive.org (the Internet Archive)
  * for lessons without one of these: single lectures and conference talks,
    chosen by hand and listed in tools/novideo-talks.json with the reason

This script:
  1. scrapes each CS50 week page for the lecture title and its English
     720p/1080p and 360p MP4 links,
  2. reads archive.org metadata for each MIT course (per-file titles),
  3. maps every lesson to the lectures that teach it (MAP below),
  4. adds the lectures and talks from tools/novideo-talks.json,
  5. checks every URL answers 200 with a video content type,
  6. writes NOVID[lessonId] = [{s, t, u, lo, alt, m, at, pg}, ...].

Run:  python3 tools/novideo.py            (uses tools/novideo-cache.json)
      python3 tools/novideo.py --refresh  (ignore the cache)
"""
import json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / "novideo-cache.json"
OUT = ROOT / "content" / "atlas" / "novid.js"
TALKS = ROOT / "tools" / "novideo-talks.json"   # {lesson: [{s: source, t: title, u: video, pg: page, m: minutes, at: [from, to] in minutes, why}]}
# these two send each viewer to a mirror nearby, now and then to one that lacks the file: one fixed mirror of each, as a second address
MIRRORS = {"https://video.fosdem.org/": "https://mirrors.dotsrc.org/fosdem/", "https://cdn.media.ccc.de/": "https://ffmuc.media.ccc.de/"}
UA = {"User-Agent": "Mozilla/5.0 (video link check)"}

CS50 = {  # slug: (short source name, number of weeks to scan)
    "python": ("Harvard CS50P", 10), "sql": ("Harvard CS50 SQL", 7),
    "ai": ("Harvard CS50 AI", 7), "web": ("Harvard CS50 Web", 9),
    "cybersecurity": ("Harvard CS50 Cybersecurity", 5), "x": ("Harvard CS50x", 10),
    "technology": ("Harvard CS50 Understanding Technology", 7),
    "business": ("Harvard CS50 for Business", 9), "games": ("Harvard CS50 2D Games", 8),
}
MIT = {
    "MIT6.0001F16": "MIT 6.0001 Intro to Python", "MIT6.0002F16": "MIT 6.0002 Data Science",
    "MIT6.006F11": "MIT 6.006 Algorithms (2011)", "MIT6.006S20": "MIT 6.006 Algorithms (2020)",
    "MIT6.046JS15": "MIT 6.046 Algorithm Design", "MIT6.034F10": "MIT 6.034 Artificial Intelligence",
    "MIT6.042JF10": "MIT 6.042 Maths for CS", "MIT18.06S05": "MIT 18.06 Linear Algebra (Strang)",
    "MIT6.004S17": "MIT 6.004 Computation Structures", "MIT6.172F18": "MIT 6.172 Performance Engineering",
    "MIT6.02F12": "MIT 6.02 Digital Communication", "MIT6.858F14": "MIT 6.858 Computer Security",
}

# lesson -> lectures, best first. "cs50/<slug>/<week>" or "<MIT id>/<unique part of file name>".
F11, S20, J15, P16, D16 = "MIT6.006F11/", "MIT6.006S20/", "MIT6.046JS15/", "MIT6.0001F16/", "MIT6.0002F16/"
A10, M10, LA, CS, PE, DC, SE = "MIT6.034F10/", "MIT6.042JF10/", "MIT18.06S05/", "MIT6.004S17/", "MIT6.172F18/", "MIT6.02F12/", "MIT6.858F14/"
MAP = {
    # method
    "method.framework": [S20 + "Lecture_1_", "cs50/business/1"],
    "method.bigo": [P16 + "Lecture_10_", P16 + "Lecture_11_", F11 + "rec01_"],
    "method.stuck": [F11 + "rec11_"], "method.recognise": [F11 + "rec11_"],
    "method.testing": [P16 + "Lecture_07_300k", "cs50/python/5"],
    "method.edgecases": [P16 + "Lecture_07_exercise_01", P16 + "Lecture_07_300k"],
    # python
    "py.start": ["cs50/python/0", P16 + "Lecture_01_300k"],
    "py.vars": ["cs50/python/0", P16 + "Lecture_01_exercise_03"],
    "py.control": ["cs50/python/1", P16 + "Lecture_02_300k"],
    "py.loops": ["cs50/python/2", P16 + "Lecture_02_exercise_05"],
    "py.functions": ["cs50/python/0", P16 + "Lecture_04_300k"],
    "py.lists": [P16 + "Lecture_05_300k", "cs50/python/2"],
    "py.dicts": [P16 + "Lecture_06_300k", "cs50/python/2"],
    "py.strings": [P16 + "Lecture_03_300k", "cs50/python/0"],
    "py.comprehension": ["cs50/python/9"],
    "py.errors": ["cs50/python/3", P16 + "Lecture_07_300k"],
    "py.modules": ["cs50/python/4"], "py.venv": ["cs50/python/4"],
    "py.sorting": [P16 + "Lecture_12_", "cs50/python/9"],
    "py.collections": ["cs50/python/4", F11 + "lec04_"],
    "py.recursion": [P16 + "Lecture_06_300k", "cs50/x/3"],
    "py.files": ["cs50/python/6"],
    "py.classes": ["cs50/python/8", P16 + "Lecture_08_300k"],
    "pydeep.names": [P16 + "Lecture_05_exercise_04", P16 + "Lecture_05_300k"],
    "pydeep.oop": ["cs50/python/8", P16 + "Lecture_09_300k"],
    "pydeep.dunder": [P16 + "Lecture_08_exercise_05", "cs50/python/8"],
    "pydeep.decorators": ["cs50/python/9"], "pydeep.generators": ["cs50/python/9"],
    "pydeep.typing": ["cs50/python/9"], "pydeep.context": ["cs50/python/6"],
    "pydeep.pytest": ["cs50/python/5"],
    "pydeep.threads": [PE + "lecture_06_", PE + "lecture_07_"],
    "pydeep.gil": [PE + "lecture_07_"], "pydeep.async": [CS + "_18-02-01_"],
    "pydeep.memory": [PE + "lecture_11_", "cs50/x/4"],
    "pydeep.bytecode": [CS + "_11-02-01_", PE + "lecture_23_"],
    # languages
    "lang.interpreter": [CS + "_11-02-01_", "cs50/technology/6"],
    "lang.compiler": [CS + "_11-02-04_", CS + "_11-02-05_", PE + "lecture_09_"],
    "lang.typing": ["cs50/technology/6"], "lang.paradigms": ["cs50/technology/6"],
    "lang.memory": ["cs50/x/4", CS + "_12-02-02_"],
    "lang.gc": [PE + "lecture_11_"], "lang.c": ["cs50/x/1", "cs50/x/4"],
    # dsa
    "dsa.arrays": [S20 + "Lecture_2_", "cs50/x/2"],
    "dsa.hashing": [F11 + "lec08_", F11 + "lec09_", S20 + "Lecture_4_"],
    "dsa.strings": [P16 + "Lecture_03_300k", F11 + "lec09_"],
    "dsa.two": [F11 + "lec03_"], "dsa.prefix": [F11 + "rec02_"],
    "dsa.stack": ["cs50/x/5"], "dsa.queue": ["cs50/x/5"], "dsa.ll": ["cs50/x/5"],
    "dsa.recursion": [P16 + "Lecture_06_300k", "cs50/x/3", J15 + "lec02_"],
    "dsa.sort": [F11 + "lec03_", F11 + "lec07_", "cs50/x/3"],
    "dsa.bsearch": [P16 + "Lecture_12_", "cs50/x/3", F11 + "lec01_"],
    "dsa.tree": [S20 + "Lecture_6_", F11 + "lec05_"],
    "dsa.bst": [F11 + "lec05_", F11 + "lec06_", S20 + "Lecture_7_"],
    "dsa.heap": [F11 + "lec04_", S20 + "Lecture_8_"],
    "dsa.graph": [F11 + "lec13_", F11 + "lec14_", S20 + "Lecture_9_"],
    "dsa.topo": [F11 + "lec14_", S20 + "Lecture_10_"],
    "dsa.dijkstra": [F11 + "lec16_", S20 + "Lecture_13_", F11 + "lec15_"],
    "dsa.unionfind": [J15 + "lec12_"], "dsa.trie": ["cs50/x/5"],
    "dsa.back": [A10 + "lec04_", "cs50/ai/3"],
    "dsa.greedy": [J15 + "lec01_", J15 + "rec06_"], "dsa.intervals": [J15 + "lec01_"],
    "dsa.dp": [F11 + "lec19_", F11 + "lec20_", S20 + "Lecture_15_"],
    "dsa.dp2": [F11 + "lec21_", S20 + "Lecture_16_"],
    "dsa.bits": [PE + "lecture_03_", CS + "_01-02-06_"],
    "dsa.matrix": [F11 + "lec13_"],
    "dsa.math": [M10 + "lec04_", M10 + "lec05_", F11 + "lec11_"],
    "dsa.segtree": [J15 + "lec09_"],
    "dsa.patterns": [F11 + "rec11_", S20 + "Lecture_20_"],
    "dsa.quickselect": [J15 + "lec02_", J15 + "rec04_"], "dsa.twoheaps": [F11 + "lec04_"],
    "dsa.shortest": [F11 + "lec17_", S20 + "Lecture_12_", S20 + "Lecture_14_"],
    "dsa.mst": [J15 + "lec12_", M10 + "lec08_"],
    "dsa.strmatch": [F11 + "lec09_", F11 + "rec09_"],
    "dsa.knapsack": [F11 + "rec21_", S20 + "Lecture_18_", D16 + "lec01_"],
    # lld
    "lld.oop": [P16 + "Lecture_08_300k", P16 + "Lecture_09_300k", "cs50/python/8"],
    "lld.composition": [P16 + "Lecture_09_300k"],
    "lld.state": [CS + "_06-02-01_", CS + "_06-02-02_"],
    "lld.concurrency": [CS + "_19-02-02_", PE + "lecture_16_"],
    "lld.tictactoe": ["cs50/ai/0", A10 + "lec06_"], "lld.chess": [A10 + "lec06_"],
    "lld.lru": [CS + "_14-02-06_", CS + "_14-02-09_"],
    "lld.snake": ["cs50/games/0"],
    # hld
    "hld.intro": ["cs50/web/8"], "hld.scaling": ["cs50/web/8", "cs50/sql/6"],
    "hld.lb": ["cs50/web/8"], "hld.caching": ["cs50/web/8", CS + "_14-02-06_"],
    "hld.cdn": ["cs50/web/8"], "hld.availability": ["cs50/web/8"],
    "hld.sqlnosql": ["cs50/sql/6", "cs50/business/7"], "hld.datamodel": ["cs50/sql/2"],
    "hld.sharding": ["cs50/sql/6"], "hld.replication": ["cs50/sql/6"],
    "hld.typeahead": ["cs50/x/5"], "hld.leaderboard": [F11 + "lec04_"],
    "hld.crawler": [F11 + "lec13_"], "hld.llmapp": ["cs50/ai/6"],
    "hld.bloom": [F11 + "lec10_"], "hld.consistenthash": [J15 + "lec08_"],
    # distributed
    "dist.intro": [J15 + "lec19_", J15 + "lec20_"], "dist.consensus": [J15 + "rec10_"],
    "dist.blockchain": [J15 + "lec21_", "cs50/cybersecurity/1"],
    "dist.2pc": [CS + "_19-02-03_"],
    # databases
    "db.intro": ["cs50/sql/0", "cs50/business/7"], "db.sql": ["cs50/sql/0", "cs50/x/7"],
    "db.joins": ["cs50/sql/1"], "db.groupby": ["cs50/sql/1", "cs50/sql/0"],
    "db.cte": ["cs50/sql/1"], "db.er": ["cs50/sql/1", "cs50/sql/2"],
    "db.normalization": ["cs50/sql/2"], "db.keys": ["cs50/sql/2"],
    "db.indexes": ["cs50/sql/5", J15 + "rec02_"], "db.explain": ["cs50/sql/5"],
    "db.acid": ["cs50/sql/5"], "db.isolation": ["cs50/sql/5"],
    "db.nosql": ["cs50/business/7"], "db.lsm": [J15 + "rec02_"],
    "db.sqlinterview": ["cs50/sql/1", "cs50/x/7"], "db.window": ["cs50/sql/4"],
    # os
    "os.intro": [CS + "_17-02-02_", CS + "_17-02-03_"],
    "os.process": [CS + "_17-02-02_", CS + "_17-02-03_"],
    "os.concurrency": [PE + "lecture_06_", CS + "_21-02-03_"],
    "os.race": [PE + "lecture_07_", CS + "_19-02-03_"],
    "os.semaphore": [CS + "_19-02-02_", CS + "_19-02-04_"],
    "os.deadlock": [CS + "_19-02-05_"],
    "os.scheduling": [CS + "_17-02-03_", CS + "_18-02-05_", CS + "_18-02-06_"],
    "os.vm": [CS + "_16-02-02_", CS + "_16-02-03_", CS + "_16-02-04_"],
    "os.stackheap": ["cs50/x/4", CS + "_12-02-02_"],
    "os.syscalls": [CS + "_17-02-05_", CS + "_18-02-02_"],
    "os.ipc": [CS + "_19-02-01_"], "os.io": [CS + "_18-02-01_"],
    # networking
    "net.internet": ["cs50/technology/2", "cs50/business/5", DC + "lec23_"],
    "net.url": ["cs50/x/8", "cs50/technology/2"], "net.osi": ["cs50/business/5", "cs50/technology/2"],
    "net.ip": ["cs50/technology/2", "cs50/business/5"], "net.dns": ["cs50/technology/2", "cs50/x/8"],
    "net.tcpudp": ["cs50/technology/2", DC + "lec21_"],
    "net.handshake": [DC + "lec21_", SE + "lec13_"],
    "net.http": ["cs50/x/8", "cs50/business/6"], "net.httpcodes": ["cs50/x/8"],
    "net.tls": [SE + "lec14_", "cs50/cybersecurity/1"], "net.nat": ["cs50/technology/2"],
    "net.routing": [DC + "lec19_", DC + "lec20_", DC + "lec17_"],
    "net.proxy": ["cs50/web/8"], "net.troubleshoot": ["cs50/technology/2"],
    "net.sockets": [DC + "lec22_"],
    # hardware
    "hw.binary": ["cs50/x/0", CS + "_01-02-05_", "cs50/technology/1"],
    "hw.logic": [CS + "_04-02-02_", CS + "_04-02-01_"],
    "hw.transistor": [CS + "_03-02-01_", CS + "_03-02-03_"], "hw.chips": [CS + "_03-02-01_"],
    "hw.cpu": [CS + "_09-02-03_", "cs50/technology/1", CS + "_13-02-01_"],
    "hw.cache": [CS + "_14-02-05_", CS + "_14-02-06_", PE + "lecture_14_"],
    "hw.memory": [CS + "_14-02-01_", CS + "_14-02-03_", "cs50/x/4"],
    "hw.storage": [CS + "_14-02-04_", "cs50/technology/1"],
    "hw.gpu": [CS + "_21-02-02_"], "hw.isa": [CS + "_09-02-05_", PE + "lecture_04_"],
    "hw.pipeline": [CS + "_15-02-02_", CS + "_15-02-04_", CS + "_07-02-02_"],
    "hw.8bit": [CS + "_09-02-01_", CS + "_09-02-02_"],
    "hw.numbers": [CS + "_01-02-06_", CS + "_01-02-12-03_"],
    # ml
    "ml.intro": ["cs50/ai/4", D16 + "lec11_", A10 + "lec10_"],
    "ml.linalg": [LA + "lec01-", LA + "lec21-", LA + "lec29-"],
    "ml.probability": [M10 + "lec18_", "cs50/ai/2", D16 + "lec04_"],
    "ml.linreg": [D16 + "lec09_", D16 + "lec10_", LA + "lec16-"],
    "ml.gd": ["cs50/ai/5"], "ml.logreg": [D16 + "lec13_"],
    "ml.metrics": [D16 + "lec13_", D16 + "lec14_"], "ml.overfit": [D16 + "lec10_", D16 + "lec14_"],
    "ml.trees": [A10 + "lec11_"], "ml.boosting": [A10 + "lec17_"],
    "ml.kmeans": [D16 + "lec12_", "cs50/ai/4"], "ml.pca": [LA + "lec29-", LA + "lec21-"],
    "ml.nn": ["cs50/ai/5", A10 + "lec12A_"], "ml.backprop": [A10 + "lec12_", A10 + "lec12B_"],
    "ml.cnn": ["cs50/ai/5"], "ml.rl": ["cs50/ai/4"], "ml.features": [D16 + "lec11_"],
    "ml.knn": [A10 + "lec10_", D16 + "lec13_"], "ml.rnn": ["cs50/ai/5", "cs50/ai/6"],
    # llm
    "llm.intro": ["cs50/ai/6", "cs50/business/4"], "llm.tokens": ["cs50/ai/6"],
    "llm.embeddings": ["cs50/ai/6"], "llm.attention": ["cs50/ai/6"],
    "llm.transformer": ["cs50/ai/6"], "llm.gpt": ["cs50/ai/6"],
    "llm.training": ["cs50/business/4"], "llm.prompting": ["cs50/business/4"],
    # web
    "web.how": ["cs50/technology/5", "cs50/x/8", "cs50/business/6"],
    "web.html": ["cs50/web/0", "cs50/x/8"], "web.css": ["cs50/web/0", "cs50/x/8"],
    "web.js": ["cs50/web/5", "cs50/x/8"], "web.dom": ["cs50/web/6"], "web.react": ["cs50/web/6"],
    "web.rest": ["cs50/web/3"], "web.fastapi": ["cs50/x/9", "cs50/web/3"],
    "web.auth": ["cs50/cybersecurity/0"], "web.perf": ["cs50/web/8"],
    # cloud
    "cloud.intro": ["cs50/web/8"], "cloud.cicd": ["cs50/web/7"],
    # security
    "sec.intro": ["cs50/cybersecurity/0", "cs50/technology/4", SE + "lec01_"],
    "sec.owasp": ["cs50/cybersecurity/3", SE + "lec09_"],
    "sec.sqli": ["cs50/cybersecurity/3", "cs50/x/7"], "sec.xss": ["cs50/cybersecurity/3", SE + "lec09_"],
    "sec.csrf": ["cs50/cybersecurity/3", "cs50/web/8"],
    "sec.authz": ["cs50/cybersecurity/0", SE + "lec17_"],
    "sec.passwords": ["cs50/cybersecurity/0", SE + "lec17_"],
    "sec.hashing": ["cs50/cybersecurity/1", J15 + "lec21_"],
    "sec.publickey": ["cs50/cybersecurity/1", J15 + "lec22_"],
    "sec.ddos": [SE + "lec12_", "cs50/cybersecurity/2"],
    "sec.firewall": ["cs50/cybersecurity/2", SE + "lec12_"],
    "sec.threatmodel": [SE + "lec01_"], "sec.zerotrust": ["cs50/cybersecurity/2"],
    # data
    "data.stats": [D16 + "lec07_", D16 + "lec08_"], "data.abtest": [D16 + "lec07_", D16 + "lec15_"],
    "data.pandas": [D16 + "lec09_"],
    # engineering
    "swe.git": ["cs50/web/1"], "swe.gitadv": ["cs50/web/1"],
    "swe.testing": ["cs50/web/7", "cs50/python/5"], "swe.tdd": ["cs50/python/5"],
    "swe.debug": [P16 + "Lecture_07_300k"], "swe.regex": ["cs50/python/7"],
    # graphics & games
    "gfx.color": ["cs50/technology/3", "cs50/x/4"], "gfx.jpeg": ["cs50/technology/3", DC + "lec02_"],
    "gfx.video": ["cs50/technology/3"], "gfx.gameloop": ["cs50/games/0"],
    "gfx.physics": ["cs50/games/2", "cs50/games/6"],
}


def get(url, tries=3):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read().decode("utf-8", "replace")
        except Exception as e:
            if i == tries - 1:
                print("  ! fetch failed", url, e)
            time.sleep(2 * (i + 1))
    return None


def second(url):
    return next((m + url[len(p):] for p, m in MIRRORS.items() if url.startswith(p)), None)


def head_ok(url):
    """True if the URL serves video (follows redirects)."""
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers=dict(UA, Range="bytes=0-1"))
            with urllib.request.urlopen(req, timeout=40) as r:
                ct = r.headers.get("Content-Type", "")
                return r.status in (200, 206) and ("video" in ct or "octet-stream" in ct)
        except Exception as e:
            err = e
            time.sleep(2 * (i + 1))
    print("  ! not playable", url, err)
    return False


def cs50_week(slug, w):
    pg = f"https://cs50.harvard.edu/{slug}/weeks/{w}/"
    html = get(pg)
    if not html:
        return None
    t = re.search(r"<title>(.*?)</title>", html, re.S)
    title = re.sub(r"\s*-\s*CS50.*$", "", t.group(1)).strip() if t else f"Week {w}"
    title = re.sub(r"^Week (\d+)\s+", r"Week \1: ", title).replace("&amp;", "&").replace("&#39;", "'")
    mp4 = sorted(set(re.findall(r"https://cdn\.cs50\.net/[^\"' ]+?\.mp4", html)))
    en = [m for m in mp4 if not re.search(r"/(es|zh|fr|pt|ja|ko|ar|hi|it|de|ru|tr|vi|ur|id|bn|fa|uk|pl)/", m)]
    pick = lambda *qs: next((m for q in qs for m in en if m.endswith(f"-{q}.mp4")), None)
    hd, lo = pick("720p", "1080p"), pick("360p")
    if not (hd or lo) or re.fullmatch(r"Week \d+:?", title):
        return None
    return {"t": title, "u": hd or lo, "lo": lo if hd else None, "pg": pg}


def mit_files(ident):
    raw = get(f"https://archive.org/metadata/{ident}")
    if not raw:
        return []
    d = json.loads(raw)
    return [{"name": f["name"], "t": (f.get("title") or "").strip()} for f in d.get("files", []) if f["name"].endswith(".mp4")]


def tidy_mit(t, name=""):
    m = re.match(r"^(\d+)\.\d+\.\d+\s+(.*)$", t)  # MIT 6.004 numbering: unit.part.clip
    if m:
        return f"Unit {m.group(1)}: {m.group(2)}"
    if "exercise" in name:
        return f"Short exercise: {t}"
    t = re.sub(r"^(Lecture\s+)?(\d+[A-Za-z]?)[.:]\s*", r"Lecture \2: ", t)
    return re.sub(r"^R(\d+)\.\s*", r"Recitation \1: ", t)


def main():
    refresh = "--refresh" in sys.argv
    cache = {} if refresh or not CACHE.exists() else json.loads(CACHE.read_text())
    cache = {k: {a: b for a, b in cache.get(k, {}).items() if b} for k in ("cs50", "mit", "ok")}   # what didn't answer last time is asked again
    need_cs50 = {tuple(r.split("/")[1:]) for refs in MAP.values() for r in refs if r.startswith("cs50/")}
    for slug, w in sorted(need_cs50):
        key = f"{slug}/{w}"
        if key not in cache["cs50"]:
            print("CS50", key)
            cache["cs50"][key] = cs50_week(slug, int(w))
    for ident in MIT:
        if ident not in cache["mit"]:
            print("MIT", ident)
            cache["mit"][ident] = mit_files(ident)
    CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True))
    cache = json.loads(CACHE.read_text())   # so the list comes out the same with and without --refresh

    novid, bad = {}, []
    for cid, refs in MAP.items():
        items = []
        for r in refs:
            if r.startswith("cs50/"):
                _, slug, w = r.split("/")
                wk = cache["cs50"].get(f"{slug}/{w}")
                if not wk:
                    bad.append((cid, r, "no CS50 lecture")); continue
                it = {"s": CS50[slug][0], **wk}
            else:
                ident, part = r.split("/", 1)
                hits = [f for f in cache["mit"].get(ident, []) if part in f["name"]]
                if len(hits) != 1:
                    bad.append((cid, r, f"{len(hits)} matching files")); continue
                f = hits[0]
                it = {"s": MIT[ident], "t": tidy_mit(f["t"], f["name"]) or f["name"],
                      "u": f"https://archive.org/download/{ident}/{f['name']}", "lo": None,
                      "pg": f"https://archive.org/details/{ident}"}
            items.append({k: v for k, v in it.items() if v})
        if items:
            novid[cid] = items

    for cid, items in (json.loads(TALKS.read_text()) if TALKS.exists() else {}).items():
        for it in items:
            it = {k: it[k] for k in ("s", "t", "u", "lo", "m", "at", "pg") if it.get(k)}
            if second(it["u"]):
                it["alt"] = second(it["u"])
            novid.setdefault(cid, []).append(it)

    urls = sorted({it[k] for items in novid.values() for it in items for k in ("u", "lo") if it.get(k)})
    new = [u for u in urls if refresh or u not in cache["ok"]]
    check = lambda u: head_ok(u) or bool(second(u) and head_ok(second(u)))
    with ThreadPoolExecutor(8) as pool:   # they mostly wait for an answer
        cache["ok"].update(zip(new, pool.map(check, new)))
    CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True))
    for cid in list(novid):
        keep = []
        for it in novid[cid]:
            if it.get("lo") and not cache["ok"].get(it["lo"]):
                it.pop("lo")
            if cache["ok"].get(it["u"]):
                keep.append(it)
            else:
                bad.append((cid, it["u"], "URL not playable"))
        novid[cid] = keep
        if not keep:
            del novid[cid]

    head = ("// Generated by tools/novideo.py. Do not edit by hand.\n"
            "// Lectures and talks that play without YouTube: Harvard CS50 (cdn.cs50.net), MIT and UC Berkeley\n"
            "// (archive.org), Indian universities (NPTEL), FOSDEM, media.ccc.de and others. Every URL was checked when this was built.\n"
            "// NOVID[lessonId] = [{s: source, t: title, u: video, lo: smaller video, alt: second address, m: minutes, at: [from, to] minutes on the topic, pg: its page}]\n")
    body = "".join(f"NOVID[{json.dumps(k)}]={json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n" for k, v in sorted(novid.items()))
    OUT.write_text(head + body)
    n = sum(len(v) for v in novid.values())
    print(f"wrote {OUT.relative_to(ROOT)}: {len(novid)} lessons, {n} videos, {len(urls)} URLs checked")
    for b in bad:
        print("  skipped:", *b)
    return 1 if any(b[2] != "URL not playable" for b in bad) else 0


if __name__ == "__main__":
    sys.exit(main())
