#!/usr/bin/env python3
"""Build js/icons.js: the interface icons, taken from Lucide (https://lucide.dev, ISC licence).
Usage: npm pack lucide-static && tar xzf lucide-static-*.tgz
       python3 tools/make_ui_icons.py package        (the unpacked folder)
To add an icon: put "our name": "lucide name" in ICONS and run it again. Use it as Ic("our name").
"""
import re, sys, json
from pathlib import Path

ICONS = {
    # arrows and basic actions
    "menu": "panel-left", "close": "x", "back": "arrow-left", "fwd": "arrow-right", "chev": "chevron-right", "chevl": "chevron-left", "chevd": "chevron-down",
    "check": "check", "wrong": "x", "done": "circle-check", "warn": "triangle-alert", "info": "info", "plus": "plus", "minus": "minus", "more": "ellipsis",
    "ext": "arrow-up-right", "copy": "copy", "trash": "trash-2", "reset": "rotate-ccw", "repeat": "repeat", "shuffle": "shuffle", "dice": "dices", "search": "search",
    "download": "download", "upload": "upload", "expand": "maximize-2", "shrink": "minimize-2", "pin": "pin", "unpin": "pin-off", "lock": "lock", "sync": "refresh-cw",
    "skip": "skip-forward", "first": "skip-back", "play": "play", "pause": "pause", "stop": "square", "set": "settings", "sliders": "sliders-horizontal", "keys": "keyboard",
    # course and study
    "course": "book-open", "lesson": "book-text", "list": "list", "checks": "list-checks", "contents": "table-of-contents", "arena": "code-xml", "drill": "layers", "mock": "timer", "coach": "bot-message-square",
    "tracker": "chart-line", "home": "calendar-check", "atlas": "globe", "trends": "trending-up", "cheat": "file-text", "res": "link", "roadmap": "map", "python": "square-terminal",
    "method": "compass", "topics": "library", "oop": "boxes", "patterns": "puzzle", "lld": "pencil-ruler", "designs": "building-2", "behav": "messages-square",
    "video": "circle-play", "film": "clapperboard", "lecture": "graduation-cap", "note": "notebook-pen", "write": "pencil", "read": "file-search", "output": "terminal", "code": "code-xml",
    "idea": "lightbulb", "brain": "brain", "link": "link-2", "plan": "route", "tool": "wrench", "blocks": "blocks", "bug": "bug", "fill": "text-cursor-input", "predict": "scan-search",
    "target": "target", "bookmark": "bookmark", "quick": "zap", "think": "circle-help", "eye": "eye", "speak": "mic", "world": "factory", "ai": "sparkles", "reply": "corner-down-right",
    "clock": "clock", "alarm": "alarm-clock", "fire": "flame", "star": "star", "trophy": "trophy", "party": "party-popper", "flag": "flag", "history": "history", "box": "package", "slow": "turtle", "toy": "blocks",
    # settings
    "press": "pointer", "help": "circle-help", "look": "palette", "layout": "panels-top-left", "practice": "dumbbell", "data": "database", "moon": "moon", "sun": "sun", "phone": "smartphone", "dot": "circle-dot", "font": "a-large-small", "find": "text-search", "format": "wand-sparkles",
    # domains
    "d-method": "compass", "d-py": "square-terminal", "d-pydeep": "microscope", "d-lang": "languages", "d-swe": "wrench", "d-dsa": "binary", "d-lld": "boxes", "d-hld": "building-2", "d-dist": "waypoints",
    "d-db": "database", "d-os": "monitor-cog", "d-net": "network", "d-hw": "cpu", "d-ml": "chart-scatter", "d-llm": "bot", "d-web": "app-window", "d-mobile": "smartphone", "d-cloud": "cloud", "d-sec": "shield-check",
    "d-data": "chart-column", "d-gfx": "gamepad-2", "d-behav": "messages-square", "d-career": "rocket",
}
FILLED = {"play", "stop", "pause", "star"}      # small solid shapes read better filled

def main():
    root = Path(sys.argv[1])
    ver = json.loads((root / "package.json").read_text())["version"]
    out, missing = [], []
    for name, src in ICONS.items():
        f = root / "icons" / (src + ".svg")
        if not f.exists():
            missing.append(src)
            continue
        body = re.search(r"<svg[^>]*>(.*)</svg>", f.read_text(), re.S).group(1)
        body = re.sub(r"\s+", " ", body).replace(" />", "/>").replace("> <", "><").strip()
        out.append(f'{json.dumps(name)}:{json.dumps(body, ensure_ascii=False)}'.replace('\\"', "'"))
    if missing:
        sys.exit("not in this Lucide version: " + ", ".join(missing))
    js = f"""// The interface icons. Made by tools/make_ui_icons.py from Lucide {ver} (https://lucide.dev).
// Lucide is free to use under the ISC licence, parts under MIT: see vendor/lucide-LICENSE.txt.
const ICONS = {{
{",".join(chr(10) + x for x in out).strip()}
}};
const ICFILL = new Set({json.dumps(sorted(FILLED))});
// Ic("play") → the icon as inline SVG, in the text's colour and size. Decorative: the words beside it carry the meaning.
const Ic = (k, cls = "") => `<svg class="ic${{ICFILL.has(k) ? " icf" : ""}}${{cls ? " " + cls : ""}}" viewBox="0 0 24 24" aria-hidden="true">${{ICONS[k] || ICONS.dot}}</svg>`;
// icons in index.html: <i data-ic="menu"></i>
const fillIcons = (root = document) => root.querySelectorAll("i[data-ic]").forEach(e => {{ e.outerHTML = Ic(e.dataset.ic); }});
"""
    here = Path(__file__).resolve().parent.parent
    (here / "js" / "icons.js").write_text(js)
    (here / "vendor" / "lucide-LICENSE.txt").write_text((root / "LICENSE").read_text())
    print(len(out), "icons,", len(js) // 1024, "KB")

main()
