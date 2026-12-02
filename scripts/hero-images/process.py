"""Cut out hero props from the Unsplash source photos, clean edges, neutralise
white balance, add one shared baked shadow and export 2x WebP + PNG.

Usage (see scripts/hero-images/README.md):
  python -I scripts/hero-images/process.py hero-src public/hero .tools/prev [names...]
"""
import os, sys, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage
import onnxruntime as ort
from rembg import new_session, remove

SRC, OUT, PREV = sys.argv[1], sys.argv[2], sys.argv[3]
ONLY = set(sys.argv[4:])
os.makedirs(OUT, exist_ok=True)
os.makedirs(PREV, exist_ok=True)

# Shared shadow (CSS px at 1x): rgba(0,0,0,.18), offset 0 12px, blur 24px.
SHADOW_ALPHA, SHADOW_DY, SHADOW_BLUR = 0.18, 12, 24
SCALE = 2  # export at 2x slot size

# name, source, crop box (full-res), rotate (deg CCW, applied after cut-out),
# slot w/h (1x), placement inside the slot box, final CSS rotation (for the
# shadow direction), white-balance reference, keep-largest erosion radius,
# extra options.
ITEMS = [
    # Slot sizes are the reference (codefusion) slots +15%. The keyboard and
    # glasses have no reference slot; they are sized to scale with the mouse.
    dict(name="mouse", src="mouse.jpg", crop=(5150, 2480, 5960, 3900), rot=0, slot=(285, 453), place="center", fill=0.8,
         final_rot=53, wb="fg", erode=6, desat=0.25, spill=True),
    dict(name="plant", src="plant.jpg", crop=(3250, 0, 5773, 1750), rot=0, slot=(805, 690), place="top-right", fill=0.6,
         final_rot=0, wb="bg", erode=0, cut=("top", "right")),
    dict(name="keyboard", src="spare.jpg", crop=(3950, 1000, 5621, 3250), rot=0, slot=(715, 532), place="left",
         final_rot=22, wb="bg", erode=0, cut=("left",), geometry="keyboard"),
    dict(name="laptop", src="laptop-mug.jpg", crop=(0, 0, 3000, 4000), rot=180, slot=(840, 598), place="top-left",
         final_rot=0, wb="bg", erode=0, cut=("bottom", "right"), context="full", geometry="laptop"),
    dict(name="stylus", src="notebook-pencil-phone.jpg", crop=(3200, 1190, 3850, 2480), rot=0, slot=(345, 575),
         place="bottom-right", fill=0.86, final_rot=0, wb="bg", erode=2),
    # Horizontal pencil (tip pointing right) for the How we work progress track.
    dict(name="pencil", src="notebook-pencil-phone.jpg", crop=(3200, 1190, 3850, 2480), rot=-113.1, slot=(260, 40),
         place="center", final_rot=0, wb="bg", erode=2),
    dict(name="phone", src="notebook-pencil-phone.jpg", crop=(40, 1380, 1020, 2650), rot=0, slot=(230, 345),
         place="center", final_rot=0, wb="bg", erode=3),
    dict(name="coffee", src="spare.jpg", crop=(3560, 0, 5140, 1180), rot=180, slot=(345, 460), place="bottom-center",
         final_rot=0, wb="bg", erode=10, cut=("bottom",), context="full", solid=0.3),
    dict(name="glasses", src="laptop-mug.jpg", crop=(1050, 900, 2650, 2300), rot=38.7, slot=(480, 180), place="center",
         final_rot=-15, wb="bg", erode=0, geometry="glasses"),
]

so = ort.SessionOptions()
so.enable_cpu_mem_arena = False
so.enable_mem_pattern = False
so.intra_op_num_threads = 2
so.inter_op_num_threads = 1
session = new_session("isnet-general-use", sess_opts=so)


