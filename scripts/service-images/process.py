"""
Service row images (What we build stack) from the Unsplash originals in
hero-src/ (gitignored). Output: public/services/<name>.webp + .png at 2x the
largest display size, transparent, made to sit on the #0B0B0B rows.

Two treatments:
  blend  photos shot on near-black (01, 03, 04, 05, 06). Luminance key: each
         pixel C becomes colour F = C / a with alpha a = min(1, max(C) / T), so
         composited over black it is exactly the original photo, and over the
         row's #0B0B0B the photo's black becomes the row's black (no box, no
         grey rectangle). Then a soft per-side edge fade so nothing that isn't
         black (lit surfaces, metal) ends in a hard edge. No colour changes.
  cut    02: full cut-out of the monitor + laptop. rembg (isnet) mask,
         intersected with hand-placed outlines of the monitor and the laptop
         (drops the headphones, cable, plant and desk), edges decontaminated
         against the wall colour so there is no light halo on black.

Run (from the repo root, with the hero pipeline's venv and model):
  U2NET_HOME=.tools/u2net .tools/venv/Scripts/python.exe -I scripts/service-images/process.py
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "hero-src")
OUT = os.path.join(ROOT, "public", "services")
EXPORT_W = 1120  # 2x a ~560px display width

# fade = (left, top, right, bottom) as fractions of the crop's width/height.
# black = the photo's own backdrop level (0-255): mapped to 0, so after the key
# it lands exactly on the row's #0B0B0B instead of a lighter haze.
ITEMS = [
    dict(name="01-websites", src="01 Websites.jpg", mode="blend", crop=(300, 700, 3648, 3000), fade=(0.38, 0.18, 0.08, 0.3), black=18),
    dict(name="02-software", src="02 Software.jpg", mode="cut"),
    dict(name="03-automation", src="03 Automation.jpg", mode="blend", crop=(0, 0, 4507, 3004), fade=(0.22, 0.22, 0.14, 0.32), black=4),
    dict(name="04-ai", src="04 AI.jpg", mode="blend", crop=(1000, 4200, 6146, 8200), fade=(0.16, 0.14, 0.06, 0.26), black=7),
    dict(name="05-hosting", src="05 Hosting.jpg", mode="blend", crop=(900, 0, 4928, 3264), fade=(0.42, 0.3, 0.14, 0.36), black=12),
    dict(name="06-support", src="06 Support.jpg", mode="blend", crop=(1100, 600, 7900, 5300), fade=(0.18, 0.24, 0.12, 0.22), black=14),
]
T = 0.30  # luminance at which a pixel is fully opaque

# 02 outlines, measured on a 1536px-wide copy of the 4080px original.
OUTLINES_02 = [
    [(158, 56), (1386, 27), (1343, 622), (150, 586)],  # monitor
    [(408, 557), (862, 577), (832, 882), (352, 878)],  # laptop screen
    [(352, 878), (835, 882), (830, 988), (155, 920)],  # laptop base
]


def ramp(n, f):
    """0 → 1 over the first f*n pixels (smoothstep), 1 after."""
    if f <= 0:
        return np.ones(n, np.float32)
    x = np.clip(np.arange(n, dtype=np.float32) / max(1.0, f * n), 0, 1)
    return x * x * (3 - 2 * x)


def edge_fade(w, h, fade):
    l, t, r, b = fade
    fx = ramp(w, l) * ramp(w, r)[::-1]
    fy = ramp(h, t) * ramp(h, b)[::-1]
    return np.outer(fy, fx)


def blend(it):
    im = Image.open(os.path.join(SRC, it["src"])).convert("RGB").crop(it["crop"])
    h = round(im.height * EXPORT_W / im.width)
    im = im.resize((EXPORT_W, h), Image.LANCZOS)
    c = np.asarray(im).astype(np.float32) / 255
    b0 = it.get("black", 0) / 255
    c = np.clip((c - b0) / (1 - b0), 0, 1)  # black point
    a = np.clip(c.max(-1) / T, 0, 1)
    f = np.where(a[..., None] > 1e-4, c / np.maximum(a[..., None], 1e-4), 0)
    f = np.clip(f, 0, 1)
    a = a * edge_fade(EXPORT_W, h, it["fade"])
    return np.dstack([f, a])


def cut(it):
    import onnxruntime as ort
    from rembg import new_session, remove

    so = ort.SessionOptions()
    so.enable_cpu_mem_arena = False
    so.enable_mem_pattern = False
    so.intra_op_num_threads = 2
    so.inter_op_num_threads = 1
    session = new_session("isnet-general-use", sess_opts=so)

    full = Image.open(os.path.join(SRC, it["src"])).convert("RGB")
    k = 2048 / full.width
    small = full.resize((2048, round(full.height * k)), Image.LANCZOS)
    m = remove(small, session=session, only_mask=True).resize(full.size, Image.BILINEAR)
    a = np.asarray(m).astype(np.float32) / 255

    # Outlines at full resolution, grown slightly, soft edge.
    s = full.width / 1536
    shape = Image.new("L", full.size, 0)
    d = ImageDraw.Draw(shape)
    for poly in OUTLINES_02:
        d.polygon([(x * s, y * s) for x, y in poly], fill=255)
    shape = shape.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
    a = a * (np.asarray(shape).astype(np.float32) / 255)
    # Tighten the matte (drops the soft wall/desk fringe), keep the largest blobs.
    a = np.clip((a - 0.2) / 0.65, 0, 1)
    lab, n = ndimage.label(a > 0.5)
    if n > 2:
        sizes = ndimage.sum(a > 0.5, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.argsort(sizes)[-2:])
        keep = ndimage.binary_dilation(keep, iterations=4)
        a = a * keep
    a = ndimage.gaussian_filter(a, 0.8)

    rgb = np.asarray(full).astype(np.float32) / 255
    hard = a > 0.5
    bg_px = rgb[ndimage.binary_dilation(hard, iterations=30) == 0]
    bg = np.median(bg_px, axis=0)
    al = np.clip(a, 1e-3, 1)[..., None]
    fg = np.clip((rgb - (1 - al) * bg) / al, 0, 1)
    edge = (a > 0.02) & (a < 0.98)
    rgb = np.where(edge[..., None], fg, rgb)
    # Edge pixels darker than the object would read as a light rim on black
    # otherwise: pull the outermost band toward the object's dark frame.
    dist = ndimage.distance_transform_edt(a > 0.5)
    band = np.clip(1 - dist / 6, 0, 1)[..., None] * (a[..., None] < 0.999)
    rgb = rgb * (1 - band * 0.5)

    img = Image.fromarray((np.dstack([rgb, a]) * 255 + 0.5).astype(np.uint8), "RGBA")
    bbox = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    img = img.crop(bbox)
    h = round(img.height * EXPORT_W / img.width)
    img = img.resize((EXPORT_W, h), Image.LANCZOS)
    return np.asarray(img).astype(np.float32) / 255


def box_check(name, arr):
    """Composite over the row colour; report how far the outer bands and the
    whole image stray from #0B0B0B (a visible box shows up here first)."""
    row = 11 / 255
    comp = arr[..., :3] * arr[..., 3:] + row * (1 - arr[..., 3:])
    lum = comp.max(-1) * 255
    h, w = lum.shape
    b = max(2, int(0.02 * min(h, w)))
    bands = [lum[:, :b], lum[:b, :], lum[:, -b:], lum[-b:, :]]
    print(f"  {name}: outer bands max {max(x.max() for x in bands) - 11:.1f} levels above #0B0B0B")


def save(name, arr):
    os.makedirs(OUT, exist_ok=True)
    img = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    img.save(os.path.join(OUT, name + ".png"), optimize=True)
    img.save(os.path.join(OUT, name + ".webp"), quality=86, alpha_quality=100, method=6)
    print(name, img.size)


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for it in ITEMS:
        if only and it["name"] not in only:
            continue
        arr = blend(it) if it["mode"] == "blend" else cut(it)
        save(it["name"], arr)
        box_check(it["name"], arr)
