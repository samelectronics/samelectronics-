'use client';
import InfoTip from '@/components/site/InfoTip';
import { GradeTag, MakerTag } from './Tags';
// P2 · "Customize everything": the shop's full control panel, built like the Find My Part panel (graphite glass, steps on
// the left, live result count). Price range (min/max), brand, model, part, quality, manufacturer, grade, warranty,
// device, color, rating, availability, sort, how results are shown, and saved setups. Every change counts the results
// live; "Show N results" applies it.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type Filters, EMPTY, apply, data, facets, priceRange, fmt } from '@/lib/catalog';
import { useScrollLock } from '@/lib/scrollLock';
import { SUB_FAMILIES, partName, requestPart } from '@/lib/subparts';
import { T } from '@/components/site/ui';
import { FAMILIES } from '@/content/families';
import ModelPhoto, { hasModelPhoto } from './ModelPhoto';
import SEBrandLogo from '@/components/dc/SEBrandLogo';

export type View = { cols: 3 | 4 | 5; list: boolean; trade: boolean; per: 24 | 48 | 96 };
const SECS: [string, string][] = [['price', 'Price'], ['brand', 'Brand'], ['model', 'Model'], ['part', 'Part'], ['quality', 'Quality'], ['maker', 'Manufacturer'], ['grade', 'Grade'], ['warranty', 'Warranty'], ['device', 'Device'], ['colour', 'Color'], ['avail', 'Availability'], ['sort', 'Sort & view'], ['saved', 'Saved setups']];
const SORTS: [Filters['sort'], string][] = [['best', 'Best match'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['deal', 'Biggest discount'], ['stock', 'Most in stock'], ['new', 'Newest'], ['name', 'Name A–Z']];
const DEVS: [string, string][] = [['phone', 'Phones'], ['tablet', 'Tablets'], ['watch', 'Watches'], ['laptop', 'Laptops']];
const SW: Record<string, string> = { black: '#1d1d1f', white: '#f5f5f2', blue: '#3a6fd8', gold: '#d9b36a', green: '#4a8f5a', violet: '#7a5ac8', silver: '#c9ccd1', lavender: '#b9a7e6' };
const PKEY = 'se-shop-presets';

export default function Customize({ open, f, view, onClose, onApply }: { open: boolean; f: Filters; view: View; onClose: () => void; onApply: (f: Filters, v: View) => void }) {
  const [x, setX] = useState<Filters>(f), [vw, setVw] = useState<View>(view), [sec, setSec] = useState('price'), [mq, setMq] = useState(''), [name, setName] = useState('');
  const [presets, setPresets] = useState<{ name: string; f: Filters; v: View }[]>([]);
  const body = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useEffect(() => { if (open) { setX(f); setVw(view); try { setPresets(JSON.parse(localStorage.getItem(PKEY) || '[]')); } catch { /* */ } } }, [open, f, view]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open, onClose]);
  const D = data(), [lo, hi] = useMemo(() => priceRange(), []);
  const n = useMemo(() => (open ? apply(x).length : 0), [open, x]);
  // R25 #13: the meter shows how much of the catalogue the current settings keep
  const all = useMemo(() => (open ? Math.max(1, apply({ ...EMPTY, q: '' }).length) : 1), [open]);
  const fc = useMemo(() => (open ? facets(x) : null), [open, x]);
  if (!open || !D || !fc) return null;
  const tog = (k: keyof Filters, v: string) => setX((o) => { const a = o[k] as string[]; return { ...o, [k]: a.includes(v) ? a.filter((y) => y !== v) : [...a, v] }; });
  const has = (k: keyof Filters, v: string) => (x[k] as string[]).includes(v);
  const jump = (id: string) => { setSec(id); const b = body.current, el = b?.querySelector('#fwn-' + id) as HTMLElement | null; if (b && el) b.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' }); };
  const spy = () => { const b = body.current; if (!b) return; let cur = SECS[0][0]; for (const [id] of SECS) { const el = b.querySelector('#fwn-' + id) as HTMLElement | null; if (el && el.offsetTop - b.scrollTop < 140) cur = id; } setSec(cur); };
  const min = x.min ?? lo, max = x.max ?? hi;
  const models = D.models.filter((m) => (!x.brands.length || x.brands.includes(m.brand_id)) && (fc.models[m.id] || has('models', m.id)) && (!mq || (m.name + ' ' + m.series).toLowerCase().includes(mq.toLowerCase())));
  const parts = Array.from(new Map(Object.keys(fc.parts).map((pid) => { const c = D.categories.find((cc) => cc.part === pid); return [pid, c ? c.one : pid]; })));
  const count = (k: keyof ReturnType<typeof facets>, v: string) => <small className="fwn-n">{(fc[k] as Record<string, number>)[v] || 0}</small>;
  const Opt = ({ k, v, label, cnt, sw }: { k: keyof Filters; v: string; label: React.ReactNode; cnt?: React.ReactNode; sw?: string }) => (
    <button type="button" className={'fwn-opt' + (has(k, v) ? ' on' : '')} aria-pressed={has(k, v)} onClick={() => tog(k, v)}>
      {sw ? <i className="fwn-sw" style={{ background: sw }} /> : <i className="fwn-box" />}<span>{label}</span>{cnt}
    </button>
  );
  const savePreset = () => { const nm = name.trim() || T('My setup') + ' ' + (presets.length + 1); const next = [{ name: nm, f: x, v: vw }, ...presets.filter((p) => p.name !== nm)].slice(0, 10); setPresets(next); setName(''); try { localStorage.setItem(PKEY, JSON.stringify(next)); } catch { /* */ } };
  const delPreset = (nm: string) => { const next = presets.filter((p) => p.name !== nm); setPresets(next); try { localStorage.setItem(PKEY, JSON.stringify(next)); } catch { /* */ } };
  const active = (['brands', 'models', 'cats', 'parts', 'grades', 'makers', 'qualities', 'warranty', 'device', 'colours'] as const).reduce((a, k) => a + x[k].length, 0) + (x.min != null || x.max != null ? 1 : 0) + (x.inStock ? 1 : 0) + (x.deals ? 1 : 0) + (x.isNew ? 1 : 0) + (x.rating ? 1 : 0);
  const KEY: Record<string, keyof Filters> = { brand: 'brands', model: 'models', quality: 'qualities', maker: 'makers', grade: 'grades', warranty: 'warranty', device: 'device', colour: 'colours' };
  const nOf = (id: string) => (KEY[id] ? (x[KEY[id]] as string[]).length : id === 'part' ? x.cats.length + x.parts.length : id === 'price' ? +(x.min != null || x.max != null) : id === 'avail' ? +x.inStock + +x.deals + +x.isNew : 0);
  const pct = (v: number) => ((v - lo) / Math.max(1, hi - lo)) * 100;

  return (
    <div className="fwn-veil" role="dialog" aria-modal="true" aria-label={T('Customize everything')} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="fwn">
        <header className="fwn-top">
          <span className="fwn-tt"><b>{T('Customize everything')}</b><small>{active ? active + ' ' + T('settings on') : T('Nothing set yet: showing every part')}</small></span>
          <span className="fwn-live" aria-live="polite"><span className="fwnl-n"><b>{fmt(n)}</b><small>{T('of')} {fmt(all)} {T('parts')}</small></span><i className="fwnl-bar" aria-hidden="true"><em style={{ transform: 'scaleX(' + Math.min(1, n / all) + ')' }} /></i></span>
          <button type="button" className="fwn-x" onClick={onClose} aria-label={T('Close')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </header>
        <nav className="fwn-nav" aria-label={T('Sections')}>
          {SECS.map(([id, l]) => <button key={id} type="button" className={sec === id ? 'on' : ''} onClick={() => jump(id)}>{T(l)}{nOf(id) ? <em>{nOf(id)}</em> : null}</button>)}
        </nav>
        <div className="fwn-body" ref={body} onScroll={spy}>
          <section id="fwn-price" className="fwn-sec">
            <h3>{T('Price')} <small>AED</small></h3>
            <div className="fwn-range">
              <span className="fwn-track"><i style={{ insetInlineStart: pct(min) + '%', insetInlineEnd: 100 - pct(max) + '%' }} /></span>
              <input type="range" min={lo} max={hi} value={min} aria-label={T('Minimum price')} onChange={(e) => setX({ ...x, min: Math.min(+e.target.value, max - 1) })} />
              <input type="range" min={lo} max={hi} value={max} aria-label={T('Maximum price')} onChange={(e) => setX({ ...x, max: Math.max(+e.target.value, min + 1) })} />
            </div>
            <div className="fwn-mm">
              <label><span>{T('Min price')}</span><input type="number" inputMode="numeric" value={x.min ?? ''} placeholder={String(lo)} onChange={(e) => setX({ ...x, min: e.target.value === '' ? null : +e.target.value })} /></label>
              <i />
              <label><span>{T('Max price')}</span><input type="number" inputMode="numeric" value={x.max ?? ''} placeholder={String(hi)} onChange={(e) => setX({ ...x, max: e.target.value === '' ? null : +e.target.value })} /></label>
            </div>
            <div className="fwn-quick">{[[0, 50], [50, 150], [150, 400], [400, null]].map(([a, b]) => <button key={String(a)} type="button" className={'fwn-opt' + (x.min === a && x.max === b ? ' on' : '')} onClick={() => setX({ ...x, min: a, max: b })}>{T('AED')} <bdo dir="ltr">{b ? a + '–' + b : a + '+'}</bdo></button>)}</div>
          </section>
          <section id="fwn-brand" className="fwn-sec">
            <h3>{T('Brand')}</h3>
            <div className="fwn-brands">{D.brands.map((b) => (
              <button key={b.id} type="button" className={'fwn-brand' + (has('brands', b.id) ? ' on' : '')} aria-pressed={has('brands', b.id)} aria-label={b.name} onClick={() => tog('brands', b.id)}>
                <span className="fwn-bl"><SEBrandLogo brand={b.id} h={18} fit="76x20" color="#26282B" /></span><small>{(fc.brands as Record<string, number>)[b.id] || active ? ((fc.brands as Record<string, number>)[b.id] || 0) + ' ' + T('parts') : T('On request')}</small>
              </button>
            ))}</div>
          </section>
          <section id="fwn-model" className="fwn-sec">
            <h3>{T('Model')} {x.models.length ? <small>{x.models.length} {T('chosen')}</small> : null}</h3>
            <input className="fwn-q" value={mq} onChange={(e) => setMq(e.target.value)} placeholder={T('Search models')} />
            <div className="fwn-models">{models.slice(0, 60).map((m) => <button key={m.id} type="button" className={'fwn-md' + (has('models', m.id) ? ' on' : '')} aria-pressed={has('models', m.id)} onClick={() => tog('models', m.id)}><span className="fwn-mp">{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={46} /> : null}</span><span><b data-no-i18n="">{m.name}</b><small>{(fc.models as Record<string, number>)[m.id] || 0} {T('parts')}</small></span></button>)}{models.length > 60 ? <small className="fwn-more">+{models.length - 60} {T('more: type to narrow')}</small> : null}</div>
          </section>
          <section id="fwn-part" className="fwn-sec">
            <h3>{T('Part')}</h3>
            <div className="fwn-opts">{D.categories.filter((c) => has('cats', c.id)).map((c) => <Opt key={c.id} k="cats" v={c.id} label={T(c.name)} cnt={count('cats', c.id)} />)}</div>
            {SUB_FAMILIES.map((sf) => (
              <div key={sf.id} className="fwn-opts sub fwn-fam"><h4><img src={'/assets/pose/' + (FAMILIES.find((x) => x.sub === sf.id)?.img || 'part-disp') + '-240.webp'} alt="" loading="lazy" />{T(sf.name)}</h4>
                {sf.parts.map((pid) => { const n = (fc.parts as Record<string, number>)[pid] || 0; return n || has('parts', pid) ? <Opt key={pid} k="parts" v={pid} label={T(partName(pid))} cnt={count('parts', pid)} />
                  : <button key={pid} type="button" className="fwn-opt req" onClick={() => requestPart({ part: partName(pid) })}><i className="fwn-box" /><span>{T(partName(pid))}</span><small>{T('On request')}</small></button>; })}
              </div>
            ))}
          </section>
          <section id="fwn-quality" className="fwn-sec">
            <h3>{T('Quality')}<InfoTip k="quality" /></h3>
            <div className="fwn-opts">{D.qualities.filter((q) => fc.qualities[q.id] || has('qualities', q.id)).map((q) => <Opt key={q.id} k="qualities" v={q.id} label={T(q.name)} cnt={count('qualities', q.id)} />)}</div>
          </section>
          <section id="fwn-maker" className="fwn-sec">
            <h3>{T('Manufacturer')}<InfoTip k="maker" /></h3>
            <div className="fwn-opts">{D.manufacturers.filter((q) => fc.makers[q.id] || has('makers', q.id)).map((q) => <Opt key={q.id} k="makers" v={q.id} label={<MakerTag m={q.id} name={q.name} size="sm" />} cnt={count('makers', q.id)} />)}</div>
          </section>
          <section id="fwn-grade" className="fwn-sec">
            <h3>{T('Grade')}<InfoTip k="grade" /></h3>
            <div className="fwn-grades">{Object.entries(D.gradeNames).map(([g, nm]) => (
              <button key={g} type="button" className={'fwn-grade g-' + g + (has('grades', g) ? ' on' : '')} aria-pressed={has('grades', g)} onClick={() => tog('grades', g)}><GradeTag g={g} name={nm} /><small>{D.makerNames[g]}</small>{count('grades', g)}</button>
            ))}</div>
          </section>
          <section id="fwn-warranty" className="fwn-sec">
            <h3>{T('Warranty')}<InfoTip k="warranty" /></h3>
            <div className="fwn-opts">{['6 months', '3 months', '1 month'].map((w) => <Opt key={w} k="warranty" v={w} label={T(w)} cnt={count('warranty', w)} />)}</div>
          </section>
          <section id="fwn-device" className="fwn-sec">
            <h3>{T('Device')}</h3>
            <div className="fwn-opts">{DEVS.map(([d, l]) => <Opt key={d} k="device" v={d} label={T(l)} cnt={count('device', d)} />)}</div>
          </section>
          <section id="fwn-colour" className="fwn-sec">
            <h3>{T('Color')} <small>{T('back covers and frames')}</small></h3>
            <div className="fwn-opts">{D.colours.slice(0, 8).map((c) => <Opt key={c.id} k="colours" v={c.id} label={T(c.name)} sw={SW[c.id] || '#999'} cnt={count('colours', c.id)} />)}</div>
          </section>
          <section id="fwn-avail" className="fwn-sec">
            <h3>{T('Availability')}</h3>
            <div className="fwn-tg">
              {([['inStock', 'In stock only'], ['deals', 'On offer only'], ['isNew', 'New arrivals only']] as const).map(([k, l]) => (
                <label key={k} className="fwn-sw2"><input type="checkbox" checked={x[k]} onChange={(e) => setX({ ...x, [k]: e.target.checked })} /><i /><span>{T(l)}</span></label>
              ))}
            </div>
          </section>
          <section id="fwn-sort" className="fwn-sec">
            <h3>{T('Sort & view')}</h3>
            <div className="fwn-opts">{SORTS.map(([k, l]) => <button key={k} type="button" className={'fwn-opt' + (x.sort === k ? ' on' : '')} onClick={() => setX({ ...x, sort: k })}><i className="fwn-rad" /><span>{T(l)}</span></button>)}</div>
            <div className="fwn-view">
              <span><small>{T('Layout')}</small><span className="fwn-seg">{[[false, 'Grid'], [true, 'List']].map(([l, nm]) => <button key={String(l)} type="button" className={vw.list === l ? 'on' : ''} onClick={() => setVw({ ...vw, list: l as boolean })}>{T(nm as string)}</button>)}</span></span>
              <span><small>{T('Cards per row')}</small><span className="fwn-seg">{([3, 4, 5] as const).map((c) => <button key={c} type="button" className={vw.cols === c ? 'on' : ''} onClick={() => setVw({ ...vw, cols: c })}>{c}</button>)}</span></span>
              <span><small>{T('Per page')}</small><span className="fwn-seg">{([24, 48, 96] as const).map((c) => <button key={c} type="button" className={vw.per === c ? 'on' : ''} onClick={() => setVw({ ...vw, per: c })}>{c}</button>)}</span></span>
            </div>
          </section>
          <section id="fwn-saved" className="fwn-sec">
            <h3>{T('Saved setups')}</h3>
            <div className="fwn-save"><input className="fwn-q" value={name} onChange={(e) => setName(e.target.value)} placeholder={T('Name this setup, e.g. “Daily iPhone screens”')} /><button type="button" className="fwn-go sm" onClick={savePreset}>{T('Save')}</button></div>
            <div className="fwn-presets">{presets.length ? presets.map((p) => (
              <span key={p.name} className="fwn-preset"><button type="button" onClick={() => { setX(p.f); setVw(p.v); }}><b>{p.name}</b><small>{fmt(apply(p.f).length)} {T('results')}</small></button><button type="button" className="fwn-del" onClick={() => delPreset(p.name)} aria-label={T('Remove')}>×</button></span>
            )) : <small className="fwn-more">{T('Save the setups you use every day and switch with one tap.')}</small>}</div>
          </section>
        </div>
        <footer className="fwn-foot">
          <button type="button" className="fwn-r" onClick={() => setX({ ...EMPTY, q: x.q })}>{T('Reset all')}</button>
          <button type="button" className="fwn-go" onClick={() => onApply(x, vw)}>{T('Show')} {fmt(n)} {T('results')}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
        </footer>
      </div>
    </div>
  );
}
