'use client';
import { MAKER } from '@/lib/makers';
import { scanCode, codeInPhoto } from '@/lib/qrscan';
import InfoTip from '@/components/site/InfoTip';
import { toast } from '@/components/site/Toaster';
// P2 · A product, opened inside the shop (owner: "the product page belongs in the shop"): a full sheet over the results,
// with its own link (?p=ID) so it can be shared. Gallery with zoom, every grade of the same part, price ("· sample") and the
// trade price (locked until approved), quantity, add to cart / buy on WhatsApp, star, compare, stock alert, share,
// "fits my devices", estimated stock (confirm on WhatsApp), delivery estimate, then the tabs (description, specifications,
// manufacturer, warranty & quality, reviews by account holders), the repair kit for this model, similar parts and recently viewed.
import PriceTag from './PriceTag';
import { buyable, ptitle, warrantyOf } from '@/lib/catalog';
import { siteRaw as _sr } from '@/lib/catalog';
import Trail from '@/components/site/Trail';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { openContact } from '@/components/site/WeChatSheet';
import { type Product, aed, alsoFor, byId, data, grades, needWith, sameElsewhere, waLink, waCard, fmt, VAT } from '@/lib/catalog';
import { store, useStore } from '@/lib/store';
import CurrencyNote from './CurrencyNote';
import { backend, type Review, type User } from '@/lib/backend';
import { useScrollLock } from '@/lib/scrollLock';
import { GradeTag, MakerTag, DealTag, BestTag, NewTag } from './Tags';
import { ShareSheet, ListSheet, reportThis } from './ShareSheets';
import { CompareIcon } from './Icons';
import SEBrandLogo from '@/components/dc/SEBrandLogo';
import { Stars, T, flyToCart } from '@/components/site/ui';
import ProductCard, { stockLabel } from './ProductCard';
import LiveSam from '@/components/samsoom/LiveSam';
import PartGuide from './PartGuide';
import ModelPhoto, { hasModelPhoto, photoId } from './ModelPhoto';
import { specOf } from '@/content/modelSpecs';

const GRADE_INFO: Record<string, [string, string]> = {
  OR: ['Original · Service Pack', 'The part the brand itself fits, in its service box. Same colors, brightness, touch and battery life as new. Our longest warranty.'],
  OL: ['OLED Soft', 'A flexible OLED panel made to the original spec: deep blacks and true colors, close to original at a lower price.'],
  IN: ['Incell', 'An LCD with the touch layer built in. Bright and reliable for everyday use, at a budget price.'],
  AQ: ['AAA', 'A good, tested aftermarket part for the best price. Ideal when cost matters most.'],
  CO: ['Compatible', 'Made by a third party to fit and work like the original. A sensible middle ground.'],
  ST: ['Standard', 'Everyday quality at a fair price, tested on our bench before it ships.'],
  AA: ['AA', 'A good copy, one step under AAA. The budget choice for older phones.'],
  OB: ['OLED Big', 'A full-size OLED panel: deep blacks and the original look, edge to edge.'],
  OS: ['OLED Small', 'A compact OLED panel with original colours, at a lower price than OLED Big.'],
  OT: ['Other', 'Other qualities we can source on request. Ask the team on WhatsApp.'],
};
const TABS = ['Description', 'Specifications', 'Manufacturer', 'Warranty & quality', 'Reviews'] as const;

function Countdown({ to }: { to: number }) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const iv = window.setInterval(() => setN(Date.now()), 1000); return () => window.clearInterval(iv); }, []);
  const s = Math.max(0, Math.floor((to - n) / 1000)), p = (x: number) => String(x).padStart(2, '0');
  return <span className="pv-cd">{T('Ends in')} <b>{Math.floor(s / 86400)}{T('d')} {p(Math.floor((s % 86400) / 3600))}:{p(Math.floor((s % 3600) / 60))}:{p(s % 60)}</b></span>;
}

