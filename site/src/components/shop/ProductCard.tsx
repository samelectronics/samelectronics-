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
import { photoId, photoSize, photoSrc } from './ModelPhoto';
import cartonBox from '@/content/cartonBox.json';
import modelBacks from '@/content/modelBacks.json';

export const stockLabel = (q: number) => (q <= 0 ? ['Out of stock · request it', 'out'] : q < 4 ? ['Only ' + q + ' left (estimate)', 'low'] : q < 15 ? ['In stock (estimate)', 'ok'] : ['Plenty in stock (estimate)', 'ok']);

// R32 F2: carton box per render ([edge, top, floor] as fractions; edge = the side the phone peeks from) and the back-only
// strip per model photo ([start as a fraction of the photo width, width in units of the photo height]), both measured offline
const CARTON = cartonBox as unknown as Record<string, [number, number, number]>;
const BACKS = modelBacks as unknown as Record<string, [number, number]>;
// R36 F3 (owner: "the phone backs are bigger than the carton and cut sharply at the top; they must hide behind the carton
// smoothly"): the phone is now 0.9x the carton's height, so the edge where its strip ends is always behind the carton
const SHOW = 0.235, TALL = 0.9;
function backHint(model: string | undefined, img: string) {
  if (!model || !img) return null;
  const k = photoId(model), sz = k ? photoSize(model) : null, b = k ? BACKS[k] : null;
  const m = /\/pose\/(.+)-(?:240|480|960)\.webp/.exec(img), c = m ? CARTON[m[1]] : null;
  if (!sz || !b || !c || b[1] < SHOW) return null;
  const ar = m![1].endsWith('-ar'), H = (c[2] - c[1]) * TALL * 100, W = b[1] * H, V = SHOW * H;
  const left = ar ? c[0] * 100 - (W - V) : c[0] * 100 - V;
  const off = ((b[0] * sz[0]) / sz[1] / b[1]) * 100;
  return { side: ar ? 'r' : 'l', src: photoSrc(model), box: { left: left + '%', bottom: (1 - c[2]) * 100 + '%', height: H + '%', width: W + '%' }, img: { left: -off + '%' } };
}

export default function ProductCard({ p, st, trade, open, list, fits, tour }: { p: Product; st: State; trade: boolean; open: (p: Product) => void; list?: boolean; fits?: string; tour?: boolean }) {
  const img = useRef<HTMLImageElement>(null), fav = st.favs.includes(p.id), cmp = st.compare.includes(p.id), inCart = st.cart.find((l) => l.id === p.id);
  const [sl, sk] = stockLabel(p.stock_qty);
  return (
    <article className={'pc' + (list ? ' list' : '')} data-out={p.stock_qty <= 0 || undefined}>
      <button type="button" className="pc-img" onClick={() => open(p)} aria-label={T('View') + ' ' + p.title}>
        <span className="pc-stage" />
        {/* R32 F2 (owner: "no rules, smaller than the carton, sometimes a bit of the front"): one fixed rule for every card.
            The phone is 1.1x the carton's height and stands on the carton's floor line; exactly 0.235 of its height shows
            beside the carton (about half its back), the rest is behind the carton. Only the measured back-only strip of the
            photo is used, so the front can never show; a photo whose back could not be measured shows no phone. */}
        {(() => { const hint = backHint(p.model_id, p.img);
          return (
            <span className="pc-shot">
              {hint ? <span className="pc-mback" data-side={hint.side} aria-hidden="true" style={hint.box}><img src={hint.src} alt="" loading="lazy" decoding="async" style={hint.img} /></span> : null}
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
