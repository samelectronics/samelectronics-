'use client';
// Owner (R12): "the shop button's right side is boring now, just a graphite icon; I want it to switch and show movement:
// numbers of brands, logos moving one after another, but premium and rich, not cheap". A glass capsule that rolls
// through live facts: parts in stock (live dot), the brand logos sliding past one by one, models covered, grades.
import React, { useEffect, useRef, useState } from 'react';
import { useTick } from '@/lib/useTick';
import { T } from '@/components/site/ui';
import { GradeTag } from '@/components/shop/Tags';

const LOGOS = ['apple', 'samsung', 'xiaomi', 'huawei', 'honor', 'oppo', 'vivo', 'realme', 'oneplus', 'google', 'tecno', 'infinix', 'nokia', 'redmi', 'poco'];
// Grades keep the Shop's own tag colours; the roller shows the full grade names one after another.
// H.1.9a / U.4: the same tag colours as the Shop (src/styles/tags5.css .q-XX: light stop, colour, ink), never a second palette
const GRADES: [string, string, string, string][] = [['Original', '#FFCB3D', '#E8A200', '#26282B'], ['Compatible', '#FB923C', '#EA6A0C', '#fff'], ['Standard', '#E0742B', '#B84A0A', '#fff'], ['AAA', '#8B85F5', '#4F46E5', '#fff'], ['AA', '#38BDF8', '#0284C7', '#fff'], ['OLED Soft', '#4ADE80', '#16A34A', '#fff'], ['OLED Big', '#34B36B', '#0F7A3D', '#fff'], ['OLED Small', '#8BD13A', '#4D9A12', '#fff'], ['Incell', '#60A5FA', '#2563EB', '#fff'], ['Other', '#64748B', '#475569', '#fff']];
// Final Home pass (owner): the makers slide stays until EVERY logo has had its turn, then the next topic follows. One clock (160 ms ticks):
// stock 22 ticks, makers 3 ticks per logo, models 20, grades 22.
const TICK = 160, PER_LOGO = 3, PER_GRADE = 3, SCHED = [22, LOGOS.length * PER_LOGO + 3, 20, GRADES.length * PER_GRADE + 2], CYCLE = SCHED.reduce((a, b) => a + b, 0);
export default function ShopTicker({ total }: { total: number }) {
  const t = (x: string) => String(T(x));
  const [c, setC] = useState(0), [n, setN] = useState({ models: 800, brands: 15 }), [live, setLive] = useState(0), [cnt, setCnt] = useState(0);
  useEffect(() => {
    const D = (window as unknown as { SE_DATA?: { models?: unknown[]; brands?: unknown[] } }).SE_DATA;
    if (D) setN({ models: D.models?.length || 800, brands: D.brands?.length || 15 });
  }, []);
  const red = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, root = useRef<HTMLSpanElement>(null);
  useTick(() => setC((x) => (x + 1) % CYCLE), TICK, root, !red);
  let i = 0, k = c; while (i < SCHED.length - 1 && k >= SCHED[i]) { k -= SCHED[i]; i++; }
  const g = i === 3 ? Math.min(GRADES.length - 1, Math.floor(k / PER_GRADE)) : 0;
  const m = i === 1 ? Math.min(LOGOS.length - 1, Math.floor(k / PER_LOGO)) : 0;
  // Owner: "make sure it is moving, not still": the stock figure ticks like a live counter, makers and grades each roll
  // one after another in their own way, and the models figure counts up each time its slide comes round.
  useTick(() => setLive((x) => (x + 1) % 7), 900, root, !red);
  useEffect(() => {
    if (i !== 2 || red) { setCnt(n.models); return; }
    let f = 0; const id = setInterval(() => { f += 1; setCnt(Math.round(n.models * Math.min(1, f / 14))); if (f >= 14) clearInterval(id); }, 40);
    return () => clearInterval(id);
  }, [i, n.models, red]);
  const shown = total + (live % 3 === 0 ? 0 : live % 3), gr = GRADES[g];
  return (
    <span ref={root} className="se-hb-info hb-tk" aria-label={total.toLocaleString('en-US') + ' ' + t('parts in stock')}>
      <span className={'tk-s' + (i === 0 ? ' on' : '')}><i className="hero-stock-light" aria-hidden="true" /><b className="tk-live" key={live}>{shown.toLocaleString('en-US')}</b> {t('parts in stock')}</span>
      <span className={'tk-s tk-mk' + (i === 1 ? ' on' : '')} aria-hidden="true"><b>{n.brands}</b> {t('brands')}{/* H.1.9a: these are phone brands; makers (Service Pack, GX…) are a different thing in the Shop */}<span className="tk-logo1"><img key={m} src={'/assets/brands/' + LOGOS[m] + '.svg'} alt="" /></span></span>
      <span className={'tk-s' + (i === 2 ? ' on' : '')} aria-hidden="true"><b>{cnt}+</b> {t('phone models')}</span>
      <span className={'tk-s tk-gd' + (i === 3 ? ' on' : '')} aria-hidden="true"><b>{GRADES.length}</b> {t('grades')}<span className="tk-gname tk-gtag" key={g}>{/* owner (R19): the Shop's own grade tag, never a second palette */}<GradeTag g={gr[0]} name={t(gr[0])} /></span></span>
    </span>
  );
}
