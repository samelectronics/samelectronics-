// ONE energy system for every circuit on the site's section gutters.
// Owner (Nov, doc 4): "the circuits are messy when the light moves: many running at once and colliding instead of one smooth,
// cool, timed sequence; each is designed differently (faded, quick, flat colour, glow); I need the energy to pass through all of
// them with similar lengths and make-up, glowy and real, not cartoonish or outlined; constantly happening, with different
// timings; and on entry they must extend around the corners like real circuits, not just appear."
//
// How it works (and why it is also the cheap way): each gutter is one small canvas, no SVG and no CSS animation per trace
// (a measured Home page had ~200 separate pulse animations). One shared loop draws only the gutters that are on screen, at
// ~30 fps. Every pulse is the same comet (same speed, same tail, same glow); a gutter plays its traces in order, one after the
// other, so two pulses never meet on one trace; then it rests and repeats. Gutters start at different moments.
type Pt = [number, number];
export type EnergyTone = 'dark' | 'light' | 'yel';
export type GutterSpec = { host: HTMLElement; side: 1 | -1; W: number; H: number; paths: string[]; pads: [number, number, number][]; joints: [number, number][]; tone: EnergyTone; seed: number; bare?: boolean; serial?: boolean; clip?: Pt[] };

const SPEED = 230;        // px per second, the same for every pulse
const BSPEED = 440;       // hero pulses run like currents in a rush
const TAIL = 120;         // px, the same for every pulse
const DRAW = 520;         // px per second while a trace extends on entry
const TARGET = 3.3;       // hero scheduler: average pulses alive per side
const OVERLAP = 3.0;      // hero gutters: the next pulse starts when the previous one is ~40% along, so 2-3 are alive per side (4-6 on the hero), never on the same trace
const REST = 1.8;         // seconds of calm between two rounds in a gutter

const LOOK: Record<EnergyTone, { trace: string; core: string; glow: string; padFill: string; padStroke: string; node: string }> = {
  dark: { trace: 'rgba(247,192,50,.24)', core: '255,219,110', glow: '247,192,50', padFill: '#26282B', padStroke: '#F7C032', node: '#F7C032' },
  light: { trace: 'rgba(38,40,43,.22)', core: '255,214,96', glow: '247,192,50', padFill: '#F2F3F4', padStroke: '#E0A82A', node: '#E0A82A' },
  yel: { trace: 'rgba(38,40,43,.24)', core: '103,106,108', glow: '61,62,63', padFill: '#F7C032', padStroke: '#26282B', node: '#26282B' },
};

function parse(d: string): Pt[] {
  const t = d.match(/[MHVL]|-?\d+(\.\d+)?/g) || [], pts: Pt[] = []; let i = 0, x = 0, y = 0, c = '';
  while (i < t.length) {
    if (/[MHVL]/.test(t[i])) c = t[i++];
    if (c === 'M' || c === 'L') { x = +t[i++]; y = +t[i++]; pts.push([x, y]); }
    else if (c === 'H') { x = +t[i++]; pts.push([x, y]); }
    else if (c === 'V') { y = +t[i++]; pts.push([x, y]); }
    else i++;
  }
  return pts;
}