def srgb_to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin_to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def refine_edge(lum, p0, p1, search=70, skip=None):
    """Snap an approximate straight edge to the strongest luminance gradient
    along its normal, then fit a line robustly. Returns refined (p0, p1)."""
    (x0, y0), (x1, y1) = p0, p1
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    g = ndimage.gaussian_filter(lum, 2.0)
    H, W = g.shape
    pts = []
    for t in np.linspace(0.05, 0.95, 120):
        cx, cy = x0 + ux * L * t, y0 + uy * L * t
        if skip and skip(cx, cy):
            continue
        ds = np.arange(-search, search + 1)
        xs = np.clip(np.round(cx + nx * ds).astype(int), 0, W - 1)
        ys = np.clip(np.round(cy + ny * ds).astype(int), 0, H - 1)
        prof = g[ys, xs]
        grad = np.abs(np.gradient(prof))
        d = ds[int(np.argmax(grad))]
        pts.append((cx + nx * d, cy + ny * d, d))
    P = np.array(pts)
    d = P[:, 2]
    ok = np.abs(d - np.median(d)) < 2.5 * (np.median(np.abs(d - np.median(d))) + 1)
    P = P[ok]
    # fit d as linear function of t along the edge
    t = (P[:, 0] - x0) * ux + (P[:, 1] - y0) * uy
    off = (P[:, 0] - x0) * nx + (P[:, 1] - y0) * ny
    A = np.vstack([t, np.ones_like(t)]).T
    k, b = np.linalg.lstsq(A, off, rcond=None)[0]
    q0 = (x0 + nx * b, y0 + ny * b)
    q1 = (x0 + ux * L + nx * (k * L + b), y0 + uy * L + ny * (k * L + b))
    return q0, q1, int(ok.sum())


def line_intersect(a0, a1, b0, b1):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = a0, a1, b0, b1
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
    py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den
    return px, py


def laptop_mask(rgb, a):
    """Geometric laptop outline (straight edges snapped to the photo) plus the
    mug from the model mask, minus the glasses."""
    lum = rgb.mean(-1)
    H, W = lum.shape
    in_mug = lambda x, y: 2050 < y < 3450 and x > 1300
    lid0, lid1, n1 = refine_edge(lum, (500, 0), (1025, 1075))
    body0, body1, n2 = refine_edge(lum, (1100, 1110), (1850, 3400), skip=in_mug)
    bot0, bot1, n3 = refine_edge(lum, (1850, 3400), (0, 4000))
    corner = line_intersect(body0, body1, bot0, bot1)
    # Extend lines to the frame edges.
    top_x = line_intersect(lid0, lid1, (0, 0), (W, 0))
    left_y = line_intersect(bot0, bot1, (0, 0), (0, H))
    hinge_lid = line_intersect(lid0, lid1, (0, 1092), (W, 1092))
    hinge_body = line_intersect(body0, body1, (0, 1092), (W, 1092))
    poly = [(0, 0), top_x, hinge_lid, hinge_body, corner, left_y]
    poly = [(min(max(px, -5), W + 5), min(max(py, -5), H + 5)) for px, py in poly]
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon([(float(px), float(py)) for px, py in poly], fill=255)
    lap = np.asarray(m) > 0
    # Round the outer corner like a real laptop (radius ~55px at full res).
    disk = np.hypot(*np.mgrid[-55:56, -55:56]) <= 55
    # Opening, but only the erosion treats outside-the-photo as solid, so the
    # straight cuts at the photo edge stay intact and no frame grows inward.
    lap_round = ndimage.binary_dilation(ndimage.binary_erosion(lap, structure=disk, border_value=1), structure=disk, border_value=0)
    # Mug: a disk sized from the coffee surface, plus the handle from the model.
    yy, xx = np.mgrid[0:H, 0:W]
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    box = (yy > 2050) & (yy < 3460) & (xx > 1300) & (xx < 2960)
    coffee = box & (r_ > g_ + 0.05) & (g_ > b_) & (lum > 0.12) & (lum < 0.5)
    lab, n = ndimage.label(coffee)
    sizes = ndimage.sum(coffee, lab, range(1, n + 1))
    coffee = lab == (1 + int(np.argmax(sizes)))
    cy, cx = ndimage.center_of_mass(coffee)
    r_coffee = math.sqrt(coffee.sum() / math.pi)
    # Outer rim: walk outward from the coffee edge until the white rim ends.
    radii = []
    for ang in np.linspace(0, 2 * math.pi, 72, endpoint=False):
        prof = [lum[int(cy + math.sin(ang) * rr), int(cx + math.cos(ang) * rr)] for rr in range(int(r_coffee), int(r_coffee * 1.6))]
        prof = ndimage.gaussian_filter1d(np.array(prof), 2)
        radii.append(int(r_coffee) + int(np.argmin(np.gradient(prof)[10:])) + 10)
    R = float(np.median(radii))
    disk_m = (xx - cx) ** 2 + (yy - cy) ** 2 <= R ** 2
    handle_box = (xx > cx + R * 0.7) & (xx < cx + R * 1.75) & (np.abs(yy - cy - R * 0.55) < R * 0.45)
    handle = (a > 0.5) & handle_box & (lum > 0.55)
    lab, n = ndimage.label(handle)
    if n:
        sizes = ndimage.sum(handle, lab, range(1, n + 1))
        handle = lab == (1 + int(np.argmax(sizes)))
    mug = disk_m | ndimage.binary_closing(handle, iterations=4)
    print(f"  mug centre ({cx:.0f},{cy:.0f}) coffee r {r_coffee:.0f} outer R {R:.0f}", flush=True)
    shape = lap_round | mug
    print(f"  edges lid {lid0}->{lid1} body {body0}->{body1} bottom {bot0}->{bot1}; samples {n1}/{n2}/{n3}; corner {corner}; poly {poly}", flush=True)
    return shape


