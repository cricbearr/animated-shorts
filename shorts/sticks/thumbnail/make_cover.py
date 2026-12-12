# Shorts cover for "The Stick That Caught a Thief" (thumbnail skill, 2026-12-11).
# Concept A "Why cut it?": the plate is the SticksCover still (rendered by the owner, no captions); this
# script adds the composited text "WHY CUT IT?" (Montserrat Black from video/public/fonts, OFL) in the upper band, below
# the top 12 % the Shorts UI covers, and writes the review set (mobile 180x320, small 94x168, grayscale).
# Usage: python3 make_cover.py <plate.png> [out.png]
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "..", "..", "video", "public", "fonts", "Montserrat-VF.ttf")
src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "cover.png")
im = Image.open(src).convert("RGBA").resize((1080, 1920), Image.LANCZOS)
font = ImageFont.truetype(FONT, 176)
try: font.set_variation_by_name("Black")
except Exception: pass
# two stacked lines in the upper band (clear of the top 12 % = 230 px and above the face at ~y 800)
lines = [("WHY", (255, 255, 255), 236), ("CUT IT?", (255, 225, 74), 420)]   # "CUT IT?" in the caption accent yellow (the candle colour)
shadow = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(shadow); d = ImageDraw.Draw(im)
pos = []
for t, col, y in lines:
    w = d.textbbox((0, 0), t, font=font)[2]; x = (1080 - w) // 2; pos.append((t, col, x, y))
    sd.text((x + 10, y + 14), t, font=font, fill=(0, 0, 0, 170))
im = Image.alpha_composite(im, shadow.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(im)
for t, col, x, y in pos: d.text((x, y), t, font=font, fill=col + (255,), stroke_width=20, stroke_fill=(26, 15, 31, 255))
im = im.convert("RGB"); im.save(dst)
base = dst.rsplit(".", 1)[0]
im.resize((180, 320), Image.LANCZOS).save(base + "_mobile.png")
im.resize((94, 168), Image.LANCZOS).save(base + "_small.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(base + "_gray.png")
print("wrote", dst, "+ review set")
