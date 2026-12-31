'use client';
// Each tab, part family and brand has its own adverts: first the topic itself, then the real parts of that topic with their
// real grade and price. They play on the same AdStage as every other advert.
import React, { useRef, useState } from 'react';
import { useTick } from '@/lib/useTick';
import { type Product, priceText, data } from '@/lib/catalog';
import { T } from '@/components/site/ui';
import { GradeTag } from './Tags';
import AdStage, { type AdItem } from './AdStage';

export type Ctx = { kind: 'deals' | 'new' | 'limited' | 'cat' | 'brand'; id?: string; items: Product[] };

function Countdown({ to }: { to: number }) {
  const [n, setN] = useState(() => Date.now()), ref = useRef<HTMLElement>(null);
  useTick(() => setN(Date.now()), 1000, ref);
  const d = Math.max(0, to - n), p = (x: number) => String(Math.floor(x)).padStart(2, '0');
  return <bdo dir="ltr" ref={ref} className="adz-cd" data-no-i18n="">{p(d / 36e5)}:{p((d % 36e5) / 6e4)}:{p((d % 6e4) / 1e3)}</bdo>;
}

export function ctxAds(ctx: Ctx, onGo: () => void): AdItem[] {
  const D = data(), it = ctx.items.filter((p) => p.img); if (!it.length) return [];
  const cat = ctx.kind === 'cat' ? D?.categories.find((c) => c.id === ctx.id) : null, brand = ctx.kind === 'brand' ? D?.brands.find((b) => b.id === ctx.id) : null;
  const from = Math.min(...it.map((p) => p.price).filter((x) => x > 0)), ends = ctx.kind === 'deals' ? Math.min(...it.map((p) => p.dealEnds || Infinity)) : Infinity;
  const M: Record<Ctx['kind'], [string, string, string, string]> = {
    deals: ['Offers', 'Deals that', 'end soon.', 'Shop every deal'], new: ['New arrivals', 'Fresh stock.', 'Just landed.', 'See what is new'], limited: ['Limited stock', 'Last pieces.', 'Gone soon.', 'Grab them now'],
    cat: [cat?.name || 'Parts', 'Every ' + (cat?.one || 'part').toLowerCase() + '.', 'Every grade.', 'Show them all'], brand: [brand?.name || '', 'Every ' + (brand?.name || '') + '.', 'Every part.', 'Show them all'],
  };
  const [k, a, b, cta] = M[ctx.kind];
  // one part per model and grade look, so the pictures change
  const seen = new Set<string>(), pick = it.filter((p) => { const s = p.img; if (seen.has(s)) return false; seen.add(s); return true; }).slice(0, 4);
  return [
    { id: 'c0', k, brand: brand?.id, a, b, d: <>{it.length} {T('parts')} · {T('from')} {priceText(from)}{ends < Infinity ? <> · <Countdown to={ends} /></> : null}</>, cta, go: onGo, pic: it[0].imgBig || it[0].img, loose: true },
    ...pick.slice(pick.length > 1 ? 1 : 0).map((p): AdItem => ({ id: p.id, k, brand: brand?.id, a: p.title, d: <><GradeTag g={p.grade} name={p.gradeName} size="sm" /> <b>{priceText(p.price)}</b></>, cta: 'View details', href: '/shop?p=' + encodeURIComponent(p.id), pic: p.imgBig || p.img, loose: true })),
  ];
}

export default function ContextAd({ ctx, onGo }: { ctx: Ctx; onGo: () => void }) { return <AdStage list={ctxAds(ctx, onGo)} size="big" />; }
