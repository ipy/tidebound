#!/usr/bin/env python3
"""Paint the square swatches that every building is dressed in.

Writes ui/skins.webp (the Adriatic, part of the first visit) and ui/skins-far.webp (the rest of the world).
Needs Pillow 10+ and NumPy. Run it only when a swatch changes. See docs/sculpted-buildings.md.

Plaster, block stone, leaves, doors and windows are lifted from the project's own paintings and straightened.
Regular work such as tiles, bricks, thatch and mats is laid course by course and washed with pigment here,
in colors measured from the same paintings. Tiling swatches are stored around one middle tone, so that the
color a builder asks for is the average color of the wall.
"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SIZE, MID = 256, .42
rng = np.random.default_rng(1498)
linear = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
gamma = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hexes = lambda *cs: np.array([[int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)] for c in cs])
_cache = {}


def picture(path):
    if path not in _cache:
        _cache[path] = np.asarray(Image.open(ROOT / 'art' / path).convert('RGB'), np.float32) / 255
    return _cache[path]


def lift(path, quad, w, h):
    """Straighten a four-cornered patch (top left, top right, bottom left, bottom right)."""
    img = picture(path)
    u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h)
    (a, b), (c, d), (e, f), (g, i) = quad
    x = np.clip((a + (c - a) * u) * (1 - v) + (e + (g - e) * u) * v - .5, 0, img.shape[1] - 1.01)
    y = np.clip((b + (d - b) * u) * (1 - v) + (f + (i - f) * u) * v - .5, 0, img.shape[0] - 1.01)
    X, Y = x.astype(int), y.astype(int)
    s, t = (x - X)[..., None], (y - Y)[..., None]
    return (img[Y, X] * (1 - s) + img[Y, X + 1] * s) * (1 - t) + (img[Y + 1, X] * (1 - s) + img[Y + 1, X + 1] * s) * t


def cloud(scale, n=SIZE, stretch=(1, 1), power=1.6):
    """Seamless pigment, from about -1 to 1. scale is the number of blots across."""
    f = np.fft.fftfreq(n) * n
    r = np.hypot(f[None, :] * stretch[0], f[:, None] * stretch[1])
    spec = np.fft.fft2(rng.standard_normal((n, n))) * np.where(r > 0, 1 / (1 + (r / scale) ** 2) ** power, 0)
    out = np.fft.ifft2(spec).real
    return out / (out.std() * 2)


def even(img, strength=.85):
    """Take out the painted light, keep the pigment."""
    lum = Image.fromarray((img.mean(-1) * 255).astype(np.uint8))
    broad = np.asarray(lum.filter(ImageFilter.GaussianBlur(max(img.shape[:2]) / 5)), np.float32) / 255
    return np.clip(img * (1 + strength * (broad.mean() / np.maximum(broad, .05) - 1))[..., None], 0, 1)


def quilt(patches, block=72, lap=22, n=SIZE):
    """Join random pieces of the patches along the least visible seams into a square that repeats."""
    out, step = np.zeros((n + lap, n + lap, 3)), block - lap
    count = math.ceil(n / step)
    at = [round(i * n / count) for i in range(count)]
    def seam(err):
        cost = err.copy()
        for i in range(1, len(cost)):
            prev = np.pad(cost[i - 1], 1, constant_values=1e9)
            cost[i] += np.minimum(np.minimum(prev[:-2], prev[1:-1]), prev[2:])
        path = [int(np.argmin(cost[-1]))]
        for i in range(len(cost) - 2, -1, -1):
            j = path[-1]; lo = max(0, j - 1)
            path.append(lo + int(np.argmin(cost[i][lo:j + 2])))
        path = np.array(path[::-1])[:, None]
        return smooth(-2.5, 2.5, np.arange(err.shape[1])[None] - path)
    wrap = np.zeros((n, n, 3)); have = np.zeros((n, n), bool)
    for y in at:
        for x in at:
            ys, xs = (np.arange(block) + y) % n, (np.arange(block) + x) % n
            old, known = wrap[np.ix_(ys, xs)], have[np.ix_(ys, xs)]
            best, err = None, 1e18
            for _ in range(70):
                p = patches[rng.integers(len(patches))]
                i, j = rng.integers(p.shape[0] - block + 1), rng.integers(p.shape[1] - block + 1)
                piece = p[i:i + block, j:j + block]
                if rng.random() < .5: piece = piece[:, ::-1]
                e = (((piece - old) ** 2).sum(-1) * known).sum()
                if e < err: best, err = piece, e
            d, m = ((best - old) ** 2).sum(-1), np.ones((block, block))
            if known[lap:-lap, :lap].all(): m = np.minimum(m, seam(d[:, :lap] + 0) @ np.eye(lap, block) + (np.arange(block) >= lap))
            if known[lap:-lap, -lap:].all(): m[:, -lap:] = np.minimum(m[:, -lap:], seam(d[:, ::-1][:, :lap])[:, ::-1])
            if known[:lap, lap:-lap].all(): m[:lap] = np.minimum(m[:lap], seam(d[:lap].T).T)
            if known[-lap:, lap:-lap].all(): m[-lap:] = np.minimum(m[-lap:], seam(d[::-1][:lap].T).T[::-1])
            m = np.where(known, m, 1)[..., None]
            wrap[np.ix_(ys, xs)] = old * (1 - m) + best * m
            have[np.ix_(ys, xs)] = True
    return wrap


def level(img, spread=1., hue=1.):
    """Store a tiling swatch around the middle tone."""
    c = linear(np.clip(img, 0, 1)); mean = c.reshape(-1, 3).mean(0)
    ratio = c / mean
    grey = ratio.mean(-1, keepdims=True)
    ratio = grey + (ratio - grey) * hue
    return gamma(np.clip(np.maximum(ratio, .02) ** spread * MID, 0, 1))


# ---- laid work. Every pattern repeats after one square. ----
U, V = np.meshgrid((np.arange(SIZE) + .5) / SIZE, (np.arange(SIZE) + .5) / SIZE)
def dice(i, j, k=0):
    h = np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
    return h - np.floor(h)
def pick(palette, r):
    x = r * len(palette)
    return palette[np.minimum(x.astype(int), len(palette) - 1)]
def ink(img, mask, color=(.33, .17, .09), k=.8):
    return img * (1 - k * mask[..., None]) + np.array(color) * k * mask[..., None]


def tiles(palette, cols=8, rows=8, wobble=.05, lip=.17, line=.05, streak=.09, cap=1.):
    i = np.floor(U * cols); jitter = (dice(i, 3) - .5) * wobble * 2
    y = V * rows + jitter + .012 * cloud(20)
    p = U * cols - i
    y = y + lip * (4 * p * (1 - p)) * cap        # each course ends in a rounded lip
    j = np.floor(y) % rows; q = y - np.floor(y)
    img = pick(palette, dice(i, j)) * (.9 + .2 * dice(i, j, 5))[..., None]
    img *= (1 + streak * cloud(60, stretch=(1, 5)) + .06 * cloud(9))[..., None]
    img *= (1.1 - .26 * q + .16 * smooth(.62, .86, q) * (1 - smooth(.86, .95, q)))[..., None]
    img = ink(img, smooth(1 - line * 2, 1 - line * .6, q)); img = ink(img, (1 - smooth(0, .16, q)) * .5)
    img = ink(img, np.maximum(1 - smooth(0, .09, p), smooth(.91, 1, p)) * .75)
    return img


def courses(palette, rows, cols, gap=.05, rough=.35, mortar=(.86, .78, .64), vary=1.0, edge=.6, wash=.07, soft=.045):
    """Bricks and dressed stone: cols may be a list of joints for each course, repeated in turn."""
    y = V * rows + .03 * rough * cloud(14); j = np.floor(y) % rows; q = y - np.floor(y)
    img, gapmask, lit = np.zeros((SIZE, SIZE, 3)), np.zeros((SIZE, SIZE)), np.zeros((SIZE, SIZE))
    x = U + .003 * rough * cloud(16)
    for r in range(rows):
        if isinstance(cols, int): cuts = [(c + (.5 if r % 2 else 0) + (dice(r, c) - .5) * rough * .5) / cols for c in range(cols)]
        else: cuts = cols[r % len(cols)]
        row = j == r
        for n, a in enumerate(cuts):
            b = cuts[(n + 1) % len(cuts)] + (1 if n == len(cuts) - 1 else 0)
            t = (x - a) % 1; w = b - a; inside = row & (t < w)
            s, d = t[inside], q[inside]
            tone = palette[int(dice(r, n, 9) * len(palette)) % len(palette)] * (1 + (dice(r, n, 2) - .5) * .22 * vary)
            img[inside] = tone
            m = np.minimum(np.minimum(s, w - s) * rows, np.minimum(d, 1 - d))
            gapmask[inside] = 1 - smooth(gap * .5, gap * .5 + soft, m)
            lit[inside] = (1 - smooth(gap, gap + .16, d)) - .9 * smooth(1 - gap - .16, 1 - gap, d) + .5 * (1 - smooth(gap, gap + .12, s * rows))
    img *= (1 + wash * cloud(40) + wash * cloud(9) + .1 * edge * lit)[..., None]
    img = img * (1 - gapmask[..., None]) + np.array(mortar) * gapmask[..., None] * (1 + .05 * cloud(50))[..., None]
    return img


def strokes(img, count, length, width, colors, angle=0., bend=.2, alpha=.8, where=None):
    """Lay soft tapered brush strokes, wrapped around the edges."""
    big = Image.new('RGBA', (SIZE * 2, SIZE * 2)); S = SIZE * 2
    base = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC).convert('RGBA')
    layer = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(layer)
    for n in range(count):
        x, y = (rng.random(2) * S) if where is None else np.array(where(n)) * S
        a = angle + rng.normal(0, .08); L = length * S * rng.uniform(.6, 1.3); k = rng.normal(0, bend)
        c = colors[rng.integers(len(colors))] * rng.uniform(.9, 1.1)
        pts = [(x + math.sin(a + k * t) * L * t, y + math.cos(a + k * t) * L * t) for t in np.linspace(0, 1, 7)]
        w = max(1, width * S * rng.uniform(.7, 1.3)); fill = tuple(int(min(1, max(0, v)) * 255) for v in c) + (int(255 * alpha),)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                if -L < x + ox < S + L and -L < y + oy < S + L:
                    for t in range(6):
                        d.line([(pts[t][0] + ox, pts[t][1] + oy), (pts[t + 1][0] + ox, pts[t + 1][1] + oy)], fill=fill, width=max(1, round(w * (1 - abs(t - 2) / 5))))
    base.alpha_composite(layer.filter(ImageFilter.GaussianBlur(.7)))
    return np.asarray(base.convert('RGB').resize((SIZE, SIZE), Image.BOX), np.float32) / 255


# ---- pictures of single things, drawn four times over and washed ----
class Sheet:
    """One square of doors and windows. Each is drawn in its own box and keeps a margin of its own edge color."""
    def __init__(self): self.img, self.spots = np.full((SIZE, SIZE, 3), .4), {}
    def put(self, name, x, y, w, h, art):
        pad = 3
        block = np.pad(art, ((pad, pad), (pad, pad), (0, 0)), mode='edge')
        assert art.shape[:2] == (h, w), (name, art.shape)
        self.img[y:y + h + 2 * pad, x:x + w + 2 * pad] = block[:, :]
        self.spots[name] = (x + pad + .5, y + pad + .5, w - 1, h - 1)
    def drawn(self, name, x, y, w, h, back, make):
        K = 4; im = Image.new('RGB', (w * K, h * K), back); d = ImageDraw.Draw(im)
        make(d, w * K, h * K)
        art = np.asarray(im.filter(ImageFilter.GaussianBlur(.8)).resize((w, h), Image.LANCZOS), np.float32) / 255
        tone = (.08 * cloud(50) + .09 * cloud(10) + .05 * cloud(70, stretch=(1, 6)))[:h, :w, None]
        art = art * (1 + tone)
        fall = np.linspace(1.05, .93, h)[:, None, None]
        self.put(name, x, y, w, h, np.clip(art * fall, 0, 1))


H, MANOR, MIN = 'paint/houses.png', 'buildings/manor.webp', 'buildings/minnan.webp'
INK, WOOD, OAK, GLASS = '#3a2417', '#7a4a2a', '#a9713f', '#46535c'


def panes(d, w, h, cols, rows, bar, glass, frame, t=.07, light='#93a9b0'):
    d.rectangle([0, 0, w, h], fill=frame)
    cw, ch, g = w / cols, h / rows, bar
    for i in range(cols):
        for j in range(rows):
            a = [i * cw + g, j * ch + g, (i + 1) * cw - g, (j + 1) * ch - g]
            d.rectangle(a, fill=glass); d.polygon([(a[0], a[3]), (a[0], (a[1] + a[3]) / 2), ((a[0] + a[2]) / 2, a[1]), (a[2], a[1])], fill=light)
            d.line([(a[0], a[1]), (a[2], a[1])], fill=INK, width=4); d.line([(a[0], a[1]), (a[0], a[3])], fill=INK, width=4)


def planks(d, w, h, n, wood, bands=(), iron='#33302e', studs=False):
    d.rectangle([0, 0, w, h], fill=wood)
    r = np.random.default_rng(7)
    for i in range(n):
        x = i * w / n
        for _ in range(9): a = x + r.random() * w / n; d.line([(a, r.random() * h), (a + r.normal(0, 3), r.random() * h)], fill=INK if r.random() < .3 else '#c08a55', width=1 + int(r.random() * 3))
        d.line([(x, 0), (x, h)], fill=INK, width=6); d.line([(x + 6, 0), (x + 6, h)], fill='#c99560', width=3)
    for y in bands: d.rectangle([w * .04, h * y, w * .96, h * (y + .05)], fill=iron); d.line([(w * .04, h * y), (w * .96, h * y)], fill='#77706a', width=3)
    if studs:
        for y in studs:
            for i in range(5): cx, cy = w * (.12 + .19 * i), h * y; d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill='#d8a94a', outline=INK, width=3)
    d.line([(w / 2, 0), (w / 2, h)], fill=INK, width=9)


def lattice(d, w, h, step, bar, back='#2c1e17', diagonal=False, thick=6, frame=.06):
    d.rectangle([0, 0, w, h], fill=back)
    if diagonal:
        for k in np.arange(-h, w + h, step): d.line([(k, 0), (k + h, h)], fill=bar, width=thick); d.line([(k, h), (k + h, 0)], fill=bar, width=thick)
    else:
        for x in np.arange(step, w, step): d.line([(x, 0), (x, h)], fill=bar, width=thick)
        for y in np.arange(step, h, step): d.line([(0, y), (w, y)], fill=bar, width=thick)
    f = int(w * frame) + 4; d.rectangle([0, 0, w - 1, h - 1], outline=bar, width=f); d.rectangle([f, f, w - f, h - f], outline=INK, width=4)


def adriatic():
    wall = [even(lift(H, q, 150, 190)) for q in (
        ((664, 752), (702, 757), (664, 838), (702, 822)), ((752, 762), (788, 767), (757, 806), (788, 826)),
        ((220, 216), (249, 220), (218, 288), (249, 292)), ((236, 336), (262, 340), (234, 384), (262, 388)),
        ((610, 806), (646, 812), (612, 900), (646, 850)), ((345, 806), (372, 812), (374, 812), (388, 816)),
        ((60, 860 - 90), (96, 772), (60, 860), (78, 862)), ((610, 748), (626, 750), (610, 800), (626, 802)))[:5]]
    sheet = Sheet(); s = sheet
    s.put('window', 0, 0, 60, 100, lift(H, ((1115, 699), (1139.5, 703), (1115, 743), (1139.5, 748)), 60, 100))
    s.put('shutter', 70, 0, 40, 100, lift(H, ((147, 217), (162, 218), (147, 272), (162, 275)), 40, 100))
    s.put('door', 120, 0, 60, 120, lift(H, ((178, 340), (221, 345), (178, 430), (221, 437)), 60, 120))
    s.put('grille', 190, 0, 56, 70, lift(H, ((280.5, 364), (307.5, 368), (280.5, 401), (307.5, 405)), 56, 70))
    s.put('portal', 0, 110, 80, 130, lift(H, ((713, 859), (751, 862), (713, 941), (751, 944)), 80, 130))
    s.put('plank', 90, 130, 44, 110, lift(H, ((1271.5, 740), (1294, 746), (1271.5, 796), (1294, 801)), 44, 110))
    s.put('rose', 190, 80, 58, 58, lift(H, ((711, 744), (747, 748), (711, 787), (747, 791)), 58, 58))
    s.put('slit', 144, 130, 34, 60, lift(H, ((629, 772), (640, 773), (629, 796), (640, 798)), 34, 60))
    s.put('bell', 190, 150, 50, 90, lift(H, ((812, 620), (831, 622), (812, 664), (831, 668)), 50, 90))
    s.drawn('dark', 146, 200, 30, 40, '#33251d', lambda d, w, h: None)
    red, green = hexes('d42a4a', 'e84a63', 'c4203c', 'ef7d86'), hexes('5f7a2c', '7f9a38', '47602a', 'a2b34a', '39521f')
    leaf = strokes(np.broadcast_to(hexes('3a5222')[0], (SIZE, SIZE, 3)), 1500, .05, .022, green, angle=.4, bend=1.6, alpha=.95)
    tile = hexes('e2824c', 'd96f3c', 'ea9a63', 'cf5f34', 'e58a5c', 'dd7a4a', 'c9583a', 'eeab74')
    stone = hexes('e6cba6', 'dcbd95', 'efd9b8', 'd6b48c', 'e9cfae')
    joints = [[.02, .27, .55, .78], [.13, .42, .66, .9], [.05, .3, .5, .82], [.18, .38, .7, .94], [.0, .24, .6, .8], [.1, .45, .72, .92]]
    # The grain of a door, laid as upright boards.
    i = np.floor(U * 6); q = U * 6 - i
    wood = pick(hexes('8f5c34', '7d4d2a', 'a06a3e', '86552f'), dice(i, 4)) * (1 + .13 * cloud(60, stretch=(1, 9)) + .1 * cloud(14, stretch=(1, 7)))[..., None]
    wood = strokes(wood, 300, .3, .004, hexes('4a2a16', 'c08a55', '5c3820'), angle=0, bend=.05, alpha=.5)
    wood = ink(wood, np.maximum(1 - smooth(0, .06, q), smooth(.96, 1, q)) * .8)
    wash = np.ones((SIZE, SIZE, 3)) * .8 * (1 + .05 * cloud(70) + .06 * cloud(18) + .06 * cloud(5))[..., None]
    wash = strokes(wash, 260, .09, .012, hexes('d8d2c6', 'c4bcae', 'e6e0d6'), angle=.9, bend=.5, alpha=.16)
    return [('wash', level(wash)), ('tile', level(tiles(tile))), ('block', level(courses(stone, 6, joints, gap=.05, mortar=(.62, .44, .3), wash=.06))),
            ('lime', level(quilt(wall), .75, hue=.75)), ('wood', level(wood, .9)), ('leaf', level(leaf, .9)), ('trim', sheet)]


def afar():
    # Fired and split work.
    grey = level(tiles(hexes('8d8b88', '77787a', '9a968e', '6c6f73', '85807a', 'a09a90'), cols=8, rows=11, lip=.12, line=.07), hue=.6)
    slate = level(courses(hexes('7d878d', '8d959a', '6d777e', '99a0a2', '7a8087'), 8, 7, gap=.03, rough=.5, mortar=(.2, .22, .25), edge=1.2, vary=1.4), hue=.9)
    shingle = level(courses(hexes('a8855c', '96744f', 'b8966c', '876849', 'a0805e'), 7, 9, gap=.035, rough=.7, mortar=(.24, .16, .1), edge=1.4, vary=1.6) * (1 + .1 * cloud(70, stretch=(1, 6)))[..., None])
    brick = level(courses(hexes('b8573f', 'c4664a', 'a84a36', 'cc7657', '9c4433', 'bd6048'), 12, 5, gap=.09, rough=.35, mortar=(.84, .74, .6), vary=1.5, wash=.08), hue=.9)
    # Thatch in thick courses of straw.
    base = np.ones((SIZE, SIZE, 3)) * hexes('8a6a38')[0]
    straw = strokes(base, 5200, .1, .0045, hexes('d8b568', 'c39c50', 'e8cb86', 'a67d3c', '7a5a2c', 'b98f49'), angle=0, bend=.12, alpha=.85)
    q = (V * 4 + .035 * cloud(26, stretch=(1, .2))) % 1
    straw = ink(straw * (1.12 - .24 * q)[..., None], (1 - smooth(0, .2, q)) * .6 + smooth(.95, 1, q) * .3, (.25, .16, .07))
    # Split bamboo, woven over and under.
    n = 12; i, j = np.floor(U * n), np.floor(V * n); over = (i + j) % 2; a, b = U * n - i, V * n - j
    across = np.where(over, b, a); along = np.where(over, a, b)
    mat = pick(hexes('d9b878', 'cba566', 'e4c98e', 'bd9455'), dice(i, j)) * (1.08 - .5 * (across - .5) ** 2 * 2.2 - .35 * smooth(.32, .5, np.abs(along - .5)))[..., None]
    mat = ink(mat, np.maximum(smooth(.42, .5, np.abs(across - .5)), 0) * .8) * (1 + .07 * cloud(80))[..., None]
    # Rough stone of every size: nearest seed on a wrapped plane.
    def rubble(palette, count, mortar, seed, gap=.004, wash=.07):
        r = np.random.default_rng(seed); pts = r.random((count, 2)); w = r.uniform(.0, .02, count)
        best, second, who = np.full((SIZE, SIZE), 9.), np.full((SIZE, SIZE), 9.), np.zeros((SIZE, SIZE), int)
        x, y = U + .006 * cloud(22), V + .006 * cloud(22)
        for k, (px, py) in enumerate(pts):
            dx, dy = np.abs(x - px), np.abs(y - py); dx, dy = np.minimum(dx, 1 - dx) * .8, np.minimum(dy, 1 - dy) * 1.25
            d = np.hypot(dx, dy) - w[k]; near = d < best
            second = np.where(near, best, np.minimum(second, d)); who = np.where(near, k, who); best = np.minimum(best, d)
        img = palette[(r.random(count) * len(palette)).astype(int)][who] * (1 + (r.random(count)[who] - .5) * .25)[..., None]
        edge = second - best; dyy = ((y - pts[who, 1] + .5) % 1 - .5)
        img *= (1 + wash * cloud(50) + wash * cloud(12) - np.clip(dyy * 3.2, -.14, .14))[..., None]
        m = 1 - smooth(gap, gap + .016, edge)
        return img * (1 - m[..., None]) + np.array(mortar) * m[..., None]
    coral = rubble(hexes('efe6d2', 'e2d6bc', 'f6efe0', 'd6c8aa', 'eadfc6'), 60, (.74, .66, .54), 3)
    coral = strokes(coral, 500, .012, .008, hexes('b9a888', 'fbf6ea'), angle=1, bend=2, alpha=.5)
    rag = rubble(hexes('a39d92', '8f8a80', 'b5aea0', '7f7c76', 'a89c88', '99907f'), 110, (.42, .38, .33), 11)
    # Mud and straw, smoothed by hand.
    mud = np.ones((SIZE, SIZE, 3)) * hexes('c08a5c')[0] * (1 + .09 * cloud(7) + .05 * cloud(40) + .05 * np.sin(V * 2 * np.pi * 9 + 1.5 * cloud(4)))[..., None]
    mud = strokes(mud, 700, .028, .004, hexes('dcb27c', '8f5f3c', 'e6c594'), angle=1.4, bend=1.4, alpha=.55)
    plank = np.ones((SIZE, SIZE, 3)); i = np.floor(V * 8); q = V * 8 - i
    plank = pick(hexes('a5764a', '94683f', 'b5875a', '87603c', 'a97f58'), dice(i, 1)) * (1 + .1 * cloud(70, stretch=(7, 1)) + .07 * cloud(16, stretch=(6, 1)) - .1 * (q - .5))[..., None]
    plank = strokes(plank, 260, .3, .003, hexes('5c3d25', 'c79c6c'), angle=math.pi / 2, bend=.05, alpha=.5)
    plank = ink(plank, np.maximum(1 - smooth(0, .07, q), smooth(.95, 1, q)))

    north = Sheet(); s = north
    def leaded(d, w, h): lattice(d, w, h, 34, '#2e2a28', '#7f959b', True, 5, .05); d.line([(w / 2, 0), (w / 2, h)], fill='#5a3c28', width=22)
    s.drawn('leaded', 0, 0, 56, 72, GLASS, leaded)
    s.drawn('sash', 64, 0, 52, 80, '#e8dfca', lambda d, w, h: panes(d, w, h, 3, 4, 6, GLASS, '#eee6d2'))
    def dutch(d, w, h):
        d.rectangle([0, 0, w, h], fill='#a8322a')
        d.polygon([(0, 0), (w, 0), (w / 2, h / 2)], fill='#efe6d0'); d.polygon([(0, h), (w, h), (w / 2, h / 2)], fill='#efe6d0'); d.rectangle([0, 0, w - 1, h - 1], outline='#5c1d18', width=12)
    s.drawn('dutch', 124, 0, 32, 80, '#a8322a', dutch)
    s.drawn('green', 164, 0, 32, 80, '#35513f', lambda d, w, h: planks(d, w, h, 3, '#3d6450', (.12, .82)))
    s.drawn('oak', 0, 88, 52, 100, WOOD, lambda d, w, h: planks(d, w, h, 5, '#6b4327', (.16, .72), studs=(.18, .74)))
    s.drawn('teal', 60, 88, 52, 100, WOOD, lambda d, w, h: planks(d, w, h, 4, '#2f5752', (.2, .78)))
    s.drawn('hatch', 120, 88, 56, 64, WOOD, lambda d, w, h: planks(d, w, h, 4, '#7d5230', (.1, .8)))
    s.drawn('ruddy', 184, 88, 52, 100, WOOD, lambda d, w, h: planks(d, w, h, 4, '#8f3a2a', (.2, .78)))
    s.drawn('void', 204, 0, 40, 80, '#2a211c', lambda d, w, h: d.polygon([(0, h), (w, h), (w, h * .8), (0, h * .92)], fill='#54402e'))
    def pointed(d, w, h):
        d.rectangle([0, 0, w, h], fill='#3f4c5a')
        for i in range(3):
            for j in range(9): d.rectangle([i * w / 3 + 8, j * h / 9 + 5, (i + 1) * w / 3 - 8, (j + 1) * h / 9 - 5], fill=['#7f93a6', '#a8683f', '#5b7a86', '#8f9f7a'][(i * 2 + j) % 4])
    s.drawn('stained', 0, 196, 60, 52, '#3f4c5a', pointed)
    s.drawn('shop', 120, 160, 56, 80, '#4a3020', lambda d, w, h: panes(d, w, h, 2, 3, 9, '#57646a', '#6d4a2d'))

    east = Sheet(); s = east
    s.put('fretwork', 0, 0, 44, 60, lift(MANOR, ((52, 181), (67.5, 188), (52, 199), (67.5, 207)), 44, 60))
    s.put('hall', 52, 0, 44, 110, lift(MANOR, ((95.5, 200), (109, 206), (95.5, 252), (109, 260)), 44, 110))
    s.put('bars', 104, 0, 56, 72, lift(MIN, ((46, 142 ), (64, 151), (46, 169), (64, 178)), 56, 72))
    s.put('leaf-door', 168, 0, 44, 110, lift(MIN, ((102, 167), (117, 173), (102, 219), (117, 226)), 44, 110))
    s.put('rail', 0, 118, 90, 36, lift(MANOR, ((92, 163), (158, 190), (92, 179), (158, 206)), 90, 36))
    s.drawn('paper', 98, 118, 56, 70, '#f3e9d0', lambda d, w, h: (lattice(d, w, h, 37, '#6a4a30', '#f3e9d0', False, 6, .04)))
    s.drawn('koshi', 162, 118, 60, 70, '#33241a', lambda d, w, h: [d.rectangle([x, 0, x + 9, h], fill='#6b4a31') for x in range(0, w, 20)] + [d.rectangle([0, y, w, y + 10], fill='#5a3d28') for y in (0, h // 2, h - 11)])
    s.drawn('noren', 0, 162, 60, 40, '#2f4a7a', lambda d, w, h: [d.rectangle([x, h * .1, x + 4, h], fill='#1c2c4c') for x in (w // 3, 2 * w // 3)] + [d.ellipse([w * .38, h * .3, w * .62, h * .72], outline='#e9e2cf', width=10)])
    s.drawn('lantern', 68, 196, 30, 44, '#d8372a', lambda d, w, h: [d.line([(x, 0), (x, h)], fill='#9c2018', width=5) for x in range(8, w, 18)] + [d.rectangle([0, 0, w, 14], fill='#c9973a'), d.rectangle([0, h - 14, w, h], fill='#c9973a')])
    s.drawn('gate', 106, 196, 60, 52, '#8c2f22', lambda d, w, h: (d.line([(w / 2, 0), (w / 2, h)], fill=INK, width=8), [d.ellipse([x - 9, y - 9, x + 9, y + 9], fill='#dcaa48', outline=INK, width=2) for x in range(24, w, 38) for y in range(24, h, 40)]))
    s.drawn('void2', 174, 196, 30, 40, '#241914', lambda d, w, h: None)
    s.drawn('hanji', 212, 196, 38, 52, '#efe3c6', lambda d, w, h: lattice(d, w, h, 26, '#7d5b3a', '#f0e5ca', False, 5, .06))

    south = Sheet(); s = south
    s.drawn('mashrabiya', 0, 0, 56, 80, '#2b1c13', lambda d, w, h: lattice(d, w, h, 24, '#9a6a3c', '#2b1c13', True, 9, .07))
    s.drawn('blue', 64, 0, 44, 90, WOOD, lambda d, w, h: planks(d, w, h, 4, '#356f94', (.1, .85), studs=(.24, .42, .6, .76)))
    s.drawn('swahili', 116, 0, 48, 90, '#5c3520', lambda d, w, h: (planks(d, w, h, 4, '#6a3f26', ()), [d.ellipse([w * a - 10, h * b - 10, w * a + 10, h * b + 10], fill='#e0b04c', outline=INK, width=3) for a in (.16, .36, .64, .84) for b in (.14, .32, .5, .68, .86)]))
    s.drawn('palmdoor', 172, 0, 44, 90, '#8a6238', lambda d, w, h: (planks(d, w, h, 6, '#96703f', (.2, .7), '#6b4a28')))
    def geo(d, w, h):
        d.rectangle([0, 0, w, h], fill='#8f3f28')
        for j in range(5):
            y = j * h / 5; d.line([(0, y), (w, y)], fill='#6a2a1a', width=6)
            for i in range(8): x = i * w / 8; d.polygon([(x, y + h / 5), (x + w / 16, y + 8), (x + w / 8, y + h / 5)], fill=['#e6cfa0', '#33241c'][(i + j) % 2])
    s.drawn('frieze', 0, 98, 90, 50, '#8f3f28', geo)
    def star(d, w, h):
        d.rectangle([0, 0, w, h], fill='#efe4c8'); c = w / 4
        for i in range(5):
            for j in range(5):
                x, y = i * c, j * c; p = [(x + math.cos(a * math.pi / 8) * c * (.46 if a % 2 else .27), y + math.sin(a * math.pi / 8) * c * (.46 if a % 2 else .27)) for a in range(16)]
                d.polygon(p, fill=['#2f7f8c', '#b98a3a'][(i + j) % 2], outline='#3a4a44')
    s.drawn('zellij', 98, 98, 60, 60, '#efe4c8', star)
    s.drawn('niche', 166, 98, 40, 60, '#4c3425', lambda d, w, h: d.polygon([(0, h), (w, h), (w, h * .84), (0, h * .94)], fill='#a37c52'))
    s.drawn('haveli', 0, 166, 60, 76, '#6d4326', lambda d, w, h: (lattice(d, w, h, 40, '#a06b3c', '#33211a', False, 10, .09), [d.arc([x, y, x + 40, y + 40], 180, 360, fill='#c08a4e', width=6) for x in range(10, w - 30, 40) for y in range(10, h - 30, 40)]))
    s.drawn('teakdoor', 68, 166, 44, 80, '#7d4b2a', lambda d, w, h: (planks(d, w, h, 4, '#8a5430', ()), d.rectangle([w * .12, h * .1, w * .88, h * .44], outline='#d0a050', width=6), d.rectangle([w * .12, h * .54, w * .88, h * .9], outline='#d0a050', width=6)))
    s.drawn('saffron', 120, 166, 60, 40, '#d8902f', lambda d, w, h: [d.line([(x, 0), (x, h)], fill='#b8701f', width=8) for x in range(12, w, 34)])
    s.drawn('shade', 188, 166, 40, 40, '#2a1d15', lambda d, w, h: None)
    return [('grey', grey), ('slate', slate), ('shingle', shingle), ('brick', brick), ('thatch', level(straw)), ('mat', level(mat)), ('coral', level(coral)), ('rag', level(rag)),
            ('mud', level(mud)), ('board', level(plank)), ('north', north), ('east', east), ('south', south)]


def main():
    layers, spots = [], {}
    for file, made in (('skins', adriatic()), ('skins-far', afar())):
        sheet = []
        for name, art in made:
            layers.append(name)
            if isinstance(art, Sheet):
                for part, at in art.spots.items(): spots[part] = [len(layers) - 1] + [round(v / SIZE, 5) for v in at]
                art = art.img
            sheet.append((np.clip(art, 0, 1) * 255 + .5).astype(np.uint8))
        Image.fromarray(np.concatenate(sheet)).save(ROOT / f'ui/{file}.webp', quality=76, method=6)
        print(file, len(sheet), 'swatches', (ROOT / f'ui/{file}.webp').stat().st_size // 1024, 'KB')
    near = layers.index('trim') + 1
    (ROOT / 'ui/skins.mjs').write_text('\n'.join(['// Generated by scripts/swatches.py. Layers of skins.webp, then skins-far.webp, each a square of SIDE pixels stacked downward.',
        f'export const SIDE={SIZE},NEAR={near}', 'export const LAYER={' + ','.join(f"{n}:{i}" for i, n in enumerate(layers)) + '}',
        '// Doors, windows and other single things: layer, left, top, width and height as shares of the square.',
        'export const PARTS={'] + [f"  {json_key(n)}:{str(v).replace(' ', '')}," for n, v in spots.items()] + ['}', '']))


json_key = lambda n: f"'{n}'" if '-' in n else n
if __name__ == '__main__':
    main()
