'use client';
// Phone header, row 2: Shop · Repair · Wholesale · Contact under the brand and controls (shown on phones only, see hero-final.css).
// Scrolling down tucks the row away, scrolling up (or the small tab left behind) brings it back. The header is fixed, so
// tucking it never moves the page.
import { useEffect, useRef, useState } from 'react';
import { t } from '@/dc/runtime';

type L = { label: string; href: string };
export default function NavR2({ links }: { links: L[] }) {
  const [off, setOff] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let last = window.scrollY, acc = 0;
    const set = (v: boolean) => { document.documentElement.classList.toggle('se-r2-off', v); setOff(v); };
    const on = () => {
      const y = window.scrollY, dy = y - last; last = y;
      if (y < 80) { acc = 0; set(false); return; }
      if (((window as any).__seJumpUntil || 0) > performance.now()) { acc = 0; return; } // a menu or section jump never flips the row
      acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
      if (acc > 28) set(true); else if (acc < -14) set(false);
    };
    const open = () => set(false);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('se:header-open', open);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('se:header-open', open); document.documentElement.classList.remove('se-r2-off'); };
  }, []);
  return (
    <>
      <nav ref={ref} className="se-r2" aria-label="Shortcuts">
        {links.map((l) => (
          <a key={l.href} href={l.href}>{t(l.label)}</a>
        ))}
      </nav>
      <button type="button" className="se-r2-tab" aria-label="Show shortcuts" aria-hidden={!off} tabIndex={off ? 0 : -1} onClick={() => { document.documentElement.classList.remove('se-r2-off'); setOff(false); }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
    </>
  );
}