def keyboard_mask(rgb, crop):
    """Keyboard outline from its three visible straight edges (snapped to the
    photo) plus the photo's right frame edge, where it is cut off."""
    lum = rgb.mean(-1)
    H, W = lum.shape
    ox, oy = crop[0], crop[1]
    c = lambda X, Y: (X - ox, Y - oy)
    top0, top1, n1 = refine_edge(lum, c(4687, 1107), c(5560, 1622))
    lft0, lft1, n2 = refine_edge(lum, c(4600, 1225), c(4080, 2120))
    bot0, bot1, n3 = refine_edge(lum, c(4087, 2162), c(5560, 3020))
    frame = ((W - 1, 0), (W - 1, H))
    tl = line_intersect(top0, top1, lft0, lft1)
    bl = line_intersect(lft0, lft1, bot0, bot1)
    tr = line_intersect(top0, top1, *frame)
    br = line_intersect(bot0, bot1, *frame)
    poly = [tl, (tr[0] + 6, tr[1]), (br[0] + 6, br[1]), bl]
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon([(float(x), float(y)) for x, y in poly], fill=255)
    shape = np.asarray(m) > 0
    disk = np.hypot(*np.mgrid[-45:46, -45:46]) <= 45
    shape = ndimage.binary_dilation(ndimage.binary_erosion(shape, structure=disk, border_value=1), structure=disk, border_value=0)
    angle = math.degrees(math.atan2(top1[1] - top0[1], top1[0] - top0[0]))
    print(f"  keyboard edges: samples {n1}/{n2}/{n3}; corners tl {tuple(round(v) for v in tl)} bl {tuple(round(v) for v in bl)}; angle {angle:.1f}", flush=True)
    return shape, angle


def glasses_alpha(rgb, crop):
    """Dark frames on a light desk: matte from luminance. Lenses stay clear,
    the desk shadow and the laptop's dark keys/bezel are left out."""
    lum = rgb.mean(-1)
    H, W = lum.shape
    yy, xx = np.mgrid[0:H, 0:W]
    X, Y = xx + crop[0], yy + crop[1]
    laptop_edge = 1100 + (Y - 1100) * 0.317  # laptop's right edge in the photo
    region = (X > laptop_edge - 20) & (Y < 2240) & (Y > 930)
    core = (lum < 0.45) & region
    core = ndimage.binary_closing(core, iterations=2)
    lab, n = ndimage.label(core)
    sizes = ndimage.sum(core, lab, range(1, n + 1))
    core = np.isin(lab, 1 + np.flatnonzero(sizes > 800))
    # fill tiny specular gaps only (keep the lens openings)
    holes = ndimage.binary_fill_holes(core) & ~core
    hl, hn = ndimage.label(holes)
    hs = ndimage.sum(holes, hl, range(1, hn + 1))
    core |= np.isin(hl, 1 + np.flatnonzero(hs < 1500))
    soft = np.clip((0.70 - lum) / (0.70 - 0.25), 0, 1)
    band = ndimage.binary_dilation(core, iterations=3) & region
    a = np.where(core, 1.0, np.where(band, soft, 0.0)).astype(np.float32)
    a = ndimage.gaussian_filter(a, 0.6)
    return a, core


