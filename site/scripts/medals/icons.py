"""Emblems for the tokens: outline icons (lucide, ISC licence) → polylines. python3 icons.py <icons dir> <out.json>"""
import sys, json
from svgelements import SVG, Shape, Path
M = {
 'first-visit': 'door-open', 'visit-shop': 'shopping-bag', 'visit-repair': 'wrench', 'visit-wholesale': 'boxes', 'visit-worldwide': 'globe', 'visit-story': 'store',
 'visit-membership': 'credit-card', 'visit-brands': 'tags', 'visit-samsoom': 'bot', 'visit-contact': 'phone', 'explorer': 'compass', 'polyglot': 'languages',
 'teardown': 'layers', 'globe': 'plane', 'finder': 'id-card', 'fmp': 'scan-search', 'cart': 'shopping-cart', 'star': 'star', 'order': 'package-check', 'chat': 'message-circle-more',
 'booked': 'calendar-check', 'listquote': 'clipboard-list', 'contact': 'handshake', 'avatar': 'circle-user-round', 'card': 'nfc', 'company': 'building-2', 'device': 'smartphone',
 'lesson-shop': 'zap', 'lesson-bench': 'layout-dashboard', 'lesson-repair': 'hammer', 'lesson-trade': 'badge-percent', 'lesson-card': 'award', 'lesson-home': 'map', 'graduate': 'graduation-cap',
 'rank': 'crown',
}
out = {}
for k, f in M.items():
    L = []
    for e in SVG.parse(f'{sys.argv[1]}/{f}.svg').elements():
        if not isinstance(e, Shape): continue
        for sp in Path(e).as_subpaths():
            p = Path(sp); pts = []
            for s in p:
                n = type(s).__name__
                if n == 'Move' or s.start is None: continue
                c = 1 if n in ('Line', 'Close') else 14
                if n == 'Close' and abs(s.start - s.end) < 1e-3: continue
                for i in range(0 if not pts else 1, c + 1): q = s.point(i / c); pts.append([round(q.x - 12, 3), round(12 - q.y, 3)])
            if pts: L.append({'p': pts, 'c': abs(complex(*pts[0]) - complex(*pts[-1])) < .02})
    out[k] = L
json.dump(out, open(sys.argv[2], 'w'))
