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
export type GutterSpec = { host: HTMLElement; side: 1 | -1; W: number; H: number; paths: string[]; pads: [number, number, number][]; joints: [number, number][]; tone: EnergyTone; seed: number; bare?: boolean; serial?: boolean; clip?: Pt[]; scrolly?: boolean };

const SPEED = 160;        // px per second (owner R20 #2: was 230; "lightning speed", now smooth and gentle)
const TAIL = 150;         // px, the same for every pulse
const DRAW = 520;         // px per second while a trace extends on entry
const REST = 0.7;         // seconds of calm between two rounds in a gutter

// Final Home pass (owner: "the Live Board circuits are the reference"): the same recipe everywhere. A thin, clearly visible trace; solid
// lit pads with a translucent halo ring and a soft glow (no dark centres); a bright moving point with soft light trailing behind it.
// Yellow circuits on graphite and on light use the site yellow; circuits on yellow sections use the matching graphite.
const LOOK: Record<EnergyTone, { trace: string; core: string; glow: string; padFill: string; padStroke: string; node: string; halo: string }> = {
  dark: { trace: 'rgba(247,192,50,.36)', core: '255,226,130', glow: '247,192,50', padFill: '#F7C032', padStroke: 'rgba(247,192,50,.3)', node: '#F7C032', halo: '247,192,50' },
  light: { trace: 'rgba(38,40,43,.26)', core: '236,174,30', glow: '247,192,50', padFill: '#F2B722', padStroke: 'rgba(224,168,42,.34)', node: '#E0A82A', halo: '224,168,42' },
  // owner (HH p.2, CC p.3): on the yellow slab the current is LIGHT, not a grey smudge: a thin graphite core (so it reads on
  // yellow) inside a soft pale-yellow glow; pads glow pale yellow instead of casting a dark blur
  // owner R18 #3: "the graphite lines are white now?? I asked them graphite": on yellow the current is graphite with a graphite glow
  yel: { trace: 'rgba(38,40,43,.34)', core: '38,40,43', glow: '38,40,43', padFill: '#26282B', padStroke: 'rgba(38,40,43,.3)', node: '#26282B', halo: '38,40,43' },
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


/** like at(), but a distance before the start or after the end continues straight along the first / last segment */
function ext(tr: Trace, s: number): Pt {
  if (s >= 0 && s <= tr.len) return at(tr, s);
  const n = tr.pts.length, [a, b] = s < 0 ? [tr.pts[0], tr.pts[1] || tr.pts[0]] : [tr.pts[n - 2] || tr.pts[n - 1], tr.pts[n - 1]];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, base = s < 0 ? a : b, o = s < 0 ? s : s - tr.len;
  return [base[0] + ux * o, base[1] + uy * o];
}
/** the corner points of the trace between two distances, so one stroke can follow the bends */
function visible(tr: Trace, s0: number, s1: number): Pt[] {
  const out: Pt[] = [at(tr, s0)]; for (let k = 1; k < tr.pts.length - 1; k++) if (tr.cum[k] > s0 && tr.cum[k] < s1) out.push(tr.pts[k]); out.push(at(tr, s1)); return out;
}

class Gutter {
  cv = document.createElement('canvas'); x: CanvasRenderingContext2D; trs: Trace[]; start: number[] = []; cycle = 0; dpr = Math.min(1.5, window.devicePixelRatio || 1);
  vis = false; t0 = -1; phase: number; done = false; cache: HTMLCanvasElement | null = null; drawTotal: number;
  // owner R18 #3: every trace runs its own endless laps, each lap a new random speed and a near-zero pause
  laps: { t: number; sp: number; tail: number; k: number }[] = []; sx = 0; sy0: number | null = null;
  constructor(public s: GutterSpec) {
    this.trs = s.paths.map(trace);
    // one after the other: the next trace starts when the previous pulse is more than half way along it
    const speed = s.bare ? SPEED * 0.8 : SPEED;
    let t = 0;
    this.trs.forEach((tr, i) => {
      this.start.push(t);
      t += s.serial ? (tr.len + TAIL) / speed : (i < this.trs.length - 1 ? 0.55 : 1) * (tr.len + TAIL * 0.6) / SPEED + 0.25;
    });
    const end = Math.max(...this.trs.map((tr, i) => this.start[i] + (tr.len + TAIL) / speed)); this.cycle = end + (s.bare ? .25 : REST);
    this.phase = ((s.seed * 2.713) % 1) * this.cycle; this.drawTotal = this.trs.reduce((a, tr) => a + tr.len, 0);
    this.cv.setAttribute('aria-hidden', 'true'); this.cv.className = 'se-gut'; /* R33: the class the section code checks before adding gutters (without it the story got its gutters 6 times) */ this.cv.style.cssText = `position:absolute;top:0;${s.side > 0 ? 'left' : 'right'}:0;width:${s.W}px;height:${Math.round(s.H)}px;pointer-events:none;z-index:0`;
    this.cv.width = Math.round(s.W * this.dpr); this.cv.height = Math.round(s.H * this.dpr); this.x = this.cv.getContext('2d')!; this.x.scale(this.dpr, this.dpr);
  }
  statics(ctx: CanvasRenderingContext2D, reveal: number[] | null) {
    const L = LOOK[this.s.tone]; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = L.trace; ctx.lineWidth = 1.5;
    this.trs.forEach((tr, i) => {
      const r = reveal ? Math.max(0, Math.min(tr.len, reveal[i])) : tr.len; if (r <= 0) return;
      ctx.beginPath(); const p0 = tr.pts[0]; ctx.moveTo(p0[0], p0[1]); for (let k = 1; k < tr.pts.length && tr.cum[k] <= r; k++) ctx.lineTo(tr.pts[k][0], tr.pts[k][1]);
      if (r < tr.len) { const e = at(tr, r); ctx.lineTo(e[0], e[1]); } ctx.stroke();
    });
    const full = (i: number) => !reveal || reveal[i] >= this.trs[i].len;
    ctx.fillStyle = L.padFill; ctx.strokeStyle = L.padStroke;
    this.s.pads.forEach(([px, py, r]) => { // a pad appears when the trace that ends on it has arrived; solid and lit with a halo ring, as on the Live Board
      let ok = true; if (reveal) { ok = this.trs.some((tr, i) => full(i) && Math.hypot(tr.pts[tr.pts.length - 1][0] - px, tr.pts[tr.pts.length - 1][1] - py) < 3); }
      if (!ok) return; const rr = Math.max(2.6, r * 0.72);
      if (this.s.tone === 'light') { /* R36 H7 (owner: "circuit glows on Deals look cartoonish"): on light sections a pad is a crisp
        graphite ring with a small yellow core, no blurred halo, like the hero board */ ctx.save(); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(38,40,43,.45)'; ctx.fillStyle = '#F2F3F5'; ctx.beginPath(); ctx.arc(px, py, rr + 0.8, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F7C032'; ctx.beginPath(); ctx.arc(px, py, Math.max(1.4, rr * 0.5), 0, 7); ctx.fill(); ctx.restore(); return; }
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(px, py, rr, 0, 7); ctx.stroke();
      ctx.save(); ctx.shadowColor = `rgba(${L.halo},.75)`; ctx.shadowBlur = 7; ctx.beginPath(); ctx.arc(px, py, rr, 0, 7); ctx.fill(); ctx.restore(); });
    if (this.s.tone === 'light') { ctx.fillStyle = 'rgba(38,40,43,.5)'; this.s.joints.forEach(([jx, jy]) => { ctx.beginPath(); ctx.arc(jx, jy, 1.8, 0, 7); ctx.fill(); }); return; }
    ctx.fillStyle = L.node; this.s.joints.forEach(([jx, jy]) => { ctx.save(); ctx.shadowColor = `rgba(${L.halo},.7)`; ctx.shadowBlur = 5; ctx.beginPath(); ctx.arc(jx, jy, 2.8, 0, 7); ctx.fill(); ctx.restore(); });
  }
  /* R36 H4 (owner: "make the circuits move as you scroll, so it feels like you're moving while the timeline stays put — the
     circuits themselves, not their glow"): on the story the whole circuit picture is drawn to a buffer and laid twice, one
     under the other, shifted by the scroll, so traces slide in from below, bend and run off the top as you scroll. */
  buf: HTMLCanvasElement | null = null; bx: CanvasRenderingContext2D | null = null; vx: CanvasRenderingContext2D | null = null;
  frame(now: number, still: boolean) {
    if (!this.s.scrolly) return this.frameIn(now, still);
    if (!this.buf) { this.buf = document.createElement('canvas'); this.buf.width = this.cv.width; this.buf.height = this.cv.height; this.bx = this.buf.getContext('2d')!; this.bx.scale(this.dpr, this.dpr); this.vx = this.x; }
    this.x = this.bx!; try { this.frameIn(now, still); } finally { this.x = this.vx!; }
    const H = this.s.H, off = still ? 0 : ((window.scrollY * 0.55) % H + H) % H, v = this.x;
    v.clearRect(0, 0, this.s.W, H); v.drawImage(this.buf, 0, -off, this.s.W, H); v.drawImage(this.buf, 0, H - off, this.s.W, H);
  }
  frameIn(now: number, still: boolean) {
    const x = this.x, L = LOOK[this.s.tone], bare = this.s.bare;
    const pulseCore = bare ? (this.s.tone === 'dark' ? '247,205,64' : '52,54,57') : L.core;
    x.clearRect(0, 0, this.s.W, this.s.H);
    if (this.t0 < 0) this.t0 = now;
    if (this.s.scrolly) { const y = window.scrollY; if (this.sy0 !== null) this.sx += Math.min(400, Math.abs(y - this.sy0)) * 0.0035; this.sy0 = y; } /* R33 G23: scrolling pushes the pulses along (always forward), so the circuits move with you */
    const el = now - this.t0 + this.sx, drawing = !still && !this.done && !this.s.bare;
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
    x.lineCap = 'round'; x.lineJoin = 'round';
    const spd = bare ? SPEED * 0.8 : SPEED;
    const glowy = this.s.tone !== 'yel';
    this.trs.forEach((tr, i) => {
      // owner R18 #3 ("so robotic, 3 go at once then stop … all go randomly, continuously, no circuit empty for a pause,
      // different speeds"): each trace keeps its own lap; when a pulse leaves, the next one starts almost at once at a new
      // random speed (0.45x–1.7x), with its own tail and brightness. The first lap starts part-way so nothing is in step.
      let L0 = this.laps[i];
      const roll = (t: number) => { const sp = spd * (0.75 + Math.random() * 0.5); /* owner R20 #2: calm laps (was 0.45x–1.7x, some ran like lightning) */ return { t, sp, tail: TAIL * (0.7 + Math.random() * 0.8), k: 0.6 + Math.random() * 0.4 }; };
      if (!L0) { L0 = roll(el); const span = (tr.len + L0.tail) / L0.sp; L0.t = el - Math.random() * span; this.laps[i] = L0; }
      let head = (el - L0.t) * L0.sp;
      if (head > tr.len + L0.tail) { L0 = roll(el + (bare ? 0.2 + Math.random() * 1.4 : Math.random() * 0.18)); this.laps[i] = L0; head = (el - L0.t) * L0.sp; } /* R33 G13: on the hero board every trace, yellow AND graphite, waits a random beat before its next pulse, so neither side runs in step */
      if (head < 0) return;
      const sp = L0.sp, tail = L0.tail, kI = L0.k, soft = sp < spd * 0.8 ? 1.25 : 1;
      const h = Math.min(head, tr.len), fade = head > tr.len ? Math.max(0, 1 - (head - tr.len) / tail) : 1;
      const from = ext(tr, head - tail), to = ext(tr, head), pts = visible(tr, Math.max(0, head - tail), h);
      if (glowy) x.globalCompositeOperation = 'lighter'; // light adds up like real light: a glow, not a flat colour
      if (pts.length > 1 && fade > 0) {
        const grad = (rgb: string, k: number) => { const g = x.createLinearGradient(from[0], from[1], to[0], to[1]); [[0, 0], [.3, .05], [.55, .2], [.8, .55], [1, 1]].forEach(([o, al]) => g.addColorStop(o, `rgba(${rgb},${(al * k * fade * kI).toFixed(3)})`)); return g; };
        const line = (st: CanvasGradient, w: number) => { x.strokeStyle = st; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) x.lineTo(pts[k][0], pts[k][1]); x.stroke(); };
        /* R33 G20 (owner: "the circuits in What we offer are much more cartoonish and 3D like, not the same as the hero"): on the
           light sections the 10 px halo + 5.5 px band made a fat glowing tube on white; there the pulse is now as tight as the hero's */
        const lite = this.s.tone === 'light';
        line(grad(L.glow, lite ? .07 : bare ? .1 : .14), (lite ? 5 : bare ? 8 : 10) * soft); // wide soft halo
        line(grad(L.glow, lite ? .2 : bare ? .24 : .3), (lite ? 2.8 : bare ? 4.5 : 5.5) * soft);
        line(grad(pulseCore, .95), 1.5);                    // thin hot core: never thicker than the 1.5px trace (owner, HH p.2)
      }
      if (head <= tr.len) {
        const [hx, hy] = at(tr, h), radius = (this.s.tone === 'light' ? 7 : bare ? 8 : 12) * soft;
        const g = x.createRadialGradient(hx, hy, 0, hx, hy, radius);
        g.addColorStop(0, `rgba(${pulseCore},1)`);
        g.addColorStop(0.35, `rgba(${L.glow},${bare ? .34 : .5})`);
        g.addColorStop(1, `rgba(${L.glow},0)`);
        x.fillStyle = g;
        x.fillRect(hx - radius, hy - radius, radius * 2, radius * 2);
      } else { // the pulse has arrived: the endpoint swells with a soft light that eases out (no ring, no stacked layers)
        const p = tr.pts[tr.pts.length - 1], k = Math.min(1, (head - tr.len) / (tail * 0.8));
        if (k < 1) { const pad = this.s.pads.find((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3), r0 = pad ? pad[2] : 4, a = (1 - k) * (1 - k), R = r0 + 12;
          const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
          g.addColorStop(0, `rgba(${pulseCore},${(0.55 * a).toFixed(3)})`); g.addColorStop(0.35, `rgba(${L.glow},${(0.32 * a).toFixed(3)})`); g.addColorStop(1, `rgba(${L.glow},0)`);
          x.fillStyle = g; x.fillRect(p[0] - R, p[1] - R, R * 2, R * 2); } }
      x.globalCompositeOperation = 'source-over';
    });
    if (this.s.clip) x.restore();
  }
}

const live = new Set<Gutter>(); let raf = 0, last = 0;
const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let io: IntersectionObserver | null = null; const byEl = new WeakMap<Element, Gutter>();
function loop(t: number) {
  raf = requestAnimationFrame(loop); if (t - last < 32 || (window as unknown as { __seFast?: boolean }).__seFast) return; last = t;
  let any = false; live.forEach((g) => { if (g.vis) { any = true; g.frame(t / 1000, reduce()); } });
  if (!any && live.size === 0) { cancelAnimationFrame(raf); raf = 0; }
}
export function registerGutter(s: GutterSpec) {
  if (typeof window === 'undefined') return () => {};
  const g = new Gutter(s); s.host.prepend(g.cv); byEl.set(g.cv, g); live.add(g);
  io = io || new IntersectionObserver((es) => es.forEach((e) => { const gg = byEl.get(e.target); if (gg) gg.vis = e.isIntersecting; }), { rootMargin: '60px 0px 60px 0px' });
  io.observe(g.cv); if (!raf) raf = requestAnimationFrame(loop);
  return () => { live.delete(g); io && io.unobserve(g.cv); g.cv.remove(); };
}