def cut_out(it):
    full = Image.open(os.path.join(SRC, it["src"])).convert("RGB")
    im = full.crop(it["crop"])
    rgb = np.asarray(im).astype(np.float32) / 255
    if it.get("context") == "full":
        k = 2048 / max(full.size)
        small = full.resize((round(full.width * k), round(full.height * k)), Image.LANCZOS)
        m = remove(small, session=session, only_mask=True).resize(full.size, Image.BILINEAR).crop(it["crop"])
        a = np.asarray(m).astype(np.float32) / 255
    else:
        a = np.asarray(remove(im, session=session, only_mask=True)).astype(np.float32) / 255

    solid = it.get("solid")
    hard = (a > solid) if solid else (a > 0.5)
    geo = it.get("geometry")
    rot = it["rot"]
    if geo == "laptop":
        shape = laptop_mask(rgb, a)
        hard = shape
    elif geo == "keyboard":
        shape, ang = keyboard_mask(rgb, it["crop"])
        hard = shape
        rot = ang + 180  # long axis horizontal, cut end to the left
    elif geo == "glasses":
        a_gl, hard = glasses_alpha(rgb, it["crop"])
    if solid:
        hard = ndimage.binary_fill_holes(hard)
        hard = ndimage.binary_opening(hard, iterations=3)
    # Keep only the main item: erode until thin touching parts detach (e.g. the
    # glasses arm), keep the largest blob, then grow it back inside the mask.
    r = it["erode"]
    core = ndimage.binary_erosion(hard, iterations=r) if r else hard
    lab, n = ndimage.label(core)
    if n > 1:
        sizes = ndimage.sum(core, lab, range(1, n + 1))
        core = lab == (1 + int(np.argmax(sizes)))
    keep = ndimage.binary_dilation(core, iterations=r + 3) if r else core
    if geo in ("laptop", "keyboard"):
        a = np.clip(ndimage.gaussian_filter(shape.astype(np.float32), 1.6) * 1.15 - 0.075, 0, 1)
    elif geo == "glasses":
        a = a_gl
    elif solid:
        # White-on-white items: the model's alpha is patchy, so use the cleaned
        # shape itself with a smooth anti-aliased edge.
        shape = ndimage.binary_fill_holes(hard & keep)
        a = np.clip(ndimage.gaussian_filter(shape.astype(np.float32), 1.6) * 1.15 - 0.075, 0, 1)
    else:
        a = a * keep
        # Tighten the matte: drops soft contact shadows and background fringe.
        a = np.clip((a - 0.2) / 0.65, 0, 1)
        a = ndimage.gaussian_filter(a, 0.7)

    # Background colour estimate (pixels clearly outside the item).
    bg_px = rgb[ndimage.binary_dilation(hard, iterations=20) == 0]
    bg = np.median(bg_px, axis=0) if len(bg_px) > 100 else np.array([0.95, 0.95, 0.95])

    # Colour decontamination on edges: F = (C - (1-a) B) / a
    al = np.clip(a, 1e-3, 1)[..., None]
    fg = np.clip((rgb - (1 - al) * bg) / al, 0, 1)
    edge = (a > 0.02) & (a < 0.98)
    rgb = np.where(edge[..., None], fg, rgb)

    # White balance in linear light.
    lin = srgb_to_lin(rgb)
    if it["wb"] == "bg":
        ref = srgb_to_lin(bg)
    else:  # neutral reference from the item's own bright pixels (white mouse)
        sel = (a > 0.95) & (rgb.mean(-1) > 0.6)
        ref = np.median(lin[sel], axis=0)
    gains = ref.mean() / np.maximum(ref, 1e-4)
    lin = lin * gains

    rgb = lin_to_srgb(lin)
    if it.get("desat") is not None:
        grey = rgb.mean(-1, keepdims=True)
        rgb = grey + (rgb - grey) * it["desat"]
    if it.get("spill"):
        # Pink spill on the edges: fully desaturate the outer edge band.
        dist = ndimage.distance_transform_edt(a > 0.5)
        band = np.clip(1 - dist / 14, 0, 1)[..., None]
        grey = rgb.mean(-1, keepdims=True)
        rgb = rgb * (1 - band) + grey * band

    out = np.dstack([rgb, a])
    img = Image.fromarray((out * 255 + 0.5).astype(np.uint8), "RGBA")
    if rot:
        img = img.rotate(rot, expand=True, resample=Image.BICUBIC)
    # Trim to the item's bounds.
    bbox = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    return img.crop(bbox), gains


