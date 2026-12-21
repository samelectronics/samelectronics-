'use client';
// R20 item 16 (owner: "the currency AED/EUR/USD should have a Samsoom loading animation like the language pop-up: real
// glasses, paperwork pulled from his back, reading it facing to the side, not 2D"). Mounted once in the layout, so every
// page gets it. It opens whenever the display currency changes (setPrefs fires 'se:prefs'):
//   0.0s  he reaches behind his back, straining, a dust puff behind him
//   0.9s  pulls out the printed rate sheet, puts his reading glasses on, turns to his side and reads it (eyes scanning)
//   3.2s  the rate is checked: he looks at you, the badge ticks, "Prices now in …"
// It closes by itself after the tick, or on a click / Escape.
import React, { useEffect, useRef, useState } from 'react';
import SESamsoom from '@/components/dc/SESamsoom';
import { prefs, RATES, type Currency } from '@/lib/prefs';
import { play, playRise } from '@/lib/sound';

type Phase = 'off' | 'load' | 'done' | 'out';
const NAME: Record<Currency, string> = { AED: 'Prices now in UAE dirham.', EUR: 'Prices now in euro.', USD: 'Prices now in US dollar.' };
const SIGN: Record<Currency, string> = { AED: 'AED', EUR: '€', USD: '$' };
// R22 #11: each currency is shown with its flag and full name
const FLAG: Record<Currency, string> = { AED: '/flags/ae.svg', EUR: '/flags/eu.svg', USD: '/flags/us.svg' };
const FULL: Record<Currency, string> = { AED: 'UAE dirham', EUR: 'Euro', USD: 'US dollar' };
const fmtIn = (c: Currency, aedAmt: number) => { const v = c === 'AED' ? aedAmt : aedAmt * RATES[c]; return (c === 'AED' ? 'AED ' : SIGN[c]) + v.toFixed(c === 'AED' ? 0 : 2); };
function Chip({ c, on }: { c: Currency; on?: boolean }) {
  return <span className={'cur-chip' + (on ? ' on' : '')}><img src={FLAG[c]} alt="" aria-hidden="true" /><span><b dir="ltr">{c}</b><small>{FULL[c]}</small></span></span>;
}
// reading frames: eyes run along the lines of the sheet, left to right, then drop a line
const READ = [
  { lx: 0.35, ly: 0.35 }, { lx: 0.75, ly: 0.35 }, { lx: 0.35, ly: 0.55 }, { lx: 0.8, ly: 0.55 }, { lx: 0.4, ly: 0.75 },
];

function ReadSam({ t }: { t: number }) {
  if (t < 900) {
    return (
      <span className="fx-sam">
        <span className="fx-cloud r" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <span className="fx-strain r" aria-hidden="true"><i /><i /><i /></span>
        <SESamsoom mood="idle" reach="R" tongue squint lookX={-0.6} lookY={-0.3} size={88} />
      </span>
    );
  }
  const f = READ[Math.floor((t - 900) / 460) % READ.length];
  return (
    <span className="fx-sam cur-side">
      <SESamsoom mood="paper" glasses lookX={f.lx} lookY={f.ly} size={88} />
    </span>
  );
}

export default function CurrencyPop() {
  const [phase, setPhase] = useState<Phase>('off');
  const [cur, setCur] = useState<Currency>('AED'), [from, setFrom] = useState<Currency>('AED');
  const [t, setT] = useState(0);
  const last = useRef<Currency | null>(null);
  const timers = useRef<number[]>([]);
  const raf = useRef(0);

  useEffect(() => {
    last.current = prefs().currency;
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); };
    const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    const close = () => { clear(); setPhase((p) => (p === 'off' ? p : 'out')); later(260, () => setPhase('off')); };
    const onPrefs = (e: Event) => {
      const c = ((e as CustomEvent).detail?.currency || prefs().currency) as Currency;
      if (c === last.current) return; // live rate refreshes fire the same event with the same currency
      const prev = last.current || 'AED';
      last.current = c;
      clear(); setFrom(prev); setCur(c); setPhase('load'); setT(0);
      play('open');
      // a rising note every 10% of the bar, the "ta TA!" at 100%
      let step = -1;
      const t0 = performance.now();
      const tick = (n: number) => { const d = n - t0; setT(d); const st = Math.min(10, Math.floor((d / 3200) * 10)); if (st > step && d > 120) { step = st; playRise(st, 11); } if (d < 3200) raf.current = requestAnimationFrame(tick); else { if (step < 10) playRise(10, 11); setPhase('done'); } };
      raf.current = requestAnimationFrame(tick);
      later(5000, close);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    (window as unknown as { __seCurClose?: () => void }).__seCurClose = close;
    window.addEventListener('se:prefs', onPrefs);
    window.addEventListener('keydown', onKey);
    return () => { clear(); window.removeEventListener('se:prefs', onPrefs); window.removeEventListener('keydown', onKey); };
  }, []);

  if (phase === 'off') return null;
  const done = phase === 'done' || phase === 'out';
  const pct = Math.min(100, Math.round((t / 3200) * 100));
  const rate = cur === 'AED' ? '' : '1 AED = ' + RATES[cur].toFixed(4) + ' ' + cur;
  const onClose = () => (window as unknown as { __seCurClose?: () => void }).__seCurClose?.();
  return (
    <div className={'lp lp3-veil cur-veil' + (phase === 'out' ? ' lp-out' : '')} role="dialog" aria-modal="true" aria-live="polite" onClick={onClose}>
      <div className={'sn2 lp3 cur-pop' + (done ? ' done' : '')} onClick={(e) => e.stopPropagation()}>
        <span className="sn2-sam" aria-hidden="true">
          <span className="lp3-jump" key={done ? 'd' : 'l'}>
            {done ? (
              <span className="fx-sam"><SESamsoom mood="happy" glasses size={88} /></span>
            ) : (
              <ReadSam t={t} />
            )}
          </span>
          <i className="sn2-badge cur-badge">
            {done ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            ) : (
              <b dir="ltr">{SIGN[cur]}</b>
            )}
          </i>
        </span>
        <small className="lp3-eb"><span>Currency</span> · <span dir="ltr">{cur}</span></small>
        <span className={'cur-swap' + (done ? ' done' : '')} dir="ltr"><Chip c={from} /><i className="cur-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg></i><Chip c={cur} on /></span>
        <b className="sn2-h">{done ? NAME[cur] : t < 900 ? 'Samsoom is getting the rate sheet…' : "Samsoom is checking today's rates…"}</b>
        {done ? <p className="sn2-p">Every price on the site now shows in this currency.</p> : null}
        {rate ? <p className="cur-rate" dir="ltr">{rate}</p> : null}
        {done ? <span className="cur-ex" dir="ltr"><span>{fmtIn(from, 100)}</span><i aria-hidden="true">=</i><b>{fmtIn(cur, 100 / (from === 'AED' ? 1 : RATES[from]))}</b></span> : null}
        {!done ? <span className="lp3-meta"><span className="lp3-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span><em dir="ltr">{pct}%</em></span> : null}
      </div>
    </div>
  );
}
