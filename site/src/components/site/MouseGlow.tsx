'use client';
// Owner (R10): "make sure the mouse effect making the glow appear in the background, faded, always works everywhere like
// home hero". One soft light follows the cursor over whichever section (or the footer) it is on, on every page. It sits
// behind the section's content (never over text), only shows while the mouse is actually over that section, and fades
// out when it leaves, so no glow ever sits parked in a corner. Yellow light on graphite and white sections, a white
// light on yellow sections. The hero keeps its own glow. Touch screens have no cursor, so nothing runs there.
import { useEffect } from 'react';

const isYellow = (c: string) => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return false; const [r, g, b, a] = m.map(Number); return (a === undefined || a > 0.5) && r > 200 && g > 140 && b < 120; };

const WORK = /^\/(shop|cart|samsoom|account|staff|checkout|p\/|m(\/|$)|deals)/;

export default function MouseGlow() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const touch = window.matchMedia('(hover: none)').matches;
    let cur: HTMLElement | null = null, raf = 0, px = 0, py = 0;
    const own = (sec: HTMLElement) => sec.id === 'top' || !!sec.querySelector(':scope [data-hero-glow]');
    const ensure = (sec: HTMLElement) => {
      let g = sec.querySelector<HTMLElement>(':scope > .se-mglow');
      if (g) return g;
      const cs = getComputedStyle(sec);
      if (cs.position === 'static') sec.style.position = 'relative';
      sec.style.isolation = 'isolate';
      g = document.createElement('div'); g.className = 'se-mglow'; g.setAttribute('aria-hidden', 'true'); g.appendChild(document.createElement('i'));
      if (isYellow(cs.backgroundColor) || sec.dataset.tone === 'yellow') g.dataset.y = '1';
      sec.prepend(g); return g;
    };
    // R16 rule 5 (owner: "the glow is cut in an ugly way between sections"): the light fades out as the pointer nears a
    // section's top or bottom edge, so it is never sliced by the next section
    const place = () => { raf = 0; if (!cur) return; const r = cur.getBoundingClientRect(); cur.style.setProperty('--mgx', Math.round(px - r.left) + 'px'); cur.style.setProperty('--mgy', Math.round(py - r.top) + 'px'); cur.style.setProperty('--mgo', Math.max(0, Math.min(1, Math.min(py - r.top, r.bottom - py) / 170)).toFixed(3)); };
    const off = () => { if (cur) cur.classList.remove('se-mg-on'); cur = null; };
    const move = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      // R16 rule 5 (owner: "no mouse glow in serious work places: shop, Samsoom, filters"): never in work areas
      if (WORK.test(location.pathname) || (e.target as Element | null)?.closest?.('[role="dialog"], [aria-modal="true"], [data-no-glow]')) { off(); return; }
      px = e.clientX; py = e.clientY;
      const t = e.target as Element | null, sec = (t && t.closest ? (t.closest('section, footer') as HTMLElement | null) : null);
      if (sec !== cur) { off(); if (!sec || own(sec)) return; ensure(sec); place(); cur = sec; place(); requestAnimationFrame(() => sec.classList.add('se-mg-on')); }
      if (!raf) raf = requestAnimationFrame(place);
    };
    const out = (e: MouseEvent) => { if (!e.relatedTarget) off(); };
    // touch: the same light follows a finger and fades a moment after it lifts
    let lift = 0;
    const tmove = (e: TouchEvent) => {
      const t = e.touches[0]; if (!t) return; clearTimeout(lift);
      move({ pointerType: 'mouse', clientX: t.clientX, clientY: t.clientY, target: e.target } as unknown as PointerEvent);
    };
    const tend = () => { clearTimeout(lift); lift = window.setTimeout(off, 900); };
    if (touch) { document.addEventListener('touchstart', tmove, { passive: true }); document.addEventListener('touchmove', tmove, { passive: true }); document.addEventListener('touchend', tend, { passive: true }); document.addEventListener('touchcancel', tend, { passive: true }); }
    else { document.addEventListener('pointermove', move, { passive: true }); document.addEventListener('mouseout', out); }
    window.addEventListener('blur', off);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('mouseout', out); document.removeEventListener('touchstart', tmove); document.removeEventListener('touchmove', tmove); document.removeEventListener('touchend', tend); document.removeEventListener('touchcancel', tend); window.removeEventListener('blur', off); clearTimeout(lift); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
