# Hero prop images

The nine desk props in `public/hero/` are cut out of free Unsplash photos. The [Unsplash License](https://unsplash.com/license) allows commercial use and doesn't require attribution. `process.py` in this folder regenerates them.

## Sources

| Prop file | Photo | What's used |
| --- | --- | --- |
| `mouse` | https://unsplash.com/photos/-RBuQ2PK_L8 | Magic Mouse (pink spill removed from the edges, desaturated) |
| `plant` | https://unsplash.com/photos/PSqrILTGYKU | Plant (cut at top/right; those sides sit off-screen) |
| `notebook` | https://unsplash.com/photos/pUAM5hPaCRI | Open notebook, rotated 90° to fit its portrait slot |
| `stylus` | https://unsplash.com/photos/pUAM5hPaCRI | Yellow pencil |
| `phone` | https://unsplash.com/photos/pUAM5hPaCRI | Smartphone |
| `laptop` | https://unsplash.com/photos/kxVvxMobXM0 | Laptop with the mug resting on it (see note), rotated 180° so the photo-edge cuts face off-screen |
| `coffee` | https://unsplash.com/photos/VieM9BdZKFo | Cup and saucer (the spare photo), rotated 180° so its photo-edge cut faces down |
| `clip-1`, `clip-2` | https://unsplash.com/photos/YwPNWDNZHkg | The two rose-gold binder clips |

The mug in the laptop photo sits on the laptop's palm rest. Cutting it out would have left a bite in the laptop, so the mug stays with the laptop, and the coffee slot uses the cup and saucer from the spare photo.

## What the script does

1. **Cut-out:** `rembg` with the `isnet-general-use` model. The laptop's outline is built from its straight edges, each snapped to the photo's strongest edge, with the mug modelled as a circle. White-on-white items use a solid fill.
2. **Edges:** the matte is tightened and the background colour is removed from edge pixels, so there are no halos or leftover shadow.
3. **White balance:** each photo is neutralised against its own desk background. The mouse is neutralised against its own white body, because its background is pink.
4. **Shadow:** one shared shadow is baked into every prop: `rgba(0,0,0,.18)`, `0 12px`, `24px` blur. It's angled so it falls straight down in each prop's final rotated pose. It's scaled down only for the tiny clips, so it fits their canvas.
5. **Export:** each prop is fitted inside 2× its slot size. Some keep extra room via `fill`, so they stay clear of the headline and nav. Each is saved as `.webp` and `.png`.

## Re-running it

Download the six originals into `hero-src/` (git-ignored) as `mouse.jpg`, `plant.jpg`, `notebook-pencil-phone.jpg`, `laptop-mug.jpg`, `clips.jpg` and `spare.jpg`. Then run:

```bash
python -m venv .tools/venv
.tools/venv/Scripts/python -m pip install "rembg[cpu]" pillow numpy scipy   # bin/python on macOS/Linux
U2NET_HOME=.tools/u2net .tools/venv/Scripts/python -I scripts/hero-images/process.py hero-src public/hero .tools/prev
```

You can pass prop names at the end to redo only those, for example `... .tools/prev laptop coffee`. The crop boxes, rotations and placement for each prop are at the top of `process.py`.

The first run downloads the model (about 180 MB). On low-memory machines the script already turns off ONNX's memory arena.
