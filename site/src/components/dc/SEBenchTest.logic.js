// @ts-nocheck
/* eslint-disable */
// Bench Test (Issue 5, rebuilt 13 Oct 2026). Every element is a pure function of the progress p (0–1), written straight
// to the DOM each frame (no React re-render while it plays).
// Urgent 4 (owner): scroll drives it again: the section holds for 160vh and scroll moves the tests, with the phone already
// on the rig on arrival (R6 §08's worry: never an empty stage). 'Run the test yourself' plays one pass on its own clock.
//   0–10% load · 10–30% display · 30–45% touch (QUALITY) · 45–65% True Tone (WARRANTY) · 65–85% battery (PRICE) · 85–100% passed
import React from 'react';
import { DCLogic } from '@/dc/runtime';
import { stepScroller } from '@/lib/jumpScroll';

const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (p, a, b) => cl((p - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - cl(x), 3), eio = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = cl(x); const c = 1.6, q = x - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
// the touch test: tap points on the phone screen (percent of the screen box)
export const TAPS = [[22, 20], [50, 20], [78, 20], [22, 50], [50, 50], [78, 50], [22, 80], [50, 80], [78, 80]];

class Component extends DCLogic {
  secRef = React.createRef();
  state = { sc: 1, g: 'OL' };
  componentDidMount() {
    this.p = 0; this.tp = 0; this.alive = true;
    // R6 Part A: only measured while near the view (it used to read its position every frame for the whole visit)
    this.near = false; this.nearIO = new IntersectionObserver(([e]) => { this.near = e.isIntersecting; }, { rootMargin: '10% 0px 10% 0px' }); setTimeout(() => this.secRef.current && this.nearIO.observe(this.secRef.current), 50);
    this.t0 = null; this.pass = 0; this.cT0 = null;
    this.runIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (this.cT0 == null) this.cT0 = performance.now(); } else { this.cT0 = null; this.runAt = null; } }, { threshold: [0, 0.2] });
    setTimeout(() => this.secRef.current && this.runIO.observe(this.secRef.current), 50);
    const loop = () => { if (!this.alive) return; if (this.near) this.frame(); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
    this.onResize = () => { const vw = document.documentElement.clientWidth, vh = window.innerHeight, up = vw <= 1100 && vh > vw * 1.1;
      // R41: upright phones and tablets no longer shrink a whole laptop stage (it made the two buttons 20px tall and let the
      // rig cover PRICE): the section flows like every other one, only the rig itself is scaled to the width
      const sc = up ? 1 : Math.min(1, vw / 1440); if (Math.abs(sc - this.state.sc) > 0.002) this.setState({ sc }); this.placePin(); };
    // where the section holds: a laptop whose screen is too short lifts the stage a little so both buttons are in view;
    // an upright phone or tablet holds with the three words and the rig on screen
    this.pinTop = 0;
    this.placePin = () => { const pin = this.q('pin'); if (!pin) return; const vw = document.documentElement.clientWidth, vh = window.innerHeight, up = vw <= 1100 && vh > vw * 1.1, h = document.querySelector('header'), hh = h ? h.getBoundingClientRect().height : 72, P = pin.getBoundingClientRect().top; let t = 0;
      if (up) { const lf = pin.querySelector('.bt-h'), wd = lf ? lf.getBoundingClientRect().width : vw * 0.89, z = Math.min(0.92, wd / 620).toFixed(3); if (pin.style.getPropertyValue('--rz') !== z) pin.style.setProperty('--rz', z); const w = pin.querySelector('.bt-words'); t = w ? hh + 16 - (w.getBoundingClientRect().top - P) : 0; } else { const c = pin.querySelector('.bt-acts'); if (c) t = Math.max(-46 * this.state.sc, Math.min(0, vh - 20 - (c.getBoundingClientRect().bottom - P))); }
      t = Math.round(t); if (t !== this.pinTop || !pin.style.getPropertyValue('--pt')) { this.pinTop = t; pin.style.setProperty('--pt', t + 'px'); } };
    window.addEventListener('resize', this.onResize); this.onResize(); this.pinT = setInterval(this.placePin, 1500);
    // R22 #27 (owner: "a scroll takes you so far it skips stuff; it finishes without filling Quality / Warranty / Price"):
    // on laptops one wheel gesture = one check (load · display · touch → QUALITY · True Tone → WARRANTY · battery → PRICE ·
    // passed), the same rule as Our story; the ends release the page and fast flicks pass straight through.
    const PS = [0.1, 0.3, 0.46, 0.66, 0.86, 1].map((p) => (p - 0.1) / 0.9);
    const geo = () => { const R = this.secRef.current; if (!R) return null; const pin = this.q('pin'), top = R.getBoundingClientRect().top + window.scrollY - this.pinTop, travel = Math.max(1, R.offsetHeight - (pin ? pin.offsetHeight : window.innerHeight)) * 0.85; return { top, travel }; };
    if (window.innerWidth > 1100 && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) this.offStep = stepScroller({ name: 'rig', el: document.getElementById('quality'), steps: PS.length, ms: 700, endDwell: 1100 /* R36 G5 */, noPass: true /* R23 #16 (owner: "it finishes the whole show without filling Quality / Warranty / Price") */,
      region: () => { const g = geo(); return g ? { top: g.top, bottom: g.top + g.travel } : null; },
      yFor: (i) => { const g = geo(); return g ? Math.round(g.top + g.travel * PS[i]) : window.scrollY; },
      index: () => { const g = geo(); if (!g) return 0; const q = (window.scrollY - g.top) / g.travel; let bi = 0; PS.forEach((x, i) => { if (Math.abs(x - q) < Math.abs(PS[bi] - q)) bi = i; }); return bi; } });
    window.seBench = (p) => { this.ov = p; this.p = p; this.frame(true); };
    // R24 (owner: "the rig doesn't stop you on my phone, it doesn't let you scroll slowly"): on phones and tablets the page
    // is held on the rig when you arrive scrolling down, and each swipe moves ONE check (load, display, touch → QUALITY,
    // True Tone → WARRANTY, battery → PRICE, passed). Swiping on from the last check (or back from the first) lets go;
    // the Skip chip and two quick swipes also let you through, the same rules as the Teardown.
    if (!this.offStep) {
      let idx = 0, rel = null, lastY = window.scrollY;
      const yFor = (i) => { const g = geo(); return g ? Math.round(g.top + g.travel * PS[i]) : window.scrollY; };
      const hold = () => import('@/lib/scrollHold').then((m) => {
        if (rel || (window.__seJumpForced || 0) > performance.now()) return;
        const R = this.secRef.current; if (!R) return; const r = R.getBoundingClientRect(); if (r.top > window.innerHeight * 0.6 || r.bottom < 0) return;
        idx = 0; rel = m.holdAt(R, { at: () => yFor(0), onSwipe: (d) => { const n = idx + d; if (n >= PS.length && performance.now() - (this._lastAt || 0) < 1100) return yFor(idx); /* R36 G5: the last check stays until its tick has drawn */ if (n < 0 || n >= PS.length) { rel && rel(); return d > 0 ? undefined : undefined; } idx = n; if (idx === PS.length - 1) this._lastAt = performance.now(); return yFor(idx); }, onRelease: () => { rel = null; this._rigDone = true; /* R31 sweep: re-armed only once the rig has left the screen (a 4s timer re-caught visitors who paused to read and swiped on, looping them back to check one) */ if (idx >= PS.length - 1) window.scrollTo({ top: yFor(PS.length - 1) + Math.round(window.innerHeight * 0.4), behavior: 'smooth' }); } });
      }).catch(() => {});
      this.onRigScroll = () => { const y = window.scrollY, down = y > lastY; lastY = y; if (this._rigDone && !rel) { const R0 = this.secRef.current, b0 = R0 && R0.getBoundingClientRect(); if (b0 && (b0.bottom < 0 || b0.top > window.innerHeight)) this._rigDone = false; } if (!down || rel) return; const R = this.secRef.current; if (!R) return; const top = R.getBoundingClientRect().top; if (top < window.innerHeight * 0.35 && R.getBoundingClientRect().bottom > window.innerHeight * 0.5 && !this._rigDone) hold(); };
      window.addEventListener('scroll', this.onRigScroll, { passive: true });
      this.offRigHold = () => { window.removeEventListener('scroll', this.onRigScroll); rel && rel(); };
    }
  }
  componentWillUnmount() { clearInterval(this.pinT); this.offStep && this.offStep(); this.offRigHold && this.offRigHold(); window.__seRigHold = false; this.nearIO && this.nearIO.disconnect(); this.runIO && this.runIO.disconnect(); this.alive = false; cancelAnimationFrame(this.raf); window.removeEventListener('resize', this.onResize); }
  q(k) { const R = this.secRef.current; if (!R) return null; this._q = this._q || {}; const c = this._q[k]; if (c && c.isConnected) return c; return (this._q[k] = R.querySelector('[data-b="' + k + '"]')); }
  set(k, s) { const e = this.q(k); if (e) for (const n in s) { const v = s[n]; if (e.style[n] !== v) e.style[n] = v; } return e; }
  frame(force) {
    const R = this.secRef.current; if (!R) return; const r = R.getBoundingClientRect(), vh = window.innerHeight;
    if (!force && (r.bottom < -50 || r.top > vh + 50)) { window.__seRigHold = false; return; } // off-screen: nothing to do (G16)
    const now = performance.now();
    // Urgent 4: scroll drives the tests again. The section holds (sticky) for 160vh; p runs over the first 85% of that
    // hold and the passed state stays for the rest. The phone is already clamped on arrival (p starts at 0.1), so the
    // stage is never empty. 'Run the test yourself' plays one 5.8s pass on its own clock, then scroll takes over again.
    const travel = Math.max(1, R.offsetHeight - (this.q('pin') ? this.q('pin').offsetHeight : vh)), sp = cl((this.pinTop - r.top) / (travel * 0.85));
    // owner (R8): the section stops the visitor with the whole rig in view (sticky) and SCROLL plays the test, step by
    // step. The scroll position is only the target: the show follows it with a smooth ease every frame, so a fast or
    // jerky wheel never makes it jump. 'Run the test yourself' still plays one pass on its own clock.
    let el = this.runAt == null ? -1 : (now - this.runAt) / 1000; if (el > 5) { this.runAt = null; el = -1; }
    const target = 0.1 + 0.9 * sp, dt = Math.min(0.05, (now - (this.lastT || now)) / 1000); this.lastT = now;
    // owner (19 Nov): "a scroll can make it all run instantly; make it stop more": the show never moves faster than a
    // real test (≈ one full pass in 5s) whatever the wheel does, and while it is behind, the page holds on the rig
    // (ScrollSafe reads __seRigHold and ignores further downward scrolling until the show has caught up).
    if (this.sp == null || (target - this.sp > 0.6 && r.top > 0) || (this.sp - target > 0.6)) this.sp = target;
    else { const want = (target - this.sp) * (1 - Math.exp(-dt * 4)), cap = 0.32 * dt; this.sp += Math.max(-cap * 3, Math.min(cap, want)); }
    window.__seRigHold = false; /* owner R20 #4: free scrolling, the rig never holds the page */
    this.p = this.ov != null ? this.ov : el >= 0 ? (el < 0.6 ? 0.1 * (el / 0.6) : el < 3.2 ? 0.1 + 0.75 * ((el - 0.6) / 2.6) : Math.min(1, 0.85 + 0.15 * ((el - 3.2) / 0.8))) : this.sp;
    const p = this.p, t = now / 1000; window.__seRigP = p;
    // Today on the rig: rolls up on arrival, then every pass adds one test, one pass and one sticker (the unit on the rig)
    { const ck = this.cT0 == null ? 0 : eo((now - this.cT0 - 300) / 1400), T = this.today || {}, add = { tested: p >= 0.965 ? 1 : 0, passed: p >= 0.965 ? 1 : 0, stickers: p >= 0.88 ? 1 : 0, returned: 1 };
      ['tested', 'passed', 'returned', 'stickers'].forEach((k) => { const e = this.q('tc-' + k); if (!e) return; const n = (T[k] || 0) - 1, tx = Math.round(ck < 1 ? n * ck : n + (k === 'returned' ? 1 : this.pass + add[k])).toLocaleString('en-US'); if (e.textContent !== tx) e.textContent = tx; }); }
    // ---- load: phone slides in, clamps close with a click and a 2px shake, LEDs go green, the counter wakes
    const lin = eo(seg(p, 0, 0.06)), clk = seg(p, 0.06, 0.08), shk = p > 0.08 && p < 0.1 ? Math.sin(seg(p, 0.08, 0.1) * Math.PI * 4) * 2 * (1 - seg(p, 0.08, 0.1)) : 0;
    this.set('phone', { transform: 'translate(' + shk.toFixed(2) + 'px,' + ((1 - lin) * 120).toFixed(1) + '%)' });
    this.set('clampL', { transform: 'translateX(' + (-(1 - eio(clk)) * 46).toFixed(1) + 'px)' });
    this.set('clampR', { transform: 'translateX(' + ((1 - eio(clk)) * 46).toFixed(1) + 'px)' });
    for (let i = 0; i < 4; i++) { const on = p >= 0.07 + i * 0.008; this.q('led' + i)?.classList.toggle('on', on); }
    this.set('ctr', { opacity: (0.35 + 0.65 * seg(p, 0.08, 0.1)).toFixed(3) });
    // ---- checks
    const checks = [[0.27, 'd'], [0.43, 't'], [0.6, 'w'], [0.8, 'b']];
    let n = 1; checks.forEach(([at], i) => { if (p >= at) n = Math.min(4, i + 2); });
    const eb = this.q('step'); if (eb) { const s = String(p >= 0.85 ? 4 : n); if (eb.textContent !== s) eb.textContent = s; }
    checks.forEach(([at, k]) => { const pass = p >= at; const tile = this.q('tile-' + k); if (tile) { tile.classList.toggle('pass', pass); tile.classList.toggle('run', !pass && p >= at - (k === 'd' ? 0.17 : k === 't' ? 0.13 : 0.15)); } });
    // display: a scan light sweeps down; the pixel grid fills behind it
    const dk = seg(p, 0.12, 0.26);
    this.set('scan', { transform: 'translateY(' + (dk * 100).toFixed(2) + '%)', opacity: dk > 0 && dk < 1 ? '1' : '0' });
    this.set('pix', { clipPath: 'inset(0 0 ' + ((1 - dk) * 100).toFixed(2) + '% 0)', opacity: (1 - seg(p, 0.27, 0.31)).toFixed(3) }); // H.6.1b: the test grid clears once the display check passes (it used to stay over the ending ad)
    this.set('dbar', { transform: 'scaleX(' + dk.toFixed(3) + ')' });
    // touch: the probe taps the points one by one (its fine stylus never covers the screen content); a trace draws
    const tk = seg(p, 0.3, 0.42), tn = TAPS.length, fi = tk * tn, ti = Math.min(tn - 1, Math.floor(fi)), tf = fi - ti;
    const [px, py] = TAPS[ti], prev = TAPS[Math.max(0, ti - 1)], mv = eio(cl(tf / 0.5)), hx = prev[0] + (px - prev[0]) * mv, hy = prev[1] + (py - prev[1]) * mv;
    const touching = tk > 0 && tk < 1, down = touching && tf > 0.5 && tf < 0.85;
    this.set('probe', { transform: 'translate(' + hx.toFixed(2) + '%,' + hy.toFixed(2) + '%)', opacity: touching ? '1' : '0' });
    this.set('tip', { transform: 'scale(' + (down ? 0.8 : 1) + ')' });
    this.set('carriage', { left: (14 + hx * 0.72).toFixed(2) + '%' });
    TAPS.forEach((_, i) => this.q('tap' + i)?.classList.toggle('on', p >= 0.3 && (i < ti || (i === ti && tf > 0.6) || tk >= 1)));
    TAPS.forEach((_, i) => this.q('tap' + i)?.classList.toggle('live', p >= 0.28 && p < 0.46)); // owner (15 Nov): the targets only show during the touch test
    this.set('trace', { strokeDashoffset: (1 - cl((ti + (tf > 0.6 ? 1 : 0)) / tn) * (tk > 0 ? 1 : 0)).toFixed(3), opacity: (1 - seg(p, 0.44, 0.48)).toFixed(3) }); // the touch line clears after the touch check
    this.set('tline', { strokeDashoffset: (1 - tk).toFixed(3) });
    // True Tone: warm → cool, the needle settles
    const wk = seg(p, 0.46, 0.58), nk = seg(p, 0.47, 0.6), needle = -60 + 120 * eo(nk) + (nk > 0 && nk < 1 ? Math.sin(nk * 18) * 6 * (1 - nk) : 0);
    this.set('warm', { opacity: (p >= 0.45 && p < 0.66 ? 1 - wk : 0).toFixed(3) }); this.set('cool', { opacity: (p >= 0.45 && p < 0.66 ? wk : 0).toFixed(3) });
    this.set('needle', { transform: 'rotate(' + needle.toFixed(1) + 'deg)' });
    // warranty sticker pressed on the phone
    const sk = seg(p, 0.85, 0.88); this.set('sticker', { opacity: sk > 0 ? '1' : '0', transform: 'scale(' + (sk < 1 ? 1.5 - 0.5 * eo(sk) : 1) + ') rotate(-8deg)' });
    // battery: health charges to 98%
    const bk = seg(p, 0.66, 0.79), pct = Math.round(98 * eo(bk));
    this.set('bfill', { transform: 'scaleX(' + (0.98 * eo(bk)).toFixed(3) + ')' }); this.set('bscr', { opacity: p >= 0.65 && p < 0.86 ? '1' : '0' }); this.set('bscrf', { transform: 'scaleY(' + (0.98 * eo(bk)).toFixed(3) + ')' });
    ['bpct', 'bpct2'].forEach((k) => { const e = this.q(k); if (e && e.textContent !== pct + '%') e.textContent = pct + '%'; });
    // price tag drops in on its string
    const pk = seg(p, 0.8, 0.84), sw = p >= 0.84 ? Math.sin(t * 1.4) * 3 : Math.sin(pk * Math.PI * 3) * 14 * (1 - pk);
    this.set('ptag', { transform: 'translateY(' + (-(1 - back(pk)) * 50).toFixed(1) + 'px) rotate(' + sw.toFixed(2) + 'deg)', opacity: pk > 0 ? '1' : '0' });
    // the three words charge like bars, the circle draws into a ✓ and a line types in
    const rtl = document.documentElement.dir === 'rtl';
    [[0.4, 0.45, 'q'], [0.6, 0.65, 'w'], [0.8, 0.85, 'p']].forEach(([a, b, k]) => { const f = seg(p, a, b);
      const ins = (x) => (rtl ? 'inset(0 0 0 ' : 'inset(0 ') + (x * 100).toFixed(2) + (rtl ? '%)' : '% 0 0)'); // Arabic fills from the right
      this.set('fill-' + k, { clipPath: ins(1 - f) });
      this.set('ring-' + k, { strokeDashoffset: (1 - seg(p, a, a + 0.03)).toFixed(3) }); this.set('chk-' + k, { strokeDashoffset: (1 - seg(p, a + 0.025, b)).toFixed(3) });
      this.set('line-' + k, { clipPath: ins(1 - seg(p, a + 0.02, b + 0.02)) }); });
    // passed: the work order feeds out, the PASSED stamp lands with a shake, the counter rolls 1,293 → 1,294
    const ok = seg(p, 0.86, 0.94), st = seg(p, 0.94, 0.965), ssh = st > 0 && st < 1 ? Math.sin(st * Math.PI * 5) * 3 * (1 - st) : 0, sway = ok >= 1 ? Math.sin(t * 0.9) * 0.6 : 0;
    this.set('order', { transform: 'translateY(' + (-(1 - eio(ok)) * 100).toFixed(2) + '%) rotate(' + sway.toFixed(2) + 'deg)' });
    this.set('stamp', { opacity: st > 0 ? '1' : '0', transform: 'translate(' + ssh.toFixed(1) + 'px,0) scale(' + (st < 1 ? 1.6 - 0.6 * eo(st) : 1) + ') rotate(-12deg)' });
    const base = ((this.today && this.today.tested) || 1294) - 1 + this.pass, cnt = (p >= 0.965 ? base + 1 : base).toLocaleString('en-US'), c = this.q('count'); if (c && c.dataset.v !== cnt) { c.dataset.v = cnt; c.textContent = cnt; c.classList.remove('roll'); void c.offsetWidth; if (p >= 0.965) c.classList.add('roll'); }
  }
  renderVals() {
    const D = typeof window !== 'undefined' ? window.SE_DATA : null, GN = (D && D.gradeNames) || {}, g = this.state.g;
    this.today = (D && D.benchToday) || { tested: 1294, passed: 1271, returned: 23, stickers: 1271 };
    const scr = ((D && D.products) || []).filter((x) => x.category === 'SCR' && x.grade === g), price = scr.length ? Math.min(...scr.map((x) => x.retail_price)) : 330;
    // Reviewer's idea: run the rig again on the quality the visitor picks (the work order and price tag follow it)
    const runs = ['OR', 'OL', 'IN'].map((k) => ({ g: k, n: GN[k] || k, on: k === g, go: () => { this.setState({ g: k }); this.runAt = performance.now(); if (this.cT0 == null) this.cT0 = this.runAt; } }));
    return { secRef: this.secRef, sc: this.state.sc, today: [{ k: 'tested', l: 'Parts tested today' }, { k: 'passed', l: 'Passed' }, { k: 'returned', l: 'Sent back to supplier' }, { k: 'stickers', l: 'Warranty stickers applied' }], runs, grade: GN[g] || g, price };
  }
}

export default Component;
