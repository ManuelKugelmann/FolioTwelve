"""Turns painted pictures (devlog/paint/out/, made by paint.py) into the pictures of the game (public/art/*.webp) and
writes what the game needs to know of them to src/data/art.js.

  python scripts/paint/cut.py            all pictures named in scripts/paint/cut.json
  python scripts/paint/cut.py well,sea   only these

cut.json: { name: { from: a picture under devlog/paint/out/, most: its longer side in pixels,
                    keen: true - with key: also a faint pink haze is background (white things; not for a thing with rose or violet in it)
                    key: true - it stands alone on a flat background, which is taken away; it is cut to what is left and stands on its lower edge
                    crop: [left, top, right, bottom] in shares of the picture, before anything else } }
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SOURCE, OUT, DATA = ROOT / 'devlog' / 'paint' / 'out', ROOT / 'public' / 'art', ROOT / 'src' / 'data' / 'art.js'
KEEN = 12, 36  # the same for a picture with `keen`: a white thing on which the background has left a pink haze
THING, BACK = 34, 80  # how pink a colour is (red and blue over green): below THING it is the thing, above BACK the background; less where the background itself is pale


def keyed(picture, keen=False):
    """The picture without its flat pink background: soft at the edge, and the background's colour taken out of the edge.
    Pink is asked for because nothing in these pictures is pink: what is as red and as blue at once, over its green, is background."""
    rgb = np.asarray(picture.convert('RGB')).astype(np.float32)
    edge = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    back = np.median(edge, axis=0)
    pink = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    paleness = float(min(back[0], back[2]) - back[1])
    thing = min(KEEN[0] if keen else THING, 0.3 * paleness)
    alpha = 1 - np.clip((pink - thing) / (max(thing + 15, min(KEEN[1] if keen else BACK, 0.62 * paleness)) - thing), 0, 1)
    # Single stray pixels, inside and outside: a small median takes both.
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))).astype(np.float32) / 255
    solid = np.maximum(alpha, 0.05)[..., None]
    clean = np.clip((rgb - (1 - solid) * back) / solid, 0, 255)  # what the thing's own colour was under the mix
    # What is left of the pink in the edge is taken down to the green.
    most = clean[..., 1:2] + thing
    clean[..., 0:1] = np.where(alpha[..., None] < 0.999, np.minimum(clean[..., 0:1], np.maximum(most, clean[..., 0:1] - 60)), clean[..., 0:1])
    clean[..., 2:3] = np.where(alpha[..., None] < 0.999, np.minimum(clean[..., 2:3], most), clean[..., 2:3])
    out = np.dstack([np.where(alpha[..., None] < 0.999, clean, rgb), alpha * 255]).astype(np.uint8)
    cut = Image.fromarray(out, 'RGBA')
    box = cut.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    return cut.crop(box)


def main():
    plan = json.loads(Path(__file__).with_name('cut.json').read_text(encoding='utf8'))
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else list(plan)
    OUT.mkdir(parents=True, exist_ok=True)
    for name in only:
        how = plan[name]
        picture = Image.open(SOURCE / how['from'])
        if 'crop' in how:
            left, top, right, bottom = how['crop']
            picture = picture.crop((round(left * picture.width), round(top * picture.height), round(right * picture.width), round(bottom * picture.height)))
        picture = keyed(picture, how.get('keen', False)) if how.get('key') else picture.convert('RGB')
        picture.thumbnail((how['most'], how['most']), Image.LANCZOS)
        picture.save(OUT / f'{name}.webp', quality=86, method=6)
        print(name, picture.size, f'{(OUT / f"{name}.webp").stat().st_size / 1024:.0f} KiB')
    lines = []
    for name in plan:
        file = OUT / f'{name}.webp'
        if file.exists():
            wide, high = Image.open(file).size
            lines.append(f"    {json.dumps(name) if '-' in name else name}: {{ file: 'art/{name}.webp', wide: {wide}, high: {high} }}")
    DATA.write_text('// The painted pictures of the game (public/art/): where each is, and its size in pixels.\n'
                    '// Written by scripts/paint/cut.py: do not change it by hand.\n'
                    'export const ART = {\n' + ',\n'.join(lines) + '\n};\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    main()
