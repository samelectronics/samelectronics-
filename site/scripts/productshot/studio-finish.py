"""PNG from studio.py -> the site's pictures. python3 -I studio-finish.py <png dir> <out dir> [id,id...]
The floor shadow fades out before the frame's edge; three sizes, like render-pose.mjs."""
import sys, os, glob, numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; ids = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted(os.path.basename(p)[:-4] for p in glob.glob(SRC + '/*.png'))
def one(i):
    a = np.asarray(Image.open(f'{SRC}/{i}.png').convert('RGBA'), dtype='f4').copy(); h, w = a.shape[:2]
    x = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]; y = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]; e = np.clip(np.minimum(x, y) / (w * .16), 0, 1); e = e * e * (3 - 2 * e)
    sh = (a[..., 3] < 225) & (a[..., :3].max(-1) < 24); al = a[..., 3]; al[sh] = (np.clip(al - 5, 0, 255) * e * .92)[sh]      # only the shadow; the part itself is untouched
    if i.startswith('film-'): f = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * .17), 0, 1); a[..., 3] *= (f * f * (3 - 2 * f))[None, :]      # the screen that slides out glides away softly, never cut by the frame
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    for s in (240, 480, 960): (im if s == w else im.resize((s, round(s * h / w)), Image.LANCZOS)).save(f'{OUT}/{i}-{s}.webp', quality=82, alpha_quality=96, method=4)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as P
    with P(3) as x: list(x.map(one, ids))
    print(len(ids), 'finished')
