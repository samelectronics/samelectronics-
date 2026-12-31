'use client';
import { toast } from '@/components/site/Toaster';
// P2 · One product in the shop grid (or list). Photo on the standard stage, grade + maker, rating, price ("· sample" until
// the owner's prices), the trade price (locked until the trade account is approved), stock estimate, and the actions:
// add to cart (flies into the cart), star, compare, "fits my device".
import PriceTag from './PriceTag';
import { buyable, ptitle } from '@/lib/catalog';
import React, { useRef } from 'react';
import { type Product, aed } from '@/lib/catalog';
import { store, type State } from '@/lib/store';
import { Stars, flyToCart, T } from '@/components/site/ui';
import SEBrandLogo from '@/components/dc/SEBrandLogo';
import { GradeTag, MakerTag, DealTag, BestTag, NewTag } from './Tags';
import { CompareIcon } from './Icons';
import { reportThis } from './ShareSheets';
import { photoId } from './ModelPhoto';
import cartonBox from '@/content/cartonBox.json';
import backStrip from '@/content/backStrip.json';

export const stockLabel = (q: number) => (q <= 0 ? ['Out of stock', 'out'] : q < 4 ? ['Only ' + q + ' left (estimate)', 'low'] : q < 15 ? ['In stock (estimate)', 'ok'] : ['Plenty in stock (estimate)', 'ok']);

// the phone behind the carton: one clean back per model (scripts/cardhint/make_backs.py), always the same height against the
// carton, always the same slice showing beside it, the rest really behind the carton. A model without a clean back shows none.
const CARTON = cartonBox as unknown as Record<string, [number, number, number]>; // per render: edge, top, floor (fractions)
const BACKS = backStrip as unknown as Record<string, number>; // width of the back, in units of its height
const SHOW = 0.185, TALL = 0.88, LIFT = 0.012;
function backHint(model: string | undefined, img: string) {
  if (!model || !img) return null;
  const k = photoId(model), b = k ? BACKS[k] : 0, m = /\/pose\/(.+)-(?:240|480|960)\.webp/.exec(img), c = m ? CARTON[m[1]] : null;
  if (!b || !c) return null;
  const ar = m![1].endsWith('-ar'), H = (c[2] - c[1]) * TALL * 100, W = b * H, V = SHOW * H;
  return { side: ar ? 'r' : 'l', src: '/assets/backs/' + k + '.webp', box: { left: (ar ? c[0] * 100 - (W - V) : c[0] * 100 - V) + '%', bottom: (1 - c[2] + LIFT) * 100 + '%', height: H + '%', width: W + '%' } };
}

