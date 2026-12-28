#!/usr/bin/env python3
"""Pack the source paintings in art/paint into one small sheet for the game.

Writes ui/paint.webp and ui/atlas.mjs. Needs Pillow 10+ and NumPy. Run it only when a painting changes.

The broadleaf and the fir have no source painting. grow() draws them leaf by leaf, after the olive.
Only trees and rock are painted. Everything else in the harbor is solid: see docs/quay-life.md.
"""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
# Pixels of the packed sheet per source pixel follow from how large each thing is ever drawn.
# name: sheet, bounds, scale
ITEMS = {
    'olive': ('quay', (8, 27, 509, 501), .56), 'cypress': ('quay', (576, 5, 935, 505), .56),
    'rock': ('quay', (1032, 95, 1525, 460), .52),
}
WIDTH, GAP = 768, 6


def cut(sheets, sheet, box, scale):
    rgba = np.asarray(sheets[sheet].crop(box), np.float32) / 255
    rgba[..., :3] *= rgba[..., 3:]
    h, w = rgba.shape[:2]
    size = round(w * scale), round(h * scale)
    out = np.clip(np.stack([np.asarray(Image.fromarray(rgba[..., c]).resize(size, Image.LANCZOS)) for c in range(4)], -1), 0, 1)
    solid = out[..., 3] > .42
    ys, xs = np.where(solid.any(1))[0], np.where(solid.any(0))[0]
    return out[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]


mix = lambda a, b, t: tuple(a[i] + (b[i] - a[i]) * min(1, max(0, t)) for i in range(3))
K = 4   # Trees are drawn this much larger than the sheet holds them.


def bole(d, rng, path, bark=((66, 42, 26), (128, 86, 52), (196, 146, 96))):
    """A trunk or limb along x, y, half width: dark edge, then grain that lightens to the left."""
    left, right = [(x - w, y) for x, y, w in path], [(x + w, y) for x, y, w in path]
    d.polygon(left + right[::-1], fill=bark[0] + (255,))
    for _ in range(int(path[0][2] * 1.6)):
        u = rng.uniform(-.86, .86); tone = mix(bark[1], bark[2], .55 - u * .7 + rng.normal(0, .22)) if rng.random() < .74 else bark[0]
        a, b = sorted(rng.uniform(0, len(path) - 1, 2)); pts = []
        for t in np.linspace(a, b, 8):
            i = min(int(t), len(path) - 2); f = t - i; p, q = path[i], path[i + 1]
            pts.append((p[0] + (q[0] - p[0]) * f + (u + .06 * math.sin(t * 3 + u * 9)) * (p[2] + (q[2] - p[2]) * f), p[1] + (q[1] - p[1]) * f))
        d.line(pts, fill=tuple(int(v) for v in tone) + (255,), width=int(rng.integers(2, 6)), joint='curve')


def leaf(d, x, y, a, size, tone, wide=.36, vein=True):
    c, s = math.cos(a) * size, math.sin(a) * size
    at = lambda t, o: (x + c * t - s * o, y + s * t + c * o)
    shape = [at(0, 0), at(.25, wide * .8), at(.55, wide), at(.85, wide * .45), at(1.05, 0), at(.85, -wide * .45), at(.55, -wide), at(.25, -wide * .8)]
    fill = tuple(int(v) for v in tone)
    d.polygon(shape, fill=fill + (255,), outline=tuple(int(v * .62) for v in tone) + (255,))
    if vein:
        d.polygon([at(.1, 0), at(.3, -wide * .7), at(.6, -wide * .82), at(.95, 0)], fill=tuple(int(min(255, v * 1.13 + 7)) for v in tone) + (255,))


def tuft(d, rng, x, y, flowers):
    for _ in range(80): leaf(d, x + rng.normal(0, 52), y - abs(rng.normal(0, 34)), rng.uniform(-2.6, -.5), rng.uniform(20, 34), mix((52, 72, 30), (146, 164, 66), rng.random()), .26)
    for _ in range(24):
        u, v, c = x + rng.normal(0, 46), y - 24 - abs(rng.normal(0, 34)), flowers[rng.integers(len(flowers))]
        for i in range(5): a = i * 1.257 + u; d.ellipse([u + math.cos(a) * 7 - 6, v + math.sin(a) * 6 - 5, u + math.cos(a) * 7 + 6, v + math.sin(a) * 6 + 5], fill=c + (255,))
        d.ellipse([u - 3, v - 3, u + 3, v + 3], fill=(236, 190, 70, 255))


