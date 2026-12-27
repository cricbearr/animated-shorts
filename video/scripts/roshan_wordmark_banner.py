"""YouTube banner (2560x1440) from the owner's Roshan Tales wordmark logo. Run from the repo root:
    python3 video/scripts/roshan_wordmark_banner.py
Reads channel/roshan-tales/wordmark/logo.png (the owner's file), writes wordmark_banner.png and wordmark_banner_safe_preview.png beside it.
The wordmark is cut out of the square logo and centred inside the 1546x423 safe area on the logo's own background colour."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = "channel/roshan-tales/wordmark/"
W, H, SAFE_W, SAFE_H = 2560, 1440, 1546, 423
MARK_H = 372                                   # wordmark height inside the 423 px safe band

src = Image.open(D + "logo.png").convert("RGB")
a = np.asarray(src).astype(np.int16)
edge = np.concatenate([a[:24].reshape(-1, 3), a[-24:].reshape(-1, 3), a[:, :24].reshape(-1, 3), a[:, -24:].reshape(-1, 3)])
bg = tuple(int(v) for v in np.median(edge, axis=0))
ink = np.abs(a - np.array(bg)).sum(axis=2) > 60   # anything that is not the background
ys, xs = np.where(ink)
pad = 26
box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(src.width, xs.max() + pad), min(src.height, ys.max() + pad))
mark = src.crop(box)
k = MARK_H / (ys.max() - ys.min())
mark = mark.resize((round(mark.width * k), round(mark.height * k)), Image.LANCZOS)
# feather the cut edge into the flat background so no seam shows
m = Image.new("L", mark.size, 0)
f = max(4, round(pad * k * 0.6))
ImageDraw.Draw(m).rectangle((f, f, mark.width - f, mark.height - f), fill=255)
m = m.filter(ImageFilter.GaussianBlur(f / 2.5))

def banner(guides: bool) -> Image.Image:
    im = Image.new("RGB", (W, H), bg)
    im.paste(mark, ((W - mark.width) // 2, (H - mark.height) // 2), m)
    if guides:
        d = ImageDraw.Draw(im)
        for w, col in ((SAFE_W, "#ff3b3b"), (1855, "#3bd1ff"), (2554, "#e0b400")):   # all devices, tablet, desktop
            d.rectangle(((W - w) // 2, (H - SAFE_H) // 2, (W + w) // 2, (H + SAFE_H) // 2), outline=col, width=5)
    return im

banner(False).save(D + "wordmark_banner.png")
banner(True).save(D + "wordmark_banner_safe_preview.png")
print("background", bg, "wordmark", mark.size)
