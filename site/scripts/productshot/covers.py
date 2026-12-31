"""R53: every phone we sell a cover for gets ITS OWN cover (camera, colour), taken from that phone's photo, for pose.html ?cover=<id>.
The photo shows the back with the front phone standing over its right side. The camera is always whole in the photo and stays as it
is; the glass that hides behind the front phone is continued smoothly; the maker's logo is left out; the right edge mirrors the left.
  cd site && python3 -I scripts/productshot/covers.py [id ...]     -> scripts/productshot/covers/<id>.webp"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(ROOT, 'scripts/productshot/covers'); LIST = os.path.join(OUT, 'list.json')
# how far down the camera reaches (share of the height), per model; centred round cameras and full-width bands are completed
CAM = {'apple-iphone-13-pro': .283, 'apple-iphone-14-pro': .3, 'apple-iphone-15-pro': .3, 'apple-iphone-15-pro-max': .287, 'apple-iphone-16-pro': .3, 'apple-iphone-16-pro-max': .285, 'xiaomi-xiaomi-13t': .287, 'xiaomi-xiaomi-14-5g': .318, 'apple-iphone-11': .25, 'apple-iphone-12': .25, 'apple-iphone-13': .27, 'apple-iphone-14': .27, 'apple-iphone-15': .27, 'apple-iphone-16': .29, 'samsung-s24-ultra': .39, 'samsung-s23-s911-5g': .36, 'google-google-pixel-7a': .2, 'google-google-pixel-8': .24, 'google-google-pixel-8-pro': .24,
       'honor-honor-magic-5-pro': .38, 'honor-honor-x9b': .4, 'nokia-nokia-g20': .25, 'realme-realme-12-pro': .4, 'poco-poco-f6-pro': .31, 'poco-poco-x6-pro-5g': .28, 'oneplus-oneplus-11': .36, 'huawei-huawei-nova-9e': .36, 'huawei-huawei-p30-lite': .28, 'oppo-reno-11-5g': .37}
RING = {'google-google-pixel-8-pro', 'honor-honor-magic-5-pro', 'honor-honor-x9b', 'nokia-nokia-g20', 'realme-realme-12-pro'}  # round, centred cameras: mirrored
SYM = {'honor-honor-x9b', 'nokia-nokia-g20'}  # the whole back is symmetric
BAND = {'poco-poco-f6-pro': (82, 86), 'poco-poco-x6-pro-5g': (82, 86), 'google-google-pixel-7a': None, 'google-google-pixel-8': None}  # full-width camera bands, with a clean column (photo px)
ISLE = {'apple-iphone-13-pro': (18, 130), 'apple-iphone-14-pro': (20, 133), 'apple-iphone-15-pro': (13, 136), 'apple-iphone-15-pro-max': (15, 134), 'apple-iphone-16-pro': (15, 137), 'apple-iphone-16-pro-max': (15, 133), 'xiaomi-xiaomi-13t': (20, 142), 'xiaomi-xiaomi-14-5g': (20, 142)}  # square islands that end right at the front phone: the right border mirrors the left
EDGE = {'oppo-reno-11-5g': 141}
NEAR = {'samsung-s24-ultra': 7, 'huawei-huawei-p30-lite': 7, 'redmi-redmi-note-13-5g': 7, 'oneplus-oneplus-11': 5, 'apple-iphone-13': 8, 'redmi-redmi-13c': 9, 'realme-realme-c55': 9, 'apple-iphone-14': 14}  # how close to the front phone the camera rows are kept
def logo_rows(id):
    for k, v in {'apple': (.39, .6), 'google': (.42, .57), 'honor': (.74, .85), 'nokia': (.27, .97), 'oneplus': (.4, .55), 'oppo-reno': (.76, .87), 'poco-poco-x6': (.76, .9), 'huawei-huawei-nova': (.63, .84), 'samsung': (.72, .88)}.items():
        if id.startswith(k): return v
    return None
TILT = {'oneplus-oneplus-11': 2.6, 'samsung-a145p-a145r-a14-4g-2023': 2.6}  # photos standing a little crooked
CROP = {'samsung-s24-ultra': .075}  # the pen beside the phone
def one(id):
    pic = Image.open(os.path.join(ROOT, 'public/assets/models2x', id + '.webp')).convert('RGBA')
    if id in TILT: pic = pic.rotate(TILT[id], Image.BICUBIC, expand=True); q = np.array(pic); al = q[..., 3] > 200; ys, xs = np.where(al); pic = pic.crop((xs.min() + 5, ys.min() + 5, xs.max() - 4, ys.max() - 7))
    if id in CROP: pic = pic.crop((int(pic.width * CROP[id]), 0, pic.width, pic.height))
    im = np.array(pic); a = im[..., 3] > 40; xs = np.where(a.sum(0) > a.shape[0] * .2)[0]; ys = np.where(a.sum(1) > 4)[0]; x0, x1 = xs.min(), xs.max(); im = im[ys.min():ys.max() + 1, x0:x1 + 1]; h, w = im.shape[:2]
    g = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2GRAY).astype(float); lo, hi = int(w * .3), int(w * .5); band = g[int(h * .45):int(h * .92)]
    dark = (band < 52).mean(0); k = lo + int(np.argmax(dark[lo:hi])); e = k
    left = band[:, max(0, k - 14):k].mean() if k else 0
    while e > lo and dark[e - 1] > dark[k] * .6: e -= 1
    if (band[:, int(w * .15):int(w * .25)] < 52).mean() > .5:  # a black phone: the strongest upright edge instead
        sx = np.abs(cv2.Sobel(g, cv2.CV_64F, 1, 0, ksize=3)); e = lo + int(np.argmax(sx[int(h * .4):int(h * .9), lo:hi].sum(0)))
    e = EDGE.get(id, e); fw = w - e; cg = e - 20; cf = e - NEAR.get(id, 5 if id in ISLE or id in RING or id in BAND else 18); B = im[..., :3].astype(float); cy = int(h * CAM.get(id, .31)); s = max(5, int(fw * .045))
    yy = np.arange(h); lr = logo_rows(id); logo = np.zeros(h, bool)
    if lr: logo[int(h * lr[0]):int(h * lr[1])] = True
    def smooth(col, ok, sg): return cv2.GaussianBlur(np.stack([np.interp(yy, yy[ok], col[ok, c]) for c in range(3)], 1).astype('float32'), (1, 0), sigmaX=.1, sigmaY=sg, borderType=cv2.BORDER_REPLICATE).astype(float)
    # the glass, from a clean strip left of the front phone's shadow; the camera rows and the logo are bridged
    ok = ~logo; ok[(0 if 'xiaomi-13t' in id else int(h * .03)):cy + 8] = False; ok[:4] = ok[-6:] = False; glass = smooth(np.median(B[:, cg - 14:cg], 1), ok, 9)
    L = int(fw * .27); lcol = smooth(np.median(B[:, L - 8:L], 1), ok | logo if 'nokia' in id else ok, 3)
    if 'nokia' in id: glass = lcol
    O = np.zeros((h, fw, 4)); O[..., :3] = glass[:, None]; O[..., 3] = 255; O[..., :3] += np.random.default_rng(4).normal(0, .9, (h, fw, 1)); x = np.arange(fw)
    for y in range(h):
        cam = y < cy; st, f = (cf, 4 if id in NEAR or id in ISLE or id in BAND or id in RING else 16) if cam else (cg, 40)
        if logo[y] and not cam:  # no logo: the glass runs from its left side to its right side
            t = np.clip((x[L:cg] - L) / (cg - L), 0, 1)[:, None]; O[y, :L, :3] = B[y, :L]; O[y, L:cg, :3] = lcol[y] * (1 - t) + glass[y] * t
        else:
            t = np.clip((st - x[:st]) / f, 0, 1)[:, None]; O[y, :st, :3] = B[y, :st] * t + O[y, :st, :3] * (1 - t)
        if cam and id in ISLE:
            il, ir = ISLE[id][0] - x0, min(ISLE[id][1] - x0, fw - 20); n = 11; O[y, ir - n:ir, :3] = B[y, il:il + n][::-1] if y > 9 else glass[y]
            O[y, ir:ir + 24, :3] = glass[y]
        if cam and id in BAND:
            c = BAND[id]; O[y, cf - 6:, :3] = np.median(B[y, c[0] - x0:c[1] - x0] if c else B[y, cf - 9:cf - 5], 0)
        if cam and id == 'google-google-pixel-8':  # the camera pill ends in a round cap
            q, r = 22, int(fw * .69); O[y, cf - 6:r, :3] = np.median(B[y, cf - 9:cf - 5], 0); O[y, r - 26:r, :3] = B[y, q:q + 26][::-1]; O[y, r:, :3] = np.median(B[y, q - 5:q - 1], 0)
        if cam and 'realme-12' in id: k = np.linspace(0, cf - 1, fw // 2 + 1); O[y, :fw // 2 + 1, :3] = np.stack([np.interp(k, x[:cf], B[y, :cf, c]) for c in range(3)], 1)
        if (cam and id in RING) or id in SYM: hw = fw // 2; O[y, hw:, :3] = O[y, :fw - hw, :3][::-1]
    O[:, fw - s:, :3] = B[:, :s][:, ::-1]
    for i in range(6): t = (i + 1) / 7; x = fw - s - 6 + i; O[:, x, :3] = O[:, x, :3] * (1 - t) + B[:, s][:, :] * t
    r = int(fw * .13); al = im[:, :fw // 2, 3].astype(float); hw = fw // 2; O[:, :hw, 3] = al[:, :hw]; O[:, fw - hw:, 3] = al[:, ::-1]
    im2 = Image.fromarray(np.clip(O, 0, 255).astype('uint8')).resize((fw * 2, h * 2), Image.LANCZOS); im2.save(os.path.join(OUT, id + '.webp'), quality=92); print(id, 'edge', e, 'of', w, f'{fw}x{h}')
if __name__ == '__main__':
    ids = sys.argv[1:] or json.load(open(LIST))
    for i in ids: one(i)
