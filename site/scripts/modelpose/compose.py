"""Lay a model's real photos out in the same pose as the parts pictures:
back cover behind (left, a little larger, tilted one way), front screen in front to the right and lower (tilted the other way),
with a soft contact shadow underneath. Input is a cut-out PNG/WebP with a transparent background: either the pair (back left, front right,
as in the supplied screenshots) or a single front. Use: python3 -I compose.py in_dir out_dir   (or: compose.py back.png front.png out.webp)"""
import sys, os, math
import numpy as np, cv2
from PIL import Image, ImageFilter

H = 240  # output height of the finished image (the page scales it down)


def parts(im):
    """split one cut-out into its separate phones, left to right (blobs that overlap in x count as one)"""
    a = np.array(im.getchannel('A')) > 40
    # close small gaps so a phone with a camera bump or button stays one piece
    k = np.ones((7, 7), np.uint8)
    n, lab = cv2.connectedComponents(cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_CLOSE, k))
    boxes = []
    for i in range(1, n):
        ys, xs = np.where(lab == i)
        if len(xs) < 0.04 * a.sum():
            continue
        boxes.append([xs.min(), ys.min(), xs.max() + 1, ys.max() + 1])
    boxes.sort()
    merged = []
    for b in boxes:
        if merged and b[0] < merged[-1][2] - 2:  # overlaps in x: same object
            m = merged[-1]; merged[-1] = [min(m[0], b[0]), min(m[1], b[1]), max(m[2], b[2]), max(m[3], b[3])]
        else:
            merged.append(b)
    return [im.crop(tuple(b)) for b in merged]


def tilt(im, rot, persp):
    """rotate, then a small perspective squeeze on one side (the parts pictures are shot a little off-axis)"""
    w, h = im.size
    pad = int(max(w, h) * 0.25)
    c = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0)); c.paste(im, (pad, pad))
    a = np.array(c)
    W, Hh = c.size
    k = persp * h
    src = np.float32([[pad, pad], [pad + w, pad], [pad + w, pad + h], [pad, pad + h]])
    dst = np.float32([[pad, pad], [pad + w, pad + k], [pad + w, pad + h - k], [pad, pad + h]])
    a = cv2.warpPerspective(a, cv2.getPerspectiveTransform(src, dst), (W, Hh), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0, 0))
    M = cv2.getRotationMatrix2D((W / 2, Hh / 2), rot, 1.0)
    a = cv2.warpAffine(a, M, (W, Hh), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0, 0))
    r = Image.fromarray(a)
    return r.crop(r.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def shadow(im, blur=7, dy=6, op=0.34):
    s = Image.new('RGBA', im.size, (0, 0, 0, 0))
    s.putalpha(im.getchannel('A').point(lambda v: int(v * op)))
    return s.filter(ImageFilter.GaussianBlur(blur)), dy


def compose(back, front):
    """back may be None (single photo)"""
    out = Image.new('RGBA', (int(H * 1.6), int(H * 1.2)), (0, 0, 0, 0))
    fh = int(H * 0.86) if back else int(H * 0.98)
    f = front.resize((max(1, round(front.width * fh / front.height)), fh), Image.LANCZOS)
    f = tilt(f, -3.0, 0.018)
    layers = []
    if back:
        bh = int(H * 0.98)
        b = back.resize((max(1, round(back.width * bh / back.height)), bh), Image.LANCZOS)
        b = tilt(b, 5.0, -0.02)
        layers.append((b, 0, 0))
    total_w = (layers[0][0].width if layers else 0) + f.width * (0.78 if back else 1.0)
    canvas_w = int(total_w) + 30
    canvas_h = int(H * 1.08)
    cv = Image.new('RGBA', (canvas_w, canvas_h), (0, 0, 0, 0))
    y_base = canvas_h - 14
    x = 8
    if back:
        b = layers[0][0]
        sh, dy = shadow(b); cv.alpha_composite(sh, (x - 0, y_base - b.height + dy + 2)); cv.alpha_composite(b, (x, y_base - b.height - 6))
        fx = x + int(b.width * 0.62)
        fy = y_base - f.height + 2
    else:
        fx, fy = x, y_base - f.height
    sh, dy = shadow(f, 8, 8, 0.4); cv.alpha_composite(sh, (fx, fy + dy)); cv.alpha_composite(f, (fx, fy))
    bb = cv.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    return cv.crop(bb)


def split(im):
    ps = parts(im)
    if len(ps) >= 2:
        return ps[0], ps[-1]      # supplied pairs: back on the left, front on the right
    return None, ps[0] if ps else im


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1].lower().endswith(('.png', '.webp')):
        b = Image.open(sys.argv[1]).convert('RGBA'); f = Image.open(sys.argv[2]).convert('RGBA')
        compose(b, f).save(sys.argv[3], quality=90, method=6); sys.exit()
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
    meta = {}
    for fn in sorted(os.listdir(src)):
        if not fn.endswith('.webp'):
            continue
        im = Image.open(os.path.join(src, fn)).convert('RGBA')
        b, f = split(im)
        r = compose(b, f)
        r.save(os.path.join(dst, fn), quality=88, method=6)
        meta[fn[:-5]] = [r.width, r.height]
    import json; json.dump(meta, open(os.path.join(dst, '_meta.json'), 'w'))
    print('composed', len(meta))
