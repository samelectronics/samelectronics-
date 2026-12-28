// @ts-nocheck
/* eslint-disable */
// Finale (Issue 17, rebuilt 13 Oct 2026): "A phone on your bench? We have the part." Styles in src/styles/finale.css.
// The film is CSS keyframes started when the section is seen (current → power → neon → message); the logic only
// starts it, counts the stats up once and offers a capture hook (window.seFinale(t) freezes the film at t seconds).
import React from 'react';
import { DCLogic } from '@/dc/runtime';
import { onReplay } from '@/components/perf/SectionFX';
import { site as SITE } from '@/content/facts';

class Component extends DCLogic {
  state = { on: false };
  secRef = React.createRef();
  componentDidMount() {
    this.offRp = onReplay(() => this.secRef.current, () => { clearTimeout(this.cT); cancelAnimationFrame(this.raf); this.setState({ on: false }); }); // 14 Oct · H-G2: replay from the start
    this.io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.state.on) { this.setState({ on: true }); clearTimeout(this.cT); } else if (!e.isIntersecting && this.state.on) { this.setState({ on: false }); /* owner: "make sure the entry animation always works, not just once": leaving the finale re-arms the show */ } /* R15: the numbers count when the stats band itself comes into view (below) */ }, { threshold: [0, 0.08, 0.16, 0.25], rootMargin: '0px 0px -48% 0px' }); /* R33 G27 (owner: "when you reach it the show is already done, the logo is lit, the spotlights are already down"): it was armed 45% of a screen BEFORE the section; it now starts when the section's top reaches the middle of the screen */ // owner: it started too late, at the bottom; now the show begins a screen-and-a-half before the section arrives
    setTimeout(() => this.secRef.current && this.io.observe(this.secRef.current), 50);
    /* R15 (owner: "where is the entry animation for the numbers, counting up?"): they sit at 0 until the band is really on
       screen, then count up; again every time it comes back */
    this.sio = new IntersectionObserver(([e]) => { const r = this.secRef.current; if (!r) return; if (e.isIntersecting) { cancelAnimationFrame(this.raf); this.count(); } else r.querySelectorAll('[data-fn]').forEach((el) => (el.textContent = '0')); }, { threshold: 0.6 });
    setTimeout(() => { const st = this.secRef.current && this.secRef.current.querySelector('.fz4-stats'); if (st) this.sio.observe(st); }, 60);
    this.onLang = () => this.forceUpdate(); window.addEventListener('se:lang', this.onLang);
    window.seFinale = (t) => { this.capture = true; this.setState({ on: true }, () => { const R = this.secRef.current; if (!R) return; R.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = t * 1000 + (a.effect && a.effect.getTiming ? 0 : 0); }); if (t > 3) R.querySelectorAll('[data-fn]').forEach((el) => (el.textContent = Number(el.getAttribute('data-fn')).toLocaleString('en-US'))); }); };
  }
  // owner (CC21-22): "it's a bit late, it should already be turning the spotlights on and the logo coming to life when you
  // reach it". The one-time entrance (circuits, ring, spotlights, logo, words, buttons) plays 1.7x faster, so it lands
  // as the section arrives; the endless loops (dust, light sweeps) keep their own pace
  componentDidUpdate(_, prev) {
    if (!prev || !this.state.on || prev.on || this.capture) return; // a wrapper may call this without the previous state
    const R = this.secRef.current; if (!R || !R.getAnimations) return;
    const fast = () => R.getAnimations({ subtree: true }).forEach((a) => { const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : null; if (t && t.iterations !== Infinity && a.playbackRate === 1) a.playbackRate = 1.7; });
    requestAnimationFrame(() => { fast(); requestAnimationFrame(fast); });
  }
  componentWillUnmount() { this.offRp && this.offRp(); window.removeEventListener('se:lang', this.onLang); clearTimeout(this.cT); cancelAnimationFrame(this.raf); this.io && this.io.disconnect(); this.sio && this.sio.disconnect(); }
  count() { const r = this.secRef.current; if (!r) return; const els = [...r.querySelectorAll('[data-fn]')], t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); els.forEach((el) => (el.textContent = Math.round(Number(el.getAttribute('data-fn')) * e).toLocaleString('en-US'))); if (k < 1) this.raf = requestAnimationFrame(f); };
    this.raf = requestAnimationFrame(f); }
  renderVals() {
    const D = window.SE_DATA, L = window.seI18n, line = 'A phone on your bench? We have the part.';
    const head = (L && L.lang() !== 'en' ? L.tr(line) : line).split(' '); // word by word, in the visitor's language
    // the numbers come from the live catalogue, rounded down so the "+" stays true
    const nB = D ? D.brands.length : 15, nM = D ? Math.floor(D.models.length / 50) * 50 : 800, nP = D ? Math.floor(D.products.reduce((a, x) => a + Math.max(0, x.stock_qty || 0), 0) / 100) * 100 : 7000;
    return { secRef: this.secRef, on: this.state.on, head, nB, nM, nP,
      wa: D ? 'https://wa.me/' + D.contact.wa + '?text=' + encodeURIComponent('Hi Sam Electronics, I found you on your website.') : '#',
      dir: SITE.contact.mapsLink,
      browse: (ev) => { ev.preventDefault(); window.dispatchEvent(new CustomEvent('se:go', { detail: { id: 'offer' } })); } };
  }
}

export default Component;