export default function ProductCard({ p, st, trade, open, list, fits, tour }: { p: Product; st: State; trade: boolean; open: (p: Product) => void; list?: boolean; fits?: string; tour?: boolean }) {
  const img = useRef<HTMLImageElement>(null), fav = st.favs.includes(p.id), cmp = st.compare.includes(p.id), inCart = st.cart.find((l) => l.id === p.id);
  const [sl, sk] = stockLabel(p.stock_qty);
  return (
    <article className={'pc' + (list ? ' list' : '')} data-out={p.stock_qty <= 0 || undefined}>
      <button type="button" className="pc-img" onClick={() => open(p)} aria-label={T('View') + ' ' + p.title}>
        <span className="pc-stage" />
        {(() => { const hint = backHint(p.model_id, p.img);
          return (
            <span className="pc-shot">
              {/* the phone's own cover is already in front of its box: no second one behind */ hint && !/\/(cover|chassis)-/.test(p.img) ? <span className="pc-bk" data-side={hint.side} aria-hidden="true" style={hint.box}><img src={hint.src} alt="" loading="lazy" decoding="async" /></span> : null}
              {p.img ? <img ref={img} src={p.img} alt="" loading="lazy" decoding="async" /> : null}
            </span>
          ); })()}
        <span className="pc-badges">
          {p.deal ? <DealTag pct={p.deal} /> : null}
          {p.isNew ? <NewTag /> : null}
          {p.best ? <BestTag /> : null}
        </span>
        {/* owner (18 Nov): room for the brand's logo on every part, so it catches the eye */}
        <span className="pc-brand" aria-hidden="true"><SEBrandLogo brand={p.brand} h={12} fit="58x14" color="#26282B" /></span>
        <span className="pc-quick">{T('Quick view')}</span>
      </button>
      <div className="pc-side" {...(tour ? { 'data-tour-step': '8', 'data-tour-title': 'Star and compare', 'data-tour-text': 'Star a part to keep it in My Bench. The two-cards button adds it to Compare: up to three parts side by side.' } : {})}>
        <button type="button" data-sound="heart" className={'pc-ic' + (fav ? ' on' : '')} onClick={() => store.fav(p.id)} aria-pressed={fav} title={fav ? T('Saved') : T('Save')} aria-label={fav ? T('Saved') : T('Save')}>
          <svg viewBox="0 0 24 24" width="17" height="17"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 5 6.6 5c2 0 3.6 1.2 5.4 3.1C13.8 6.2 15.4 5 17.4 5c3 0 5 2.9 3.8 6.2-1.7 4.7-9.2 9.3-9.2 9.3z" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className={'pc-ic' + (cmp ? ' on' : '')} onClick={() => store.cmp(p.id)} aria-pressed={cmp} title={T('Compare')} aria-label={T('Compare')}>
          <CompareIcon />
        </button>
        {/* owner (doc 1): a report button on any product or search result: a small flag that appears when you hover or focus the card (always there on a touch screen) */}
        <button type="button" data-sound="report" className="pc-ic pc-rep" onClick={(e) => { e.stopPropagation(); reportThis({ id: p.id, img: p.img, title: ptitle(p), price: aed(p.price, false), link: (typeof location !== 'undefined' ? location.origin : '') + '/shop?p=' + p.id }); }} title={T('Report a problem')} aria-label={T('Report a problem')}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
        </button>
      </div>
      <div className="pc-body">
        <span className="pc-meta" {...(tour ? { 'data-tour-step': '7', 'data-tour-title': 'Grade and maker', 'data-tour-text': 'The coloured tag is the quality (Original, OLED, Incell, AAA and more). The dark tag with a light is who made it.' } : {})}><GradeTag g={p.grade} name={p.gradeName} size="sm" /><MakerTag m={p.manufacturer || ''} name={p.makerName} size="sm" />{fits ? <span className="pc-fits">✓ {T('Fits your')} {fits}</span> : null}</span>
        <button type="button" className="pc-t" onClick={() => open(p)}>{ptitle(p)}</button>
        <span className="pc-sub">{p.brandName} · {p.part_name}</span>
        {p.reviews ? <span className="pc-rate"><Stars v={p.rating} n={p.reviews} /></span> : null}
        <span className="pc-price">
          <PriceTag p={p} trade={trade} />
        </span>
        <span className={'pc-trade' + (trade ? ' on' : '')}>
          {trade ? <>{T('Trade')} <b>{aed(p.wholesale_price, false)}</b></> : <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{T('Trade price for approved accounts')}</>}
        </span>
        <span className={'pc-stock s-' + sk}><i />{sk === 'low' ? T('Only {n} left (estimate)').replace('{n}', String(p.stock_qty)) : T(sl)}</span>
        <span className="pc-acts">
          <button type="button" className={'pc-add' + (inCart ? ' in' : '')} disabled={!buyable(p, trade)} onClick={(e) => flyToCart(img.current, p.id, e)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
            {p.stock_qty <= 0 ? (inCart ? T('Pre-ordered') + ' · ' + inCart.qty : T('Pre-order')) : inCart ? T('Add another') + ' · ' + inCart.qty : T('Add to cart')}
          </button>
          {/* owner (18 Nov): trade accounts buy in bulk: +5 and +10 straight from the card */}
          {trade && buyable(p, trade) ? <span className="pc-bulk">{[5, 10].map((n) => <button key={n} type="button" data-sound="add" aria-label={T('Add') + ' ' + n} onClick={() => { store.add(p.id, n); toast(T('Added to cart') + ' · +' + n); }}>+{n}</button>)}</span> : null}
        </span>
      </div>
    </article>
  );
}
