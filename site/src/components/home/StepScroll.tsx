'use client';
// Owner R18 #2 asked for a part-by-part glide on laptops; owner R20 #4: the wheel and touchpad must scroll freely
// (stop anywhere), so the glide now only answers the arrow-down key (and Page Down / Space; arrow-up goes back).
// A stop is the top of each Home section, plus in-between stops inside a section taller than the screen. The
// teardown and the Showcase keep their own step engines while they are pinned; fields, lists and pop-ups keep
// their keys. Phones and tablets scroll normally.
import { useEffect } from 'react';

const IDS = ['top', 'teardown', 'families', 'showcase', 'board', 'quality', 'deals', 'wholesale', 'repair', 'network', 'circuit', 'story', 'team', 'samsoom', 'social', 'visit', 'reviews', 'finale'];
const OWN = ['teardown', 'showcase']; // pinned stages with their own wheel steps
const NAV = 76, DUR = 720;
type W = Window & { __seOwnScroll?: boolean; __seRigHold?: boolean; __seCalmUntil?: number };

function innerScroller(t: EventTarget | null) {
  let el = t as HTMLElement | null, n = 0;
  while (el && el !== document.body && n++ < 14) {
    if (el.matches?.('[role="dialog"], [aria-modal="true"], [role="listbox"], textarea, select, input, .ss-drop, .nb-list, .shs, .sn2, [data-own-wheel]')) return true;
    const st = getComputedStyle(el);
    if ((st.overflowY === 'auto' || st.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) return true;
    if ((st.overflowX === 'auto' || st.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 2) return true;
    el = el.parentElement;
  }
  return false;
}

function stops() {
  const out: number[] = [], vh = innerHeight - NAV, y0 = scrollY;
  IDS.forEach((id) => {
    const s = document.getElementById(id); if (!s || !s.offsetHeight) return;
    const r = s.getBoundingClientRect(), top = Math.round(y0 + r.top - NAV), bot = Math.round(y0 + r.bottom - innerHeight);
    out.push(Math.max(0, top));
    if (OWN.includes(id)) return; // the pinned stage steps itself; the stepper only brings you to its top
    // a pinned film that lists its own stops (owner R18 #30, the Story: one scroll = one year, never 70% at once)
    const film = s.querySelector<HTMLElement>('[data-steps]');
    if (film) { const fr = film.getBoundingClientRect(), ft = y0 + fr.top, range = Math.max(1, film.offsetHeight - innerHeight); (film.dataset.steps || '').split(',').map(Number).forEach((f) => out.push(Math.round(ft + range * f))); out.push(bot); return; }
    for (let y = top + vh * 0.82; y < bot - vh * 0.3; y += vh * 0.82) out.push(Math.round(y));
    if (bot > top + vh * 0.35) out.push(bot); // a section only a little taller than the screen gets no tiny extra stop
  });
  const max = document.documentElement.scrollHeight - innerHeight;
  return Array.from(new Set(out.map((y) => Math.min(max, y)))).sort((a, b) => a - b);
}

function inOwn() {
  return OWN.some((id) => { const s = document.getElementById(id); if (!s) return false; const r = s.getBoundingClientRect(); return r.top <= NAV + 6 && r.bottom > innerHeight + 6; });
}

export default function StepScroll() {
  useEffect(() => {
    const w = window as W;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0, busyUntil = 0;
    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const glide = (to: number) => {
      cancelAnimationFrame(raf);
      const from = scrollY, d = to - from, t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : DUR;
      w.__seOwnScroll = true; busyUntil = t0 + dur;
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, from + d * ease(k));
        if (k < 1) raf = requestAnimationFrame(step); else { w.__seOwnScroll = false; }
      };
      raf = requestAnimationFrame(step);
    };
    // Owner (R20 #4): the wheel and touchpad scroll FREELY again (stop anywhere). Playing the page part by part is
    // only for the laptop arrow-down key (and Page Down / Space); arrow-up / Page Up go back one stop.
    const onKey = (e: KeyboardEvent) => {
      if (location.pathname !== '/' || innerWidth < 1024 || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const k = e.key, down = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey), up = k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey);
      if (!down && !up) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || t.matches?.('input, textarea, select, button, [role="listbox"], [role="slider"]'))) return;
      if (innerScroller(e.target) || document.documentElement.classList.contains('se-boot')) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (inOwn()) return; // the teardown / Showcase stage is pinned: its own steps
      const now = performance.now();
      e.preventDefault();
      if (now < busyUntil) return;
      const dir = down ? 1 : -1, y = scrollY, list = stops();
      const to = dir > 0 ? list.find((s) => s > y + 8) : [...list].reverse().find((s) => s < y - 8);
      if (to === undefined) return;
      if (w.__seRigHold && dir > 0) return;
      glide(to);
    };
    const stop = () => { cancelAnimationFrame(raf); w.__seOwnScroll = false; busyUntil = 0; };
    // registered a moment after the sections, so their own wheel handlers (teardown, Showcase, rig) run first
    const onWheel = () => { if (raf && performance.now() < busyUntil) stop(); }; // a wheel turn takes over a glide
    const t = window.setTimeout(() => { window.addEventListener('keydown', onKey); }, 1200);
    window.addEventListener('wheel', onWheel, { passive: true }); window.addEventListener('mousedown', stop);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); window.removeEventListener('wheel', onWheel); window.removeEventListener('mousedown', stop); stop(); };
  }, []);
  return null;
}
