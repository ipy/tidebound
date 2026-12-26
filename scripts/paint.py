#!/usr/bin/env python3
"""Pack the source paintings in art/paint into one small sheet for the game.

Writes ui/paint.webp and ui/atlas.mjs. Needs Pillow 10+ and NumPy. Run it only when a painting changes.

The camera never turns, so ground lines have fixed slopes on screen: a wall along the quay falls 0.277
pixels per pixel to the right and a wall running inland rises 1.30. The paintings were drawn at other angles.
Each building is sheared so that its front matches the quay exactly, and stretched part of the way
toward the inland slope. Uprights stay upright.
"""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
AX, AZ, SIN = 24, 52, .6
NORM = math.hypot(AX, AZ)
FRONT, SIDE = AX / AZ * SIN, AZ / AX * SIN
# Pixels of the packed sheet per source pixel follow from how large each thing is ever drawn.
# name: sheet, bounds, scale, [front slope, side slope, left, front and right wall feet], mirrored
ITEMS = {
    'home': ('houses', (45, 42, 455, 476), .84, (.11, 1.25, (100, 434), (360, 464), (430, 362))),
    'shop': ('houses', (556, 10, 957, 488), .84, (.10, 1.13, (582, 456), (853, 474), (927, 384))),
    'court': ('houses', (1025, 79, 1524, 465), .74, (.18, 1.9, (1044, 388), (1420, 446), (1508, 284))),
    'stores': ('houses', (14, 578, 502, 968), .86, (.154, 1.48, (34, 894), (410, 952), (482, 830))),
    'church': ('houses', (568, 515, 965, 1002), 1, (.17, 1.0, (610, 930), (858, 988), (950, 888))),
    'stairs': ('houses', (1035, 541, 1518, 997), .74, (.165, .88, (1060, 924), (1416, 984), (1470, 926))),
    'olive': ('quay', (8, 27, 509, 501), .42), 'cypress': ('quay', (576, 5, 935, 505), .46),
    'rock': ('quay', (1032, 95, 1525, 460), .52), 'stand': ('quay', (10, 534, 483, 1004), .46),
    'team': ('quay', (515, 568, 1014, 977), .36), 'skiff': ('quay', (1040, 621, 1521, 920), .4),
    'heaps': ('cargo', (10, 54, 495, 431), .34), 'horse': ('cargo', (517, 97, 1022, 409), .42, (.12, 1.3, (0, 0), (0, 0), (0, 0))),
    'porter': ('cargo', (1126, 31, 1452, 483), .2), 'merchants': ('cargo', (43, 522, 467, 1008), .22),
    'cart': ('cargo', (517, 546, 982, 960), .28), 'flowers': ('cargo', (1034, 537, 1526, 976), .34, None, True),
}
WIDTH, GAP = 1024, 6


def cut(sheets, name, sheet, box, scale, walls=None, mirror=False):
    image = sheets[sheet].crop(box)
    rgba = np.asarray(image, np.float32) / 255
    rgba[..., :3] *= rgba[..., 3:]
    if mirror:
        rgba = rgba[:, ::-1]
    h, w = rgba.shape[:2]
    shear, tall = 0, 1
    if walls:
        front, side = walls[:2]
        tall = ((FRONT + SIDE) / (front + side)) ** .4
        shear = FRONT - tall * front
    W, extra = round(w * scale), math.ceil(abs(shear) * w * scale)
    H = math.ceil(h * scale * tall) + extra
    lift = max(0, -shear * w * scale)
    # Supersample through the inverse map, then average down, which keeps fine painted lines clean.
    S = 4
    planes = []
    for c in range(4):
        plane = Image.fromarray(rgba[..., c])
        k = 1 / (scale * S)
        plane = plane.transform((W * S, H * S), Image.AFFINE,
                                (k, 0, 0, -shear * k / tall, k / tall, -lift / scale / tall), Image.BICUBIC)
        planes.append(np.asarray(plane.resize((W, H), Image.BOX)))
    out = np.clip(np.stack(planes, -1), 0, 1)
    solid = out[..., 3] > .42
    ys, xs = np.where(solid.any(1))[0], np.where(solid.any(0))[0]
    t, b, l, r = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
    feet = [[round(float((x - box[0]) * scale - l), 1),
             round(float((y - box[1]) * scale * tall + shear * (x - box[0]) * scale + lift - t), 1)] for x, y in walls[2:]] if walls and walls[3] != (0, 0) else None
    return out[t:b, l:r], feet


def spread(rgba):
    """Carry edge colours outward under the transparent margin so filtering never picks up a dark fringe."""
    color, weight = rgba[..., :3].copy(), rgba[..., 3].copy()
    known = weight > .04
    paint = np.where(known[..., None], color / np.maximum(weight, 1e-4)[..., None], 0)
    for _ in range(GAP * 2):
        total, count = np.zeros_like(paint), np.zeros(known.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            total += np.roll(paint * known[..., None], (dy, dx), (0, 1))
            count += np.roll(known, (dy, dx), (0, 1))
        fresh = ~known & (count > 0)
        paint[fresh] = total[fresh] / count[fresh][..., None]
        known |= fresh
    paint[~known] = (.62, .52, .38)
    return np.clip(paint, 0, 1)


def main():
    sheets = {n: Image.open(ROOT / f'art/paint/{n}.png').convert('RGBA') for n in ('houses', 'quay', 'cargo')}
    cuts = {name: cut(sheets, name, *spec) for name, spec in ITEMS.items()}
    # Shelf packing, tallest first.
    x = y = GAP
    shelf, spots = 0, {}
    left = sorted(cuts, key=lambda n: -cuts[n][0].shape[0])
    while left:
        name = next((n for n in left if x + cuts[n][0].shape[1] + GAP <= WIDTH), None)
        if name is None:
            x, y, shelf = GAP, y + shelf + GAP, 0
            continue
        left.remove(name)
        h, w = cuts[name][0].shape[:2]
        spots[name] = (x, y, w, h)
        x, shelf = x + w + GAP, max(shelf, h)
    height = math.ceil((y + shelf + GAP) / 16) * 16
    sheet = np.zeros((height, WIDTH, 4), np.float32)
    for name, (x, y, w, h) in spots.items():
        sheet[y:y + h, x:x + w] = cuts[name][0]
    rgb = spread(sheet)
    final = np.dstack([rgb, sheet[..., 3]])
    Image.fromarray((final * 255 + .5).astype(np.uint8), 'RGBA').save(
        ROOT / 'ui/paint.webp', quality=72, alpha_quality=60, method=6, exact=True)
    lines = ['// Generated by scripts/paint.py from art/paint. Pixels of paint.webp: x, y, width, height,',
             '// then for buildings the left, front and right feet of the walls inside that box.',
             f'export const WIDTH={WIDTH},HEIGHT={height}', 'export const ATLAS={']
    for name in ITEMS:
        feet = cuts[name][1]
        lines.append(f"  {name}:{json.dumps([int(v) for v in spots[name]] + ([feet] if feet else []), separators=(',', ':'))},")
    lines[-1] = lines[-1][:-1]
    (ROOT / 'ui/atlas.mjs').write_text('\n'.join(lines + ['}', '']))
    print((ROOT / 'ui/paint.webp').stat().st_size, 'bytes', WIDTH, 'x', height)


main()
