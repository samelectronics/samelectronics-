// Hero 4 · Find My Part, rebuilt on the boss's Excel (docs/Products.xlsx, src/content/catalog.ts):
//   Catalog (level 1) → Brand (level 2) → Device: phones / tablets / watches → Models (level 3, multi-select, series
//   filter) → Parts (level 4, the Excel's 30 parts, multi-select) → Specs (level 5: quality, manufacturer, color,
//   multi-select) → open the shop with those filters.
// Every brand is its own card (Honor is a brand of its own; no family headings), every logo has the same optical size.
// Stock and prices are sample data from SE_DATA; a model with nothing in stock says "On request", never "0 in stock".
'use client';
import DeviceIcon from './DeviceIcon';
import DeviceArt from '@/components/shop/DeviceArt';
import { SUB_FAMILIES, partName, requestPart } from '@/lib/subparts';
import ModelPhoto, { hasModelPhoto, KindPhoto, KIND_MODEL, latestId } from '@/components/shop/ModelPhoto';
import React, { useEffect, useMemo, useState } from 'react';
import { products as shelf, priceText, ptitle, type Product as ShopPart } from '@/lib/catalog';
import { useScrollLock, stopWheel } from '@/lib/scrollLock';
import SEBrandLogo from '../dc/SEBrandLogo';
import { GradeTag, MakerTag } from '@/components/shop/Tags';
import FmpRepair from './FmpRepair';

type Model = { id: string; brand_id: string; series: string | null; name: string; model_numbers: string[]; device: 'phone' | 'tablet' | 'watch'; soon?: boolean; nw?: number };
// R36 (owner: "remove the All option; let me pick phones, tablets and watches together"): one or more kinds, comma-joined
type Dev = string;
type Product = { id: string; model_id: string; part: string; quality: string; manufacturer: string; stock_qty: number; retail_price: number };
type Named = { id: string; name: string };
type Init = { b?: string | null; m?: string | null; c?: string | null; q?: string };
type Data = { brands: Named[]; models: Model[]; products: Product[]; qualities: Named[]; manufacturers: Named[]; colours: Named[] };
type Cat = { id: string; name: string; ar: string; detailed: boolean };
declare global { interface Window { SE_DATA?: Data & Record<string, unknown>; SE_CATALOG?: { parts: Named[] } & Record<string, unknown>; seFmpPick?: string[] } }
// R33 G30 (owner: "sort them by date, latest on top"): newest first by the owner's brand charts (se-model-new.js)
const byNew = (x: Model, y: Model) => (x.nw ?? 1e9) - (y.nw ?? 1e9);

const CATS: Cat[] = [
  { id: 'parts', name: 'Mobile Spare Parts', ar: 'قطع غيار موبايل', detailed: true },
  { id: 'accessories', name: 'Accessories', ar: 'اكسسوار و ملحقات', detailed: false },
  { id: 'tools', name: 'Tools', ar: 'عدد صيانة', detailed: false },
  { id: 'repair', name: 'Repair Service', ar: 'خدمة الاصلاح', detailed: true },
  { id: 'phones', name: 'Mobile Phones', ar: 'هواتف متحركة', detailed: false },
  { id: 'other', name: 'Other Products', ar: 'منتجات اخرى', detailed: false },
];
const STEPS = ['Brand', 'Device', 'Models', 'Parts', 'Specs'];
const RSTEPS = ['Brand', 'Device', 'Model', 'Repair', 'Book'];
const DEV: { id: Dev; name: string; one: string }[] = [
  { id: 'phone', name: 'Phones', one: 'phone' },
  { id: 'tablet', name: 'Tablets', one: 'tablet' },
  { id: 'watch', name: 'Watches', one: 'watch' },
];
// the Excel's 30 parts, grouped the way a technician looks for them
const PART_GROUPS: [string, string[]][] = SUB_FAMILIES.map((f) => [f.name, f.parts]);
const SWATCH: Record<string, string> = { black: '#1d1d1f', white: '#f4f4f2', blue: '#3a6ea5', gold: '#d9b77a', green: '#4c7a5a', violet: '#7d5ba6', silver: '#c9ccd1', lavender: '#b9a7d9', 'lavender-lilac': '#c8a9d8', 'yellow-lemon': '#f2dc5d', 'mint-green': '#9ed9c0', 'blue-ice': '#bcd8ec', red: '#c8302f', ping: '#f2b8c6', pink: '#f2b8c6', mint: '#a8e0c8', navy: '#25335a', orange: '#f08a24', graphite: '#4a4c50', burgundy: '#6e1f2f', cream: '#efe6d2', 'cream-beige': '#e8dcc0', bronza: '#9a6b3f', bronze: '#9a6b3f' };

