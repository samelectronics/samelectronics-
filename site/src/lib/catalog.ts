'use client';
// P1 · The shop's catalogue engine. Reads the product data the whole site already uses (window.SE_DATA, built from the
// owner's Products.xlsx) and adds what the shop needs on top: brand/model names, the product photo, price labels, a
// typo-tolerant search with suggestions, every filter of the "customize" panel, facet counts and sorting.
// When Supabase is connected (src/lib/backend), products come from the `products` table instead, in the same shape.
//
// Prices: the data stays the owner's working catalogue until real prices arrive; the public site never labels it "sample" (R16).

export type Raw = {
  id: string; model_id: string; category: string; part: string; part_name: string; grade: string; quality: string; manufacturer: string;
  title: string; shot: string; retail_price: number; wholesale_price: number; stock_qty: number; low_stock_threshold: number;
  badges: string[]; visible: boolean; sample?: boolean; colour?: string;
  /** R9 · how the price shows (set per product in the Control Room): exact (default), range (price → price_max), from,
   *  whatsapp (ask for price), call, trade (trade accounts only); price_note is a short line under the price. */
  price_mode?: PriceMode; price_max?: number; price_note?: string;
};
export type PriceMode = 'exact' | 'range' | 'from' | 'whatsapp' | 'call' | 'trade';
/** can it go in the cart as it is shown? (ask/call need a conversation first; trade-only needs a trade account) */
export const buyable = (_p?: unknown, _trade = false) => true; // R9: everything goes in the cart; no price or no stock = confirmed on WhatsApp
/** has a fixed price for this customer (otherwise it is confirmed on WhatsApp and left out of the total) */
export const fixedPrice = (p: { price_mode?: PriceMode; price?: number; retail_price?: number; stock_qty?: number }, trade = false) => (!p.price_mode || p.price_mode === 'exact' || (p.price_mode === 'trade' && trade)) && (p.price ?? p.retail_price ?? 0) > 0 && (p.stock_qty ?? 1) > 0;
export type Product = Raw & {
  brand: string; brandName: string; modelName: string; series: string; device: string; catName: string; gradeName: string;
  makerName: string; rawMaker?: string; qualityName: string; img: string; imgBig: string; deal: number; dealEnds: number; price: number;
  rating: number; reviews: number; warranty: string; hay: string; isNew: boolean; best: boolean;
};
type D = {
  brands: { id: string; name: string; group: string }[]; models: { id: string; brand_id: string; series: string; name: string; device: string; model_numbers?: string[]; soon?: boolean }[];
  categories: { id: string; name: string; one: string; part?: string; soon?: boolean }[]; gradeNames: Record<string, string>; makerNames: Record<string, string>;
  qualities: { id: string; name: string }[]; manufacturers: { id: string; name: string }[]; colours: { id: string; name: string }[];
  products: Raw[]; deals: { product_id: string; discount: number; starts: number; ends: number }[];
  contact: { wa: string; email: string; phone: string };
};
type Shots = { forCat: (c: string, b: string, m: string) => string; forPart?: (p: string, c: string, b: string, m: string, model?: string) => string; url: (id: string, w: number) => string };
const W = () => window as unknown as { SE_DATA?: D; SE_SHOTS?: Shots };
export const shots = (): Shots | undefined => (typeof window !== 'undefined' ? W().SE_SHOTS : undefined);

export const data = (): D | null => (typeof window !== 'undefined' && W().SE_DATA) || null;
export const VAT = 0.05; // UAE VAT (owner: 5%)
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
// R9: prices can be shown in USD or EUR (the visitor's choice in Settings); orders and invoices stay in AED
import { prefs, RATES, type Currency } from './prefs';
// owner (CC 47): choosing a currency on one product changes only that product; the "show all prices in…" tick makes it the site-wide choice
export const curOv: { c: Currency | null } = { c: null };
import { swapPart } from '@/i18n/parts';
// R16 (owner rule): the public site never labels a price "sample". The second argument is kept so existing calls stay valid.
export const aed = (n: number, _sample = true) => { const c: Currency = typeof window === 'undefined' ? 'AED' : curOv.c || prefs().currency; return (c === 'AED' ? 'AED ' + fmt(n) : '≈ ' + c + ' ' + (n * RATES[c]).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })); }; // eslint-disable-line @typescript-eslint/no-unused-vars

