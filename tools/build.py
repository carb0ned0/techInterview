#!/usr/bin/env python3
"""Build a single-file offline copy of the course: dist/interview-course.html.

It inlines css/site.css and every local <script src="..."> into index.html,
so the result can be opened straight from disk or shared as one file.
Usage: python3 tools/build.py
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "interview-course.html"


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def inline_css(m):
    font = lambda f: "url(data:font/woff2;base64," + base64.b64encode((ROOT / f.group(1)).read_bytes()).decode() + ")"
    return "<style>\n" + re.sub(r"url\(\.\./(vendor/fonts/[\w-]+\.woff2)\)", font, read(m.group(1))) + "\n</style>"


def script(src):
    # A literal "</script" inside the code would end the tag early.
    code = re.sub(r"</script", r"<\\/script", read(src), flags=re.I)
    return f"<script>/* {src} */\n{code}\n</script>"


def inline_js(m):
    src = m.group(1)
    if src.startswith(("http:", "https:", "//")):
        return m.group(0)
    # The site fetches the editor, the search, the path editor, the guided lessons, the interactive parts, the depth text and the hints when they are needed; one file has to hold them all.
    if src == "js/app.js":
        return "\n".join(map(script, ["vendor/codemirror.js", src, "js/find.js", "js/mypath.js"]))
    folder = {"js/lesson.js": "learn", "js/play.js": "play", "content/depth/list.js": "depth", "content/hints/list.js": "hints"}.get(src)
    parts = sorted(p.name for p in (ROOT / "content" / folder).glob("*.js") if p.stem != "list") if folder else []
    return "\n".join([script(src)] + [script(f"content/{folder}/{p}") for p in parts])


def main():
    html = read("index.html")
    # The app manifest and service worker need a web server, so the one-file copy leaves them out.
    html = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n?', "", html)
    fav = base64.b64encode((ROOT / "icons" / "favicon-32.png").read_bytes()).decode()
    html = html.replace('href="icons/favicon-32.png"', f'href="data:image/png;base64,{fav}"')
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
