// @ts-nocheck
/* eslint-disable */
// The team, "Staff Badges" (Issue 11, 13 Oct 2026). Styles in src/styles/team.css.
// Five PVC badges hang from a brushed rail on lanyards. Each is a damped pendulum (angle in degrees) plus a lanyard
// stretch spring for the drop-in. Idle forcing keeps each one swaying a little differently; the mouse nudges them
// away; a click swings a badge up and flips it. An order ticket rides the rail and lights the badges in order.
import React from 'react';
import { DCLogic } from '@/dc/runtime';
import { onReplay } from '@/components/perf/SectionFX';

export const ROLES = [
  { code: 'T01', role: 'Branch Manager', name: 'Abdalrazak', mono: 'AB', bio: 'Helps you find the exact part and grade, in person.', help: ['Finding the right part for your model', 'Choosing between grades', 'Checking stock on the spot'] },
  { code: 'T02', role: 'Operations & Sales Manager', name: 'Mansour', mono: 'MA', bio: 'Receives, sorts and prepares every part before it reaches you.', help: ['Order status and preparation', 'Bulk orders and packing', 'Incoming stock and arrivals'] },
  { code: 'T03', role: 'Technical Manager', name: 'Sarwar', mono: 'SA', bio: 'Repairs, tests and certifies every device on our bench.', help: ['Repair questions and timing', 'Testing and quality checks', 'Warranty on repaired parts'] },
  { code: 'T04', role: 'Finance Manager', name: 'Ameer Deen', mono: 'AD', bio: 'Handles invoices, payments and trade accounts.', help: ['Invoices and receipts', 'Payment options', 'Trade account questions'] },
  { code: 'T05', role: 'Founder & Managing Director', mono: 'TA', founder: true, bio: '', help: ['Partnerships and distribution', 'Large trade agreements', 'Feedback on our service'] },
];
const K = 9, C = .85, /* R15 (owner: "they keep swinging like robots instead of settling down on their own, like a real card on a lanyard"): a real pendulum rhythm (~2 s) that loses its swing in a few seconds */ /* R10 (owner: "weightless, like wind, never freezing"): lighter, floatier swing */ /* owner (15 Nov): they keep swinging and settle slowly, like real lanyards */ G = 2600, KY = 900, CY = 26; // pendulum (1/s²), damping, gravity and lanyard stretch (px)
// owner (16 Nov): every pass is a different order (number, customer, parts, destination), not the same short slip
const ORDERS = [
  ['#1294', 'REPAIR SHOP', 'A54 OLED SCREEN', 'x3', 'DEIRA'], ['#1301', 'TRADER', 'IP13 BATTERY', 'x20', 'BAGHDAD'], ['#1307', 'WALK-IN', 'S23 BACK GLASS', 'x1', 'COUNTER'],
  ['#1315', 'EXPORTER', 'MIXED PALLET', '1 PLT', 'LAGOS'], ['#1322', 'REPAIR SHOP', 'PIXEL 7 CAMERA', 'x2', 'SHARJAH'], ['#1330', 'ONLINE', 'NOTE 12 FLEX', 'x5', 'MADRID'],
];
const CYCLE = 12, STOP = 0.42, MOVE = 0.26; // the order ticket: every 12s, a short stop at each badge

