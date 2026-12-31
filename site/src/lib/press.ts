// P15 (owner: "the bounce is nice but too fun, this is a professional, creative, modern, techy and bold website").
// Pressing a button closes a circuit: from the exact point that was pressed, two fine yellow sparks run round the button's
// edge, one each way, meet on the far side and go out. The button itself only sinks one pixel; nothing bounces.
// One small drawing per press, removed when it ends. No layout is read except once, at the press.
const NS = 'http://www.w3.org/2000/svg';
const PICK = 'button, [role="button"], a[class*="btn"], a[class*="cta"], a.sp-btn, a.wf-btn, a.dt, a.cx2-b, a.r36-k';
const SKIP = 'header, [role="tab"], [role="option"], [role="slider"], .no-fx, :disabled, [aria-disabled="true"], .staff, .sr';
let live: SVGSVGElement | null = null;

function run(b: HTMLElement, x: number, y: number) {
  const r = b.getBoundingClientRect();
  if (r.width < 40 || r.height < 26 || r.width > 620 || r.height > 130) return; // small round icons and whole cards keep the plain press
  const g = 2, m = 14, w = r.width + g * 2, h = r.height + g * 2;
  const rad = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0, r.height / 2) + g;
  live?.remove();
  const s = document.createElementNS(NS, 'svg'); live = s;
  s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', String(w + m * 2)); s.setAttribute('height', String(h + m * 2));
  s.style.cssText = `position:fixed;left:${r.left - g - m}px;top:${r.top - g - m}px;pointer-events:none;z-index:2147483000;overflow:visible;filter:drop-shadow(0 0 5px rgba(247,192,50,.75))`;
  const d = `M${m + rad} ${m}H${m + w - rad}A${rad} ${rad} 0 0 1 ${m + w} ${m + rad}V${m + h - rad}A${rad} ${rad} 0 0 1 ${m + w - rad} ${m + h}H${m + rad}A${rad} ${rad} 0 0 1 ${m} ${m + h - rad}V${m + rad}A${rad} ${rad} 0 0 1 ${m + rad} ${m}Z`;
  const mk = (len: number, wd: number, op: number) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#F7C032'); p.setAttribute('stroke-width', String(wd)); p.setAttribute('stroke-linecap', 'butt'); p.setAttribute('stroke-opacity', String(op)); p.setAttribute('stroke-dasharray', `${len} ${1 - len}`); s.appendChild(p); return p; };
  // where on the edge is the press? (48 samples are plenty for a button)
  document.body.appendChild(s);
  const probe = mk(1, 0, 0), L = probe.getTotalLength(), px = x - r.left + g + m, py = y - r.top + g + m; let at = 0, best = 1e9;
  for (let i = 0; i < 48; i++) { const q = probe.getPointAtLength((L * i) / 48), k = (q.x - px) ** 2 + (q.y - py) ** 2; if (k < best) { best = k; at = i / 48; } }
  probe.remove();
  // ten lengths on top of each other: the line is brightest at its head and melts away along the tail
  const N = 10, T = Array.from({ length: N }, (_, i): [number, number, number] => [0.19 * (1 - i / N) ** 1.5 + 0.004, 0.9 + (i / N) * 0.7, 0.05 + (i / N) ** 2 * 0.5]);
  const opt = { duration: 460, easing: 'cubic-bezier(.3,.1,.25,1)', fill: 'forwards' as const };
  T.forEach(([len, wd, op]) => {
    mk(len, wd, op).animate([{ strokeDashoffset: String(-(at - len)) }, { strokeDashoffset: String(-(at + 0.5 - len)) }], opt);
    mk(len, wd, op).animate([{ strokeDashoffset: String(-at) }, { strokeDashoffset: String(-(at - 0.5)) }], opt);
  });
  const end = s.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }], { duration: 560, fill: 'forwards' });
  end.onfinish = () => { s.remove(); if (live === s) live = null; };
  const watch = () => { if (!s.isConnected) return; if (!b.isConnected) { s.remove(); return; } requestAnimationFrame(watch); }; requestAnimationFrame(watch);
}

export function pressSparks() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let sx = 0, sy = 0;
  const down = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; };
  // on release, not on touch, so a swipe that starts on a button never sparks
  const click = (e: MouseEvent) => {
    const t = e.target as Element | null, b = t?.closest?.(PICK) as HTMLElement | null;
    if (!b || b.closest(SKIP) || location.pathname.startsWith('/staff')) return;
    const r = b.getBoundingClientRect(), key = !e.clientX && !e.clientY;
    run(b, key ? r.left + r.width / 2 : sx || e.clientX, key ? r.bottom : sy || e.clientY);
  };
  addEventListener('pointerdown', down, { capture: true, passive: true }); addEventListener('click', click, true);
  return () => { removeEventListener('pointerdown', down, true); removeEventListener('click', click, true); };
}
