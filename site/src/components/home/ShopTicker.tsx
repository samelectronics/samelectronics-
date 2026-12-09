'use client';
// Owner (R12): "the shop button's right side is boring now, just a graphite icon; I want it to switch and show movement:
// numbers of brands, logos moving one after another, but premium and rich, not cheap". A glass capsule that rolls
// through live facts: parts in stock (live dot), the brand logos sliding past one by one, models covered, grades.
import React, { useEffect, useRef, useState } from 'react';
import { useTick } from '@/lib/useTick';
import { T } from '@/components/site/ui';

const LOGOS = ['apple', 'samsung', 'xiaomi', 'huawei', 'honor', 'oppo', 'vivo', 'realme', 'oneplus', 'google', 'tecno', 'infinix', 'nokia', 'redmi', 'poco'];
const GRADES = ['OR', 'CO', 'ST', 'AQ', 'AA', 'OL', 'OB', 'OS', 'IN', 'OT'];
const SLIDES = 4, DWELL = 3000;
export default function ShopTicker({ total }: { total: number }) {
  const t = (x: string) => String(T(x));
  const [i, setI] = useState(0), [n, setN] = useState({ models: 800, brands: 15 }), [live, setLive] = useState(0), [cnt, setCnt] = useState(0);
  useEffect(() => {
    const D = (window as unknown as { SE_DATA?: { models?: unknown[]; brands?: unknown[] } }).SE_DATA;
    if (D) setN({ models: D.models?.length || 800, brands: D.brands?.length || 15 });
  }, []);
  const red = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, root = useRef<HTMLSpanElement>(null);
  useTick(() => setI((x) => (x + 1) % SLIDES), DWELL, root, !red);
  // Owner: "make sure it is moving, not still, especially grades and makers": the stock figure ticks up like a live counter and
  // the models figure counts up each time its slide comes round.
  useTick(() => setLive((x) => (x + 1) % 7), 900, root, !red);
  useEffect(() => {
    if (i !== 2 || red) { setCnt(n.models); return; }
    let f = 0; const id = setInterval(() => { f += 1; setCnt(Math.round(n.models * Math.min(1, f / 14))); if (f >= 14) clearInterval(id); }, 40);
    return () => clearInterval(id);
  }, [i, n.models, red]);
  const shown = total + (live % 3 === 0 ? 0 : live % 3);
  return (
    <span ref={root} className="se-hb-info hb-tk" aria-label={total.toLocaleString('en-US') + ' ' + t('parts in stock')}>
      <span className={'tk-s' + (i === 0 ? ' on' : '')}><i className="hero-stock-light" aria-hidden="true" /><b className="tk-live" key={live}>{shown.toLocaleString('en-US')}</b> {t('parts in stock')}</span>
      <span className={'tk-s tk-mk' + (i === 1 ? ' on' : '')} aria-hidden="true"><b>{n.brands}</b> {t('brands')}<span className="tk-logos2"><span className="run">{[...LOGOS, ...LOGOS].map((l, k) => <img key={k} src={'/assets/brands/' + l + '.svg'} alt="" />)}</span></span></span>
      <span className={'tk-s' + (i === 2 ? ' on' : '')} aria-hidden="true"><b>{cnt}+</b> {t('phone models')}<span className="tk-gr"><em>OLED</em><em>ORIG</em></span></span>
      <span className={'tk-s tk-gd' + (i === 3 ? ' on' : '')} aria-hidden="true"><span className="tk-gtrack"><span className="run">{[...GRADES, ...GRADES].map((g, k) => <em key={k} style={{ ['--gi' as string]: k % GRADES.length }}>{g}</em>)}</span></span></span>
      <em className="tk-bar" aria-hidden="true"><u key={i} /></em>
    </span>
  );
}
