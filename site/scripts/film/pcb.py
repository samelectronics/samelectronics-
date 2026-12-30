# The board behind the Home films: a real circuit board. Fine flat copper under a satin solder mask, laid in parallel buses with
# 45 degree bends, small plated holes, chip footprints; one low light from the top corner that melts away down the diagonal.
# python pcb.py <out dir> [kinds]   kinds: g w y (iPad 100x142) · long (iPad, three screens and 12 units on each side: 324x142) · pg pw py (phones 100x211) · pm (phone, words alone)
# One unit is 1/100 of the screen's width, y runs down. The live routes are also written to <out dir>/routes.json: the films run
# their light on exactly these lines.
import sys, math, random, json, os
import numpy as np
from PIL import Image, ImageFilter
OUT = sys.argv[1]; KINDS = sys.argv[2].split(',') if len(sys.argv) > 2 else ['g', 'w', 'y', 'long', 'pg', 'pw', 'py', 'pmg', 'pmy']
PITCH, W = .98, .36
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255

def offset(pts, d):  # a parallel line at distance d, with true mitres in the bends
    out = []; n = len(pts)
    dirs = [(lambda a, b: ((b[0] - a[0]) / math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / math.hypot(b[0] - a[0], b[1] - a[1])))(pts[i], pts[i + 1]) for i in range(n - 1)]
    for i, (x, y) in enumerate(pts):
        a, b = dirs[max(0, i - 1)], dirs[min(n - 2, i)]; nx, ny = -a[1] - b[1], a[0] + b[0]; L = math.hypot(nx, ny); nx, ny = nx / L, ny / L
        k = d / max(.3, nx * -a[1] + ny * a[0]); out.append((round(x + nx * k, 3), round(y + ny * k, 3)))
    return out
def cut(pts, by):  # shorten the end of a line
    p = list(pts); (x0, y0), (x1, y1) = p[-2], p[-1]; L = math.hypot(x1 - x0, y1 - y0); k = max(.15, 1 - by / L); p[-1] = (round(x0 + (x1 - x0) * k, 3), round(y0 + (y1 - y0) * k, 3)); return p
def bus(pts, n, stag=1.9, flip=1):
    return [cut(offset(pts, (i - (n - 1) / 2) * PITCH), (i if flip > 0 else n - 1 - i) * stag) for i in range(n)]

def live(kind):
    if kind[0] == 's':  # the shop's ads, 200 x 100: the words stand on the quiet left; on the right the power runs in to the part from three sides
        return bus([(208, 20), (184, 20), (174, 30), (161, 30)], 5, 2.4, -1) + bus([(208, 78), (190, 78), (181, 69), (169, 69)], 4, 2.4, 1) + bus([(120, -8), (120, 8), (128, 16), (138, 16)], 4, 2.2, 1) + bus([(112, 108), (112, 93), (121, 84), (133, 84)], 4, 2.2, -1)
    if kind == 'long':
        c = [(-20, 99)]
        for i in range(3): c += [(22 + i * 100, 99), (28 + i * 100, 93), (72 + i * 100, 93), (78 + i * 100, 99)]
        c += [(320, 99)]; R = [offset(c, (i - 2) * PITCH) for i in range(5)]
        for i in range(3):
            X = i * 100
            R += bus([(X - 6 if i else -20, 107), (X + 20, 107), (X + 27, 100), (X + 43, 100)], 3, 2.6, -1) + [q[::-1] for q in bus([(X + (94 if i < 2 else 120), 107), (X + 80, 107), (X + 73, 100), (X + 57, 100)], 3, 2.6, 1)]
        return [[(round(x + 12, 3), y) for x, y in r] for r in R]  # 12 units more on each side than the three screens
    if kind[:2] == 'pm':  # the phone, words alone: the bus runs right across under the words
        c = [(-8, 134), (20, 134), (29, 125), (70, 125), (79, 116), (108, 116)]
        return [offset(c, (i - 2.5) * PITCH) for i in range(6)] + bus([(-8, 143), (18, 143), (26, 135), (46, 135)], 3, 2.6, -1) + bus([(108, 126), (84, 126), (75, 135), (56, 135)], 3, 2.6, 1) + bus([(108, 26), (99, 26), (93.5, 31.5), (93.5, 62)], 4, 2.4, 1) + bus([(16, 220), (16, 196), (8, 188), (8, 168)], 4, 2.4, 1)
    if kind[0] == 'p':  # the phone behind a part: only the edges are alive
        return bus([(108, 26), (99, 26), (93.5, 31.5), (93.5, 62)], 4, 2.6, 1) + bus([(-8, 158), (3, 158), (12, 167), (27, 167)], 4, 2.6, 1) + bus([(108, 150), (98, 150), (92, 156), (92, 172)], 3, 2.4, -1)
    return bus([(-8, 66), (2, 66), (11, 57), (20, 57)], 4, 2.2, -1) + bus([(108, 58), (95, 58), (85, 68), (74, 68)], 4, 2.6, -1) + bus([(84, -8), (84, 5), (93, 14), (93, 38)], 4, 2.6, 1) \
        + bus([(87, 150), (87, 138), (93, 132), (93, 112)], 4, 2.2, 1)

