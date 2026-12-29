'use client';
// R40 (owner, 29 Dec: "keep them all like the old style, just make sure the design and layout is nice; Samsoom on the side is only for
// the welcome, pick your language"): the one pop-up family. Always in the centre of the screen; Samsoom stands in his round studio on top
// of the card, everything under him is centred. It always has an X, Escape and a click outside close it, and the closing timer waits while the mouse rests on it or a finger is down.
import React, { useEffect, useRef } from 'react';

export default function StageCard({ out, done, wide, label, lang, dir, sam, badge, title, children, pct, closeLabel, onClose, hold, bdg }: {
  out?: boolean; done?: boolean; wide?: boolean; label: string; lang?: string; dir?: 'rtl' | 'ltr'; sam?: React.ReactNode; badge?: React.ReactNode; bdg?: string; title: string;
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
        {sam ? <span className="sgp-st" aria-hidden="true"><span className="sgp-c"><i className="sgp-fl" /><span className="sgp-sam">{sam}</span></span>{badge ? <i className={'sgp-bdg' + (bdg ? ' ' + bdg : '')}>{badge}</i> : null}</span> : null}
        <span className="sgp-b">
          <b className="sgp-h">{title}</b>
          {children}
          {pct !== undefined ? <span className="sgp-m" aria-hidden="true"><span className="sgp-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span><em dir="ltr">{done ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path pathLength="1" d="M5 12.5l4.6 4.6L19 7.5" /></svg> : pct + '%'}</em></span> : null}
        </span>
        <button type="button" className="sgp-x" aria-label={closeLabel} onClick={onClose}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
    </div>
  );
}
