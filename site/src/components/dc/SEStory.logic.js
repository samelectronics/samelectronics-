// @ts-nocheck
/* eslint-disable */
// Our story & branches (Issue 10, rebuilt 13 Oct 2026). Styles in src/styles/story.css.
// A pinned, scroll-driven film over the five versions. Everything that scrubs is a pure function of p (0–1) written
// straight to the DOM each frame; the photo "develop" is a 1.2s transition triggered when the line reaches a card.
//   0–15% the line draws to v1.0 · 15–60% it walks the versions (cards lift, photos develop, the year rolls)
//   60–75% RUNNING / INSTALLING · then the branches (map cards + stats strip) follow in the normal flow
import React from 'react';
import { DCLogic } from '@/dc/runtime';
import { onReplay } from '@/components/perf/SectionFX';
import { stepScroller } from '@/lib/jumpScroll';

const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (p, a, b) => cl((p - a) / (b - a));
export const CX = [0.1, 0.3, 0.5, 0.7, 0.9]; // card centres along the line
const NOW = new Date().getFullYear();
// the line: 0–15% → first card, 15–60% → last card, 60–70% → the end
const lineAt = (p) => (p < 0.15 ? CX[0] * seg(p, 0, 0.15) : p < 0.6 ? CX[0] + (CX[4] - CX[0]) * seg(p, 0.15, 0.6) : CX[4] + (1 - CX[4]) * seg(p, 0.6, 0.7));
// the year counter rolls with the line: 2003 → 2011 → 2015 → 2020 → today
const YA = [[0, 2003], [CX[0], 2003], [CX[1], 2011], [CX[2], 2015], [CX[3], 2020], [0.8, NOW], [1, NOW]];
const yearAt = (L) => { for (let i = 1; i < YA.length; i++) if (L <= YA[i][0]) { const [a, ya] = YA[i - 1], [b, yb] = YA[i]; return Math.round(ya + (yb - ya) * seg(L, a, b)); } return NOW; };

