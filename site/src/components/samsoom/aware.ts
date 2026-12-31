/**
 * Samsoom v2 — the AI upgrade.
 *
 * Owner (this round): "SAMSOOM IS STILL DUMB AND REPETITIVE... I WANT TO SEE HIM WORKING REAL AND GOOD
 * LIKE A REAL AI NOT STUPID. WHAT ARE SOME WAYS DEVELOPERS MAKE AIS MORE AWARE AND READY TO ANSWER
 * WITHOUT HAVING TO PAY MONEY?"
 *
 * This module makes Samsoom aware without a paid model:
 *  - a compact SITE MAP of every page (so he can point anywhere, not just 9 actions),
 *  - a LIVE CATALOGUE tool the brain can run itself (search, model parts, grade compare, price),
 *  - a LANGUAGE MATRIX: the language of the visitor's message is detected from its script and words,
 *    and an answer is translated into it (src/i18n/translate),
 *  - a THINKING PLAN: the steps he takes before answering (read → search → check → answer), shown in
 *    the chat like the paid assistants do, with a real elapsed time,
 *  - an INTENT GUESS for the follow-up chips, built from what the visitor actually asked about,
 *  - a CHAT ID + auto title so a conversation can be found again (and quoted to the team).
 *
 * Everything here is free: no API key, no per-message cost.
 */
import { data, products, search as catSearch, repairFee, aed, warrantyOf, type Product } from '@/lib/catalog';
import { findModel, lookup } from './brain2';

/* ───────────────────────────── 1. the site map (what Samsoom knows the site can do) ───────────────────────────── */

export type Page = { id: string; path: string; name: string; what: string; keys: string[] };

export const SITE: Page[] = [
  { id: 'home', path: '/', name: 'Home', what: 'the hero, the teardown film, the live parts board, deals, the bench test and the whole journey', keys: ['home', 'start', 'hero', 'teardown'] },
  { id: 'shop', path: '/shop', name: 'Shop', what: 'every part with its grade, maker, price and stock; search, filters and the cart', keys: ['shop', 'buy', 'cart', 'order', 'part', 'price', 'stock'] },
  { id: 'deals', path: '/deals', name: 'Deals & arrivals', what: 'the week’s offers and the newest parts on the shelf', keys: ['deals', 'offer', 'discount', 'new', 'arrival', 'pre-order'] },
  { id: 'brands', path: '/brands', name: 'Brands & models', what: 'every brand we cover, its models and their specifications, side by side', keys: ['brand', 'model', 'specs', 'specification', 'device'] },
  { id: 'repair', path: '/repair', name: 'Repair Lab', what: 'what we fix, the fee, the time, and a repair you can book in a few taps', keys: ['repair', 'fix', 'bench', 'fitting', 'screen repair', 'battery repair'] },
  { id: 'wholesale', path: '/wholesale', name: 'Wholesale & trade', what: 'trade prices, a bulk calculator, the trade floor and how to open a trade account', keys: ['wholesale', 'trade', 'bulk', 'dealer', 'reseller'] },
  { id: 'worldwide', path: '/worldwide', name: 'Worldwide network', what: 'where we ship, how we ship, customs notes and typical delivery days', keys: ['shipping', 'worldwide', 'delivery', 'ship', 'customs', 'country'] },
  { id: 'membership', path: '/membership', name: 'Sam Charge', what: 'the membership: Rewards, Supply and Partner cards, points and the rewards ladder', keys: ['membership', 'card', 'points', 'reward', 'charge', 'spark', 'volt', 'surge'] },
  { id: 'account', path: '/account', name: 'My Bench', what: 'your repairs, orders, warranty check, saved lists and the trade tools', keys: ['account', 'bench', 'my order', 'track', 'warranty', 'list', 'profile'] },
  { id: 'story', path: '/story', name: 'Our story', what: 'Syria Tell in 2003, Al Murar in 2011, Sam Electronics in 2020, and ALLO MADRID coming', keys: ['story', 'history', 'about', 'founder', 'owner', 'madrid', 'since'] },
  { id: 'contact', path: '/contact', name: 'Contact & visit', what: 'the phone, WhatsApp, WeChat, e-mail, the map, the hours and directions', keys: ['contact', 'visit', 'hours', 'open', 'closed', 'address', 'location', 'whatsapp', 'wechat', 'phone', 'email', 'directions'] },
  { id: 'faq', path: '/faq', name: 'FAQ', what: 'the questions customers ask most, answered', keys: ['faq', 'question', 'help'] },
  { id: 'payments', path: '/payments', name: 'Payments', what: 'every way to pay, in the shop and online', keys: ['pay', 'payment', 'cash', 'card', 'bank'] },
  { id: 'cart', path: '/cart', name: 'Cart', what: 'your basket, and sending the order to the team on WhatsApp, WeChat, e-mail or the site', keys: ['cart', 'basket', 'checkout', 'send order'] },
  { id: 'legal', path: '/legal', name: 'Legal', what: 'terms, privacy and the warranty terms in full', keys: ['legal', 'terms', 'privacy', 'policy'] },
  { id: 'complaints', path: '/complaints', name: 'Complaints', what: 'tell us what went wrong and a person answers', keys: ['complaint', 'problem', 'refund', 'wrong part'] },
  { id: 'notices', path: '/notices', name: 'Notices', what: 'service notices: holidays, stock drops and changes', keys: ['notice', 'announcement', 'holiday'] },
  { id: 'cookies', path: '/cookies', name: 'Cookies', what: 'the battery, memory chip, diagnostics and antenna cookies, and how to switch them', keys: ['cookie', 'privacy'] },
];

