'use client';
// R16 (owner, doc 2: "a note under the price in a nice, clear, not crowded way: prices are shown in Emirati AED... and a change currency option somewhere,
// because customers may not find the settings on the first try; AED and Euros for now with live rates"). A calm line under the price: the currency in
// use, a small AED / EUR / USD switch right there, and (when converted) that it is an estimate at today's rate and the date of the rate.
import { useEffect, useState } from 'react';
import { prefs, setPrefs, ratesInfo, type Currency } from '@/lib/prefs';
import { T } from '@/components/site/ui';

export default function CurrencyNote() {
  const [c, setC] = useState<Currency>('AED'), [, tick] = useState(0);
  useEffect(() => { const r = () => { setC(prefs().currency); tick((x) => x + 1); }; r(); window.addEventListener('se:prefs', r); return () => window.removeEventListener('se:prefs', r); }, []);
  return (
    <span className="cn">
      <span className="cn-t">{c === 'AED' ? T('Prices are in UAE dirham (AED)') : (ratesInfo.live ? T('Estimated at today’s rate. You pay in AED.') : T('Approximate rate. You pay in AED.'))}{c !== 'AED' && ratesInfo.date ? <small> · {T('Rates of')} <span className="se-ltr">{ratesInfo.date}</span></small> : null}</span>
      <span className="cn-seg" role="group" aria-label={T('Currency')}>{(['AED', 'EUR', 'USD'] as Currency[]).map((x) => <button key={x} type="button" className={x === c ? 'on' : ''} aria-pressed={x === c} onClick={() => setPrefs({ currency: x })}>{x}</button>)}</span>
    </span>
  );
}
