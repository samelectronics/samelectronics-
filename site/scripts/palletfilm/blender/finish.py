"""Puts the object back over its floor shadow (soft, warm, fading before the picture's edge). python3 finish.py in.png out.webp [width]  (reads in-sh.png when there)"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
src = sys.argv[1]; im = np.asarray(Image.open(src).convert('RGBA'), dtype='f4') / 255; ao = im[..., 3]; h, w = ao.shape; o = im.copy()
if os.path.exists(src[:-4] + '-sh.png'):
    a2 = np.asarray(Image.open(src[:-4] + '-sh.png').convert('RGBA'), dtype='f4')[..., 3] / 255; free = (ao < .02).astype('f4'); G = lambda x: np.asarray(Image.fromarray(np.clip(x * 255, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(w / 450)), dtype='f4') / 255
    n = G(free); s = np.where(n > .02, G(a2 * free) / np.maximum(n, .02), .8)      # the shadow, carried on under the object's edge
    x = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]; y = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]; e = np.clip(np.minimum(x, y) / (w * .1), 0, 1); e = e * e * (3 - 2 * e); s = np.clip((s - .16) / .84, 0, 1) ** 1.1 * .74 * e
    A = ao + (1 - ao) * s; c = (im[..., :3] * ao[..., None] + np.array([26, 20, 10]) / 255 * ((1 - ao) * s)[..., None]) / np.maximum(A, 1e-4)[..., None]; o = np.dstack([c, A])
o = Image.fromarray(np.clip(o * 255, 0, 255).astype('uint8'))
if len(sys.argv) > 3: W = int(sys.argv[3]); o = o.resize((W, round(h * W / w)), Image.LANCZOS)
o.save(sys.argv[2], quality=88, method=6)
