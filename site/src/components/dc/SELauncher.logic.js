// @ts-nocheck
/* eslint-disable */
// Logic class from design/project/SE Launcher.dc.html, unchanged except for this header, the export
// and webpackIgnore on runtime imports. Converted 12 Oct 2026; maintained by hand since.
import React from 'react';
import { DCLogic, StreamableLogic } from '@/dc/runtime';
import { createScheduler } from '@/components/samsoom/scheduler';
import { UNIVERSAL } from '@/components/samsoom/brain';

const INFO = ['Track my order', 'We ship worldwide too', 'Repairs done here too', 'Wholesale from 10 pieces', 'Tools and accessories too', 'Batteries for 14 brands', 'Original and high copy grades',
  'Cameras, ports and flex too', 'Speakers and sensors too', 'Full housings in stock', 'Star a part, get stock alerts'];
const FUN = ['I count screws to fall asleep', 'Cracked screen? I felt that', 'I know every screw by name', 'Dropped your phone? No judging', 'I do not sleep, I charge', 'Rice does not fix phones', 'Tap me, I do not bite',
  'My battery is always at 100%', 'I was a phone in my past life', 'Lost in parts? Follow me', 'My boss says I talk too much', 'Pocket dust is not a feature', 'Ask me anything. Even that', 'Tiny screws, big dreams'];
const PLACE = { shop: ['Original or Incell? I explain', 'I find parts faster than you scroll', 'Good eye! Nice part'], cart: ['Nice cart you have there', 'Forgot the adhesive?', 'Almost done. You got this'],
  repair: ['Tell me where it hurts', 'Doctor Samsoom is in'], wholesale: ['A whole pallet? I love you', 'Big orders make me dance'], worldwide: ['I want to see the world too', 'Pack me in your parcel'] };
const HOUR = { morning: ['Good morning! Tea first?'], night: ['Still awake? Me too'] };