/** R9 · a product's price as text: never “AED 0” — no price means we confirm it */
export const priceText = (n: number, sample = false) => (n > 0 ? aed(n, sample) : (typeof window !== 'undefined' && (window as unknown as { seI18n?: { t: (s: string) => string } }).seI18n?.t('Ask for price')) || 'Ask for price');
// a stable pseudo-random number per id (placeholder ratings until account holders rate)
const WARRANTY: Record<string, string> = { OR: '6 months', OL: '3 months', IN: '1 month', AQ: '1 month' };
export const warrantyOf = (grade: string) => WARRANTY[grade] || '1 month';

let cache: { d: D; list: Product[]; v: number } | null = null, ver = 0;
/** P5: the Control Room's edits (prices, stock, visibility, new products) are applied on top of the catalogue. In the demo
 *  they live in the browser's demo database ('se-db' → settings); on Supabase the products table itself is edited. */
type Over = Record<string, Partial<Raw>>;
function overrides(): { over: Over; added: Raw[] } {
  try { const s = JSON.parse(localStorage.getItem('se-db') || '{}').settings || {}; return { over: s['catalog-overrides'] || {}, added: s['catalog-added'] || [] }; } catch { return { over: {}, added: [] }; }
}
export function invalidate() { ver++; cache = null; vocab = null; if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('se:catalog')); }
if (typeof window !== 'undefined') window.addEventListener('se:db', () => { const o = JSON.stringify(overrides()); if (o !== lastOver) { lastOver = o; invalidate(); } });
let lastOver = '';
export function rawProducts(): Raw[] {
  const d = data(); if (!d) return [];
  const { over, added } = overrides();
  return [...d.products, ...added].map((p) => (over[p.id] ? { ...p, ...over[p.id] } : p));
}
const SCREEN_MAKERS = new Set(['service-pack', 'gx', 'yk', 'zy', 'repaied']);
const OTHER_MAKERS = new Set(['anther', 'other', '']);
/** Owner (CC 46): "apple only has original, GX and incell" — screens for Apple are Original, GX (AAA by GX) or Incell.
 *  Every product is still sample data (`sample: true`); this keeps the shop truthful until the real list is imported. */
function appleScreenOk(p: Raw, M: Map<string, { brand_id: string }>) {
  if (p.category !== 'SCR' || M.get(p.model_id)?.brand_id !== 'apple') return true;
  return p.grade === 'OR' || p.grade === 'IN' || p.manufacturer === 'gx';
}
/** R17 (owner CC 46, S-10b/c): every product a shop rule keeps off the shelf, with the reason, for the Admin list
 *  (/admin/hidden). The shop never shows these; the team fixes the grade or maker and they come back by themselves. */