/** the page whose words best match the visitor's message (null when nothing is close enough) */
export function findPage(q: string): Page | null {
  const n = ' ' + q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  let best: Page | null = null, bestScore = 0;
  for (const p of SITE) {
    let s = 0;
    for (const k of p.keys) if (n.includes(' ' + k + ' ') || (k.length > 5 && n.includes(k))) s += k.includes(' ') ? 2 : 1;
    if (n.includes(' ' + p.id + ' ')) s += 2;
    if (s > bestScore) { bestScore = s; best = p; }
  }
  return bestScore >= 1 ? best : null;
}

/* ───────────────────────────── 2. the catalogue tools (the brain runs these itself) ───────────────────────────── */

export type Found = { model: string; parts: Product[] } | null;

/** every part we hold for a model, best grade first (or the ones for one category) */
export function modelParts(modelId: string, category?: string | null): Found {
  const d = data(); if (!d) return null;
  const m = d.models.find((x) => x.id === modelId); if (!m) return null;
  let list = products().filter((p) => p.model_id === modelId);
  if (category) list = list.filter((p) => p.category === category);
  if (!list.length) return { model: m.name, parts: [] };
  const rank = Object.keys(d.gradeNames || {});
  list.sort((a, b) => rank.indexOf(a.grade) - rank.indexOf(b.grade) || b.price - a.price);
  return { model: m.name, parts: list };
}

/** the cheapest / best-value part for a model and category */
export function bestValue(modelId: string, category: string): Product | null {
  const f = modelParts(modelId, category); if (!f || !f.parts.length) return null;
  const inStock = f.parts.filter((p) => p.stock_qty > 0);
  const pool = inStock.length ? inStock : f.parts;
  return pool.reduce((a, b) => (b.price < a.price ? b : a), pool[0]);
}

/** compare the grades we stock for one model + part, cheapest to dearest, with the warranty and the fitted price */
export function compareGrades(modelId: string, category: string) {
  const f = modelParts(modelId, category); if (!f || !f.parts.length) return null;
  return {
    model: f.model,
    rows: f.parts.map((p) => ({
      grade: p.gradeName, maker: p.makerName, price: aed(p.price), fitted: aed(p.price + repairFee(p.price)),
      warranty: warrantyOf(p.grade), stock: p.stock_qty > 0, id: p.id,
    })),
  };
}

/** what a visitor probably wants next, from the model + part they last talked about */
export function followUps(modelId: string | null, category: string | null, lang: string): string[] {
  const L = (en: string, ar: string) => (lang === 'ar' ? ar : en);
  if (!modelId) return [L('Which phones do you fix?', 'أي هواتف تصلحون؟'), L('Do you ship to my country?', 'هل تشحنون إلى بلدي؟'), L('When are you open?', 'متى تفتحون؟')];
  const f = modelParts(modelId, category);
  const out: string[] = [];
  if (f && f.parts.length) out.push(L('Compare the grades', 'قارن الدرجات'), L('Price with fitting', 'السعر مع التركيب'));
  if (category === 'SCR') out.push(L('Is the touch working?', 'هل اللمس يعمل؟'), L('Do you fit it the same day?', 'هل تركبونه في نفس اليوم؟'));
  if (category === 'BAT') out.push(L('How long is the battery warranty?', 'كم مدة ضمان البطارية؟'), L('Is the battery original?', 'هل البطارية أصلية؟'));
  out.push(L('Do you ship it to me?', 'هل تشحنونه إليّ؟'));
  return out.slice(0, 3);
}