class Component extends DCLogic {
  state = { mood: 'idle', mi: 0, open: false, tw: 0, lx: 0, ly: 0, cycles: 0 };
  rootRef = React.createRef(); txtRef = React.createRef();
  componentDidMount() {
    this.rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.tm = []; window.__seLauncher = this; this.ign = 0; this.alt = 0;
    if (this.rm) this.setState({ mood: 'happy', open: true });
    else {
      // G8: every face change goes through the emote scheduler (3s emotes, never cut off, no repeats)
      this.sch = createScheduler({ onMood: (mood) => !this.dead && this.setState({ mood }), auto: true, rest: 1400, emotes: ['wink', 'celebrate', 'happy', 'dabke', 'kiss', 'found', 'wave', 'blush', 'tool', 'check', 'globe', 'parcel', 'tag', 'clock', 'thanks'] /* R53: "what happened to all the emotes" */ /* R22 #14: always moving: celebrations, winks; no sleep/yawn, short rests */ }); // owner (28 Oct): he never just sits there: an emote every ~5s (wave, smile, think, kiss, dance, sleepy…), eyes on the visitor in between
      this.later(1200, () => this.cycle());
      this.mm = (e) => { if (this.state.mood !== 'idle') return; const n = performance.now(); if (n - (this._t || 0) < 90) return; this._t = n; const r = this.rootRef.current && this.rootRef.current.getBoundingClientRect(); if (!r) return; const cl = (v) => Math.max(-1, Math.min(1, v)); const lx = Math.round(cl((e.clientX - (r.left + 28)) / 420) * 10) / 10, ly = Math.round(cl((e.clientY - (r.top + 28)) / 420) * 10) / 10; if (lx !== this.state.lx || ly !== this.state.ly) this.setState({ lx, ly }); };
      window.addEventListener('mousemove', this.mm, { passive: true });
      // R40: a hint that opened over a clear spot must not travel over buttons, prices or steps once the page moves: it folds back into the circle
      this.sy = window.scrollY; this.sc = () => { const y = window.scrollY; if (this.state.open && Math.abs(y - this.sy) > 24) this.setState({ open: false }); if (!this.state.open) this.sy = y; };
      window.addEventListener('scroll', this.sc, { passive: true });
    }
    this.measure();
    // R41 (owner: Samsoom never sits on a button): when the page comes to rest he steps up to the nearest clear spot
    this.dg = () => { clearTimeout(this.dgT); this.dgT = setTimeout(() => this.dodge(), 260); };
    window.addEventListener('scroll', this.dg, { passive: true }); window.addEventListener('resize', this.dg); this.later(1500, () => this.dodge()); this.dgI = setInterval(() => { if (!document.hidden) this.dodge(); }, 1600); /* buttons that slide in after the page rests are seen too */
  }
  dodge() {
    const root = this.rootRef.current; if (this.dead || !root) return;
    const r = root.getBoundingClientRect(), up = this.dy || 0, y0 = r.top + up, rtl = document.documentElement.dir === 'rtl', d = r.height || 56;
    const x0 = rtl ? r.left : r.right - d, soft = [...document.querySelectorAll('.mx-steps li, .ft-mark, .wf-keep, .wf-save, .dl-flaps')].map((e) => e.getBoundingClientRect()).filter((q) => q.bottom > 0 && q.top < innerHeight), hit = (dy) => { if (soft.some((q) => q.right > x0 - (rtl ? 6 : 130) && q.left < x0 + d + (rtl ? 130 : 6) && q.bottom > y0 - dy - 6 && q.top < y0 - dy + d + 6)) return true; for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5], [.5, 0], [.5, 1], [0, .5], [1, .5]]) for (const el of document.elementsFromPoint(x0 + 2 + fx * (d - 4), y0 - dy + 2 + fy * (d - 4))) {
      if (root.contains(el)) continue; const b = el.closest('a,button,input,select,textarea,[role="button"]'); if (b) { const q = b.getBoundingClientRect(); if (q.width * q.height < innerWidth * innerHeight * .12) return true; } } return false; };
    let dy = 0; if (hit(0)) for (let k = 12; k <= 216; k += 12) if (!hit(k)) { dy = k + (hit(k + 8) ? 0 : 8); break; }
    if (dy !== up) { this.dy = dy; root.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; root.style.transform = dy ? 'translateY(-' + dy + 'px)' : ''; }
  }
  componentWillUnmount() { this.dead = true; clearTimeout(this.dgT); clearInterval(this.dgI); window.removeEventListener('scroll', this.dg); window.removeEventListener('resize', this.dg); this.sch && this.sch.stop(); this.tm.forEach(clearTimeout); window.removeEventListener('mousemove', this.mm); window.removeEventListener('scroll', this.sc); }
  componentDidUpdate() { this.measure(); }
  later(d, f) { this.tm.push(setTimeout(f, d)); }
  // R55 (owner: "can we diversify them more and make them fun!!!"): the four page hints and the useful lines stay; between them he now
  // jokes, and he knows where he is (shop, cart, repair, wholesale) and what time it is in the shop. Nothing repeats until all were said.
  msgs() { const p = this.props; return [p.m0 || 'Ask Samsoom', p.m1 || 'Open till 22:00', p.m2 || 'Need a screen?', p.m3 || 'Trade prices? Ask me', ...INFO, ...FUN, ...Object.values(PLACE).flat(), ...Object.values(HOUR).flat()]; }
  bag(kind) { // the next line of a kind, shuffled, remembered for the visit
    const all = this.msgs(), pg = (location.pathname.split('/')[1] || 'home'); let h = 12; try { h = +new Date().toLocaleString('en-US', { timeZone: 'Asia/Dubai', hour: 'numeric', hour12: false }) % 24; } catch { /* the shop's noon */ }
    const now = h >= 6 && h < 11 ? HOUR.morning : h >= 23 || h < 5 ? HOUR.night : [], pool = kind === 'info' ? [...all.slice(1, 4), ...INFO] : [...FUN, ...(PLACE[pg] || []), ...(PLACE[pg] || []), ...now];
    let said = []; try { said = JSON.parse(sessionStorage.getItem('se-said') || '[]'); } catch { /* private mode */ }
    let left = pool.filter((m) => !said.includes(m)); if (!left.length) { said = said.filter((m) => !pool.includes(m)); left = pool; }
    const m = left[Math.floor(Math.random() * left.length)]; try { sessionStorage.setItem('se-said', JSON.stringify([...said, m].slice(-80))); } catch { /* private mode */ }
    return Math.max(0, all.indexOf(m)); }
  // G8 cycle, 16s: wave + smile (circle, 3s) → "Ask Samsoom" → collapse + blink → a page message while he
  // plays the next emote from the bag (3s) → collapse → repeat. Each emote is followed by a 5s rest.
  // After 3 ignored cycles he yawns once and rests (still blinking and following the cursor).
  cycle() {
    if (this.ign >= 3) { this.setState({ open: false }); this.ign = 0; this.later(16000, () => this.cycle()); return; } // keeps living: the scheduler goes on emoting
    // owner (18 Nov, again): no yelling at all: no fanfare, no "Da daa", no "Hey you". Removed for good.
    const n = this.alt++;
    this.setState({ open: false });
    this.sch.play(['wink', 'celebrate', 'wave', 'dabke'][n % 4]); // R22 #14: not always the same wave
    this.later(3000, () => this.hint(n ? this.bag(n % 3 ? 'fun' : 'info') : 0)); // the first time he says his name
    this.later(6600, () => { this.setState({ open: false }); this.sch.base('blink'); });
    this.later(7900, () => this.sch.base('idle'));
    this.later(8000, () => { this.sch.play(this.sch.next()); this.hint(this.bag(n % 2 ? 'info' : 'fun')); });
    this.later(12000, () => this.setState({ open: false })); // R6 Part C6: a hint stays at most ~4s
    this.later(16000, () => { this.ign++; this.cycle(); });
  }
  // R6 Part C6: a hint only opens where its pill would cover nothing (no button, link, field, text, image or card under
  // it); otherwise Samsoom just plays his emote and the hint waits for the next cycle.
  hint(mi, force) {
    const r = this.rootRef.current && this.rootRef.current.getBoundingClientRect(); if (!r) return;
    if (force) { this.show(mi); return; }
    const msg = this.msgs()[mi], w = Math.min(280, 60 + msg.length * 8.2 + 18), rtl = document.documentElement.dir === 'rtl';
    const x0 = rtl ? r.left : r.right - w, x1 = x0 + w, y0 = r.top + 4, y1 = r.bottom - 4, root = this.rootRef.current;
    const BAD = 'a,button,input,select,textarea,[role="button"],img,canvas,video,iframe,h1,h2,h3,h4,p,li,blockquote,figure,[class*="card"],[class*="btn"],small,b,em,dt,dd,label';
    for (let i = 0; i <= 6; i++) for (const y of [y0, (y0 + y1) / 2, y1]) {
      const x = x0 + ((x1 - x0) * i) / 6;
      for (const el of document.elementsFromPoint(x, y)) { if (root.contains(el)) continue; if (el.closest(BAD)) return; }
    }
    this.show(mi);
  }
  // R40: the words go in first (hidden, measured), then the pill opens exactly to their size: never empty, never cut while it moves
  show(mi) {
    this.sy = window.scrollY; this.setState({ mi, open: false });
    this.later(60, () => { this.measure(); this.later(30, () => {
      if (this.dead || Math.abs(window.scrollY - this.sy) > 24) return;
      this.setState({ open: true }); this.later(320, () => { this._mk = ''; this.measure(); }); // once more: a late font changes the width
    }); });
  }
  wake() { if (this.ign >= 3) { this.ign = 0; this.tm.forEach(clearTimeout); this.tm = []; this.cycle(); } else this.ign = 0; }
  measure() { const el = this.txtRef.current; if (!el) return; /* speed: only when the label text or language changed (it forced a layout on every update) */ const key = el.textContent + '|' + document.documentElement.lang + '|' + (document.fonts ? document.fonts.status : ''); if (key === this._mk) return; this._mk = key; const w = Math.ceil(el.scrollWidth); if (w && w !== this.state.tw) this.setState({ tw: w }); }
  renderVals() {
    const s = this.state, MAXT = 280 - 60 - 16, msg = this.msgs()[s.mi], tw = s.tw || msg.length * 8.2, over = tw > MAXT;
    const w = s.open ? Math.round(60 + Math.min(tw, MAXT) + 18) : 56;
    const dur = Math.max(4, (tw - MAXT) / 28 + 3);
    return {
      rootRef: this.rootRef, txtRef: this.txtRef, click: () => { this.wake(); this.props.onOpen && this.props.onOpen(); }, poke: () => this.wake(), jc: 'left', mood: s.mood, still: !!this.rm, lx: s.lx, ly: s.ly,
      w, msg, mi: s.mi, txtO: s.open ? 1 : 0, txtD: s.open ? '0s' : '.3s',
      padL: over ? 10 : 0, padR: over ? 14 : 0, tx: over ? -(tw - MAXT) : 0, tick: over && s.open && !this.rm ? 'lnTick ' + dur.toFixed(1) + 's linear .6s infinite' : 'none',
      mask: over ? 'linear-gradient(90deg,transparent 0,#000 10px,#000 calc(100% - 14px),transparent)' : 'linear-gradient(90deg,#000 calc(100% - 12px),transparent)', rt: over ? 18 : 6,
      dotAnim: this.rm ? 'none' : 'seBreath 2.8s ease-in-out infinite'
    };
  }
}

export default Component;