export function hiddenByRules(): { id: string; title: string; brand: string; model: string; grade: string; maker: string; why: string }[] {
  const d = data(); if (!d) return [];
  const M = new Map(d.models.map((m) => [m.id, m]));
  const out: { id: string; title: string; brand: string; model: string; grade: string; maker: string; why: string }[] = [];
  for (const p of rawProducts()) {
    const m = M.get(p.model_id), brand = m?.brand_id || 'other';
    const row = (why: string) => out.push({ id: p.id, title: p.title, brand, model: m?.name || p.model_id, grade: d.gradeNames[p.grade] || p.grade, maker: p.manufacturer, why });
    if (p.visible === false || /CANCEL/i.test(p.title)) continue;
    if (!appleScreenOk(p, M)) row('Apple screens are only Original, GX or Incell');
    else if (p.category === 'SCR' && p.manufacturer === 'gx' && brand !== 'apple') row('GX is for Apple screens only');
    else if (p.category !== 'SCR' && p.grade === 'IN') row('Incell is a screen grade only');
  }
  return out;
}
export function products(): Product[] {
  const d = data(); if (!d) return [];
  if (cache && cache.d === d && cache.v === ver) return cache.list;
  const B = new Map(d.brands.map((b) => [b.id, b])), M = new Map(d.models.map((m) => [m.id, m])), C = new Map(d.categories.map((c) => [c.id, c]));
  const Q = new Map(d.qualities.map((q) => [q.id, q.name])), MK = new Map(d.manufacturers.map((q) => [q.id, q.name]));
  const now = Date.now(), DL = new Map(d.deals.filter((x) => x.ends > now && (!x.starts || x.starts <= now)).map((x) => [x.product_id, x])); // R34: only running offers (the order is priced the same way)
  const S = shots();
  const list = rawProducts().filter((p) => p.visible !== false && !/CANCEL/i.test(p.title) && appleScreenOk(p, M) && !(p.category === 'SCR' && p.manufacturer === 'gx' && M.get(p.model_id)?.brand_id !== 'apple') && !(p.category !== 'SCR' && p.grade === 'IN')).map((p) => { // R9: Daftra's cancelled items never show
    const m = M.get(p.model_id), b = m ? B.get(m.brand_id) : undefined, brand = b ? b.id : 'other', dl = DL.get(p.id);
    const pose = S ? (S.forPart ? S.forPart(p.part, p.category, brand, p.manufacturer, p.model_id) : S.forCat(p.category, brand, p.manufacturer)) : p.shot;
    // R17 (owner CC p.48: "remove the sample, real info, finalize the website for real use"): offers come only from the deals the
    // team sets (data / Control Room). The generated "1 in 9 parts" sample discounts are gone.
    const deal = dl ? dl.discount : 0;
    // owner (CC 47): Service Pack and GX are screen labels; no other part wears them (the carton already follows this)
    // Opus pass (S.13e, S.5i): screen factories (YK, ZY, refurbished OLED) are screen labels too, and an unknown maker
    // ("Other") is never shown, so a part never reads "Other · Other". Batteries/backs keep a real origin (Taiwan, OEM).
    const hideMk = (p.category !== 'SCR' && SCREEN_MAKERS.has(p.manufacturer)) || OTHER_MAKERS.has(p.manufacturer);
    const out: Product = {
      ...p, manufacturer: hideMk ? '' : p.manufacturer, brand, brandName: b ? b.name : '', modelName: m ? m.name : '', series: m ? m.series : '', device: m ? m.device : 'phone',
      catName: C.get(p.category)?.name || p.category, gradeName: d.gradeNames[p.grade] || p.grade, makerName: hideMk ? '' : MK.get(p.manufacturer) || d.makerNames[p.grade] || p.manufacturer, rawMaker: p.manufacturer,
      qualityName: Q.get(p.quality) || p.quality, img: S ? S.url(pose, 480) : '', imgBig: S ? S.url(pose, 960) : '',
      deal, dealEnds: dl ? dl.ends : 0, price: Math.round(p.retail_price * (1 - deal / 100)),
      // R17: no generated stars, review counts, "new" or "best seller". Stars come only from real customer reviews (the product
      // view reads them from the backend); "new" and "best seller" only from the badges the team sets on the product.
      rating: 0, reviews: 0, warranty: warrantyOf(p.grade),
      hay: '', isNew: (p.badges || []).some((x) => /^new/i.test(x)), best: (p.badges || []).some((x) => /best/i.test(x)),
      // R17: a colour shows only when the product really has one (set in the data / Control Room); never a guessed one
      colour: p.colour || '',
    };
    out.hay = norm([out.title, out.brandName, out.modelName, out.series, out.catName, out.part_name, out.gradeName, out.makerName, out.qualityName, p.id].join(' '));
    return out;
  });
  cache = { d, list, v: ver };
  return list;
}
export const byId = (id: string) => products().find((p) => p.id === id) || null;

