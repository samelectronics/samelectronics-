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
    let raf = 0, px = 0, py = 0;
    const own = (sec: HTMLElement) => sec.id === 'top' || !!sec.querySelector(':scope [data-hero-glow]');
    const ensure = (sec: HTMLElement) => {
      let g = sec.querySelector<HTMLElement>(':scope > .se-mglow');
      if (g) return g;
      const cs = getComputedStyle(sec);
      if (cs.position === 'static') sec.style.position = 'relative';
      sec.style.isolation = 'isolate';
      g = document.createElement('div'); g.className = 'se-mglow'; g.setAttribute('aria-hidden', 'true'); g.appendChild(document.createElement('i'));
      if (isYellow(cs.backgroundColor) || sec.dataset.tone === 'yellow') g.dataset.y = '1';
      // white or graphite is read from the title's own colour, not from data-tone: Team is white and Samsoom graphite, whatever the tag says
      let h: Element | null = sec.querySelector('h2, h1, h3'); while (h && h.firstElementChild && !(h.firstChild?.nodeType === 3 && h.firstChild.textContent?.trim())) h = h.firstElementChild; const hc = h && getComputedStyle(h).color.match(/\d+(\.\d+)?/g); if (hc) g.dataset.g = +hc[0] + +hc[1] + +hc[2] > 420 ? 'dark' : 'white';
      sec.prepend(g); return g;
    };
    // R41 (C1, E1: "the glow is cut in an ugly way between sections… let it continue smoothly or slowly fade"): one light in
    // the page, not one per section. Every section the light reaches is lit at the same point of the screen, so it runs
    // across a border without a cut; it follows the mouse with a soft ease and keeps its place while the page scrolls.
    let on = false, gx = 0, gy = 0, last = 0, list: HTMLElement[] = [], listAt = 0; const lit = new Set<HTMLElement>(), R = 360;
    const sections = () => { const n = performance.now(); if (n - listAt > 1500 || !list.length) { listAt = n; list = [...document.querySelectorAll<HTMLElement>('section, footer')].filter((e) => !e.parentElement?.closest('section, footer, [role="dialog"]') && !own(e)); } return list; };
    const off = () => { on = false; lit.forEach((s) => { s.classList.remove('se-mg-on'); s.style.removeProperty('--mgk'); }); lit.clear(); };
    const place = (n: number) => {
      raf = 0; if (!on) return; const k = Math.min(1, 1 - Math.exp(-Math.min(60, n - last || 16) / 70)); last = n; gx += (px - gx) * k; gy += (py - gy) * k;
      sections().forEach((sec) => { const r = sec.getBoundingClientRect(), hit = r.height > 0 && r.top < gy + R && r.bottom > gy - R && r.top < innerHeight && r.bottom > 0;
        if (hit) { const g = ensure(sec); g.style.setProperty('--mgx', (gx - r.left).toFixed(1) + 'px'); g.style.setProperty('--mgy', (gy - r.top).toFixed(1) + 'px'); if (sec.id === 'teardown') { const st = sec.style; st.setProperty('--mgx', (gx - r.left).toFixed(1) + 'px'); st.setProperty('--mgb', (r.bottom - gy).toFixed(1) + 'px'); st.setProperty('--mgk', '.3'); } if (!lit.has(sec)) { lit.add(sec); requestAnimationFrame(() => { if (on && lit.has(sec)) sec.classList.add('se-mg-on'); }); } }
        else if (lit.has(sec)) { lit.delete(sec); sec.style.removeProperty('--mgk'); sec.classList.remove('se-mg-on'); } });
      if (Math.abs(px - gx) + Math.abs(py - gy) > 0.4) raf = requestAnimationFrame(place);
    };
    const wake = () => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(place); } };
    const move = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      // R16 rule 5 (owner: "no mouse glow in serious work places: shop, Samsoom, filters"): never in work areas
      if (WORK.test(location.pathname) || (e.target as Element | null)?.closest?.('[role="dialog"], [aria-modal="true"], [data-no-glow]')) { off(); return; }
      px = e.clientX; py = e.clientY; if (!on) { on = true; gx = px; gy = py; } wake();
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
    window.addEventListener('blur', off); window.addEventListener('scroll', wake, { passive: true });
    return () => { window.removeEventListener('scroll', wake); off(); document.removeEventListener('pointermove', move); document.removeEventListener('mouseout', out); document.removeEventListener('touchstart', tmove); document.removeEventListener('touchmove', tmove); document.removeEventListener('touchend', tend); document.removeEventListener('touchcancel', tend); window.removeEventListener('blur', off); clearTimeout(lift); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
