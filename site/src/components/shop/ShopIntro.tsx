'use client';
// R47 (owner: "where is the crazy bold entry?"). The old entry did play, but behind the loading screen, so nobody saw it. Now everything in the
// shop's top waits (html.se-pswitch, see shop-top.css) until the loading screen lifts; then the shop opens like the real one in Deira: its
// graphite steel shutter rolls up with a yellow rail, and the title, the search and the part families land one after another. About 1.2 s.
import React, { useEffect, useState } from 'react';
import { play } from '@/lib/sound';

export default function ShopIntro() {
  const [st, setSt] = useState<'wait' | 'go' | 'off'>('wait');
  useEffect(() => {
    if (!document.documentElement.classList.contains('se-pswitch') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setSt('off'); return; }
    let t = 0; const go = () => { setSt('go'); play('open'); t = window.setTimeout(() => setSt('off'), 1500); };
    window.addEventListener('se:page-in', go, { once: true });
    const safe = window.setTimeout(() => { if (!t) setSt('off'); }, 6500);
    return () => { window.removeEventListener('se:page-in', go); window.clearTimeout(t); window.clearTimeout(safe); };
  }, []);
  return st === 'off' ? null : <div className={'shut ' + st} aria-hidden="true"><i className="shut-s" /><i className="shut-r" /></div>;
}
