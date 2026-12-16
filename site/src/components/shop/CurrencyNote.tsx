'use client';
// R16 (owner, doc 2: "a note under the price in a nice, clear, not crowded way: prices are shown in Emirati AED... and a change currency option somewhere,
// because customers may not find the settings on the first try; AED and Euros for now with live rates"). A calm line under the price: the currency in
// use, a small AED / EUR / USD switch right there, and (when converted) that it is an estimate at today's rate and the date of the rate.
import { useEffect, useRef, useState } from 'react';
import { prefs, setPrefs, ratesInfo, type Currency } from '@/lib/prefs';
import { curOv } from '@/lib/catalog';
import { T } from '@/components/site/ui';

export default function CurrencyNote() {
  const [c, setC] = useState<Currency>('AED'), [, tick] = useState(0);
  // owner (R19): a clear tick box under the switch: ticked = every price on the site in this currency, unticked = only this listing
  const [all, setAll] = useState(false); const base = useRef<Currency>('AED');
  const fire = () => window.dispatchEvent(new CustomEvent('se:prefs', { detail: prefs() }));
  useEffect(() => { base.current = prefs().currency; setAll(prefs().currency !== 'AED'); const r = () => { setC(curOv.c || prefs().currency); tick((x) => x + 1); }; r(); window.addEventListener('se:prefs', r); return () => { window.removeEventListener('se:prefs', r); if (curOv.c) { curOv.c = null; fire(); } }; }, []);
  const pick = (x: Currency) => { if (all) { curOv.c = null; setPrefs({ currency: x }); } else { curOv.c = x === prefs().currency ? null : x; fire(); } };
  const toggle = () => {
    if (!all) { curOv.c = null; setAll(true); setPrefs({ currency: c }); }
    else { setAll(false); const back = base.current !== c ? base.current : 'AED'; curOv.c = c === back ? null : c; setPrefs({ currency: back }); }
  };
  return (
    <span className="cn">
      <span className="cn-t">{c === 'AED' ? T('Prices are in UAE dirham (AED)') : (ratesInfo.live ? T('Estimated at today’s rate. You pay in AED.') : T('Approximate rate. You pay in AED.'))}{c !== 'AED' && ratesInfo.date ? <small> · {T('Rates of')} <span className="se-ltr">{ratesInfo.date}</span></small> : null}</span>
      <span className="cn-seg" role="group" aria-label={T('Currency')}>{(['AED', 'EUR', 'USD'] as Currency[]).map((x) => <button key={x} type="button" className={x === c ? 'on' : ''} aria-pressed={x === c} onClick={() => pick(x)}>{x}</button>)}</span>
      <label className={'cn-all2' + (all ? ' on' : '')}><input type="checkbox" checked={all} onChange={toggle} /><i aria-hidden="true" /><span><b>{T('All prices in this currency')}</b><small>{all ? T('Every price on the site') : T('Just this listing')}</small></span></label>
    </span>
  );
}