/* ───────────────────────────── 3. the language matrix (24 site languages) ───────────────────────────── */

export const LANGS: Record<string, string> = {
  en: 'English', ar: 'Arabic', es: 'Spanish', fr: 'French', fa: 'Persian', ru: 'Russian', hi: 'Hindi', ur: 'Urdu',
  tl: 'Filipino', ml: 'Malayalam', ca: 'Catalan', de: 'German', it: 'Italian', pt: 'Portuguese', ro: 'Romanian',
  zh: 'Chinese', gl: 'Galician', eu: 'Basque', sw: 'Swahili', am: 'Amharic', ha: 'Hausa', yo: 'Yoruba', om: 'Oromo', ig: 'Igbo',
};

const WORD_HINTS: [string, RegExp][] = [
  ['es', /\b(hola|gracias|precio|pantalla|bateria|reparar|cuanto|donde|envio|buenas)\b/i],
  ['fr', /\b(bonjour|merci|prix|ecran|batterie|reparer|combien|ou est|livraison|salut)\b/i],
  ['de', /\b(hallo|danke|preis|bildschirm|akku|reparatur|wie viel|wo ist|versand|guten)\b/i],
  ['it', /\b(ciao|grazie|prezzo|schermo|batteria|riparare|quanto|dove|spedizione)\b/i],
  ['pt', /\b(ola|obrigado|preco|tela|bateria|consertar|quanto|onde|envio)\b/i],
  ['ca', /\b(bon dia|gracies|preu|pantalla|bateria|reparar|quant|on es|enviament)\b/i],
  ['gl', /\b(boas|grazas|prezo|pantalla|bateria|reparar|canto|onde|envio)\b/i],
  ['eu', /\b(kaixo|eskerrik|prezioa|pantaila|bateria|konpondu|zenbat|non dago)\b/i],
  ['ro', /\b(buna|multumesc|pret|ecran|baterie|repara|cat costa|unde|livrare)\b/i],
  ['ru', /[а-яё]/i],
  ['hi', /[\u0900-\u097F]/],
  ['ml', /[\u0D00-\u0D7F]/],
  ['am', /[\u1200-\u137F]/],
  ['ar', /[\u0600-\u06FF]/],
  ['fa', /[پچژگکی]/, ],
  ['ur', /[ٹڈڑںےھۂۃ]/],
  ['zh', /[\u4E00-\u9FFF]/],
  ['tl', /\b(kumusta|salamat|presyo|magkano|saan|rehistro)\b/i],
  ['sw', /\b(habari|asante|bei|kiasi|wapi|karibu)\b/i],
  ['ha', /\b(sannu|nagode|nawa|ina kwana)\b/i],
  ['yo', /\b(bawo|ẹ se|elo ni|kini)\b/i],
  ['ig', /\b(ndewo|daalụ|ego ole|kedu)\b/i],
  ['om', /\b(akkam|galatoomi|meeqa|eessa)\b/i],
];

/** the language of the visitor's own words (script first: Arabic letters are Arabic unless Persian/Urdu marks appear) */
export function detectLang(text: string): string | null {
  const t = text || '';
  if (/[ٹڈڑںےھۂۃ]/.test(t)) return 'ur';
  if (/[پچژگکی]/.test(t) && /[\u0600-\u06FF]/.test(t)) return 'fa';
  for (const [code, re] of WORD_HINTS) if (re.test(t)) return code;
  return null;
}

/* ───────────────────────────── 4. the thinking plan (shown in the chat) ───────────────────────────── */

export type Step = { key: string; label: string };

export function planFor(q: string, pic: boolean): Step[] {
  if (pic) return [{ key: 'look', label: 'Looking at your photo' }, { key: 'model', label: 'Reading the model' }, { key: 'parts', label: 'Checking the shelf' }];
  const lk = lookup(q);
  if (lk.model && lk.cat) return [{ key: 'read', label: 'Reading your question' }, { key: 'find', label: 'Finding the model' }, { key: 'parts', label: 'Checking parts and prices' }];
  if (lk.model) return [{ key: 'read', label: 'Reading your question' }, { key: 'find', label: 'Finding the model' }, { key: 'parts', label: 'Listing what we hold' }];
  const p = findPage(q);
  if (p) return [{ key: 'read', label: 'Reading your question' }, { key: 'site', label: 'Looking through the site' }];
  return [{ key: 'read', label: 'Reading your question' }, { key: 'think', label: 'Thinking' }];
}

