"""Print sheets for the shipping cartons and boards (kraft paper, tape, label, pine). usage: python3 textures.py <out dir> <logo.png> <bold.otf> <regular.otf>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
out, logo, fb, fr = sys.argv[1:5]; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(7)
def noise(w, h, sx, sy):
    a = rng.random((max(2, int(h / sy)), max(2, int(w / sx)))); return np.asarray(Image.fromarray((a * 255).astype('uint8')).resize((w, h), Image.BICUBIC), dtype='f4') / 255 - .5
def kraft(w, h, base=(172, 131, 88)):
    n = noise(w, h, 420, 300) * 16 + noise(w, h, 60, 40) * 9 + noise(w, h, 3, 9) * 13 + noise(w, h, 14, 2) * 9 + (rng.random((h, w)) - .5) * 9
    n += np.sin(np.arange(w) / w * np.pi * 2 * 92)[None, :] * 1.6
    a = np.stack([base[0] + n, base[1] + n * .92, base[2] + n * .8], -1); im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(int(w * h / 5200)):   # long pulp fibres
        x, y, l, t = rng.random() * w, rng.random() * h, 6 + rng.random() * 26, rng.normal(0, .5); d.line([x, y, x + l * np.cos(t), y + l * np.sin(t)], fill=(96, 66, 36, 38) if rng.random() < .6 else (226, 196, 154, 40), width=1)
    return im
INK = (52, 40, 30)
def ink(im, layer):   # flexo print: soft edge, the paper shows through
    a = np.asarray(layer.filter(ImageFilter.GaussianBlur(.8)), dtype='f4') / 255; a *= .86 + noise(im.width, im.height, 5, 5) * .28; b = np.asarray(im, dtype='f4'); return Image.fromarray(np.clip(b * (1 - a[..., None]) + np.array(INK) * a[..., None], 0, 255).astype('uint8'))
F = lambda p, s: ImageFont.truetype(p, s)
def arrows(d, x, y, s):
    for i in (0, 1):
        cx = x + i * s * .62; d.polygon([(cx, y), (cx - s * .22, y + s * .3), (cx + s * .22, y + s * .3)], fill=255); d.rectangle([cx - s * .07, y + s * .28, cx + s * .07, y + s * .78], fill=255)
    d.rectangle([x - s * .25, y + s * .86, x + s * .87, y + s * .93], fill=255)
def glass(d, x, y, s):
    d.polygon([(x, y), (x + s * .52, y), (x + s * .44, y + s * .42), (x + s * .08, y + s * .42)], fill=255); d.rectangle([x + s * .23, y + s * .4, x + s * .29, y + s * .8], fill=255); d.rectangle([x + s * .06, y + s * .8, x + s * .46, y + s * .87], fill=255); d.line([(x + s * .3, y), (x + s * .22, y + s * .16), (x + s * .32, y + s * .22), (x + s * .25, y + s * .36)], fill=0, width=int(s * .035))
def umb(d, x, y, s):
    d.pieslice([x, y, x + s * .7, y + s * .7], 180, 360, fill=255); d.rectangle([x + s * .325, y + s * .3, x + s * .375, y + s * .78], fill=255); d.arc([x + s * .2, y + s * .66, x + s * .375, y + s * .88], 0, 180, fill=255, width=int(s * .05))
lg = Image.open(logo).convert('RGBA')
def side(w, h, name, label):
    im = kraft(w, h); L = Image.new('L', (w, h), 0); d = ImageDraw.Draw(L); m = int(h * .1)
    d.text((m, h - m - 150), 'SAM ELECTRONICS', font=F(fb, 104 if w > 1500 else 66), fill=255); d.text((m + 4, h - m - 34), 'MOBILE PHONE PARTS', font=F(fr, 44 if w > 1500 else 34), fill=255)
    s = 150 if w > 1500 else 104; x0 = w - m - s * 2.6; arrows(d, x0, h - m - s * .95, s); glass(d, x0 + s * 1.12, h - m - s * .95, s); umb(d, x0 + s * 1.95, h - m - s * .95, s); im = ink(im, L)
    if label:   # a white shipping label, slightly off square
        lw, lh = 520, 340; lb = Image.new('RGBA', (lw, lh), (243, 243, 240, 255)); q = ImageDraw.Draw(lb); q.rectangle([0, 0, lw, 74], fill=(38, 40, 43)); q.text((22, 16), 'SAM ELECTRONICS', font=F(fb, 38), fill=(247, 192, 50)); x = 26
        while x < lw - 40: b = int(rng.integers(2, 9)); q.rectangle([x, 100, x + b, 226], fill=(24, 24, 26)); x += b + int(rng.integers(3, 9))
        q.text((26, 246), 'DUBAI, UAE', font=F(fb, 44), fill=(30, 31, 33)); lb = lb.rotate(1.4, Image.BICUBIC, expand=True); im.paste(lb, (w - m - lw, m + 20), lb)
    im.save(f'{out}/{name}.png')
side(1856, 1152, 'long', True); side(1280, 1152, 'short', False); side(1856, 1152, 'plain', False); kraft(1856, 1280, (178, 137, 94)).save(f'{out}/top.png')
# tape: brand yellow, the name printed whole and repeated
w, h = 1856, 224; a = np.zeros((h, w, 3), 'f4') + np.array([250, 170, 6]); a += (noise(w, h, 300, 6) * 10 + noise(w, h, 5, 90) * 5)[..., None]; t = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(t); f = F(fb, 84)
for k in range(2):
    s = 'SAM ELECTRONICS'; tw = d.textlength(s, font=f); d.text((w / 4 + k * w / 2 - tw / 2, 62), s, font=f, fill=(44, 42, 38))
t.save(f'{out}/tape.png')
# pine boards
for k in range(5):
    w, h = 2048, 256; y = np.linspace(0, 1, h)[:, None]; wob = noise(w, h, 700, 90) * 1.5 + noise(w, h, 160, 50) * .3; g = np.sin((y * (5 + k) + wob) * 9) * .5 + .5; fine = noise(w, h, 260, 1.6) * .55 + noise(w, h, 60, 1.2) * .3
    v = np.clip(.5 + (g - .5) * .5 + fine, 0, 1)[..., None]; c = np.array([150, 112, 74]) * (1 - v) + np.array([206, 172, 128]) * v; c *= (.88 + .05 * k); im = Image.fromarray(np.clip(c, 0, 255).astype('uint8')); q = ImageDraw.Draw(im, 'RGBA')
    for _ in range(int(rng.integers(1, 4))):
        x, yy, r = rng.random() * w, 40 + rng.random() * (h - 80), 9 + rng.random() * 13
        for j in range(5, 0, -1): q.ellipse([x - r * j * .55, yy - r * j * .33, x + r * j * .55, yy + r * j * .33], fill=(84, 54, 28, 30 + (5 - j) * 26))
    im.filter(ImageFilter.GaussianBlur(.7)).save(f'{out}/wood{k}.png')