def paint(kind):
    tone = {'g': 'g', 'w': 'w', 'y': 'y', 'l': 'g', 's': kind[-1], 'p': {'g': 'g', 'w': 'w', 'y': 'y'}[kind[-1]] if kind[0] == 'p' else 'g'}[kind[0]]
    VW, VH = (324 if kind == 'long' else 200 if kind[0] == 's' else 100), (211 if kind[0] == 'p' else 100 if kind[0] == 's' else 142); S = 16 if kind == 'long' else 18 if kind[0] == 's' else 24
    w, h = VW * S, VH * S; D = np.full((h, w), 9, np.float32); DL = D.copy(); hole = D.copy(); holeL = D.copy(); rng = random.Random({'g': 5, 'w': 5, 'y': 5, 'long': 8}.get(kind, 12)); LV = live(kind)
    def seg(A, x0, y0, x1, y1, r=2.):
        a, b, c, d = [int(v * S) for v in (min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r)]; a, b, c, d = max(a, 0), max(b, 0), min(c, w), min(d, h)
        if a >= c or b >= d: return
        X = (np.arange(a, c, dtype=np.float32) + .5)[None] / S - x0; Y = (np.arange(b, d, dtype=np.float32) + .5)[:, None] / S - y0; ux, uy = x1 - x0, y1 - y0; L2 = ux * ux + uy * uy or 1
        t = np.clip((X * ux + Y * uy) / L2, 0, 1); np.minimum(A[b:d, a:c], np.hypot(X - t * ux, Y - t * uy), out=A[b:d, a:c])
    line = lambda A, p, k=0: [seg(A, *p[i], *p[i + 1]) for i in range(len(p) - 1)]
    def via(A, H, x, y, r=.62, q=.27):  # a plated hole: the ring joins the copper, the hole is drilled through
        a, b, c, d = max(0, int((x - 2) * S)), max(0, int((y - 2) * S)), min(w, int((x + 2) * S)), min(h, int((y + 2) * S))
        if a >= c or b >= d: return
        X = (np.arange(a, c, dtype=np.float32) + .5)[None] / S - x; Y = (np.arange(b, d, dtype=np.float32) + .5)[:, None] / S - y; R = np.hypot(X, Y); np.minimum(A[b:d, a:c], R - r + W / 2, out=A[b:d, a:c]); np.minimum(H[b:d, a:c], R - q, out=H[b:d, a:c])
    def smd(x, y, a, b): seg(D, x - a / 2, y, x + a / 2, y) if a > b else seg(D, x, y - b / 2, x, y + b / 2)
    used = set(); C = .5; key = lambda x, y: (int(math.floor(x / C)), int(math.floor(y / C)))
    def walk(p):
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / .4))
            for k in range(n + 1): yield x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
    def claim(p, r):
        m = int(r / C); 
        for x, y in walk(p):
            i, j = key(x, y); used.update((i + a, j + b) for a in range(-m, m + 1) for b in range(-m, m + 1))
    for i, p in enumerate(LV):  # a hole where a live line ends; the long buses run straight through
        line(DL, p); claim(p, 1.6)
        if kind == 'long' and i >= 5: via(DL, holeL, *p[-1 if (i - 5) % 6 < 3 else 0], .68, .3)
        elif kind != 'long' and not (kind[:2] == 'pm' and i < 6): via(DL, holeL, *p[-1], .68, .3)
    DIR = [(1, 0), (.7071, .7071), (0, 1), (-.7071, .7071), (-1, 0), (-.7071, -.7071), (0, -1), (.7071, -.7071)]
    def chip(cx, cy, n, half):  # the footprint of a chip: four rows of pads, a few of them fanned out by a bus
        box = [(cx - half - 2, cy - half - 2), (cx + half + 2, cy + half + 2)]
        for i in range(int((box[0][0]) / C), int(box[1][0] / C) + 1):
            for j in range(int(box[0][1] / C), int(box[1][1] / C) + 1):
                if (i, j) in used: return
        for k in range(n):
            o = (k - (n - 1) / 2) * PITCH
            for X, Y, a, b in ((cx + o, cy - half, .1, 1.1), (cx + o, cy + half, .1, 1.1), (cx - half, cy + o, 1.1, .1), (cx + half, cy + o, 1.1, .1)): smd(X, Y, a, b)
        for i in range(int((box[0][0]) / C), int(box[1][0] / C) + 1):
            for j in range(int(box[0][1] / C), int(box[1][1] / C) + 1): used.add((i, j))
    for _ in range(9 if VW == 324 else 7 if VW == 200 else 4): chip(rng.uniform(8, VW - 8), rng.uniform(8, VH - 8), rng.choice((7, 9)), rng.choice((4.6, 5.6)))
    for _ in range(9000 if VW == 324 else 4600 if VW == 200 else 2600):  # buses that never touch each other
        n = rng.choice((1, 2, 3, 3, 4, 5, 6)); x, y, d = rng.uniform(-4, VW + 4), rng.uniform(-4, VH + 4), rng.choice((0, 2, 4, 6)); p = [(x, y)]
        for s in range(rng.randrange(2, 6)):
            L = rng.uniform(8, 26) if d % 2 == 0 else rng.uniform(4, 11); p.append((p[-1][0] + DIR[d][0] * L, p[-1][1] + DIR[d][1] * L)); d = (d + rng.choice((1, -1))) % 8
        for keep in range(len(p), 2, -1):
            q = p[:keep]; b = [offset(q, (i - (n - 1) / 2) * PITCH) for i in range(n)]
            if all(key(a, c) not in used for r in b for a, c in walk(r)): break
        else: continue
        st, fl = rng.choice((1.5, 1.9)), rng.choice((1, -1)); b = [cut(r, (i if fl > 0 else n - 1 - i) * st) for i, r in enumerate(b)]; b = [cut(r[::-1], (i if fl < 0 else n - 1 - i) * st) for i, r in enumerate(b)]
        for r in b: line(D, r); via(D, hole, *r[-1]); via(D, hole, *r[0])
        for r in b: claim(r, 1.3)
    for _ in range(500 if VW == 324 else 170):
        x, y = rng.uniform(0, VW), rng.uniform(0, VH)
        if key(x, y) not in used: via(D, hole, x, y, .5, .24); claim([(x, y), (x + .1, y)], 1.6)
    # --- light
    prof = lambda A, hw=W / 2, e=.1: np.clip((hw + e - A) / (2 * e), 0, 1)
    sm = lambda v: v * v * (3 - 2 * v)
    M, ML, H, HL = sm(prof(D)), sm(prof(DL, W / 2 + .03)), sm(np.clip(.5 - hole / .12, 0, 1)), sm(np.clip(.5 - holeL / .12, 0, 1))
    blur = lambda A, r: np.asarray(Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r * S)), np.float32) / 255
    hm = blur(np.maximum(M, ML), .05) - .8 * np.maximum(H, HL); gy, gx = np.gradient(hm); rel = (gx + gy) * S * .16  # light comes from the top corner
    sh = blur(np.maximum(M, ML), .28); k = int(.24 * S); sh = np.roll(np.roll(sh, k, 0), k, 1) * (1 - np.maximum(M, ML))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / S / 100, yy / S / 142; diag = np.clip(1.12 - (np.minimum(u, 1) * .35 + v * .75), .3, 1) if VW == 100 else np.clip(1.1 - v * .72, .34, 1)
    nz = np.random.default_rng(3).normal(0, 1, (h // 2 + 1, w // 2 + 1)).astype(np.float32); nz = np.repeat(np.repeat(nz, 2, 0), 2, 1)[:h, :w]
    G = {'g': [(0, '#4C4D50'), (.34, '#3D3E41'), (.7, '#2B2D30'), (1, '#232528')], 'w': [(0, '#FBFCFC'), (.58, '#EEF0F2'), (.8, '#E2E5E8'), (1, '#EBEDEF')], 'y': [(0, '#F9C63E'), (.5, '#F7C032'), (.82, '#EDB427'), (1, '#F2BA2C')]}[tone]
    t = np.linspace(0, 1, h); base = np.stack([np.interp(t, [q[0] for q in G], [hexc(q[1])[c] for q in G]) for c in range(3)], -1).astype(np.float32)[:, None]
    hal = np.exp(-(((u % 1 if VW == 100 else .5) - .2) ** 2 / .3 + v ** 2 / .22)) if VW == 100 else np.exp(-v ** 2 / .22); K = {'g': (.11, .22, .15, .062, .010), 'w': (.05, .10, .08, -.022, .003), 'y': (.10, .15, .12, .042, .005)}[tone]
    img = base + hal[..., None] * K[0]; img = img * (1 - sh[..., None] * K[2] * diag[..., None]) + M[..., None] * K[3] * diag[..., None]
    img = img + (np.clip(rel, -1, 1) * K[1] * diag)[..., None]
    img = img * (1 - H[..., None] * {'g': .5, 'w': .11, 'y': .2}[tone] * diag[..., None])
    col = {'g': '#F7C032', 'w': '#F7BC24', 'y': '#303235'}[tone]; cu = hexc(col) * ((.86 + .2 * diag)[..., None] if tone != 'y' else 1.); cu = cu + (np.clip(rel, -1, 1) * (.34 if tone != 'y' else .22) * (.4 + .6 * diag))[..., None]
    img = img * (1 - ML[..., None]) + cu * ML[..., None]; img = img * (1 - HL[..., None]) + hexc({'g': '#1E1F21', 'w': '#4A4B4D', 'y': '#F7C032'}[tone]) * HL[..., None]
    img += (nz * K[4])[..., None]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)); big = {'long': 3240}.get(kind, 1800 if VW == 200 else 1200); sizes = [('', big), ('-s', round(big * .56))]
    if kind[0] == 'p': sizes = [('', 720)]
    for s, px in sizes: im.resize((px, round(px * VH / VW)), Image.LANCZOS).save(f'{OUT}/{kind}{s}.webp', quality=84, method=6)
    return LV
os.makedirs(OUT, exist_ok=True); r = {}
for k in KINDS: r[k] = paint(k); print(k, len(r[k]), flush=True)
json.dump(r, open(OUT + '/routes.json', 'w'))