/* ───────────────────────────── 5. the chat id and its automatic title ───────────────────────────── */

/** a short, stable reference for a chat (the visitor can quote it to the team; nothing else is shared) */
export function chatId(): string {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 5).toUpperCase();
  return 'SMC-' + t.slice(-5) + r;
}

/** the chat's title from what the visitor asked (model + part when there is one, else the first few words) */
export function autoTitle(q: string): string {
  const lk = lookup(q);
  if (lk.model) {
    const cat = lk.cat ? ({ SCR: 'screen', BAT: 'battery', FLX: 'charging port', CAM: 'camera', BCV: 'back cover', FRM: 'frame', SML: 'small parts' } as Record<string, string>)[lk.cat] || '' : '';
    return (lk.model + (cat ? ' · ' + cat : '')).slice(0, 60);
  }
  const p = findPage(q);
  if (p && q.trim().split(/\s+/).length <= 6) return p.name;
  return q.trim().slice(0, 48) + (q.trim().length > 48 ? '…' : '');
}

/* ───────────────────────────── 6. one entry point the page can call ───────────────────────────── */

export type Aware = {
  lang: string | null;          // the language of the visitor's message, when it differs from the site's
  page: Page | null;            // the page his answer should point at
  model: string | null;         // the model he understood (id)
  modelName: string | null;
  parts: Product[];             // what the shelf holds for it
  follow: string[];             // the follow-up chips
  plan: Step[];                 // the steps he takes
};

/** everything the page needs before it asks the brain a question */
export function aware(q: string, siteLang: string, pic = false): Aware {
  const lk = lookup(q);
  const lang = detectLang(q);
  const f = lk.model ? modelParts(lk.model, lk.cat) : null;
  return {
    lang: lang && lang !== siteLang ? lang : null,
    page: findPage(q),
    model: lk.model,
    modelName: f?.model || null,
    parts: f?.parts || [],
    follow: followUps(lk.model, lk.cat, lang || siteLang),
    plan: planFor(q, pic),
  };
}

/** the catalogue the brain reads, trimmed to what a chat answer can use (models, categories, grades) */
export function shelfSummary() {
  const d = data(); if (!d) return '';
  const models = d.models.length, parts = products().length;
  const brands = d.brands.map((b) => b.name).join(', ');
  return `${models} models, ${parts} parts, brands: ${brands}`;
}

export { findModel, catSearch };

/* ───────────────────────────── 7. the shelf the AI reads (R35) ───────────────────────────── */

const GRADE_GUIDE: Record<string, string> = {
  OR: 'exactly what the phone came with; best brightness, colour, touch and battery life; dearest',
  OL: 'close to original, deep blacks, a fair price',
  AQ: 'a solid aftermarket everyday part, good value',
  IN: 'the lowest price, bright and reliable, best for older phones or a tight budget; uses a little more battery',
};

/**
 * R35 (Mazen: "will he smartly match questions like: I have a budget of this, I want this, help me choose?").
 * The AI used to get only "614 parts, these brands", so it could not see a single price and guessed. Now it gets the
 * real shelf for the phone being talked about (from this message or, for a follow-up, the earlier ones): every part,
 * grade, maker, price in AED, the price fitted at the bench, stock and warranty. With no phone named yet it gets the
 * price range of the part asked about and a note to ask which phone it is.
 */
