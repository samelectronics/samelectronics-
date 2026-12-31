'use client';
// The adverts at the top of the Shop: one big stage and two small ones beside it, all three on the shared AdStage rules.
// With a tab or a filter on, the big stage opens with that topic (its own title, its own parts) and mixes the others in.
import React, { useMemo } from 'react';
import { T } from '@/components/site/ui';
import { siteRaw, priceText, products } from '@/lib/catalog';
import AdStage, { type AdItem } from './AdStage';
import { ctxAds, type Ctx } from './ContextAd';

const O = '/assets/shopads/';
const SIDE: AdItem[][] = [
  [
    { id: 's1', k: 'SAM CHARGE', a: 'Points on every part', d: 'Your first purchase activates the card.', cta: 'Get the card', href: '/membership', fx: 'card' },
    { id: 's2', k: 'WORLDWIDE', a: 'Pallets to every country', d: 'Packed in Deira, tracked to your door.', cta: 'Ship with us', href: '/worldwide', pic: O + 'full.webp' },
    { id: 's3', k: 'FOR REPAIR SHOPS', a: 'Trade prices on every grade', d: 'Apply once, see both prices in the shop.', cta: 'Apply', href: '/wholesale', pic: O + 'single.webp' },
  ],
  [
    { id: 's4', k: 'BENCH TESTED', a: 'Every screen passes the rig', d: 'Display, touch, True Tone and battery.', cta: 'Shop screens', href: '/shop?cat=SCR', pic: O + 'part-disp.webp' },
    { id: 's5', k: 'REPAIR LAB', a: 'Fitted while you wait', d: 'Fitting from AED 25.', cta: 'Book a repair', href: '/repair', pic: O + 'rep-fixed.webp' },
    { id: 's6', k: 'ASK SAMSOOM', a: 'Not sure which part?', d: 'Tell me the model, I find the part.', cta: 'Ask now', href: '/samsoom', fx: 'sam' },
  ],
];
type Saved = { k: string; t: string; a: string; d: string; cta: string; href: string; img: string };

export function bigAds(onCat: (c: string) => void, onShop: () => void): AdItem[] {
  // the team's own banners (Control Room → Site → Banners) take the stage when there are any
  const saved = siteRaw<Saved[] | null>('shop-banners', null);
  if (saved && saved.length) return saved.map((x, i) => ({ id: 'sv' + i, k: x.k, a: x.t, b: x.a || undefined, d: x.d, cta: x.cta, href: x.href || '/shop', pic: x.img, loose: true }));
  const scr = products().filter((p) => p.category === 'SCR' && p.price > 0), min = scr.length ? Math.min(...scr.map((p) => p.price)) : 0;
  return [
    { id: 'all', k: 'THE PARTS SHOP', a: 'Every part.', b: 'Every grade.', d: 'Screens, batteries, cameras, flex and more, tested before they ship.', cta: 'Shop all parts', go: onShop, fx: 'parts' },
    { id: 'org', k: 'SERVICE PACK SCREENS', a: 'The original.', b: 'In its original box.', d: 'Same color, brightness and touch as new.', cta: 'Shop screens', go: () => onCat('SCR'), pic: O + 'samsung-sp.webp' },
    { id: 'grd', k: 'QUALITY GRADES', a: 'One screen.', b: 'Every grade.', d: min ? <>{T('Screens')} · {T('from')} {priceText(min)}</> : undefined, cta: 'Compare the grades', go: () => onCat('SCR'), fx: 'grades' },
    { id: 'bat', k: 'BATTERIES', a: 'Every battery.', b: 'Every grade.', d: 'Genuine cells, tested before they ship.', cta: 'Shop batteries', go: () => onCat('BAT'), pic: O + 'part-bat.webp' },
    { id: 'fix', k: 'REPAIR LAB', a: 'Cracked in the morning. Fixed by lunch.', d: 'Bring your phone to Deira. Most fits take under an hour.', cta: 'Book a repair', href: '/repair', fx: 'fix' },
    { id: 'trd', k: 'FOR REPAIR SHOPS', a: 'Trade prices on every grade', d: 'Apply once, see both prices in the shop.', cta: 'Get trade prices', href: '/wholesale', pic: O + 'single.webp' },
    { id: 'wld', k: 'WORLDWIDE', a: 'Worldwide.', b: 'Every week.', d: 'Packed in Deira, tracked to your door.', cta: 'Ship with us', href: '/worldwide', pic: O + 'full.webp' },
  ];
}

export default function Banners({ onCat, ctx, onGo }: { onDeals: () => void; onCat: (c: string) => void; ctx?: Ctx | null; onGo?: () => void }) {
  const shop = onGo || (() => document.querySelector('.shop-body')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const key = ctx ? ctx.kind + (ctx.id || '') + ctx.items.length : 'all', many = products().length;
  const list = useMemo(() => { const base = bigAds(onCat, shop); if (!ctx) return base; const own = ctxAds(ctx, shop), out: AdItem[] = []; own.forEach((x, i) => { out.push(x); if (i && base[i]) out.push(base[i]); }); return out.length ? out : base; }, [key, many]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="adz-top" aria-label={T('Offers')} data-tour-step="5" data-tour-title="Offers and adverts" data-tour-text="The big box plays our latest offers. Pick a tab, a part or a brand and it shows that topic's own deals.">
      <AdStage key={ctx ? ctx.kind + (ctx.id || '') : 'all'} list={list} size="big" start={0} />
      <AdStage list={SIDE[0]} size="side" start={1} />
      <AdStage list={SIDE[1]} size="side" start={2} />
    </section>
  );
}