def compose(it, item):
    sw, sh = it["slot"][0] * SCALE, it["slot"][1] * SCALE
    # Shared shadow; scaled down only for tiny props (the clips) so it fits.
    fit = min(1.0, min(sw, sh) / 400)
    blur = SHADOW_BLUR * SCALE / 2 * fit  # CSS blur radius = 2 sigma
    dy = SHADOW_DY * SCALE * fit
    # Shadow points straight down in the final (rotated) pose.
    th = math.radians(-it["final_rot"])
    sdx, sdy = -dy * math.sin(th), dy * math.cos(th)
    pad = int(blur * 2 + dy)
    cut = set(it.get("cut", ()))
    pl = 0 if "left" in cut else pad
    pr = 0 if "right" in cut else pad
    pt = 0 if "top" in cut else pad
    pb = 0 if "bottom" in cut else pad
    # fill < 1 keeps the item smaller than its slot (clear of the text/nav).
    f = it.get("fill", 1.0)
    k = min((sw - pl - pr) / item.width, (sh - pt - pb) / item.height) * f
    item = item.resize((max(1, round(item.width * k)), max(1, round(item.height * k))), Image.LANCZOS)
    iw, ih = item.size
    place = it["place"]
    x = {"left": pl, "right": sw - pr - iw}.get(
        "left" if "left" in place else "right" if "right" in place else "c", (sw - iw) // 2)
    y = {"top": pt, "bottom": sh - pb - ih}.get(
        "top" if "top" in place else "bottom" if "bottom" in place else "c", (sh - ih) // 2)

    canvas = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    a = Image.new("L", (sw, sh), 0)
    a.paste(item.getchannel("A"), (x, y))
    sh_a = np.asarray(a).astype(np.float32) / 255
    sh_a = ndimage.shift(sh_a, (sdy, sdx), order=1)
    sh_a = ndimage.gaussian_filter(sh_a, blur) * SHADOW_ALPHA
    shadow = Image.fromarray(np.dstack([np.zeros((sh, sw, 3)), sh_a * 255]).astype(np.uint8), "RGBA")
    canvas = Image.alpha_composite(canvas, shadow)
    layer = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    layer.paste(item, (x, y))
    return Image.alpha_composite(canvas, layer), (x, y, iw, ih)


for it in ITEMS:
    if ONLY and it["name"] not in ONLY:
        continue
    item, gains = cut_out(it)
    final, box = compose(it, item)
    final.save(os.path.join(OUT, it["name"] + ".png"), optimize=True)
    final.save(os.path.join(OUT, it["name"] + ".webp"), quality=86, alpha_quality=90, method=6)
    # Preview on the hero background colour.
    bg = Image.new("RGBA", final.size, (249, 249, 249, 255))
    Image.alpha_composite(bg, final).convert("RGB").save(os.path.join(PREV, it["name"] + ".jpg"), quality=88)
    print(f"{it['name']}: {final.size[0]}x{final.size[1]} item box {box} wb gains {np.round(gains, 3).tolist()}", flush=True)
