'use client';
// R40 H3 / H38 / H39 / H40 (owner: "keep Samsoom like the pop-up of welcome", "wide horizontally", "Samsoom's frame must share
// one rule"): the one pop-up family for changing something on the site. Samsoom stands full-body on his lit graphite stage,
// always at the same size and never cropped into a circle; the wide white side tells what is happening. It always has an X,
// Escape and a click outside close it, and the closing timer waits while the mouse rests on it or a finger is down.
import React, { useEffect, useRef } from 'react';

export default function StageCard({ out, done, wide, label, lang, dir, sam, badge, eyebrow, title, children, pct, closeLabel, onClose, hold }: {
  out?: boolean; done?: boolean; wide?: boolean; label: string; lang?: string; dir?: 'rtl' | 'ltr'; sam?: React.ReactNode; badge?: React.ReactNode; eyebrow: React.ReactNode; title: string;
  children?: React.ReactNode; pct?: number; closeLabel: string; onClose: () => void; hold?: (on: boolean) => void;
}) {
  const cb = useRef(onClose); cb.current = onClose;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cb.current(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  // closing with the X removes the card from under the mouse, so 'leave' never comes: always hand the timer back
  const hd = useRef(hold); hd.current = hold;
  useEffect(() => { if (out) hd.current?.(false); return () => hd.current?.(false); }, [out]);
  return (
    <div className={'sgp-veil' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-live="polite" aria-label={label} onClick={onClose}>
      <div className={'sgp' + (done ? ' done' : '') + (wide ? ' wide' : '') + (sam ? '' : ' solo')} lang={lang} dir={dir} onClick={(e) => e.stopPropagation()}
        onPointerEnter={() => hold?.(true)} onPointerLeave={() => hold?.(false)} onPointerDown={() => hold?.(true)} onPointerUp={(e) => { if (e.pointerType !== 'mouse') hold?.(false); }}>
        {sam ? <span className="sgp-st" aria-hidden="true"><i className="sgp-spot" /><i className="sgp-fl" /><span className="sgp-sam">{sam}</span>{badge ? <i className="sgp-bdg">{badge}</i> : null}</span> : null}
        <span className="sgp-b">
          <small className="sgp-eb">{eyebrow}</small>
          <b className="sgp-h">{title}</b>
          {children}
          {pct !== undefined ? <span className="sgp-m" aria-hidden="true"><span className="sgp-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span><em dir="ltr">{done ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path pathLength="1" d="M5 12.5l4.6 4.6L19 7.5" /></svg> : pct + '%'}</em></span> : null}
        </span>
        <button type="button" className="sgp-x" aria-label={closeLabel} onClick={onClose}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
    </div>
  );
}
