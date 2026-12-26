'use client';
// owner (doc 1, Shop): "the sort shows the browser's own two frames and plain options; it must be customised to the website's
// colours and look". A real listbox in the site's style: the current choice in the toolbar pill, a white sheet with a yellow
// edge, one row per option with a check on the current one, keyboard and outside-click friendly.
import React, { useEffect, useRef, useState } from 'react';
import { T } from '@/components/site/ui';

export default function SortMenu<K extends string>({ value, options, onChange }: { value: K; options: [K, string][]; onChange: (k: K) => void }) {
  const [open, setOpen] = useState(false), [hi, setHi] = useState(0), box = useRef<HTMLSpanElement>(null);
  const cur = options.find(([k]) => k === value) || options[0];
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);
  const pick = (k: K) => { onChange(k); setOpen(false); };
  const key = (e: React.KeyboardEvent) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setHi(Math.max(0, options.findIndex(([k]) => k === value))); setOpen(true); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[hi][0]); }
  };
  return (
    <span ref={box} className={'shop-sort sm-wrap' + (open ? ' open' : '')}>
      <span className="sm-k">{T('Sort')}</span>
      <button type="button" className="sm-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => { setHi(Math.max(0, options.findIndex(([k]) => k === value))); setOpen((o) => !o); }} onKeyDown={key}>
        <b>{T(cur[1])}</b>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open ? (
        <div className="sm-sheet" role="listbox" aria-label={T('Sort')}>
          {options.map(([k, l], i) => (
            <button key={k} type="button" role="option" aria-selected={k === value} className={'sm-opt' + (k === value ? ' on' : '') + (i === hi ? ' hi' : '')} onMouseEnter={() => setHi(i)} onClick={() => pick(k)}>
              <em>{T(l)}</em>
              {k === value ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg> : null}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}