export function shelfFor(userTexts: string[]): string {
  const d = data(); if (!d) return '';
  const recent = userTexts.slice(-6).reverse();
  let model: string | null = null, cat: string | null = null;
  const BRAND = /(iphone|samsung|galaxy|xiaomi|redmi|poco|huawei|honor|oppo|vivo|pixel|nokia|realme|oneplus|motorola|ايفون|آيفون|أيفون|سامسون|[جغ]الا?كسي|شاومي|ريدمي|هواوي)/i;
  // a NEW phone is a brand with a model number ("samsung s22", "لآيفون 11"); "my iphone" alone is a follow-up
  const newPhone = (t: string) => BRAND.test(t) && /[0-9\u0660-\u0669]/.test(t);
  const named = newPhone(recent[0] || '');
  // the phone from an earlier message is kept only for a follow-up ("and the battery?"), never for a new, full question
  // about another phone the shelf does not know
  for (const [i, t] of recent.entries()) {
    const lk = lookup(t);
    if (!cat && lk.cat) cat = lk.cat;
    if (lk.model) { model = lk.model; break; }
    if (i === 0 && ((t.trim().split(/\s+/).length > 5 && !/^\s*(and|what about|how about|و|طيب|وال)/i.test(t)) || newPhone(t))) break;
  }
  const all = products().filter((p) => p.visible !== false);
  const line = (p: Product) => {
    const ask = p.price_mode === 'whatsapp' || p.price_mode === 'call' || p.price_mode === 'trade' || !(p.price > 0);
    const price = ask ? 'price on request' : 'part only AED ' + Math.round(p.price) + ' / total with fitting at our bench AED ' + Math.round(p.price + repairFee(p.price));
    return `- ${p.catName}${p.part_name && p.part_name !== p.catName ? ' (' + p.part_name + ')' : ''} · ${p.gradeName}${p.makerName ? ' by ' + p.makerName : ''} · ${price}${p.deal ? ' · on offer -' + p.deal + '%' : ''} · ${p.stock_qty > 0 ? 'in stock' : 'out of stock'} · warranty ${warrantyOf(p.grade)}`;
  };
  const grades = 'Grade guide: ' + Object.keys(GRADE_GUIDE).filter((g) => d.gradeNames[g]).map((g) => `${d.gradeNames[g]}: ${GRADE_GUIDE[g]}`).join('; ') + '.';
  if (model) {
    let list = all.filter((p) => p.modelName === model);
    const forCat = cat ? list.filter((p) => p.category === cat) : [];
    const focus = forCat.length ? forCat : list;
    focus.sort((a, b) => (b.stock_qty > 0 ? 1 : 0) - (a.stock_qty > 0 ? 1 : 0) || a.price - b.price);
    const others = forCat.length ? [...new Set(list.filter((p) => p.category !== cat).map((p) => p.catName))] : [];
    list = focus.slice(0, 30);
    // R35: the price steps are worked out here, so the AI never has to do the sums (it once said "+30 for the Original")
    const priced = forCat.length ? forCat.filter((p) => p.price > 0 && p.stock_qty > 0) : [];
    const steps = priced.length > 1 ? 'Price steps (in stock, cheapest to dearest): ' + priced.slice(1).map((p, k) => `${priced[k].gradeName} to ${p.gradeName}: +AED ${Math.round(p.price - priced[k].price)} part only, +AED ${Math.round(p.price + repairFee(p.price) - priced[k].price - repairFee(priced[k].price))} with fitting`).join('; ') + '.' : '';
    if (!list.length) return `${model}: no parts listed online yet; the team can check the shelf on WhatsApp. ${grades}`;
    return `${model}${forCat.length ? ' · ' + forCat[0].catName : ''} (cheapest first):\n${list.map(line).join('\n')}${steps ? '\n' + steps : ''}${others.length ? `\nAlso on the shelf for ${model}: ${others.join(', ')}.` : ''}\n${grades}`;
  }
  const notListed = named ? 'The visitor named a phone that is NOT in our online catalogue (we list the most-repaired models). Say plainly we do not list that exact model online yet, never claim we have its parts, and offer the team on WhatsApp to check the shelf. ' : '';
  if (named) return 'NOT LISTED. ' + notListed + 'Give NO prices, grades or warranty for it, not even a range: there are none for this phone.';
  if (cat) {
    const c = all.filter((p) => p.category === cat && p.price > 0);
    if (c.length) {
      const lo = Math.min(...c.map((p) => p.price)), hi = Math.max(...c.map((p) => p.price));
      return `${notListed}${named ? '' : 'No phone model named yet. '}${c[0].catName}: ${c.length} listed, from AED ${Math.round(lo)} to AED ${Math.round(hi)} depending on the phone and grade. Ask which phone it is before recommending one. ${grades}`;
    }
  }
  return `${notListed}${d.models.length} models, ${all.length} parts; brands: ${d.brands.map((b) => b.name).join(', ')}.${named ? '' : ' No phone model named yet: ask which phone before recommending a part.'} ${grades}`;
}
