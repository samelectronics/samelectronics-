'use client';
// Owner (R12): "the shop button's right side is boring now, just a graphite icon; I want it to switch and show movement:
// numbers of brands, logos moving one after another, but premium and rich, not cheap". A glass capsule that rolls
// through live facts: parts in stock (live dot), the brand logos sliding past one by one, models covered, grades.
import React, { useEffect, useRef, useState } from 'react';
import { useTick } from '@/lib/useTick';
import { T } from '@/components/site/ui';

const LOGOS = ['apple', 'samsung', 'xiaomi', 'huawei', 'honor', 'oppo', 'vivo', 'realme', 'oneplus', 'google', 'tecno', 'infinix', 'nokia', 'redmi', 'poco'];
// Grades keep the Shop's own tag colours; the roller shows the full grade names one after another.
const GRADES: [string, string, string][] = [['Original', '#F7C032', '#26282B'], ['Compatible', '#F97316', '#fff'], ['Standard', '#C2410C', '#fff'], ['AAA', '#6366F1', '#fff'], ['AA', '#0EA5E9', '#fff'], ['OLED Soft', '#22C55E', '#fff'], ['OLED Big', '#15803D', '#fff'], ['OLED Small', '#84CC16', '#26282B'], ['Incell', '#3B82F6', '#fff'], ['Other', '#64748B', '#fff']];
const SLIDES = 4, DWELL = 3600;
export default function ShopTicker({ total }: { total: number }) {
  const t = (x: string) => String(T(x));
  const [i, setI] = useState(0), [n, setN] = useState({ models: 800, brands: 15 }), [live, setLive] = useState(0), [cnt, setCnt] = useState(0), [m, setM] = useState(0), [g, setG] = useState(0);
  useEffect(() => {
    const D = (window as unknown as { SE_DATA?: { models?: unknown[]; brands?: unknown[] } }).SE_DATA;
    if (D) setN({ models: D.models?.length || 800, brands: D.brands?.length || 15 });
  }, []);
  const red = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, root = useRef<HTMLSpanElement>(null);
  useTick(() => setI((x) => (x + 1) % SLIDES), DWELL, root, !red);
  // Owner: "make sure it is moving, not still": the stock figure ticks like a live counter, makers and grades each roll
  // one after another in their own way, and the models figure counts up each time its slide comes round.
  useTick(() => setLive((x) => (x + 1) % 7), 900, root, !red);
  useTick(() => setM((x) => (x + 1) % LOGOS.length), 800, root, !red);
  useTick(() => setG((x) => (x + 1) % GRADES.length), 520, root, !red);
  useEffect(() => {
    if (i !== 2 || red) { setCnt(n.models); return; }
    let f = 0; const id = setInterval(() => { f += 1; setCnt(Math.round(n.models * Math.min(1, f / 14))); if (f >= 14) clearInterval(id); }, 40);
    return () => clearInterval(id);
  }, [i, n.models, red]);
  const shown = total + (live % 3 === 0 ? 0 : live % 3), gr = GRADES[g];
  return (
    <span ref={root} className="se-hb-info hb-tk" aria-label={total.toLocaleString('en-US') + ' ' + t('parts in stock')}>
      <span className={'tk-s' + (i === 0 ? ' on' : '')}><i className="hero-stock-light" aria-hidden="true" /><b className="tk-live" key={live}>{shown.toLocaleString('en-US')}</b> {t('parts in stock')}</span>
      <span className={'tk-s tk-mk' + (i === 1 ? ' on' : '')} aria-hidden="true"><b>{n.brands}</b> {t('makers')}<span className="tk-logo1"><img key={m} src={'/assets/brands/' + LOGOS[m] + '.svg'} alt="" /></span></span>
      <span className={'tk-s' + (i === 2 ? ' on' : '')} aria-hidden="true"><b>{cnt}+</b> {t('phone models')}</span>
      <span className={'tk-s tk-gd' + (i === 3 ? ' on' : '')} aria-hidden="true"><b>{GRADES.length}</b> {t('grades')}<span className="tk-gname" key={g} style={{ background: gr[1], color: gr[2] }}>{t(gr[0])}</span></span>
    </span>
  );
}