// ── search ───────────────────────────────────────────────────────────────────────────────────────────────
export const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9؀-ۿऀ-ॿЀ-ӿ]+/g, ' ').trim();
// words people type for the same thing
const ALIAS: Record<string, string> = { iphone: 'iphone', ip: 'iphone', aple: 'apple', samsng: 'samsung', sumsung: 'samsung', galaxy: 'samsung', lcd: 'screen', display: 'screen', oled: 'screen', glass: 'screen', touch: 'screen', battry: 'battery', batery: 'battery', bat: 'battery', charging: 'flex', charger: 'flex', port: 'flex', cam: 'camera', camra: 'camera', back: 'back', housing: 'frame', chassis: 'frame', 'شاشة': 'screen', 'بطارية': 'battery', 'كاميرا': 'camera', 'ايفون': 'iphone', 'سامسونج': 'samsung' };
const STOP = new Set('do does u you ya have has got any is are there the a an of for to my me i we need want looking price prices cost how much what which please pls plz can could hi hello hey with and or in on at this that it its your'.split(' '));
function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = v[0]; v[0] = i; let best = v[0];
    for (let j = 1; j <= b.length; j++) { const t = v[j]; v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; best = Math.min(best, v[j]); }
    if (best > max) return max + 1;
  }
  return v[b.length];
}
let vocab: { d: D; words: string[] } | null = null;
function words(): string[] {
  const d = data(); if (!d) return [];
  if (vocab && vocab.d === d) return vocab.words;
  const set = new Set<string>(); products().forEach((p) => p.hay.split(' ').forEach((w) => w.length > 1 && set.add(w)));
  // R24: every model and brand name too, not only what is in stock now, so "OnePlus Nord" or "iQOO Neo" is understood and kept
  // (before, a word that only appears in models without parts, like "Nord", was dropped and the search showed the whole brand)
  d.models.forEach((m) => norm(m.name + ' ' + (m.series || '')).split(' ').forEach((w) => w.length > 1 && set.add(w)));
  d.brands.forEach((b) => norm(b.name).split(' ').forEach((w) => w.length > 1 && set.add(w)));
  vocab = { d, words: [...set] }; return vocab.words;
}
/** each typed word → the closest real word (typos up to 1–2 letters), so "iphon 13 scren" finds "iphone 13 screen" */
export function fix(q: string): { terms: string[]; fixed: string; changed: boolean } {
  // "back glass", "rear panel", "battery door" are the back cover, not the screen
  const W = words(), raw = norm(q).replace(/\b(back|rear|battery) (glass|panel|door|lid|housing)\b/g, 'back cover').split(' ').filter(Boolean);
  let typo = false; // only a corrected or dropped word is worth a "did you mean"; another word for the same thing ("lcd") is not
  // filler words ("do you have", "price of", "pls") are dropped; unknown words with no close match are dropped too
  const terms = raw.filter((w) => !STOP.has(w)).map((w, i, all) => {
    if (ALIAS[w]) { if (ALIAS[w] !== w && lev(w, ALIAS[w], 2) <= 2) typo = true; return ALIAS[w]; }
    if (/^\d+$/.test(w) || W.includes(w)) return w;
    const more = W.filter((x) => x.startsWith(w)); // still being typed (last word), or cut short ("iphon 13"): then the shortest full word
    if (more.length) { if (i === all.length - 1 || w.length < 4) return w; typo = true; return more.reduce((a, b) => (b.length < a.length ? b : a)); }
    typo = true; if (w.length < 3) return '';
    const max = w.length <= 4 ? 1 : 2; let best = '', bd = max + 1;
    for (const x of W) { const dd = lev(w, x, max); if (dd < bd) { bd = dd; best = x; if (dd === 1 && max === 1) break; } }
    return best;
  }).filter(Boolean);
  return { terms, fixed: terms.join(' '), changed: typo };
}
/** "huawei p30" → "Huawei p30": a corrected search shows brand names the way the brand writes them (S-4e) */
export function prettyQuery(q: string): string {
  const d = data(); if (!d) return q;
  const B = new Map(d.brands.map((b) => [b.id.toLowerCase(), b.name]));
  return q.split(/(\s+)/).map((w) => B.get(w.toLowerCase()) || w).join('');
}
export function search(q: string, list = products()): Product[] {
  if (!norm(q)) return list;
  const { terms } = fix(q);
  // words we do not know at all (nothing close in the catalogue) must not turn into "show everything"
  if (!terms.length && norm(q).split(' ').some((w) => w && !STOP.has(w))) return [];
  return list.map((p) => {
    let sc = 0; for (const t of terms) { if (p.hay.includes(' ' + t + ' ') || p.hay.startsWith(t + ' ')) sc += 3; else if (p.hay.includes(t)) sc += 1; else return null; }
    if (norm(p.modelName) === terms.filter((t) => !['screen', 'battery', 'camera', 'flex', 'frame', 'back'].includes(t)).join(' ')) sc += 4;
    return { p, sc };
  }).filter(Boolean).sort((a, b) => b!.sc - a!.sc).map((x) => x!.p);
}
/** suggestions under the search box: models, brands and parts that match what is typed so far */
export function suggest(q: string, n = 8) {
  const d = data(); if (!d || !norm(q)) return [];
  const { terms } = fix(q), t = terms.join(' ');
  const out: { kind: 'model' | 'brand' | 'part'; label: string; sub: string; q: string; brand?: string; id?: string; img?: string; price?: number; model?: string }[] = [];
  if (terms[0]) d.brands.forEach((b) => { if (norm(b.name).startsWith(terms[0])) out.push({ kind: 'brand', label: b.name, sub: d.models.filter((m) => m.brand_id === b.id).length + ' models', q: b.name, brand: b.id }); });
  const ms = !terms.length ? [] : d.models.filter((m) => terms.every((x) => norm(m.name + ' ' + m.series).includes(x) || norm(d.brands.find((b) => b.id === m.brand_id)?.name || '').includes(x)));
  const has = new Set(products().map((p) => p.model_id));
  ms.sort((a, b) => +has.has(b.id) - +has.has(a.id)).slice(0, 5).forEach((m) => out.push({ kind: 'model', label: m.name, sub: has.has(m.id) ? 'in stock' : 'ask us', q: m.name, brand: m.brand_id, model: m.id }));
  (terms.length ? search(t) : []).slice(0, 5).forEach((p) => out.push({ kind: 'part', label: ptitle(p) + ' · ' + p.gradeName, sub: p.makerName, q: p.title, brand: p.brand, id: p.id, img: p.img, price: p.price, model: p.model_id }));
  const seen = new Set<string>(); return out.filter((x) => (seen.has(x.label) ? false : (seen.add(x.label), true))).slice(0, n);
}