type Trace = { pts: Pt[]; cum: number[]; len: number };
function trace(d: string): Trace {
  const pts = parse(d), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] || 1 };
}
function at(tr: Trace, s: number): Pt {
  s = Math.max(0, Math.min(tr.len, s)); let i = 1; while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
  const a = tr.pts[i - 1], b = tr.pts[i], seg = (tr.cum[i] - tr.cum[i - 1]) || 1, k = (s - tr.cum[i - 1]) / seg;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

class Gutter {
  cv = document.createElement('canvas'); x: CanvasRenderingContext2D; trs: Trace[]; start: number[] = []; cycle = 0; dpr = Math.min(1.5, window.devicePixelRatio || 1);
  vis = false; t0 = -1; phase: number; done = false; cache: HTMLCanvasElement | null = null; drawTotal: number;
  constructor(public s: GutterSpec) {
    this.trs = s.paths.map(trace);
    // one after the other: the next trace starts when the previous pulse is more than half way along it
    const speed = s.bare ? BSPEED : SPEED;
    let t = 0;
    this.trs.forEach((tr, i) => {
      this.start.push(t);
      t += s.serial ? (tr.len + TAIL) / speed / (s.bare ? OVERLAP : 1) : (i < this.trs.length - 1 ? 0.55 : 1) * (tr.len + TAIL * 0.6) / SPEED + 0.25;
    });
    const end = Math.max(...this.trs.map((tr, i) => this.start[i] + (tr.len + TAIL) / speed)); this.cycle = end + (s.bare ? .25 : REST);
    if (s.bare && s.serial) { // hero scheduler: starts evenly spaced round one cycle, so a steady 2-3 pulses are alive per side (4-6 on the hero) and never two on one trace
      const dur = this.trs.map((tr) => (tr.len + TAIL) / speed), tot = dur.reduce((a, b) => a + b, 0), n = this.trs.length;
      this.cycle = Math.max(tot / TARGET, Math.max(...dur) * 1.05); this.start = this.trs.map((_, i) => (i * this.cycle) / n);
    }
    this.phase = ((s.seed * 2.713) % 1) * this.cycle; this.drawTotal = this.trs.reduce((a, tr) => a + tr.len, 0);
    this.cv.setAttribute('aria-hidden', 'true'); this.cv.style.cssText = `position:absolute;top:0;${s.side > 0 ? 'left' : 'right'}:0;width:${s.W}px;height:${Math.round(s.H)}px;pointer-events:none;z-index:0`;
    this.cv.width = Math.round(s.W * this.dpr); this.cv.height = Math.round(s.H * this.dpr); this.x = this.cv.getContext('2d')!; this.x.scale(this.dpr, this.dpr);
  }
  statics(ctx: CanvasRenderingContext2D, reveal: number[] | null) {
    const L = LOOK[this.s.tone]; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = L.trace; ctx.lineWidth = 2;
    this.trs.forEach((tr, i) => {
      const r = reveal ? Math.max(0, Math.min(tr.len, reveal[i])) : tr.len; if (r <= 0) return;
      ctx.beginPath(); const p0 = tr.pts[0]; ctx.moveTo(p0[0], p0[1]); for (let k = 1; k < tr.pts.length && tr.cum[k] <= r; k++) ctx.lineTo(tr.pts[k][0], tr.pts[k][1]);
      if (r < tr.len) { const e = at(tr, r); ctx.lineTo(e[0], e[1]); } ctx.stroke();
    });
    const full = (i: number) => !reveal || reveal[i] >= this.trs[i].len;
    ctx.lineWidth = 2; ctx.fillStyle = L.padFill; ctx.strokeStyle = L.padStroke;
    this.s.pads.forEach(([px, py, r]) => { // a pad appears when the trace that ends on it has arrived
      let ok = true; if (reveal) { ok = this.trs.some((tr, i) => full(i) && Math.hypot(tr.pts[tr.pts.length - 1][0] - px, tr.pts[tr.pts.length - 1][1] - py) < 3); }
      if (!ok) return; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = L.node; this.s.joints.forEach(([jx, jy]) => { ctx.beginPath(); ctx.arc(jx, jy, 3, 0, 7); ctx.fill(); });
  }
  wrap(d: number) { return this.s.bare && this.s.serial ? ((d % this.cycle) + this.cycle) % this.cycle : d; }
  alive(now: number) { const c = (now - this.t0 + this.phase) % this.cycle, sp = this.s.bare ? BSPEED : SPEED; return this.t0 < 0 ? 0 : this.trs.filter((tr, i) => { const h = this.wrap(c - this.start[i]) * sp; return h >= 0 && h <= tr.len + TAIL; }).length; }
  frame(now: number, still: boolean) {
    const x = this.x, L = LOOK[this.s.tone], bare = this.s.bare;
    const pulseCore = bare ? (this.s.tone === 'dark' ? '247,205,64' : '52,54,57') : L.core;
    x.clearRect(0, 0, this.s.W, this.s.H);
    if (this.t0 < 0) this.t0 = now;
    const el = now - this.t0, drawing = !still && !this.done && !this.s.bare;
    if (this.s.clip) { x.save(); x.beginPath(); this.s.clip.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.clip(); }
    if (drawing) { // extend around the corners, one trace after the other
      const rev = this.trs.map((tr, i) => (el - i * 0.22) * DRAW); this.statics(x, rev);
      if (rev.every((r, i) => r >= this.trs[i].len)) { this.done = true; this.cache = null; }
      // a bright head leads each extending trace
      this.trs.forEach((tr, i) => { if (rev[i] > 0 && rev[i] < tr.len) { const [hx, hy] = at(tr, rev[i]); const g = x.createRadialGradient(hx, hy, 0, hx, hy, 9); g.addColorStop(0, `rgba(${L.core},.95)`); g.addColorStop(1, `rgba(${L.glow},0)`); x.fillStyle = g; x.fillRect(hx - 9, hy - 9, 18, 18); } });
      if (this.s.clip) x.restore();
      return;
    }
    if (!this.cache && !this.s.bare) { const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; const cx = c.getContext('2d')!; cx.scale(this.dpr, this.dpr); this.statics(cx, null); this.cache = c; }
    if (this.cache) x.drawImage(this.cache, 0, 0, this.s.W, this.s.H);
    if (still) { if (this.s.clip) x.restore(); return; }
    const c = (el + this.phase) % this.cycle; x.lineCap = 'round';
    this.trs.forEach((tr, i) => {
      const head = this.wrap(c - this.start[i]) * (bare ? BSPEED : SPEED); if (head < 0 || head > tr.len + TAIL) return;
      const h = Math.min(head, tr.len);
      // comet: a soft wide copy and a thin hot core, both tapering to nothing along the tail
      for (let k = 0; k < 22; k++) {
        const s0 = h - k * (TAIL / 22), s1 = h - (k + 1) * (TAIL / 22); if (s1 > tr.len) continue; const a = at(tr, Math.max(0, s0)), b = at(tr, Math.max(0, s1)); if (s0 < 0) break;
        const f = 1 - k / 22, fade = head > tr.len ? Math.max(0, 1 - (head - tr.len) / TAIL) : 1; const al = f * f * fade;
        x.strokeStyle = `rgba(${L.glow},${(al * (bare ? 0.26 : 0.2)).toFixed(3)})`; x.lineWidth = (bare ? 8 : 7) * f + 1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
        x.strokeStyle = `rgba(${pulseCore},${(al * 0.95).toFixed(3)})`; x.lineWidth = (bare ? 2.6 : 2.4) * f + 0.4; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      }
      if (head <= tr.len) {
        const [hx, hy] = at(tr, h), radius = bare ? 13 : 12;
        const g = x.createRadialGradient(hx, hy, 0, hx, hy, radius);
        g.addColorStop(0, `rgba(${pulseCore},${bare ? .85 : .9})`);
        g.addColorStop(0.4, `rgba(${L.glow},${bare ? .22 : .35})`);
        g.addColorStop(1, `rgba(${L.glow},0)`);
        x.fillStyle = g;
        x.fillRect(hx - radius, hy - radius, radius * 2, radius * 2);
      } else { // the pulse has arrived: light the endpoint briefly
        const p = tr.pts[tr.pts.length - 1], k = Math.min(1, (head - tr.len) / (TAIL * 0.5)); if (k < 1) { const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], 16); g.addColorStop(0, `rgba(${pulseCore},${((bare ? 0.7 : 0.8) * (1 - k)).toFixed(3)})`); g.addColorStop(1, `rgba(${L.glow},0)`); x.fillStyle = g; x.fillRect(p[0] - 16, p[1] - 16, 32, 32); } }
    });
    if (this.s.clip) x.restore();
  }
}

const live = new Set<Gutter>(); let raf = 0, last = 0;
const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let io: IntersectionObserver | null = null; const byEl = new WeakMap<Element, Gutter>();
function loop(t: number) {
  raf = requestAnimationFrame(loop); if (t - last < 32) return; last = t;
  let any = false; live.forEach((g) => { if (g.vis) { any = true; g.frame(t / 1000, reduce()); } });
  if (!any && live.size === 0) { cancelAnimationFrame(raf); raf = 0; }
}
if (typeof window !== 'undefined') (window as unknown as { __sePulses?: () => number }).__sePulses = () => { let n = 0; live.forEach((g) => { if (g.vis && g.s.bare) n += g.alive(performance.now() / 1000); }); return n; };
export function registerGutter(s: GutterSpec) {
  if (typeof window === 'undefined') return () => {};
  const g = new Gutter(s); s.host.prepend(g.cv); byEl.set(g.cv, g); live.add(g);
  io = io || new IntersectionObserver((es) => es.forEach((e) => { const gg = byEl.get(e.target); if (gg) gg.vis = e.isIntersecting; }), { rootMargin: '60px 0px 60px 0px' });
  io.observe(g.cv); if (!raf) raf = requestAnimationFrame(loop);
  return () => { live.delete(g); io && io.unobserve(g.cv); g.cv.remove(); };
}
