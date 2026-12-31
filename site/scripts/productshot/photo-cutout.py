# R27d: the owner's real part photos -> the site's pose pictures (transparent 960/480/240 webp, same framing as the renders)
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def cut(src, box, out_ids, holes=False, h_frac=0.60, w_frac=0.62, shadow=True):
    im = Image.open(src).convert('RGB')
    if box: W, H = im.size; im = im.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H)))
    a = np.asarray(im).astype(np.int16)
    mn, mx = a.min(2), a.max(2)
    cand = (mn >= 232) & ((mx - mn) <= 18)
    lab, n = ndimage.label(cand)
    border = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(border))
    if holes:  # big enclosed white areas (e.g. inside a gasket ring) are background too
        sizes = ndimage.sum(np.ones_like(lab), lab, range(n + 1))
        bg |= np.isin(lab, [i for i in range(1, n + 1) if sizes[i] > cand.size * 0.004 and (mn[lab == i] >= 244).mean() > 0.9])
    fg = ~bg
    fg = ndimage.binary_opening(fg, iterations=1)
    lab2, n2 = ndimage.label(fg)
    if n2 > 1:  # drop specks
        sizes = ndimage.sum(fg, lab2, range(n2 + 1)); fg = np.isin(lab2, [i for i in range(1, n2 + 1) if sizes[i] > fg.size * 0.002])
    fg = ndimage.binary_erosion(fg, iterations=1)
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    bb = alpha.getbbox(); obj = rgba.crop(bb)
    C = 960; k = min(C * h_frac / obj.height, C * w_frac / obj.width)
    obj = obj.resize((max(1, round(obj.width * k)), max(1, round(obj.height * k))), Image.LANCZOS)
    can = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    x0, y0 = (C - obj.width) // 2, round(C * 0.535 - obj.height / 2)
    if shadow:  # soft contact shadow, the renders' studio light (from the upper left, shadow falls right and down)
        sh = Image.new('L', (C, C), 0); m = obj.getchannel('A').point(lambda v: int(v * 0.42))
        sh.paste(m, (x0 + 22, y0 + 26)); sh = sh.filter(ImageFilter.GaussianBlur(22))
        floor = Image.new('L', (C, C), 0); fl = Image.new('L', (obj.width, 40), 0)
        from PIL import ImageDraw; ImageDraw.Draw(fl).ellipse((0, 0, obj.width, 40), fill=90)
        floor.paste(fl, (x0 + 10, y0 + obj.height - 18)); floor = floor.filter(ImageFilter.GaussianBlur(18))
        sh = Image.fromarray(np.maximum(np.asarray(sh), np.asarray(floor)))
        shadow_img = Image.new('RGBA', (C, C), (38, 40, 43, 0)); shadow_img.putalpha(sh)
        can = Image.alpha_composite(can, shadow_img)
    can.alpha_composite(obj, (x0, y0))
    for oid in out_ids:
        for s in (960, 480, 240):
            (can if s == C else can.resize((s, s), Image.LANCZOS)).save(f'{sys.argv[1]}/{oid}-{s}.webp', quality=90, method=6)
    return can
U = '/root/.claude/uploads/449cbe63-d32b-548d-946d-fb105934654a/'
O = sys.argv[1]
cut(U + 'b6cfda32-image.jpg', (0, 0, .5, 1), ['solo-bcv-apple', 'solo-bcv-apple-tilt'])
cut(U + 'b6cfda32-image.jpg', (.5, 0, 1, 1), ['solo-bcv-apple-back'])
cut(U + '4f54c84f-image.jpg', (0, 0, .5, 1), ['solo-scr-apple'], w_frac=.7)
cut(U + '4f54c84f-image.jpg', (.5, 0, 1, 1), ['solo-scr-apple-back'], w_frac=.7)
cut(U + '1b4a41c7-image.webp', None, ['solo-cam-apple', 'subsolo-p10-apple'], h_frac=.62, w_frac=.72)
cut(U + '604900a9-image.webp', None, ['solo-bat-apple'], holes=True, h_frac=.62, w_frac=.66)
print('ok')
