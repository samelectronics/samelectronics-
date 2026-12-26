'use client';
import { useEffect, useRef, type RefObject } from 'react';

/**
 * Speed pass: an interval that only ticks while the tab is visible and, when a root element is given, while that
 * element is on screen. Nothing about how the page looks changes while the user is watching it; a hidden tab or a
 * scrolled-away section simply stops re-rendering.
 */
export function useTick(fn: () => void, ms: number, root?: RefObject<Element | null>, on = true) {
  const f = useRef(fn); f.current = fn;
  useEffect(() => {
    if (!on) return;
    let vis = true, io: IntersectionObserver | null = null;
    const el = root?.current;
    if (el && typeof IntersectionObserver !== 'undefined') { io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '80px' }); io.observe(el); }
    const iv = window.setInterval(() => { if (vis && !document.hidden) f.current(); }, ms);
    return () => { window.clearInterval(iv); io?.disconnect(); };
  }, [ms, on, root]);
}
