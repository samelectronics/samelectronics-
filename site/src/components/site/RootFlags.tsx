'use client';
// Speed (owner: "the site keeps freezing when scrolling"): page-wide CSS rules such as `html:has(#finale)`,
// `body:has(.shop-grid) #faq .fq-q b` or `html:has([aria-modal="true"]) …` made the browser re-check the styles of every
// span, b, i and svg on the page whenever something those rules mention might have appeared or disappeared, dozens of
// times while scrolling. Those rules now read a class on <html> instead, set here: the few selectors are checked at most
// once per frame, and only when elements were added or removed (or a dialog's aria-modal changed).
import { useEffect } from 'react';
import { pressSparks } from '@/lib/press';

const FLAGS: [string, string][] = [
  ['se-f-ak', '.ak'],
  ['se-f-finale', '#finale'],
  ['se-f-fpscrim', '.fp-scrim'],
  ['se-f-shopgrid', '.shop-grid'],
  ['se-f-modal', '.sp-modal, .sp-veil, [aria-modal="true"]'],
  ['se-f-tqoffer', '.tq-offer'],
  ['se-f-veil', '.wc-veil, .sc2-veil, .st-veil, [aria-modal="true"]'],
];

export default function RootFlags() {
  useEffect(() => {
    const de = document.documentElement; let raf = 0;
    const check = () => { raf = 0; for (const [cls, sel] of FLAGS) { const on = !!document.querySelector(sel); if (de.classList.contains(cls) !== on) de.classList.toggle(cls, on); } };
    const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-modal'] });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => pressSparks(), []);
  return null;
}
