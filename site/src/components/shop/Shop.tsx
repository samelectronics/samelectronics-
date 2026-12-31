'use client';
import { FAMILIES as FAMS } from '@/content/families';
import { HeroTitle, HeroBack } from '@/components/site/HeroType';
// P2 · THE SHOP (owner: "professional, like Amazon, so detailed"). Built from the home's language: graphite header with
// live circuits, the search like the hero, Find My Part, then categories, adverts, quick filters, a "Customize everything"
// panel, the results (grid or list), compare, My devices, and the product view inside the shop (?p=ID).
// mode="deals" is the Deals page: the same shop engine showing offers, new arrivals and limited stock.
// Everything reads the URL, so any view can be shared: /shop?q=a54&cat=BAT&sort=price-asc
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Filters, type Product, EMPTY, apply, data, products, fmt, aed, byId, facets, shots , priceText, ptitle, fix, prettyQuery } from '@/lib/catalog';
import { prefs, setPrefs, type Currency } from '@/lib/prefs';
import { store, useStore } from '@/lib/store';
import { useMe } from '@/lib/backend';
import { T, CountUp, Stars } from '@/components/site/ui';
import LiveSam from '@/components/samsoom/LiveSam';
import { play } from '@/lib/sound';
import ShopSearch from './ShopSearch';
import ScreenGrades from './ScreenGrades';
import ProductCard from './ProductCard';
import ProductView from './ProductView';
import Customize, { type View } from './Customize';
import CompareDemo from './CompareDemo';
import SortMenu from './SortMenu';
import ModelPhoto, { hasModelPhoto } from './ModelPhoto';
import DeviceArt from './DeviceArt';
import { SUB_FAMILIES, partName, partStock, requestPart, matchSubParts, partArt } from '@/lib/subparts';
import Banners from './Banners';
import InlineAd from './InlineAd';
/* in-grid ad cap per result list: the owner chose 3 (R17). NEXT_PUBLIC_SHOP_AD_CAP can override; 0 = no cap */
const AD_CAP = Math.max(0, parseInt(process.env.NEXT_PUBLIC_SHOP_AD_CAP || '3', 10));
import { isEmbed } from '@/lib/embed';
import CompareView from './CompareView';
import LogoMark from '@/components/site/LogoMark';
import { GradeTag, MakerTag } from './Tags';
import { CompareIcon } from './Icons';
import Trail from '@/components/site/Trail';
import ShopIntro from './ShopIntro';
import DevicePicker, { DevIcon, kindOf } from './DevicePicker';

const LIST_KEYS = ['brands', 'models', 'cats', 'parts', 'grades', 'makers', 'qualities', 'warranty', 'device', 'colours'] as const;
const URLK: Record<(typeof LIST_KEYS)[number], string> = { brands: 'brand', models: 'model', cats: 'cat', parts: 'part', grades: 'grade', makers: 'maker', qualities: 'quality', warranty: 'warranty', device: 'device', colours: 'colour' };
// owner (CC 47–49): six part families, then Accessories (screen protectors, later covers) and Tools; whole logic boards are not sold, so they have no tile.
// A family groups the catalogue categories behind it; tapping it filters to all of them.
const FAMILIES = FAMS; // R36 F1: the one family list (src/content/families.ts)
const CAT_IMG: Record<string, string> = { SCR: 'samsung-sp', BAT: 'part-bat', FLX: 'part-flx', BCV: 'part-bcv', FRM: 'part-frm', CAM: 'part-cam', SML: 'part-sml', TLS: 'part-board' };
const SORTS: [Filters['sort'], string][] = [['best', 'Best match'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['deal', 'Biggest discount'], ['stock', 'Most in stock'], ['new', 'Newest'], ['name', 'Name A–Z']];
type Scope = 'all' | 'deals' | 'new' | 'limited';

function fromUrl(): { f: Filters; p: string | null; scope: Scope } {
  const u = new URLSearchParams(location.search), f: Filters = { ...EMPTY, q: u.get('q') || '' };
  LIST_KEYS.forEach((k) => { const v = u.get(URLK[k]); if (v) (f[k] as string[]) = v.split(',').filter(Boolean); });
  // a shared link may say cat=screens or cat=scr: map a category's name or id (any case) to its real id so the list is never empty by spelling
  const cats = ((window as unknown as { SE_DATA?: { categories?: { id: string; name: string; one?: string }[] } }).SE_DATA?.categories) || [];
  if (cats.length) f.cats = f.cats.map((v) => { const l = v.toLowerCase(), c = cats.find((x) => x.id.toLowerCase() === l || x.name.toLowerCase() === l || (x.one || '').toLowerCase() === l); return c ? c.id : v; });
  if (u.get('min')) f.min = +u.get('min')!; if (u.get('max')) f.max = +u.get('max')!;
  if (u.get('stock') === '1') f.inStock = true; if (u.get('deals') === '1') f.deals = true; if (u.get('new') === '1') f.isNew = true;
  if (u.get('rating')) f.rating = +u.get('rating')!; if (u.get('sort')) f.sort = u.get('sort') as Filters['sort'];
  return { f, p: u.get('p'), scope: (u.get('scope') as Scope) || 'all' };
}
function toUrl(f: Filters, p: string | null, scope: Scope) {
  const u = new URLSearchParams(); if (f.q) u.set('q', f.q);
  LIST_KEYS.forEach((k) => f[k].length && u.set(URLK[k], f[k].join(',')));
  if (f.min != null) u.set('min', String(f.min)); if (f.max != null) u.set('max', String(f.max));
  if (f.inStock) u.set('stock', '1'); if (f.deals) u.set('deals', '1'); if (f.isNew) u.set('new', '1'); if (f.rating) u.set('rating', String(f.rating)); if (f.sort !== 'best') u.set('sort', f.sort);
  if (scope !== 'all') u.set('scope', scope); if (p) u.set('p', p);
  const s = u.toString(); history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash);
}

