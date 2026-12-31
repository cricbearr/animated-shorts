# The review set of a cover: phone size, small size, grey. Usage: python3 review.py cover.png
from PIL import Image, ImageOps
import sys
b = sys.argv[1].rsplit(".", 1)[0]; im = Image.open(sys.argv[1]).convert("RGB")
for w, h, t in ((180, 320, "mobile"), (94, 168, "small")): im.resize((w, h), Image.LANCZOS).save(f"{b}_{t}.png")
ImageOps.grayscale(im.resize((180, 320), Image.LANCZOS)).save(f"{b}_gray.png")
