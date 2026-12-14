#!/usr/bin/env python3
"""Draw the app icons (a yellow </> on a dark rounded square) into icons/.
Usage: python3 tools/make_icons.py   (needs Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
INK, YELLOW = (22, 22, 26, 255), (255, 230, 0, 255)
FONTS = ["/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf",
         "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"]


def font(px):
    for f in FONTS:
        if Path(f).exists():
            return ImageFont.truetype(f, px)
    return ImageFont.load_default()


def draw(size, *, maskable=False, rounded=True):
    S = 1024  # draw big, then scale down for smooth edges
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable or not rounded:
        d.rectangle([0, 0, S, S], fill=INK)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=INK)
    # Maskable icons get cropped to a circle: keep the mark inside the middle 60%.
    scale = 0.36 if maskable else 0.46
    f = font(int(S * scale))
    # Draw each character on its own: the font would otherwise join "</" into a ligature.
    chars = ["<", "/", ">"]
    boxes = [d.textbbox((0, 0), c, font=f) for c in chars]
    gap = S * 0.015
    w = sum(b[2] - b[0] for b in boxes) + gap * 2
    h = max(b[3] for b in boxes) - min(b[1] for b in boxes)
    top = min(b[1] for b in boxes)
    x = (S - w) / 2
    y0 = (S - h) / 2 - top - S * 0.04
    for c, b in zip(chars, boxes):
        d.text((x - b[0], y0), c, font=f, fill=YELLOW)
        x += b[2] - b[0] + gap
    # a small yellow bar under the mark, like a text cursor
    bw = w * 0.5
    y = (S + h) / 2 + S * 0.02
    d.rounded_rectangle([(S - bw) / 2, y, (S + bw) / 2, y + S * 0.045], radius=int(S * 0.02), fill=YELLOW)
    return im.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    draw(192).save(OUT / "icon-192.png", optimize=True)
    draw(512).save(OUT / "icon-512.png", optimize=True)
    draw(512, maskable=True).save(OUT / "maskable-512.png", optimize=True)
    draw(180, rounded=False).save(OUT / "apple-touch-icon.png", optimize=True)
    draw(32).save(OUT / "favicon-32.png", optimize=True)
    for p in sorted(OUT.glob("*.png")):
        print(p.relative_to(ROOT), p.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
