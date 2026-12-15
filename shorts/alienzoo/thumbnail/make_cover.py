# Shorts cover for "How to Keep a Human Alive" (thumbnail skill, 2026-12-15; see BRIEF.md).
# The plate is the AlienzooCover still (no captions): the human sitting on the bare rock, cheeks full and blue in the face,
# the keeper's finger an inch from his cheek. This adds the composited text HUMANS / AS PETS? (Montserrat Black, OFL) in
# the upper band, below the top 12 % the Shorts UI covers, and writes the review set (180x320, 94x168, grayscale).
# Usage: python3 make_cover.py <plate.png> [out.png] ["LINE 1|LINE 2"]   (default text: the owner's pick)
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "..", "..", "video", "public", "fonts", "Montserrat-VF.ttf")
src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "cover.png")
im = Image.open(src).convert("RGBA").resize((1080, 1920), Image.LANCZOS)
one, two = (sys.argv[3] if len(sys.argv) > 3 else "HUMANS|AS PETS?").split("|")
y = 270
for text, col, size in [(one, (255, 255, 255), 176), (two, (255, 225, 74), 176)]:
    font = ImageFont.truetype(FONT, size)
    try: font.set_variation_by_name("Black")
    except Exception: pass
    while True:   # never wider than 940 px
        l, t, r, b = ImageDraw.Draw(im).textbbox((0, 0), text, font=font, stroke_width=16)
        if r - l <= 940: break
        size -= 4; font = ImageFont.truetype(FONT, size); font.set_variation_by_name("Black")
    x = (1080 - (r - l)) // 2 - l
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x + 8, y - t + 12), text, font=font, fill=(0, 0, 0, 170), stroke_width=16, stroke_fill=(0, 0, 0, 170))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(12)))
    ImageDraw.Draw(im).text((x, y - t), text, font=font, fill=col + (255,), stroke_width=16, stroke_fill=(26, 16, 44, 255))
    print(text, size, "box", x + l, y, x + r, y + b - t)
    y += (b - t) + 14
im = im.convert("RGB"); im.save(dst)
base = dst.rsplit(".", 1)[0]
im.resize((180, 320), Image.LANCZOS).save(base + "_mobile.png")
im.resize((94, 168), Image.LANCZOS).save(base + "_small.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(base + "_gray.png")
print("wrote", dst, "+ review set")
