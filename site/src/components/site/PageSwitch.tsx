'use client';
// Owner R20 #12 (and #11): switching pages gets the same loading screen as the first visit (graphite, drifting words,
// the logo inside the yellow ring) with the page's name shown big and bold. The pre-paint script puts the graphite veil
// up before the first paint (html.se-pswitch), so the new page never flashes in half-built (the header LED used to run
// down the page on its own); this screen takes over, fills the ring as the page really loads, says "All set", then eases
// out while the page is already there underneath. About 1–3 s, never past 5 s. Not on the first home visit (that has
// the full loading screen), not for staff pages, not inside frames, not with reduced motion.
import React, { useEffect, useRef, useState } from 'react';
import { T } from '@/components/site/ui';
import LoaderOrbit from '@/components/site/LoaderOrbit';

const NAMES: Record<string, string> = {
  '': 'Home', shop: 'Shop', deals: 'Deals', repair: 'Repair Lab', wholesale: 'Wholesale', worldwide: 'Worldwide', story: 'Our story',
  membership: 'Sam Charge', brands: 'Brands', contact: 'Contact', account: 'My Bench', faq: 'Questions', legal: 'Terms', cookies: 'Cookies',
  payments: 'Payments', cart: 'Cart', samsoom: 'Ask Samsoom', notices: 'Site notices', complaints: 'Complaints', m: 'Phone model', p: 'Part',
};
const BG_ROWS = [['Quality', 'Warranty', 'Price'], ['Screens', 'Batteries', 'Cameras', 'Back covers'], ['Original', 'Tested', 'Same day'], ['Flex cables', 'Trade prices', 'Shipping'], ['Repairs', 'Worldwide', 'Wholesale']]; // R30 D2: five rows, so the drifting words fill a phone screen too
const MIN = 1.1, MAX = 3, HARD = 5, R = 70;

export default function PageSwitch() {
  const [on, setOn] = useState(false), [ready, setReady] = useState(false), [leaving, setLeaving] = useState(false);
  const [name, setName] = useState('');
  const ring = useRef<SVGCircleElement>(null), ringG = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains('se-pswitch')) return;
    setName(NAMES[location.pathname.split('/')[1] || ''] || 'Sam Electronics');
    setOn(true);
    // R22 #19 (owner: "opening the Shop or going back Home shows two logos crashing together"): the pre-paint placeholder
    // logo hides the moment this screen (with its own logo in the ring) is painted
    requestAnimationFrame(() => html.classList.add('se-ps-live'));
    const t0 = performance.now() / 1000, C = 2 * Math.PI * R;
    let raf = 0, shown = 0.06, last = 0, readyAt = 0, leaveAt = 0, fonts = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => (fonts = true));
    const pageReady = () => {
      if (!fonts || document.readyState !== 'complete') return false;
      const hd = document.querySelector('header');
      if (!hd || hd.getBoundingClientRect().height < 30) return false;
      // the images in the first screen have arrived
      return Array.from(document.querySelectorAll('main img, #dc-root img')).filter((im) => { const r = im.getBoundingClientRect(); return r.width > 40 && r.top < innerHeight && r.bottom > 0; }).every((im) => (im as HTMLImageElement).complete);
    };
    const frame = (now: number) => {
      const t = now / 1000, tm = t - t0, k = Math.min(12, Math.max(1, (t - (last || t)) * 60)); last = t;
      const done = (pageReady() && tm >= MIN) || tm >= MAX;
      const target = done ? 1 : Math.min(0.9, 0.1 + tm / MAX * 0.8);
      shown = done ? Math.min(1, shown + Math.max(0.02, (1 - shown) * 0.14) * k) : shown + (target - shown) * Math.min(1, 0.08 * k);
      const off = String(C * (1 - shown));
      if (ring.current) ring.current.style.strokeDashoffset = off;
      if (ringG.current) ringG.current.style.strokeDashoffset = off;
      if (done && shown >= 1 && !readyAt) { readyAt = t; setReady(true); }
      if (readyAt && t - readyAt >= 0.45 && !leaveAt) { leaveAt = t; setLeaving(true); html.classList.remove('se-pswitch', 'se-ps-live'); window.dispatchEvent(new CustomEvent('se:page-in')); }
      if (leaveAt && t - leaveAt >= 0.75) { setOn(false); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const hard = window.setTimeout(() => { html.classList.remove('se-pswitch', 'se-ps-live'); setOn(false); }, HARD * 1000);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(hard); };
  }, []);

  if (!on) return null;
  const C = 2 * Math.PI * R, nm = T(name);
  return (
    <div className="se-bootv ps-v" data-leaving={leaving ? '' : undefined} role="status" aria-live="polite">
      <div className="se-boot-bg" aria-hidden="true">
        {BG_ROWS.map((r, i) => { const w = r.map((x) => T(x)); const run = w.concat(w, w); return <div key={i} className={'sbk-row k' + i}><div className="sbk-track">{[0, 1].map((h) => <span key={h}>{run.map((x, j) => <b key={j} className={(i + j) % 4 === 1 ? 'lit' : ''}>{x}<i /></b>)}</span>)}</div></div>; })}
      </div>
      <div className="se-boot-c ps-c">
        <div className="ps-logo">
          <span className="se-boot-glow" aria-hidden="true" />
          <svg viewBox="0 0 160 160" width="160" height="160" aria-hidden="true" fill="none">
            <circle cx="80" cy="80" r={R} stroke="rgba(255,255,255,.08)" strokeWidth="2" />
            <circle ref={ringG} cx="80" cy="80" r={R} stroke="rgba(247,192,50,.22)" strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} />
            <circle ref={ring} cx="80" cy="80" r={R} stroke="#F7C032" strokeWidth="2" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} />
          </svg>
          <LoaderOrbit ready={ready} ring={R} />
          <img src="/assets/se-logo-320.webp" alt="" width={120} height={120} />
        </div>
        <b className="ps-name">{nm}</b>
        <span key={ready ? 'r' : 'l'} className={'ps-st' + (ready ? ' ready' : '')}>
          {ready ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg> : <i aria-hidden="true" />}
          {ready ? T('All set') : T('Loading') + '…'}
        </span>
      </div>
    </div>
  );
}
