#!/usr/bin/env python3
"""Check that every YouTube video referenced in content/ still exists.

Every video in the course is written as  y:"VIDEO_ID"  (or "y": "VIDEO_ID") in a content file. This asks
YouTube's public oEmbed endpoint about each one and lists any that are gone or private.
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


def check(vid):
    url = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return vid, json.loads(r.read()).get("title")
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                return vid, None
        except Exception:
            time.sleep(1 + attempt)
    return vid, "?"  # network trouble: not counted as missing


def main():
    ids = {}
    for f in sorted((ROOT / "content").rglob("*.js")):
        for m in re.finditer(r'(?<![\w$])"?y"?\s*:\s*"([A-Za-z0-9_-]{11})"', f.read_text(encoding="utf-8")):
            ids.setdefault(m.group(1), f.relative_to(ROOT))
    print(f"checking {len(ids)} videos…")
    with ThreadPoolExecutor(8) as ex:
        results = list(ex.map(check, ids))
    bad = [(v, ids[v]) for v, t in results if t is None]
    for v, f in bad:
        print(f"MISSING  {v}  in {f}")
    print(f"{len(ids) - len(bad)} ok, {len(bad)} missing")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
