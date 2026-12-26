#!/usr/bin/env python3
"""Draw the app icons into icons/: one abstract shape that rises in two soft steps, white on deep blue.
Usage: python3 tools/make_icons.py [android res folder]   (needs Pillow)
The shape is drawn once here, on a 96 x 96 grid; the Android vectors in android/app/src/main/res/drawable use the same numbers.
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
TOP, BOTTOM, WHITE = (31, 108, 174), (11, 58, 100), (255, 255, 255, 255)   # #1f6cae → #0b3a64
SHAPE = "M18 81A3 3 0 0 1 15 78V65A22 22 0 0 1 37 43A6 6 0 0 0 43 37A22 22 0 0 1 65 15H78A3 3 0 0 1 81 18V31A22 22 0 0 1 59 53A6 6 0 0 0 53 59A22 22 0 0 1 31 81Z"
# The same outline as points: straight pieces and quarter circles (centre, radius, from angle, to angle).
ARCS = [(18, 78, 3, 90, 180), (37, 65, 22, 180, 270), (37, 37, 6, 90, 0), (65, 37, 22, 180, 270),
        (78, 18, 3, 270, 360), (59, 31, 22, 0, 90), (59, 59, 6, 270, 180), (31, 59, 22, 0, 90)]
OUTLINE = [(x + r * math.cos(math.radians(a + (b - a) * i / 40)), y + r * math.sin(math.radians(a + (b - a) * i / 40))) for x, y, r, a, b in ARCS for i in range(41)]
SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f6cae"/><stop offset="1" stop-color="#0b3a64"/></linearGradient></defs><rect width="96" height="96" rx="22" fill="url(#g)"/><path d="@" fill="#fff"/></svg>
'''.replace("@", SHAPE)


def gradient(S):
    small = Image.new("RGB", (256, 256))
    small.putdata([tuple(round(a + (b - a) * (x + y) / 510) for a, b in zip(TOP, BOTTOM)) for y in range(256) for x in range(256)])
    return small.resize((S, S), Image.BICUBIC).convert("RGBA")


def draw(size, *, shape="rounded", scale=1.0):
    """shape: rounded square, full square (the phone cuts it) or circle; scale: size of the mark"""
    S = 1536 if size > 200 else 1024  # draw big, then scale down for smooth edges
    im, mask = gradient(S), Image.new("L", (S, S), 0)
    m = ImageDraw.Draw(mask)
    if shape == "full": m.rectangle([0, 0, S, S], fill=255)
    elif shape == "circle": m.ellipse([0, 0, S - 1, S - 1], fill=255)
    else: m.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 22 / 96), fill=255)
    im.putalpha(mask)
    k = S / 96 * scale
    ImageDraw.Draw(im).polygon([((x - 48) * k + S / 2, (y - 48) * k + S / 2) for x, y in OUTLINE], fill=WHITE)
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
