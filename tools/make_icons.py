#!/usr/bin/env python3
"""Draw the app icons into icons/: a speech bubble with code inside, white on indigo ("an interview about code").
Usage: python3 tools/make_icons.py [android res folder]   (needs Pillow)
The shape is drawn once here, on a 96 x 96 grid; the Android vectors in android/app/src/main/res/drawable use the same numbers.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
TOP, BOTTOM, WHITE = (109, 106, 248), (67, 56, 202), (255, 255, 255, 255)   # #6d6af8 → #4338ca
BUBBLE, TAIL = (16, 20, 80, 66), [(33, 62), (33, 79), (48, 66)]
MARKS = [[(38, 34), (29, 43), (38, 52)], [(58, 34), (67, 43), (58, 52)]]
SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d6af8"/><stop offset="1" stop-color="#4338ca"/></linearGradient></defs><rect width="96" height="96" rx="22" fill="url(#g)"/><path d="M26 20h44a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H48L33 79V66h-7a10 10 0 0 1-10-10V30a10 10 0 0 1 10-10z" fill="#fff"/><path d="M38 34l-9 9 9 9M58 34l9 9-9 9" fill="none" stroke="#4338ca" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
'''


def gradient(S):
    small = Image.new("RGB", (256, 256))
    small.putdata([tuple(round(a + (b - a) * (x + y) / 510) for a, b in zip(TOP, BOTTOM)) for y in range(256) for x in range(256)])
    return small.resize((S, S), Image.BICUBIC).convert("RGBA")


def draw(size, *, shape="rounded", scale=1.0):
    """shape: rounded square, full square (the phone cuts it) or circle; scale: size of the bubble"""
    S = 1536 if size > 200 else 1024  # draw big, then scale down for smooth edges
    im, mask = gradient(S), Image.new("L", (S, S), 0)
    m = ImageDraw.Draw(mask)
    if shape == "full": m.rectangle([0, 0, S, S], fill=255)
    elif shape == "circle": m.ellipse([0, 0, S - 1, S - 1], fill=255)
    else: m.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 22 / 96), fill=255)
    im.putalpha(mask)
    k = S / 96 * scale
    cy = 48 if scale == 1 else 49.5   # small marks sit in the middle, tail included
    P = lambda x, y: ((x - 48) * k + S / 2, (y - cy) * k + S / 2)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([*P(*BUBBLE[:2]), *P(*BUBBLE[2:])], radius=10 * k, fill=WHITE)
    d.polygon([P(*p) for p in TAIL], fill=WHITE)
    w = (9 if size <= 32 else 7) * k
    for line in MARKS:
        pts = [P(*p) for p in line]
        d.line(pts, fill=BOTTOM + (255,), width=round(w))
        for x, y in pts: d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=BOTTOM + (255,))
    return im.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    (OUT / "logo.svg").write_text(SVG)
    draw(192).save(OUT / "icon-192.png", optimize=True)
    draw(512).save(OUT / "icon-512.png", optimize=True)
    # Maskable icons get cropped to a circle: keep the mark inside the middle.
    draw(512, shape="full", scale=0.76).save(OUT / "maskable-512.png", optimize=True)
    draw(180, shape="full", scale=0.9).save(OUT / "apple-touch-icon.png", optimize=True)
    draw(32).save(OUT / "favicon-32.png", optimize=True)
    for p in sorted(OUT.glob("*.*")):
        print(p.relative_to(ROOT), p.stat().st_size, "bytes")
    if len(sys.argv) > 1:   # launcher icons for phones older than Android 8
        for name, px in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
            draw(px).save(Path(sys.argv[1]) / f"mipmap-{name}" / "ic_launcher.png", optimize=True)


if __name__ == "__main__":
    main()
