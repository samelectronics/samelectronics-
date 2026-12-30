'use client';
// Admin (English only, not indexed) · SHOP_PLAN_R17 S-5g (CC34: "show me all possible ads before deciding"): every ad the
// shop can show, on one page, exactly as it renders in the shop: the big reel, the top banners and side tiles, every ad that
// can appear between products (the shop shows at most 3 of them at a time) and the context ads that follow a filter.
import React, { useEffect, useState } from 'react';
import Banners, { bigAds } from '@/components/shop/Banners';
import AdStage from '@/components/shop/AdStage';
import InlineAd, { shopAds } from '@/components/shop/InlineAd';
import ContextAd, { type Ctx } from '@/components/shop/ContextAd';
import { products } from '@/lib/catalog';

const css = `
.adp{min-height:100vh;background:#F2F3F4;color:#26282B;font:400 14.5px/1.5 Inter,system-ui,sans-serif;padding:110px 24px 80px}
.adp-in{max-width:1280px;margin:0 auto}
.adp h1{font:750 34px/1.1 'Space Grotesk',Inter,sans-serif;margin:0 0 8px}
.adp>div>p{max-width:760px;color:#4A4E54;margin:0 0 28px}
.adp h2{font:700 12px 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5A5E64;margin:40px 0 14px;display:flex;gap:10px;align-items:center}
.adp h2 b{background:#26282B;color:#F7C032;border-radius:99px;padding:3px 10px;font-weight:700;letter-spacing:.06em}
.adp-grid{display:grid;grid-template-columns:1fr;gap:18px}
.adp-cell{display:flex;flex-direction:column;gap:8px}
.adp-cell>small{font:600 11px 'JetBrains Mono',monospace;letter-spacing:.08em;color:#5A5E64}
.adp-cell>small i{font-style:normal;color:#26282B}
.adp-ctx{display:grid;gap:18px}
`;

type P = ReturnType<typeof products>;

export default function AdPreview() {
  const [items, setItems] = useState<P | null>(null);
  useEffect(() => {
    const load = () => { const p = products(); if (p.length) setItems(p); };
    load(); window.addEventListener('se:catalog', load); const t = window.setInterval(load, 1500);
    return () => { window.removeEventListener('se:catalog', load); window.clearInterval(t); };
  }, []);
  const noop = () => {};
  const ads = shopAds();
  const ctxs: { label: string; ctx: Ctx }[] = items ? [
    { label: 'Deals picked', ctx: { kind: 'deals', items: items.filter((p) => p.deal > 0).slice(0, 8) } },
    { label: 'New arrivals picked', ctx: { kind: 'new', items: items.slice(0, 8) } },
    { label: 'Screens picked', ctx: { kind: 'cat', id: 'SCR', items: items.filter((p) => p.category === 'SCR').slice(0, 8) } },
    { label: 'A brand picked (Apple)', ctx: { kind: 'brand', id: 'apple', items: items.filter((p) => p.brand === 'apple').slice(0, 8) } },
  ] : [];
  return (
    <main className="adp">
      <style>{css}</style>
      <div className="adp-in">
        <h1>Every shop ad</h1>
        <p>Every ad the shop can show, exactly as visitors see it. Between products the shop shows at most 3 at a time, picked from the list below. Change the list in the Control Room (site key <code>shop-ads</code>).</p>
        <h2>The big advert <b>every one, in its turn</b></h2>
        <div className="adp-ctx">{bigAds(noop, noop).map((a, i) => <AdStage key={a.id} list={[a]} size="big" start={i} />)}</div>
        <h2>Top banners and side tiles</h2>
        <Banners onDeals={noop} onCat={noop} />
        <h2>Between products <b>{ads.length} in rotation · max 3 shown</b></h2>
        <div className="adp-grid">
          {ads.map((a, i) => (
            <div className="adp-cell" key={a.id}>
              <small><i>{a.id}</i> · {a.fx || 'photo'} </small>
              <InlineAd slot={i} only={a} start={i} />
            </div>
          ))}
        </div>
        <h2>After a filter is picked <b>context ads</b></h2>
        <div className="adp-ctx">
          {ctxs.map((c) => (
            <div className="adp-cell" key={c.label}>
              <small>{c.label}</small>
              <ContextAd ctx={c.ctx} onGo={noop} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