// ── filters (the "customize" panel) ─────────────────────────────────────────────────────────────────────────
export type Filters = {
  q: string; brands: string[]; models: string[]; cats: string[]; parts: string[]; grades: string[]; makers: string[]; qualities: string[];
  min: number | null; max: number | null; inStock: boolean; deals: boolean; isNew: boolean; rating: number; warranty: string[];
  device: string[]; colours: string[]; sort: 'best' | 'price-asc' | 'price-desc' | 'rating' | 'stock' | 'new' | 'name' | 'deal';
};
export const EMPTY: Filters = { q: '', brands: [], models: [], cats: [], parts: [], grades: [], makers: [], qualities: [], min: null, max: null, inStock: false, deals: false, isNew: false, rating: 0, warranty: [], device: [], colours: [], sort: 'best' };
export function apply(f: Filters, base?: Product[], skip?: keyof Filters): Product[] {
  let l = search(f.q, base || products());
  const inn = <T,>(a: T[], v: T) => !a.length || a.includes(v);
  l = l.filter((p) =>
    (skip === 'brands' || inn(f.brands, p.brand)) && (skip === 'models' || inn(f.models, p.model_id)) && (skip === 'cats' || inn(f.cats, p.category)) && (skip === 'parts' || inn(f.parts, p.part)) &&
    (skip === 'grades' || inn(f.grades, p.grade)) && (skip === 'makers' || inn(f.makers, p.manufacturer)) && (skip === 'qualities' || inn(f.qualities, p.quality)) &&
    (skip === 'warranty' || inn(f.warranty, p.warranty)) && (skip === 'device' || inn(f.device, p.device)) && (skip === 'colours' || !f.colours.length || f.colours.includes(p.colour || '')) &&
    (f.min == null || p.price >= f.min) && (f.max == null || p.price <= f.max) && (!f.inStock || p.stock_qty > 0) && (!f.deals || p.deal > 0) && (!f.isNew || p.isNew) && p.rating >= f.rating);
  const avail = (x: Product[]) => [...x.filter((p) => p.stock_qty > 0), ...x.filter((p) => p.stock_qty <= 0)]; // out of stock last
  if (f.q && f.sort === 'best') return avail(l);
  const S: Record<Filters['sort'], (a: Product, b: Product) => number> = {
    best: (a, b) => +b.best - +a.best || b.reviews - a.reviews, 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating, stock: (a, b) => b.stock_qty - a.stock_qty, new: (a, b) => +b.isNew - +a.isNew, name: (a, b) => a.title.localeCompare(b.title), deal: (a, b) => b.deal - a.deal,
  };
  return avail([...l].sort(S[f.sort]));
}
/** how many results each option would give (shown next to every checkbox), honouring the other filters */
export function facets(f: Filters) {
  const count = (k: keyof Filters, key: (p: Product) => string) => { const m: Record<string, number> = {}; apply(f, undefined, k).forEach((p) => { const v = key(p); m[v] = (m[v] || 0) + 1; }); return m; };
  return { brands: count('brands', (p) => p.brand), cats: count('cats', (p) => p.category), grades: count('grades', (p) => p.grade), makers: count('makers', (p) => p.manufacturer), qualities: count('qualities', (p) => p.quality), warranty: count('warranty', (p) => p.warranty), device: count('device', (p) => p.device), colours: count('colours', (p) => p.colour || ''), parts: count('parts', (p) => p.part), models: count('models', (p) => p.model_id) };
}
export const priceRange = () => { const l = products(); return l.length ? [Math.min(...l.map((p) => p.price)), Math.max(...l.map((p) => p.price))] : [0, 1000]; };
export const similar = (p: Product, n = 8) => products().filter((x) => x.id !== p.id && (x.model_id === p.model_id || (x.category === p.category && x.brand === p.brand))).sort((a, b) => +(b.model_id === p.model_id) - +(a.model_id === p.model_id) || a.price - b.price).slice(0, n);
/** what a repair usually needs next, by the part being viewed (category ids: SCR screen, BAT battery, BCV back cover, FLX flex, CAM camera, FRM frame, SML small parts) */
const NEXT: Record<string, string[]> = { SCR: ['FRM', 'BAT', 'CAM', 'BCV'], BAT: ['BCV', 'FLX', 'SML', 'SCR'], BCV: ['CAM', 'FRM', 'BAT', 'SML'], FLX: ['BAT', 'SML', 'SCR', 'BCV'], CAM: ['SCR', 'FLX', 'BCV', 'FRM'], FRM: ['SCR', 'BCV', 'BAT', 'SML'], SML: ['SCR', 'BAT', 'BCV', 'FLX'] };
/** "You may also need": one part per other family for the same model, in the order a repair needs them, in the same grade tier where we have it, in stock first */
export const needWith = (p: Product, n = 4): Product[] => {
  const all = products().filter((x) => x.model_id === p.model_id && x.category !== p.category && x.visible !== false);
  const order = [...(NEXT[p.category] || []), ...[...new Set(all.map((x) => x.category))].filter((c) => !(NEXT[p.category] || []).includes(c))];
  const out: Product[] = [];
  for (const c of order) {
    const pool = all.filter((x) => x.category === c); if (!pool.length) continue;
    const pick = [...pool].sort((a, b) => +(b.stock_qty > 0) - +(a.stock_qty > 0) || +(b.grade === p.grade) - +(a.grade === p.grade) || +(b.manufacturer === p.manufacturer) - +(a.manufacturer === p.manufacturer) || a.price - b.price)[0];
    out.push(pick); if (out.length >= n) break;
  }
  return out;
};
/** "Similar parts": the same part and grade for other models of the same brand (never the part itself, never the same model) */
export const sameElsewhere = (p: Product, n = 6): Product[] => {
  const pool = products().filter((x) => x.id !== p.id && x.model_id !== p.model_id && x.category === p.category && x.brand === p.brand && x.visible !== false);
  const seen = new Set<string>();
  return pool.sort((a, b) => +(b.grade === p.grade) - +(a.grade === p.grade) || +(b.stock_qty > 0) - +(a.stock_qty > 0) || a.price - b.price)
    .filter((x) => (seen.has(x.model_id) ? false : (seen.add(x.model_id), true))).slice(0, n);
};
export const alsoFor = (p: Product) => products().filter((x) => x.model_id === p.model_id && x.category !== p.category);
export const grades = (p: Product) => products().filter((x) => x.model_id === p.model_id && x.category === p.category);
export const waLink = (text: string) => 'https://wa.me/' + (data()?.contact.wa || '971503420015') + '?text=' + encodeURIComponent(text);
/** fee for fitting a part in the Repair Lab (owner): AED 25 under 100, AED 35 for 100–500, AED 45 above 500 */
/** a setting made in the Control Room, read synchronously (demo: the browser's demo database; live: cached by SiteSettings) */
export const siteRaw = <T,>(key: string, fallback: T): T => { try { const v = JSON.parse(localStorage.getItem('se-db') || '{}').settings?.[key] ?? JSON.parse(localStorage.getItem('se-set-' + key) || 'null'); return v == null ? fallback : v; } catch { return fallback; } };
export const siteSetting = <T extends object,>(key: string, fallback: T): T => ({ ...fallback, ...siteRaw<Partial<T>>(key, {}) });
export const repairFee = (partPrice: number) => { const f = siteSetting('repair-fees', { low: 25, mid: 35, high: 45, lowMax: 100, midMax: 500 }); return partPrice < f.lowMax ? f.low : partPrice <= f.midMax ? f.mid : f.high; };

