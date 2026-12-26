"""R24 #12: each brand's back cover from the real photo of its newest phone (scripts/productshot/latest.json).
The photos show the back on the left with the front overlapping its right ~40%. The visible back (camera island, logo) is
kept as photographed; the hidden strip is plain glass, continued from the last clean column; the right edge is the mirrored
left edge (the rounded frame). Writes public/assets/backs/<brand>.webp.   cd site && python3 -I scripts/productshot/backs.py"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
CENTRED = {'huawei': 0.5, 'honor': 0.42, 'vivo': 0.45, 'oneplus': 0.42, 'xiaomi': 0.3, 'oppo': 0.32, 'google': 0.3}  # share of the height holding the centred camera
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = json.load(open(os.path.join(ROOT, 'scripts/productshot/latest.json')))
for b, d in L.items():
    id = d.get('phone')
    if not id: continue
    im = np.array(Image.open(os.path.join(ROOT, 'public/assets/models2x', id + '.webp')).convert('RGBA')); a = im[..., 3] > 40
    H, W = a.shape; xs = np.where(a.sum(0) > 2)[0]; x0, x1 = xs.min(), xs.max()
    g = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2GRAY).astype(float); sx = np.abs(cv2.Sobel(g, cv2.CV_64F, 1, 0, ksize=3)) * a
    lo, hi = int(x0 + (x1 - x0) * 0.3), int(x0 + (x1 - x0) * 0.75); e = lo + int(np.argmax(sx.sum(0)[lo:hi]))
    fw = x1 - e; cut = e - 8  # stop short of the front's bezel and its shadow
    back = im[:, x0:cut]; ys = np.where(back[..., 3].max(1) > 40)[0]; back = back[ys.min():ys.max() + 1]
    h, bw = back.shape[:2]; s = max(8, int(fw * 0.09))
    out = np.zeros((h, fw, 4), np.uint8); out[:, :bw] = back
    # body colour of the glass along the cut: a robust straight-line fit of colour against height (outliers = features)
    cc = back[:, bw - 6, :3].astype(float); al = back[:, bw - 6, 3] > 200; yy = np.arange(h)
    ok = al.copy()
    for _ in range(4):
        if ok.sum() < 10: break
        fit = [np.polyfit(yy[ok], cc[ok, k], 2) for k in range(3)]; body = np.stack([np.polyval(f, yy) for f in fit], 1)
        dev = np.abs(cc - body).max(1); ok = al & (dev < max(10, np.percentile(dev[al], 60)))
    feat = al & (np.abs(cc - body).max(1) > 22)
    # a feature row's run is widened a little so a ring's soft edge mirrors with it
    feat = np.convolve(feat.astype(float), np.ones(9), 'same') > 0
    # the glass colour itself: the photo's own colour just left of the cut, a 31-row running median (a logo's thin strokes vanish)
    cc0 = back[:, bw - 6, :3].astype(float); body = np.stack([np.median(cc0[max(0, y - 15):y + 16], 0) for y in range(h)])
    big = np.stack([np.median(cc0[max(0, y - 90):y + 91], 0) for y in range(h)])
    dirty = np.convolve((np.abs(cc0 - big).max(1) > 16).astype(float), np.ones(13), 'same') > 0
    clean = np.where(~dirty)[0]
    if len(clean) > 10:
        for k in range(3): body[dirty, k] = np.interp(np.where(dirty)[0], clean, body[clean, k])
    # decide per feature (a run of rows where something crosses the cut): mirror it only if, on average along the run, the
    # mirrored photo joins the real one at the seam (a centred, symmetric ring or bar); otherwise the glass simply continues
    src = fw - 1 - bw; f2 = np.zeros(h, bool); y = 0
    while y < h:
        if not feat[y]: y += 1; continue
        y2 = y
        while y2 < h and feat[y2]: y2 += 1
        if 0 <= src < bw and y2 - y >= 0.08 * h:
            d = np.abs(back[y:y2, src - 2:src + 3, :3].astype(float).mean(1) - back[y:y2, bw - 5:bw, :3].astype(float).mean(1)).max(1).mean()
            if d < 28: f2[y:y2] = True
        y = y2
    feat = f2
    # brands whose camera island is centred and symmetric (a ring or a full-width bar): the whole camera area is mirrored
    if b in CENTRED:
        top = int(h * CENTRED[b]); feat = np.zeros(h, bool); feat[:top] = True
    for y in range(h):
        for x in range(bw, fw - s):
            m = fw - 1 - x
            if feat[y]: out[y, x] = back[y, m] if m < bw else out[y, bw - 1]
            else: out[y, x, :3] = np.clip(body[y], 0, 255); out[y, x, 3] = back[y, bw - 6, 3]
    # soften the seam over 10 px
    for k in range(28):
        x = bw - 6 + k; t = k / 28
        if bw <= x < fw: out[:, x, :3] = (out[:, x, :3] * t + back[:, bw - 1, :3] * (1 - t)).astype(np.uint8)
    out[:, fw - s:] = back[:, :s][:, ::-1]
    # the alpha of the hidden strip follows the top and bottom of the back (rounded corners come with the mirrored edge)
    Image.fromarray(out).save(os.path.join(ROOT, 'public/assets/backs', b + '.webp'), quality=92)
    print(b, id, out.shape[1], 'x', out.shape[0])