// R10 P1 · "Parts warehouse" cover: a wall of shelving with labelled bins, some lit; it is the shop's own signature
const WMONTHS = (w: string) => { const m = /(\d+)\s*(month|year)/i.exec(w || ''); return m ? +m[1] * (/year/i.test(m[2]) ? 12 : 1) : /life/i.test(w || '') ? 999 : 0; };
// compare rows: label, value, and (when one is better) a score where higher wins
const CMP_ROWS: [string, (p: Product) => string, ((p: Product) => number)?][] = [
  ['Price', (p) => priceText(p.price), (p) => -p.price], ['Grade', (p) => p.gradeName], ['Manufacturer', (p) => p.makerName], ['Quality', (p) => p.qualityName],
  ['Warranty', (p) => p.warranty, (p) => WMONTHS(p.warranty)], ['Stock (estimate)', (p) => String(p.stock_qty), (p) => p.stock_qty], ['Model', (p) => p.modelName],
];

/** owner (18 Nov): "the bold writing in the shop header should be more fun, like the ads: moving, crazy, techy". The
 *  first line slams in; the second keeps flipping through what we carry (grade, screen, battery, brand, model) with a
 *  glitch flip and a small counter, like a live readout. */
const ROT = ['Every grade.', 'Every screen.', 'Every battery.', 'Every brand.', 'Every model.'];
// what stands on the stage while each line is read: the real part and carton of that line, never a drawing
const SHOW = ['line-all', 'part-disp', 'part-bat', 'line-or', 'part-bcv'];
function ShopTop({ eb }: { eb: React.ReactNode }) {
  const [k, setK] = React.useState(0), box = React.useRef<HTMLSpanElement>(null), i = k % ROT.length, [ar, setAr] = React.useState('');
  React.useEffect(() => { setAr(document.documentElement.dir === 'rtl' ? '-ar' : ''); let see = true; const io = new IntersectionObserver(([e]) => { see = e.isIntersecting; }); if (box.current) io.observe(box.current);
    const t = window.setInterval(() => { if (!document.hidden && see && !document.documentElement.classList.contains('se-o-hold')) setK((v) => v + 1); }, 3200); return () => { window.clearInterval(t); io.disconnect(); }; }, []);
  // the next picture is asked for one turn ahead, so a part never arrives late
  React.useEffect(() => { const im = new Image(); im.src = '/assets/pose/' + SHOW[(i + 1) % SHOW.length] + ar + '-960.webp'; }, [i, ar]);
  // it stands in the free space between the words and the numbers, whatever the language or the screen; too little space, no stage
  React.useLayoutEffect(() => { const el = box.current, row = el?.parentElement; if (!el || !row) return; let dead = false;
    const fit = () => { if (dead) return; const h = row.querySelector('.shd') as HTMLElement, st = row.querySelector('.shop-stats') as HTMLElement | null, cs = getComputedStyle(h), g = document.createElement('canvas').getContext('2d')!; g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const w = Math.max(...['Every part.', ...ROT].map((x) => g.measureText(T(x) as string).width)) + 10, beside = st && st.offsetTop < h.offsetTop + h.offsetHeight - 8, end = beside ? (document.documentElement.dir === 'rtl' ? row.clientWidth - st.offsetLeft - st.offsetWidth : row.clientWidth - st.offsetLeft) : 0;
      const free = row.clientWidth - Math.min(w, h.offsetWidth) - (beside ? end : 0) - 16, z = Math.min(beside ? 1 : .46, free / 260); el.style.setProperty('--at', ((row.clientWidth - (beside ? end : 0) - free / 2 - 8) / Math.max(z, .1)).toFixed(0) + 'px'); el.style.setProperty('--z', z.toFixed(3)); el.style.display = z < .42 ? 'none' : ''; };
    fit(); document.fonts?.ready.then(fit); const ro = new ResizeObserver(fit); ro.observe(row); return () => { dead = true; ro.disconnect(); }; }, []);
  const pic = (n: number, c: string) => <span key={n} className={'shs3 ' + c + (/^line/.test(SHOW[n % SHOW.length]) ? ' wide' : '')}><img src={'/assets/pose/' + SHOW[n % SHOW.length] + ar + '-960.webp'} alt="" draggable={false} /></span>;
  return (
    <>
      <div className="shop-hd-l">{eb}
        <h1 className="sp-h1 shd" aria-label={T('Every part.') + ' ' + T('Every grade.')}>
          <span className="ht4 on shd-a" aria-hidden="true"><span className="ht4-l a">{T('Every part.').split(/\s+/).map((w, n) => <span key={n} className="ht4-w" style={{ ['--i' as string]: n } as React.CSSProperties}><span>{w}</span></span>)}</span></span>
          <span className="shd-b" aria-hidden="true"><span className="shd-w" key={k}>{T(ROT[i])}</span></span>
        </h1>
      </div>
      <span className="shs3-box" ref={box} aria-hidden="true"><i className="shs3-glow" />{k ? pic(k - 1, 'out') : null}{pic(k, 'in')}</span>
    </>
  );
}
const MQ = ['SCREENS', 'BATTERIES', 'FLEX CABLES', 'BACK COVERS', 'CAMERAS', 'FRAMES', 'SMALL PARTS'];