// Owner (16 Nov): everything we send on WhatsApp is laid out neatly, never one paragraph:
// a bold title, one line per detail (*Label:* value), then who it is from, the date and the page it came from.
export const waCard = (title: string, rows: [string, string | number | undefined | null][], from?: { name?: string; phone?: string }) => {
  const d = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
  const page = typeof location !== 'undefined' ? location.origin + location.pathname : '';
  const L = ['*' + title.toUpperCase() + '*', '━━━━━━━━━━━━'];
  rows.forEach(([k, v]) => { if (v != null && String(v).trim()) L.push('*' + k + ':* ' + String(v).trim()); });
  if (from && (from.name || from.phone)) L.push('', '*From:* ' + [from.name, from.phone].filter(Boolean).join(' · '));
  L.push('', '_' + d + ' (Dubai)_', '_Sent from ' + page + '_');
  return L.join('\n');
};

export const ptitle = (p: { title: string }): string => {
  const t = typeof window !== 'undefined' ? (window as unknown as { seI18n?: { t: (s: string) => string } }).seI18n : undefined;
  return t ? swapPart(p.title, t.t) : p.title;
};

// the phone films (public/se-ipad-ad.js) show the Shop's own count of a family, never a number of their own
if (typeof window !== 'undefined') (window as unknown as { __seFamN?: (cats: string[]) => number }).__seFamN = (cats) => products().filter((p) => p.visible !== false && cats.includes(p.category)).length;