def stones(d, rng, x, y, n, span):
    for i in range(n):
        u, r = x + (i / max(1, n - 1) - .5) * span + rng.normal(0, 8), rng.uniform(26, 44); v = y + rng.uniform(-6, 8)
        ring = [(u + math.cos(a) * r * rng.uniform(.86, 1.1), v + math.sin(a) * r * .62 * rng.uniform(.86, 1.1)) for a in np.linspace(0, 2 * math.pi, 9)[:-1]]
        d.polygon(ring, fill=(176, 146, 108, 255), outline=(104, 76, 50, 255)); d.polygon([(p * .72 + u * .28 - r * .14, q * .7 + v * .3 - r * .14) for p, q in ring], fill=(231, 212, 176, 255))


def broadleaf():
    """A linden: a straight trunk under a round crown of many clumps, lit from the upper left."""
    rng = np.random.default_rng(12); W, H = 260 * K, 262 * K; im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); X, F = W * .5, H * .955
    tuft(d, rng, X - 96, F - 14, [(226, 104, 122), (244, 158, 166)]); tuft(d, rng, X + 104, F - 12, [(246, 240, 224), (238, 200, 84)])
    bole(d, rng, [(X - 4, F, 62), (X, F - 40, 40), (X + 6, F - 150, 32), (X, F - 330, 27), (X - 6, F - 480, 20)])
    for s, t, r in ((-1, 250, 200), (1, 290, 210), (-1, 340, 150), (1, 380, 120)): bole(d, rng, [(X, F - t, 15), (X + s * r * .45, F - t - 74, 11), (X + s * r, F - t - 170, 6)])
    clumps = []
    for k in range(120):
        a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random()); u, v = math.cos(a) * r, math.sin(a) * r
        if v > .5 and abs(u) < .3: continue
        clumps.append((u, v * (1 if v < 0 else .74), math.sqrt(max(0, 1 - r * r)) + rng.normal(0, .12)))
    # Deep shade first, so that no sky shows through the heart of the crown.
    for u, v, z in clumps:
        for _ in range(26): leaf(d, X + u * 350 + rng.normal(0, 30), H * .43 + v * 340 + rng.normal(0, 26), rng.uniform(0, 6.3), rng.uniform(26, 38), mix((26, 42, 20), (52, 74, 30), rng.random()), .4, False)
    for u, v, z in sorted(clumps, key=lambda c: c[2] - c[1] * .3):
        cx, cy, R = X + u * 390, H * .43 + v * 370, rng.uniform(50, 84); lit = .42 - .34 * u - .46 * v + .16 * z
        for i in range(74):
            a, r = rng.uniform(0, 6.3), 1 - .92 * i / 74; p, q = math.cos(a) * r, math.sin(a) * r * .8
            k = lit * .6 + .46 * (-.5 * p - .95 * q) + rng.normal(.05, .1)
            tone = mix((30, 48, 22), (100, 124, 38), k * 2) if k < .5 else mix((100, 124, 38), (224, 216, 104), k * 2 - 1)
            leaf(d, cx + p * R, cy + q * R, a + rng.normal(0, .7) + .25, rng.uniform(22, 35), tone, .4)
    stones(d, rng, X, F - 2, 5, 230)
    return im


