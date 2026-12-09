# Shorts cover for "Never Lend Anything in This Society" (thumbnail skill, 2026-12-09).
# Concept B "one chair, forty back": the plate is the BorrowCover still (rendered by the owner, no captions); this
# script adds the composited text "1 -> 40" (Montserrat Black from video/public/fonts, OFL) in the upper band, below
# the top 12 % the Shorts UI covers, and writes the review set (mobile 180x320, small 94x168, grayscale).
# Usage: python3 make_cover.py <plate.png> [out.png]
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "..", "..", "video", "public", "fonts", "Montserrat-VF.ttf")
src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "cover.png")
im = Image.open(src).convert("RGBA").resize((1080, 1920), Image.LANCZOS)
font = ImageFont.truetype(FONT, 250)
try: font.set_variation_by_name("Black")
except Exception: pass
parts = [("1", (255, 255, 255)), ("→", (255, 255, 255)), ("40", (255, 225, 74))]  # 1 -> 40, the 40 in the caption accent yellow
gap = 40; widths = [ImageDraw.Draw(im).textbbox((0, 0), t, font=font)[2] for t, _ in parts]
x = (1080 - (sum(widths) + gap * (len(parts) - 1))) // 2; y = 300                 # upper band, clear of the top 12 % (230 px)
shadow = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(shadow)
d = ImageDraw.Draw(im); xx = x
for (t, col), w in zip(parts, widths):
    sd.text((xx + 10, y + 14), t, font=font, fill=(0, 0, 0, 170))
    xx += w + gap
im = Image.alpha_composite(im, shadow.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(im); xx = x
for (t, col), w in zip(parts, widths):
    d.text((xx, y), t, font=font, fill=col + (255,), stroke_width=22, stroke_fill=(26, 15, 31, 255))
    xx += w + gap
im = im.convert("RGB"); im.save(dst)
base = dst.rsplit(".", 1)[0]
im.resize((180, 320), Image.LANCZOS).save(base + "_mobile.png")
im.resize((94, 168), Image.LANCZOS).save(base + "_small.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(base + "_gray.png")
print("wrote", dst, "+ review set")