export default function Shop({ mode = 'shop' }: { mode?: 'shop' | 'deals' }) {
  // S-6d: a currency change anywhere re-prices every card here
  const [cur, setCur] = useState<Currency>('AED');
  useEffect(() => { const r = () => setCur(prefs().currency); r(); window.addEventListener('se:prefs', r); return () => window.removeEventListener('se:prefs', r); }, []);
  const scanRef = useRef<HTMLDivElement>(null), [dock, setDock] = useState(false);
  // owner: once the big search scrolls away, a slim one follows you smoothly under the bar (search, results, Customize)
  // R16 (owner: "the bar that must appear as soon as you leave the header and ads is not always working, sometimes it doesn't show"): the old
  // observer could miss a jump or a restored scroll position. The dock now follows the real position of the big search on every scroll frame (and
  // once on load and resize), so it is there whenever the big search is above the bar, and gone the moment it is back.
  useEffect(() => { let raf = 0; const chk = () => { raf = 0; const el = scanRef.current; if (!el) return; setDock(el.getBoundingClientRect().bottom < 78); }; const on = () => { if (!raf) raf = requestAnimationFrame(chk); }; window.addEventListener('scroll', on, { passive: true, capture: true }); window.addEventListener('resize', on); const t = window.setTimeout(chk, 120); chk(); return () => { window.removeEventListener('scroll', on, true); window.removeEventListener('resize', on); window.clearTimeout(t); if (raf) cancelAnimationFrame(raf); }; }, []);
  useEffect(() => { const o = () => setCmpOpen(true); window.addEventListener('se:open-compare', o); return () => window.removeEventListener('se:open-compare', o); }, []);
  useEffect(() => { document.documentElement.toggleAttribute('data-shop-dock', dock); return () => document.documentElement.removeAttribute('data-shop-dock'); }, [dock]);
  // owner (18 Nov night): the site bar itself turns into the shop bar. The shop tools sit exactly between the site
  // logo and the site's own buttons (account, notifications, cart, menu), which never hide.
  useEffect(() => {
    const fit = () => {
      const h = document.querySelector('header'); if (!h) return;
      const a = h.querySelector('.se-nav-row > a'), right = h.querySelector('.se-nav-right');
      if (!a || !right) return;
      // on a phone the logo's name hides in this mode, so measure from the round mark itself
      const small = window.innerWidth <= 1100, logo = (small && a.querySelector('.lm2')) || a;
      const keep = Array.from(right.children).filter((c) => !c.matches('.se-status, .se-contact-dd, .sc-host') && (c as HTMLElement).offsetWidth > 0);
      const root = document.documentElement, W = window.innerWidth, gap = small ? 10 : 18, lr = logo.getBoundingClientRect();
      // R10 audit: in Arabic, Persian and Urdu the logo is on the right and the icons on the left, so mirror the gap
      if (root.dir === 'rtl') {
        const left = keep.length ? Math.max(...keep.map((c) => c.getBoundingClientRect().right)) : 20;
        root.style.setProperty('--dock-l', Math.max(12, Math.round(left + 14)) + 'px'); root.style.setProperty('--dock-r', Math.round(W - lr.left + gap) + 'px');
      } else {
        const L = Math.round(lr.right + gap), R = keep.length ? Math.min(...keep.map((c) => c.getBoundingClientRect().left)) : W - 20;
        root.style.setProperty('--dock-l', L + 'px'); root.style.setProperty('--dock-r', Math.max(12, Math.round(W - R + 14)) + 'px');
      }
    };
    fit(); const t = window.setTimeout(fit, 400); window.addEventListener('resize', fit); window.addEventListener('se:lang', fit);
    return () => { window.clearTimeout(t); window.removeEventListener('resize', fit); window.removeEventListener('se:lang', fit); };
  }, [dock]);
  const [ready, setReady] = useState(false), [f, setF] = useState<Filters>(EMPTY), [pid, setPid] = useState<string | null>(null), [scope, setScope] = useState<Scope>(mode === 'deals' ? 'deals' : 'all');
  const [view, setView] = useState<View>({ cols: 4, list: false, trade: true, per: 24 }), [page, setPage] = useState(1), [cz, setCz] = useState(false), [cmpOpen, setCmpOpen] = useState(false), [cmpHint, setCmpHint] = useState(0), [diffOnly, setDiffOnly] = useState(false), [side, setSide] = useState(false);
  useEffect(() => { if (!side) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setSide(false); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [side]);
  const st = useStore(), [me] = useMe(), trade = !!me?.tradeApproved, [cv, setCv] = useState(0);
  useEffect(() => { const on = () => setCv((n) => n + 1); window.addEventListener('se:catalog', on); return () => window.removeEventListener('se:catalog', on); }, []);
  // the data is loaded by the page's scripts; wait for it, then read the link
  useEffect(() => {
    const go = () => { const u = fromUrl(); setF(u.f); setPid(u.p); if (u.scope !== 'all' || mode === 'deals') setScope(mode === 'deals' && u.scope === 'all' ? 'deals' : u.scope); try { const v = JSON.parse(localStorage.getItem('se-shop-view') || 'null'); if (v) setView(v); } catch { /* */ } setReady(true); };
    if (data() && shots()) go(); else { const iv = window.setInterval(() => { if (data() && shots()) { window.clearInterval(iv); go(); } }, 60); return () => window.clearInterval(iv); }
  }, [mode]);
  useEffect(() => { if (ready) toUrl(f, pid, scope); }, [f, pid, scope, ready]);
  useEffect(() => { setPage(1); }, [f, scope]);
  // owner (R12): "the ads still don't show when I scroll": the list stopped at 24 parts until "Show more" was pressed, so
  // only two ads ever appeared. The next page now loads by itself as the end comes near, and the ads keep coming.
  const moreRef = useRef<HTMLDivElement>(null);
  // owner (R19): "the Q&A updated while I scrolled and kicked me back up": endless auto-loading kept pushing the Q&A away.
  // Only the first two extra pages load by themselves (and only when the visitor scrolls DOWN onto the bar); after that the button does it.
  useEffect(() => { const el = moreRef.current; if (!el || page >= 3) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.boundingClientRect.top > 0) setPage((n) => Math.min(n + 1, 3)); }, { rootMargin: '0px 0px 400px 0px' }); io.observe(el); return () => io.disconnect(); }, [page]);
  useEffect(() => { try { localStorage.setItem('se-shop-view', JSON.stringify(view)); } catch { /* */ } }, [view]);
  // the phone's (or browser's) Back closes the open product and stays in the Shop: opening one adds a step to the history, closing takes it back
  const open = useCallback((p: Product) => { if (!new URLSearchParams(location.search).get('p')) history.pushState({ ...history.state, sePv: 1 }, '', location.href); setPid(p.id); }, []);
  const close = useCallback(() => { if (history.state?.sePv && new URLSearchParams(location.search).get('p')) history.back(); else setPid(null); }, []);
  useEffect(() => { const b = () => setPid(new URLSearchParams(location.search).get('p')); window.addEventListener('popstate', b); return () => window.removeEventListener('popstate', b); }, []);
  useEffect(() => { const o = () => { setPid(null); setCmpOpen(true); }; window.addEventListener('se:cmp-open', o); return () => window.removeEventListener('se:cmp-open', o); }, []);

  const base = useMemo(() => { if (!ready) return []; const all = products(); return scope === 'deals' ? all.filter((p) => p.deal > 0) : scope === 'new' ? all.filter((p) => p.isNew) : scope === 'limited' ? all.filter((p) => p.stock_qty > 0 && p.stock_qty < 6) : all; }, [ready, scope, cv]);
  const res = useMemo(() => (ready ? apply(f, base) : []), [f, base, ready]);
  // owner (18 Nov night): a search, a filter, a tab or a category takes you straight to the results (smoothly, with the
  // sticky bar's height left free), so nobody waits on the header wondering if anything happened
  // owner (doc 2): "should we add an option to close the quick filters as a side bar so the customer sees the products bigger and more
  // comfortably?": yes, on a desktop. The choice is remembered on this device.
  const [sideOff, setSideOff] = useState(false), [famOpen, setFam] = useState<string | null>(null);
  useEffect(() => { try { setSideOff(localStorage.getItem('se-shop-side') === 'off'); } catch { /* private mode */ } }, []);
  const toggleSide = () => setSideOff((v) => { const n = !v; try { localStorage.setItem('se-shop-side', n ? 'off' : 'on'); } catch { /* */ } return n; });
  const armed = useRef(false);
  useEffect(() => { if (!ready) return; const t = window.setTimeout(() => { armed.current = true; }, 800); return () => window.clearTimeout(t); }, [ready]);
  useEffect(() => {
    if (!armed.current) return; // never on page load or when a shared link opens with filters already set
    // owner (doc 1): clearing a search with the X (or removing the last filter) must NOT kick you down to the shop; it goes
    // down only when something is searched or selected
    const hasSel = !!(f.q || '').trim() || LIST_KEYS.some((k) => f[k].length > 0) || f.min != null || f.max != null || !!f.inStock || !!f.deals || !!f.isNew || !!f.rating || scope !== 'all';
    if (!hasSel) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector('.shop-body'); if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 92;
      if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top, behavior: 'smooth' });
    }, 120);
    return () => window.clearTimeout(t);
  }, [f, scope]);
  const fc = useMemo(() => (ready ? facets(f) : null), [f, ready, cv]);
  const D = data();
  const dockIc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const sync = () => dockIc.current?.querySelectorAll<HTMLElement>('[data-mirror]').forEach((b) => { const src = document.querySelector(b.dataset.mirror!) as HTMLElement | null; if (src && b.innerHTML !== src.innerHTML) { b.innerHTML = src.innerHTML; b.className = src.className + (b.classList.contains('mn') ? ' mn' : ''); } });
    sync(); const iv = window.setInterval(sync, 800); window.addEventListener('se:store', sync); return () => { window.clearInterval(iv); window.removeEventListener('se:store', sync); };
  }, []);
  // R36 J2: a family picked in the search dropdown opens that family here, exactly like its tile (filters + its sub-parts)
  useEffect(() => {
    const on = (e: Event) => { const fm = FAMILIES.find((x) => x.id === (e as CustomEvent).detail); if (!fm) return; setFam(fm.id); setF((o) => ({ ...o, q: '', cats: fm.cats.length ? [...fm.cats] : o.cats }));
      requestAnimationFrame(() => document.querySelector('.shop-cats, .shop-cat.on')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };
    window.addEventListener('se:shopfam', on); return () => window.removeEventListener('se:shopfam', on);
  }, []);
  if (!ready || !D || !fc) return <div className="shop-wait"><span /><span /><span /></div>;

  // R11 (speed): the iPad on the home page only ever shows the first rows, so it renders a dozen parts, not the full page
  const emb = isEmbed(), shown = res.slice(0, emb ? 12 : page * view.per), myModels = new Map(st.devices.map((d) => [d.model_id, d.nick || d.name]));
  const set = (patch: Partial<Filters>) => setF((o) => ({ ...o, ...patch }));
  const tog = (k: (typeof LIST_KEYS)[number], v: string) => setF((o) => ({ ...o, [k]: o[k].includes(v) ? o[k].filter((x) => x !== v) : [...o[k], v] }));
  const name = (k: (typeof LIST_KEYS)[number], v: string) => k === 'brands' ? D.brands.find((b) => b.id === v)?.name : k === 'models' ? D.models.find((m) => m.id === v)?.name : k === 'cats' ? T(D.categories.find((c) => c.id === v)?.name || v) : k === 'grades' ? D.gradeNames[v] : k === 'makers' ? D.manufacturers.find((m) => m.id === v)?.name : k === 'qualities' ? D.qualities.find((q) => q.id === v)?.name : k === 'parts' ? D.categories.find((c) => c.part === v)?.one || v : k === 'colours' ? D.colours.find((c) => c.id === v)?.name : T(v);
  const chips: [string, () => void][] = [
    ...LIST_KEYS.flatMap((k) => f[k].map((v) => [String(name(k, v) || v), () => tog(k, v)] as [string, () => void])),
    ...(f.min != null || f.max != null ? [['AED ' + (f.min ?? 0) + '–' + (f.max ?? '∞'), () => set({ min: null, max: null })] as [string, () => void]] : []),
    ...(f.inStock ? [[T('In stock'), () => set({ inStock: false })] as [string, () => void]] : []),
    ...(f.deals ? [[T('On offer'), () => set({ deals: false })] as [string, () => void]] : []),
    ...(f.isNew ? [[T('New'), () => set({ isNew: false })] as [string, () => void]] : []),
    ...(f.rating ? [['★ ' + f.rating + '+', () => set({ rating: 0 })] as [string, () => void]] : []),
  ];
  const cats = D.categories.map((c) => ({ ...c, n: base.filter((p) => p.category === c.id).length }));
  const cmp = st.compare.map(byId).filter(Boolean) as Product[];
  const openFmp = () => window.dispatchEvent(new CustomEvent('se:fmp', { detail: {} }));
  const counts = { deals: products().filter((p) => p.deal > 0).length, new: products().filter((p) => p.isNew).length, limited: products().filter((p) => p.stock_qty > 0 && p.stock_qty < 6).length };

  return (
    <div className={'shop' + (mode === 'deals' ? ' is-deals' : '')}>
      <ShopIntro />
      {/* header: the hero's language — graphite, live circuits, the search, Samsoom ready to help */}
      <section className="shop-hd shop-cine" data-tone="dark">
        <div className="cine-bg" aria-hidden="true"><i className="cine-wall" /><i className="shd-glow" /><i className="cine-beam" /><span className="cine-bokeh">{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} />)}</span><i className="cine-floor" /><i className="cine-grain" /><HeroBack word={mode === 'deals' ? 'DEALS' : 'PARTS'} /></div>
        <span className="shd-mq" aria-hidden="true" data-no-i18n="">{[0, 1].map((r) => <span key={r} className={'shd-row r' + r}>{[0, 1].map((x) => <span key={x}>{(r ? [...MQ].reverse() : MQ).map((w) => <b key={w}>{T(w)}<i /></b>)}</span>)}</span>)}</span>
        <div className="sp-wrap">
          <Trail label={T('You are here')} steps={[[T('Home'), '/'], [mode === 'deals' ? T('Deals & arrivals') : T('Shop')]]} />
          <div className="shop-hd-row">
            {mode === 'deals' ? <div className="shop-hd-l"><span className="sp-eb">{T('DEALS · ARRIVALS · LIMITED OFFERS')}</span><HeroTitle key={mode} a={T('Deals that')} b={T('end soon.')} /></div>
              : <ShopTop eb={<span className="sp-eb">{T('THE PARTS SHOP')}</span>} />}
            <div className="shop-stats">
              <span><b><CountUp to={products().length} /></b><small>{T('products')}</small></span>{/* R16: listings are products; "parts" always means units in stock */}
              <span><b><CountUp to={D.models.length} /></b><small>{T('models')}</small></span>
              <span><b>{D.brands.length}</b><small>{T('brands')}</small></span>
            </div>
          </div>
          <div className="shop-scan" ref={scanRef}><i className="shop-beam" aria-hidden="true" /><ShopSearch q={f.q} onQ={(q) => set({ q })} onFmp={openFmp} onFilters={() => setCz(true)} nFilters={chips.length} /></div>
          {/* owner (latest): a smaller, professional search that follows smoothly (see .shop-dock) */}
          <div className={'mdv' + (st.devices.length ? '' : ' none')} data-tour-step="2" data-tour-title="My devices" data-tour-text="Add the phones you fix most. I will mark every part that fits them.">
            {/* R47 (owner: "My devices and Add a device do not look professional; the edges, frames and cuts are not smooth; redesign, also how an added
                device shows"): one steel tray. The title, then each device as its own card with its real photo and how many parts we hold for it (a
                click shows only those), then the switch and one Add button. */}
            <span className="mdv-t"><b>{T('My devices')}</b>{st.devices.length ? null : <small>{T('Save the devices you fix most. I will mark every part that fits them.')}</small>}</span>
            {st.devices.length ? <span className="mdv-l">
              {st.devices.map((d) => { const n = products().filter((p) => p.model_id === d.model_id).length, on = f.models.includes(d.model_id); return (
                <span key={d.model_id} className={'mdv-d' + (on ? ' on' : '')}>
                  <button type="button" className="mdv-go" aria-pressed={on} title={d.nick || d.name} onClick={() => tog('models', d.model_id)}>
                    <span className="mdv-ph">{hasModelPhoto(d.model_id) ? <ModelPhoto id={d.model_id} h={44} /> : <DeviceArt kind={kindOf(d.model_id)} brand={D.models.find((m) => m.id === d.model_id)?.brand_id} h={42} />}</span>
                    <span className="mdv-n"><b data-no-i18n="">{d.nick || d.name}</b><small className={n ? 'in' : ''}>{n ? n + ' ' + T('parts') : T('On request')}</small></span>
                  </button>
                  <button type="button" className="mdv-x" aria-label={T('Remove')} onClick={() => store.device(d)}><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
                </span>); })}
            </span> : null}
            <span className="mdv-e">
              {st.devices.length ? (() => { const ids = st.devices.map((d) => d.model_id), on = ids.every((m) => f.models.includes(m)) && f.models.length === ids.length; return (
                <button type="button" role="switch" aria-checked={on} className={'mdv-sw' + (on ? ' on' : '')} onClick={() => set({ models: on ? [] : ids })}><i aria-hidden="true" />{T(st.devices.length > 1 ? 'Only parts that fit my devices' : 'Only parts that fit my device')}</button>
              ); })() : null}
              <DevicePicker cls="mdv-add" have={st.devices.map((d) => d.model_id)} onPick={(m) => store.device({ model_id: m.id, name: m.name })} />
            </span>
          </div>
        </div>
      </section>

      {/* R10 P1: Shop and Deals are one place; offers, new arrivals and limited stock are tabs (the /deals page opens here) */}
      <div className="sp-wrap deals-tabs" data-tour-step="3" data-tour-title="Deals, arrivals, limited" data-tour-text="Switch between offers, new stock and parts that are nearly gone.">
        {([['all', 'Everything', products().length, 'The whole shop'], ['deals', 'Offers', counts.deals, 'Discounts that end on a date'], ['new', 'New arrivals', counts.new, 'Fresh from this week’s shipments'], ['limited', 'Limited stock', counts.limited, 'Only a few left']] as [Scope, string, number, string][]).map(([k, l, n, d]) => (
          <button key={k} type="button" className={'dt' + (scope === k ? ' on' : '')} onClick={() => setScope(k)}><b>{T(l)}</b><small>{T(d)}</small><span>{n}</span></button>
        ))}
      </div>

      <div className="sp-wrap">
        {/* the categories, as big tiles with the part on its carton */}
        <div className="shop-cats" data-tour-step="4" data-tour-title="Shop by part" data-tour-text="Tap a part to see every model and grade we have of it.">
          {FAMILIES.map((fm) => { const n = cats.filter((c) => fm.cats.includes(c.id)).reduce((a, c) => a + c.n, 0), on = fm.cats.length > 0 && fm.cats.every((c) => f.cats.includes(c)), off = fm.soon === 'soon';
            return (
            <button key={fm.id} type="button" className={'shop-cat' + (on || famOpen === fm.id ? ' on' : '') + (off ? ' soon' : '')} disabled={off}
              onClick={() => { setFam(famOpen === fm.id && (on || !fm.cats.length) ? null : fm.id); if (fm.cats.length) set({ cats: on ? f.cats.filter((c) => !fm.cats.includes(c)) : [...f.cats.filter((c) => !fm.cats.includes(c)), ...fm.cats] }); }}>
              {fm.img ? <img src={'/assets/pose/' + fm.img + '-480.webp'} alt="" loading="lazy" decoding="async" /> : <span className="shop-cat-ic" aria-hidden="true"><svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 5l15 5v11c0 10-6.5 17-15 21C15.5 38 9 31 9 21V10z" /><path d="M17 24l5 5 9-11" /></svg></span>}
              <b>{T(fm.name)}</b><small>{fm.soon === 'soon' ? T('Coming soon') : fm.soon === 'req' ? T('On request') : n + ' ' + T('parts')}</small>
            </button>
          ); })}
        </div>
        {(() => { const fm = FAMILIES.find((x) => x.id === famOpen), sf = SUB_FAMILIES.find((x) => x.id === fm?.sub); if (!fm || !sf) return null; const sst = partStock();
          return (
            <div className="shop-subs" role="group" aria-label={T(fm.name)}>
              <span className="ss-lab">{T(fm.name)}</span>
              {sf.parts.map((id) => { const n = sst[id] || 0, on = f.parts.includes(id);
                return n ? <button key={id} type="button" className={'ss-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => set({ parts: on ? f.parts.filter((x) => x !== id) : [...f.parts, id] })}><img src={partArt(id)} alt="" loading="lazy" />{T(partName(id))}<em>{n}</em></button>
                  : <button key={id} type="button" className="ss-chip req" onClick={() => requestPart({ part: partName(id) })}><img src={partArt(id)} alt="" loading="lazy" />{T(partName(id))}<em>{T('On request')}</em></button>; })}
              {sf.soon ? <small className="ss-soon">{T(sf.soon)}</small> : null}
            </div>
          ); })()}
        {/* owner (18 Nov): every filter has its ads: mixed for everything, the topic's own commercial for a tab, a part family or a brand */}
        <Banners onDeals={() => setScope('deals')} onCat={(c) => set({ cats: [c] })} onGo={() => document.querySelector('.shop-body')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          ctx={scope !== 'all' ? { kind: scope as 'deals' | 'new' | 'limited', items: res } : f.cats.length === 1 ? { kind: 'cat', id: f.cats[0], items: res } : f.brands.length === 1 ? { kind: 'brand', id: f.brands[0], items: res } : null} />

        <div className={'shop-body' + (sideOff ? ' side-off' : '')}>
          {/* quick filters on the left; the full panel is one tap away */}
          {/* R31 sweep: on phone and tablet the filter panel closes by its X, a tap outside, or Escape (it only had 'Show results') */}
          {side && <button type="button" className="shop-scrim" aria-label={T('Close')} onClick={() => setSide(false)} />}
          <aside className={'shop-side' + (side ? ' open' : '')} aria-label={T('Filters')}>
            <button type="button" className="shop-side-x" aria-label={T('Close')} onClick={() => setSide(false)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            <div className="shop-side-in">
              {/* S-6b (CC35): one Customize entry only, the one beside Sort (this big duplicate card is gone) */}
              <span className="sf-qk">{T('Quick filters')}</span>
              {/* R22 #46: the full filters had no visible way in on laptop; one clear card opens them */}
              <button type="button" className="sf-all" onClick={() => { setSide(false); setCz(true); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
                <span><b>{T('All filters')}</b><small>{T('Grade, colour, warranty')}</small></span>
                <i aria-hidden="true">›</i>
              </button>
              <div className="sf"><b>{T('Availability')}</b>
                {([['inStock', 'In stock'], ['deals', 'On offer'], ['isNew', 'New arrivals']] as const).map(([k, l]) => <label key={k} className="sf-tg"><input type="checkbox" checked={f[k]} onChange={(e) => set({ [k]: e.target.checked })} /><i /><span>{T(l)}</span></label>)}
                {/* S-6c (CC52): "Fits my device" sits with the quick filters, only once a device is saved */}
                {st.devices.length ? (() => { const ids = st.devices.map((d) => d.model_id), on = ids.every((m) => f.models.includes(m)) && f.models.length === ids.length; return <label className="sf-tg sf-fit"><input type="checkbox" checked={on} onChange={() => set({ models: on ? [] : ids })} /><i /><span>{T(st.devices.length > 1 ? 'Fits my devices' : 'Fits my device')}</span></label>; })() : null}
              </div>
              {/* R17 · S-6c (owner CC p.52: "is rating the most useful? what kind of parts he wants"): Part type replaces Rating */}
              <div className="sf"><b>{T('Part type')}</b>{D.categories.filter((c) => fc.cats[c.id] || f.cats.includes(c.id)).map((c) => <label key={c.id} className="sf-o"><input type="checkbox" checked={f.cats.includes(c.id)} onChange={() => tog('cats', c.id)} /><i /><span>{T(c.name)}</span><small>{fc.cats[c.id] || 0}</small></label>)}</div>
              <div className="sf"><b>{T('Brand')}</b>{D.brands.filter((b) => fc.brands[b.id] || f.brands.includes(b.id)).map((b) => <label key={b.id} className="sf-o"><input type="checkbox" checked={f.brands.includes(b.id)} onChange={() => tog('brands', b.id)} /><i /><span>{b.name}</span><small>{fc.brands[b.id] || 0}</small></label>)}</div>
              <div className="sf"><b>{T('Grade')}</b>{Object.entries(D.gradeNames).filter(([g]) => fc.grades[g] || f.grades.includes(g)).map(([g, n]) => <label key={g} className="sf-o"><input type="checkbox" checked={f.grades.includes(g)} onChange={() => tog('grades', g)} /><i /><span><GradeTag g={g} name={n} /></span><small>{fc.grades[g] || 0}</small></label>)}</div>
              <div className="sf"><b>{T('Price')} <span className="sp-sample">AED</span></b>
                <div className="sf-pr"><input type="number" placeholder={T('Min')} value={f.min ?? ''} onChange={(e) => set({ min: e.target.value === '' ? null : +e.target.value })} /><i>–</i><input type="number" placeholder={T('Max')} value={f.max ?? ''} onChange={(e) => set({ max: e.target.value === '' ? null : +e.target.value })} /></div>
                <div className="sf-q">{[[0, 50], [50, 150], [150, 400], [400, null]].map(([a, b]) => <button key={String(a)} type="button" className={'sp-chip' + (f.min === a && f.max === b ? ' on' : '')} onClick={() => set({ min: a, max: b })}>{b ? a + '–' + b : a + '+'}</button>)}</div>
              </div>
              <div className="sf"><b>{T('Manufacturer')}</b>{D.manufacturers.filter((m) => fc.makers[m.id] || f.makers.includes(m.id)).map((m) => <label key={m.id} className="sf-o"><input type="checkbox" checked={f.makers.includes(m.id)} onChange={() => tog('makers', m.id)} /><i /><span><MakerTag m={m.id} name={m.name} size="sm" /></span><small>{fc.makers[m.id] || 0}</small></label>)}</div>
              <button type="button" className="sp-btn sm dark shop-side-done" onClick={() => setSide(false)}>{T('Show')} {fmt(res.length)} {T('results')}</button>
            </div>
          </aside>

          <div className="shop-main">
            {/* R25 #7 (owner: "the area between the ads and the products looks empty, not laid out well"): what you see and
                how to sort/view it now sit in ONE toolbar card; currency, VAT and trade prices in ONE slim strip under it */}
            <div className="lbr">
            <div className="lbr-l" aria-live="polite">
              <div className="lbr-t">
                <h2><span>{T('Showing')}</span> {(() => { const pick = (k: (typeof LIST_KEYS)[number]) => f[k].map((v) => String(name(k, v) || v)); const q = (f.q || '').trim(); const fam = FAMILIES.filter((x) => x.cats.length && x.cats.every((c) => f.cats.includes(c))); const famCats = new Set(fam.flatMap((x) => x.cats)); const catNames = f.cats.filter((c) => !famCats.has(c)).map((c) => String(name('cats', c) || c)); const partNames = [...fam.map((x) => T(x.name)), ...catNames]; const names = pick('models').length ? pick('models') : pick('brands').length ? pick('brands') : partNames; const sub = (pick('models').length || pick('brands').length) && partNames.length ? ' · ' + partNames.slice(0, 2).join(', ') : ''; return q ? '“' + q + '”' : names.length ? names.slice(0, 2).join(', ') + (names.length > 2 ? ' +' + (names.length - 2) : '') + sub : T('All parts'); })()}</h2>
                {(() => { const fx = f.q && f.q.trim().length > 2 && res.length < 3 ? fix(f.q) : null; /* R19: only offer a correction when the search finds (almost) nothing */ return fx && fx.changed && fx.fixed.trim() ? <button type="button" className="shop-dym" onClick={() => set({ q: fx.fixed })}>{T('Did you mean')} <b>{prettyQuery(fx.fixed)}</b>?</button> : null; })()}
              </div>
              <dl className="lbr-n">
                <div><dt>{T('results')}</dt><dd>{fmt(res.length)}</dd></div>
                <div><dt>{T('In stock')}</dt><dd>{fmt(res.filter((p) => p.stock_qty > 0).length)}</dd></div>
                <div><dt>{T('From')}{trade ? ' · ' + T('Trade') : ''}</dt><dd>{res.length ? aed(Math.min(...res.map((p) => (trade ? p.wholesale_price : p.price)))) : '—'}</dd></div>
              </dl>
            </div>
            <div className="lbr-r" data-tour-step="9" data-tour-title="Sort and view" data-tour-text="Sort by price, newest or best match, and switch between the grid and the list.">
              <button type="button" className="lbr-b f" onClick={() => setCz(true)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>{T('Filters')}{chips.length ? <em>{chips.length}</em> : null}</button>
              <button type="button" className="lbr-b s" onClick={toggleSide} aria-pressed={sideOff}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></svg>{sideOff ? T('Show filters') : T('Hide filters')}</button>
              <SortMenu value={f.sort} options={SORTS} onChange={(k) => set({ sort: k })} />
              <span className="lbr-v">
                <button type="button" className={!view.list ? 'on' : ''} onClick={() => setView({ ...view, list: false })} aria-label={T('Grid')}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></svg></button>
                <button type="button" className={view.list ? 'on' : ''} onClick={() => setView({ ...view, list: true })} aria-label={T('List')}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="18" height="4" rx="1.5" /><rect x="3" y="10" width="18" height="4" rx="1.5" /><rect x="3" y="16" width="18" height="4" rx="1.5" /></svg></button>
              </span>
            </div>
            </div>
            {chips.length ? <div className="shop-chips">{chips.map(([l, x], i) => <button key={l + i} type="button" className="sp-chip on" onClick={x}>{l}<span className="x">×</span></button>)}<button type="button" className="shop-clear" onClick={() => setF({ ...EMPTY, sort: f.sort })}>{T('Clear all')}</button></div> : null}
            {/* S-6d (UC19): a thin, honest info row above the products: the currency in use, VAT, and a one-tap switch */}
            <div className="lbr-m" data-cur={cur}>
              <span>{T('Prices in')} <b>{cur}</b> · {T('excl. 5% VAT')}</span>
              {!trade ? <span className="lbr-tr" data-tour-step="10" data-tour-title="Trade prices" data-tour-text="Repair shops and traders: apply once, and every part shows your trade price."><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{T('Approved trade accounts see their trade price on every part.')} <a className="lbr-how" href="/wholesale">{T('How to get trade prices')}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></span> : null}
              <span className="cn-seg" role="group" aria-label={T('Currency')}>{(['AED', 'EUR', 'USD'] as Currency[]).map((x) => <button key={x} type="button" className={x === cur ? 'on' : ''} aria-pressed={x === cur} onClick={() => setPrefs({ currency: x })}>{x}</button>)}</span>
            </div>

            {f.cats.length === 1 && f.cats[0] === 'SCR' ? <ScreenGrades items={base.filter((p) => p.category === 'SCR')} on={f.grades} onPick={(g) => tog('grades', g)} /> : null}
            {/* owner (18 Nov): repair shops come back for the same parts: the last ones you opened, one tap away */}
            {(() => { const rv = st.viewed.map(byId).filter(Boolean).slice(0, 10) as Product[]; return rv.length ? (
              <div className="rcv-row" aria-label={T('Recently viewed')}>
                {/* owner (19 Nov): "crowded and weird": one slim history strip */}
                <span className="rcv-h"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><b>{T('Recently viewed')}</b></span>
                <div className="rcv-list">{rv.map((p) => (
                  <button type="button" key={p.id} className="rcv-it" onClick={() => open(p)}>
                    <img src={p.img} alt="" loading="lazy" />
                    <span><b>{ptitle(p)}</b><small>{p.gradeName} · {aed(p.price, false)}</small></span>
                  </button>
                ))}</div>
                <button type="button" className="rcv-clr" onClick={() => store.clearViewed()} aria-label={T('Clear')} title={T('Clear')}>×</button>
              </div>
            ) : null; })()}
            {res.length ? (
              <div className={'shop-grid' + (view.list ? ' list' : '')} style={{ ['--cols' as string]: view.cols }}>
                {shown.map((p, k) => {
                  /* owner (18 Nov): the ads keep coming as you scroll. R10: the first one after two rows (so it is seen
                     early), then one every three rows; a short list gets one at its end */
                  const row = view.list ? 1 : Math.max(1, +view.cols || 4), first = row * 2, every = row * 3, n = k + 1;
                  const mid = n === first ? 1 : n > first && (n - first) % every === 0 ? 1 + (n - first) / every : 0;
                  const slot = mid && n < shown.length ? mid : n === shown.length && shown.length >= 3 && shown.length < first + every ? (mid || Math.floor(Math.max(0, n - first) / every) + 1) + (n >= first ? 1 : 0) : 0;
                  return <React.Fragment key={p.id}><ProductCard p={p} st={st} trade={trade} open={open} list={view.list} fits={myModels.get(p.model_id)} tour={k === 0} />{slot && !emb && (!AD_CAP || slot <= AD_CAP) ? <InlineAd slot={slot} lastCat={f.cats[0]} /> : null}</React.Fragment>;
                })}
              </div>
            ) : (
              <div className="sp-empty shop-none">
                <LiveSam circle size={96} mood="think" />
                {/* R22 #3: a model from the brand charts that has no stock yet says so plainly */}
                {f.models.length && f.models.every((id) => D.models.find((m) => m.id === id)?.soon) ? <>
                  <b>{T('We will restock soon')}</b>
                  <span>{T('This model is on our list but its parts are not in stock yet. Ask me and we will tell you the moment they arrive.')}</span>
                </> : <>
                <b>{T('Nothing matches all of that.')}</b>
                <span>{T('Remove a filter, try another spelling, or ask me: we may have it in the back.')}</span>
                </>}
                {(() => { const ms = f.q ? matchSubParts(f.q).filter((x) => !x.n) : []; return ms.length ? <span className="sp-acts" style={{ justifyContent: 'center' }}>{ms.slice(0, 3).map((x) => <button key={x.id} type="button" className="sp-btn sm" onClick={() => requestPart({ part: x.name, q: f.q })}>{T('Ask for')} {T(x.name)}</button>)}</span> : null; })()}
                <span className="sp-acts" style={{ justifyContent: 'center' }}><button type="button" className="sp-btn sm" onClick={() => setF({ ...EMPTY })}>{T('Clear filters')}</button><button type="button" className="sp-btn sm ghost" onClick={() => window.dispatchEvent(new CustomEvent('se:chat', { detail: { q: f.q || 'Do you have this part?' } }))}>{T('Ask Samsoom')}</button></span>
              </div>
            )}
            {shown.length < res.length ? <div className="shop-more" ref={moreRef}><span>{T('Showing')} {shown.length} {T('of')} {fmt(res.length)}</span><i><em style={{ width: (shown.length / res.length) * 100 + '%' }} /></i><button type="button" className="sp-btn" onClick={() => setPage(page + 1)}>{T('Show more')}</button></div> : null}
          </div>
        </div>
      </div>

      {cmpHint ? <CompareDemo onClose={() => { setCmpHint(0); play('close'); }} /> : null}
      <div className={'shop-dock' + (dock ? ' on' : '')} aria-hidden={!dock}>
        <div className="sp-wrap shop-dock-in">
          {/* owner (16 Nov): once you scroll, the shop has its OWN bar (no double bar): logo, search, results and
              filters, then account, cart and the menu (they use the site bar's own buttons) */}
          <a className="shop-dock-logo" href="/" aria-label="Sam Electronics"><LogoMark size={40} animate={false} /><span><b>SAM ELECTRONICS</b><small>QUALITY · WARRANTY · PRICE</small></span></a>
          {/* owner (18 Nov): "a premium search that follows you, with an LED running round its outline, and only the shop's
              essential tools": search in a running-light frame, then Find My Part, Filters, Compare and the cart */}
          <span className="dk-led"><ShopSearch compact count={res.length} q={f.q} onQ={(q) => { set({ q }); }} onFmp={openFmp} onFilters={() => setCz(true)} nFilters={chips.length} /></span>
          <span className="dk-tools">
            <button type="button" className={'dk-b' + (cmp.length < 1 ? ' off' : '')} onClick={() => { if (cmp.length) { setCmpOpen(true); return; } /* R22 #41: nothing to compare yet: Samsoom explains, with the "wrong" sound */ play('oops'); setCmpHint(1); }} aria-label={T('Compare')}><CompareIcon size={16} /><span className="t">{T('Compare')}</span>{cmp.length ? <em>{cmp.length}</em> : null}</button>
            <span className="shop-dock-ic" ref={dockIc}>
              <button type="button" data-mirror='header [data-tour="cart"]' aria-label={T('Cart')} onClick={() => (document.querySelector('header [data-tour="cart"]') as HTMLElement | null)?.click()} />
            </span>
          </span>
        </div>
      </div>

      {/* compare tray */}
      {cmp.length ? (
        <div className="cmp-tray">
          <span className="cmp-l"><b>{T('Compare')}</b><small>{cmp.length < 2 ? T('Pick another part to compare') : cmp.length + ' / 3'}</small></span>
          <span className="cmp-items">{cmp.map((p) => <span key={p.id} className="cmp-it"><img loading="lazy" decoding="async" src={p.img} alt="" /><span className="cmp-it-t"><small>{p.title}</small><GradeTag g={p.grade} name={p.gradeName} size="sm" /></span><button type="button" onClick={() => store.cmp(p.id)} aria-label={T('Remove')}>×</button></span>)}</span>
          <button type="button" className="sp-btn sm" disabled={cmp.length < 2} onClick={() => { close(); setCmpOpen(true); }}>{T('Compare now')}</button>
          <button type="button" className="cmp-clr" onClick={() => cmp.forEach((p) => store.cmp(p.id))}>{T('Clear')}</button>
        </div>
      ) : null}
      {cmpOpen && cmp.length ? <CompareView items={cmp} onClose={() => setCmpOpen(false)} onOpen={(p) => open(p)} /> : null}

      <Customize open={cz} f={f} view={view} onClose={() => setCz(false)} onApply={(nf, nv) => { setF(nf); setView(nv); setCz(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      <ProductView id={pid} me={me} onClose={close} onOpen={open} />
    </div>
  );
}