def fir():
    """A fir: tiers of drooping boughs, each a fan of needles, lighter at the left tips."""
    rng = np.random.default_rng(4); W, H = 170 * K, 280 * K; im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); X, F = W * .5, H * .955
    bole(d, rng, [(X, F, 34), (X, F - 60, 22), (X, F - 400, 15), (X, F - 960, 4)], ((52, 34, 24), (106, 72, 48), (160, 116, 80)))
    tiers = 13
    for t in range(tiers):
        g = 1 - t / tiers; y = F - 92 - (1 - g) * 860; reach = 26 + 270 * g ** .86
        boughs = sorted(np.concatenate([np.linspace(-1, 1, 11), rng.uniform(-.8, .8, 5)]), key=lambda s: -abs(s))
        for s in boughs:
            ex, drop = X + s * reach * rng.uniform(.9, 1.08), (34 + 62 * g) * (1.12 - abs(s) * .42) + rng.normal(0, 6); sx, sy = X + s * 10, y - 62 * g - 20
            n = int(26 + 36 * g)
            for i in range(n):
                f = i / n; bx, by = sx + (ex - sx) * f, sy + (drop + 62 * g) * (f ** .8) - 14 * math.sin(f * 3.1)
                for side in (-1, 1):
                    a = math.atan2(drop + 50 * g, ex - sx + 1e-3) + side * rng.uniform(.5, 1.05); L = (12 + 24 * g) * (1.15 - f * .5) * rng.uniform(.8, 1.15)
                    k = -.12 + .86 * f - .3 * s + .1 * (1 - g) + rng.normal(0, .12)
                    tone = mix((16, 32, 24), (62, 92, 42), k * 2) if k < .5 else mix((62, 92, 42), (184, 192, 92), k * 2 - 1)
                    d.line([(bx, by), (bx + math.cos(a) * L, by + abs(math.sin(a)) * L * .9)], fill=tuple(int(v) for v in tone) + (255,), width=6)
    tuft(d, rng, X - 78, F - 6, [(246, 240, 224), (196, 160, 210)]); stones(d, rng, X + 20, F - 2, 4, 170)
    return im


def grow(make):
    """Leaves drawn large and brought down, so that each keeps a clean edge."""
    im = np.asarray(make(), np.float32) / 255; im[..., :3] *= im[..., 3:]; h, w = im.shape[0] // K, im.shape[1] // K
    out = im.reshape(h, K, w, K, 4).mean((1, 3)); ys, xs = np.where((out[..., 3] > .42).any(1))[0], np.where((out[..., 3] > .42).any(0))[0]
    return out[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]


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
    sheets = {n: Image.open(ROOT / f'art/paint/{n}.png').convert('RGBA') for n in ('quay',)}
    cuts = {name: cut(sheets, *spec) for name, spec in ITEMS.items()} | {'broadleaf': grow(broadleaf), 'fir': grow(fir)}
    # Shelf packing, tallest first.
    x = y = GAP
    shelf, spots = 0, {}
    left = sorted(cuts, key=lambda n: -cuts[n].shape[0])
    while left:
        name = next((n for n in left if x + cuts[n].shape[1] + GAP <= WIDTH), None)
        if name is None:
            x, y, shelf = GAP, y + shelf + GAP, 0
            continue
        left.remove(name)
        h, w = cuts[name].shape[:2]
        spots[name] = (x, y, w, h)
        x, shelf = x + w + GAP, max(shelf, h)
    height = math.ceil((y + shelf + GAP) / 16) * 16
    sheet = np.zeros((height, WIDTH, 4), np.float32)
    for name, (x, y, w, h) in spots.items():
        sheet[y:y + h, x:x + w] = cuts[name]
    rgb = spread(sheet)
    final = np.dstack([rgb, sheet[..., 3]])
    Image.fromarray((final * 255 + .5).astype(np.uint8), 'RGBA').save(
        ROOT / 'ui/paint.webp', quality=72, alpha_quality=60, method=6, exact=True)
    lines = ['// Generated by scripts/paint.py from art/paint. Pixels of paint.webp: x, y, width, height.',
             f'export const WIDTH={WIDTH},HEIGHT={height}', 'export const ATLAS={']
    for name in cuts:
        lines.append(f"  {name}:{json.dumps([int(v) for v in spots[name]], separators=(',', ':'))},")
    lines[-1] = lines[-1][:-1]
    (ROOT / 'ui/atlas.mjs').write_text('\n'.join(lines + ['}', '']))
    print((ROOT / 'ui/paint.webp').stat().st_size, 'bytes', WIDTH, 'x', height)


main()