class Component extends DCLogic {
  secRef = React.createRef();
  brRef = React.createRef();
  state = { sc: 1, data: window.SE_DATA || null, br: false };
  componentDidMount() {
    this.offRp = onReplay(() => this.secRef.current, () => { this.setState({ br: false }); }); // 14 Oct · H-G2: replay from the start
    if (!this.state.data) this.dIv = setInterval(() => { if (window.SE_DATA) { clearInterval(this.dIv); this.setState({ data: window.SE_DATA }); } }, 80);
    this.p = 0; this.alive = true;
    // R6 Part A: measured only while near the view
    this.near = false; this.nearIO = new IntersectionObserver(([e]) => { this.near = e.isIntersecting; }, { rootMargin: '10% 0px 10% 0px' }); setTimeout(() => this.secRef.current && this.nearIO.observe(this.secRef.current), 50);
    const loop = () => { if (!this.alive) return; if (this.near || this.ov != null) this.frame(); this.raf = requestAnimationFrame(loop); };
    // R6 Part B / §14: one gesture = one year while held (start, each of the five versions, the end); fast scrolling,
    // the scrollbar and jumps pass straight through
    const PS = [0, 0.15, 0.2625, 0.375, 0.4875, 0.6, 0.72];
    const geo = () => { const R = this.secRef.current; if (!R) return null; const top = window.scrollY + R.getBoundingClientRect().top, range = Math.max(1, R.offsetHeight - window.innerHeight); return { top, range }; };
    /* R15 (owner: "the story is so hard to scroll through, it always stops you then makes you jump down three pages"): no hold
       any more. The years play from the scroll position like a film strip; the page scrolls freely */
    /* R22 #33 (owner: "Our story: one scroll = one step"): on laptops each wheel gesture moves exactly one year again;
       the ends release the page where it is (no glide to the section's end, the R15 complaint), fast flicks pass through */
    if (window.innerWidth > 1100 && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) this.offStep = stepScroller({ name: 'story', el: document.getElementById('story'), steps: PS.length, ms: 750,
      region: () => { const g = geo(); return g ? { top: g.top, bottom: g.top + g.range * PS[PS.length - 1] } : null; },
      yFor: (i) => { const g = geo(); return g ? Math.round(g.top + g.range * PS[i]) : window.scrollY; },
      index: () => { const g = geo(); if (!g) return 0; const p = (window.scrollY - g.top) / g.range; let bi = 0; PS.forEach((q, i) => { if (Math.abs(q - p) < Math.abs(PS[bi] - p)) bi = i; }); return bi; } });
    this.raf = requestAnimationFrame(loop);
    this.onResize = () => { const vw = document.documentElement.clientWidth, vh = window.innerHeight, sc = vw <= 700 ? Math.min(vw / 430, (vh - 114) / 800) /* R43: the phone's album is five rows at real size (the 720-wide one shrank its text to 6 px) */ : vw <= 1100 && vh > vw * 1.1 ? Math.min(vw / 900, (vh - 72) / 1200) /* tablet portrait: a 900-wide album, 3 + 2 */ : Math.min(vw / 1440, (vh - 72) / 800); /* R10: phones get a portrait 720-wide album */ if (Math.abs(sc - this.state.sc) > 0.002) this.setState({ sc }); };
    window.addEventListener('resize', this.onResize); this.onResize();
    this.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.state.br) { this.setState({ br: true }); this.countUp(); } }, { threshold: 0, rootMargin: '0px 0px -8% 0px' }); // R9: starts as soon as the maps edge in
    setTimeout(() => this.brRef.current && this.io.observe(this.brRef.current), 50);
    // R22 #33: the stats strip plays its own entrance + count-up each time it scrolls into view, and resets when it leaves
    this.sio = new IntersectionObserver(([e]) => { const S = e.target;
      if (e.isIntersecting) { if (!S.classList.contains('st-in')) { S.classList.add('st-in'); this.countUp(S); } }
      else { S.classList.remove('st-in'); cancelAnimationFrame(this.nRaf); S.querySelectorAll('[data-n]').forEach((el) => { el.textContent = String(el.dataset.from || 0); }); } }, { threshold: 0.35 });
    setTimeout(() => { const S = this.brRef.current && this.brRef.current.parentElement && this.brRef.current.parentElement.querySelector('.st-stats'); if (S) this.sio.observe(S); }, 60);
    this.onLang = () => this.forceUpdate(); window.addEventListener('se:lang', this.onLang);
    window.seStory = (p) => { this.ov = p; this.p = p; this.frame(true); };
  }
  componentWillUnmount() { this.offStep && this.offStep(); this.nearIO && this.nearIO.disconnect(); this.offRp && this.offRp(); this.alive = false; cancelAnimationFrame(this.raf); cancelAnimationFrame(this.nRaf); clearInterval(this.dIv); this.io && this.io.disconnect(); this.sio && this.sio.disconnect(); window.removeEventListener('resize', this.onResize); window.removeEventListener('se:lang', this.onLang); }
  q(k) { const R = this.secRef.current; if (!R) return null; this._q = this._q || {}; const c = this._q[k]; if (c && c.isConnected) return c; return (this._q[k] = R.querySelector('[data-s="' + k + '"]')); }
  set(k, s) { const e = this.q(k); if (e) for (const n in s) { const v = s[n]; if (e.style[n] !== v) e.style[n] = v; } return e; }
  frame(force) {
    const R = this.secRef.current; if (!R) return; const r = R.getBoundingClientRect(), vh = window.innerHeight;
    if (!force && (r.bottom < -50 || r.top > vh + 50)) return;
    const tp = this.ov != null ? this.ov : cl(-r.top / Math.max(1, r.height - vh));
    if (!force) this.p += (tp - this.p) * 0.14; if (Math.abs(tp - this.p) < 0.0004) this.p = tp;
    const p = this.p, L = lineAt(p);
    // the line and its yellow current streak at the tip
    this.set('line', { transform: 'scaleX(' + L.toFixed(4) + ')' });
    this.set('tip', { transform: 'translateX(' + (L * 1272).toFixed(1) + 'px)', opacity: L > 0.002 && L < 0.999 ? '1' : '0' });
    // the year counter
    const y = String(yearAt(L)), ye = this.q('year'); if (ye && ye.textContent !== y) ye.textContent = y;
    this.q('yearT')?.classList.toggle('now', L >= 0.8);
    // cards lift in as the line reaches them; their photos develop (1.2s, warm first, then true color)
    CX.forEach((c, i) => { const on = L >= c - 0.004, card = this.q('card' + i), node = this.q('node' + i);
      if (card && card.classList.contains('on') !== on) card.classList.toggle('on', on); if (node && node.classList.contains('on') !== on) node.classList.toggle('on', on); });
    // RUNNING / INSTALLING
    const rk = seg(p, 0.6, 0.66), ik = seg(p, 0.64, 0.75);
    this.q('run')?.classList.toggle('on', rk >= 1);
    this.set('inst', { transform: 'scaleX(' + (0.06 + 0.3 * ik).toFixed(3) + ')' });
    this.q('instW')?.classList.toggle('on', ik > 0);
    this.set('hint', { opacity: (1 - seg(p, 0.02, 0.08)).toFixed(3) });
  }
  countUp(root) { const R = root || this.brRef.current; if (!R) return; cancelAnimationFrame(this.nRaf); const els = [...R.querySelectorAll('[data-n]')], t0 = performance.now() + (root ? 250 : 700);
    const step = (now) => { const k = cl((now - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
      els.forEach((el) => { const to = +el.dataset.n, from = +(el.dataset.from || 0), v = String(Math.round(from + (to - from) * e)); if (el.textContent !== v) el.textContent = v; });
      if (k < 1) this.nRaf = requestAnimationFrame(step); }; this.nRaf = requestAnimationFrame(step); }
  renderVals() {
    const s = this.state, D = s.data, H = D ? D.history : [], ss = (D && D.serviceStats) || { countries: 24 };
    const items = H.map((h, i) => ({ ...h, i, now: i === 3, soon: i === 4 }));
    return { secRef: this.secRef, brRef: this.brRef, sc: s.sc, items, br: s.br, countries: ss.countries,
      more: (ev) => { ev.preventDefault(); location.href = '/story'; },
      mapsDxb: 'https://maps.app.goo.gl/EsZiUQy8HmzfJg6QA',
      mapsMad: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Plaza Mayor, Madrid') };
  }
}

export default Component;
