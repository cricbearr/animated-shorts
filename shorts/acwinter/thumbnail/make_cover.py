# Shorts cover for "Why He Runs the AC in Winter" (thumbnail skill, 2026-12-14).
# Concept C "The clear patch": the plate is the AcwinterCover still (rendered by the owner, no captions): the hero big and
# smug in the one clear patch of a fogged windshield, the A/C glow under his chin, his friend frozen in the fog behind.
# This script mirrors the plate (the hero moves to the left, away from the Shorts buttons on the right), adds the
# composited text WRONG / BUTTON? (Montserrat Black from video/public/fonts, OFL) in the upper band, below the top 12 %
# the Shorts UI covers, and writes the review set (mobile 180x320, small 94x168, grayscale).
# Usage: python3 make_cover.py <plate.png> [out.png]
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "..", "..", "video", "public", "fonts", "Montserrat-VF.ttf")
src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "cover.png")
im = ImageOps.mirror(Image.open(src).convert("RGBA").resize((1080, 1920), Image.LANCZOS))
# no push-in: a 1.2x crop lost the fogged friend, and the clear-vs-fogged contrast is the cover
font = ImageFont.truetype(FONT, 172)
try: font.set_variation_by_name("Black")
except Exception: pass
# two stacked words in y 236-600 (thumbnail-learnings): white, then the cold accent; no word shared with the title
lines = [("WRONG", (255, 255, 255)), ("BUTTON?", (120, 222, 255))]
y = 250
boxes = []
for text, col in lines:
    d = ImageDraw.Draw(im)
    l, t, r, b = d.textbbox((0, 0), text, font=font, stroke_width=16)
    x = (1080 - (r - l)) // 2 - l
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x + 8, y - t + 12), text, font=font, fill=(0, 0, 0, 170), stroke_width=16, stroke_fill=(0, 0, 0, 170))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(12)))
    d = ImageDraw.Draw(im)
    d.text((x, y - t), text, font=font, fill=col + (255,), stroke_width=16, stroke_fill=(20, 28, 48, 255))
    boxes.append((x, y, x + r - l, y + b - t)); last = (x, y, r - l, b - t)
    y += (b - t) + 14
# frost glints on the accent word only (cold = rime and glints, never squiggles: thumbnail-learnings 12-13)
x0, y0, w, h = last
for gx, gy, s in [(x0 + 30, y0 + 30, 22), (x0 + w - 60, y0 + 24, 18), (x0 + w // 2, y0 + h - 40, 15)]:
    for k, (dx, dy) in enumerate([(1, 0), (0, 1), (0.7, 0.7), (0.7, -0.7)]):
        d.line([(gx - dx * s, gy - dy * s), (gx + dx * s, gy + dy * s)], fill=(255, 255, 255, 255), width=5 if k < 2 else 3)
print("text boxes", boxes)
im = im.convert("RGB"); im.save(dst)
base = dst.rsplit(".", 1)[0]
im.resize((180, 320), Image.LANCZOS).save(base + "_mobile.png")
im.resize((94, 168), Image.LANCZOS).save(base + "_small.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(base + "_gray.png")
print("wrote", dst, "+ review set")
