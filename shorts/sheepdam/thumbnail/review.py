# Review set for a cover (thumbnail skill 6.6): phone size, small size, grayscale.  python3 review.py cover.png
from PIL import Image, ImageOps
import sys
src = sys.argv[1]; base = src.rsplit(".", 1)[0]
im = Image.open(src).convert("RGB")
for w, h, tag in [(180, 320, "mobile"), (94, 168, "small")]: im.resize((w, h), Image.LANCZOS).save(f"{base}_{tag}.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(f"{base}_gray.png")