const Icon = ({ d, s = 22 }: { d: string; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const k = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n));
const toggle = (a: string[], x: string) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

export default function FindMyPart({ open, init, onClose, onShop }: { open: boolean; init: Init; onClose: () => void; onShop: (summary: string, count: number, sel?: { b: string | null; ms: string[]; ps: string[]; qu: string[]; mf: string[]; dev: string | null }) => void }) {
  const [D, setD] = useState<Data | null>(null);
  const [parts, setParts] = useState<Named[]>([]);
  const [cat, setCat] = useState('parts');
  const [step, setStep] = useState(0);
  const [b, setB] = useState<string | null>(null);
  const [dev, setDev] = useState<Dev | null>(null);
  const [ser, setSer] = useState<string[]>([]); // R40 H18: several series at once, no "All" button (nothing ticked = every series)
  const [q, setQ] = useState('');
  const [ms, setMs] = useState<string[]>([]);
  const [ps, setPs] = useState<string[]>([]);
  const [qu, setQu] = useState<string[]>([]);
  const [mf, setMf] = useState<string[]>([]);
  const [co, setCo] = useState<string[]>([]);
  const [fx, setFx] = useState<string[]>([]);
  useScrollLock(open);
  // R25 #4: on a phone the step bar scrolls sideways: keep the current step in view
  useEffect(() => { if (!open) return; const t = window.setTimeout(() => { const el = document.querySelector('.fp-steps li.on') as HTMLElement | null; const bar = el?.parentElement; if (el && bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' }); }, 60); return () => window.clearTimeout(t); }, [step, cat, open]);

  useEffect(() => {
    if (D) return;
    const iv = window.setInterval(() => { if (window.SE_DATA && window.SE_DATA.models && window.SE_CATALOG) { window.clearInterval(iv); setD(window.SE_DATA as Data); setParts(((window.SE_CATALOG.parts || []) as unknown as ([string, string] | Named)[]).map((p) => (Array.isArray(p) ? { id: p[0], name: p[1] } : p))); } }, 80);
    return () => window.clearInterval(iv);
  }, [D]);

  // open at the place the visitor came from (a brand in the menu, a model, a part category, a search)
  useEffect(() => {
    if (!open || !D) return;
    // R33 G30: models ticked in the header's quick menu (several, from several brands) arrive here already picked
    const pick = (window.seFmpPick || []).filter((id) => D.models.some((x) => x.id === id)); window.seFmpPick = undefined;
    const m = pick.length ? D.models.find((x) => x.id === pick[0]) || null : init.m ? D.models.find((x) => x.id === init.m) : null;
    const bb = m ? m.brand_id : init.b || null;
    const pm = pick.map((id) => D.models.find((x) => x.id === id)!), oneDev = pick.length && pm.every((x) => x.device === pm[0].device);
    setCat('parts'); setB(bb); setDev(m ? (pick.length > 1 && !oneDev ? [...new Set(pick.map((id) => D.models.find((x) => x.id === id)?.device).filter(Boolean))].join(',') || m.device : m.device) : null); setSer(pick.length > 1 || !m || !m.series ? [] : [m.device + ':' + m.series]); setMs(pick.length ? pick : m ? [m.id] : []); setQ(init.q || '');
    const cp = init.c ? (D as unknown as { categories: { id: string; part: string }[] }).categories.find((c) => c.id === init.c) : null;
    setPs(cp && cp.part ? [cp.part] : []); setQu([]); setMf([]); setCo([]);
    setStep(m ? (cp ? 4 : 3) : bb ? 1 : init.q ? 2 : 0);
  }, [open, D]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const idx = useMemo(() => {
    if (!D) return null;
    const byModel: Record<string, Product[]> = {};
    // R47: the shop's own list, so its rules hold here too (Apple screens: Original, GX or Incell only)
    ((shelf() as unknown as Data['products']).length ? (shelf() as unknown as Data['products']) : D.products).forEach((p) => { (byModel[p.model_id] = byModel[p.model_id] || []).push(p); });
    const units = (l: Product[]) => l.reduce((t, p) => t + (p.stock_qty || 0), 0);
    const brandStock: Record<string, number> = {}, brandModels: Record<string, number> = {};
    D.models.forEach((m) => { brandModels[m.brand_id] = (brandModels[m.brand_id] || 0) + 1; brandStock[m.brand_id] = (brandStock[m.brand_id] || 0) + units(byModel[m.id] || []); });
    return { byModel, units, brandStock, brandModels };
  }, [D]);

  if (!open) return null;
  const ar = typeof document !== 'undefined' && document.documentElement.lang === 'ar';
  // every word goes through the dictionary here (numbers stay outside), so nothing English is left inside Arabic
  const T = (x: string) => (typeof document !== 'undefined' && document.documentElement.lang !== 'en' && window.seI18n ? window.seI18n.tr(x) : x);
  const brand = D && b ? D.brands.find((x) => x.id === b) : null;
  const bModels = D && b ? D.models.filter((m) => m.brand_id === b) : [];
  const devCount = (d: string) => bModels.filter((m) => m.device === d).length;
  const devOn = (d: string) => !!dev && dev.split(',').includes(d);
  const dModels = bModels.filter((m) => !dev || devOn(m.device));
  // R40 H10: phones, tablets and watches never run into each other: each kind is its own group, in the series list and in the models
  const serKey = (m: Model) => m.device + ':' + (m.series || '');
  const qq = q.toLowerCase().replace(/[\s-]/g, '');
  const stockOf = (id: string) => (idx ? idx.units(idx.byModel[id] || []) : 0);
  const shown = (D && !b && qq ? D.models : dModels)
    .filter((m) => (!ser.length || ser.includes(serKey(m))) && (!qq || (m.name + m.model_numbers.join('')).toLowerCase().replace(/[\s-]/g, '').includes(qq)))
    .sort(byNew);
  const groups = DEV.map((d) => ({ ...d, ms: shown.filter((m) => m.device === d.id), sers: [...new Set(dModels.filter((m) => m.device === d.id && m.series).map((m) => m.series as string))], n: dModels.filter((m) => m.device === d.id).length })).filter((g) => g.n || g.ms.length);
  // the products the current choice points at (models ∩ parts ∩ quality ∩ manufacturer)
  const scopeModels = ms.length ? ms : dModels.map((m) => m.id);
  const inScope = (idx && D ? scopeModels.flatMap((id) => idx.byModel[id] || []) : []).filter((p) => (!ps.length || ps.includes(p.part)));
  const result = inScope.filter((p) => (!qu.length || qu.includes(p.quality)) && (!mf.length || mf.includes(p.manufacturer)));
  const partCount = (pid: string) => (idx && D ? scopeModels.flatMap((id) => idx.byModel[id] || []).filter((p) => p.part === pid).length : 0);
  const specCount = (key: 'quality' | 'manufacturer', id: string) => inScope.filter((p) => p[key] === id).length;
  const pName = (id: string) => (parts.find((p) => p.id === id) || { name: id }).name;
  const rep = cat === 'repair';
  const canNext = step === 0 ? !!b : step === 1 ? !!dev : step === 2 ? ms.length > 0 : rep && step === 3 ? fx.length > 0 : true;
  const go = (n: number) => setStep(Math.max(0, Math.min(4, n)));
  const msBrands = D ? [...new Set(ms.map((id) => D.models.find((m) => m.id === id)?.brand_id).filter(Boolean))] as string[] : [];
  const multiB = msBrands.length > 1 || (msBrands.length === 1 && msBrands[0] !== b);
  const summary = [multiB ? msBrands.map((x) => D?.brands.find((y) => y.id === x)?.name).join(' + ') : brand && brand.name, dev && dev.split(',').map((x) => T(DEV.find((d) => d.id === x)?.name || '')).join(' + '), ms.length ? (ms.length === 1 ? D?.models.find((m) => m.id === ms[0])?.name : ms.length + ' ' + T('models')) : null, ps.length ? (ps.length === 1 ? T(pName(ps[0])) : ps.length + ' ' + T('parts')) : null].filter(Boolean).join(ar ? ' ‹ ' : ' › ');
  const shop = () => onShop(summary || T('All parts'), result.length, { b: multiB ? msBrands.join(',') : b, ms, ps, qu, mf, dev: dev || null });
  const c0 = CATS.find((c) => c.id === cat) || CATS[0];

  return (
    <div className="fp-scrim" onClick={onClose} role="presentation" data-no-i18n="">
      <div className="fp" role="dialog" aria-modal="true" aria-label={T('Find My Part')} onClick={(e) => e.stopPropagation()} {...stopWheel}>
        <header className="fp-head">
          <div className="fp-title">
            <span className="fp-eb">{T('FIND MY PART')}</span>
            <b>{T('Brand, model, part, grade. In seconds.')}</b>
          </div>
          <ol className="fp-steps">
            {(cat === 'repair' ? RSTEPS : STEPS).map((s, i) => (
              <li key={s} className={(i === step ? 'on' : '') + (i < step ? ' done' : '')}>
                <button type="button" disabled={i > step} onClick={() => go(i)}>
                  <i>{i < step ? <Icon d={CHECK} s={12} /> : i + 1}</i>
                  <span>{T(s)}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="fp-x" onClick={onClose} aria-label={T('Close')}><Icon d="M6 6l12 12M18 6L6 18" s={18} /></button>
        </header>

        <nav className="fp-cats" aria-label={T('Catalog')}>
          {CATS.map((c) => (
            <button key={c.id} type="button" className={c.id === cat ? 'on' : ''} onClick={() => { setCat(c.id); if (c.id === 'repair') { if (ms.length > 1) setMs(ms.slice(0, 1)); if (step > 2) setStep(ms.length ? 3 : 2); } else if (step > 2 && cat === 'repair') setStep(3); }}>
              {ar ? c.ar : T(c.name)}
              {!c.detailed ? <small>{T('Soon')}</small> : null}
            </button>
          ))}
        </nav>

        <div className="fp-body">
          {!c0.detailed ? (
            <div className="fp-soon">
              <b>{ar ? c0.ar : T(c0.name)}</b>
              <p>{T('This part of the catalogue is being prepared. Ask us on WhatsApp and we will check it for you today.')}</p>
              {/* R24 #7 (owner: "the WhatsApp and WeChat positioning is very weird"): one row, two equal buttons */}
              <span className="fp-soon-acts">
                <a className="fp-btn" href="https://wa.me/971503420015" target="_blank" rel="noreferrer">{T('Ask on WhatsApp')}</a>
                <button type="button" className="fp-btn wcb" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc' } }))}>{T('Ask on WeChat')}</button>
              </span>
            </div>
          ) : step === 0 ? (
            <div className="fp-brands">
              {(D ? D.brands : []).map((x) => (
                idx && !idx.brandModels[x.id] ? (
                  <a key={x.id} className="fp-brand fp-brand-soon" href={'https://wa.me/971503420015?text=' + encodeURIComponent('Hello Sam Electronics, I need a ' + x.name + ' part.')} target="_blank" rel="noreferrer">
                    <span className="fp-logo"><SEBrandLogo brand={x.id} h="30" fit="132x30" color="currentColor" /></span>
                    <span className="fp-bm">{T('Models coming soon')}</span>
                    <span className="fp-bs">{T('Ask us on WhatsApp')}</span>
                  </a>
                ) : (
                <button key={x.id} type="button" className={'fp-brand' + (x.id === b ? ' on' : '')} onClick={() => { if (x.id !== b) { setDev(null); setSer([]); /* R33 G30: picks from other brands stay */ } setB(x.id); go(1); }}>
                  <span className={'fp-logo' + (x.id === b ? ' sel' : '')}><SEBrandLogo brand={x.id} h="30" fit="132x30" color="currentColor" /></span>
                  <span className="fp-bm">{idx ? idx.brandModels[x.id] || 0 : 0} {T('models')}</span>
                  <span className="fp-bs">{idx && idx.brandStock[x.id] ? k(idx.brandStock[x.id]) + ' ' + T('in stock') : T('On request')}</span>
                  {(() => { const n = D ? ms.filter((id) => D.models.find((m) => m.id === id)?.brand_id === x.id).length : 0; return n ? <span className="fp-bpick">{n} {T('picked')}</span> : null; })()}
                </button>
                )
              ))}
            </div>
          ) : step === 1 ? (
            <div className="fp-devs">
              {DEV.map((d) => {
                const n = devCount(d.id), sers = [...new Set(bModels.filter((m) => m.device === d.id).map((m) => m.series).filter(Boolean))];
                // R36: a tap adds or removes this kind (several can be on together); Next goes on with all of them
                return (
                  <button key={d.id} type="button" aria-pressed={devOn(d.id)} className={'fp-dev' + (devOn(d.id) ? ' on' : '')} disabled={!n} onClick={() => { const next = toggle(dev ? dev.split(',') : [], d.id); setSer([]); setDev(next.length ? DEV.map((x) => x.id).filter((x) => next.includes(x)).join(',') : null); }}>
                    <span className="fp-dev-tick" aria-hidden="true"><Icon d={CHECK} s={14} /></span>
                    <span className="fp-dev-ic">{KIND_MODEL[d.id] && (!b || latestId(b, d.id, bModels.filter((m) => m.device === d.id).map((m) => m.id))) ? <KindPhoto kind={d.id} h={190} brand={b} ids={bModels.filter((m) => m.device === d.id).map((m) => m.id)} /> : <DeviceArt kind={d.id} brand={b || undefined} h={190} />}</span>
                    <b>{T(d.name)}</b>
                    <span>{n ? n + ' ' + T('models') : T('None listed')}</span>
                    {sers.length ? <small>{sers.join(' · ')}</small> : null}
                  </button>
                );
              })}
            </div>
          ) : step === 2 ? (
            <div className="fp-models">
              <aside className="fp-ser">
                {groups.map((g) => (
                  <div key={g.id} className="fp-sg" role="group" aria-label={T(g.name)}>
                    {g.sers.length ? <span className="fp-sgh">{T(g.name)} <em>{g.n}</em></span> : <button type="button" aria-pressed={ser.includes(g.id + ':')} className={'fp-sgb' + (ser.includes(g.id + ':') ? ' on' : '')} onClick={() => setSer(toggle(ser, g.id + ':'))}><span>{T(g.name)}</span><em>{g.n}</em></button>}
                    {g.sers.map((x) => { const key = g.id + ':' + x, on = ser.includes(key); return (
                      <button key={key} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => setSer(toggle(ser, key))}><span data-no-i18n="">{x}</span><em>{dModels.filter((m) => serKey(m) === key).length}</em></button>
                    ); })}
                  </div>
                ))}
              </aside>
              <div className="fp-mcol">
                <div className="fp-mbar">
                  <label className="fp-search">
                    <Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" s={16} />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Search a model or model number')} />
                  </label>
{!rep && ms.length ? <button type="button" className="fp-all" onClick={() => setMs([])}>{T('Clear')} {ms.length}</button> : null}
                </div>
                {(() => { const other = ms.filter((id) => !dModels.some((m) => m.id === id)); return other.length ? (
                  <div className="fp-picked"><small>{T('Also picked')}</small>{other.map((id) => <button key={id} type="button" className="fp-tag" onClick={() => setMs(ms.filter((y) => y !== id))} data-no-i18n="">{D?.models.find((x) => x.id === id)?.name || id}<Icon d="M7 7l10 10M17 7L7 17" s={11} /></button>)}</div>
                ) : null; })()}
                <div className="fp-mgrid">
                  {groups.filter((g) => g.ms.length).map((g, _i, gs) => <React.Fragment key={g.id}>
                  {gs.length > 1 ? <h4 className="fp-gh">{T(g.name)} <em>{g.ms.length}</em></h4> : null}
                  {g.ms.map((m) => {
                    const on = ms.includes(m.id), st = stockOf(m.id);
                    return (
                      <button key={m.id} type="button" className={'fp-model' + (on ? ' on' : '')} aria-pressed={on} onClick={() => { if (rep) { setMs([m.id]); setFx([]); go(3); } else setMs(toggle(ms, m.id)); }}>
                        <span className="fp-ck">{on ? <Icon d={CHECK} s={12} /> : null}</span>
                        <span className={'fp-mic' + (' ph')}>{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={44} /> : <DeviceArt kind={m.device} brand={m.brand_id} h={44} />}</span>
                        <span className="fp-mt">
                          <b data-no-i18n="">{m.name}</b>
                          <small className={st ? 'in' : m.soon ? 'soon' : ''}>{st ? st + ' ' + T('parts in stock') : T(m.soon ? 'We will restock soon' : 'On request')}</small>
                        </span>
                      </button>
                    );
                  })}</React.Fragment>)}
                  {!shown.length ? <p className="fp-empty">{T('No model matches this search. Try the model number on the back of the phone.')}</p> : null}
                </div>
              </div>
            </div>
          ) : rep ? (
            <FmpRepair model={D?.models.find((m) => m.id === ms[0]) || null} stage={step === 3 ? 'fix' : 'book'} fx={fx} setFx={setFx} T={T} />
          ) : step === 3 ? (
            <div className="fp-parts">
              {PART_GROUPS.map(([g, ids]) => (
                <section key={g}>
                  <h4>{T(g)}</h4>
                  {ids.map((id) => {
                    const on = ps.includes(id), n = partCount(id);
                    return (
                      <button key={id} type="button" className={'fp-part' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setPs(toggle(ps, id))}>
                        <span className="fp-ck">{on ? <Icon d={CHECK} s={12} /> : null}</span>
                        <span className="fp-pn">{T(pName(id))}</span>
                        <em className={n ? 'in' : ''}>{n ? n + ' ' + T('in stock') : T('On request')}</em>
                      </button>
                    );
                  })}
                </section>
              ))}
            </div>
          ) : (
            <div className="fp-specs">
              <section>
                <h4>{T('Quality')}</h4>
                <div className="fp-chips">
                  {(D ? D.qualities : []).filter((x) => !inScope.length || qu.includes(x.id) || specCount('quality', x.id)).map((x) => { const n = specCount('quality', x.id), on = qu.includes(x.id); return <button key={x.id} type="button" className={'fp-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setQu(toggle(qu, x.id))}><GradeTag g={x.id} name={T(x.name)} />{n ? <em>{n}</em> : null}</button>; })}
                </div>
              </section>
              <section>
                <h4>{T('Manufacturer')}</h4>
                <div className="fp-chips">
                  {(D ? D.manufacturers : []).filter((x) => !inScope.length || mf.includes(x.id) || specCount('manufacturer', x.id)).map((x) => { const n = specCount('manufacturer', x.id), on = mf.includes(x.id); return <button key={x.id} type="button" className={'fp-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setMf(toggle(mf, x.id))}><MakerTag m={x.id} name={T(x.name)} />{n ? <em>{n}</em> : null}</button>; })}
                </div>
              </section>
              {(D ? D.colours : []).some((x) => co.includes(x.id) || inScope.some((p) => (p as unknown as { colour?: string }).colour === x.id)) ? <section>
                <h4>{T('Color')}</h4>
                <div className="fp-chips">
                  {(D ? D.colours : []).filter((x) => co.includes(x.id) || inScope.some((p) => (p as unknown as { colour?: string }).colour === x.id)).map((x) => { const on = co.includes(x.id); return <button key={x.id} type="button" className={'fp-chip fp-col' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setCo(toggle(co, x.id))}><i style={{ background: SWATCH[x.id] || '#888' }} />{T(x.name)}</button>; })}
                </div>
              </section> : null}
              {/* R47: the last step shows the parts themselves, so the answer is there before leaving the window */}
              {result.length ? <section>
                <h4>{T('Parts for this model')} <em>{result.length}</em></h4>
                <div className="fpr">
                  {(result as unknown as ShopPart[]).slice(0, 8).map((p) => (
                    <a key={p.id} className="fpr-c" href={'/shop?p=' + encodeURIComponent(p.id)}>
                      <img src={p.img} alt="" loading="lazy" decoding="async" />
                      <span className="fpr-t"><span className="fpr-g"><GradeTag g={p.grade} name={T(p.gradeName)} size="sm" /><MakerTag m={p.manufacturer} name={p.makerName} size="sm" /></span><b>{ptitle(p)}</b><strong>{priceText(p.price)}</strong></span>
                    </a>
                  ))}
                </div>
              </section> : null}
            </div>
          )}
        </div>

        <footer className="fp-foot">
          <div className="fp-sel">
            {summary ? <span className="fp-path">{summary}</span> : <span className="fp-hint">{T('Pick a brand to start')}</span>}
            {[...qu.map((x) => ['q', x, D?.qualities.find((y) => y.id === x)?.name]), ...mf.map((x) => ['m', x, D?.manufacturers.find((y) => y.id === x)?.name]), ...co.map((x) => ['c', x, D?.colours.find((y) => y.id === x)?.name])].map(([t, id, name]) => (
              <button key={t + '' + id} type="button" className="fp-tag" onClick={() => (t === 'q' ? setQu(toggle(qu, id as string)) : t === 'm' ? setMf(toggle(mf, id as string)) : setCo(toggle(co, id as string)))}>
                {T(name || '')}<Icon d="M7 7l10 10M17 7L7 17" s={11} />
              </button>
            ))}
          </div>
          <div className="fp-act">
            {rep ? null : <span className="fp-count"><b>{result.length}</b> {T('results')}</span>}
            {step > 0 && c0.detailed ? <button type="button" className="fp-back" onClick={() => go(step - 1)}>{T('Back')}</button> : null}
            {step < 4 && c0.detailed ? (
              <button type="button" className="fp-btn" disabled={!canNext} onClick={() => go(step + 1)}>{T('Next')}</button>
            ) : null}
            {!rep && ps.some((id) => !partCount(id)) ? <button type="button" className="fp-ghost" onClick={() => requestPart({ part: ps.filter((id) => !partCount(id)).map(partName).join(', '), model: ms[0] ? (D?.models.find((m) => m.id === ms[0])?.name || '') : '' })}>{T('Ask for the missing parts')}</button> : null}
            {rep ? <a className="fp-ghost" href={'/repair' + (ms[0] ? '?model=' + encodeURIComponent(ms[0]) : '')}>{T('Open the Repair Lab')}</a> : <button type="button" className={step === 4 ? 'fp-btn' : 'fp-ghost'} onClick={shop}>{T('Open in Shop with these filters')}</button>}
          </div>
        </footer>
      </div>
    </div>
  );
}
