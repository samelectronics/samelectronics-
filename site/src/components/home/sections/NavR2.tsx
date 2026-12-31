'use client';
// Phone header, row 2: Shop · Repair · Wholesale · Contact under the brand and controls (shown on phones only, see hero-final.css).
// Scrolling down tucks the row away, scrolling up (or the small tab left behind) brings it back. The header is fixed, so
// tucking it never moves the page.
import { T } from '@/components/site/ui';
import { useEffect, useRef, useState } from 'react';
import { t } from '@/dc/runtime';

type L = { label: string; href: string };
// R32: each shortcut carries its small line icon (the laptop's icon style: 1.8 stroke, round caps), in brand yellow
const ICO: Record<string, string> = {
  shop: 'M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0',
  repair: 'M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.6-.6-2.3z',
  wholesale: 'M3 9l9-5 9 5-9 5zM3 9v7l9 5 9-5V9M12 14v7',
  contact: 'M4 5h16v11H9l-5 4z',
};
const ico = (href: string) => ICO[(href.split('/')[1] || '').split(/[?#]/)[0]];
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
  const wrap = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState('');
  // long translations: tighten (t1, t2), then scroll with an edge fade; focus brings the whole label into view
  useEffect(() => {
    const el = ref.current, w = wrap.current; if (!el || !w) return;
    setPath(location.pathname);
    const fit = () => {
      el.classList.remove('t1', 't2', 'sc');
      for (const c of ['t1', 't2', 't3']) { if (el.scrollWidth <= el.clientWidth + 1) break; el.classList.add(c); }
      if (el.scrollWidth > el.clientWidth + 1) el.classList.add('sc');
      more();
    };
    const more = () => {
      const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft);
      w.classList.toggle('more', max > 1 && x < max - 2);
    };
    const ro = new ResizeObserver(fit); ro.observe(el);
    const mo = new MutationObserver(fit); mo.observe(el, { childList: true, subtree: true, characterData: true });
    el.addEventListener('scroll', more, { passive: true });
    el.addEventListener('focusin', (e) => (e.target as HTMLElement).scrollIntoView({ inline: 'nearest', block: 'nearest' }));
    fit();
    document.fonts?.ready.then(fit);
    return () => { ro.disconnect(); mo.disconnect(); el.removeEventListener('scroll', more); };
  }, [links.length]);
  return (
    <>
      <div ref={wrap} className="se-r2-wrap">
      <nav ref={ref} className="se-r2" aria-label="Shortcuts">
        {links.map((l) => (
          <a key={l.href} href={l.href} aria-current={path && path.startsWith(l.href) ? 'true' : undefined}>
            {ico(l.href) ? <svg className="se-r2-i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ico(l.href)} /></svg> : null}
            <span>{t(l.label)}</span>
          </a>
        ))}
      </nav>
      </div>
      <button type="button" className="se-r2-tab" aria-label={T('Show shortcuts')} aria-hidden={!off} tabIndex={off ? 0 : -1} onClick={() => { document.documentElement.classList.remove('se-r2-off'); setOff(false); }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
    </>
  );
}
