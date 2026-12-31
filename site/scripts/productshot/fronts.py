"""R24 (owner: "ultra real parts for each brand", screens too): each brand's screen from the real photo of its newest phone
(scripts/productshot/latest.json). The photos show the back on the left and the front, whole, on the right; the front's
display (wallpaper, punch hole / island / pill, its own bezel) is cut out inside the frame and written to
public/assets/fronts/<brand>.webp, which pose.html lays on the screen panel.   cd site && python3 -I scripts/productshot/fronts.py"""
import json, os
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = json.load(open(os.path.join(ROOT, 'scripts/productshot/latest.json')))
os.makedirs(os.path.join(ROOT, 'public/assets/fronts'), exist_ok=True)
for b, d in L.items():
    id = d.get('phone')
    if not id: continue
    im = np.array(Image.open(os.path.join(ROOT, 'public/assets/models2x', id + '.webp')).convert('RGBA')); a = im[..., 3] > 40
    H, W = a.shape; xs = np.where(a.sum(0) > 2)[0]; x0, x1 = xs.min(), xs.max()
    g = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2GRAY).astype(float); sx = np.abs(cv2.Sobel(g, cv2.CV_64F, 1, 0, ksize=3)) * a
    lo, hi = int(x0 + (x1 - x0) * 0.3), int(x0 + (x1 - x0) * 0.75); e = lo + int(np.argmax(sx.sum(0)[lo:hi]))
    fr = im[:, e:x1 + 1]; ys = np.where(fr[..., 3].max(1) > 40)[0]; fr = fr[ys.min():ys.max() + 1]
    h, w = fr.shape[:2]
    # the display: the frame is a thin, even band on every phone, so a fixed inset (3.2% of the width on each side) lands just
    # inside it, keeping the panel's own black border, its cut-out and the wallpaper; edge-walking misread wallpapers with dark
    # edges (Huawei, Redmi, Tecno, Realme)
    k = max(3, round(w * 0.032)); disp = fr[k:h - k, k:w - k, :3]
    # the photos are small (about 200 px wide): enlarge 3x with a gentle unsharp mask so the 960 px render stays crisp
    disp = cv2.resize(disp, (disp.shape[1] * 3, disp.shape[0] * 3), interpolation=cv2.INTER_LANCZOS4)
    bl = cv2.GaussianBlur(disp, (0, 0), 2.2); disp = cv2.addWeighted(disp, 1.45, bl, -0.45, 0)
    Image.fromarray(disp).save(os.path.join(ROOT, 'public/assets/fronts', b + '.webp'), quality=92)
    print(b, id, 'front', w, h, 'display', disp.shape[1], disp.shape[0], round(disp.shape[1] / disp.shape[0], 3))
