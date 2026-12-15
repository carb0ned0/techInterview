"""Find a walkthrough video for each problem that has a LeetCode slug.

Usage: python3 tools/videos/problem_videos.py problems.json out.json
problems.json: [[problem_id, title, leetcode_slug], ...]

A video is accepted only if it comes from a trusted DSA channel and its title
clearly names the same problem (most of the problem's title words, or the slug).
Results are verified again with oEmbed by tools/videos/apply.py.
"""
import json
import re
import sys
import time
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from find_videos import search, minutes  # noqa: E402

CHANNELS = ["NeetCode", "NeetCodeIO", "take U forward", "Greg Hogg", "Nick White", "Kevin Naughton Jr.",
            "Back To Back SWE", "Techdose", "Errichto Algorithms", "Michael Sambol", "Abdul Bari",
            "Tech With Tim", "Deepti Talesra", "Coding with Chaitya"]
STOP = {"a", "an", "the", "of", "in", "on", "to", "and", "or", "ii", "iii", "i", "with", "from", "by", "for", "is"}


def words(s):
    return [w for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in STOP]


def matches(title, slug, vt):
    vw = set(words(vt))
    need = words(slug.replace("-", " "))
    hit = sum(1 for w in need if w in vw)
    return need and hit / len(need) >= 0.75


def main():
    probs = json.load(open(sys.argv[1]))
    out = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
    for pid, title, slug in probs:
        if pid in out:
            continue
        pick = None
        for q in (f"neetcode {slug.replace('-', ' ')} leetcode", f"{slug.replace('-', ' ')} leetcode python"):
            try:
                res = search(q)
            except Exception as e:  # network hiccup: try the next query
                print("ERR", pid, e, file=sys.stderr)
                res = []
            ok = [r for r in res if r["c"] in CHANNELS and 2 <= minutes(r["m"]) <= 40 and matches(title, slug, r["t"])]
            ok.sort(key=lambda r: (CHANNELS.index(r["c"]), -r["views"]))
            if ok:
                pick = ok[0]
                break
            time.sleep(0.5)
        out[pid] = pick and {k: pick[k] for k in ("y", "t", "c", "m")}
        print(pid, "→", pick and f'{pick["c"]}: {pick["t"]}', flush=True)
        json.dump(out, open(sys.argv[2], "w"), indent=1)
        time.sleep(0.4)


if __name__ == "__main__":
    main()
