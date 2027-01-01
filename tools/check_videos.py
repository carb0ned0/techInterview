#!/usr/bin/env python3
"""Check that every YouTube video referenced in content/ still exists.

Every video in the course is written as  y:"VIDEO_ID"  (or "y": "VIDEO_ID") in a content file. This asks
YouTube's public oEmbed endpoint about each one and lists any that are gone or private. A video whose owner turned off
embedding is fine when its entry says  ne:1 : the page then links to YouTube instead of playing it.
Usage: python3 tools/check_videos.py        (exit code 1 if any video is missing)
"""
import json
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


LINK_ONLY = "(can't be embedded)"


def check(vid):
    """(id, title): None if the video is gone or private, LINK_ONLY if it only plays on YouTube, "?" if the network failed"""
    url = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return vid, json.loads(r.read()).get("title")
        except urllib.error.HTTPError as e:
            if e.code == 401:
                return vid, LINK_ONLY
            if e.code in (400, 403, 404):
                return vid, None
        except Exception:
            time.sleep(1 + attempt)
    return vid, "?"  # network trouble: not counted as missing


def main():
    ids, link = {}, set()
    for f in sorted((ROOT / "content").rglob("*.js")):
        for m in re.finditer(r'(?<![\w$])"?y"?\s*:\s*"([A-Za-z0-9_-]{11})"([^}]*)', f.read_text(encoding="utf-8")):
            ids.setdefault(m.group(1), f.relative_to(ROOT))
            if re.search(r'\bne"?\s*:\s*1', m.group(2)):
                link.add(m.group(1))
    print(f"checking {len(ids)} videos…")
    with ThreadPoolExecutor(8) as ex:
        results = list(ex.map(check, ids))
    bad = [(v, ids[v]) for v, t in results if t is None]
    for v, f in bad:
        print(f"MISSING  {v}  in {f}")
    dark = [v for v, t in results if t == LINK_ONLY and v not in link]
    for v in dark:
        print(f"NO PLAYER  {v}  in {ids[v]}: its owner turned off embedding, so add ne:1 to the entry")
    lost = sum(t == "?" for _, t in results)
    print(f"{len(ids) - len(bad) - len(dark) - lost} ok, {len(bad)} missing, {len(dark)} without a player" + (f", {lost} not checked (network)" if lost else ""))
    sys.exit(1 if bad or dark else 0)


if __name__ == "__main__":
    main()