class Component extends DCLogic {
  secRef = React.createRef();
  state = { seen: false, flip: -1 };
  componentDidMount() {
    this.offRp = onReplay(() => this.secRef.current, () => { this.b.forEach((b) => { b.th = 0; b.w = 0; b.y = -720; b.vy = 0; b.dropAt = Infinity; b.landed = false; b.pth = null; }); this.t0 = null; this._g = null; this.setState({ seen: false, flip: -1 }); }); // 14 Oct · H-G2: replay from the start
    this.b = ROLES.map((_, i) => ({ th: 0, w: 0, y: -720, vy: 0, dropAt: Infinity, ph: i * 1.7 + 0.4, om: 2.3 + i * 0.17, amp: 9 + (i % 3) * 2.5 }));
    this.mx = null; this.alive = true; this.t = 0; let last = performance.now();
    /* owner (16 Nov): the cards sometimes froze: a tall section never reached 20% visible, so it never woke up. Now any part on screen keeps it moving, and the drop starts once a quarter of the screen is the team. */
    this.io = new IntersectionObserver(([e]) => { const was = this.vis; this.vis = e.isIntersecting; if (!was && this.vis && this.state.seen) this.b.forEach((b, i) => { b.w += (i % 2 ? -1 : 1) * (8 + i); }); /* R10: every time they come back into view, a gust */ if (e.isIntersecting && !this.state.seen && e.intersectionRect.height > innerHeight * 0.08) this.start(); /* owner (17 Nov): they come in as soon as the team shows */ }, { threshold: Array.from({ length: 11 }, (_, i) => i / 10) });
    setTimeout(() => this.secRef.current && this.io.observe(this.secRef.current), 50);
    const loop = (now) => { if (!this.alive) return; const dt = Math.min(0.25, (now - last) / 1000); last = now; if (this.vis && !document.hidden) { /* R14 (owner: 'still freezing'): on a busy page frames come slowly and the old 33 ms cap slowed time itself, so the swing crawled and looked frozen. Real time now, in small steps */ const n = Math.ceil(dt / 0.016); for (let k = 0; k < n; k++) { this.t += dt / n; this.step(dt / n); } this.paint(); } this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
    this.onLang = () => this.forceUpdate(); window.addEventListener('se:lang', this.onLang);
    this.onResize = () => { this._room = 0; this.measure(); }; window.addEventListener('resize', this.onResize); setTimeout(() => this.measure(), 120);
    window.seTeam = (t, flip) => { if (!this.state.seen) this.start(); this.b.forEach((b) => { b.y = 0; b.vy = 0; b.th = 0; b.w = 0; b.dropAt = -1; }); this.t0 = this.t - t; if (flip != null) this.setState({ flip }); this.paint(); };
  }
  componentWillUnmount() { this.offRp && this.offRp(); this.alive = false; cancelAnimationFrame(this.raf); this.io && this.io.disconnect(); window.removeEventListener('se:lang', this.onLang); window.removeEventListener('resize', this.onResize); }
  start() { this.setState({ seen: true }); this.b.forEach((b, i) => { b.dropAt = this.t + 0.05 + i * 0.09; b.w += (i % 2 ? -1 : 1) * 12; }); this.t0 = this.t; /* R10: a gust sweeps through when they come into view */ }
  step(dt) {
    const t = this.t, R = this.secRef.current;
    this.b.forEach((b, i) => {
      if (t < b.dropAt) return;
      // lanyard: free fall while slack, a stiff damped spring once it is stretched
      const ay = G - (b.y > 0 ? KY * b.y + CY * b.vy : 0); b.vy += ay * dt; b.y += b.vy * dt;
      if (!b.landed && b.y > 0) { b.landed = true; b.w += (i % 2 ? -1 : 1) * 14; } // lands with a swing
      // pendulum: idle forcing (each its own rhythm) + the mouse nudging it away
      // idle: a soft breeze, each its own rhythm, plus rare random gusts
      // owner (16 Nov): ONE gentle wind for all of them: a slow breeze that travels across the rail (each badge a little
      // later than its neighbour), about 3 degrees, breathing stronger and softer over ~20 s; no random kicks
      const gust = 0.75 + 0.25 * Math.sin(t * 0.31) + 0.15 * Math.sin(t * 0.083 + 1.3);
      let F = 1.6 * gust * Math.sin(0.9 * t - i * 0.7) /* only a faint breath of air at rest; pushes and the drop make the real swings */; /* R11 (owner: 'they move a bit then freeze'): the wind pushed them past the soft limit, where they sat pinned for seconds; it was also near their own rhythm (resonance). Now a free swing of ~6–8°, never pinned */ /* owner (17 Nov): always moving, like wind, a little livelier */ /* owner (16 Nov): they barely moved, as if screwed in: a real swing now */
      // owner (15 Nov): the mouse BRUSHES them: a passing pointer gives a push in its direction (by its speed), then they
      // swing freely and settle by themselves. A resting pointer does nothing (they never get stuck pushed aside).
      // R42: one push per pass, as the pointer goes by the strap (it used to add up on every frame, so a quick sweep threw them)
      if (this.mx != null && this.cx) { const side = this.mx > this.cx[i] ? 1 : -1; if (b.side && side !== b.side && Math.abs(this.my - 300) < 380) { const v = this.mvx || 0; b.push = Math.sign(-v || -side) * Math.min(26, 8 + Math.abs(v) * 0.4); } b.side = side; } else b.side = 0;
      // R42 (owner: "as smooth as liquid"): a push is poured into the swing over a few frames instead of hitting it in one
      if (b.push) { const k = 1 - Math.exp(-dt * 7), d = b.push * k; b.push -= d; b.w += d; if (Math.abs(b.push) < 0.05) b.push = 0; }
      const sdt = Math.min(dt, 0.034); /* Item 16: a late frame never makes a visible jump; time just slows a touch */ b.w += (-K * b.th - C * b.w + F) * sdt; b.th += b.w * sdt; /* owner (end of home p.18: 'they move like old games, right then suddenly boom left, smooth as liquid'): a fast pointer sweep piled up impulses, so the badge whipped through 24° in 50 ms. Swing speed and angle are now capped like a real card on a cord, and the wind is blended in, so it flows. */ // R42: no hard walls (they made the kink): the air resists more the faster and the wider it swings
      b.w -= b.w * (Math.abs(b.w) * 0.035 + Math.pow(b.th / 16, 4) * 2.4) * sdt; b.w = Math.max(-120, Math.min(120, b.w));
      // R42: the card hangs from the clip by itself: it lags behind the strap and swings through a moment later, like a real one
      b.q = b.q || 0; b.qw = b.qw || 0; b.qw += (-34 * (b.q - b.th) - 5.2 * (b.qw - b.w * 0.35)) * sdt; b.q += b.qw * sdt;
    });
    // R42: neighbours touch softly instead of sliding over each other
    for (let i = 0; i < this.b.length - 1; i++) { const l = this.b[i], r = this.b[i + 1], ov = (r.th + ((r.q || 0) - r.th) * 0.6) - (l.th + ((l.q || 0) - l.th) * 0.6) - 4.5; if (ov > 0) { const k = Math.min(dt, 0.034) * 150 * ov; l.w += k; r.w -= k; } }
    this.mvx = (this.mvx || 0) * Math.pow(0.0005, dt); // the brush fades within a fraction of a second
  }
  paint() {
    const R = this.secRef.current; if (!R) return;
    if (!this._g) { this._g = [...R.querySelectorAll('.tm-swing')]; this._h = [...R.querySelectorAll('[data-holo]')]; this._c = [...R.querySelectorAll('.tm-card')]; this._bg = this._g.map((g) => g.querySelector('.tm-badge')); this._ln = this._g.map((g) => g.querySelector('.tm-lan')); }
    // badges only (.tm-swing): the side circuits carry data-g too, and when one loaded first the founder's badge was left hanging out of sight
    if (this._g.length !== this.b.length || this._g.some((g) => !g.isConnected)) { this._g = null; this.b.forEach((b) => { b.pth = null; }); return; }
    this.b.forEach((b, i) => { const g = this._g[i], h = this._h[i]; if (!g) return; const y = this.t < b.dropAt ? -720 : b.y;
      const rel = 4 * Math.tanh(((b.q || 0) - b.th) / 4);
      if (b.pth != null && Math.abs(b.th - b.pth) < 0.004 && Math.abs(y - b.py) < 0.05 && Math.abs(rel - (b.pr || 0)) < 0.004) return; b.pr = rel; /* owner (17 Nov): repaint every real change, so the swing never looks frozen at its slow ends */ b.pth = b.th; b.py = y; // sub-pixel changes are skipped (fewer repaints at idle)
      // R10: never swing into a neighbour (laptops have less room between badges): the drawn angle is limited by the free gap
      const room = this._room || (this._room = (() => { const sl = R.querySelector('.tm-slot'), cd = R.querySelector('.tm-card'); if (!sl || !cd) return 6; const gap = Math.max(4, sl.getBoundingClientRect().width - cd.getBoundingClientRect().width); return Math.max(12, Math.min(18, Math.atan(gap / 2 / 300) * 180 / Math.PI * 2)); /* R11 (owner): they swing visibly */ })());
      const th = room * Math.tanh(b.th / room); /* soft limit: never a hard stop that looks stuck */
      g.style.transform = 'translateY(' + y.toFixed(2) + 'px) rotate(' + th.toFixed(3) + 'deg)'; const bg = this._bg && this._bg[i], ln = this._ln && this._ln[i]; if (bg) bg.style.transform = 'rotate(' + rel.toFixed(3) + 'deg)'; if (ln) ln.style.transform = 'skewX(' + (-rel * 0.5).toFixed(3) + 'deg)';
      if (h) h.style.transform = 'translateX(' + (b.th * 9 + Math.sin(this.t * 0.7 + i) * 8).toFixed(1) + '%)'; });
    // owner R22 (official titles): Sales Manager → Operations & Logistics Manager → Technical Manager → Finance Manager → Founder & Managing Director
    const tk = this.q('ticket'); if (!tk || !this.cx) return;
    const tc = this.t0 == null ? -1 : (this.t - this.t0 - 1.8) % CYCLE, legs = ROLES.length, dur = legs * (MOVE + STOP) + MOVE + 0.2;
    let x = -120, lit = -1, op = 0;
    if (tc >= 0 && tc < dur) { op = 1; const k = Math.floor(tc / (MOVE + STOP)), f = tc - k * (MOVE + STOP);
      if (k >= legs) { x = this.cx[legs - 1] + ((tc - legs * (MOVE + STOP)) / (MOVE + 0.2)) * 260; op = 1 - (tc - legs * (MOVE + STOP)) / (MOVE + 0.2); }
      else { const from = k === 0 ? this.cx[0] - 200 : this.cx[k - 1], to = this.cx[k], m = Math.min(1, f / MOVE), e = m < 0.5 ? 2 * m * m : 1 - Math.pow(-2 * m + 2, 2) / 2; x = from + (to - from) * e; if (f >= MOVE) lit = k; } }
    const oi = this.t0 == null ? 0 : Math.floor(Math.max(0, this.t - this.t0 - 1.8) / CYCLE) % ORDERS.length; if (oi !== this._oi) { this._oi = oi; const o = ORDERS[oi]; ['no', 'who', 'item', 'qty', 'to'].forEach((k, j) => { const el = tk.querySelector('[data-o="' + k + '"]'); if (el) el.textContent = (typeof window !== 'undefined' && window.seI18n ? window.seI18n.t(o[j]) : o[j]); }); }
    tk.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; tk.style.opacity = op.toFixed(2);
    this._c.forEach((c, i) => { const on = i === lit; if (c.classList.contains('lit') !== on) c.classList.toggle('lit', on); });
  }
  q(k) { const R = this.secRef.current; return R ? R.querySelector('[data-s="' + k + '"]') : null; }
  measure() { const R = this.secRef.current; if (!R) return; const st = R.querySelector('.tm-stage'); if (!st) return; const sr = st.getBoundingClientRect();
    this.cx = [...R.querySelectorAll('.tm-swing')].map((g) => { const r = g.parentElement.getBoundingClientRect(); return r.left + r.width / 2 - sr.left; }); this.sl = sr.left; this.st = sr.top; }
  // R36 speed (owner: "dragging the scroll bar fast is laggy"): measuring here forced a layout of the whole page on every
  // redraw while scrolling. The centres only change when the layout settles, so one measure after the updates stop is enough.
  componentDidUpdate() { this._g = null; clearTimeout(this._mT); this._mT = setTimeout(() => this.measure(), 220); }
  renderVals() {
    const F = (this.props.$facts || {}).founder || {}, yr = new Date().getFullYear(), since = F.since || 2003, name = F.name || 'Tarek Alchoumari';
    const D = window.SE_DATA, wa = 'https://wa.me/' + ((D && D.contact && D.contact.wa) || '971503420015');
    return { secRef: this.secRef, seen: this.state.seen,
      badges: ROLES.map((r, i) => ({ ...r, i, name: r.founder ? name : r.name || '', years: r.founder ? yr - since + ' years with us' : '', bio: r.founder ? name + ', leading the business since ' + since + '.' : r.bio,
        ask: r.founder ? 'Ask ' + name.split(' ')[0] : 'Ask on WhatsApp', /* R8: one short label so it always fits */ flipped: this.state.flip === i,
        href: wa + '?text=' + encodeURIComponent('Hi Sam Electronics, I have a question for the ' + (r.founder ? 'founder' : r.role) + '.'),
        flip: (e) => { if (e.target.closest('a')) return; this.b[i].push = 16; const c = e.currentTarget; c.classList.add('anim'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('anim'), 1100); const was = this.state.flip; if (was >= 0 && was !== i) { const o = this._c && this._c[was]; if (o) { o.classList.add('anim'); clearTimeout(o._t); o._t = setTimeout(() => o.classList.remove('anim'), 1100); } } this.setState({ flip: was === i ? -1 : i }); } })),
      move: (e) => { if (!this.cx) this.measure(); const st = this.secRef.current?.querySelector('.tm-stage'); if (!st) return; const r = st.getBoundingClientRect(), nx = e.clientX - r.left, now = performance.now(); if (this.mx != null && this._mt) { const v = (nx - this.mx) / Math.max(8, now - this._mt) * 1000; this.mvx = Math.max(-900, Math.min(900, v)) * 0.06; } this._mt = now; this.mx = nx; this.my = e.clientY - r.top; },
      leave: () => { this.mx = null; this._mt = 0; },
      ref: () => this.measure() };
  }
}

export default Component;
