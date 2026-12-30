# The phone behind the carton on every part card: one clean back per model, cut from the model's own photo.
# Each back is cropped to the phone itself, gets a true rounded corner (measured), a clean edge and the same height for all.
# python make_backs.py   (run from site/, after measure_backs.py) -> public/assets/backs/<id>.webp + src/content/backStrip.json
import json, os
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter
B = json.load(open('src/content/modelBacks.json')); OUT = 'public/assets/backs/'; HT = 360
def one(k):
    f = f'public/assets/models2x/{k}.webp'
    if not os.path.exists(f): f = f'public/assets/models/{k}.webp'
    im = Image.open(f).convert('RGBA'); w, h = im.size; b = B[k]; x0 = b[0] * w; bw = b[1] * h
    if b[1] < .215: return None
    A = np.asarray(im.getchannel('A'), np.float32) / 255
    mid = A[:, int(x0 + bw * .45):int(x0 + bw * .8)].mean(1) > .6; ys = np.where(mid)[0]; t, e = ys[0], ys[-1] + 1
    ins = .0095 * h; L, T, R, E = x0 + ins, t + ins * .8, x0 + bw - .004 * h, e - ins * .8; H = E - T
    # the corner: how far down the photo's own left edge starts
    col = A[:, int(L + .006 * h)] > .6; yy = np.where(col)[0]; r = float(np.clip((yy[0] - t) * 1.25 / H, .045, .15)) if len(yy) else .07
    k4 = 4; W = round((R - L) * HT / H); c = im.convert('RGB').resize((W, HT), Image.LANCZOS, (L, T, R, E))
    X, Y = np.meshgrid((np.arange(W * k4) + .5) / k4, (np.arange(HT * k4) + .5) / k4); q = r * HT
    d = np.where((X < q) & (Y < q), np.hypot(X - q, Y - q) - q, np.where((X < q) & (Y > HT - q), np.hypot(X - q, Y - HT + q) - q, -np.minimum(np.minimum(X, Y), HT - Y)))
    m = lambda v: np.asarray(Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).resize((W, HT), Image.BOX), np.float32) / 255
    a = m(.5 - d * k4 / 1); rim = m(np.clip(1.5 + d / 1.6, 0, 1)) * a  # a thin metal edge
    al = im.getchannel('A').filter(ImageFilter.MinFilter(max(3, int(h * .008) // 2 * 2 + 1))).resize((W, HT), Image.LANCZOS, (L, T, R, E)); al = np.asarray(al.filter(ImageFilter.GaussianBlur(.6)), np.float32) / 255; al[:, W // 2:] = 1; a = a * np.clip((al - .35) / .5, 0, 1)  # and never the pale fringe of the photo itself
    # light: the far side falls into the carton's shade
    sh = 1 - .30 * np.clip((np.arange(W) / W - .35) / .65, 0, 1)[None, :, None]
    p = np.asarray(c, np.float32) * sh; p = p * (1 - rim[..., None] * .32) + np.array([38, 40, 43]) * rim[..., None] * .32
    o = Image.fromarray(np.dstack([np.clip(p, 0, 255), a * 255]).astype(np.uint8), 'RGBA'); o.save(OUT + k + '.webp', quality=82, method=5)
    return k, round(W / HT, 3)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p: r = [x for x in p.imap_unordered(one, sorted(B), 32) if x]
    json.dump(dict(sorted(r)), open('src/content/backStrip.json', 'w'), separators=(',', ':')); print(len(r), min(x[1] for x in r))
