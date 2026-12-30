'use client';
// R16 · rule 7 (owner: "the i for info is not constant, every one is different; same box sizes, fonts, look; light and dark
// with the system; the same size as the text; it must always open on hover or press, on a safe side where it won't crash into
// other things and has enough space; Samsoom explains it, with a read more").
//
// ONE info button for the whole site (the Home cards and the Shop use it; the old Home popover now renders this):
//  · the button is 1.2em, so it is as big as the words it sits in, and it takes the colour of the surface (works on
//    graphite, white and yellow without a variant);
//  · it opens on hover (mouse) or tap, in a fixed-position card portalled to <body>, so no container can cut it off;
//  · the card measures the screen: below the button when there is room, above otherwise, never under the header and never
//    past the side of the screen; its arrow points back at the button;
//  · inside: Samsoom in his circle, a title, one short note, optional rows (Quality, Warranty), and "Read more →".
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { T } from '@/components/site/ui';
import LiveSam from '@/components/samsoom/LiveSam';
import { play } from '@/lib/sound';

export const INFO: Record<string, { t: string; more?: string }> = {
  grade: { t: 'The grade is the quality of the part. Original is the maker’s own part; OLED and Incell are strong replacements; AAA and below are budget options. Every grade has its own warranty.', more: '/brands#grades' },
  maker: { t: 'The manufacturer is the factory that made the part. Some make the original parts for the brands, others make replacements. We list each one by name so you always know what you get.', more: '/brands#makers' },
  quality: { t: 'Quality groups the grades: Original, high-quality replacements and budget parts. Pick one to see only those.', more: '/brands#grades' },
  warranty: { t: 'Each grade carries its own warranty, written on your invoice. Keep the part in its original state to claim it.', more: '/notices' },
  system: { t: 'The site adds these details for our team (your reference, the page, the time and your device), so we can answer fast. You cannot change them; your own words go in the box above.', more: '/notices' },
};

type Props = { k?: string; title?: string; text?: string; rows?: [string, string][]; more?: string; side?: 'bottom' | 'top' };
type At = { left: number; top: number; up: boolean; arrow: number; w: number; maxHeight: number };

export default function InfoTip({ k, title, text, rows, more, side }: Props) {
  const it = k ? INFO[k] : undefined, body = text ?? it?.t, href = more ?? it?.more;
  const heading = title ?? ({ grade: 'Grade', maker: 'Manufacturer', quality: 'Quality', warranty: 'Warranty', system: 'System details' } as Record<string, string>)[k ?? ''];
  const btn = useRef<HTMLButtonElement>(null), card = useRef<HTMLDivElement>(null), y0 = useRef(0), hov = useRef(0), viaHover = useRef(false), pinned = useRef(false);
  const [at, setAt] = useState<At | null>(null);
  useEffect(() => {
    if (!at) return;
    const close = (e: Event) => { if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return; if ((e.type === 'pointerdown' || e.type === 'scroll') && (e.target as Element).closest?.('.se-itp, .se-i')) return;
      // a tiny movement of the page (a touchpad brush) keeps the note open and lets it follow its button; a real scroll closes it
      if (e.type === 'scroll' && btn.current) { const y = btn.current.getBoundingClientRect().top, d = y - y0.current; if (Math.abs(d) < 48) { const c = card.current; if (c) c.style.top = at.top + d + 'px'; return; } }
      pinned.current = false; viaHover.current = false; setAt(null); };
    window.addEventListener('pointerdown', close, true); window.addEventListener('keydown', close); window.addEventListener('scroll', close, { capture: true, passive: true }); window.addEventListener('resize', close);
    return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('keydown', close); window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [at]);
  if (!body) return null;
  const show = () => {
    const b = btn.current; if (!b) return; const r = b.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    y0.current = r.top; const w = Math.min(320, vw - 24), cx = r.left + r.width / 2, left = Math.max(12, Math.min(vw - w - 12, cx - w / 2));
    const header = 76, below = vh - r.bottom, above = r.top - header;
    // prefer below; go above only when below is too short AND above has more room; the header is never covered
    const up = below < 230 && above > below || side === 'top' && above > 230;
    setAt({ left, top: up ? r.top - 12 : r.bottom + 12, up, arrow: Math.max(18, Math.min(w - 18, cx - left)), w, maxHeight: Math.max(100, (up ? above : below) - 24) });
  };
  // a press while the hover card is already open keeps it open (pinned) instead of closing it; a second press closes it
  const toggle = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); window.clearTimeout(hov.current); if (at && viaHover.current && !pinned.current) { pinned.current = true; return; } if (at) { setAt(null); pinned.current = false; viaHover.current = false; play('close'); } else { viaHover.current = false; pinned.current = true; show(); play('open'); } };
  const enter = () => { window.clearTimeout(hov.current); if (!at && window.matchMedia('(hover: hover)').matches) hov.current = window.setTimeout(() => { viaHover.current = true; pinned.current = false; show(); }, 160); };
  const leave = () => { window.clearTimeout(hov.current); if (pinned.current) return; hov.current = window.setTimeout(() => setAt(null), 240); };
  return (
    <>
      <button ref={btn} type="button" className={'se-i' + (at ? ' on' : '')} aria-expanded={!!at} aria-label={T('What does this mean?') as string} onClick={toggle} onMouseEnter={enter} onMouseLeave={leave}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6" /><circle cx="12" cy="7.6" r="1.1" fill="currentColor" stroke="none" /></svg>
      </button>
      {at && typeof document !== 'undefined' ? createPortal(
        <div ref={card} className={'se-itp' + (at.up ? ' up' : '')} role="dialog" aria-label={T(heading || 'What does this mean?')} style={{ left: at.left, top: at.top, width: at.w, maxHeight: at.maxHeight, overflowY: 'auto', boxSizing: 'border-box', ['--arrow' as string]: at.arrow + 'px' }} onMouseEnter={() => window.clearTimeout(hov.current)} onMouseLeave={leave}>
          <span className="se-itp-sam" aria-hidden="true"><LiveSam fit size={52} mood="paper" rest={1600} />{/* R22 #13: he is busy reading the details, not standing waving */}</span>
          {heading ? <b className="se-itp-h">{T(heading)}</b> : null}
          <button type="button" className="se-itp-x" aria-label={T('Close') as string} onClick={() => { pinned.current = false; viaHover.current = false; setAt(null); play('close'); }}><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <span className="se-itp-b">{T(body)}</span>
          {rows && rows.length ? <dl className="se-itp-r">{rows.map(([a, v]) => <React.Fragment key={a}><dt>{T(a)}</dt><dd>{T(v)}</dd></React.Fragment>)}</dl> : null}
          {href ? <a className="se-itp-m" href={href} onClick={() => setAt(null)}>{T('Read more')}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a> : null}
        </div>, document.body) : null}
    </>
  );
}
