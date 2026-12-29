'use client';
// R11 (owner): the detail pages get the home page's materials. Every section gets the same quiet texture as on home
// (graphite: diamond plate + drifting yellow LED glow + grain; light: brushed grain + soft studio light; yellow: scan lines),
// a shine that follows the pointer, and the moving glow line on its top edge. Styles: dc-base.css (.se-tex) + cine.css.
import { useEffect } from 'react';

export default function PageLife() {
  useEffect(() => {
    if (location.pathname === '/' || location.pathname.startsWith('/staff')) return;
    const done = new WeakSet<Element>();
    const run = () => {
      document.querySelectorAll<HTMLElement>('#dc-root .sp-sec, #dc-root main > section').forEach((sec, k) => {
        if (done.has(sec) || sec.classList.contains('sp-cine') || sec.closest('.sp-cine')) return; done.add(sec);
        const t = sec.matches('.d, .g, .fq-sec, .ms-show') || sec.dataset.tone === 'dark' ? 'dark' : sec.classList.contains('y') ? 'yel' : 'light';
        if (!sec.querySelector(':scope > .se-tex')) {
          const d = document.createElement('div'); d.className = 'se-tex se-tex-' + t + (k % 2 ? ' r' : ''); d.setAttribute('aria-hidden', 'true');
          d.innerHTML = t === 'dark' ? '<i class="pl"></i><i class="st"></i><i class="led"></i><i class="gr"></i><i class="sh"></i>' : '<i class="gr"></i><i class="lt"></i><i class="sh"></i>';
          if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
          sec.style.isolation = 'isolate'; sec.prepend(d);
        }
        if (!sec.querySelector(':scope > .se-edge')) { const e = document.createElement('i'); e.className = 'se-edge'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--ed', (-(k * 1.7) % 7).toFixed(1) + 's'); sec.prepend(e); }
      });
    };
    // R36 H12 (owner: "lots of pages still lack proper animations, some elements don't move at all"): every block of a
    // section that has no animation of its own rises in, staggered, as it scrolls into view (headings first, then cards,
    // up to 12 per row group). Anything already on screen shows at once; nothing can stay hidden (safety sweep).
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // once it has risen, the element gets its own transforms back (hover lifts, tilts): the helper classes are removed
    const show = (el: HTMLElement) => { if (el.classList.contains('in')) return; el.classList.add('in'); window.setTimeout(() => { el.classList.remove('se-auto-rise', 'in'); el.style.removeProperty('--ar'); }, 1400); };
    const io = reduce ? null : new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target as HTMLElement); io && io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    const auto = () => {
      if (!io) return;
      document.querySelectorAll<HTMLElement>('#dc-root .sp-sec .sp-wrap, #dc-root main > section .sp-wrap').forEach((w) => {
        if (w.closest('.shop-main, .ak, [data-rise]:not(.in)') || w.dataset.auto) return; w.dataset.auto = '1';
        const kids = Array.from(w.children).filter((c) => !(c as HTMLElement).dataset.rise && !c.classList.contains('se-tex') && !c.classList.contains('se-edge')) as HTMLElement[];
        kids.forEach((c, k) => {
          const grid = c.children.length >= 3 && c.children.length <= 12 && /grid|flex/.test(getComputedStyle(c).display) ? (Array.from(c.children) as HTMLElement[]) : null;
          const list = grid || [c];
          list.forEach((el, j) => { if (el.dataset.rise) return; const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.92) return; el.classList.add('se-auto-rise'); el.style.setProperty('--ar', String(Math.min(8, (grid ? j : 0) + (grid ? 0 : k % 3)))); io.observe(el); });
        });
      });
    };
    const sweep = window.setInterval(() => document.querySelectorAll<HTMLElement>('.se-auto-rise:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.98) show(el); }), 400);
    run(); auto(); let n = 0; const iv = window.setInterval(() => { run(); auto(); if (++n > 12) window.clearInterval(iv); }, 1000);
    let pend: PointerEvent | null = null, rq = 0, cur: HTMLElement | null = null;
    const mv = (e: PointerEvent) => { pend = e; if (rq) return; rq = requestAnimationFrame(() => { rq = 0; const ev = pend; if (!ev) return; const sec = (ev.target as Element | null)?.closest?.('.sp-sec, main > section') as HTMLElement | null, tex = sec?.querySelector(':scope > .se-tex') as HTMLElement | null;
      if (cur && cur !== tex) cur.classList.remove('lit'); cur = tex; if (!tex || !sec) return; const b = sec.getBoundingClientRect(); tex.style.setProperty('--mx', (ev.clientX - b.left).toFixed(0) + 'px'); tex.style.setProperty('--my', (ev.clientY - b.top).toFixed(0) + 'px'); tex.classList.add('lit'); }); };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => { window.clearInterval(iv); window.clearInterval(sweep); io && io.disconnect(); window.removeEventListener('pointermove', mv); cancelAnimationFrame(rq); };
  }, []);
  return null;
}