const PV_D: Record<string, string> = {
  heart: 'M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 5 6.6 5c2 0 3.6 1.2 5.4 3.1C13.8 6.2 15.4 5 17.4 5c3 0 5 2.9 3.8 6.2-1.7 4.7-9.2 9.3-9.2 9.3z',
  star: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z',
  cmp: 'M2.5 4h6.5v16H2.5zM15 4h6.5v16H15zM10.6 9.5h3.2M12.4 8l1.5 1.5-1.5 1.5M13.4 14.5h-3.2M11.6 13l-1.5 1.5 1.5 1.5',
  save: 'M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1z',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0',
  share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5',
  mark: 'M6 3h12v18l-6-4.5L6 21z',
  list: 'M8 6h12M8 12h12M8 18h8M4 6h.01M4 12h.01M4 18h.01',
};
function PvIc({ k }: { k: string }) { return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PV_D[k]} /></svg>; }
// R16 (owner, doc 2: "why star, save and list? they repeat each other: a heart, then Save alone, and a pop-up asking where to save it: a list or as is"):
// one heart Save. Pressing it saves the part (the heart fills); the sheet then offers a named list, and "as is" simply closes it.
function ListMenu({ p, kits }: { p: Product; kits: { name: string; ids: string[]; icon?: string }[] }) {
  // owner (CC p.58): Save is not the heart. The heart (favourite) is the quick label; Save is the bookmark that files the part into a named list
  const [open, setOpen] = React.useState(false);
  const on = kits.some((k) => k.ids.includes(p.id));
  return (
    <>
      <button type="button" className={on ? 'on' : ''} aria-haspopup="dialog" aria-pressed={on} onClick={() => setOpen(true)}><PvIc k="mark" />{on ? T('Saved') : T('Save')}</button>
      {open ? <ListSheet p={p} kits={kits} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export default function ProductView({ id, me, onClose, onOpen }: { id: string | null; me: User | null | undefined; onClose: () => void; onOpen: (p: Product) => void }) {
  const p = id ? byId(id) : null, st = useStore(), trade = !!me?.tradeApproved;
  const [ask, setAsk] = useState(false), [qty, setQty] = useState(1), [tab, setTab] = useState<(typeof TABS)[number]>('Description'), [zoom, setZoom] = useState<{ x: number; y: number } | null>(null), [shot, setShot] = useState(0);
  const [canRate, setCanRate] = useState(false), [shareOpen, setShareOpen] = useState(false);
  const [rv, setRv] = useState<Review[]>([]), [form, setForm] = useState({ stars: 5, title: '', text: '' }), [msg, setMsg] = useState(''), [kit, setKit] = useState<string[]>([]), [copied, setCopied] = useState(false);
  const img = useRef<HTMLImageElement>(null), sheet = useRef<HTMLDivElement>(null);
  useScrollLock(!!p);
  // owner (CC p.58): keep the website's own scrollbar visible beside the product's, so it is clear which one scrolls what
  // S-6g (UC19-20): one scrollbar only. While a product is open the page behind is locked (its scrollbar width is kept as
  // padding so nothing jumps) and the product panel is the only thing that scrolls.
  const isOpen = !!p;
  useEffect(() => {
    if (!isOpen) return;
    const h = document.documentElement, b = document.body, sb = Math.max(0, window.innerWidth - h.clientWidth);
    // owner R20 #19: hiding the overflow of BOTH html and body collapsed the page and threw it back to the top, so
    // closing a listing left the visitor at the top of the shop. Only the root is locked now, the spot is remembered,
    // and closing puts the visitor back exactly where they were.
    const y = window.scrollY, prev = [h.style.overflow, b.style.paddingRight];
    h.style.overflow = 'hidden'; if (sb) b.style.paddingRight = sb + 'px';
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    const el = sheet.current?.closest('.pv-veil') as HTMLElement | null; if (el) el.style.right = '0px';
    return () => { h.style.overflow = prev[0]; b.style.paddingRight = prev[1]; if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }); };
  }, [isOpen]);
  useEffect(() => { if (!p) return; store.view(p.id); setQty(1); setShot(0); setTab('Description'); setMsg(''); setKit([]); (sheet.current?.closest('.pv-veil') as HTMLElement | null)?.scrollTo({ top: 0, behavior: 'smooth' }); /* R16 (owner: opening a related product must take you up to it) */ backend.reviews(p.id).then(setRv); backend.myOrders().then((os) => setCanRate(os.some((o) => ['Confirmed', 'Ready', 'Collected / Shipped', 'Closed'].includes(o.status) && o.lines.some((l) => l.id === p.id)))).catch(() => setCanRate(false)); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!p) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [p, onClose]);
  const D = data();
  const sib = useMemo(() => (p ? grades(p) : []), [p]), also = useMemo(() => (p ? alsoFor(p) : []), [p]), need = useMemo(() => (p ? needWith(p, 4) : []), [p]), sim = useMemo(() => (p ? sameElsewhere(p, 5) : []), [p]);
  if (!p || !D) return null;
  const model = D.models.find((m) => m.id === p.model_id), [sl, sk] = stockLabel(p.stock_qty), fits = st.devices.find((d) => d.model_id === p.model_id);
  // four real angles (owner, CC 49: "3-4 images ... back, front"): in its box, the part itself from the front, from behind and turned towards you
  const SOLO: Record<string, string> = { SCR: 'scr', BAT: 'bat', FLX: 'flx', BCV: 'bcv', FRM: 'frm', CAM: 'cam', SML: 'sml' };
  // R22 #44: a back cover or a camera shows its own brand's part from every angle
  const BCV_BR = ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'oppo', 'oneplus', 'vivo', 'tecno', 'infinix', 'realme', 'nokia', 'google'];
  const soloK = '/assets/pose/solo-' + (SOLO[p.category] || 'sml') + ((p.category === 'BCV' || p.category === 'CAM' || p.category === 'BAT') && BCV_BR.includes(p.brand) ? '-' + p.brand : '');
  // R24 #12: a brand's back cover is now the real back of its newest phone, so it has no rendered back/tilt angles
  const realBcv = p.category === 'BCV' && BCV_BR.includes(p.brand);
  // R24: a screen shows its own brand's real display (front and tilted); its back (plate and flex) is the same on every brand
  const scrBr = p.category === 'SCR' && BCV_BR.includes(p.brand) ? '/assets/pose/solo-scr-' + p.brand : '';
  // R25 #3 (owner: "a dedicated render per sub-part"): the part on its own is that exact sub-part (a SIM tray is a SIM tray, a back
  // cover with chassis shows the frame in it); only back covers and the rear camera are per brand; battery and charging flex keep their angles
  const SUBP = /^p\d\d$/.test(p.part || '') ? p.part : '', subBr = /^p0[56]$|^p10$/.test(SUBP) && BCV_BR.includes(p.brand) ? '-' + p.brand : '';
  const subSolo = !SUBP || realBcv || p.part === 'p03' || p.part === 'p07' ? '' : '/assets/pose/subsolo-' + SUBP + subBr;
  const solo1 = p.part === 'p03' ? '/assets/pose/solo-bat' : /\/(cover|chassis)-/.test(p.imgBig || '') ? '/assets/pose/solo-cover-' + p.model_id : soloK; // R53: this phone's own cover
  const shots = p.imgBig ? (scrBr ? [p.imgBig, scrBr + '-960.webp', scrBr + '-back-960.webp' /* R27: that brand's own panel back */, scrBr + '-tilt-960.webp'] : subSolo ? [p.imgBig, subSolo + '-960.webp'] : [p.imgBig, solo1 + '-960.webp', ...(realBcv ? [] : [solo1 + '-back-960.webp', solo1 + '-tilt-960.webp'])]).concat(hasModelPhoto(p.model_id) ? ['/assets/models2x/' + photoId(p.model_id) + '.webp'] : []) : [];
  // A62: the last picture is the real photo of the phone this part fits (back and front), so every product has one item-specific image
  const viewed = st.viewed.filter((x) => x !== p.id).map(byId).filter(Boolean).slice(0, 5) as Product[];
  // R17: real reviews only (no generated stars or counts); before the first review the product says so plainly
  const avg = rv.length ? rv.reduce((a, r) => a + r.stars, 0) / rv.length : 0, nRev = rv.length;
  const hist = [5, 4, 3, 2, 1].map((s) => (rv.length ? rv.filter((r) => r.stars === s).length / rv.length : 0));
  const link = typeof location !== 'undefined' ? location.origin + '/shop?p=' + encodeURIComponent(p.id) : '';
  const wa = waLink(waCard('Order request', [['Part', p.title], ['Grade', p.gradeName + (p.makerName ? ' (' + p.makerName + ')' : '')], ['Quantity', qty], ['Ref', p.id], ['Link', link], ['Please', 'confirm stock and price']]));
  const others = st.cart.filter((l) => l.id !== p.id).length;
  const kitIds = [p.id, ...kit], kitSum = kitIds.reduce((a, k) => a + (byId(k)?.price || 0), 0);
  const share = async () => { try { if (navigator.share) await navigator.share({ title: p.title, url: link }); else { await navigator.clipboard.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } } catch { /* cancelled */ } };
  const submit = async (e: React.FormEvent) => { e.preventDefault(); const r = await backend.addReview({ product: p.id, ...form }); if (r.ok) { setRv([r.data, ...rv]); setForm({ stars: 5, title: '', text: '' }); setMsg(T('Thank you! Your review is live.')); } else setMsg(T(r.error)); };

  // owner (18 Nov): "I can't scroll unless I grab the scrollbar": a parent's transform made this 'fixed' layer as tall as
  // the shop, so it never scrolled and the wheel was cancelled. It now renders straight into <body>.
  return createPortal((
    <div className="pv-veil" role="dialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pv" ref={sheet}>
        <div className="pv-bar">
          <Trail light label={T('You are here')} steps={[[T('Home'), '/'], [T('Shop'), onClose], [p.brandName, '/brands#' + p.brand], [p.modelName], [p.catName]]} />
          <button type="button" className="sp-x" style={{ position: 'static' }} onClick={onClose} aria-label={T('Close')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>

        <div className="pv-top">
          <div className="pv-gal">
            <div className="pv-stage" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }} onPointerLeave={() => setZoom(null)}>
              <img ref={img} src={shots[shot] || p.img} alt={p.title} style={shots[shot] && shots[shot].includes('/assets/models/') ? { inset: 'auto', left: '50%', top: '50%', width: 'auto', height: '58%', transform: 'translate(-50%,-50%)' } : zoom ? { transform: 'scale(1.9)', transformOrigin: zoom.x + '% ' + zoom.y + '%' } : undefined} />
              <span className="pc-badges">{p.deal ? <DealTag pct={p.deal} /> : null}{p.isNew ? <NewTag /> : null}{p.best ? <BestTag /> : null}</span>
              <span className="pv-brand" aria-hidden="true"><SEBrandLogo brand={p.brand} h={16} fit="84x18" color="#26282B" /></span>
              {/* S-7l (CC42, UC21): one heart only, in the tools row beside Save; the duplicate on the photo is gone */}
              <span className="pv-zoomhint">{T('Hover to zoom')}</span>
            </div>
            <div className="pv-thumbs">{shots.map((s, i) => <button key={i} type="button" aria-label={`${i + 1} / ${shots.length}`} aria-pressed={shot === i} className={shot === i ? 'on' : ''} onClick={() => setShot(i)}><img src={s} alt="" /></button>)}</div>
            {model ? (() => { const sp = specOf(model.id), n = D.products.filter((x) => x.model_id === model.id).length, rows = ([['Released', sp?.year ? String(sp.year) : ''], ['Display', sp?.display || ''], ['Chip', sp?.chip || ''], ['Battery', sp?.battery || ''], ['Storage', sp?.storage?.join(' · ') || '']] as [string, string][]).filter((r) => r[1]);
              return (
                <aside className="pv-ab2" aria-label={T('About this model')}>
                  {/* R33 G44 (owner: "About this model needs a rework, the title and the product display are messy"): the photo
                      stands on its own soft stage on the left; the name, the facts as tiles (no ruled lines) and the parts link
                      sit together on the right */}
                  {hasModelPhoto(model.id) ? <span className="pv-ab2-ph"><ModelPhoto id={model.id} h={150} /></span> : null}
                  <div className="pv-ab2-b">
                    <div className="pv-ab2-h">
                      <small>{T('About this model')}</small>
                      <b>{model.name}</b>
                      <span>{p.brandName}{model.series ? ' · ' + model.series : ''} · {T(model.device === 'tablet' ? 'Tablet' : model.device === 'watch' ? 'Watch' : 'Phone')}</span>
                    </div>
                    {rows.length ? <dl>{rows.map(([k, v]) => <div key={k} className={'pv-ab2-t' + (k === 'Storage' ? ' w' : '')}><dt>{T(k)}</dt><dd><span dir="ltr">{v}</span></dd></div>)}</dl> : null}
                    <a className="pv-ab2-go" href={'/brands#' + model.id}>{T('Parts for this model')}<em>{n}</em><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
                  </div>
                </aside>
              ); })() : null}
          </div>

          <div className="pv-info">
            <span className="pv-meta"><GradeTag g={p.grade} name={p.gradeName} />{p.makerName ? <a href={'/brands#maker-' + p.manufacturer} className="pv-mkl"><MakerTag m={p.manufacturer} name={p.makerName} /></a> : null}<span className="pv-ref" data-no-i18n="">{p.id}</span></span>
            <h2 className="pv-t">{ptitle(p)}</h2>
            <span className="pv-rate">{nRev ? <><Stars v={avg} n={nRev} /><button type="button" onClick={() => setTab('Reviews')}>{T('Read reviews')}</button></> : <button type="button" className="pv-rate-none" onClick={() => setTab('Reviews')}>{T('No reviews yet')}</button>}</span>
            {fits ? <span className="pv-fits ok">✓ {T('Fits your')} {fits.nick || fits.name}</span> : model ? <button type="button" className="pv-fits" onClick={() => store.device({ model_id: model.id, name: model.name })}>+ {T('Add')} {model.name} {T('to My devices')}</button> : null}

            <div className="pv-price">
              <span className="pv-now"><PriceTag p={p} trade={trade} big /></span>
              {p.price > 0 ? <small>{T('Includes 5% VAT at checkout:')} {aed(p.price * (1 + VAT), false)} · {T('price for everyone')}</small> : null}
              {p.price > 0 ? <CurrencyNote key={p.id} /> : null}
              {p.deal ? <Countdown to={p.dealEnds} /> : null}
              <div className={'pv-trade' + (trade ? ' on' : '')}>
                {trade ? <><span>{T('Your trade price')}</span><b>{aed(p.wholesale_price, false)}</b></> : <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg><span>{T('Trade price unlocks when your trade account is approved.')}</span><a href={me ? '/wholesale#apply' : '/account?next=trade'}>{me ? T('Apply') : T('Sign in')}</a></>}
              </div>
            </div>

            {sib.length > 1 ? (
              <div className="pv-grades"><small>{T('Choose the grade')}<InfoTip k="grade" /></small>
                <div>{sib.map((g) => <button key={g.id} type="button" className={'pv-g g-' + g.grade + (g.id === p.id ? ' on' : '')} onClick={() => onOpen(g)}><GradeTag g={g.grade} name={g.gradeName} size="sm" /><small>{g.makerName}</small><span>{aed(g.price, false)}</span></button>)}</div>
              </div>
            ) : null}

            <div className={'pv-stock s-' + sk}><i /><span><b>{sk === 'low' ? T('Only {n} left (estimate)').replace('{n}', String(p.stock_qty)) : T(sl)}</b><small>{T('Stock is an estimate: we confirm it on WhatsApp before you pay.')}</small></span></div>

            <div className="pv-buy">
              <span className="pv-qty"><button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="−">−</button><input value={qty} inputMode="numeric" onChange={(e) => setQty(Math.max(1, Math.min(999, +e.target.value || 1)))} aria-label={T('Quantity')} /><button type="button" onClick={() => setQty(qty + 1)} aria-label="+">+</button></span>
              <button type="button" className="sp-btn pv-add" disabled={!buyable(p, trade)} onClick={(e) => { flyToCart(img.current, p.id, e); if (qty > 1) store.add(p.id, qty - 1); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>{p.stock_qty <= 0 ? T('Pre-order') : T('Add to cart')}
              </button>
            </div>
            {/* owner (19 Nov): "imagine getting 10 orders one by one": Order now asks first whether you are done shopping, then
                sends everything in one go (or just this part) by WhatsApp, WeChat, e-mail or the website */}
            <button type="button" className="sp-btn pv-ordnow" onClick={() => setAsk(true)}>{T('Order now')}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
            {ask ? (
              <div className="pv-ask" ref={askIn} role="dialog" aria-label={T('Done shopping?')}>
                <span className="pv-ask-sam" aria-hidden="true"><LiveSam fit size={52} mood="idle" play="think" /></span>
                <b>{T('Done shopping?')}</b>
                <p>{(others === 1 ? T('One other part is already in your cart.') + ' ' : others ? T('{n} other parts are already in your cart.').replace('{n}', String(others)) + ' ' : '') + T('Add everything you need first, then send it all in one go. It is faster for both of us.')}</p>
                <span className="pv-ask-r">
                  <button type="button" className="sp-btn ghost" onClick={(e) => { flyToCart(img.current, p.id, e); if (qty > 1) store.add(p.id, qty - 1); setAsk(false); onClose(); }}>{T('Add it, keep shopping')}</button>
                  <button type="button" className="sp-btn" onClick={() => { const had = st.cart.find((l) => l.id === p.id); if (!had) store.add(p.id, qty); else if (had.qty < qty) store.qty(p.id, qty); location.href = '/cart'; }}>{T('Go to checkout')} →</button>
                </span>
                <small className="pv-ask-k">{T('Or send just this part')}</small>
                <span className="pv-ask-via">
                  {(['wa', 'wc'] as const).map((m) => <button key={m} type="button" className={'sp-btn ' + m} onClick={() => { setAsk(false); openContact(m, decodeURIComponent(wa.split('text=')[1] || '')); }}><i className={'ct-ic ' + m} aria-hidden="true" />{m === 'wa' ? 'WhatsApp' : 'WeChat'}</button>)}
                  <a className="sp-btn mail" href={'mailto:' + (data()?.contact.email || 'samelectronics.uae@gmail.com') + '?subject=' + encodeURIComponent(T('Order request') + ': ' + p.title) + '&body=' + encodeURIComponent(decodeURIComponent(wa.split('text=')[1] || '').replace(/\*/g, ''))}><i className="ct-ic mail" aria-hidden="true" />{T('E-mail')}</a>
                  <button type="button" className="sp-btn web" onClick={() => { setAsk(false); window.dispatchEvent(new CustomEvent('se:livechat', { detail: { text: decodeURIComponent(wa.split('text=')[1] || '') } })); }}><i className="ct-ic web" aria-hidden="true" />{T('Website chat')}</button>
                </span>
                <button type="button" className="pv-ask-x" aria-label={T('Close')} onClick={() => setAsk(false)}>×</button>
              </div>
            ) : null}
            <PvCode id={p.id} cat={p.category} />
            {/* R10 P2: one clean icon set; parts go into the visitor's own named lists */}
            <div className="pv-tools">
              {/* R17 · S-7l (owner UC p.22: "Save is not the same as the heart"): the heart is the quick favourite, Save files it into a list */}
              <button type="button" data-sound="heart" className={'pv-fav' + (st.favs.includes(p.id) ? ' on' : '')} aria-pressed={st.favs.includes(p.id)} onClick={() => { const on = st.favs.includes(p.id); store.fav(p.id); toast(on ? 'Removed from favourites' : 'Added to favourites', on ? 'off' : 'ok'); }}><svg width="17" height="17" viewBox="0 0 24 24" fill={st.favs.includes(p.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 5 6.6 5c2 0 3.6 1.2 5.4 3.1C13.8 6.2 15.4 5 17.4 5c3 0 5 2.9 3.8 6.2-1.7 4.7-9.2 9.3-9.2 9.3z" /></svg>{T('Favourite')}</button>
              <button type="button" className={st.compare.includes(p.id) ? 'on' : ''} onClick={() => { const had = st.compare.includes(p.id); store.cmp(p.id); if (had) return; const n = Math.min(3, st.compare.length + 1); onClose(); if (n >= 2) window.setTimeout(() => window.dispatchEvent(new CustomEvent('se:cmp-open')), 120); }}><CompareIcon />{T('Compare')}</button>
              <button type="button" className={st.alerts.includes(p.id) ? 'on' : ''} onClick={() => { const on = st.alerts.includes(p.id); store.alert(p.id); toast(on ? 'Alert removed' : 'We will tell you when it changes', on ? 'off' : 'ok'); }}><PvIc k="bell" />{st.alerts.includes(p.id) ? T('Alert on') : T('Alert')}</button>
              <button type="button" onClick={() => setShareOpen(true)}><PvIc k="share" />{T('Share')}</button>
              <button type="button" data-sound="report" className="pv-rep" onClick={() => reportThis({ id: p.id, img: p.img, title: ptitle(p), price: aed(p.price, false), link })}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>{T('Report')}</button>
              <ListMenu p={p} kits={st.kits} />
            </div>
            {shareOpen ? <ShareSheet p={p} link={link} onClose={() => setShareOpen(false)} /> : null}
            <ul className="pv-promise">
              <li><b>{T('Pick up today')}</b><span>{T('Al Murar, Deira · ready in 20 minutes')}</span></li>
              <li><b>{T('UAE delivery')}</b><span>{T('Next working day · AED 25 (free over AED 500)')}</span></li>
              <li><b>{T('Worldwide')}</b><span>{T('Door to door with our partners, or your own shipper')}</span></li>
              <li><b>{p.warranty} {T('warranty')}</b><span>{T('Tested before it ships')}</span></li>
            </ul>
          </div>
        </div>

        <div className="pv-tabs" role="tablist">{TABS.filter((t) => t !== 'Manufacturer' || p.makerName).map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{T(t)}{t === 'Reviews' && nRev ? ' · ' + nRev : ''}</button>)}</div>
        <div className="pv-tab">
          {tab === 'Description' ? (
            <div className="pv-desc">
              <p>{T(p.makerName ? '{part} for the {model}, {grade} grade, made by {maker}.' : '{part} for the {model}, {grade} grade.').replace('{part}', T(p.part_name)).replace('{model}', p.brandName + ' ' + p.modelName).replace('{grade}', T(p.gradeName)).replace('{maker}', T(p.makerName))} {T(GRADE_INFO[p.grade]?.[1] || '')}</p>
              <p>{T('Every part is checked on our bench before it leaves the shop, and comes with a')} {p.warranty} {T('warranty')}. {T('Not sure it is the right one? Send us your model number on WhatsApp and we will check it for you.')}</p>
              
            </div>
          ) : tab === 'Specifications' ? (
            <table className="sp-table pv-spec"><tbody>
              {([['Brand', p.brandName], ['Model', p.modelName], ['Model numbers', (model as unknown as { model_numbers?: string[] })?.model_numbers?.join(', ') || '—'], ['Part', p.part_name], ['Category', p.catName], ['Grade', p.gradeName], ['Quality', p.qualityName], ...(p.makerName ? [['Manufacturer', p.makerName]] : []), ['Warranty', p.warranty], ['Color', p.colour || '—'], ['Reference', p.id]] as [string, string][]).filter(([k, v]) => v && v !== '—' && !(k === 'Quality' && v === p.gradeName)).map(([k, v]) => <tr key={k}><th>{T(k)}</th><td>{v}</td></tr>)}
            </tbody></table>
          ) : tab === 'Manufacturer' ? (
            <div className="pv-maker">
              <span className="pv-mk">{p.makerName.slice(0, 2).toUpperCase()}</span>
              <div><h3 className="sp-h3">{p.makerName}</h3><p className="sp-p">{T(MAKER[p.manufacturer]?.[1] || 'Who makes this part, where it comes from and how it compares: every manufacturer we stock has its own page.')}</p>{MAKER[p.manufacturer]?.[2] ? <p className="pv-mkw">{MAKER[p.manufacturer][2]}</p> : null}<a className="sp-btn sm dark" href={'/brands#maker-' + p.manufacturer}>{T('About')} {p.makerName}</a></div>
            </div>
          ) : tab === 'Warranty & quality' ? (
            <div className="pv-wq">
              {Object.entries(GRADE_INFO).filter(([g]) => p.category === 'SCR' || !/^(OL|OB|OS|IN)$/.test(g) && !/OLED|Incell/i.test(D.gradeNames[g] || '')).map(([g, [t, d]]) => { const w = /^other$/i.test(D.gradeNames[g] || '') ? '' : warrantyOf(g); return <div key={g} className={'pv-wqi g-' + g + (g === p.grade ? ' on' : '')}><b>{T(t)}</b><span>{T(d)}</span><small>{T(D.gradeNames[g] || g)}{w ? <> · {T(w)} {T('warranty')}</> : null}</small></div>; })}
              <p className="sp-p">{T('Warranty covers faults from the part itself. It does not cover physical or water damage, or parts fitted elsewhere that were damaged while fitting.')} <a href="/legal#warranty">{T('Full warranty terms')}</a></p>
            </div>
          ) : (
            <div className="pv-rev">
              <div className={'pv-rsum' + (nRev ? '' : ' none')}>{nRev ? <><b>{avg.toFixed(1)}</b><Stars v={avg} /><small>{nRev} {T('ratings')}</small></> : <><b className="pv-rsum-0">{T('No reviews yet')}</b><small>{T('Be the first to rate this part.')} {T('Every review here comes from a confirmed order.')}</small></>}
                {nRev ? hist.map((h, i) => <span key={i} className="pv-hb"><small>{5 - i}★</small><i><em style={{ width: Math.round(h * 100) + '%' }} /></i><small>{Math.round(h * 100)}%</small></span>) : null}
              </div>
              <div className="pv-rlist">
                {me && !canRate ? <div className="sp-note">{T('Reviews open once we have confirmed your order of this part, so every review is a verified purchase.')}</div> : me ? (
                  <form className="pv-rform" onSubmit={submit}>
                    <b>{T('Rate this part')}</b>
                    <span className="pv-rst">{[1, 2, 3, 4, 5].map((s) => <button key={s} type="button" className={s <= form.stars ? 'on' : ''} onClick={() => setForm({ ...form, stars: s })} aria-label={s + ' stars'}>★</button>)}</span>
                    <input className="sp-in" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={T('Title')} required />
                    <textarea className="sp-in" style={{ height: 90, padding: 12 }} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder={T('What was it like?')} required />
                    <button type="submit" className="sp-btn sm">{T('Post review')}</button>{msg ? <small>{msg}</small> : null}
                  </form>
                ) : <div className="sp-note">{T('Only customers who bought this part can review it, after we confirm their order.')} <a href="/account">{T('Sign in or create an account')}</a></div>}
                {rv.length ? rv.map((r) => <div key={r.id} className="pv-r"><span><Stars v={r.stars} /><b>{r.title}</b>{r.verified ? <span className="sp-tag ok">{T('Verified purchase')}</span> : null}</span><p>{r.text}</p><small>{r.name} · {new Date(r.at).toLocaleDateString()}</small></div>) : null}
              </div>
            </div>
          )}
        </div>

        <PartGuide key={p.id} cat={p.category} part={p.part} name={p.part_name} img={(subSolo || scrBr || solo1) + '-480.webp'} />

        {also.length ? (
          <section className="pv-kit">
            <div className="sp-head"><div><span className="sp-eb">{T('Repair kit builder')}</span><h3 className="sp-h2" style={{ fontSize: 28 }}>{T('Everything else for the')} {p.modelName}</h3></div>
              <div className="pv-kitsum"><span>{kitIds.length} {T(kitIds.length === 1 ? 'part' : 'parts')} · <b>{aed(kitSum, false)}</b> </span><button type="button" className="sp-btn sm" onClick={(e) => { kitIds.forEach((k, i) => (i === 0 ? flyToCart(img.current, k, e) : store.add(k))); store.kit(p.modelName + ' kit', kitIds); }}>{T('Add the kit to cart')}</button></div>
            </div>
            <div className="pv-kitrow">{also.filter((a, i, l) => l.findIndex((b) => b.category === a.category) === i).map((a) => (
              <label key={a.id} className={'pv-ki' + (kit.includes(a.id) ? ' on' : '')}><input type="checkbox" checked={kit.includes(a.id)} onChange={() => setKit(kit.includes(a.id) ? kit.filter((k) => k !== a.id) : [...kit, a.id])} /><img src={a.img} alt="" loading="lazy" /><span><b>{a.part_name}</b><small>{a.gradeName} · {aed(a.price, false)}</small></span></label>
            ))}</div>
          </section>
        ) : null}

        {need.length ? <section className="pv-more"><div className="sp-head"><div><span className="sp-eb">{p.modelName}</span><h3 className="sp-h2" style={{ fontSize: 28 }}>{T('You may also need')}</h3></div></div>
          <div className="pv-row">{need.map((s) => <ProductCard key={s.id} p={s} st={st} trade={trade} open={onOpen} />)}</div></section> : null}
        {sim.length ? <section className="pv-more"><div className="sp-head"><div><span className="sp-eb">{p.part_name}</span><h3 className="sp-h2" style={{ fontSize: 28 }}>{T('Similar parts')}</h3></div></div>
          <div className="pv-row">{sim.map((s) => <ProductCard key={s.id} p={s} st={st} trade={trade} open={onOpen} />)}</div></section> : null}
        {viewed.length ? <section className="pv-more"><div className="sp-head"><div><span className="sp-eb">{T('Recently viewed')}</span></div></div><div className="pv-row">{viewed.map((s) => <ProductCard key={s.id} p={s} st={st} trade={trade} open={onOpen} />)}</div></section> : null}
      </div>
    </div>), document.body
  );
}

// owner (16 Nov): a discount code can be entered on the part itself; it is checked against the Control Room's coupons
// (some only for certain parts or categories) and carried to checkout.
function PvCode({ id, cat }: { id: string; cat: string }) {
  const [open, setOpen] = useState(false), [v, setV] = useState(''), [msg, setMsg] = useState<'' | 'ok' | 'bad'>('');
  useEffect(() => { try { const c = localStorage.getItem('se-coupon'); if (c) { setV(c); setMsg('ok'); } } catch { /* */ } }, []);
  const apply = (e: React.FormEvent) => { e.preventDefault(); const code = v.trim().toUpperCase(); if (!code) return;
    const cps = _sr<{ code: string; active?: boolean; until?: number; ids?: string[]; cats?: string[] }[]>('coupons', []) || [];
    const c = cps.find((x) => x.active !== false && x.code.toUpperCase() === code && (!x.until || x.until > Date.now()));
    const fits = !!c && (!c.ids || !c.ids.length || c.ids.includes(id)) && (!c.cats || !c.cats.length || c.cats.includes(cat));
    if (fits) { try { localStorage.setItem('se-coupon', code); } catch { /* */ } setMsg('ok'); } else setMsg('bad'); };
  // R16 (owner: "allow scanning QR codes of all kinds of promotions, for each product, not only code entry"): the camera reads a QR code (or a
  // photo of one) in any browser (lib/qrscan); the code, or the `code=` inside a promo link, fills the field and is applied.
  const [scan, setScan] = useState(false), [scanMsg, setScanMsg] = useState('');
  const fromText = (t: string) => { let c = t.trim(); try { const u = new URL(c); c = u.searchParams.get('code') || u.searchParams.get('promo') || u.pathname.split('/').filter(Boolean).pop() || c; } catch { /* plain code */ } return c.toUpperCase(); };
  const vid = useRef<HTMLVideoElement>(null), scanned = (t: string) => { setV(fromText(t)); setMsg(''); setScan(false); };
  useEffect(() => {
    if (!scan || !vid.current) return;
    return scanCode(vid.current, scanned, () => setScanMsg('no'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan]);
  if (!open && msg !== 'ok') return <button type="button" className="pv-code-open" onClick={() => setOpen(true)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9V6.5A1.5 1.5 0 0 1 4.5 5h15A1.500 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.500 1.5 0 0 1-1.5 1.5h-15A1.500 1.5 0 0 1 3 17.500V15a3 3 0 0 0 0-6zM14 9.500l-4 5M10 10h.01M14 14h.01" /></svg>{T('Have a discount code?')}</button>;
  return (
    <form className={'pv-code' + (msg ? ' ' + msg : '')} onSubmit={apply}>
      <input value={v} onChange={(e) => { setV(e.target.value); setMsg(''); }} placeholder={T('Discount code')} aria-label={T('Discount code')} autoCapitalize="characters" />
      <button type="button" className="pv-code-scan" onClick={() => { setScanMsg(''); setScan(true); }} aria-label={T('Scan a QR code')} title={T('Scan a QR code')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/></svg></button>
      <button type="submit" className="sp-btn sm dark">{T('Apply')}</button>
      {msg === 'ok' ? <small>✓ {T('Saved. It is applied at checkout.')}</small> : msg === 'bad' ? <small>{T('This code does not apply to this part.')}</small> : null}
      {scan && typeof document !== 'undefined' ? createPortal(<div className="pv-scan" role="dialog" aria-modal="true" aria-label={T('Scan a QR code') as string} onClick={(e) => { if (e.target === e.currentTarget) setScan(false); }}><div className="pvs"><button type="button" className="pvs-x" onClick={() => setScan(false)} aria-label={T('Close') as string}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <h3>{T('Scan a QR code')}</h3>
        <span className={'pvs-v' + (scanMsg === 'no' ? ' no' : '')}><video ref={vid} playsInline muted /><i aria-hidden="true" /></span>
        <p>{scanMsg === 'no' ? T('The camera is not available. Choose a photo of the code, or type it.') : scanMsg === 'none' ? T('There is no QR code in this photo.') : T('Point your camera at the QR code.')}</p>
        <label className="pvs-b">{T('Choose a photo')}<input type="file" accept="image/*" onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ''; if (!fl) return; const t = await codeInPhoto(fl); if (t) scanned(t); else setScanMsg('none'); }} /></label></div></div>, document.body) : null}
    </form>
  );
}

/** a panel that opens lower on the page than the button that opened it is brought into view, so the press is always answered on screen */
function askIn(el: HTMLElement | null) { if (el) requestAnimationFrame(() => { const r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 24 || r.top < 80) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); }
