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
import { prefs, RATES, ratesInfo, type Currency } from '@/lib/prefs';
import { play, playRise } from '@/lib/sound';

type Phase = 'off' | 'load' | 'done' | 'out';
const NAME: Record<Currency, string> = { AED: 'Prices now in UAE dirham.', EUR: 'Prices now in euro.', USD: 'Prices now in US dollar.' };
const SIGN: Record<Currency, string> = { AED: 'AED', EUR: '€', USD: '$' };
// R22 #11: each currency is shown with its flag and full name
const FLAG: Record<Currency, string> = { AED: '/flags/ae.svg', EUR: '/flags/eu.svg', USD: '/flags/us.svg' };
const FULL: Record<Currency, string> = { AED: 'UAE dirham', EUR: 'Euro', USD: 'US dollar' };
const fmtIn = (c: Currency, aedAmt: number) => { const v = c === 'AED' ? aedAmt : aedAmt * RATES[c]; return (c === 'AED' ? 'AED ' : SIGN[c]) + v.toFixed(c === 'AED' ? 0 : 2); };
// reading frames: eyes run along the lines of the sheet, left to right, then drop a line
const READ = [
  { lx: 0.55, ly: -0.35 }, { lx: 1, ly: -0.35 }, { lx: 0.55, ly: -0.05 }, { lx: 1, ly: -0.05 }, { lx: 0.55, ly: 0.25 }, { lx: 1, ly: 0.25 },
];

// R23 #9 (owner: "keep the same Samsoom, just improve the movements"; "fingers move like human hands, smooth, not frozen"):
// ONE Samsoom for the whole pop-up whose props change, so his arm glides (0.6s) from rummaging behind his back to holding
// the sheet at reading height, his eyes run along its lines and he turns back to you when done. The old version swapped
// between separate Samsooms, which snapped from pose to pose.
function ReadSam({ t, done, dt }: { t: number; done: boolean; dt: number }) {
  const reach = !done && t < 900;
  // the right arm, driven every frame: rummaging behind his back (40°), then a 0.65s eased sweep bringing the sheet up to
  // reading height (-64°); when done (dt = time since the tick) another eased sweep lifts it to the happy wave (-150°)
  const io = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const arm = done ? -64 + (-150 + 64) * io(dt / 600) : reach ? undefined : 40 + (-64 - 40) * io((t - 900) / 650);
  const f = READ[Math.floor(Math.max(0, t - 900) / 380) % READ.length];
  return (
    <span className={'fx-sam cur-sam' + (!done && !reach ? ' cur-side' : '')}>
      {done ? <SESamsoom mood="happy" glasses glide armR={arm} size={112} />
        : reach ? <SESamsoom mood="idle" reach="R" tongue squint glide lookX={-0.6} lookY={-0.3} size={112} />
        : <SESamsoom mood="paper" glasses glide armR={arm} lookX={f.lx} lookY={f.ly} size={112} />}
      {reach ? <span className="fx-strain r" aria-hidden="true"><i /><i /><i /></span> : null}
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
      let fin = false;
      const tick = (n: number) => { const d = n - t0; setT(d); const st = Math.min(10, Math.floor((d / 3200) * 10)); if (st > step && d > 120) { step = st; playRise(st, 11); } if (d >= 3200 && !fin) { fin = true; if (step < 10) playRise(10, 11); setPhase('done'); } if (d < 3900) raf.current = requestAnimationFrame(tick); }; // keeps ticking 0.7s past the tick so the happy arm sweep is drawn frame by frame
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
  const rateTxt = from === cur ? '' : cur === 'AED' ? '1 ' + from + ' = ' + (1 / RATES[from]).toFixed(4) + ' AED' : '1 AED = ' + RATES[cur].toFixed(4) + ' ' + cur;
  const monthTxt = ratesInfo.date ? new Date(ratesInfo.date + 'T12:00:00Z').toLocaleDateString((typeof document !== 'undefined' && document.documentElement.lang) || 'en-GB', { month: 'long', year: 'numeric' }) : '';
  const onClose = () => (window as unknown as { __seCurClose?: () => void }).__seCurClose?.();
  return (
    <div className={'lp lp3-veil cur-veil' + (phase === 'out' ? ' lp-out' : '')} role="dialog" aria-modal="true" aria-live="polite" onClick={onClose}>
      <div className={'sn2 lp3 cur-pop' + (done ? ' done' : '')} onClick={(e) => e.stopPropagation()}>
        <span className="sn2-sam" aria-hidden="true">
          <ReadSam t={t} done={done} dt={Math.max(0, t - 3200)} />
        </span>
        <i className="sn2-sb cur-sign" aria-hidden="true"><b dir="ltr">{SIGN[cur]}</b></i>
        <small className="lp3-eb"><span>Currency</span> · <span dir="ltr">{cur}</span></small>
        <b className="sn2-h">{done ? NAME[cur] : t < 900 ? 'Getting the rate sheet…' : 'Checking the rate…'}</b>
        {/* R23 #9 (owner: "layout and size awful, what you show is unprofessional"): one clear conversion ticket, the
            currency you had on top and the new one under it with their full names; the new amount counts up with the bar */}
        <span className={'cur-tk' + (done ? ' done' : '')} dir="ltr">
          <span className="cur-row"><img src={FLAG[from]} alt="" aria-hidden="true" /><span className="cur-nm"><b>{from}</b><small>{FULL[from]}</small></span><em>{fmtIn(from, 100)}</em></span>
          <i className="cur-sw" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v13M6 13l6 6 6-6" /></svg></i>
          <span className="cur-row on"><img src={FLAG[cur]} alt="" aria-hidden="true" /><span className="cur-nm"><b>{cur}</b><small>{FULL[cur]}</small></span><em className={done ? 'in' : ''}>{fmtIn(cur, 100 / (from === 'AED' ? 1 : RATES[from]))}</em></span>
        </span>
        {/* R25 #10: the real reference rate and the month it is from (refreshed monthly), never a number that runs */}
        {rateTxt ? <p className="cur-rate" dir="ltr">{monthTxt ? <><span>Rate of</span> <span data-no-i18n="">{monthTxt}</span></> : <span>Reference rate</span>} · {rateTxt}</p> : null}
        {!done ? <span className="lp3-meta"><span className="lp3-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></span><em dir="ltr">{pct}%</em></span> : null}
      </div>
    </div>
  );
}
